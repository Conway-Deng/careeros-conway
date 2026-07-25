const { getCareerRepository } = require("./career-repository-provider");
const { requestStructuredCareerAnalysis } = require("./structured-career-ai");
const { buildStudentAnalysisSnapshot } = require("./student-analysis-snapshot");
const { buildCandidateGrowthPlan } = require("./candidate-growth-plan");
const { CANDIDATE_GROWTH_CAREERS, CANDIDATE_GROWTH_PATHWAYS } = require("../data/candidate-growth-catalogue");

const CACHE_TTL_MS = 10 * 60 * 1000;
const CANDIDATE_GROWTH_MAX_TOKENS = 800;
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

const words = (value, count) => text(value, 500).split(/\s+/).filter(Boolean).slice(0, count).join(" ");
const candidateActor = (candidateId) => ({id:candidateId,role:"candidate",studentId:candidateId});

function buildCandidateGrowthPrompt(snapshot, plan) {
  const input = {
    student:{
      stage:text(snapshot.education?.year,40),
      interestTags:[...(snapshot.targetRoles || []),...(snapshot.interests || [])].slice(0,6).map((item)=>text(item,45))
    },
    careers:plan.selectedCareerDirections.map((career)=>({
      careerId:career.careerId,
      strengthTags:career.strengthTags.slice(0,3).map((item)=>text(item,30)),
      gapTags:career.gapTags.slice(0,3).map((item)=>text(item,30))
    })),
    transitionIds:Object.values(plan.transitionOptions).flat().map((item)=>item.transitionId),
    actionIds:plan.actionPlan.flatMap((period)=>period.actions.map((item)=>item.actionId)),
    limitations:plan.limitations.slice(0,2).map((item)=>text(item,60))
  };
  return `Explain controlled Candidate career selections. Do not add IDs, careers, actions, salaries or evidence.
INPUT:${JSON.stringify(input)}
JSON only:
{"overview":{"summary":"maximum 60 words","confidence":"High|Medium|Low"},"careerNotes":[{"careerId":"controlled ID","fitReason":"maximum 35 words","strengthSummary":"maximum 30 words","gapSummary":"maximum 30 words"}],"transitionNotes":[{"transitionId":"controlled ID","reason":"maximum 25 words"}],"actionNotes":[{"actionId":"controlled ID","reason":"maximum 20 words"}],"limitations":["maximum two concise strings"]}
Use supplied IDs only. Max 3 careerNotes, 9 transitionNotes and 9 actionNotes.`;
}

function normalizeCandidateGrowthExplanations(value, plan) {
  if(!value||typeof value!=="object"||Array.isArray(value))throw Error("invalid schema");
  const careerIds=new Set(plan.selectedCareerDirections.map((item)=>item.careerId));
  const transitionIds=new Set(Object.values(plan.transitionOptions).flat().map((item)=>item.transitionId));
  const actionIds=new Set(plan.actionPlan.flatMap((period)=>period.actions.map((item)=>item.actionId)));
  const careerNotes=Array.isArray(value.careerNotes)?value.careerNotes.slice(0,3):[];
  const transitionNotes=Array.isArray(value.transitionNotes)?value.transitionNotes.slice(0,9):[];
  const actionNotes=Array.isArray(value.actionNotes)?value.actionNotes.slice(0,9):[];
  if(careerNotes.some((item)=>!careerIds.has(text(item?.careerId,100))))throw Error("unknown career ID");
  if(transitionNotes.some((item)=>!transitionIds.has(text(item?.transitionId,100))))throw Error("unknown transition ID");
  if(actionNotes.some((item)=>!actionIds.has(text(item?.actionId,100))))throw Error("unknown action ID");
  const summary=words(value.overview?.summary,60);
  if(!summary)throw Error("invalid overview");
  return {
    overview:{summary,confidence:["High","Medium","Low"].includes(value.overview?.confidence)?value.overview.confidence:"Medium"},
    careerNotes:careerNotes.map((item)=>({careerId:item.careerId,fitReason:words(item.fitReason,35),strengthSummary:words(item.strengthSummary,30),gapSummary:words(item.gapSummary,30)})),
    transitionNotes:transitionNotes.map((item)=>({transitionId:item.transitionId,reason:words(item.reason,25)})),
    actionNotes:actionNotes.map((item)=>({actionId:item.actionId,reason:words(item.reason,20)})),
    limitations:list(value.limitations,180,2)
  };
}

