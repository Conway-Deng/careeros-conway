const { getVerifiedGuidanceData } = require("./verified-guidance-data");
const { getVerifiedRelationship } = require("./verified-university-partners");
const { getJob } = require("./market-job-context");

const CANDIDATE_ID = "demo-ucsi-aisha-rahman";
const DISPLAY_NAME = "Aisha Rahman";
const UNIVERSITY_ID = "ucsi";
const UNIVERSITY_NAME = "UCSI University";
const DEMO_SCENARIO_ID = "ucsi-single-candidate-v1";
const DEMO_VERSION = "single-ucsi-aisha-v1";
const PROGRAMME_ID = "ucsi-kuala-lumpur-bachelor-of-computer-science-honours";
const PARTNER_RELATIONSHIP_ID = "ucsi-cimb";
const APPLICATION_JOB_ID = "hiredly-8da80d97-4cef-40cf-bf73-60298ee5b751-142ce68ae84a";
const ENQUIRY_JOB_ID = "hiredly-be3e6ffb-b429-47eb-9eed-c8ebc5daef96-16924b3d40a4";
const LEGACY_DEMO_CANDIDATE_IDS = new Set([
  "faris-hakim",
  "student-faris",
  "demo-apu-faris-hakim",
  "demo-ucsi-daniel-lim",
  "demo-utp-nur-iman",
  "demo-utp-arjun-nair",
  "demo-apu-mei-lin",
  "demo-apu-kavya-menon",
]);
const COURSE_IDS = [
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y1-introduction-to-programming-1",
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y1-database-management-systems-4",
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y1-object-oriented-programming-5",
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y1-introduction-to-internet-technologies-8",
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-data-structures-and-algorithms-1",
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-software-project-management-8",
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-cloud-computing-11",
  "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y3-intelligent-systems-8",
];
const FIXTURE_PREFIXES = [
  "ucsi-demo-",
  "demo-ticket-",
  "post-check-",
  "preview-verification-",
  "smoke-test-",
  "api-test-",
];

function skill(id, name, categoryId, categoryLabel, kind, proficiency) {
  return { id, name, categoryId, categoryLabel, kind, proficiency, visibility:"public" };
}

