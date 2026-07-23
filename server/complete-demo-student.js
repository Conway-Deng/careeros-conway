const { getVerifiedGuidanceData } = require("./verified-guidance-data");

const DEMO_VERSION = "complete-demo-student-v1";
const PROGRAMME_ID = "ucsi-kuala-lumpur-bachelor-of-computer-science-honours";
const COURSE_IDS = [
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y1-introduction-to-programming-1",
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y1-database-management-systems-4",
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y1-object-oriented-programming-5",
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-data-structures-and-algorithms-1",
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-software-project-management-8",
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-cloud-computing-11",
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y3-intelligent-systems-8",
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y3-web-programming-9"
];

function skill(id, name, categoryId, categoryLabel, kind, proficiency) {
  return { id, name, categoryId, categoryLabel, kind, proficiency, visibility:"public" };
}

function buildCompleteDemoProfile() {
  const moduleById = getVerifiedGuidanceData().moduleById;
  for (const courseId of COURSE_IDS) {
    const course = moduleById.get(courseId);
    if (!course || course.programmeId !== PROGRAMME_ID) throw new Error(`Verified Demo course is unavailable: ${courseId}`);
  }
  return {
    profileSource:"demo", fictionalDemo:true, demoFixtureVersion:DEMO_VERSION,
    fullName:"Faris Hakim", university:"UCSI University", universityId:"ucsi",
    programme:"Bachelor of Computer Science", studyLevel:"Bachelor's Degree", academicStage:"Year 2", graduationYear:"2028",
    targetRoles:["Software Engineering Intern", "Data Engineering Intern", "Backend Developer"],
    careerFields:["Software Engineering", "Data Engineering", "Cloud Systems", "Applied AI"],
    careerInterests:["Software Engineering", "Data Engineering", "Cloud Systems", "Applied AI"],
    preferredIndustries:["Technology", "Financial Services"],
    preferredLocations:["Kuala Lumpur", "Selangor", "Remote within Malaysia"],
    workMode:"Hybrid", workModePreferences:["Hybrid", "On-site", "Remote"],
    internshipAvailability:"Available for internships from June 2027",
    skillInventory:[
      skill("python","Python","programming-languages","Programming Languages","programming-language","advanced"),
      skill("sql","SQL","programming-languages","Programming Languages","programming-language","proficient"),
      skill("java","Java","programming-languages","Programming Languages","programming-language","proficient"),
      skill("javascript","JavaScript","programming-languages","Programming Languages","programming-language","proficient"),
      skill("custom-html-css","HTML / CSS","software-engineering","Software Engineering & Development","skill","proficient"),
      skill("rest-apis","REST APIs","software-engineering","Software Engineering & Development","skill","proficient"),
      skill("custom-git-github","Git / GitHub","software-engineering","Software Engineering & Development","tool-platform","proficient"),
      skill("custom-fastapi","FastAPI","software-engineering","Software Engineering & Development","tool-platform","proficient"),
      skill("postgresql","PostgreSQL","databases-cloud","Databases, Cloud & Infrastructure","tool-platform","proficient"),
      skill("custom-pandas","Pandas","data-analytics","Data & Analytics","tool-platform","proficient"),
      skill("docker","Docker","software-engineering","Software Engineering & Development","tool-platform","familiar"),
      skill("custom-cloud-fundamentals","Cloud fundamentals","databases-cloud","Databases, Cloud & Infrastructure","skill","familiar"),
      skill("custom-machine-learning-fundamentals","Machine learning fundamentals","ai-automation","AI & Automation","skill","familiar"),
      skill("data-visualisation","Data visualisation","data-analytics","Data & Analytics","skill","familiar")
    ],
    languages:[
      {id:"language-english",name:"English",proficiency:"working-proficiency",visibility:"public"},
      {id:"language-malay",name:"Malay",proficiency:"basic",visibility:"public"},
      {id:"language-mandarin",name:"Mandarin",proficiency:"fluent",visibility:"public"}
    ],
    careerSummary:"Year 2 Computer Science student building full-stack, data engineering, and applied AI evidence through practical projects, research, and verified UCSI coursework.",
    publicEmployerProfile:true, publicSalaryGoal:false,
    experiences:[
      {id:"demo-experience-careeros",type:"personal-project",organisation:"CareerOS Hackathon Demo",title:"CareerOS Compass",startDate:"2026-05",endDate:"",currentlyActive:true,summary:"Built a full-stack student career platform spanning Profile, Marketplace, Consultation, Employer, and University workflows with AI-assisted planning.",responsibilities:["Implemented Candidate and institution workflows","Connected REST APIs and PostgreSQL persistence","Integrated safe structured AI analysis"],skills:["JavaScript","REST APIs","PostgreSQL"],tools:["Git / GitHub","Docker"],outcomes:["Delivered an end-to-end fictional CareerOS demonstration"],evidenceUrl:"https://example.com/careeros-compass/demo/frontend-product-intern",visibility:"public",order:0},
      {id:"demo-experience-medical-rag",type:"research",organisation:"UCSI Student Research Demo",title:"Medical Multi-Agent RAG Research",startDate:"2026-01",endDate:"2026-06",currentlyActive:false,summary:"Student research project exploring evidence retrieval, multi-agent analysis, and medical safety handling.",responsibilities:["Designed retrieval experiments","Compared multi-agent analysis outputs","Documented medical safety limitations"],skills:["Python","RAG","LLM APIs"],tools:["FastAPI","Git / GitHub"],outcomes:["Prepared a reproducible research demonstration"],evidenceUrl:"",visibility:"public",order:1},
      {id:"demo-experience-job-data",type:"university-project",organisation:"UCSI Computer Science Demo",title:"Malaysia Job Market Data Project",startDate:"2026-06",endDate:"2026-07",currentlyActive:false,summary:"Normalised and classified a fixed Malaysia job dataset with deterministic classification and Candidate-job matching.",responsibilities:["Built deterministic classification rules","Validated job identities and URLs","Tested Candidate-job matching signals"],skills:["JavaScript","JSON processing","Data validation"],tools:["Git / GitHub"],outcomes:["Validated a complete fixed Malaysia job snapshot"],evidenceUrl:"",visibility:"public",order:2}
    ],
    credentials:[
      {id:"demo-credential-hackathon",category:"award",title:"Hackathon Finalist",issuer:"CareerOS Demo Hackathon",date:"2026-07",expiryDate:"",description:"Finalist recognition for an end-to-end student career platform.",evidenceUrl:"",visibility:"public",order:0},
      {id:"demo-credential-research",category:"academic-achievement",title:"University Research Participation",issuer:"UCSI University Demo",date:"2026-06",expiryDate:"",description:"Participated in a student research project on safe retrieval-augmented AI.",evidenceUrl:"",visibility:"public",order:1},
      {id:"demo-credential-modelling",category:"competition",title:"Mathematical Modelling Competition Recognition",issuer:"Fictional Student Competition",date:"2025-11",expiryDate:"",description:"Recognition for collaborative modelling and explanation.",evidenceUrl:"",visibility:"public",order:2},
      {id:"demo-credential-github",category:"online-course",title:"GitHub Project Portfolio",issuer:"Self-directed portfolio",date:"2026-07",expiryDate:"",description:"Documented software, data, and research projects with version control.",evidenceUrl:"https://example.com/careeros-compass/demo/frontend-product-intern",visibility:"public",order:3},
      {id:"demo-credential-cloud",category:"certification",title:"Introductory Cloud Learning Credential",issuer:"Fictional Cloud Learning Lab",date:"2026-05",expiryDate:"",description:"Completed introductory learning in cloud concepts and deployment basics.",evidenceUrl:"",visibility:"public",order:4}
    ],
    coursePlanning:{universityId:"ucsi",programmeId:PROGRAMME_ID,year:"2",moduleSelections:COURSE_IDS.map((moduleId,index)=>({moduleId,status:index<4?"Completed":"Planned",note:index<4?"Completed in the Demo study record":"Selected for the Demo career plan"}))},
    cvSections:{experience:true,research:true,projects:true,volunteering:true,awards:true,credentials:true}
  };
}

