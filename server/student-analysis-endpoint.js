const { getCareerRepository } = require("./career-repository-provider");
const { requestStructuredCareerAnalysis } = require("./structured-career-ai");
const { buildStudentAnalysisSnapshot } = require("./student-analysis-snapshot");

const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map();
const text = (value, max = 500) => typeof value === "string" ? value.trim().slice(0, max) : "";
const list = (value, max = 240, count = 10) => [...new Set(Array.isArray(value) ? value.map((item)=>text(item,max)).filter(Boolean).slice(0,count) : [])];
const score = (value) => Math.max(0,Math.min(100,Math.round(Number(value)||0)));
const send = (res,status,payload) => {res.statusCode=status;res.setHeader("Content-Type","application/json; charset=utf-8");res.setHeader("Cache-Control","no-store");res.end(JSON.stringify(payload));};
async function readBody(req){let raw="";for await(const chunk of req){raw+=chunk;if(raw.length>20000)throw Error("too large");}return raw?JSON.parse(raw):{};}

function trajectory(value) {
  const checkpoints = ["Now","3 months","6 months","9 months","12 months","Graduation"];
  const items = Array.isArray(value) ? value : [];
  return checkpoints.map((label,index)=>{
    const item=items.find((entry)=>text(entry?.label,40).toLowerCase()===label.toLowerCase())||items[index]||{};
    return {label,readiness:score(item.readiness),milestone:text(item.milestone,180)||"Continue the proposed evidence plan."};
  });
}

function normalizeCareerCoach(value) {
  if(!value||typeof value!=="object"||Array.isArray(value))throw Error("invalid schema");
  const paths=(Array.isArray(value.careerPaths)?value.careerPaths:[]).slice(0,3).map((item)=>({
    name:text(item?.name,120),fitScore:score(item?.fitScore),confidence:["High","Medium","Low"].includes(item?.confidence)?item.confidence:"Medium",
    why:list(item?.why,220,5),gaps:list(item?.gaps,220,5),nextAction:text(item?.nextAction,240),trajectory:trajectory(item?.trajectory)
  })).filter((item)=>item.name);
  if(!paths.length)throw Error("invalid schema");
  return {
    summary:text(value.summary,700),readinessStage:text(value.readinessStage,120),strengths:list(value.strengths,220,8),
    priorityGaps:list(value.priorityGaps,220,8),careerPaths:paths,
    roadmap:(Array.isArray(value.roadmap)?value.roadmap:[]).slice(0,3).map((item)=>({period:text(item?.period,80),actions:list(item?.actions,220,3)})).filter((item)=>item.period),
    assumptions:list(value.assumptions,220,6)
  };
}

function coverage(value) {
  return (Array.isArray(value)?value:[]).slice(0,7).map((item)=>({area:text(item?.area,100),score:score(item?.score)})).filter((item)=>item.area);
}

function normalizeCoursePlanner(value, allowedCourses) {
  if(!value||typeof value!=="object"||Array.isArray(value))throw Error("invalid schema");
  const byId=new Map(allowedCourses.map((course)=>[course.courseId,course]));
  const priorities=new Set(["Take next","Take later","Optional","Not a priority for this direction"]);
  const recommendations=(Array.isArray(value.recommendations)?value.recommendations:[]).filter((item)=>byId.has(text(item?.courseId,220))).slice(0,12).map((item)=>{
    const course=byId.get(text(item.courseId,220));
    return {courseId:course.courseId,courseName:course.name,priority:priorities.has(item.priority)?item.priority:"Optional",reason:text(item.reason,300),skillsCovered:list(item.skillsCovered,120,8),timing:text(item.timing,120),workloadNote:text(item.workloadNote,220)};
  });
  const recommendedIds=new Set(recommendations.map((item)=>item.courseId));
  return {
    summary:text(value.summary,700),targetDirection:text(value.targetDirection,160),currentStrengths:list(value.currentStrengths,220,8),
    missingAreas:list(value.missingAreas,220,8),recommendations,currentCoverage:coverage(value.currentCoverage),
    projectedCoverage:coverage(value.projectedCoverage),sequence:list(value.sequence,220,12).filter((id)=>recommendedIds.has(id)),
    cautions:list(value.cautions,220,6).filter((item)=>!/\bprerequisite\b/i.test(item))
  };
}

function readinessPath(name,index,snapshot) {
  const base=Math.min(72,38+snapshot.skills.length*2+snapshot.projects.length*4+snapshot.research.length*2-index*5);
  return {name,fitScore:Math.max(40,base-index*4),confidence:index===0?"High":"Medium",why:[`${snapshot.skills.length} saved skill signals support this direction.`,`${snapshot.projects.length+snapshot.research.length} project or research records provide evidence.`],gaps:snapshot.marketplace.commonMissingSkills.slice(index,index+3),nextAction:index===0?"Strengthen one backend project with database and deployment proof.":"Map one current project to this path's common role requirements.",trajectory:["Now","3 months","6 months","9 months","12 months","Graduation"].map((label,step)=>({label,readiness:Math.min(92,base+step*8),milestone:step===0?"Current profile":step<3?"Complete one targeted learning and evidence milestone.":"Apply the improved evidence in projects and internship preparation."}))};
}

