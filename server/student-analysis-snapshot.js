const crypto = require("node:crypto");
const jobs = require("../data/market-jobs.json");
const { calculateJobMatch } = require("../marketplace-matching");
const { getVerifiedGuidanceData } = require("./verified-guidance-data");

const candidateActor = (candidateId) => ({id:candidateId,role:"candidate",studentId:candidateId});
const clean = (value, max = 500) => typeof value === "string" ? value.trim().slice(0, max) : "";
const list = (values, count = 30) => Array.isArray(values) ? values.slice(0, count) : [];

function courseCatalogFor(profile) {
  const programmeId = profile.coursePlanning?.programmeId || "";
  return [...getVerifiedGuidanceData().moduleById.values()]
    .filter((course) => course.programmeId === programmeId)
    .map((course) => ({
      courseId:course.moduleId,
      name:course.title,
      code:course.code || "",
      year:Array.isArray(course.years) ? course.years[0] || "" : "",
      semester:course.semester || "",
      sourceUrl:course.sourceUrl || ""
    }));
}

function compactMarket(profile) {
  const skills = list(profile.skillInventory, 100).map((item) => item.name);
  const student = {
    targetRole:profile.targetRoles?.[0] || profile.careerFields?.[0] || "",
    targetCareerFamily:profile.careerFields?.[0] || "",
    careerDirections:profile.targetRoles || [],
    studentStatus:"Student", year:profile.academicStage, graduationStage:profile.academicStage,
    degree:profile.programme, experienceLength:`${list(profile.experiences).length} saved records`,
    workMode:profile.workMode, location:profile.preferredLocations?.[0] || "",
    professionalSkills:skills, toolsAndPlatforms:skills, coreSkills:skills, profileSkills:skills, portfolioSkills:skills,
    recordCount:list(profile.experiences).length
  };
  const ranked = jobs.map((job) => ({job,match:calculateJobMatch(student,job,{matchedEvidenceCount:list(profile.experiences).filter((item)=>item.evidenceUrl).length})}))
    .sort((a,b)=>b.match.score-a.match.score);
  const relevant = ranked.filter((item)=>item.match.score>=35 && /intern|entry|junior|graduate/i.test(`${item.job.title} ${item.job.seniority} ${item.job.employmentType}`));
  const missing = new Map();
  ranked.slice(0,20).forEach(({job}) => list(job.requiredSkills,20).forEach((skill) => {
    if (!skills.some((known)=>known.toLowerCase()===String(skill).toLowerCase())) missing.set(skill,(missing.get(skill)||0)+1);
  }));
  const familyCounts = new Map();
  relevant.forEach(({job})=>familyCounts.set(job.careerFamily,(familyCounts.get(job.careerFamily)||0)+1));
  return {
    topRelevantCareerFamilies:[...familyCounts].sort((a,b)=>b[1]-a[1]).slice(0,4).map(([family,count])=>({family,count})),
    matchingInternshipOrEntryRoles:relevant.length,
    topRequiredSkills:[...ranked.slice(0,12).flatMap(({job})=>list(job.requiredSkills,8))].slice(0,12),
    topLocallyMatchedRoles:ranked.slice(0,5).map(({job,match})=>({title:job.title,company:job.company,careerFamily:job.careerFamily,matchScore:match.score})),
    commonMissingSkills:[...missing].sort((a,b)=>b[1]-a[1]).slice(0,6).map(([skill])=>skill)
  };
}

async function buildStudentAnalysisSnapshot(candidateId, repository) {
  const profile = await repository.getCandidateProfile(candidateActor(candidateId));
  const allowedCourses = courseCatalogFor(profile);
  const selectionMap = new Map(list(profile.coursePlanning?.moduleSelections,80).map((item)=>[item.moduleId,item]));
  const courseRecords = allowedCourses.filter((course)=>selectionMap.has(course.courseId)).map((course)=>({...course,status:selectionMap.get(course.courseId).status}));
  const experiences = list(profile.experiences,30).map((item)=>({
    type:item.type,title:clean(item.title,180),organisation:clean(item.organisation,180),summary:clean(item.summary,500),
    skills:list(item.skills,20),tools:list(item.tools,20),outcomes:list(item.outcomes,8),hasProof:Boolean(item.evidenceUrl)
  }));
  const snapshot = {
    candidateId,
    profileVersion:profile.version || 1,
    education:{university:profile.university,degree:profile.programme,year:profile.academicStage,graduationYear:profile.graduationYear},
    targetRoles:list(profile.targetRoles,8),
    careerDirections:list(profile.careerFields,8),
    interests:list(profile.careerInterests,12),
    skills:list(profile.skillInventory,100).map((item)=>({name:item.name,proficiency:item.proficiency,kind:item.kind})),
    tools:list(profile.skillInventory,100).filter((item)=>item.kind==="tool-platform").map((item)=>({name:item.name,proficiency:item.proficiency})),
    languages:list(profile.languages,20).map((item)=>({name:item.name,proficiency:item.proficiency})),
    experience:experiences.filter((item)=>["internship","employment"].includes(item.type)),
    projects:experiences.filter((item)=>item.type.includes("project")),
    research:experiences.filter((item)=>item.type==="research"),
    awardsAndCredentials:list(profile.credentials,30).map((item)=>({category:item.category,title:item.title,issuer:item.issuer,description:clean(item.description,300),hasProof:Boolean(item.evidenceUrl)})),
    courses:{programmeId:profile.coursePlanning?.programmeId || "",completed:courseRecords.filter((item)=>item.status==="Completed"),planned:courseRecords.filter((item)=>["Current","Planned","Interested"].includes(item.status))},
    cvReadiness:{summary:clean(profile.careerSummary,600),experienceRecords:experiences.length,proofRecords:experiences.filter((item)=>item.hasProof).length,publicProfile:profile.publicEmployerProfile===true},
    evidenceSummary:experiences.map((item)=>({title:item.title,type:item.type,skills:item.skills,hasProof:item.hasProof})),
    preferences:{workModes:list(profile.workModePreferences,8),locations:list(profile.preferredLocations,10)},
    marketplace:compactMarket(profile)
  };
  const hash = crypto.createHash("sha256").update(JSON.stringify({profileVersion:profile.version,snapshot})).digest("hex");
  return { snapshot, hash, allowedCourses, profileVersion:profile.version || 1 };
}

module.exports = { buildStudentAnalysisSnapshot, compactMarket, courseCatalogFor };
