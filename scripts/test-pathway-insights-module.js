const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const { ALUMNI_OUTCOME_RECORDS } = require("../data/alumni-outcomes-demo");
const { PATHWAY_COURSE_CATALOGUE, CONTROLLED_CAREER_FAMILIES } = require("../data/pathway-course-catalogue");
const { buildPathwayEvidence } = require("../server/pathway-evidence-engine");
const { getDemoStudentProfile, buildDeterministicBaselineReport, handlePathwayInsightsAnalyze, validateAndSanitizeAiReport } = require("../server/pathway-insights-endpoint");

console.log("Starting Pathway Insights regression and contract tests...");

// Mock HTTP Response Helper for endpoint testing
function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: "",
    writeHead(code, headers) {
      this.statusCode = code;
      if (headers) Object.assign(this.headers, headers);
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(obj) {
      this.body = JSON.stringify(obj);
      return this;
    },
    setHeader(name, val) {
      this.headers[name] = val;
    },
    end(str) {
      if (str) this.body = str;
    }
  };
}

// Mock HTTP Request Helper
function createMockReq(method, payload) {
  const EventEmitter = require("node:events");
  const req = new EventEmitter();
  req.method = method;
  process.nextTick(() => {
    if (payload !== undefined) {
      req.emit("data", typeof payload === "string" ? payload : JSON.stringify(payload));
    }
    req.emit("end");
  });
  return req;
}

async function runTests() {
  // 1. Endpoint: Invalid JSON body -> 400 Bad Request
  const req1 = createMockReq("POST", "invalid-json{");
  const res1 = createMockRes();
  await handlePathwayInsightsAnalyze(req1, res1, {});
  const body1 = JSON.parse(res1.body);
  assert.equal(res1.statusCode, 400, "1. Invalid JSON body must return 400");
  assert.equal(body1.resultType, "invalid_input");

  // 2. Endpoint: Unknown student ID -> 404 Not Found
  const req2 = createMockReq("POST", { studentId: "unknown-student-999" });
  const res2 = createMockRes();
  await handlePathwayInsightsAnalyze(req2, res2, {});
  const body2 = JSON.parse(res2.body);
  assert.equal(res2.statusCode, 404, "2. Unknown student must return 404");
  assert.equal(body2.resultType, "student_not_found");

  // 3. Endpoint: Stale profile version -> 409 Conflict
  const req3 = createMockReq("POST", { studentId: "std-001", expectedStudentProfileVersion: 99 });
  const res3 = createMockRes();
  await handlePathwayInsightsAnalyze(req3, res3, {});
  const body3 = JSON.parse(res3.body);
  assert.equal(res3.statusCode, 409, "3. Stale profile version must return 409");
  assert.equal(body3.resultType, "stale_version_conflict");

  // 4. Endpoint: Unconfigured API key / Provider network failure -> HTTP 200 deterministic_fallback
  const req4 = createMockReq("POST", { studentId: "std-001" });
  const res4 = createMockRes();
  await handlePathwayInsightsAnalyze(req4, res4, { provider: "none" });
  const body4 = JSON.parse(res4.body);
  assert.equal(res4.statusCode, 200, "4. Provider unconfigured must return HTTP 200");
  assert.equal(body4.resultType, "deterministic_fallback", "4. Result type must be deterministic_fallback");
  assert.equal(body4.fallbackUsed, true, "4. fallbackUsed must be true");
  assert.ok(body4.report && body4.report.overview, "4. Valid baseline report returned");

  // 5. Schema Validator: Invalid course ID is rejected -> returns null
  const profile = getDemoStudentProfile("std-001");
  const evidence = buildPathwayEvidence(profile, ALUMNI_OUTCOME_RECORDS, PATHWAY_COURSE_CATALOGUE);
  const badAiReport = {
    overview: { summary: "Test", currentStage: "Year 3", confidence: "High" },
    courseRecommendations: [{ courseId: "INVALID-COURSE-ID", title: "Fake", reason: "Fake", evidence: [], confidence: "High" }],
    skillPriorities: [],
    careerOptions: [],
    nextSteps: []
  };
  const sanitizedBad = validateAndSanitizeAiReport(badAiReport, evidence);
  assert.equal(sanitizedBad, null, "5. Invalid course ID must be rejected by schema validator");

  // 6. Schema Validator: Valid report sanitizes properly
  const goodAiReport = {
    overview: { summary: "Good summary", currentStage: "Year 3", confidence: "High" },
    courseRecommendations: [{ courseId: evidence.courseCandidates[0].courseId, title: "Data Structures", reason: "Core", evidence: ["Alumni match"], confidence: "High" }],
    skillPriorities: [{ skill: "SQL", reason: "Gap", recommendedAction: "Learn SQL", confidence: "High" }],
    careerOptions: [{ careerId: evidence.careerCandidates[0].careerId, title: "Software Engineer", fitReason: "Good fit", evidence: ["Match"], gaps: [], confidence: "High" }],
    internshipProjectDirections: [{ direction: "Portfolio Project", reason: "Practice", nextAction: "Build app" }],
    comparableAlumni: [{ alumniId: evidence.comparableOutcomes[0].alumniId, similarityScore: 85, outcome: "SWE", comparisonReason: "Matched" }],
    nextSteps: [
      { priority: 1, action: "Step 1", timeframe: "Next 2 weeks" },
      { priority: 2, action: "Step 2", timeframe: "Next 1 month" },
      { priority: 3, action: "Step 3", timeframe: "Next 6 weeks" }
    ],
    limitations: ["Sample disclaimer"]
  };
  const sanitizedGood = validateAndSanitizeAiReport(goodAiReport, evidence);
  assert.ok(sanitizedGood !== null, "6. Valid AI report must pass schema validator");
  assert.equal(sanitizedGood.overview.summary, "Good summary");

  // 7. Check Vercel serverless function entrypoint existence
  const v1Path = path.join(root, "api", "university", "pathway-insights", "analyze.js");
  assert.ok(fs.existsSync(v1Path), "7. Vercel serverless entrypoint api/university/pathway-insights/analyze.js must exist");

  // 8. Check vercel.json rewrite rule
  const vercelJson = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
  assert.ok(vercelJson.rewrites.some((r) => r.source === "/api/university/pathway-insights/analyze"), "8. vercel.json must contain rewrite for /api/university/pathway-insights/analyze");

  console.log("✓ All focused Pathway Insights regression and contract tests passed.");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
