const { requestStructuredCareerAnalysis } = require("./structured-career-ai");
const { buildEmployerCandidateAnalysisSnapshot } = require("./employer-candidate-analysis-snapshot");
const { getCareerRepository } = require("./career-repository-provider");
const { demoActorFromRequest } = require("./access-scope");
const { CANDIDATE_ID } = require("./single-ucsi-demo-scenario");

const text=(value,length=500)=>typeof value==="string"?value.trim().slice(0,length):"";
const list=(value,length=180,count=12)=>[...new Set(Array.isArray(value)?value.map((item)=>text(item,length)).filter(Boolean).slice(0,count):[])];
const TRAJECTORY_LABELS=["Now","6 months","12 months","24 months","36 months"];
const STAGES=new Map(["Early profile","Developing profile","Internship-ready","Graduate-ready"].map((value)=>[value.toLowerCase(),value]));
const CONFIDENCE=new Map(["Low","Medium","High"].map((value)=>[value.toLowerCase(),value]));

function send(res,status,payload){res.statusCode=status;res.setHeader("Content-Type","application/json; charset=utf-8");res.setHeader("Cache-Control","no-store");res.end(JSON.stringify(payload));}
function objectList(value,count,normalizer){return Array.isArray(value)?value.slice(0,count).map(normalizer).filter(Boolean):[];}
function score(value){const number=Number(value);if(!Number.isInteger(number)||number<0||number>100)throw Error("invalid schema");return number;}
function field(value,...names){
  if(!value||typeof value!=="object")return undefined;
  const fields=new Map(Object.entries(value).map(([key,item])=>[key.toLowerCase().replace(/[^a-z0-9]/g,""),item]));
  for(const name of names){const match=fields.get(name.toLowerCase().replace(/[^a-z0-9]/g,""));if(match!==undefined)return match;}
  return undefined;
}
function safeOutput(value){
  const joined=JSON.stringify(value);
  if(/\b(?:should|recommend(?:ed|s|ing)?)\s+(?:hire|reject)\b|\b(?:hire|reject)\s+the candidate\b|\bhiring probability\b|\bguaranteed career success\b/i.test(joined))throw Error("invalid schema");
  if(/\b(?:race|religion|gender|ethnicity|disability|marital status|sexual orientation)\b/i.test(joined))throw Error("invalid schema");
}
function normalizeCandidatePotential(value,allowedRoles){
  if(!value||typeof value!=="object"||Array.isArray(value))throw Error("invalid schema");
  const allowed=new Map(allowedRoles.map((role)=>[role.toLowerCase(),role]));
  const summary=text(field(value,"summary","overallSummary"),700);const confidence=CONFIDENCE.get(text(field(value,"confidence","confidenceLevel"),20).toLowerCase());const currentStage=STAGES.get(text(field(value,"currentStage","stage"),40).toLowerCase());
  if(!summary||!confidence||!currentStage)throw Error("invalid schema");
  const strengths=objectList(field(value,"strengths"),6,(item)=>{const title=text(field(item,"title"),120),evidence=text(field(item,"evidence"),300);return title&&evidence?{title,evidence}:null;});
  const developmentAreas=objectList(field(value,"developmentAreas"),6,(item)=>{const title=text(field(item,"title"),120),reason=text(field(item,"reason"),300),suggestion=text(field(item,"suggestion"),300);return title&&reason&&suggestion?{title,reason,suggestion}:null;});
  const roleFit=objectList(field(value,"roleFit"),3,(item)=>{const requested=text(field(item,"role","targetRole"),140);const role=allowed.get(requested.toLowerCase());const reason=text(field(item,"reason"),300);return role&&reason?{role,fitScore:score(field(item,"fitScore","score")),reason}:null;});
  const rawTrajectory=field(value,"trajectory");
  if(!Array.isArray(rawTrajectory)||rawTrajectory.length!==5)throw Error("invalid schema");
  const trajectory=objectList(rawTrajectory,5,(item,index)=>{const label=text(field(item,"label"),30),expected=TRAJECTORY_LABELS[index],milestone=text(field(item,"milestone"),180);if(label.toLowerCase()!==expected.toLowerCase()||!milestone)throw Error("invalid schema");return{label:expected,score:score(field(item,"score")),milestone};});
  const result={summary,confidence,currentStage,strengths,developmentAreas,roleFit,trajectory,recruiterGuidance:list(field(value,"recruiterGuidance"),260,8),assumptions:list(field(value,"assumptions"),260,8)};
  safeOutput(result);
  return result;
}
function promptFor(snapshot,reference){
  return [
    "Assess Candidate development potential from the supplied public Profile evidence for human review.",
    "This is limited-data scenario guidance, not a hiring recommendation, hiring probability, scientific prediction, or guarantee.",
    "Use only supplied Profile facts. Never invent experience, qualifications, modules, employers, or outcomes. Distinguish evidence from assumptions.",
    "Do not analyse protected characteristics. Do not use hire, reject, or ranking language.",
    `Return only one final JSON object in message.content, with no Markdown fences, explanation, or reasoning text. Use these exact camelCase keys: summary, confidence (Low|Medium|High), currentStage (Early profile|Developing profile|Internship-ready|Graduate-ready), strengths [{title,evidence}], developmentAreas [{title,reason,suggestion}], roleFit [{role,fitScore,reason}], trajectory with exactly ${TRAJECTORY_LABELS.join(", ")}, recruiterGuidance, and assumptions. Scores must be integers from 0 to 100.`,
    `Public Candidate Profile: ${JSON.stringify(snapshot)}`,
    `${reference.label} Compact reference context: ${JSON.stringify(reference)}`
  ].join("\n\n");
}
function publicRecord(record,currentHash){
  if(!record)return{analysisState:"not-analysed",analysis:null};
  return{
    analysisState:record.status==="failed"?"failed":record.profileHash===currentHash?"ready":"profile-updated",
    analysis:record.analysisJson||null,
    analysedAt:record.createdAt||"",
    profileUpdatedAt:record.profileUpdatedAt||""
  };
}
async function handleEmployerCandidatePotential(req,res,body,config,dependencies={}){
  const actor=demoActorFromRequest(req);const candidateId=text(body.candidateId,120);const action=text(body.action,20);
  if(actor?.role!=="employer"||candidateId!==CANDIDATE_ID||!["load","analyze"].includes(action))return send(res,403,{ok:false,message:"Candidate analysis is unavailable."});
  const repository=dependencies.repository||getCareerRepository();
  if(!repository||typeof repository.getEmployerCandidateAnalysis!=="function"||typeof repository.saveEmployerCandidateAnalysis!=="function")return send(res,503,{ok:false,message:"We couldn't complete the analysis. Please try again."});
  let built;
  try{built=await buildEmployerCandidateAnalysisSnapshot(candidateId,repository,actor);}catch{return send(res,404,{ok:false,message:"Candidate analysis is unavailable."});}
  const saved=await repository.getEmployerCandidateAnalysis(actor,candidateId);
  if(action==="load")return send(res,200,{ok:true,...publicRecord(saved,built.profileHash),currentProfileUpdatedAt:built.profileUpdatedAt});
  if(config.provider!=="siliconflow"||!config.apiKey||!config.baseUrl)return send(res,503,{ok:false,message:"We couldn't complete the analysis. Please try again."});
  try{
    const allowedRoles=[...new Set([...built.snapshot.targetRoles,...built.snapshot.marketContext.topLocallyMatchedRoles.map((item)=>item.title)])];
    const analysis=await requestStructuredCareerAnalysis({config,scope:"employer_candidate_potential",prompt:promptFor(built.snapshot,built.syntheticReference),normalize:(value)=>normalizeCandidatePotential(value,allowedRoles)});
    const record=await repository.saveEmployerCandidateAnalysis(actor,{candidateId,profileHash:built.profileHash,profileUpdatedAt:built.profileUpdatedAt,analysisJson:analysis,createdAt:new Date().toISOString(),status:"ready"});
    return send(res,200,{ok:true,...publicRecord(record,built.profileHash),currentProfileUpdatedAt:built.profileUpdatedAt});
  }catch{
    try{await repository.saveEmployerCandidateAnalysis(actor,{candidateId,profileHash:saved?.profileHash||built.profileHash,profileUpdatedAt:saved?.profileUpdatedAt||built.profileUpdatedAt,analysisJson:saved?.analysisJson||null,createdAt:saved?.createdAt||new Date().toISOString(),status:"failed"});}catch{}
    return send(res,503,{ok:false,message:"We couldn't complete the analysis. Please try again."});
  }
}

module.exports={handleEmployerCandidatePotential,normalizeCandidatePotential};
