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
  careerFieldId: "data-ai-mathematics",
  careerTrackId: "data-analytics",
  targetCareerTrack: "Data Analytics",
  planningGoal: "career-proof",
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
      careerFit: "Supports data and backend exploration.",
      evidenceToBuild: "Create one assessed portfolio artefact.",
    })),
    nextStep: "Confirm sequencing and workload with your programme advisor.",
    limitations: ["Guidance only.", "Check official prerequisites."],
  };
}

(async () => {
  assert.ok(verifiedModules.length > 3, "UCSI Year 2 must contain verified modules");
  assert.ok(verifiedModules.every((module) => module.years.includes(2)));

  const evidence = buildCourseRecommendationEvidence(input, verifiedModules);
  assert.deepEqual(evidence.allowedModules, input.allowedModuleIds);
  assert.ok(evidence.deterministicCandidates.length <= 6);
  assert.equal(evidence.deterministicCandidates.some((item) => item.moduleId === input.markedModules[0].moduleId), false, "completed modules are unavailable for recommendation");
  const prompt = buildCourseRecommendationPrompt(evidence, 3);
  const promptBytes = Buffer.byteLength(prompt);
  assert.ok(promptBytes <= COURSE_RECOMMENDATION_PROMPT_MAX_BYTES, `Course prompt is ${promptBytes} bytes`);
  assert.ok(COURSE_RECOMMENDATION_MAX_TOKENS >= 500 && COURSE_RECOMMENDATION_MAX_TOKENS <= 800);
  assert.doesNotMatch(prompt, /email|phone|SILICONFLOW_API_KEY/);
  assert.ok(evidence.deterministicCandidates.every((candidate) => prompt.includes(candidate.moduleId)));

  const valid = normalizeCourseRecommendations(validModel(evidence), evidence, verifiedModules, 3, "Qwen/Qwen3-8B");
  assert.equal(valid.recommendedCourses.length, 3);
  assert.equal(valid.recommendedCourses[0].title, verifiedModules.find((module) => module.moduleId === valid.recommendedCourses[0].moduleId).title);
  assert.throws(() => normalizeCourseRecommendations({
    ...validModel(evidence),
    recommendedCourses: [{ moduleId: "invented-module", priority: 1, reason: "No", careerFit: "No", evidenceToBuild: "No" }],
  }, evidence, verifiedModules, 1, "Qwen/Qwen3-8B"), /Unknown or missing module ID/);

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
  assert.equal(providerOptions.maxTokens, 700);
  assert.equal(providerOptions.maxAttempts, 1);
  assert.equal(providerOptions.retryOnTimeout, false);
  assert.ok(success.body.analysis.recommendedCourses.every((course) => input.allowedModuleIds.includes(course.moduleId)));

  const failure = response();
  await handleCandidateCourseAnalysis(request(input), failure, {
    provider: "siliconflow", apiKey: "test-only", baseUrl: "https://provider.invalid", model: "Qwen/Qwen3-8B",
  }, {
    getVerifiedGuidanceData: () => allData,
    requestStructuredCareerAnalysis: async () => { throw Object.assign(new Error("timeout"), { category: "provider_timeout" }); },
  });
  assert.equal(failure.body.resultType, "deterministic_fallback");
  assert.equal(failure.body.fallbackUsed, true);
  assert.ok(failure.body.analysis.recommendedCourses.length <= 3);

  const root = path.resolve(__dirname, "..");
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const guidance = fs.readFileSync(path.join(root, "university-guidance.js"), "utf8");
  const frontend = fs.readFileSync(path.join(root, "career-ai-workflows.js"), "utf8");
  const index = fs.readFileSync(path.join(root, "index.html"), "utf8");

  assert.match(index, /Load Aisha demo profile/);
  assert.match(guidance, /Aisha Rahman/);
  assert.match(guidance, /I enjoy databases and backend systems/);
  assert.match(guidance, /shareWithUniversity: true/);
  assert.match(guidance, /renderUniversityDemo\(\);[\s\S]*renderCandidateModules\(\);/);
  assert.match(app, /function getCurrentVerifiedPlannerModules/);
  assert.match(app, /const targetCourses = getCurrentVerifiedPlannerModules\(\)/);
  assert.match(guidance, /CareerOSUniversityPlanner\?\.getCurrentVerifiedModules/);
  assert.match(guidance, /No verified modules found for this selection/);
  assert.match(guidance, /"universityLearningGoal"/);

  assert.match(frontend, /Analyse my course choices/);
  assert.match(frontend, /Run AI course analysis again/);
  assert.match(frontend, /Analysing course choices\.\.\./);
  assert.match(frontend, /\/api\/candidate\/analyze-course-plan/);
  assert.match(frontend, /COURSE_ANALYSIS_STORAGE_KEY/);
  assert.match(frontend, /if \(courseState\.status === "running"\) return/);
  assert.match(frontend, /courseState\.displayedAnalysis = courseState\.savedAnalysis/);
  assert.match(frontend, /Evidence-based baseline recommendations/);
  assert.match(frontend, /The results below use the last successful analysis/);
  assert.doesNotMatch(frontend, /Skill coverage comparison|Course-plan summary|Target career direction/);

  const saveStart = guidance.indexOf("function saveCandidateGuidanceProfile");
  const saveEnd = guidance.indexOf("function updateRecommendationStatus", saveStart);
  assert.doesNotMatch(guidance.slice(saveStart, saveEnd), /runCourseAnalysis|analyze-course-plan/);

  console.log(`Candidate Course Planner focused tests passed; prompt bytes: ${promptBytes}`);
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