function comparable(profile) {
  const keys = ["profileSource","fictionalDemo","demoFixtureVersion","fullName","university","universityId","programme","studyLevel","academicStage","graduationYear","targetRoles","careerFields","careerInterests","preferredIndustries","preferredLocations","workMode","workModePreferences","internshipAvailability","skillInventory","languages","careerSummary","publicEmployerProfile","experiences","credentials","coursePlanning","cvSections"];
  return Object.fromEntries(keys.map((key)=>[key,profile?.[key]]));
}

async function loadCompleteDemoStudent(repository, actor, confirmReplace = false) {
  const current = await repository.getCandidateProfile(actor);
  if (current.savedByUser === true && !(current.fictionalDemo === true && current.profileSource === "demo")) {
    throw Object.assign(new Error("A non-Demo Candidate profile cannot be replaced."), {code:"NON_DEMO_PROFILE"});
  }
  const fixture = buildCompleteDemoProfile();
  const changedDemo = current.savedByUser === true && current.fictionalDemo === true && current.profileSource === "demo" && JSON.stringify(comparable(current)) !== JSON.stringify(comparable(fixture));
  if (changedDemo && !confirmReplace) throw Object.assign(new Error("Confirm replacement of manually changed Demo information."), {code:"CONFIRM_REPLACE"});
  const profile = await repository.updateCandidateProfile(actor, fixture);
  return { profile, summary:`Complete Demo student loaded: ${profile.skillInventory.length} skills, ${profile.experiences.length} experiences, ${profile.credentials.length} credentials and ${profile.coursePlanning.moduleSelections.length} course records.` };
}

module.exports = { COURSE_IDS, DEMO_VERSION, PROGRAMME_ID, buildCompleteDemoProfile, loadCompleteDemoStudent };
