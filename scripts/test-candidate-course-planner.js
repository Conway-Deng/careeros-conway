"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { Readable } = require("node:stream");
const vm = require("node:vm");
const { getVerifiedGuidanceData } = require("../server/verified-guidance-data");
const {
  COURSE_RECOMMENDATION_MAX_TOKENS,
  COURSE_RECOMMENDATION_PROMPT_MAX_BYTES,
  buildCourseRecommendationEvidence,
  buildCourseRecommendationPrompt,
  handleCandidateCourseAnalysis,
  normalizeCourseRecommendations,
} = require("../server/candidate-course-analysis-endpoint");
const { parseStructuredModelContent } = require("../server/structured-career-ai");

const programmeId = "ucsi-kuala-lumpur-bachelor-of-computer-science-honours";
const allData = getVerifiedGuidanceData();
const verifiedModules = [...allData.moduleById.values()].filter((module) => module.programmeId === programmeId && module.years.includes(2));
const input = {
  candidateName: "Aisha Rahman",
  universityId: "ucsi",
  programmeId,
  year: 2,
  recommendationCount: 3,
  allowedModuleIds: verifiedModules.map((module) => module.moduleId),
  markedModules: [
    { moduleId: verifiedModules[0].moduleId, status: "Completed", note: "Completed" },
    { moduleId: verifiedModules[1].moduleId, status: "Planned", note: "Portfolio idea" },
  ],
  interests: ["databases", "backend systems"],
  favouriteModules: ["Database Systems", "Programming Fundamentals"],
  dislikedModules: [],
  topicsToLearn: ["Cloud data pipelines", "Distributed systems"],
  careerUncertainty: "Unsure between software engineering and data engineering",
};

function request(body) {
  const req = Readable.from([JSON.stringify(body)]);
  req.method = "POST";
  return req;
}

function response() {
  return {
    statusCode: 200,
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    end(value) { this.body = JSON.parse(value); },
  };
}

function validModel(evidence) {
  return {
    summary: "The selected verified modules provide focused evidence for the current data and backend direction.",
    recommendedCourses: evidence.deterministicCandidates.slice(0, 3).map((item, index) => ({
      moduleId: item.moduleId,
      priority: index + 1,
      reason: "Builds relevant technical foundations using a verified current-year module.",
      careerFit: "Supports your course-fit and skill development direction.",
      evidenceToBuild: "Create one assessed portfolio artefact.",
    })),
    nextStep: "Confirm sequencing and workload with your programme advisor.",
    limitations: ["Guidance only.", "Check official prerequisites."],
  };
}

function extractFunction(source, name, nextName) {
  const start = source.indexOf(`function ${name}`);
  const end = source.indexOf(`function ${nextName}`, start);
  assert.ok(start >= 0 && end > start, `Could not extract ${name}`);
  return source.slice(start, end).trim();
}