function mergeCandidateGrowthPlan(plan, explanations) {
  const careerNotes=new Map(explanations.careerNotes.map((item)=>[item.careerId,item]));
  const transitionNotes=new Map(explanations.transitionNotes.map((item)=>[item.transitionId,item.reason]));
  const actionNotes=new Map(explanations.actionNotes.map((item)=>[item.actionId,item.reason]));
  return {
    ...plan,
    overview:explanations.overview,
    selectedCareerDirections:plan.selectedCareerDirections.map((career)=>{
      const note=careerNotes.get(career.careerId);
      return {...career,fitReason:note?.fitReason||career.fitReason,strengthSummary:note?.strengthSummary||"",gapSummary:note?.gapSummary||""};
    }),
    transitionOptions:Object.fromEntries(Object.entries(plan.transitionOptions).map(([careerId,items])=>[
      careerId,
      items.map((item)=>({...item,reason:transitionNotes.get(item.transitionId)||item.reason}))
    ])),
    actionPlan:plan.actionPlan.map((period)=>({...period,actions:period.actions.map((item)=>({...item,reason:actionNotes.get(item.actionId)||item.reason}))})),
    explanationLimitations:explanations.limitations
  };
}

function validGrowthRecord(record,candidateId) {
  const report=record?.mergedReport||record?.analysisJson||record;
  return Boolean(record&&record.recordType==="candidate-growth-report"&&record.candidateId===candidateId&&(report?.selectedCareerDirections?.length||report?.careerPaths?.length||report?.summary||report?.profileSummary));
}

function growthRecord(candidateId,profileVersion,reportVersion,resultType,deterministicPlan,aiExplanations,mergedReport) {
  const timestamp=new Date().toISOString();
  return {
    candidateId,
    reportId:`candidate-growth-report-${candidateId}`,
    reportVersion,
    profileVersion,
    resultType,
    generatedAt:timestamp,
    updatedAt:timestamp,
    deterministicPlan,
    aiExplanations,
    mergedReport
  };
}