function careerFallback(snapshot) {
  const names=(snapshot.targetRoles.length?snapshot.targetRoles:["Software Engineering","Data Engineering","Backend Development"]).slice(0,3).map((name)=>name.replace(/\s+Intern$/i,""));
  return {summary:`${snapshot.education.year} ${snapshot.education.degree} student with practical software, data, and research evidence.`,readinessStage:"Building internship-ready evidence",strengths:snapshot.skills.slice(0,5).map((item)=>`${item.name}: ${item.proficiency}`),priorityGaps:snapshot.marketplace.commonMissingSkills.slice(0,5),careerPaths:names.map((name,index)=>readinessPath(name,index,snapshot)),roadmap:[{period:"Next 30 days",actions:["Choose one primary direction.","Improve one existing project README and proof link.","Map current skills to five suitable internship roles."]},{period:"Next 3 months",actions:["Complete one backend API project.","Add SQL and database evidence.","Practise explaining project decisions."]},{period:"Next 6-12 months",actions:["Complete planned cloud and web coursework.","Apply to aligned internship and entry roles.","Review progress with a university advisor."]}],assumptions:["Actions are completed consistently alongside the saved course plan.","This scenario is guidance, not an employment guarantee."]};
}

const AREAS=["Programming","Software engineering","Databases","Data and analytics","Cloud and infrastructure","AI fundamentals","Career readiness"];
function courseFallback(snapshot,allowedCourses,targetDirection) {
  const completed=new Set(snapshot.courses.completed.map((course)=>course.courseId));
  const planned=new Set(snapshot.courses.planned.map((course)=>course.courseId));
  const candidates=allowedCourses.filter((course)=>!completed.has(course.courseId)).slice(0,12);
  const recommendations=candidates.map((course,index)=>({courseId:course.courseId,courseName:course.name,priority:index<3?"Take next":index<7?"Take later":"Optional",reason:`Builds verified curriculum evidence relevant to ${targetDirection}.`,skillsCovered:[course.name],timing:planned.has(course.courseId)?"Already planned":"Review for the next available study period",workloadNote:"Balance with the official programme schedule and current workload."}));
  const current=AREAS.map((area,index)=>({area,score:Math.min(85,40+snapshot.courses.completed.length*5+(index<3?8:0))}));
  return {summary:`The saved plan covers ${snapshot.courses.completed.length} completed and ${snapshot.courses.planned.length} planned verified courses.`,targetDirection,currentStrengths:snapshot.courses.completed.slice(0,4).map((course)=>course.name),missingAreas:["Deployment evidence","Advanced database practice","Career-ready project explanation"],recommendations,currentCoverage:current,projectedCoverage:current.map((item)=>({...item,score:Math.min(95,item.score+15)})),sequence:recommendations.slice(0,4).map((item)=>item.courseId),cautions:["Confirm official sequencing and workload with the university."]};
}

function prompt(mode,snapshot,allowedCourses,targetDirection) {
  const rules=["Use only supplied student data.","Use only supplied course catalog entries.","Do not invent qualifications, courses, experience, or official prerequisites.","Distinguish current facts from recommendations.","Keep explanations concise and practical for a student.","Return JSON only.","Do not guarantee employment or make hiring decisions.","Do not expose private fields."];
  if(mode==="career_coach")return `${rules.join("\n")}\nReturn: summary, readinessStage, strengths, priorityGaps, careerPaths (three paths with name, fitScore 0-100, confidence, why, gaps, nextAction, and six trajectory checkpoints), roadmap, assumptions.\nStudent snapshot: ${JSON.stringify(snapshot)}`;
  return `${rules.join("\n")}\nReturn: summary, targetDirection, currentStrengths, missingAreas, recommendations, currentCoverage, projectedCoverage, sequence, cautions. Recommend only supplied courseId values. Coverage scores must be integers 0-100. Do not invent prerequisites.\nTarget direction: ${targetDirection}\nStudent snapshot: ${JSON.stringify(snapshot)}\nAllowed course catalog: ${JSON.stringify(allowedCourses)}`;
}

async function handleStudentAnalysis(req,res,config) {
  if(req.method!=="POST")return send(res,405,{ok:false,message:"Method not allowed."});
  let body;try{body=await readBody(req);}catch{return send(res,400,{ok:false,message:"Invalid analysis request."});}
  const candidateId=text(body.candidateId,120);const mode=text(body.mode,40);const targetDirection=text(body.targetDirection,160);
  if(req.headers["x-careeros-demo-role"]!=="candidate"||req.headers["x-careeros-demo-id"]!==candidateId||!["career_coach","course_planner"].includes(mode))return send(res,403,{ok:false,message:"Analysis is unavailable."});
  const repository=getCareerRepository();if(!repository)return send(res,503,{ok:false,message:"Student profile storage is unavailable."});
  let built;try{built=await buildStudentAnalysisSnapshot(candidateId,repository);}catch{return send(res,404,{ok:false,message:"Student profile is unavailable."});}
  const key=`${built.hash}:${mode}:${targetDirection}`;const cached=cache.get(key);
  if(cached&&Date.now()-cached.createdAt<CACHE_TTL_MS)return send(res,200,{...cached.payload,cached:true});
  const fallback=()=>mode==="career_coach"?careerFallback(built.snapshot):courseFallback(built.snapshot,built.allowedCourses,targetDirection||built.snapshot.targetRoles[0]||"Software Engineering");
  let analysis;let responseMode="demo-fallback";
  const configured=config.provider==="siliconflow"&&Boolean(config.apiKey&&config.baseUrl);
  if(configured){
    try{
      analysis=await requestStructuredCareerAnalysis({config,scope:`student_analysis_${mode}`,prompt:prompt(mode,built.snapshot,built.allowedCourses,targetDirection),normalize:(value)=>mode==="career_coach"?normalizeCareerCoach(value):normalizeCoursePlanner(value,built.allowedCourses)});
      responseMode="siliconflow";
    }catch{analysis=fallback();}
  }else analysis=fallback();
  const payload={ok:true,mode:responseMode,cached:false,analysis};
  cache.set(key,{createdAt:Date.now(),payload});
  return send(res,200,payload);
}

module.exports={careerFallback,handleStudentAnalysis,normalizeCareerCoach,normalizeCoursePlanner,courseFallback};
