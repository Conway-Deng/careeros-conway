const { getVerifiedRelationship } = require("./verified-university-partners");
const {
  CANDIDATE_ID, DISPLAY_NAME, UNIVERSITY_ID, UNIVERSITY_NAME,
} = require("./single-ucsi-demo-scenario");

const COOP_CHANNEL = "university_employer_coop";
const COOP_STATUSES = new Set([
  "New",
  "Awaiting university reply",
  "University replied",
  "Candidate referred",
  "Employer follow-up",
  "Closed",
]);
const COOP_THREAD_TYPES = new Set([
  "coop_intake_announcement",
  "internship_vacancies",
  "graduate_programme",
  "new_university_project",
  "industry_collaboration",
  "career_event_workshop",
  "general_enquiry",
  "internship_intake_request",
  "student_referral",
  "general_partnership",
]);

function buildCandidateReferral(profile, cvSnapshotId = "") {
  const publicSkills = (profile?.skillInventory || [])
    .filter((skill) => skill.visibility === "public")
    .slice(0, 8)
    .map((skill) => skill.name);
  const projects = (profile?.experiences || [])
    .filter((item) => item.visibility === "public" && String(item.type || "").includes("project"))
    .slice(0, 2)
    .map((item) => ({
      title:item.title,
      summary:item.summary,
      skills:(item.skills || []).slice(0, 5),
    }));
  return {
    candidateId:CANDIDATE_ID,
    name:DISPLAY_NAME,
    university:UNIVERSITY_NAME,
    programme:"Bachelor of Computer Science (Hons)",
    year:"Year 2",
    expectedGraduation:profile?.graduationYear || "2028",
    targetRoles:(profile?.targetRoles?.length ? profile.targetRoles : ["Data Analyst Intern", "Software QA Intern", "Junior Business Systems Analyst"]).slice(0, 4),
    selectedSkills:publicSkills,
    skillsWithProficiency:(profile?.skillInventory || []).filter((skill) => skill.visibility === "public").slice(0, 8).map((skill) => ({name:skill.name,proficiency:skill.proficiency})),
    fictionalProjects:projects,
    fictionalCredentials:(profile?.credentials || []).filter((credential) => credential.visibility === "public").slice(0, 5).map((credential) => ({title:credential.title,issuer:credential.issuer,date:credential.date})),
    preferredLocations:(profile?.preferredLocations || ["Kuala Lumpur", "Selangor"]).slice(0, 4),
    workMode:profile?.workMode || "Hybrid",
    availabilitySummary:profile?.internshipAvailability || "Available for a Year 2 internship placement",
    cvReadiness:"Current Demo CV includes public skills, fictional project evidence and availability.",
    cvSnapshotId,
  };
}

function message(id, senderRole, senderName, organisation, body, createdAt) {
  return { id, senderRole, senderName, organisation, body, createdAt };
}

