const assert = require("node:assert/strict");
const { handleEmployerCandidatePotential, normalizeCandidatePotential } = require("../server/employer-candidate-potential-endpoint");
const { publicProfile } = require("../server/candidate-profile-schema");
const { buildCanonicalProfile } = require("../server/single-ucsi-demo-scenario");

const config = { provider:"siliconflow", baseUrl:"https://example.test/v1", apiKey:"test-only", model:"Qwen/Qwen3-8B" };
const candidateId = "demo-ucsi-aisha-rahman";
const analysis = {
  summary:"The public Profile shows a developing technical foundation.",
  confidence:"Medium",
  currentStage:"Developing profile",
  strengths:[{title:"Data foundation",evidence:"SQL and dashboard project records are present."}],
  developmentAreas:[{title:"Project evidence",reason:"More outcome detail would strengthen the evidence.",suggestion:"Add one measurable project outcome."}],
  roleFit:[{role:"Data Analyst Intern",fitScore:72,reason:"The role aligns with the supplied data skills and target role."}],
  trajectory:[
    {label:"Now",score:42,milestone:"Current Profile"},
    {label:"6 months",score:53,milestone:"Stronger project evidence"},
    {label:"12 months",score:64,milestone:"Internship-ready evidence"},
    {label:"24 months",score:73,milestone:"Graduate profile development"},
    {label:"36 months",score:80,milestone:"Early-career skill growth"}
  ],
  recruiterGuidance:["Ask about the dashboard project contribution and outcomes."],
  assumptions:["Suggested actions are completed."]
};

function request() { return {method:"POST",headers:{"x-careeros-demo-role":"employer","x-careeros-demo-id":"demo-employer-operations"}}; }
function response() {
  return {
    statusCode:0,headers:{},body:"",
    setHeader(name,value){this.headers[name]=value;},
    end(value){this.body=String(value||"");}
  };
}

const profile=publicProfile({...buildCanonicalProfile(),savedByUser:true});
let stored=null;
const repository={
  async getPublicProfile(){return profile;},
  async getEmployerCandidateAnalysis(){return stored;},
  async saveEmployerCandidateAnalysis(_actor,record){stored={recordType:"employer-candidate-potential-analysis",...record};return stored;}
};

async function invoke(action) {
  const res=response();
  await handleEmployerCandidatePotential(request(),res,{candidateId,action},config,{repository});
  return {status:res.statusCode,payload:JSON.parse(res.body)};
}

async function run() {
  const variant={...analysis,confidence:"medium",currentStage:"developing profile",trajectory:analysis.trajectory.map((item)=>({...item,label:item.label.toUpperCase()}))};
  const normalized=normalizeCandidatePotential(variant,["Data Analyst Intern"]);
  assert.equal(normalized.confidence,"Medium");
  assert.equal(normalized.currentStage,"Developing profile");
  assert.deepEqual(normalized.trajectory.map((item)=>item.label),["Now","6 months","12 months","24 months","36 months"]);
  const snakeCase=normalizeCandidatePotential({
    ...analysis,
    current_stage:"Developing profile",
    currentStage:undefined,
    development_areas:analysis.developmentAreas,
    developmentAreas:undefined,
    role_fit:analysis.roleFit.map(({role,fitScore,reason})=>({target_role:role,score:fitScore,reason})),
    roleFit:undefined,
    recruiter_guidance:analysis.recruiterGuidance,
    recruiterGuidance:undefined
  },["Data Analyst Intern"]);
  assert.deepEqual(snakeCase,analysis,"normalizer should preserve the frontend-compatible contract");
  const keyedTrajectory=normalizeCandidatePotential({
    ...analysis,
    trajectory:Object.fromEntries(analysis.trajectory.map(({label,...item})=>[label,item]))
  },["Data Analyst Intern"]);
  assert.deepEqual(keyedTrajectory,analysis,"known time-keyed trajectory objects should normalize to the frontend array");
  assert.throws(
    ()=>normalizeCandidatePotential({summary:"Incomplete"},["Data Analyst Intern"]),
    (error)=>error.name==="CandidateValidationError"&&error.path==="confidence"&&error.issue==="missing"
  );
  const originalFetch=global.fetch;
  const originalLog=console.log;
  console.log=()=>{};
  try {
    global.fetch=async()=>({ok:true,status:200,async json(){return{choices:[{message:{content:JSON.stringify(analysis)}}]};}});
    const success=await invoke("analyze");
    assert.equal(success.status,200);
    assert.equal(success.payload.analysisState,"ready");
    assert.equal(success.payload.analysis.summary,analysis.summary);
    const lastSuccessfulRecord=stored;

    const privateSentinel="PRIVATE_CANDIDATE_VALUE";
    const diagnosticLines=[];
    console.log=(line)=>{try{diagnosticLines.push(JSON.parse(line));}catch{}};
    global.fetch=async()=>({
      ok:true,status:200,
      async json(){return{choices:[{message:{content:JSON.stringify({...analysis,summary:privateSentinel,trajectory:{unexpected:{}}})}}]};}
    });
    const invalid=await invoke("analyze");
    assert.equal(invalid.status,503);
    assert.equal(stored,lastSuccessfulRecord,"a failed refresh must not replace the last successful persisted analysis");
    const validationDiagnostic=diagnosticLines.find((item)=>item.event==="candidate_analysis_validation");
    assert.equal(validationDiagnostic.path,"trajectory");
    assert.equal(validationDiagnostic.issue,"invalid_type");
    assert.equal(JSON.stringify(diagnosticLines).includes(privateSentinel),false,"diagnostics must not contain private field values");

    let calls=0;
    console.log=()=>{};
    global.fetch=async()=>{calls+=1;throw Object.assign(new TypeError("fetch failed"),{cause:{code:"ECONNRESET"}});};
    const failure=await invoke("analyze");
    assert.equal(failure.status,503);
    assert.equal(failure.payload.message,"We couldn't complete the analysis. Please try again.");
    assert.equal(calls,2,"route should stop after one retry");
    assert.equal(stored,lastSuccessfulRecord,"a failed retry must preserve the saved analysis version and date");

    stored=null;
    calls=0;
    const firstFailure=await invoke("analyze");
    assert.equal(firstFailure.status,503);
    assert.equal(stored.status,"failed","an initial failure remains persistable when no successful analysis exists");
    assert.equal(stored.analysisJson,null);
  } finally {
    global.fetch=originalFetch;
    console.log=originalLog;
  }
  console.log("employer candidate-potential route tests passed");
}

run().catch((error)=>{console.error(error);process.exitCode=1;});