function buildCanonicalProfile() {
  const modules = getVerifiedGuidanceData().moduleById;
  COURSE_IDS.forEach((courseId) => {
    const course = modules.get(courseId);
    if (!course || course.programmeId !== PROGRAMME_ID) throw new Error(`Verified UCSI Demo course is unavailable: ${courseId}`);
  });
  return {
    candidateId:CANDIDATE_ID,
    profileSource:"demo",
    fictionalDemo:true,
    demoScenarioId:DEMO_SCENARIO_ID,
    demoFixtureVersion:DEMO_VERSION,
    fullName:DISPLAY_NAME,
    university:UNIVERSITY_NAME,
    universityId:UNIVERSITY_ID,
    programme:"Bachelor of Computer Science (Hons)",
    studyLevel:"Bachelor's Degree",
    academicStage:"Year 2",
    graduationYear:"2028",
    targetRoles:["Data Analyst Intern", "Software QA Intern", "Junior Business Systems Analyst"],
    careerFields:["Data analytics", "Business systems", "Software quality", "Digital product operations"],
    careerInterests:["Data analytics", "Business systems", "Software quality", "Digital product operations"],
    preferredIndustries:["Technology", "Financial Services", "Professional Services"],
    preferredLocations:["Kuala Lumpur", "Selangor"],
    workMode:"Hybrid",
    workModePreferences:["Hybrid", "On-site"],
    internshipAvailability:"Available for a Year 2 internship placement",
    skillInventory:[
      skill("python","Python","programming-languages","Programming Languages","programming-language","proficient"),
      skill("sql","SQL","programming-languages","Programming Languages","programming-language","proficient"),
      skill("microsoft-excel","Microsoft Excel","data-analytics","Data & Analytics","tool-platform","advanced"),
      skill("power-bi","Power BI","data-analytics","Data & Analytics","tool-platform","familiar"),
      skill("java","Java","programming-languages","Programming Languages","programming-language","familiar"),
      skill("custom-html-css","HTML / CSS","software-engineering","Software Engineering & Development","skill","familiar"),
      skill("custom-git-github","Git / GitHub","software-engineering","Software Engineering & Development","tool-platform","familiar"),
      skill("software-testing","Software testing","software-engineering","Software Engineering & Development","skill","familiar"),
      skill("custom-requirements-analysis","Requirements analysis","professional-skills","Professional Skills","skill","familiar"),
      skill("data-visualisation","Data visualisation","data-analytics","Data & Analytics","skill","familiar"),
      skill("communication","Communication","professional-skills","Professional Skills","skill","proficient"),
      skill("teamwork","Teamwork","professional-skills","Professional Skills","skill","proficient"),
    ],
    languages:[
      { id:"language-english", name:"English", proficiency:"fluent", visibility:"public" },
      { id:"language-malay", name:"Malay", proficiency:"fluent", visibility:"public" },
      { id:"language-mandarin", name:"Mandarin", proficiency:"basic", visibility:"public" },
    ],
    careerSummary:"Fictional UCSI Year 2 Computer Science student exploring data analytics, software quality, business systems, and digital product operations through classroom projects and campus volunteering.",
    publicEmployerProfile:true,
    publicSalaryGoal:false,
    experiences:[
      {
        id:"ucsi-demo-project-campus-dashboard", type:"university-project", organisation:"Fictional UCSI module team",
        title:"Campus Services Usage Dashboard", startDate:"2026-02", endDate:"2026-05", currentlyActive:false,
        summary:"Analysed anonymised campus-service usage data and built a dashboard to compare peak periods and student usage patterns.",
        responsibilities:["Cleaned fictional usage records","Built summary views and charts","Presented findings with the project team"],
        skills:["Microsoft Excel","SQL","Power BI","Data visualisation"], tools:["Microsoft Excel","Power BI"],
        outcomes:["Produced a dashboard and short presentation for a fictional module assessment."], evidenceUrl:"", visibility:"public", order:0,
      },
      {
        id:"ucsi-demo-project-library-booking", type:"personal-project", organisation:"Fictional classroom project",
        title:"Library Seat Booking Prototype", startDate:"2026-05", endDate:"2026-07", currentlyActive:false,
        summary:"Designed a simple prototype for students to view available study spaces and make temporary bookings.",
        responsibilities:["Documented requirements","Implemented the classroom prototype","Prepared and ran functional tests"],
        skills:["Java","HTML / CSS","Requirements analysis","Software testing"], tools:["Git / GitHub"],
        outcomes:["Completed a working classroom prototype and testing report."], evidenceUrl:"", visibility:"public", order:1,
      },
      {
        id:"ucsi-demo-experience-club-volunteer", type:"volunteering", organisation:"Fictional UCSI student society",
        title:"Student Club Data Volunteer", startDate:"2025-09", endDate:"2026-06", currentlyActive:false,
        summary:"Helped a fictional student society organise event registrations, attendance records and feedback summaries.",
        responsibilities:["Standardised registration records","Checked attendance data","Summarised anonymous event feedback"],
        skills:["Microsoft Excel","Communication","Teamwork","Data cleaning"], tools:["Microsoft Excel"],
        outcomes:["Improved the consistency of event attendance and feedback records."], evidenceUrl:"", visibility:"public", order:2,
      },
    ],
    credentials:[
      { id:"ucsi-demo-credential-showcase", category:"award", title:"Faculty Project Showcase - Merit Recognition", issuer:"Fictional UCSI Demo Faculty", date:"2026-06", expiryDate:"", description:"Fictional Demo recognition for a classroom project presentation.", evidenceUrl:"", visibility:"public", order:0 },
      { id:"ucsi-demo-credential-sql", category:"online-course", title:"SQL Fundamentals Certificate", issuer:"Fictional Demo Learning Centre", date:"2026-03", expiryDate:"", description:"Fictional introductory SQL learning record.", evidenceUrl:"", visibility:"public", order:1 },
      { id:"ucsi-demo-credential-power-bi", category:"online-course", title:"Power BI Fundamentals Certificate", issuer:"Fictional Demo Learning Centre", date:"2026-04", expiryDate:"", description:"Fictional introductory dashboard learning record.", evidenceUrl:"", visibility:"public", order:2 },
      { id:"ucsi-demo-credential-career", category:"certification", title:"Career Readiness Workshop", issuer:"Fictional UCSI Demo Career Centre", date:"2026-05", expiryDate:"", description:"Fictional workshop participation record.", evidenceUrl:"", visibility:"public", order:3 },
      { id:"ucsi-demo-credential-leadership", category:"certification", title:"UCSI Student Leadership Workshop", issuer:"Fictional UCSI Demo Student Affairs", date:"2025-11", expiryDate:"", description:"Fictional workshop participation record.", evidenceUrl:"", visibility:"public", order:4 },
    ],
    coursePlanning:{
      universityId:UNIVERSITY_ID,
      programmeId:PROGRAMME_ID,
      year:"2",
      moduleSelections:COURSE_IDS.map((moduleId,index)=>({
        moduleId,
        status:index < 4 ? "Completed" : "Planned",
        note:index < 4 ? "Completed fictional Demo course record" : "Selected fictional Demo course record",
      })),
    },
    cvSections:{ experience:true, research:true, projects:true, volunteering:true, awards:true, credentials:true },
  };
}

