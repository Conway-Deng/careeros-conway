"use strict";

const clean = (value, max = 160) => typeof value === "string" ? value.trim().slice(0, max) : "";
const lower = (value) => clean(value, 180).toLowerCase();

function fitLevel(score) {
  if (score >= 70) return "Strong fit";
  if (score >= 45) return "Possible fit";
  return "Exploratory fit";
}

function confidenceFor(score, matchedSkills) {
  if (score >= 70 && matchedSkills.length >= 3) return "High";
  if (score >= 45 || matchedSkills.length >= 2) return "Medium";
  return "Low";
}

function selectCareers(profile, careerCatalogue) {
  const targets = [...(profile.targetRoles || []), ...(profile.careerDirections || [])].map(lower);
  const interests = (profile.interests || []).map(lower);
  const skills = new Set((profile.skills || []).map((item) => lower(item.name)));
  return careerCatalogue.map((career, index) => {
    const aliases = career.roleAliases.map(lower);
    const targetMatch = aliases.some((alias) => targets.some((target) => target.includes(alias) || alias.includes(target)));
    const interestMatch = aliases.some((alias) => interests.some((interest) => interest.includes(alias) || alias.includes(interest)));
    const matchedSkills = career.skillSignals.filter((skill) => skills.has(lower(skill)));
    const missingSkills = career.skillSignals.filter((skill) => !skills.has(lower(skill)));
    const evidenceCount = (profile.projects || []).length + (profile.experience || []).length;
    const score = Math.min(100, (targetMatch ? 48 : 0) + (interestMatch ? 14 : 0) + matchedSkills.length * 7 + Math.min(10, evidenceCount * 3));
    return {career,index,score,matchedSkills,missingSkills};
  }).sort((a,b) => b.score - a.score || a.index - b.index).slice(0, 3);
}

function actionPlan(primaryCareer, selected, profile) {
  const primaryGap = selected[0]?.missingSkills[0] || "role-specific technical depth";
  const primaryTitle = primaryCareer.title;
  return [
    {
      periodId:"next-30-days",
      period:"Next 30 days",
      actions:[
        {actionId:"30-project-proof",title:`Strengthen one ${primaryTitle} project`,reason:"Turn an existing project into clearer role evidence.",completionIndicator:"README shows problem, decisions, tests and outcome."},
        {actionId:"30-skill-gap",title:`Practise ${primaryGap}`,reason:"Address the highest-priority controlled skill gap.",completionIndicator:"One working exercise is linked from the profile."},
        {actionId:"30-role-map",title:"Map evidence to five suitable roles",reason:"Check whether current evidence answers real entry-level requirements.",completionIndicator:"Five roles have evidence and gap notes."}
      ]
    },
    {
      periodId:"next-3-months",
      period:"Next 3 months",
      actions:[
        {actionId:"3m-portfolio",title:"Publish one complete portfolio case study",reason:"Show technical decisions and measurable outcomes publicly.",completionIndicator:"A public proof link is saved in CareerOS."},
        {actionId:"3m-interview",title:"Practise project and behavioural explanations",reason:"Build concise communication for interviews and advisor reviews.",completionIndicator:"Six answers are recorded and reviewed."},
        {actionId:"3m-applications",title:"Start a focused application cycle",reason:"Apply only where career direction and seniority are compatible.",completionIndicator:"Six tailored internship or entry applications are tracked."}
      ]
    },
    {
      periodId:"next-6-12-months",
      period:"Next 6-12 months",
      actions:[
        {actionId:"6m-internship",title:"Complete supervised workplace evidence",reason:"Build delivery evidence through an internship, co-op or client project.",completionIndicator:"One verified experience record includes outcomes."},
        {actionId:"6m-public-proof",title:"Maintain two current public proof links",reason:"Keep evidence available for applications and career conversations.",completionIndicator:"Two links show recent, working outcomes."},
        {actionId:"6m-advisor",title:"Review direction with an advisor",reason:"Use current evidence to confirm, refine or change the pathway.",completionIndicator:"An advisor review and next decision are recorded."}
      ]
    }
  ];
}

function buildCandidateGrowthPlan(profile, careerCatalogue, pathwayCatalogue) {
  const selected = selectCareers(profile, careerCatalogue);
  const selectedCareerDirections = selected.map(({career,score,matchedSkills,missingSkills}) => ({
    careerId:career.careerId,
    title:career.title,
    category:career.category,
    fitLevel:fitLevel(score),
    fitScore:score,
    fitReason:`Current interests and evidence support exploration of ${career.title}.`,
    advantages:[
      ...matchedSkills.slice(0, 2).map((skill) => `${skill} is already present in the saved profile.`),
      ...((profile.projects || []).length ? ["Saved project evidence can be mapped to this direction."] : [])
    ].slice(0, 3),
    gaps:missingSkills.slice(0, 3).map((skill) => `${skill} needs stronger evidence.`),
    evidenceToBuild:[
      `One role-aligned project with a public proof link.`,
      `One interview example explaining a ${career.title} decision.`
    ],
    strengthTags:matchedSkills.slice(0,3),
    gapTags:missingSkills.slice(0,3),
    confidence:confidenceFor(score,matchedSkills)
  }));
  const careerById = new Map(careerCatalogue.map((career) => [career.careerId,career]));
  const selectedIds = new Set(selectedCareerDirections.map((career) => career.careerId));
  const pathwayOptions = {};
  const salaryBands = {};
  const transitionOptions = {};
  for (const direction of selectedCareerDirections) {
    const pathway = pathwayCatalogue[direction.careerId];
    pathwayOptions[direction.careerId] = pathway.stages.map(({stageId,label,role}) => ({stageId,label,role}));
    salaryBands[direction.careerId] = pathway.stages.map(({stageId,role,lower,typical,upper}) => ({stageId,role,lower,typical,upper}));
    transitionOptions[direction.careerId] = pathway.transitions.slice(0, 3).map((transition) => ({
      ...transition,
      fromTitle:careerById.get(transition.fromCareerId)?.title || transition.fromCareerId,
      toTitle:careerById.get(transition.toCareerId)?.title || transition.toCareerId,
      reason:`The transition builds on overlapping technical and problem-solving evidence.`,
      selectedDestination:selectedIds.has(transition.toCareerId)
    }));
  }
  const actions = actionPlan(selected[0].career,selected,profile);
  return {
    profileVersion:Number(profile.profileVersion) || 1,
    selectedCareerDirections,
    pathwayOptions,
    salaryBands,
    transitionOptions,
    actionPlan:actions,
    evidenceCoverage:{
      savedSkills:(profile.skills || []).length,
      projectRecords:(profile.projects || []).length,
      experienceRecords:(profile.experience || []).length,
      proofRecords:Number(profile.cvReadiness?.proofRecords) || 0
    },
    limitations:[
      "Career directions are planning options, not employment predictions.",
      "Salary bands are illustrative Malaysia planning ranges from the local Demo catalogue.",
      "Opportunity access and compensation vary by employer, location and experience."
    ]
  };
}

module.exports = { buildCandidateGrowthPlan };