function buildUniversityCoopFixtures(profile) {
  const dhl = getVerifiedRelationship("ucsi-dhl");
  const pwc = getVerifiedRelationship("ucsi-pwc");
  const accenture = getVerifiedRelationship("ucsi-accenture");
  if (!dhl || dhl.universityId !== UNIVERSITY_ID || !pwc || pwc.universityId !== UNIVERSITY_ID || !accenture || accenture.universityId !== UNIVERSITY_ID) {
    throw new Error("Canonical UCSI co-op companies are unavailable.");
  }
  const referral = buildCandidateReferral(profile);
  const recipients = {recipientUniversityIds:[UNIVERSITY_ID],recipientUniversityNames:[UNIVERSITY_NAME]};
  return [
    {
      id:"ucsi-demo-coop-dhl-intake",
      reference:"UCSI-COOP-2026-0001",
      channel:COOP_CHANNEL,
      ...recipients,
      companyId:dhl.companyId,
      companyName:dhl.companyName,
      universityId:UNIVERSITY_ID,
      universityName:UNIVERSITY_NAME,
      threadType:"general_enquiry",
      category:"General enquiry",
      subject:"2026 Co-op and internship availability",
      roleTitle:"2026 Co-op and internship intake",
      requestedStudentCount:2,
      intakePeriod:"2026",
      location:"Malaysia",
      workMode:"To be agreed",
      requestedSkills:["SQL", "Microsoft Excel", "Clear communication"],
      description:"Fictional Demo discussion about possible 2026 Co-op or internship places; no current vacancy is claimed.",
      originalMessage:"Hello, UCSI Career Services would like to confirm whether your 2026 student intake may include Co-op or internship positions. Could you share the expected number of places, suitable roles and preferred skills?",
      status:"Candidate referred",
      candidateReferral:referral,
      createdAt:"2026-07-24T09:00:00.000Z",
      updatedAt:"2026-07-24T12:30:00.000Z",
      readAt:{employer:"2026-07-24T10:00:00.000Z",university:"2026-07-24T10:00:00.000Z"},
      messages:[
        message("ucsi-demo-coop-dhl-university-opening","university","UCSI Career Services",UNIVERSITY_NAME,"Hello, UCSI Career Services would like to confirm whether your 2026 student intake may include Co-op or internship positions. Could you share the expected number of places, suitable roles and preferred skills?","2026-07-24T09:00:00.000Z"),
        message("ucsi-demo-coop-dhl-employer-reply","employer","DHL Demo Employer","DHL","Thank you for contacting us. For this Demo scenario, we expect two student opportunities related to data reporting, operations and digital systems. SQL, Excel and clear communication would be useful.","2026-07-24T10:00:00.000Z"),
        message("ucsi-demo-coop-dhl-university-follow-up","university","UCSI Career Services",UNIVERSITY_NAME,"Thank you. We will review suitable students and share a Candidate profile for your consideration.","2026-07-24T11:00:00.000Z"),
        message("ucsi-demo-coop-dhl-referral","university","UCSI Career Services",UNIVERSITY_NAME,"Aisha Rahman's fictional Demo Candidate card has been shared for review. This is not a job application.","2026-07-24T12:30:00.000Z"),
      ],
    },
    {
      id:"ucsi-demo-coop-pwc-referral",
      reference:"UCSI-COOP-2026-0002",
      channel:COOP_CHANNEL,
      ...recipients,
      companyId:pwc.companyId,
      companyName:pwc.companyName,
      universityId:UNIVERSITY_ID,
      universityName:UNIVERSITY_NAME,
      threadType:"internship_vacancies",
      category:"Internship vacancies",
      subject:"Student internship interest for data and business systems",
      roleTitle:"Data and business systems student internship pathway",
      requestedStudentCount:1,
      intakePeriod:"Future student opportunities",
      location:"Malaysia",
      workMode:"Varies by opportunity",
      requestedSkills:["Data analytics", "Software quality", "Business systems"],
      description:"Fictional Demo introduction for future student pathways; no current vacancy is claimed.",
      originalMessage:"Hello UCSI Career Services, we are sharing a fictional student internship pathway related to data analytics, software quality and business systems. Please let us know whether you have suitable students who may be interested.",
      status:"Employer follow-up",
      candidateReferral:buildCandidateReferral(profile, "ucsi-demo-coop-pwc-cv-referral"),
      cvSnapshotId:"ucsi-demo-coop-pwc-cv-referral",
      createdAt:"2026-07-24T13:00:00.000Z",
      updatedAt:"2026-07-24T16:00:00.000Z",
      readAt:{employer:"2026-07-24T14:00:00.000Z",university:"2026-07-24T14:00:00.000Z"},
      messages:[
        message("ucsi-demo-coop-pwc-employer-opening","employer","PwC Demo Employer","PwC","Hello UCSI Career Services, we are sharing a fictional student internship pathway related to data analytics, software quality and business systems. Please let us know whether you have suitable students who may be interested.","2026-07-24T13:00:00.000Z"),
        message("ucsi-demo-coop-pwc-university-reply","university","UCSI Career Services",UNIVERSITY_NAME,"Thank you. We have one fictional Demo student whose current profile may align with these areas.","2026-07-24T14:00:00.000Z"),
        message("ucsi-demo-coop-pwc-cv-shared","university","UCSI Career Services",UNIVERSITY_NAME,"Aisha Rahman's fictional Demo Candidate card and current Demo CV have been shared. No formal application was created.","2026-07-24T15:00:00.000Z"),
        message("ucsi-demo-coop-pwc-employer-reply","employer","PwC Demo Employer","PwC","Thank you for the referral. We would like to ask Aisha about her availability and university project experience.","2026-07-24T16:00:00.000Z"),
      ],
    },
    {
      id:"ucsi-demo-coop-accenture-referral",
      reference:"UCSI-COOP-2026-0003",
      channel:COOP_CHANNEL,
      ...recipients,
      companyId:accenture.companyId,
      companyName:accenture.companyName,
      universityId:UNIVERSITY_ID,
      universityName:UNIVERSITY_NAME,
      threadType:"student_referral",
      category:"Student referral",
      subject:"UCSI student referral for future technology opportunities",
      roleTitle:"Future technology opportunities",
      requestedStudentCount:1,
      intakePeriod:"Future opportunities",
      location:"Malaysia",
      workMode:"Varies by opportunity",
      requestedSkills:["Data analytics", "Software quality", "Business systems"],
      description:"Fictional UCSI student referral for future technology opportunities; no current vacancy is claimed.",
      originalMessage:"Hello, UCSI Career Services would like to introduce Aisha Rahman's fictional Candidate profile for consideration for suitable future technology opportunities.",
      status:"Employer follow-up",
      candidateReferral:referral,
      createdAt:"2026-07-24T17:00:00.000Z",
      updatedAt:"2026-07-24T18:00:00.000Z",
      readAt:{employer:"2026-07-24T17:00:00.000Z",university:"2026-07-24T17:00:00.000Z"},
      messages:[
        message("ucsi-demo-coop-accenture-university-opening","university","UCSI Career Services",UNIVERSITY_NAME,"Hello, UCSI Career Services would like to introduce Aisha Rahman's fictional Candidate profile for consideration for suitable future technology opportunities. No current vacancy is assumed.","2026-07-24T17:00:00.000Z"),
        message("ucsi-demo-coop-accenture-employer-reply","employer","Accenture Demo Employer","Accenture","Thank you for the introduction. Could you share her expected internship dates, preferred role direction and the university projects she would be most comfortable discussing?","2026-07-24T18:00:00.000Z"),
      ],
    },
  ];
}

module.exports = {
  COOP_CHANNEL,
  COOP_STATUSES,
  COOP_THREAD_TYPES,
  buildCandidateReferral,
  buildUniversityCoopFixtures,
};
