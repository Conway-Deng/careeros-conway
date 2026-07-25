const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const { ALUMNI_OUTCOME_RECORDS } = require("../data/alumni-outcomes-demo");
const { PATHWAY_COURSE_CATALOGUE, CONTROLLED_CAREER_FAMILIES } = require("../data/pathway-course-catalogue");
const { buildPathwayEvidence } = require("../server/pathway-evidence-engine");
const { PATHWAY_MAX_TOKENS, buildCompactPathwayProviderInput, getDemoStudentProfile, buildDeterministicBaselineReport, handlePathwayInsightsAnalyze, validateAndSanitizeAiReport, mergeAiExplanations } = require("../server/pathway-insights-endpoint");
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
  const baselineForProvider=buildDeterministicBaselineReport(profileForProvider,evidenceForProvider);
  const compactInput=buildCompactPathwayProviderInput(profileForProvider,baselineForProvider);
  assert.ok(compactInput.courses.length<=3);
  assert.ok(compactInput.careers.length<=3);
  assert.ok(compactInput.limitations.length>=2 && compactInput.limitations.length<=4);
  assert.equal(Object.hasOwn(compactInput,"alumniMatches"),false);
  assert.equal(Object.hasOwn(compactInput,"skillGaps"),false);
  assert.equal(Object.hasOwn(compactInput,"selectedScopes"),false);
  assert.equal(Object.hasOwn(compactInput.courses[0],"title"),false);
  const validProviderReport={
    overview:{summary:"Provider explanation",confidence:"High"},
    courseReasons:baselineForProvider.courseRecommendations.map((item)=>({courseId:item.courseId,reason:"Concise course reason"})),
    careerReasons:baselineForProvider.careerOptions.map((item)=>({careerId:item.careerId,reason:"Concise career reason"})),
    overallAdvice:"Prioritise the selected pathways and review progress with an advisor."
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
  assert.ok(PATHWAY_MAX_TOKENS>=600 && PATHWAY_MAX_TOKENS<=800);
  assert.equal(providerRequest.retryOnTimeout,false);
  const measuredPromptBytes=Buffer.byteLength(providerRequest.prompt);
  assert.ok(measuredPromptBytes<=1800,"explanation-only Pathway prompt should stay at or below 1.8 KB");
  assert.doesNotMatch(providerRequest.prompt,/comparableAlumni|skillPriorities|nextSteps|internshipProjectDirections/);
  assert.equal(successBody.report.nextSteps.length,4);
  assert.equal(successBody.report.courseRecommendations[0].title,baselineForProvider.courseRecommendations[0].title);
  assert.equal(successBody.report.courseRecommendations[0].evidence[0],baselineForProvider.courseRecommendations[0].evidence[0]);
  assert.equal(successBody.report.courseRecommendations[0].reason,"Concise course reason");
  assert.equal(successBody.report.overallAdvice,validProviderReport.overallAdvice);

  for(const failure of [
    Object.assign(new Error("network"),{category:"provider_network_error",attemptCount:2}),
    Object.assign(new Error("timeout"),{category:"provider_timeout",attemptCount:1}),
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
  console.log(`Pathway provider prompt bytes: ${measuredPromptBytes}`);
  assert.equal(JSON.stringify(diagnostics).includes("test-only-key"),false,"Pathway diagnostics must not expose configuration secrets");

  // 5. Explanation validator rejects unknown controlled IDs
  const profile = getDemoStudentProfile("std-001");
  const evidence = buildPathwayEvidence(profile, ALUMNI_OUTCOME_RECORDS, PATHWAY_COURSE_CATALOGUE);
  const baseline = buildDeterministicBaselineReport(profile,evidence);
  const badAiReport = {
    overview:{summary:"Test",confidence:"High"},
    courseReasons:[{courseId:"INVALID-COURSE-ID",reason:"Fake"}],
    careerReasons:[],
    overallAdvice:"Test advice"
  };
  const sanitizedBad = validateAndSanitizeAiReport(badAiReport, baseline);
  assert.equal(sanitizedBad, null, "5. Invalid course ID must be rejected by schema validator");

  // 6. Valid explanations merge without overwriting deterministic fields
  const goodAiReport = {
    overview:{summary:"Good summary",confidence:"High"},
    courseReasons:[{courseId:baseline.courseRecommendations[0].courseId,reason:"AI course explanation"}],
    careerReasons:[{careerId:baseline.careerOptions[0].careerId,reason:"AI career explanation"}],
    overallAdvice:"Good advice"
  };
  const sanitizedGood = validateAndSanitizeAiReport(goodAiReport, baseline);
  assert.ok(sanitizedGood !== null, "6. Valid AI report must pass schema validator");
  assert.equal(sanitizedGood.overview.summary, "Good summary");
  const merged=mergeAiExplanations(baseline,sanitizedGood);
  assert.equal(merged.courseRecommendations[0].title,baseline.courseRecommendations[0].title);
  assert.deepEqual(merged.nextSteps,baseline.nextSteps);
  assert.deepEqual(merged.comparableAlumni,baseline.comparableAlumni);

  // 7. Check Vercel serverless function entrypoint existence
  const v1Path = path.join(root, "api", "university", "pathway-insights", "analyze.js");
  assert.ok(fs.existsSync(v1Path), "7. Vercel serverless entrypoint api/university/pathway-insights/analyze.js must exist");

  // 8. Check vercel.json rewrite rule
  const vercelJson = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8"));
  assert.ok(vercelJson.rewrites.some((r) => r.source === "/api/university/pathway-insights/analyze"), "8. vercel.json must contain rewrite for /api/university/pathway-insights/analyze");

  const frontend=fs.readFileSync(path.join(root,"pathway-insights-workspace.js"),"utf8");
  assert.match(frontend,/state\.fallbackMessage = result\.warning \|\| \(state\.isFallbackReport \?[^:]+: ""\)/,"9. Provider success must clear the fallback warning");
  assert.match(frontend,/Top 3 Course Directions/);
  assert.match(frontend,/Top 3 Career Pathways/);
  assert.match(frontend,/4 Recommended Next Steps/);
  assert.doesNotMatch(frontend,/report-section-skills|report-section-directions|report-section-alumni/);
  assert.match(frontend,/\(report\.courseRecommendations \|\| \[\]\)\.slice\(0, 3\)/,"old saved reports retain compatible course rendering");
  assert.match(frontend,/\(report\.careerOptions \|\| \[\]\)\.slice\(0, 3\)/,"old saved reports retain compatible career rendering");

  console.log("✓ All focused Pathway Insights regression and contract tests passed.");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
