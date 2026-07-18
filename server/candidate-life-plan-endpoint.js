const { requestStructuredCareerAnalysis } = require("./structured-career-ai");

const MAX_BODY_LENGTH = 100000;
const text = (value, length = 500) => typeof value === "string" ? value.trim().slice(0, length) : "";
const list = (value, length = 140, count = 12) => [...new Set(Array.isArray(value) ? value.map((item) => text(item, length)).filter(Boolean).slice(0, count) : [])];

async function readBody(req) {
  let raw = "";
  for await (const chunk of req) { raw += chunk; if (raw.length > MAX_BODY_LENGTH) throw Error("too large"); }
  return raw ? JSON.parse(raw) : {};
}

function sanitizeCandidateLifePlanInput(body = {}) {
  const consent = body.consent || {};
  return {
    consented: consent.careerCoach === true,
    programme: text(body.programme, 180),
    studyStage: text(body.studyStage, 100),
    graduationYear: text(body.graduationYear, 20),
    age: consent.shareAge === true ? text(body.age, 3) : "",
    skills: list(body.skills),
    experiences: list(body.experiences, 400, 8),
    projects: list(body.projects, 400, 8),
    research: list(body.research, 400, 8),
    credentials: list(body.credentials, 220, 10),
    courses: list(body.courses, 180, 20),
    careerInterests: list(body.careerInterests),
    preferredIndustries: list(body.preferredIndustries),
    preferredLocations: list(body.preferredLocations),
    workModePreferences: list(body.workModePreferences),
    salaryGoal: consent.shareSalaryGoal === true ? text(body.salaryGoal, 180) : "",
    notes: text(body.notes, 1000),
  };
}

function scenario(value, label) {
  const item = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  return { label, direction: text(item.direction, 240), milestones: list(item.milestones, 240, 6), evidenceToBuild: list(item.evidenceToBuild, 240, 6), nextAction: text(item.nextAction, 240) };
}

function normalizeCandidateLifePlan(value, model, salaryGoal = "") {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("invalid schema");
  const confidence = Number(value.confidence);
  return {
    label: "SiliconFlow career-planning analysis",
    profileSummary: text(value.profileSummary, 600),
    strengths: list(value.strengths, 240, 8),
    gaps: list(value.gaps, 240, 8),
    roleFamilies: list(value.roleFamilies, 160, 8),
    industries: list(value.industries, 160, 8),
    scenarios: {
      foundation: scenario(value.scenarios?.foundation, "Foundation scenario"),
      target: scenario(value.scenarios?.target, "Target scenario"),
      stretch: scenario(value.scenarios?.stretch, "Stretch scenario"),
    },
    timeline: list(value.timeline, 300, 10),
    learningAreas: list(value.learningAreas, 220, 10),
    projectsToBuild: list(value.projectsToBuild, 240, 8),
    experienceToSeek: list(value.experienceToSeek, 240, 8),
    networkingActions: list(value.networkingActions, 240, 8),
    applicationStrategy: list(value.applicationStrategy, 240, 8),
    risksAndTradeoffs: list(value.risksAndTradeoffs, 240, 8),
    assumptions: list(value.assumptions, 240, 8),
    confidence: Number.isFinite(confidence) ? Math.max(0, Math.min(1, confidence)) : 0.5,
    limitations: [...list(value.limitations, 240, 8), "Illustrative guidance only; career progression is not guaranteed."],
    salaryGuidance: salaryGoal && value.salaryGuidance && typeof value.salaryGuidance === "object" ? {
      label: "Illustrative scenario, not a salary guarantee.",
      currency: text(value.salaryGuidance.currency, 20), location: text(value.salaryGuidance.location, 100),
      assumedRole: text(value.salaryGuidance.assumedRole, 140), experienceStage: text(value.salaryGuidance.experienceStage, 100),
      rangeOrAssumption: text(value.salaryGuidance.rangeOrAssumption, 160), uncertainty: text(value.salaryGuidance.uncertainty, 240),
      limitation: text(value.salaryGuidance.limitation, 240),
    } : null,
    provider: "siliconflow", model,
  };
}