(async () => {
  const root = path.resolve(__dirname, "..");
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const guidance = fs.readFileSync(path.join(root, "university-guidance.js"), "utf8");
  const frontend = fs.readFileSync(path.join(root, "career-ai-workflows.js"), "utf8");
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");

  // 1. Selector removals
  assert.doesNotMatch(index, /id="universityCareerField"/, "1. Career field selector must be removed");
  assert.doesNotMatch(index, /id="universityCareerTrack"/, "2. Career track selector must be removed");
  assert.doesNotMatch(index, /id="universityLearningGoal"/, "3. Planning goal selector must be removed");
  assert.doesNotMatch(index, /university-track-guidance/, "4. Track guidance text must be removed");
  assert.match(index, /id="universitySearch" type="text"[^>]*autocomplete="off"/, "4a. University search must suppress the native autocomplete menu");
  assert.match(index, /id="universityProgramme" required disabled/, "4b. Programme must start disabled");
  assert.match(index, /Select a university first/, "4c. Programme must explain its disabled state");

  // 2. Module filtering and shared helper
  assert.match(app, /function getCurrentVerifiedPlannerModules/, "5. Shared helper getCurrentVerifiedPlannerModules must exist");
  assert.match(app, /getCurrentVerifiedModules:\s*getCurrentVerifiedPlannerModules/, "6. Helper exported on window.CareerOSUniversityPlanner");
  assert.match(guidance, /CareerOSUniversityPlanner\?\.getCurrentVerifiedModules/, "7. Mark modules section must use shared helper");
  assert.doesNotMatch(app, /renderCurriculumGapMap\(\)/, "7a. Removed Course Planner renderer must not interrupt dropdown initialization");

  // 3. Aisha demo loader updates
  assert.match(guidance, /loadAishaCoursePlannerDemo/);
  assert.doesNotMatch(guidance, /careerFieldId:\s*"data-ai-mathematics"/, "8. Aisha loader must not set careerFieldId");
  assert.doesNotMatch(guidance, /careerTrackId:\s*"data-analytics"/, "9. Aisha loader must not set careerTrackId");
  assert.doesNotMatch(guidance, /planningGoal:\s*"career-proof"/, "10. Aisha loader must not set planningGoal");
  assert.match(app, /function refreshCoursePlannerSelection\(\{ rebuildProgrammes = true \} = \{\}\)/, "10a. Selectors must share one synchronous refresh path");
  assert.match(app, /refreshSelection:\s*refreshCoursePlannerSelection/, "10b. Demo loader must use the shared refresh path");
  assert.match(guidance, /programmeSelect\.value = programme\.programmeId/, "10c. Demo loader must select the stable programme ID");
  assert.match(guidance, /refreshSelection\?\.\(\{ rebuildProgrammes: false \}\)/, "10d. Demo loader must trigger the shared refresh after all values exist");
  assert.doesNotMatch(guidance, /setTimeout\(renderCandidateModules/, "10e. Selector rendering must not be deferred");
  assert.equal((app.match(/addEventListener\("change", refreshCoursePlannerSelection\)/g) || []).length, 1, "10f. Selector binding must be declared once");
  assert.match(app, /programmeId:\s*programme\?\.programmeId \|\| ""/, "10g. Shared refresh must synchronize the selected programme ID");
  assert.match(app, /renderUniversityPlannerViews\(\);/, "10h. Shared refresh must rerender both module sections");
  assert.match(app, /option value="\\?\$\{escapeHtml\(programme\.programmeId\)\}/, "10i. Programme options must use stable IDs");
  assert.match(app, /dataset\.dropdownBound === "true"[\s\S]*dataset\.dropdownBound = "true"/, "10ia. Dropdown binding must be idempotent");
  assert.match(app, /if \(!catalog\) \{[\s\S]*programmeSelect\.disabled = true;[\s\S]*Select a university first[\s\S]*return;/, "10ib. Programme must remain inert without a valid university");
  assert.match(app, /programmeSelect\.disabled = false;[\s\S]*programmeSelect\.innerHTML = `[\s\S]*programmes\.map/, "10ic. A valid university must enable and repopulate programme options once");
  assert.match(guidance, /programmeOptionExists[\s\S]*programmeSelect\.value = programme\.programmeId;[\s\S]*yearSelect\.value = String\(demo\.education\.year \|\| 2\);/, "10j. Demo selection order must wait for the stable programme option");
  assert.match(app, /const selectedUniversityId = universitySelect\.value;[\s\S]*const selectedProgrammeId = programmeSelect\.value;[\s\S]*const selectedYear = yearSelect\.value;/, "10k. Refresh must derive planner IDs from current DOM values");
  assert.match(app, /const modules = getCurrentVerifiedPlannerModules\(\);[\s\S]*renderUniversityPlannerViews\(\);[\s\S]*return modules;/, "10l. Refresh must synchronously filter and render the selected modules");
  assert.equal(verifiedModules.length, 12, "10m. Aisha's stable programme and Year 2 must resolve to 12 modules");

  const alternateProgrammeId = "alternate-programme";
  const controls = {
    universityDataset: { value: "other-university" },
    universityProgramme: { value: alternateProgrammeId, options: [{ value: alternateProgrammeId }] },
    universityStudentYear: { value: "1" },
  };
  const catalog = {
    id: "ucsi",
    programmes: [
      { programmeId, selectionLabel: "Bachelor of Computer Science (Honours)" },
      { programmeId: alternateProgrammeId, selectionLabel: "Alternate programme" },
    ],
  };
  const alternateModules = [{ moduleId: "alternate-year-1", programmeId: alternateProgrammeId, years: [1] }];
  const plannerState = { studentProfile: { coursePlanning: { programmeId: alternateProgrammeId, year: "1", moduleSelections: [] } } };
  let upperModuleIds = alternateModules.map((module) => module.moduleId);
  let markedModuleIds = [...upperModuleIds];
  const renderProgrammeOptions = () => {
    const options = controls.universityDataset.value === "ucsi"
      ? catalog.programmes.map((programme) => ({ value: programme.programmeId }))
      : [];
    const previous = controls.universityProgramme.value;
    controls.universityProgramme.options = options;
    controls.universityProgramme.value = options.some((option) => option.value === previous) ? previous : "";
  };
  const currentModules = () => {
    if (controls.universityDataset.value !== "ucsi") return [];
    const year = Number(controls.universityStudentYear.value);
    if (controls.universityProgramme.value === programmeId && year === 2) return verifiedModules;
    if (controls.universityProgramme.value === alternateProgrammeId && year === 1) return alternateModules;
    return [];
  };
  const refreshContext = {
    $: (selector) => controls[selector.slice(1)] || null,
    universityCourseCatalogs: [catalog],
    renderUniversityCatalogControls: renderProgrammeOptions,
    getSelectedUniversityCatalog: () => controls.universityDataset.value === "ucsi" ? catalog : null,
    getAvailableUniversityProgrammes: (selectedCatalog) => selectedCatalog?.programmes || [],
    getSelectedUniversityYear: () => Number(controls.universityStudentYear.value),
    getSelectedUniversityProgrammeRecord: (selectedCatalog) => selectedCatalog?.programmes
      .find((programme) => programme.programmeId === controls.universityProgramme.value) || null,
    state: plannerState,
    persistStudentProfile: () => {},
    saveUniversitySelectionState: () => {},
    getCurrentVerifiedPlannerModules: currentModules,
    renderUniversityDbSummary: () => {},
    renderUniversityPlannerViews: () => {
      upperModuleIds = currentModules().map((module) => module.moduleId);
      markedModuleIds = currentModules().map((module) => module.moduleId);
    },
    Set,
    Number,
  };
  const refreshSelection = vm.runInNewContext(
    `(${extractFunction(app, "refreshCoursePlannerSelection", "renderUniversityCareerControls")})`,
    refreshContext
  );
  const demo = {
    id: "demo-ucsi-aisha-rahman",
    education: { universityId: "ucsi", programmeId, year: 2 },
    coursePlanning: { moduleSelections: [] },
  };
  const loaderContext = {
    window: {
      CAREEROS_DEMO_STUDENTS: [demo],
      CareerOSUniversityPlanner: { refreshSelection },
      dispatchEvent: () => {},
    },
    document: { querySelector: (selector) => controls[selector.slice(1)] || null },
    renderUniversityCatalogControls: renderProgrammeOptions,
    getSelectedUniversityCatalog: () => controls.universityDataset.value === "ucsi" ? catalog : null,
    state: plannerState,
    clone: (value) => JSON.parse(JSON.stringify(value)),
    persistStudentProfile: () => {},
    hydrateCandidateFields: () => {},
    setCandidateMessage: () => {},
    CustomEvent: function CustomEvent(type) { this.type = type; },
  };
  const loadDemo = vm.runInNewContext(
    `(${extractFunction(guidance, "loadAishaCoursePlannerDemo", "saveCandidateGuidanceProfile")})`,
    loaderContext
  );
  loadDemo();
  assert.equal(controls.universityProgramme.value, programmeId, "10n. Demo click must visibly select Aisha's programme");
  assert.equal(plannerState.studentProfile.coursePlanning.programmeId, controls.universityProgramme.value, "10o. Internal programme ID must match the select");
  assert.deepEqual(upperModuleIds, verifiedModules.map((module) => module.moduleId), "10p. Demo click must immediately render Aisha's 12 upper cards");
  assert.deepEqual(markedModuleIds, upperModuleIds, "10q. Mark verified modules must match the upper cards");

  controls.universityProgramme.value = alternateProgrammeId;
  controls.universityStudentYear.value = "1";
  refreshSelection();
  assert.deepEqual(upperModuleIds, ["alternate-year-1"], "10r. Manual programme/year switching must still refresh immediately");
  assert.deepEqual(markedModuleIds, upperModuleIds, "10s. Manual switching must keep both module sections identical");

  // 4. AI payload tests
  assert.doesNotMatch(frontend, /careerFieldId/, "11. Frontend AI payload must not include careerFieldId");
  assert.doesNotMatch(frontend, /careerTrackId/, "12. Frontend AI payload must not include careerTrackId");
  assert.doesNotMatch(frontend, /planningGoal/, "13. Frontend AI payload must not include planningGoal");
  assert.match(frontend, /const COURSE_ANALYSIS_VERSION = 2/, "13a. Saved AI results must be versioned");
  assert.match(frontend, /contextFingerprint:\s*courseContextFingerprint\(input\)/, "13b. Saved AI results must include a context fingerprint");
  assert.match(frontend, /saved\?\.resultType === "provider_success"[\s\S]*saved\.fallbackUsed === false/, "13c. Reload must restore only provider-success records");
  assert.match(frontend, /if \(courseState\.status === "running"\) return;/, "13d. Duplicate analysis clicks must create one request");
  assert.equal((frontend.match(/localStorage\.setItem\(COURSE_ANALYSIS_STORAGE_KEY/g) || []).length, 1, "13e. Only provider success may replace saved analysis");
  assert.match(frontend, /The latest AI request failed\. The results below are from your previous course selection\./, "13f. Failed refresh must identify a previous-selection result");
  assert.match(frontend, /The results below use the last successful AI analysis\./, "13g. Failed refresh must retain the same-selection success");

  // 5. Server AI endpoint & schema tests
  assert.ok(verifiedModules.length > 3, "UCSI Year 2 must contain verified modules");
  const evidence = buildCourseRecommendationEvidence(input, verifiedModules);
  assert.deepEqual(evidence.allowedModules, input.allowedModuleIds);
  assert.equal(evidence.selectedContext.careerFieldId, undefined, "Server evidence must not contain careerFieldId");
  assert.equal(evidence.selectedContext.careerTrackId, undefined, "Server evidence must not contain careerTrackId");

  const prompt = buildCourseRecommendationPrompt(evidence, 3);
  const promptBytes = Buffer.byteLength(prompt);
  assert.ok(promptBytes <= COURSE_RECOMMENDATION_PROMPT_MAX_BYTES, `Course prompt is ${promptBytes} bytes`);
  assert.ok(promptBytes >= 1600, "A normal approximately 1,700-byte Aisha prompt must be exercised");
  assert.equal(COURSE_RECOMMENDATION_PROMPT_MAX_BYTES, 2500);
  assert.equal(COURSE_RECOMMENDATION_MAX_TOKENS, 700);
  assert.doesNotMatch(prompt, /careerTrack|planningGoal/);
  assert.deepEqual(parseStructuredModelContent('{"summary":"ok"}'), { summary: "ok" });
  assert.deepEqual(parseStructuredModelContent('```json\n{"summary":"ok"}\n```'), { summary: "ok" });
  assert.deepEqual(parseStructuredModelContent('Result: {"summary":"ok"} done.'), { summary: "ok" });
  assert.throws(() => parseStructuredModelContent("not json"), /provider_json_parse_failed/);
  assert.throws(
    () => normalizeCourseRecommendations({ summary: "Wrong shape", recommendedCourses: [], nextStep: "Next", limitations: [], extra: true }, evidence, verifiedModules, 3, "Qwen/Qwen3-8B"),
    /Invalid course recommendation schema/
  );
  assert.throws(
    () => normalizeCourseRecommendations({
      summary: "Summary",
      recommendedCourses: [{ moduleId: "invented-module", priority: 1, reason: "Reason", careerFit: "Fit", evidenceToBuild: "Evidence" }],
      nextStep: "Next",
      limitations: [],
    }, evidence, verifiedModules, 3, "Qwen/Qwen3-8B"),
    /Unknown or missing module ID/
  );

  let providerCalls = 0;
  let providerOptions;
  const success = response();
  await handleCandidateCourseAnalysis(request(input), success, {
    provider: "siliconflow", apiKey: "test-only", baseUrl: "https://provider.invalid", model: "Qwen/Qwen3-8B",
  }, {
    getVerifiedGuidanceData: () => allData,
    requestStructuredCareerAnalysis: async (options) => {
      providerCalls += 1;
      providerOptions = options;
      return options.normalize(validModel(evidence), "Qwen/Qwen3-8B");
    },
  });
  assert.equal(providerCalls, 1);
  assert.equal(success.body.resultType, "provider_success");
  assert.equal(success.body.fallbackUsed, false);
  assert.equal(success.body.providerMeta.providerConfigured, true);
  assert.equal(success.body.providerMeta.providerAttempted, true);
  assert.equal(success.body.providerMeta.upstreamStatus, 200);
  assert.equal(success.body.providerMeta.promptBytes, promptBytes);
  assert.equal(success.body.providerMeta.maxTokens, 700);
  assert.equal(providerOptions.maxTokens, 700);
  assert.equal(providerOptions.maxAttempts, 1);
  assert.equal(providerOptions.retryOnTimeout, false);

  const failure = response();
  await handleCandidateCourseAnalysis(request(input), failure, {
    enabled: true, provider: "siliconflow", apiKey: "test-only", baseUrl: "https://provider.invalid", model: "Qwen/Qwen3-8B",
  }, {
    getVerifiedGuidanceData: () => allData,
    requestStructuredCareerAnalysis: async (options) => {
      options.onDiagnostic({ upstreamStatus: null, elapsedMs: 45000, category: "provider_timeout" });
      throw Object.assign(new Error("provider_timeout"), { category: "provider_timeout" });
    },
  });
  assert.equal(failure.body.resultType, "deterministic_fallback");
  assert.equal(failure.body.fallbackUsed, true);
  assert.equal(failure.body.providerMeta.providerAttempted, true);
  assert.equal(failure.body.providerMeta.category, "provider_timeout");
  assert.equal(failure.body.providerMeta.elapsedMs, 45000);

  console.log(`✓ Course Planner checks passed; Aisha Year 2 verified modules: ${verifiedModules.length}; prompt bytes: ${promptBytes}`);
})().catch((error) => {
  console.error("Test failed:", error);
  process.exit(1);
});