async function saveBaseline(repository,actor,candidateId,profileVersion,plan,existing) {
  if(validGrowthRecord(existing,candidateId))return existing;
  const record=growthRecord(candidateId,profileVersion,1,"deterministic_fallback",plan,null,plan);
  return repository.saveCandidateGrowthReport(actor,record);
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

async function handleStudentAnalysis(req,res,config,dependencies={}) {
  if(!["GET","POST"].includes(req.method))return send(res,405,{ok:false,message:"Method not allowed."});
  let body={};
  if(req.method==="POST"){try{body=await readBody(req);}catch{return send(res,400,{ok:false,message:"Invalid analysis request."});}}
  else{
    const query=new URL(req.url||"/","http://localhost").searchParams;
    body={candidateId:query.get("candidateId"),mode:query.get("mode")};
  }
  const candidateId=text(body.candidateId,120);const mode=text(body.mode,40);const targetDirection=text(body.targetDirection,160);
  if(req.headers["x-careeros-demo-role"]!=="candidate"||req.headers["x-careeros-demo-id"]!==candidateId||!["career_coach","course_planner"].includes(mode))return send(res,403,{ok:false,message:"Analysis is unavailable."});
  const repository=dependencies.repository||getCareerRepository();if(!repository)return send(res,503,{ok:false,message:"Student profile storage is unavailable."});
  const buildSnapshot=dependencies.buildStudentAnalysisSnapshot||buildStudentAnalysisSnapshot;
  const requestProvider=dependencies.requestStructuredCareerAnalysis||requestStructuredCareerAnalysis;
  let built;try{built=await buildSnapshot(candidateId,repository);}catch{return send(res,404,{ok:false,message:"Student profile is unavailable."});}
  if(mode==="career_coach"){
    if(typeof repository.getCandidateGrowthReport!=="function"||typeof repository.saveCandidateGrowthReport!=="function")return send(res,503,{ok:false,message:"Career plan storage is unavailable."});
    const actor=candidateActor(candidateId);
    const deterministicPlan=buildCandidateGrowthPlan(built.snapshot,CANDIDATE_GROWTH_CAREERS,CANDIDATE_GROWTH_PATHWAYS);
    let saved;try{saved=await repository.getCandidateGrowthReport(actor,candidateId);}catch{return send(res,503,{ok:false,message:"Career plan storage is unavailable."});}
    if(req.method==="GET"){
      try{saved=await saveBaseline(repository,actor,candidateId,built.profileVersion,deterministicPlan,saved);}
      catch{return send(res,503,{ok:false,message:"Career plan storage is unavailable."});}
      return send(res,200,{ok:true,mode:saved.resultType==="provider_success"?"siliconflow":"demo-fallback",resultType:saved.resultType,fallbackUsed:saved.resultType!=="provider_success",report:saved});
    }
    const configured=config?.provider==="siliconflow"&&Boolean(config.apiKey&&config.baseUrl);
    if(configured){
      try{
        const promptText=buildCandidateGrowthPrompt(built.snapshot,deterministicPlan);
        const explanations=await requestProvider({
          config,
          scope:"candidate_growth_coach",
          prompt:promptText,
          maxTokens:CANDIDATE_GROWTH_MAX_TOKENS,
          retryOnTimeout:false,
          normalize:(value)=>normalizeCandidateGrowthExplanations(value,deterministicPlan)
        });
        const mergedReport=mergeCandidateGrowthPlan(deterministicPlan,explanations);
        const next=growthRecord(candidateId,built.profileVersion,(validGrowthRecord(saved,candidateId)?Number(saved.reportVersion)||0:0)+1,"provider_success",deterministicPlan,explanations,mergedReport);
        const stored=await repository.saveCandidateGrowthReport(actor,next);
        return send(res,200,{ok:true,mode:"siliconflow",resultType:"provider_success",fallbackUsed:false,report:stored});
      }catch{
        if(validGrowthRecord(saved,candidateId))return send(res,200,{ok:false,mode:"preserved",resultType:"refresh_failed",fallbackUsed:false,report:saved,message:"We couldn't refresh your career plan. The report below uses your last successful analysis."});
      }
    }else if(validGrowthRecord(saved,candidateId)){
      return send(res,200,{ok:false,mode:"preserved",resultType:"refresh_failed",fallbackUsed:false,report:saved,message:"We couldn't refresh your career plan. The report below uses your last successful analysis."});
    }
    try{
      const baseline=await saveBaseline(repository,actor,candidateId,built.profileVersion,deterministicPlan,saved);
      return send(res,200,{ok:true,mode:"demo-fallback",resultType:"deterministic_fallback",fallbackUsed:true,report:baseline,message:"AI wording is temporarily unavailable. Your evidence-based career plan is shown below."});
    }catch{return send(res,503,{ok:false,message:"Career plan storage is unavailable."});}
  }
  if(req.method!=="POST")return send(res,405,{ok:false,message:"Method not allowed."});
  const key=`${built.hash}:${mode}:${targetDirection}`;const cached=cache.get(key);
  if(cached&&Date.now()-cached.createdAt<CACHE_TTL_MS)return send(res,200,{...cached.payload,cached:true});
  const fallback=()=>courseFallback(built.snapshot,built.allowedCourses,targetDirection||built.snapshot.targetRoles[0]||"Software Engineering");
  let analysis;let responseMode="demo-fallback";
  const configured=config?.provider==="siliconflow"&&Boolean(config.apiKey&&config.baseUrl);
  if(configured){
    try{
      analysis=await requestProvider({config,scope:`student_analysis_${mode}`,prompt:prompt(mode,built.snapshot,built.allowedCourses,targetDirection),normalize:(value)=>normalizeCoursePlanner(value,built.allowedCourses)});
      responseMode="siliconflow";
    }catch{analysis=fallback();}
  }else analysis=fallback();
  const payload={ok:true,mode:responseMode,cached:false,analysis};
  cache.set(key,{createdAt:Date.now(),payload});
  return send(res,200,payload);
}

module.exports={CANDIDATE_GROWTH_MAX_TOKENS,buildCandidateGrowthPrompt,careerFallback,handleStudentAnalysis,mergeCandidateGrowthPlan,normalizeCandidateGrowthExplanations,normalizeCareerCoach,normalizeCoursePlanner,courseFallback};
