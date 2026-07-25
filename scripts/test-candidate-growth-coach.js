"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { Readable } = require("node:stream");
const { execFileSync } = require("node:child_process");
const { CANDIDATE_GROWTH_CAREERS, CANDIDATE_GROWTH_PATHWAYS } = require("../data/candidate-growth-catalogue");
const { buildCandidateGrowthPlan } = require("../server/candidate-growth-plan");
const { createInMemoryRepository } = require("../server/in-memory-careeros-repository");
const {
  CANDIDATE_GROWTH_MAX_TOKENS,
  buildCandidateGrowthPrompt,
  handleStudentAnalysis,
  mergeCandidateGrowthPlan,
  normalizeCandidateGrowthExplanations
} = require("../server/student-analysis-endpoint");

const candidateId = "demo-ucsi-aisha-rahman";
const actor = {id:candidateId,role:"candidate",studentId:candidateId};
const snapshot = {
  candidateId,
  profileVersion:4,
  education:{degree:"Bachelor of Computer Science",year:"Year 3"},
  targetRoles:["Software Engineer","Full-Stack Developer","Data Analyst"],
  careerDirections:["Software Engineering","Data / Analytics"],
  interests:["Cloud systems","Web products"],
  skills:[
    {name:"JavaScript"},{name:"TypeScript"},{name:"Node.js"},{name:"React"},
    {name:"PostgreSQL"},{name:"Git"},{name:"REST APIs"}
  ],
  experience:[{title:"Software Engineering Intern"}],
  projects:[{title:"CareerOS"}],
  cvReadiness:{proofRecords:1}
};

function request(method,body) {
  const req=Readable.from(method==="POST"?[JSON.stringify(body)]:[]);
  req.method=method;
  req.url=method==="GET"?`/api/ai/student-analysis?candidateId=${candidateId}&mode=career_coach`:"/api/ai/student-analysis";
  req.headers={"x-careeros-demo-role":"candidate","x-careeros-demo-id":candidateId};
  return req;
}

function response() {
  return {
    statusCode:200,
    headers:{},
    setHeader(name,value){this.headers[name]=value;},
    end(value){this.body=JSON.parse(value);}
  };
}

function validAi(plan) {
  return {
    overview:{summary:"Your current evidence supports focused exploration of three controlled career directions while you continue building public proof.",confidence:"High"},
    careerNotes:plan.selectedCareerDirections.map((career)=>({careerId:career.careerId,fitReason:"Saved interests and technical evidence support this direction.",strengthSummary:"Current skills provide a useful foundation.",gapSummary:"Build deeper role-specific proof."})),
    transitionNotes:Object.values(plan.transitionOptions).flat().map((item)=>({transitionId:item.transitionId,reason:"Shared technical foundations make this transition plausible."})),
    actionNotes:plan.actionPlan.flatMap((period)=>period.actions.map((item)=>({actionId:item.actionId,reason:"This creates practical Candidate-owned evidence."}))),
    limitations:["Treat the plan as guidance, not a guaranteed outcome."]
  };
}