const GUIDANCE_FIXTURES = [
  {
    id:"ucsi-demo-ticket-career-direction", origin:"candidate", type:"Career advice",
    title:"Choosing between data analytics and software quality",
    question:"How can I compare data analytics and software quality using my current fictional project evidence?",
    status:"Advisor responded", staff:"Career Advisor",
    reply:"Compare the dashboard evidence with the prototype testing report, then choose one additional evidence task for each direction.",
    createdAt:"2026-07-18T09:00:00.000Z",
  },
  {
    id:"ucsi-demo-ticket-course-choice", origin:"candidate", type:"Course selection",
    title:"Which course should I take next?",
    question:"Which verified course would best strengthen my data, systems, and software-quality foundations?",
    status:"Advisor responded", staff:"Course Advisor",
    reply:"Review Data Structures and Algorithms before sequencing Cloud Computing with your programme advisor.",
    createdAt:"2026-07-19T10:00:00.000Z",
  },
  {
    id:"ucsi-demo-ticket-partner-preparation", origin:"candidate", type:"Internship advice",
    title:"Preparing for a UCSI partner internship",
    question:"What evidence should I prepare before contacting a company in the verified UCSI placement network?",
    status:"Under review", staff:"Placement Coordinator",
    reply:"Prepare a concise CV, dashboard explanation, and testing example. The partner record does not itself claim a current vacancy.",
    createdAt:"2026-07-20T11:00:00.000Z",
  },
  {
    id:"ucsi-demo-message-course", origin:"university", type:"Course recommendation",
    title:"Course recommendation",
    question:"Consider Data Structures and Algorithms as a foundation for your planned software and systems work.",
    status:"Advisor responded", staff:"Course Advisor",
    createdAt:"2026-07-21T09:00:00.000Z",
    context:{ courseId:"ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-data-structures-and-algorithms-1" },
  },
  {
    id:"ucsi-demo-message-partner", origin:"university", type:"Partner opportunity recommendation",
    title:"UCSI partner opportunity recommendation",
    question:"Review CIMB company information in UCSI's verified placement network and prepare questions before making contact.",
    status:"Advisor responded", staff:"Placement Coordinator",
    createdAt:"2026-07-21T13:00:00.000Z",
    context:{ verifiedRelationshipId:PARTNER_RELATIONSHIP_ID },
  },
  {
    id:"ucsi-demo-message-appointment", origin:"university", type:"Appointment invitation",
    title:"Appointment invitation",
    question:"A fictional career-planning appointment is available to review your course and internship preparation.",
    status:"Follow-up scheduled", staff:"Career Advisor",
    createdAt:"2026-07-22T09:00:00.000Z",
    appointmentTime:"2026-08-05T10:00:00.000Z",
  },
];