function createCandidateLifePlanFallback(input) {
  const direction = input.careerInterests[0] || "an explored role family";
  const strengths = input.skills.slice(0, 4).map((skill) => `Demonstrated profile evidence includes ${skill}.`);
  if (input.experiences.length) strengths.push(`${input.experiences.length} shared experience record(s) can support evidence-based applications.`);
  const gaps = input.skills.length ? ["Validate current skills with recent project or work evidence."] : ["Add specific skills and evidence before choosing a target pathway."];
  return {
    label: "Rule-based career-planning fallback",
    profileSummary: `The shared profile points toward ${direction}, based only on Candidate-provided evidence.`,
    strengths, gaps, roleFamilies: input.careerInterests.slice(0, 4), industries: input.preferredIndustries.slice(0, 4),
    scenarios: {
      foundation: { label:"Foundation scenario", direction:`Build verified foundations for ${direction}.`, milestones:["Complete one role-relevant learning activity."], evidenceToBuild:["One documented project outcome."], nextAction:"Choose one gap to address this month." },
      target: { label:"Target scenario", direction:`Prepare for an entry pathway toward ${direction}.`, milestones:["Create a role-aligned CV evidence set."], evidenceToBuild:["Project and experience examples mapped to role needs."], nextAction:"Review one suitable role description." },
      stretch: { label:"Stretch scenario", direction:`Explore an adjacent, higher-complexity pathway after foundations are evidenced.`, milestones:["Test the direction through a mentor or employer conversation."], evidenceToBuild:["A more complex project with measurable outcomes."], nextAction:"Record assumptions before committing time or money." },
    },
    timeline:["Next 30 days: validate one direction and evidence gap.","Next 3-6 months: build and review role-relevant evidence."],
    learningAreas:gaps, projectsToBuild:["Build one scoped project that demonstrates a selected skill."], experienceToSeek:["Seek supervised project, internship, research, or volunteering evidence."],
    networkingActions:["Ask one practitioner an evidence-focused question about the target role."], applicationStrategy:["Apply selectively after mapping evidence to stated role requirements."],
    risksAndTradeoffs:["Pathways depend on opportunity access, evidence quality, and changing labour-market conditions."], assumptions:[`Career direction is based on the Candidate-stated interest: ${direction}.`],
    confidence:Math.min(0.72,0.35+input.skills.length*0.04+input.experiences.length*0.05), limitations:["No external AI provider was used.","No verified salary benchmark is committed, so no salary range is provided.","Career progression is not guaranteed."],
    salaryGuidance:input.salaryGoal?{label:"Illustrative scenario, not a salary guarantee.",currency:"Candidate assumption",location:input.preferredLocations[0]||"Not specified",assumedRole:direction,experienceStage:input.studyStage||"Not specified",rangeOrAssumption:input.salaryGoal,uncertainty:"This is Candidate-provided, not a verified benchmark.",limitation:"Validate against a current reliable salary source before decisions."}:null,
    provider:"rule-based-fallback",model:"",
  };
}

function promptFor(input) {
  return [
    "Provide exploratory, evidence-backed career planning. Never guarantee career progression, employment, or salary.",
    "Return only a JSON object with these fields: profileSummary, strengths, gaps, roleFamilies, industries, scenarios, timeline, learningAreas, projectsToBuild, experienceToSeek, networkingActions, applicationStrategy, risksAndTradeoffs, assumptions, confidence, limitations, and salaryGuidance.",
    "The scenarios object must contain foundation, target, and stretch. Each scenario must contain label, direction, milestones, evidenceToBuild, and nextAction. Use tentative, scenario-based wording.",
    "Only include salary guidance when salaryGoal is non-empty; treat it as a Candidate assumption and label it illustrative, not guaranteed.",
    `Consented Candidate data: ${JSON.stringify(input)}`,
  ].join("\n\n");
}

function send(res, status, payload) { res.statusCode=status;res.setHeader("Content-Type","application/json; charset=utf-8");res.setHeader("Cache-Control","no-store");res.end(JSON.stringify(payload)); }
async function handleCandidateLifePlan(req,res,config){
  if(req.method!=="POST"){res.setHeader("Allow","POST");send(res,405,{ok:false,message:"Method not allowed."});return;}
  let body;try{body=await readBody(req);}catch{send(res,400,{ok:false,message:"Invalid career-planning request."});return;}
  const input=sanitizeCandidateLifePlanInput(body);if(!input.consented){send(res,403,{ok:false,message:"Career Coach consent is required."});return;}
  const configured=config.provider==="siliconflow"&&Boolean(config.apiKey&&config.baseUrl);
  if(!configured){send(res,200,{ok:true,mode:"rule-based-fallback",analysis:createCandidateLifePlanFallback(input)});return;}
  try{const analysis=await requestStructuredCareerAnalysis({config,scope:"candidate_life_plan",prompt:promptFor(input),normalize:(value,model)=>normalizeCandidateLifePlan(value,model,input.salaryGoal)});send(res,200,{ok:true,mode:"siliconflow",analysis});}
  catch{send(res,200,{ok:true,mode:"rule-based-fallback",analysis:createCandidateLifePlanFallback(input)});}
}

module.exports={createCandidateLifePlanFallback,handleCandidateLifePlan,normalizeCandidateLifePlan,sanitizeCandidateLifePlanInput};
