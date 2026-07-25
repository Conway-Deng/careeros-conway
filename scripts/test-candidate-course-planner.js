"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { Readable } = require("node:stream");
const { getVerifiedGuidanceData } = require("../server/verified-guidance-data");
const {
  COURSE_RECOMMENDATION_MAX_TOKENS,
  COURSE_RECOMMENDATION_PROMPT_MAX_BYTES,
  buildCourseRecommendationEvidence,
  buildCourseRecommendationPrompt,
  handleCandidateCourseAnalysis,
  normalizeCourseRecommendations,
} = require("../server/candidate-course-analysis-endpoint");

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

  // 2. Module filtering and shared helper
  assert.match(app, /function getCurrentVerifiedPlannerModules/, "5. Shared helper getCurrentVerifiedPlannerModules must exist");
  assert.match(app, /getCurrentVerifiedModules:\s*getCurrentVerifiedPlannerModules/, "6. Helper exported on window.CareerOSUniversityPlanner");
  assert.match(guidance, /CareerOSUniversityPlanner\?\.getCurrentVerifiedModules/, "7. Mark modules section must use shared helper");

  // 3. Aisha demo loader updates
  assert.match(guidance, /loadAishaCoursePlannerDemo/);
  assert.doesNotMatch(guidance, /careerFieldId:\s*"data-ai-mathematics"/, "8. Aisha loader must not set careerFieldId");
  assert.doesNotMatch(guidance, /careerTrackId:\s*"data-analytics"/, "9. Aisha loader must not set careerTrackId");
  assert.doesNotMatch(guidance, /planningGoal:\s*"career-proof"/, "10. Aisha loader must not set planningGoal");
  assert.match(app, /function refreshCoursePlannerSelection\(\)/, "10a. Selectors must share one synchronous refresh path");
  assert.match(app, /refreshSelection:\s*refreshCoursePlannerSelection/, "10b. Demo loader must use the shared refresh path");
  assert.match(guidance, /programmeSelect\.value = programme\.programmeId/, "10c. Demo loader must select the stable programme ID");
  assert.match(guidance, /CareerOSUniversityPlanner\?\.refreshSelection\?\.\(\)/, "10d. Demo loader must trigger the shared refresh path");
  assert.doesNotMatch(guidance, /setTimeout\(renderCandidateModules/, "10e. Selector rendering must not be deferred");
  assert.equal((app.match(/addEventListener\("change", refreshCoursePlannerSelection\)/g) || []).length, 1, "10f. Selector binding must be declared once");
  assert.match(app, /programmeId:\s*programme\?\.programmeId \|\| ""/, "10g. Shared refresh must synchronize the selected programme ID");
  assert.match(app, /renderUniversityPlannerViews\(\);/, "10h. Shared refresh must rerender both module sections");
  assert.match(app, /option value="\\?\$\{escapeHtml\(programme\.programmeId\)\}/, "10i. Programme options must use stable IDs");

  // 4. AI payload tests
  assert.doesNotMatch(frontend, /careerFieldId/, "11. Frontend AI payload must not include careerFieldId");
  assert.doesNotMatch(frontend, /careerTrackId/, "12. Frontend AI payload must not include careerTrackId");
  assert.doesNotMatch(frontend, /planningGoal/, "13. Frontend AI payload must not include planningGoal");

  // 5. Server AI endpoint & schema tests
  assert.ok(verifiedModules.length > 3, "UCSI Year 2 must contain verified modules");
  const evidence = buildCourseRecommendationEvidence(input, verifiedModules);
  assert.deepEqual(evidence.allowedModules, input.allowedModuleIds);
  assert.equal(evidence.selectedContext.careerFieldId, undefined, "Server evidence must not contain careerFieldId");
  assert.equal(evidence.selectedContext.careerTrackId, undefined, "Server evidence must not contain careerTrackId");

  const prompt = buildCourseRecommendationPrompt(evidence, 3);
  const promptBytes = Buffer.byteLength(prompt);
  assert.ok(promptBytes <= COURSE_RECOMMENDATION_PROMPT_MAX_BYTES, `Course prompt is ${promptBytes} bytes`);
  assert.ok(COURSE_RECOMMENDATION_MAX_TOKENS >= 500 && COURSE_RECOMMENDATION_MAX_TOKENS <= 800);
  assert.doesNotMatch(prompt, /careerTrack|planningGoal/);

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

  console.log(`✓ Course Planner checks passed; Aisha Year 2 verified modules: ${verifiedModules.length}; prompt bytes: ${promptBytes}`);
})().catch((error) => {
  console.error("Test failed:", error);
  process.exit(1);
});