function buildConnectedFixtures(profile) {
  const relationship = getVerifiedRelationship(PARTNER_RELATIONSHIP_ID);
  const cvRelationship = getVerifiedRelationship("ucsi-accenture");
  if (!relationship || relationship.universityId !== UNIVERSITY_ID) throw new Error("Verified UCSI partner relationship is unavailable.");
  if (!cvRelationship || cvRelationship.universityId !== UNIVERSITY_ID) throw new Error("Verified UCSI CV channel is unavailable.");
  const job = getJob(APPLICATION_JOB_ID);
  const enquiryJob = getJob(ENQUIRY_JOB_ID);
  if (!job || /senior|lead|manager|head/i.test(job.title) || !/intern|entry|junior|graduate/i.test(`${job.title} ${job.seniority} ${job.employmentType}`)) {
    throw new Error("Suitable fictional Demo job is unavailable.");
  }
  if (!enquiryJob || /senior|lead|manager|director|head/i.test(enquiryJob.title) || !/intern|entry|junior|graduate/i.test(`${enquiryJob.title} ${enquiryJob.seniority} ${enquiryJob.employmentType}`)) {
    throw new Error("Suitable fictional Demo enquiry job is unavailable.");
  }
  const threads = GUIDANCE_FIXTURES.map((fixture) => ({
    ...fixture,
    studentId:CANDIDATE_ID,
    candidateName:DISPLAY_NAME,
    universityId:UNIVERSITY_ID,
    universityName:UNIVERSITY_NAME,
    programme:profile.programme,
    year:profile.academicStage,
    demoScenarioId:DEMO_SCENARIO_ID,
  }));
  const employerThreads = [
    {
      id:"ucsi-demo-public-job-enquiry", recordType:"Employer enquiry", sourceType:"public_job",
      candidateId:CANDIDATE_ID, companyId:enquiryJob.companyId, companyName:enquiryJob.company,
      jobId:enquiryJob.id, roleTitle:enquiryJob.title, opportunityId:"",
      subject:`Question about ${enquiryJob.title}`, status:"Open", createdAt:"2026-07-22T10:00:00.000Z",
      messages:[
        {id:"ucsi-demo-public-job-enquiry-candidate",senderRole:"candidate",body:"Hello, I am a Year 2 Computer Science student at UCSI University. Could you share whether applicants should include a portfolio or academic project examples for this role?",createdAt:"2026-07-22T10:00:00.000Z"},
        {id:"ucsi-demo-public-job-enquiry-employer",senderRole:"employer",body:"Thank you for your interest. A short CV is required, and including one or two relevant project examples would help us understand your experience.",createdAt:"2026-07-22T11:00:00.000Z"},
      ],
    },
    {
      id:"ucsi-demo-partner-enquiry", recordType:"Employer enquiry", sourceType:"university_opportunity",
      candidateId:CANDIDATE_ID, companyId:relationship.companyId, companyName:relationship.companyName,
      jobId:"", opportunityId:relationship.id, roleTitle:"CIMB internship and student pathways",
      subject:"Question about CIMB student opportunities", status:"Open", createdAt:"2026-07-22T14:00:00.000Z",
      messages:[
        {id:"ucsi-demo-partner-enquiry-candidate",senderRole:"candidate",body:"Hello, I found your company through UCSI's employer network. May I ask whether you offer internship or student engagement opportunities related to data, technology or business systems?",createdAt:"2026-07-22T14:00:00.000Z"},
        {id:"ucsi-demo-partner-enquiry-employer",senderRole:"employer",body:"Thank you for reaching out. Opportunities vary during the year. Please monitor our official careers page and share your area of interest so the relevant team can review your enquiry.",createdAt:"2026-07-22T15:00:00.000Z"},
      ],
    },
    {
      id:"ucsi-demo-cv-expression", recordType:"CV expression of interest", sourceType:"cv_expression_of_interest",
      candidateId:CANDIDATE_ID, companyId:cvRelationship.companyId, companyName:cvRelationship.companyName,
      jobId:"", opportunityId:cvRelationship.id, roleTitle:"Accenture future student opportunities",
      subject:"CV expression of interest", status:"Open", snapshotId:"ucsi-demo-cv-expression-snapshot", createdAt:"2026-07-23T09:00:00.000Z",
      messages:[
        {id:"ucsi-demo-cv-expression-candidate",senderRole:"candidate",body:"Hello, I would like to share my CV for consideration for future student or internship opportunities in data analytics, software quality or business systems.",createdAt:"2026-07-23T09:00:00.000Z"},
        {id:"ucsi-demo-cv-expression-employer",senderRole:"employer",body:"Thank you for sharing your profile. We have recorded your areas of interest. Please continue checking our official career channels for suitable openings.",createdAt:"2026-07-23T10:00:00.000Z"},
      ],
    },
  ];
  const application = {
    id:"ucsi-demo-public-job-application",
    snapshotId:"ucsi-demo-public-job-application-cv",
    candidateId:CANDIDATE_ID,
    jobId:job.id,
    companyId:job.companyId,
    companyName:job.company,
    roleTitle:job.title,
    coverNote:"I am interested in this opportunity because it aligns with my experience in SQL, data visualisation and university software projects.",
    sourceType:"application",
    sourceChannel:"public-job",
    status:"Under review",
    createdAt:"2026-07-23T12:00:00.000Z",
    messages:[
      {id:"ucsi-demo-public-job-application-candidate",senderRole:"candidate",body:"I am interested in this opportunity because it aligns with my experience in SQL, data visualisation and university software projects.",createdAt:"2026-07-23T12:00:00.000Z"},
      {id:"ucsi-demo-public-job-application-employer",senderRole:"employer",body:"Thank you for your application. Please confirm your expected internship availability and preferred start period.",createdAt:"2026-07-23T13:00:00.000Z"},
      {id:"ucsi-demo-public-job-application-follow-up",senderRole:"candidate",body:"I am available during the next university break and can confirm the exact dates after receiving the programme schedule.",createdAt:"2026-07-23T14:00:00.000Z"},
    ],
    demoScenarioId:DEMO_SCENARIO_ID,
  };
  return {
    relationship,
    threads,
    employerThreads,
    enquiry:employerThreads[1],
    application,
  };
}

function isLegacyDemoCandidateId(candidateId) {
  return LEGACY_DEMO_CANDIDATE_IDS.has(String(candidateId || ""));
}

function isKnownDemoFixtureId(value) {
  const id = String(value || "").toLowerCase();
  return FIXTURE_PREFIXES.some((prefix) => id.startsWith(prefix));
}

module.exports = {
  APPLICATION_JOB_ID,
  ENQUIRY_JOB_ID,
  CANDIDATE_ID,
  COURSE_IDS,
  DEMO_SCENARIO_ID,
  DEMO_VERSION,
  DISPLAY_NAME,
  GUIDANCE_FIXTURES,
  LEGACY_DEMO_CANDIDATE_IDS,
  PARTNER_RELATIONSHIP_ID,
  PROGRAMME_ID,
  UNIVERSITY_ID,
  UNIVERSITY_NAME,
  buildCanonicalProfile,
  buildConnectedFixtures,
  isKnownDemoFixtureId,
  isLegacyDemoCandidateId,
};
