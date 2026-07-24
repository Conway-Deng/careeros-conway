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

class CandidateValidationError extends Error{
  constructor(path,issue,expected,actual,details={}){
    super("invalid candidate analysis schema");
    this.name="CandidateValidationError";
    this.path=path;
    this.issue=issue;
    this.expected=expected;
    this.actualType=actual===null?"null":Array.isArray(actual)?"array":typeof actual;
    this.arrayLength=Array.isArray(actual)?actual.length:null;
    this.objectKeys=actual&&typeof actual==="object"&&!Array.isArray(actual)?Object.keys(actual).filter((key)=>/^[A-Za-z0-9_-]{1,60}$/.test(key)).slice(0,30):[];
    Object.assign(this,details);
  }
}
function invalid(path,issue,expected,actual,details){throw new CandidateValidationError(path,issue,expected,actual,details);}
function absenceIssue(value){return value===undefined?"missing":value===null?"null":"empty";}
function send(res,status,payload){res.statusCode=status;res.setHeader("Content-Type","application/json; charset=utf-8");res.setHeader("Cache-Control","no-store");res.end(JSON.stringify(payload));}
function objectList(value,count,normalizer){return Array.isArray(value)?value.slice(0,count).map(normalizer).filter(Boolean):[];}
function score(value,path){const number=Number(value);if(value===null||value===""||!Number.isInteger(number)||number<0||number>100)invalid(path,"invalid_number","integer from 0 to 100",value);return number;}
function field(value,...names){
  if(!value||typeof value!=="object")return undefined;
  const fields=new Map(Object.entries(value).map(([key,item])=>[key.toLowerCase().replace(/[^a-z0-9]/g,""),item]));
  for(const name of names){const match=fields.get(name.toLowerCase().replace(/[^a-z0-9]/g,""));if(match!==undefined)return match;}
  return undefined;
}
function trajectoryItems(value){
  if(Array.isArray(value))return value;
  if(!value||typeof value!=="object")return value;
  const keys=Object.keys(value);
  if(keys.length!==TRAJECTORY_LABELS.length)return value;
  const items=TRAJECTORY_LABELS.map((label)=>field(value,label));
  if(items.some((item)=>item===undefined))return value;
  return items.map((item,index)=>item&&typeof item==="object"&&!Array.isArray(item)?{...item,label:TRAJECTORY_LABELS[index]}:item);
}
function safeOutput(value){
  const joined=JSON.stringify(value);
  if(/\b(?:should|recommend(?:ed|s|ing)?)\s+(?:hire|reject)\b|\b(?:hire|reject)\s+the candidate\b|\bhiring probability\b|\bguaranteed career success\b/i.test(joined))invalid("$","unsafe_decision_language","analysis without hiring decisions",value);
  if(/\b(?:race|religion|gender|ethnicity|disability|marital status|sexual orientation)\b/i.test(joined))invalid("$","protected_trait_reference","analysis without protected traits",value);
}
function logValidationDiagnostic(error){
  if(!(error instanceof CandidateValidationError))return;
  console.log(JSON.stringify({
    event:"candidate_analysis_validation",
    path:error.path,
    issue:error.issue,
    expected:error.expected,
    actualType:error.actualType,
    arrayLength:error.arrayLength,
    objectKeys:error.objectKeys
  }));
}
function normalizeCandidatePotential(value,allowedRoles){
  if(!value||typeof value!=="object"||Array.isArray(value))invalid("$","invalid_type","object",value);
  const allowed=new Map(allowedRoles.map((role)=>[role.toLowerCase(),role]));
  const summary=text(field(value,"summary","overallSummary"),700);const confidence=CONFIDENCE.get(text(field(value,"confidence","confidenceLevel"),20).toLowerCase());const currentStage=STAGES.get(text(field(value,"currentStage","stage"),40).toLowerCase());
  if(!summary)invalid("summary",absenceIssue(field(value,"summary","overallSummary")),"non-empty string",field(value,"summary","overallSummary"),{objectKeys:Object.keys(value).filter((key)=>/^[A-Za-z0-9_-]{1,60}$/.test(key)).slice(0,30)});
  if(!confidence)invalid("confidence",field(value,"confidence","confidenceLevel")==null?absenceIssue(field(value,"confidence","confidenceLevel")):"invalid_enum",["Low","Medium","High"],field(value,"confidence","confidenceLevel"));
  if(!currentStage)invalid("currentStage",field(value,"currentStage","stage")==null?absenceIssue(field(value,"currentStage","stage")):"invalid_enum",["Early profile","Developing profile","Internship-ready","Graduate-ready"],field(value,"currentStage","stage"));
  const strengths=objectList(field(value,"strengths"),6,(item)=>{const title=text(field(item,"title"),120),evidence=text(field(item,"evidence"),300);return title&&evidence?{title,evidence}:null;});
  const developmentAreas=objectList(field(value,"developmentAreas"),6,(item)=>{const title=text(field(item,"title"),120),reason=text(field(item,"reason"),300),suggestion=text(field(item,"suggestion"),300);return title&&reason&&suggestion?{title,reason,suggestion}:null;});
  const roleFit=objectList(field(value,"roleFit"),3,(item,index)=>{const requested=text(field(item,"role","targetRole"),140);const role=allowed.get(requested.toLowerCase());const reason=text(field(item,"reason"),300);return role&&reason?{role,fitScore:score(field(item,"fitScore","score"),`roleFit[${index}].fitScore`),reason}:null;});
  const rawTrajectory=trajectoryItems(field(value,"trajectory"));
  if(!Array.isArray(rawTrajectory))invalid("trajectory",rawTrajectory==null?absenceIssue(rawTrajectory):"invalid_type","array with exactly 5 items",rawTrajectory);
  if(rawTrajectory.length!==5)invalid("trajectory","invalid_length","array with exactly 5 items",rawTrajectory);
  const trajectory=objectList(rawTrajectory,5,(item,index)=>{
    if(!item||typeof item!=="object"||Array.isArray(item))invalid(`trajectory[${index}]`,"invalid_type","object",item);
    const label=text(field(item,"label"),30),expected=TRAJECTORY_LABELS[index],milestone=text(field(item,"milestone"),180);
    if(!label)invalid(`trajectory[${index}].label`,absenceIssue(field(item,"label")),expected,field(item,"label"));
    if(label.toLowerCase()!==expected.toLowerCase())invalid(`trajectory[${index}].label`,"invalid_enum",expected,field(item,"label"));
    if(!milestone)invalid(`trajectory[${index}].milestone`,absenceIssue(field(item,"milestone")),"non-empty string",field(item,"milestone"),{objectKeys:Object.keys(item).filter((key)=>/^[A-Za-z0-9_-]{1,60}$/.test(key)).slice(0,30)});
    return{label:expected,score:score(field(item,"score"),`trajectory[${index}].score`),milestone};
  });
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
    `Return only one final JSON object in message.content, with no Markdown fences, explanation, or reasoning text. Required schema: {"summary":string,"confidence":"Low"|"Medium"|"High","currentStage":"Early profile"|"Developing profile"|"Internship-ready"|"Graduate-ready","strengths":[{"title":string,"evidence":string}],"developmentAreas":[{"title":string,"reason":string,"suggestion":string}],"roleFit":[{"role":string,"fitScore":integer 0..100,"reason":string}],"trajectory":[{"label":"Now","score":integer 0..100,"milestone":string},{"label":"6 months","score":integer 0..100,"milestone":string},{"label":"12 months","score":integer 0..100,"milestone":string},{"label":"24 months","score":integer 0..100,"milestone":string},{"label":"36 months","score":integer 0..100,"milestone":string}],"recruiterGuidance":[string],"assumptions":[string]}. All properties are required; arrays may be empty except trajectory, which must be an ordered array with exactly five items. Use the exact camelCase property names and do not return trajectory as an object keyed by labels.`,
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
    const analysis=await requestStructuredCareerAnalysis({config,scope:"employer_candidate_potential",prompt:promptFor(built.snapshot,built.syntheticReference),normalize:(value)=>{try{return normalizeCandidatePotential(value,allowedRoles);}catch(error){logValidationDiagnostic(error);throw error;}}});
    const record=await repository.saveEmployerCandidateAnalysis(actor,{candidateId,profileHash:built.profileHash,profileUpdatedAt:built.profileUpdatedAt,analysisJson:analysis,createdAt:new Date().toISOString(),status:"ready"});
    return send(res,200,{ok:true,...publicRecord(record,built.profileHash),currentProfileUpdatedAt:built.profileUpdatedAt});
  }catch{
    try{await repository.saveEmployerCandidateAnalysis(actor,{candidateId,profileHash:saved?.profileHash||built.profileHash,profileUpdatedAt:saved?.profileUpdatedAt||built.profileUpdatedAt,analysisJson:saved?.analysisJson||null,createdAt:saved?.createdAt||new Date().toISOString(),status:"failed"});}catch{}
    return send(res,503,{ok:false,message:"We couldn't complete the analysis. Please try again."});
  }
}

module.exports={CandidateValidationError,handleEmployerCandidatePotential,normalizeCandidatePotential};
