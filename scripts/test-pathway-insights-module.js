const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const { ALUMNI_OUTCOME_RECORDS } = require("../data/alumni-outcomes-demo");
const { PATHWAY_COURSE_CATALOGUE, CONTROLLED_CAREER_FAMILIES } = require("../data/pathway-course-catalogue");
const { buildPathwayEvidence } = require("../server/pathway-evidence-engine");
const { PATHWAY_MAX_TOKENS, buildCompactPathwayProviderInput, getDemoStudentProfile, buildDeterministicBaselineReport, handlePathwayInsightsAnalyze, validateAndSanitizeAiReport } = require("../server/pathway-insights-endpoint");
const { getCareerOsAiConfig } = require("../server/ai-provider");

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

  // 4. Endpoint: Unconfigured API key -> HTTP 200 deterministic_fallback
  const req4 = createMockReq("POST", { studentId: "std-001" });
  const res4 = createMockRes();
  let providerCalls=0;
  const diagnostics=[];
  const originalLog=console.log;
  console.log=(line)=>{try{diagnostics.push(JSON.parse(line));}catch{}};
  await handlePathwayInsightsAnalyze(req4, res4, getCareerOsAiConfig({}), {
    requestStructuredCareerAnalysis:async()=>{providerCalls+=1;}
  });
  const body4 = JSON.parse(res4.body);
  assert.equal(res4.statusCode, 200, "4. Provider unconfigured must return HTTP 200");
  assert.equal(body4.resultType, "deterministic_fallback", "4. Result type must be deterministic_fallback");
  assert.equal(body4.fallbackUsed, true, "4. fallbackUsed must be true");
  assert.ok(body4.report && body4.report.overview, "4. Valid baseline report returned");
  assert.equal(providerCalls,0,"4. Missing API key must skip the provider");

  const configured=getCareerOsAiConfig({SILICONFLOW_API_KEY:"test-only-key"});
  const profileForProvider=getDemoStudentProfile("std-001");
  const evidenceForProvider=buildPathwayEvidence(profileForProvider,ALUMNI_OUTCOME_RECORDS,PATHWAY_COURSE_CATALOGUE);
  const compactInput=buildCompactPathwayProviderInput(profileForProvider,evidenceForProvider,["course","skill","career","internship"]);
  assert.equal(compactInput.alumniMatches.length,5);
  assert.ok(compactInput.courseCandidates.length<=3);
  assert.ok(compactInput.careerCandidates.length<=3);
  assert.equal(Object.hasOwn(compactInput.alumniMatches[0],"outcomeSummary"),false);
  assert.equal(Object.hasOwn(compactInput.courseCandidates[0],"pathwayTags"),false);
  const validProviderReport={
    overview:{summary:"Provider report",currentStage:"Year 3",confidence:"High"},
    courseRecommendations:[{courseId:evidenceForProvider.courseCandidates[0].courseId,title:"Verified course",reason:"Evidence",evidence:["Match"],confidence:"High"}],
    skillPriorities:[],
    careerOptions:[{careerId:evidenceForProvider.careerCandidates[0].careerId,title:"Verified career",fitReason:"Evidence",evidence:["Match"],gaps:[],confidence:"High"}],
    internshipProjectDirections:[],
    comparableAlumni:[{alumniId:evidenceForProvider.comparableOutcomes[0].alumniId,similarityScore:80,outcome:"Verified outcome",comparisonReason:"Evidence"}],
    nextSteps:[{priority:1,action:"One",timeframe:"Now"},{priority:2,action:"Two",timeframe:"Next"},{priority:3,action:"Three",timeframe:"Later"},{priority:4,action:"Four",timeframe:"Final"}],
    limitations:[]
  };
  const reqSuccess=createMockReq("POST",{studentId:"std-001"});
  const resSuccess=createMockRes();
  let providerRequest;
  await handlePathwayInsightsAnalyze(reqSuccess,resSuccess,configured,{
    requestStructuredCareerAnalysis:async(options)=>{providerCalls+=1;providerRequest=options;return options.normalize(validProviderReport);}
  });
  const successBody=JSON.parse(resSuccess.body);
  assert.equal(providerCalls,1,"configured Pathway analysis must call the shared provider exactly once");
  assert.equal(successBody.resultType,"provider_success");
  assert.equal(successBody.fallbackUsed,false);
  assert.equal(successBody.warning,null);
  assert.equal(providerRequest.maxTokens,PATHWAY_MAX_TOKENS);
  assert.equal(providerRequest.retryOnTimeout,false);
  assert.ok(Buffer.byteLength(providerRequest.prompt)<4000,"compact Pathway prompt should stay below 4 KB");
  assert.match(providerRequest.prompt,/exactly 4 nextSteps/);

  for(const failure of [
    Object.assign(new Error("network"),{category:"provider_network_error",attemptCount:2}),
    Object.assign(new Error("malformed"),{category:"provider_json_parse_failed",status:200,attemptCount:1})
  ]){
    const reqFailure=createMockReq("POST",{studentId:"std-001"});
    const resFailure=createMockRes();
    await handlePathwayInsightsAnalyze(reqFailure,resFailure,configured,{
      requestStructuredCareerAnalysis:async()=>{throw failure;}
    });
    const failureBody=JSON.parse(resFailure.body);
    assert.equal(failureBody.resultType,"deterministic_fallback");
    assert.equal(failureBody.fallbackUsed,true);
  }
  console.log=originalLog;
  assert.equal(JSON.stringify(diagnostics).includes("test-only-key"),false,"Pathway diagnostics must not expose configuration secrets");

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
      { priority: 3, action: "Step 3", timeframe: "Next 6 weeks" },
      { priority: 4, action: "Step 4", timeframe: "Next 2 months" }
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

  const frontend=fs.readFileSync(path.join(root,"pathway-insights-workspace.js"),"utf8");
  assert.match(frontend,/state\.fallbackMessage = result\.warning \|\| \(state\.isFallbackReport \?[^:]+: ""\)/,"9. Provider success must clear the fallback warning");

  console.log("✓ All focused Pathway Insights regression and contract tests passed.");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
