const { getVerifiedRelationship } = require("./verified-university-partners");
const {
  CANDIDATE_ID, DISPLAY_NAME, UNIVERSITY_ID, UNIVERSITY_NAME,
} = require("./single-ucsi-demo-scenario");

const COOP_CHANNEL = "university_employer_coop";
const COOP_STATUSES = new Set([
  "New request",
  "University replied",
  "Candidate referred",
  "Employer follow-up",
  "Closed",
]);
const COOP_THREAD_TYPES = new Set([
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
    targetRoles:(profile?.targetRoles?.length ? profile.targetRoles : ["Data Analyst Intern", "Software QA Intern", "Junior Business Systems Analyst"]).slice(0, 4),
    selectedSkills:publicSkills,
    fictionalProjects:projects,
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
  if (!dhl || dhl.universityId !== UNIVERSITY_ID || !pwc || pwc.universityId !== UNIVERSITY_ID) {
    throw new Error("Canonical UCSI co-op companies are unavailable.");
  }
  const referral = buildCandidateReferral(profile);
  return [
    {
      id:"ucsi-demo-coop-dhl-intake",
      reference:"UCSI-COOP-2026-0001",
      channel:COOP_CHANNEL,
      companyId:dhl.companyId,
      companyName:dhl.companyName,
      universityId:UNIVERSITY_ID,
      universityName:UNIVERSITY_NAME,
      threadType:"internship_intake_request",
      subject:"Data and operations internship intake",
      roleTitle:"Data and operations internship intake",
      requestedStudentCount:2,
      intakePeriod:"Next suitable UCSI internship period",
      location:"Malaysia",
      workMode:"To be agreed",
      requestedSkills:["SQL", "Microsoft Excel", "Data reporting", "Business operations", "Digital systems"],
      description:"DHL is planning a Demo internship intake and would like UCSI to recommend two students interested in data reporting, business operations or digital systems.",
      status:"Employer follow-up",
      candidateReferral:referral,
      createdAt:"2026-07-24T09:00:00.000Z",
      updatedAt:"2026-07-24T12:00:00.000Z",
      readAt:{employer:"2026-07-24T10:00:00.000Z",university:"2026-07-24T10:00:00.000Z"},
      messages:[
        message("ucsi-demo-coop-dhl-employer-opening","employer","DHL Demo Employer","DHL","Hello UCSI Career Services, we are preparing a fictional internship intake for students interested in data reporting, operations and digital systems. Could you recommend suitable students and confirm their likely availability?","2026-07-24T09:00:00.000Z"),
        message("ucsi-demo-coop-dhl-university-reply","university","UCSI Career Services",UNIVERSITY_NAME,"Thank you for sharing the intake requirements. We have one fictional Demo student whose current interests and skills may be relevant. We will share her Candidate card for your review.","2026-07-24T10:00:00.000Z"),
        message("ucsi-demo-coop-dhl-referral","university","UCSI Career Services",UNIVERSITY_NAME,"Aisha Rahman's fictional Demo Candidate card has been shared for review. This is not a job application.","2026-07-24T11:00:00.000Z"),
        message("ucsi-demo-coop-dhl-employer-follow-up","employer","DHL Demo Employer","DHL","Thank you. Aisha's experience with SQL, Excel and university software projects appears relevant. We would like to ask her a few questions about availability and project experience.","2026-07-24T12:00:00.000Z"),
      ],
    },
    {
      id:"ucsi-demo-coop-pwc-referral",
      reference:"UCSI-COOP-2026-0002",
      channel:COOP_CHANNEL,
      companyId:pwc.companyId,
      companyName:pwc.companyName,
      universityId:UNIVERSITY_ID,
      universityName:UNIVERSITY_NAME,
      threadType:"student_referral",
      subject:"UCSI student introduction for future internship pathways",
      roleTitle:"Future internship pathways",
      requestedStudentCount:1,
      intakePeriod:"Future student opportunities",
      location:"Malaysia",
      workMode:"Varies by opportunity",
      requestedSkills:["Data analytics", "Software quality", "Business systems"],
      description:"Fictional Demo introduction for future student pathways; no current vacancy is claimed.",
      status:"Candidate referred",
      candidateReferral:buildCandidateReferral(profile, "ucsi-demo-coop-pwc-cv-referral"),
      cvSnapshotId:"ucsi-demo-coop-pwc-cv-referral",
      createdAt:"2026-07-24T13:00:00.000Z",
      updatedAt:"2026-07-24T15:00:00.000Z",
      readAt:{employer:"2026-07-24T14:00:00.000Z",university:"2026-07-24T14:00:00.000Z"},
      messages:[
        message("ucsi-demo-coop-pwc-university-opening","university","UCSI Career Services",UNIVERSITY_NAME,"Hello, UCSI Career Services would like to introduce a fictional Demo student interested in data analytics, software quality and business systems opportunities.","2026-07-24T13:00:00.000Z"),
        message("ucsi-demo-coop-pwc-employer-reply","employer","PwC Demo Employer","PwC","Thank you for the introduction. We would be interested in reviewing her current CV and expected internship availability for suitable future student opportunities.","2026-07-24T14:00:00.000Z"),
        message("ucsi-demo-coop-pwc-cv-shared","university","UCSI Career Services",UNIVERSITY_NAME,"Aisha Rahman's current fictional Demo CV has been shared with this referral. No formal application was created.","2026-07-24T15:00:00.000Z"),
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