(async()=>{
  const plan=buildCandidateGrowthPlan(snapshot,CANDIDATE_GROWTH_CAREERS,CANDIDATE_GROWTH_PATHWAYS);
  assert.equal(plan.selectedCareerDirections.length,3);
  assert.deepEqual(buildCandidateGrowthPlan(snapshot,CANDIDATE_GROWTH_CAREERS,CANDIDATE_GROWTH_PATHWAYS),plan,"same profile must produce stable results");
  for(const career of plan.selectedCareerDirections){
    assert.ok(["Strong fit","Possible fit","Exploratory fit"].includes(career.fitLevel));
    assert.ok(career.advantages.length<=3&&career.gaps.length<=3&&career.evidenceToBuild.length<=2);
    assert.equal(plan.pathwayOptions[career.careerId].length,5);
    assert.deepEqual(plan.pathwayOptions[career.careerId].map((stage)=>stage.label),["Current preparation","Entry level","Early career","Mid career","Senior / leadership"]);
    assert.deepEqual(plan.salaryBands[career.careerId],CANDIDATE_GROWTH_PATHWAYS[career.careerId].stages.map(({stageId,role,lower,typical,upper})=>({stageId,role,lower,typical,upper})));
    assert.ok(plan.transitionOptions[career.careerId].length<=3);
  }
  assert.equal(plan.actionPlan.length,3);
  assert.deepEqual(plan.actionPlan.map((period)=>period.period),["Next 30 days","Next 3 months","Next 6-12 months"]);
  assert.ok(plan.actionPlan.every((period)=>period.actions.length===3));
  assert.equal(new Set(plan.actionPlan.flatMap((period)=>period.actions.map((item)=>item.actionId))).size,9);

  const prompt=buildCandidateGrowthPrompt(snapshot,plan);
  assert.ok(Buffer.byteLength(prompt)<=1800,`Candidate growth prompt is ${Buffer.byteLength(prompt)} bytes`);
  assert.equal(CANDIDATE_GROWTH_MAX_TOKENS,800);
  assert.doesNotMatch(prompt,/lower|typical|upper|salaryBands|fullName|email|phone|SILICONFLOW_API_KEY/);
  const explanations=normalizeCandidateGrowthExplanations(validAi(plan),plan);
  const merged=mergeCandidateGrowthPlan(plan,explanations);
  assert.deepEqual(merged.salaryBands,plan.salaryBands);
  assert.deepEqual(merged.pathwayOptions,plan.pathwayOptions);
  assert.equal(merged.actionPlan.flatMap((period)=>period.actions).length,9);
  assert.throws(()=>normalizeCandidateGrowthExplanations({...validAi(plan),careerNotes:[{careerId:"invented-career",fitReason:"No"}]},plan),/unknown career ID/);
  assert.throws(()=>normalizeCandidateGrowthExplanations({...validAi(plan),transitionNotes:[{transitionId:"invented-transition",reason:"No"}]},plan),/unknown transition ID/);
  assert.throws(()=>normalizeCandidateGrowthExplanations({...validAi(plan),actionNotes:[{actionId:"invented-action",reason:"No"}]},plan),/unknown action ID/);

  const built={snapshot,hash:"stable",allowedCourses:[],profileVersion:4};
  const repository=createInMemoryRepository();
  let providerCalls=0;
  const dependencies={
    repository,
    buildStudentAnalysisSnapshot:async()=>built,
    requestStructuredCareerAnalysis:async(options)=>{providerCalls+=1;return options.normalize(validAi(plan));}
  };
  const firstRes=response();
  await handleStudentAnalysis(request("GET"),firstRes,{provider:"siliconflow",apiKey:"test",baseUrl:"https://provider.invalid",model:"Qwen/Qwen3-8B"},dependencies);
  assert.equal(firstRes.body.resultType,"deterministic_fallback");
  assert.equal(providerCalls,0,"page load must not call the AI provider");
  const initialRecord=await repository.getCandidateGrowthReport(actor,candidateId);
  assert.equal(initialRecord.reportVersion,1);

  const reloadRes=response();
  await handleStudentAnalysis(request("GET"),reloadRes,{},dependencies);
  assert.equal(reloadRes.body.report.updatedAt,initialRecord.updatedAt);
  assert.equal(reloadRes.body.report.reportVersion,1);
  assert.equal(providerCalls,0);

  let providerOptions;
  dependencies.requestStructuredCareerAnalysis=async(options)=>{providerCalls+=1;providerOptions=options;return options.normalize(validAi(plan));};
  const successRes=response();
  await handleStudentAnalysis(request("POST",{candidateId,mode:"career_coach"}),successRes,{provider:"siliconflow",apiKey:"test",baseUrl:"https://provider.invalid",model:"Qwen/Qwen3-8B"},dependencies);
  assert.equal(successRes.body.resultType,"provider_success");
  assert.equal(successRes.body.fallbackUsed,false);
  assert.equal(successRes.body.report.reportVersion,2);
  assert.equal(providerOptions.maxTokens,800);
  assert.equal(providerOptions.retryOnTimeout,false);
  const successfulRecord=await repository.getCandidateGrowthReport(actor,candidateId);

  dependencies.requestStructuredCareerAnalysis=async()=>{throw Object.assign(Error("timeout"),{category:"provider_timeout"});};
  const failureRes=response();
  await handleStudentAnalysis(request("POST",{candidateId,mode:"career_coach"}),failureRes,{provider:"siliconflow",apiKey:"test",baseUrl:"https://provider.invalid",model:"Qwen/Qwen3-8B"},dependencies);
  assert.equal(failureRes.body.resultType,"refresh_failed");
  assert.match(failureRes.body.message,/last successful analysis/);
  assert.deepEqual(await repository.getCandidateGrowthReport(actor,candidateId),successfulRecord);

  const emptyRepository=createInMemoryRepository();
  const baselineRes=response();
  await handleStudentAnalysis(request("POST",{candidateId,mode:"career_coach"}),baselineRes,{provider:"siliconflow",apiKey:"test",baseUrl:"https://provider.invalid",model:"Qwen/Qwen3-8B"},{...dependencies,repository:emptyRepository});
  assert.equal(baselineRes.body.resultType,"deterministic_fallback");
  assert.equal(baselineRes.body.report.reportVersion,1);
  assert.ok(baselineRes.body.report.mergedReport);

  const root=path.resolve(__dirname,"..");
  const frontend=fs.readFileSync(path.join(root,"career-ai-workflows.js"),"utf8");
  const styles=fs.readFileSync(path.join(root,"styles.css"),"utf8");
  const index=fs.readFileSync(path.join(root,"index.html"),"utf8");
  const app=fs.readFileSync(path.join(root,"app.js"),"utf8");
  assert.equal((frontend.match(/data-growth-main-section=/g)||[]).length,3);
  assert.match(frontend,/Run AI analysis/);
  assert.match(frontend,/Run AI analysis again/);
  assert.match(frontend,/Running AI analysis…/);
  assert.doesNotMatch(frontend,/Analyse my career growth/);
  assert.doesNotMatch(frontend,/Refresh career plan/);
  assert.match(frontend,/Showing last successful analysis/);
  assert.match(frontend,/if \(!root \|\| growthState\.refreshStatus==="refreshing"\) return/);
  assert.match(frontend,/const requestId=\+\+growthState\.activeRequestId/);
  assert.match(frontend,/modernReport\?renderCareerAnalysis\(reportData\):hasReport\?renderLegacyCareerAnalysis\(reportData\)/);
  assert.match(frontend,/growthState\.displayedReport=payload\.report/);
  assert.doesNotMatch(frontend,/careerAnalysis=null/);
  assert.match(frontend,/function salaryProgressionRangeBars\(stages,bands\)/);
  assert.match(frontend,/Salary progression by career stage/);
  assert.match(frontend,/Shared scale: RM\/month/);
  assert.match(frontend,/Salary data unavailable/);
  assert.match(frontend,/--salary-start:/);
  assert.match(frontend,/--salary-typical:/);
  assert.doesNotMatch(frontend,/growth-salary-chart|<polyline|salaryProgressionSvg/);
  assert.match(styles,/\.growth-salary-range-row/);
  assert.match(styles,/\.growth-salary-typical/);
  assert.doesNotMatch(index,/careerPathNavigator/);
  assert.doesNotMatch(index,/id="useNavigatorExample"|id="saveNavigatorProfile"|id="resetNavigatorDemo"/);
  assert.doesNotMatch(app,/renderCareerPathNavigator/);
  assert.doesNotMatch(app,/useNavigatorExample|saveNavigatorProfile|resetNavigatorDemo|navigatorSaveMessage/);
  const route=fs.readFileSync(path.join(root,"server.js"),"utf8");
  assert.match(route,/\["GET","POST"\]\.includes\(req\.method\).*\/api\/ai\/student-analysis/);
  const postgres=fs.readFileSync(path.join(root,"server/postgres-careeros-repository.js"),"utf8");
  assert.match(postgres,/getCandidateGrowthReport/);
  assert.match(postgres,/saveCandidateGrowthReport/);
  const migrationDiff=execFileSync("git",["diff","--name-only","--","db/migrations"],{cwd:root,encoding:"utf8"}).trim();
  assert.equal(migrationDiff,"","Candidate growth persistence must not add a migration");
  const employerDiff=execFileSync("git",["diff","--name-only","--","server/employer-candidate-potential-endpoint.js"],{cwd:root,encoding:"utf8"}).trim();
  assert.equal(employerDiff,"","Employer Candidate analysis must remain unchanged");
  console.log(`Candidate Growth Coach focused tests passed; prompt bytes: ${Buffer.byteLength(prompt)}`);
})().catch((error)=>{
  console.error(error);
  process.exitCode=1;
});
