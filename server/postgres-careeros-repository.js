const postgres = require("postgres");
const { blankCandidateProfile, buildCvSnapshot, defaultCandidateProfile, normalizeCandidateProfile, publicProfile, sanitizeBasicProfile, sanitizeCredential, sanitizeExperience } = require("./candidate-profile-schema");
const { APPLICATION, APPOINTMENT, GUIDANCE, OPPORTUNITY, assertTransition } = require("./careeros-data-repository");
const { getVerifiedRelationship, listVerifiedRelationships, normalizeUniversityId } = require("./verified-university-partners");
const { canAccessCompany, canAccessUniversity, isAggregateDemo, normalizeAccessActor } = require("./access-scope");
const { getJob } = require("./market-job-context");
const {
  CANDIDATE_ID, DEMO_SCENARIO_ID, DISPLAY_NAME, GUIDANCE_FIXTURES,
  UNIVERSITY_ID, UNIVERSITY_NAME, buildConnectedFixtures,
} = require("./single-ucsi-demo-scenario");
const {
  COOP_CHANNEL, COOP_STATUSES, COOP_THREAD_TYPES,
  buildCandidateReferral, buildUniversityCoopFixtures,
} = require("./university-coop-fixtures");

function encodeEnquiryContext(input, snapshotId = "") {
  const title = encodeURIComponent(input.roleTitle || "");
  if (input.sourceType === "university_referral") return `referral-thread:${input.opportunityId || "general"}:title:${title}`;
  if (input.sourceType === "cv_expression_of_interest") return `cv-expression-opportunity:${input.opportunityId || "general"}:snapshot:${snapshotId}:title:${title}`;
  if (input.jobId) return `enquiry-job:${input.jobId}`;
  if (input.opportunityId) return `enquiry-opportunity:${input.opportunityId}:title:${title}`;
  return "enquiry-general";
}
function decodeEnquiryContext(value) {
  const stored = String(value || "");
  if (stored.startsWith("referral-thread:")) {
    const [opportunityId = "", encodedTitle = ""] = stored.slice("referral-thread:".length).split(":title:");
    return {sourceType:"university_referral", opportunityId:opportunityId === "general" ? "" : opportunityId, roleTitle:decodeURIComponent(encodedTitle)};
  }
  if (stored.startsWith("cv-expression-opportunity:")) {
    const [opportunityId = "", remainder = ""] = stored.slice("cv-expression-opportunity:".length).split(":snapshot:");
    const [snapshotId = "", encodedTitle = ""] = remainder.split(":title:");
    return { sourceType:"cv_expression_of_interest", opportunityId:opportunityId === "general" ? "" : opportunityId, snapshotId, roleTitle:decodeURIComponent(encodedTitle) };
  }
  if (stored.startsWith("enquiry-job:")) return {sourceType:"public_job", jobId:stored.slice("enquiry-job:".length)};
  if (stored.startsWith("enquiry-opportunity:")) {
    const [opportunityId = "", encodedTitle = ""] = stored.slice("enquiry-opportunity:".length).split(":title:");
    return {sourceType:"university_opportunity", opportunityId, roleTitle:decodeURIComponent(encodedTitle)};
  }
  return {sourceType:"employer_outreach",jobId:stored === "enquiry-general" ? "" : stored};
}

function createPostgresCareerOSRepository(environment = process.env) {
  if (!environment.DATABASE_URL) return null;
  const sql = postgres(environment.DATABASE_URL, { prepare:true, max:1 });
  const own = (actor) => { if (actor?.role !== "candidate" || !actor.studentId) throw Object.assign(Error("Not permitted."), { code:"FORBIDDEN" }); return actor.studentId; };
  async function profile(candidateId) {
    const [row] = await sql`select profile_data from candidate_profiles where candidate_id=${candidateId}`;
    return row ? row.profile_data : null;
  }
  async function save(value) {
    const [row] = await sql`insert into candidate_profiles (candidate_id, profile_data, public_employer_profile, version) values (${value.candidateId}, ${sql.json(value)}, ${value.publicEmployerProfile}, ${value.version}) on conflict (candidate_id) do update set profile_data=excluded.profile_data, public_employer_profile=excluded.public_employer_profile, version=excluded.version, updated_at=now() returning profile_data`;
    return row.profile_data;
  }
  const mapRecommendation = (row) => ({...row,opportunityId:row.opportunity_id,studentId:row.student_id,universityId:row.university_id,companyId:row.company_id,verifiedRelationshipId:row.verified_relationship_id,preparationNote:row.preparation_note,inviteToApply:row.invite_to_apply,followUpDate:row.follow_up_date,createdAt:row.created_at});
  const mapInterest = (row) => ({...row,opportunityId:row.opportunity_id,studentId:row.student_id,universityId:row.university_id,companyId:row.company_id,verifiedRelationshipId:row.verified_relationship_id,createdAt:row.created_at});
  const mapApplication = (row) => {const relationship=getVerifiedRelationship(row.verified_relationship_id);return{...row,recordType:"Application",opportunityId:row.opportunity_id,studentId:row.student_id,candidateId:row.student_id,universityId:row.university_id,companyId:row.company_id,companyName:relationship?.companyName||row.company_id,verifiedRelationshipId:row.verified_relationship_id,recommendationId:row.recommendation_id,sourceChannel:row.source_channel,roleTitle:row.role_title,coverNote:row.cover_note,createdAt:row.created_at,updatedAt:row.updated_at};};
  const mapJobApplication = (row) => {const job=getJob(row.job_id);return{...row,recordType:"Application",jobId:row.job_id,studentId:row.student_id,candidateId:row.student_id,universityId:row.university_id,companyId:row.company_id,companyName:job?.company||row.company_id,roleTitle:row.role_title,coverNote:row.cover_note,cvSnapshotId:row.cv_snapshot_id,sourceType:row.source_type,sourceChannel:row.source_channel,createdAt:row.created_at,updatedAt:row.updated_at};};
  const mapApplicationMessage = (message) => ({...message,applicationId:message.application_id,senderRole:message.sender_role,senderId:message.sender_id,clientMessageId:message.client_message_id,createdAt:message.created_at});
  const mapGuidanceThread = (row) => { const metadata=row.consent_scope||{};return{id:row.id,channel:metadata.channel||"",studentId:row.student_id,candidateName:metadata.candidateName||row.student_id,universityId:row.university_id,universityName:metadata.universityName||"University not selected",status:row.status,type:row.consultation_type,title:row.title,question:row.question,programme:metadata.programme||"",year:metadata.year||"",urgency:metadata.urgency||"Normal",additionalNotes:metadata.additionalNotes||"",consent:metadata.consent||{},opportunityContext:metadata.opportunityContext||{},assignedAdvisor:metadata.assignedAdvisor||"",followUpDate:metadata.followUpDate||"",createdBy:row.created_by,createdAt:row.created_at,updatedAt:row.updated_at}; };
  const guidanceAllowed = (actor,row) => {const scoped=normalizeAccessActor(actor);return scoped?.role==="candidate"?row.student_id===scoped.studentId:scoped?.role==="university"?canAccessUniversity(scoped,row.university_id):false;};
  async function readGuidanceThread(actor,threadId) { const [row]=await sql`select * from guidance_threads where id=${threadId}`;if(!row||row.consent_scope?.channel===COOP_CHANNEL||!guidanceAllowed(actor,row))throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const messages=actor.role==="candidate"?await sql`select * from guidance_messages where thread_id=${threadId} and visibility<>'internal' order by created_at`:await sql`select * from guidance_messages where thread_id=${threadId} order by created_at`;return{...mapGuidanceThread(row),messages:messages.map((message)=>({...message,threadId:message.thread_id,senderRole:message.sender_role,senderName:message.sender_name,createdBy:message.created_by,createdAt:message.created_at}))}; }
  const coopAllowed = (actor,row) => {
    if(actor?.role==="employer")return canAccessCompany(actor,row.companyId);
    if(actor?.role!=="university")return false;
    const recipients=row.recipientUniversityIds?.length?row.recipientUniversityIds:[row.universityId];
    const selected=actor.displayUniversityId||actor.universityId||"";
    return (!selected||recipients.includes(selected))&&recipients.some((universityId)=>canAccessUniversity(actor,universityId));
  };
  const mapCoopMessage = (message) => ({...message,threadId:message.thread_id,senderRole:message.sender_role,senderName:message.sender_name,createdBy:message.created_by,createdAt:message.created_at});
  async function readCoopThread(actor,row) {
    const metadata=row.consent_scope||{};const context=metadata.coop||{};
    if(metadata.channel!==COOP_CHANNEL||!coopAllowed(actor,context))throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});
    const messages=(await sql`select * from guidance_messages where thread_id=${row.id} order by created_at`).map((message)=>{const mapped=mapCoopMessage(message);return{...mapped,organisation:mapped.senderRole==="university"?context.universityName:context.companyName};});
    const latestMessage=messages.at(-1)||null;const readAt=metadata.readAt?.[actor.role]||"";
    const result={...context,id:row.id,channel:COOP_CHANNEL,status:row.status,subject:row.title,threadType:row.consultation_type,createdAt:row.created_at,updatedAt:row.updated_at,messages,latestMessage,unread:Boolean(latestMessage&&latestMessage.senderRole!==actor.role&&new Date(latestMessage.createdAt)>new Date(readAt||0))};
    if(context.cvSnapshotId){const[snapshot]=await sql`select * from career_cv_snapshots where id=${context.cvSnapshotId}`;if(snapshot)result.cvSnapshot={id:snapshot.id,candidateId:snapshot.candidate_id,version:snapshot.profile_version,data:snapshot.snapshot_data,createdAt:snapshot.created_at};}
    return result;
  }
  async function mutate(actor, operation) { const candidateId=own(actor);const stored=await profile(candidateId)||defaultCandidateProfile({candidateId});const current=stored.savedByUser===true?normalizeCandidateProfile(stored):blankCandidateProfile(stored);const next=normalizeCandidateProfile(operation(current));next.savedByUser=true;next.version=(stored.version||0)+1;next.updatedAt=new Date().toISOString();return save(next); }
  return {
    async ensureGuidanceDemoFixtures() {
      const canonical = await profile(CANDIDATE_ID);
      if (!canonical?.demoScenarioId) return;
      const [existingCanonical] = await sql`select id from guidance_threads where id=${GUIDANCE_FIXTURES[0].id}`;
      const [existingCoop] = await sql`select id from guidance_threads where id='ucsi-demo-coop-accenture-referral'`;
      const [existingMessaging] = await sql`select id from employer_outreach_threads where id='ucsi-demo-cv-expression'`;
      const [existingApplication] = await sql`select id from career_job_applications where id='ucsi-demo-public-job-application'`;
      if (!existingCanonical||!existingCoop||!existingMessaging||!existingApplication) return this.initializeSingleUcsiDemoScenario({id:CANDIDATE_ID,role:"candidate",studentId:CANDIDATE_ID},buildConnectedFixtures(canonical));
      return;
      const candidateId = "faris-hakim";
      const stored = await profile(candidateId);
      if (!stored) {
        await save(defaultCandidateProfile({ candidateId: "faris-hakim", university: "UCSI University", universityId: "ucsi" }));
      } else if (!stored.savedByUser && !stored.university) {
        stored.university = "UCSI University";
        stored.universityId = "ucsi";
        await save(stored);
      }
      await sql`insert into student_profiles (id, university_id, programme_id, stage) values (${candidateId}, 'ucsi', 'Computer Science', 'Year 2') on conflict (id) do update set university_id=excluded.university_id where student_profiles.university_id is null or student_profiles.university_id = ''`;

      const fixtures = [
        {
          id:"demo-ticket-analytics-se",
          origin:"candidate_initiated",
          type:"Career advice",
          department:"Career Services",
          title:"Choosing between Data Analytics and Software Engineering",
          question:"I enjoy Python, SQL, and backend development. Which direction would be more realistic for my current skills and internship goals?",
          staff:"Career Advisor",
          status:"Advisor responded",
          ref:"CS-2026-0001",
          createdAt:"2026-07-14T09:00:00.000Z",
          reply:"Your current profile is suitable for exploring both paths. Start with one portfolio project that combines a small backend API with data analysis, then compare which part you enjoy and explain more confidently."
        },
        {
          id:"demo-ticket-data-engineering-modules",
          origin:"candidate_initiated",
          type:"Course selection",
          department:"Course Advice Centre",
          title:"Which modules should I choose for a data engineering pathway?",
          question:"I am interested in data engineering. Should I prioritise Cloud Computing, Database Systems, or advanced software engineering modules?",
          staff:"Course Advisor",
          status:"Under review",
          ref:"CA-2026-0002",
          createdAt:"2026-07-16T10:30:00.000Z",
          reply:"Your request has been assigned to a course advisor. Please include your current module plan before the review."
        },
        {
          id:"demo-ticket-summer-internship",
          origin:"candidate_initiated",
          type:"Internship advice",
          department:"Internship and Placement Team",
          title:"How should I prepare for a summer internship?",
          question:"I want to apply for data or software internships next summer. What should I prepare before applications open?",
          staff:"Placement Coordinator",
          status:"Follow-up scheduled",
          ref:"IP-2026-0003",
          createdAt:"2026-07-18T14:00:00.000Z",
          reply:"Prepare one concise CV, two explainable projects, and a list of target roles. We have proposed a short appointment to review your internship plan.",
          appointmentTime:"2026-07-25T10:00:00.000Z"
        },
        {
          id:"demo-ticket-year-3-plan",
          origin:"candidate_initiated",
          type:"Academic planning",
          department:"Personal Tutor",
          title:"Review my Year 3 study and career plan",
          question:"Can you help me check whether my Year 3 workload leaves enough time for applications, projects, and interview preparation?",
          staff:"Personal Tutor",
          status:"Closed",
          ref:"PT-2026-0004",
          createdAt:"2026-07-20T11:00:00.000Z",
          reply:"Your plan is manageable if you complete the main portfolio project before the busiest assessment period. Keep one weekly block for applications and interview practice."
        },
        {
          id:"demo-ticket-accenture-pathway",
          origin:"university_initiated",
          type:"Internship recommendation",
          messageType:"Internship recommendation",
          department:"Internship and Placement Team",
          title:"Accenture data and cloud internship pathway",
          question:"Based on your interest in data engineering and cloud systems, you may want to explore Accenture’s data and technology internship pathways.",
          staff:"Placement Coordinator",
          status:"Submitted",
          ref:"IP-2026-0005",
          createdAt:"2026-07-21T09:00:00.000Z",
          context:{
            companyId:"employer-accenture",
            companyName:"Accenture",
            opportunityId:"opp-accenture-data-cloud",
            opportunityTitle:"Accenture Data & Cloud Internship Pathway",
            reason:"Your Python, SQL, backend, and cloud-learning interests align with the type of project experience these roles commonly value.",
            sourceUrl:"#"
          }
        },
        {
          id:"demo-ticket-cloud-computing",
          origin:"university_initiated",
          type:"Course recommendation",
          messageType:"Course recommendation",
          department:"Course Advice Centre",
          title:"Consider Cloud Computing next semester",
          question:"Cloud Computing may support your interest in backend services, deployment, and data infrastructure.",
          staff:"Course Advisor",
          status:"Advisor responded",
          ref:"CA-2026-0006",
          createdAt:"2026-07-19T14:15:00.000Z",
          context:{
            courseId:"demo-cloud-computing",
            courseTitle:"Cloud Computing",
            sourceUrl:"#"
          }
        },
        {
          id:"demo-ticket-project-compare",
          origin:"university_initiated",
          type:"Career recommendation",
          messageType:"Career recommendation",
          department:"Career Services",
          title:"Use one project to compare data and backend roles",
          question:"Build one project containing data processing, a database, and a small API. This will help you compare data engineering and backend development using real experience.",
          staff:"Career Advisor",
          status:"Advisor responded",
          ref:"CS-2026-0007",
          createdAt:"2026-07-17T16:45:00.000Z"
        }
      ];

      for (const f of fixtures) {
        const metadata = {
          candidateName: "Faris Hakim",
          universityName: "UCSI University",
          consent: { courses: true, skills: true, experience: true, preferences: true },
          programme: "Computer Science",
          year: "Year 2",
          urgency: "Normal",
          additionalNotes: "",
          opportunityContext: {
            supportTicket: {
              origin: f.origin,
              category: f.type,
              department: f.department,
              assignedStaffId: f.staff.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
              assignedStaffName: f.staff,
              messageType: f.messageType || f.type,
              reference: f.ref
            },
            ...(f.context || {})
          },
          assignedAdvisor: f.staff,
          followUpDate: f.appointmentTime ? "2026-07-25T10:00:00.000Z" : ""
        };

        const creator = f.origin === "candidate_initiated" ? candidateId : "apu-career-advisor";
        await sql`insert into guidance_threads (id, student_id, university_id, status, consultation_type, title, question, consent_scope, created_by, created_at, updated_at) values (${f.id}, ${candidateId}, 'ucsi', ${f.status}, ${f.type}, ${f.title}, ${f.question}, ${sql.json(metadata)}, ${creator}, ${f.createdAt}, ${f.createdAt}) on conflict (id) do nothing`;

        await sql`insert into guidance_messages (id, thread_id, sender_role, sender_name, body, visibility, created_by, created_at) values (${`${f.id}-question`}, ${f.id}, ${f.origin === 'candidate_initiated' ? 'candidate' : 'university'}, ${f.origin === 'candidate_initiated' ? 'Faris Hakim' : f.staff}, ${f.question}, 'shared', ${creator}, ${f.createdAt}) on conflict (id) do nothing`;

        if (f.reply) {
          const replyTime = new Date(Date.parse(f.createdAt) + 3600000).toISOString();
          await sql`insert into guidance_messages (id, thread_id, sender_role, sender_name, body, visibility, created_by, created_at) values (${`${f.id}-reply`}, ${f.id}, 'university', ${f.staff}, ${f.reply}, 'shared', 'apu-career-advisor', ${replyTime}) on conflict (id) do nothing`;
        }

        if (f.appointmentTime) {
          await sql`insert into appointments (id, thread_id, status, proposed_at, created_by, created_at) values (${`app-${f.id}`}, ${f.id}, 'Proposed', ${f.appointmentTime}, 'apu-career-advisor', ${f.createdAt}) on conflict (id) do nothing`;
        }
      }
    },
    async initializeSingleUcsiDemoScenario(actor,connected) {
      const candidateId=own(actor);if(candidateId!==CANDIDATE_ID)throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});
      const candidate=await profile(candidateId);if(!candidate?.fictionalDemo||candidate.demoScenarioId!==DEMO_SCENARIO_ID)throw Object.assign(Error("Canonical Demo profile is unavailable."),{code:"NOT_FOUND"});
      await sql.begin(async(tx)=>{
        await tx`delete from employer_outreach_messages where thread_id='ucsi-demo-employer-enquiry'`;
        await tx`delete from employer_outreach_threads where id='ucsi-demo-employer-enquiry'`;
        await tx`delete from career_job_application_messages where application_id='ucsi-demo-formal-application'`;
        await tx`delete from career_job_applications where id='ucsi-demo-formal-application'`;
        await tx`delete from career_cv_snapshots where id='ucsi-demo-formal-application-cv'`;
        await tx`insert into demo_users (id,role,display_name) values (${CANDIDATE_ID},'candidate',${`${DISPLAY_NAME} (Fictional Demo)`}) on conflict (id) do update set role='candidate',display_name=excluded.display_name,updated_at=now()`;
        await tx`insert into student_profiles (id,university_id,programme_id,education_level,stage) values (${CANDIDATE_ID},${UNIVERSITY_ID},${candidate.programme},${candidate.studyLevel},${candidate.academicStage}) on conflict (id) do update set university_id=excluded.university_id,programme_id=excluded.programme_id,education_level=excluded.education_level,stage=excluded.stage,updated_at=now()`;
        await tx`insert into student_consents (student_id,consent_scope) values (${CANDIDATE_ID},${tx.json({courses:true,skills:true,experience:true,cv:true,preferences:true,sharedNotes:true,applicationEvidence:true})}) on conflict (student_id) do update set consent_scope=excluded.consent_scope,updated_at=now()`;
        for(const fixture of connected.threads){
          const metadata={candidateName:DISPLAY_NAME,universityName:UNIVERSITY_NAME,consent:{courses:true,skills:true,experience:true,preferences:true},programme:candidate.programme,year:candidate.academicStage,urgency:"Normal",additionalNotes:"",opportunityContext:{supportTicket:{origin:fixture.origin==="candidate"?"candidate_initiated":"university_initiated",category:fixture.type,department:fixture.staff,assignedStaffId:fixture.staff.toLowerCase().replace(/[^a-z0-9]+/g,"-"),assignedStaffName:fixture.staff,messageType:fixture.type,reference:fixture.id},...(fixture.context||{}),demoScenarioId:DEMO_SCENARIO_ID},assignedAdvisor:fixture.staff,followUpDate:fixture.appointmentTime||""};
          const creator=fixture.origin==="candidate"?CANDIDATE_ID:"ucsi-career-advisor";
          await tx`insert into guidance_threads (id,student_id,university_id,status,consultation_type,title,question,consent_scope,created_by,created_at,updated_at) values (${fixture.id},${CANDIDATE_ID},${UNIVERSITY_ID},${fixture.status},${fixture.type},${fixture.title},${fixture.question},${tx.json(metadata)},${creator},${fixture.createdAt},${fixture.createdAt}) on conflict (id) do update set student_id=excluded.student_id,university_id=excluded.university_id,status=excluded.status,consultation_type=excluded.consultation_type,title=excluded.title,question=excluded.question,consent_scope=excluded.consent_scope,created_by=excluded.created_by,updated_at=excluded.updated_at`;
          await tx`insert into guidance_messages (id,thread_id,sender_role,sender_name,body,visibility,created_by,created_at) values (${`${fixture.id}-opening`},${fixture.id},${fixture.origin},${fixture.origin==="candidate"?DISPLAY_NAME:fixture.staff},${fixture.question},'shared',${creator},${fixture.createdAt}) on conflict (id) do update set sender_role=excluded.sender_role,sender_name=excluded.sender_name,body=excluded.body,visibility='shared',created_by=excluded.created_by`;
          if(fixture.reply)await tx`insert into guidance_messages (id,thread_id,sender_role,sender_name,body,visibility,created_by,created_at) values (${`${fixture.id}-reply`},${fixture.id},'university',${fixture.staff},${fixture.reply},'shared','ucsi-career-advisor',${new Date(Date.parse(fixture.createdAt)+3600000).toISOString()}) on conflict (id) do update set body=excluded.body,sender_name=excluded.sender_name`;
          if(fixture.appointmentTime)await tx`insert into appointments (id,thread_id,status,proposed_at,created_by) values (${`${fixture.id}-appointment`},${fixture.id},'Proposed',${fixture.appointmentTime},'ucsi-career-advisor') on conflict (id) do update set thread_id=excluded.thread_id,status='Proposed',proposed_at=excluded.proposed_at,created_by=excluded.created_by,updated_at=now()`;
        }
        const cv=buildCvSnapshot(candidate);
        for(const fixture of buildUniversityCoopFixtures(candidate)){
          const context={...fixture};delete context.messages;delete context.channel;
          const metadata={channel:COOP_CHANNEL,coop:context,readAt:fixture.readAt||{employer:"",university:""}};
          const creator=fixture.messages[0].senderRole==="employer"?`employer-${fixture.companyId}`:"ucsi-career-advisor";
          await tx`insert into guidance_threads (id,student_id,university_id,status,consultation_type,title,question,consent_scope,created_by,created_at,updated_at) values (${fixture.id},${CANDIDATE_ID},${UNIVERSITY_ID},${fixture.status},${fixture.threadType},${fixture.subject},${fixture.description},${tx.json(metadata)},${creator},${fixture.createdAt},${fixture.updatedAt}) on conflict (id) do update set student_id=excluded.student_id,university_id=excluded.university_id,status=excluded.status,consultation_type=excluded.consultation_type,title=excluded.title,question=excluded.question,consent_scope=excluded.consent_scope,created_by=excluded.created_by,updated_at=excluded.updated_at`;
          for(const message of fixture.messages)await tx`insert into guidance_messages (id,thread_id,sender_role,sender_name,body,visibility,created_by,created_at) values (${message.id},${fixture.id},${message.senderRole},${message.senderName},${message.body},'shared',${message.senderRole==="employer"?`employer-${fixture.companyId}`:"ucsi-career-advisor"},${message.createdAt}) on conflict (id) do update set sender_role=excluded.sender_role,sender_name=excluded.sender_name,body=excluded.body,visibility='shared',created_by=excluded.created_by,created_at=excluded.created_at`;
          if(fixture.cvSnapshotId)await tx`insert into career_cv_snapshots (id,candidate_id,profile_version,snapshot_data,created_at) values (${fixture.cvSnapshotId},${CANDIDATE_ID},${candidate.version||1},${tx.json(cv)},${fixture.updatedAt}) on conflict (id) do nothing`;
        }
        for(const fixture of connected.employerThreads){
          let expressionSnapshotId="";
          if(fixture.sourceType==="cv_expression_of_interest"){
            expressionSnapshotId=fixture.snapshotId;
            await tx`insert into career_cv_snapshots (id,candidate_id,profile_version,snapshot_data,created_at) values (${expressionSnapshotId},${CANDIDATE_ID},${candidate.version||1},${tx.json(cv)},${fixture.createdAt}) on conflict (id) do nothing`;
          }
          const storedContext=encodeEnquiryContext(fixture,expressionSnapshotId);
          await tx`insert into employer_outreach_threads (id,candidate_id,company_id,job_id,subject,status,created_by,created_at,updated_at) values (${fixture.id},${CANDIDATE_ID},${fixture.companyId},${storedContext},${fixture.subject},'Open',${CANDIDATE_ID},${fixture.createdAt},${fixture.messages.at(-1)?.createdAt||fixture.createdAt}) on conflict (id) do update set candidate_id=excluded.candidate_id,company_id=excluded.company_id,job_id=excluded.job_id,subject=excluded.subject,status='Open',created_by=excluded.created_by,updated_at=excluded.updated_at`;
          for(const message of fixture.messages)await tx`insert into employer_outreach_messages (id,thread_id,sender_role,sender_id,body,created_at) values (${message.id},${fixture.id},${message.senderRole},${message.senderRole==="candidate"?CANDIDATE_ID:`employer-${fixture.companyId}`},${message.body},${message.createdAt}) on conflict (id) do update set sender_role=excluded.sender_role,sender_id=excluded.sender_id,body=excluded.body,created_at=excluded.created_at`;
        }
        await tx`insert into career_cv_snapshots (id,candidate_id,profile_version,snapshot_data) values (${connected.application.snapshotId},${CANDIDATE_ID},${candidate.version||1},${tx.json(cv)}) on conflict (id) do nothing`;
        await tx`insert into career_job_applications (id,job_id,company_id,role_title,student_id,university_id,status,cover_note,cv_snapshot_id,source_type,source_channel,created_at,updated_at) values (${connected.application.id},${connected.application.jobId},${connected.application.companyId},${connected.application.roleTitle},${CANDIDATE_ID},${UNIVERSITY_ID},${connected.application.status},${connected.application.coverNote},${connected.application.snapshotId},'application','public-job',${connected.application.createdAt},${connected.application.messages.at(-1)?.createdAt||connected.application.createdAt}) on conflict (id) do update set job_id=excluded.job_id,company_id=excluded.company_id,role_title=excluded.role_title,student_id=excluded.student_id,university_id=excluded.university_id,status=excluded.status,cover_note=excluded.cover_note,cv_snapshot_id=excluded.cv_snapshot_id,source_type='application',source_channel='public-job',updated_at=excluded.updated_at`;
        for(const message of connected.application.messages)await tx`insert into career_job_application_messages (id,application_id,sender_role,sender_id,body,visibility,created_at) values (${message.id},${connected.application.id},${message.senderRole},${message.senderRole==="candidate"?CANDIDATE_ID:`employer-${connected.application.companyId}`},${message.body},'shared',${message.createdAt}) on conflict (id) do update set sender_role=excluded.sender_role,sender_id=excluded.sender_id,body=excluded.body,visibility='shared',created_at=excluded.created_at`;
      });
      return{candidateId:CANDIDATE_ID,guidanceCount:connected.threads.length,employerThreadCount:4,enquiryId:connected.enquiry.id,applicationId:connected.application.id,cvSnapshotId:connected.application.snapshotId,partnerRelationshipCount:6};
    },
    async createGuidanceThread(actor,input) {
      if(!["candidate","university"].includes(actor?.role)||actor.role==="candidate"&&actor.studentId!==input.studentId)throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});
      const candidate=await profile(input.studentId);if(!candidate)throw Object.assign(Error("Unknown student."),{code:"NOT_FOUND"});const universityId=normalizeUniversityId(candidate.universityId||candidate.university);
      const [student]=await sql`insert into student_profiles (id,university_id,programme_id,education_level,stage) values (${input.studentId},${universityId},${candidate.programme||null},${candidate.studyLevel||null},${candidate.academicStage||null}) on conflict (id) do update set university_id=excluded.university_id,programme_id=excluded.programme_id,education_level=excluded.education_level,stage=excluded.stage,updated_at=now() returning *`;
      if(actor.role==="university"&&!canAccessUniversity(actor,student.university_id))throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});
      const metadata={candidateName:candidate.fullName||input.studentId,universityName:candidate.university||"University not selected",consent:input.consent||{},programme:input.programme||candidate.programme||"",year:input.year||candidate.academicStage||"",urgency:input.urgency||"Normal",additionalNotes:input.additionalNotes||"",opportunityContext:input.opportunityContext||{},assignedAdvisor:"",followUpDate:""};
      try{await sql`insert into guidance_threads (id,student_id,university_id,status,consultation_type,title,question,consent_scope,created_by) values (${input.id},${input.studentId},${student.university_id},'Submitted',${input.type},${input.title},${input.question},${sql.json(metadata)},${actor.id})`;}catch(error){if(String(error?.code)==="23505")throw Object.assign(Error("Duplicate guidance request."),{code:"DUPLICATE"});throw error;}
      await sql`insert into status_events (id,entity_type,entity_id,status,created_by) values (${`status-${input.id}-submitted`},'guidance',${input.id},'Submitted',${actor.id}) on conflict (id) do nothing`;
      return readGuidanceThread(actor,input.id);
    },
    async listThreads(actor) { const scoped=normalizeAccessActor(actor);let rows;if(scoped?.role==="candidate")rows=await sql`select * from guidance_threads where student_id=${scoped.studentId} order by updated_at desc`;else if(scoped?.role==="university"&&isAggregateDemo(scoped))rows=await sql`select g.* from guidance_threads g join demo_users d on d.id=g.student_id and d.role='candidate' and d.id=${CANDIDATE_ID} order by g.updated_at desc limit 200`;else if(scoped?.role==="university")rows=await sql`select * from guidance_threads where university_id=${scoped.universityId} order by updated_at desc`;else throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});return rows.map(mapGuidanceThread).filter((thread)=>thread.channel!==COOP_CHANNEL); },
    async getThread(actor,threadId) { return readGuidanceThread(actor,threadId); },
    async addMessage(actor,input) { const thread=await readGuidanceThread(actor,input.threadId);if(actor.role==="candidate"&&input.visibility==="internal")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const messageId=input.id||`guidance-message-${Date.now()}`;const senderName=actor.role==="candidate"?thread.candidateName:`${thread.universityName||"University"} demo advisor`;const[row]=await sql`insert into guidance_messages (id,thread_id,sender_role,sender_name,body,visibility,created_by) values (${messageId},${thread.id},${actor.role},${senderName},${input.body},${input.visibility||"shared"},${actor.id}) returning *`;await sql`update guidance_threads set updated_at=now() where id=${thread.id}`;return{...row,threadId:row.thread_id,senderRole:row.sender_role,senderName:row.sender_name,createdBy:row.created_by,createdAt:row.created_at}; },
    async updateThreadStatus(actor,threadId,status) { const thread=await readGuidanceThread(actor,threadId);assertTransition(GUIDANCE,thread.status,status);await sql`update guidance_threads set status=${status},updated_at=now() where id=${threadId}`;await sql`insert into status_events (id,entity_type,entity_id,status,created_by) values (${`status-${threadId}-${status.toLowerCase().replace(/\s+/g,"-")}-${Date.now()}`},'guidance',${threadId},${status},${actor.id})`;return readGuidanceThread(actor,threadId); },
    async assignAdvisor(actor,threadId,advisorId,followUpDate) { if(actor?.role!=="university")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const thread=await readGuidanceThread(actor,threadId);const metadata={candidateName:thread.candidateName,universityName:thread.universityName,consent:thread.consent,programme:thread.programme,year:thread.year,urgency:thread.urgency,additionalNotes:thread.additionalNotes,opportunityContext:thread.opportunityContext,assignedAdvisor:advisorId,followUpDate:followUpDate||""};await sql`update guidance_threads set consent_scope=${sql.json(metadata)},updated_at=now() where id=${threadId}`;return readGuidanceThread(actor,threadId); },
    async updateGuidanceAssignment(actor,threadId,input) { if(actor?.role!=="university")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const thread=await readGuidanceThread(actor,threadId);const supportTicket={...(thread.opportunityContext?.supportTicket||{}),department:input.department,assignedStaffId:input.assignedStaffId,assignedStaffName:input.assignedStaffName};const metadata={candidateName:thread.candidateName,universityName:thread.universityName,consent:thread.consent,programme:thread.programme,year:thread.year,urgency:thread.urgency,additionalNotes:thread.additionalNotes,opportunityContext:{...(thread.opportunityContext||{}),supportTicket},assignedAdvisor:input.assignedStaffName,followUpDate:thread.followUpDate||""};await sql`update guidance_threads set consent_scope=${sql.json(metadata)},status=case when status='Submitted' then 'Under review' else status end,updated_at=now() where id=${threadId}`;return readGuidanceThread(actor,threadId); },
    async createAppointment(actor,input) { if(actor?.role!=="university")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});await readGuidanceThread(actor,input.threadId);const appointmentId=input.id||`appointment-${Date.now()}`;const[row]=await sql`insert into appointments (id,thread_id,status,proposed_at,created_by) values (${appointmentId},${input.threadId},'Proposed',${input.time||null},${actor.id}) returning *`;return{...row,threadId:row.thread_id,time:row.proposed_at,createdBy:row.created_by}; },
    async updateAppointment(actor,appointmentId,status,time) { const[row]=await sql`select a.*,g.student_id,g.university_id from appointments a join guidance_threads g on g.id=a.thread_id where a.id=${appointmentId}`;if(!row||!guidanceAllowed(actor,row))throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});assertTransition(APPOINTMENT,row.status,status);const[next]=await sql`update appointments set status=${status},proposed_at=${time||row.proposed_at},updated_at=now() where id=${appointmentId} returning *`;return{...next,threadId:next.thread_id,time:next.proposed_at,createdBy:next.created_by}; },
    async listAppointments(actor) { const scoped=normalizeAccessActor(actor);let rows;if(scoped?.role==="candidate")rows=await sql`select a.* from appointments a join guidance_threads g on g.id=a.thread_id where g.student_id=${scoped.studentId} order by a.updated_at desc`;else if(scoped?.role==="university"&&isAggregateDemo(scoped))rows=await sql`select a.* from appointments a join guidance_threads g on g.id=a.thread_id join demo_users d on d.id=g.student_id and d.role='candidate' and d.id=${CANDIDATE_ID} order by a.updated_at desc`;else if(scoped?.role==="university")rows=await sql`select a.* from appointments a join guidance_threads g on g.id=a.thread_id where g.university_id=${scoped.universityId} order by a.updated_at desc`;else throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});return rows.map((row)=>({...row,threadId:row.thread_id,time:row.proposed_at,createdBy:row.created_by})); },
    async getCandidateProfile(actor) { const candidateId=own(actor);const stored=await profile(candidateId);return stored?normalizeCandidateProfile(stored):save(defaultCandidateProfile({candidateId})); },
    async updateCandidateProfile(actor,input) { return mutate(actor,(current)=>({...current,...sanitizeBasicProfile(input,true)})); },
    async addCandidateExperience(actor,input) { return mutate(actor,(current)=>{const item=sanitizeExperience(input);item.id=`experience-${Date.now()}`;if(current.experiences.some((x)=>`${x.type}|${x.title}|${x.organisation}|${x.startDate}`.toLowerCase()===`${item.type}|${item.title}|${item.organisation}|${item.startDate}`.toLowerCase()))throw Object.assign(Error("Duplicate experience."),{code:"DUPLICATE"});current.experiences.push(item);return current;}); },
    async updateCandidateExperience(actor,itemId,input) { return mutate(actor,(current)=>{const index=current.experiences.findIndex((x)=>x.id===itemId);if(index<0)throw Object.assign(Error("Experience not found."),{code:"NOT_FOUND"});current.experiences[index]=sanitizeExperience(input,current.experiences[index]);return current;}); },
    async deleteCandidateExperience(actor,itemId) { return mutate(actor,(current)=>{const before=current.experiences.length;current.experiences=current.experiences.filter((x)=>x.id!==itemId);if(before===current.experiences.length)throw Object.assign(Error("Experience not found."),{code:"NOT_FOUND"});return current;}); },
    async addCandidateCredential(actor,input) { return mutate(actor,(current)=>{const item=sanitizeCredential(input);item.id=`credential-${Date.now()}`;if(current.credentials.some((x)=>`${x.category}|${x.title}|${x.issuer}`.toLowerCase()===`${item.category}|${item.title}|${item.issuer}`.toLowerCase()))throw Object.assign(Error("Duplicate credential."),{code:"DUPLICATE"});current.credentials.push(item);return current;}); },
    async updateCandidateCredential(actor,itemId,input) { return mutate(actor,(current)=>{const index=current.credentials.findIndex((x)=>x.id===itemId);if(index<0)throw Object.assign(Error("Credential not found."),{code:"NOT_FOUND"});current.credentials[index]=sanitizeCredential(input,current.credentials[index]);return current;}); },
    async deleteCandidateCredential(actor,itemId) { return mutate(actor,(current)=>{const before=current.credentials.length;current.credentials=current.credentials.filter((x)=>x.id!==itemId);if(before===current.credentials.length)throw Object.assign(Error("Credential not found."),{code:"NOT_FOUND"});return current;}); },
    async setCandidateVisibility(actor,value) { return mutate(actor,(current)=>({...current,publicEmployerProfile:value===true})); },
    async savePublicProfile(actor,input) { if(actor?.studentId!==input.candidateId)throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const patch={fullName:input.name,university:input.university,programme:input.programme,academicStage:input.studyStage,careerFields:input.careerField?[input.careerField]:undefined,skills:input.skills,preferredIndustries:input.preferredIndustries,publicEmployerProfile:input.publicEmployerProfile};for(const key of Object.keys(patch))if(patch[key]===undefined)delete patch[key];return this.updateCandidateProfile(actor,patch); },
    async getCandidateGrowthReport(actor,candidateId) { if(own(actor)!==candidateId)throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const snapshotId=`candidate-growth-report-${candidateId}`;const[row]=await sql`select snapshot_data from career_cv_snapshots where id=${snapshotId} and candidate_id=${candidateId}`;return row?.snapshot_data?.recordType==="candidate-growth-report"?row.snapshot_data:null; },
    async saveCandidateGrowthReport(actor,record) { const candidateId=own(actor);if(candidateId!==record.candidateId)throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const snapshotId=`candidate-growth-report-${candidateId}`;const data={recordType:"candidate-growth-report",...record};await sql`insert into career_cv_snapshots (id,candidate_id,profile_version,snapshot_data,created_at) values (${snapshotId},${candidateId},${record.profileVersion||1},${sql.json(data)},${record.updatedAt}) on conflict (id) do update set profile_version=excluded.profile_version,snapshot_data=excluded.snapshot_data,created_at=excluded.created_at`;return data; },
    async createJobApplication(actor,input) {
      const candidateId=own(actor);if(candidateId!==input.candidateId||!input.jobId||!input.companyId)throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const candidate=await profile(candidateId);if(!candidate)throw Object.assign(Error("Profile unavailable."),{code:"NOT_FOUND"});
      const applicationId=input.id||`application-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;const snapshotId=`cv-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;const snapshot=buildCvSnapshot(candidate);
      try{await sql.begin(async(tx)=>{await tx`insert into career_cv_snapshots (id,candidate_id,profile_version,snapshot_data) values (${snapshotId},${candidateId},${candidate.version||1},${tx.json(snapshot)})`;await tx`insert into career_job_applications (id,job_id,company_id,role_title,student_id,university_id,status,cover_note,cv_snapshot_id,source_type,source_channel) values (${applicationId},${input.jobId},${input.companyId},${input.roleTitle||"Role"},${candidateId},${candidate.universityId||normalizeUniversityId(candidate.university)},'Submitted',${input.coverNote||""},${snapshotId},'application','public-job')`;await tx`insert into status_events (id,entity_type,entity_id,status,created_by) values (${`status-${applicationId}-submitted`},'application',${applicationId},'Submitted',${actor.id})`;});}catch(error){if(String(error?.code)==="23505")throw Object.assign(Error("Duplicate application."),{code:"DUPLICATE"});throw error;}
      return this.getJobApplication(actor,applicationId);
    },
    async listPublicProfiles(actor) { if(actor?.role!=="employer")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const rows=isAggregateDemo(actor)?await sql`select p.profile_data from candidate_profiles p join demo_users d on d.id=p.candidate_id and d.role='candidate' and d.id=${CANDIDATE_ID} where p.public_employer_profile=true order by p.updated_at desc limit 100`:await sql`select profile_data from candidate_profiles where public_employer_profile=true order by updated_at desc limit 100`;return rows.map((row)=>publicProfile(row.profile_data)).filter(Boolean); },
    async getPublicProfile(actor,candidateId) { if(actor?.role!=="employer")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});if(isAggregateDemo(actor)){const [demo]=await sql`select id from demo_users where id=${candidateId} and role='candidate'`;if(!demo)throw Object.assign(Error("Profile unavailable."),{code:"NOT_FOUND"});}const value=publicProfile(await profile(candidateId));if(!value)throw Object.assign(Error("Profile unavailable."),{code:"NOT_FOUND"});return value; },
    async getEmployerCandidateAnalysis(actor,candidateId) { await this.getPublicProfile(actor,candidateId);const snapshotId=`employer-ai-analysis-${actor.id}-${candidateId}`;const[row]=await sql`select snapshot_data from career_cv_snapshots where id=${snapshotId} and candidate_id=${candidateId}`;return row?.snapshot_data?.recordType==="employer-candidate-potential-analysis"?row.snapshot_data:null; },
    async saveEmployerCandidateAnalysis(actor,record) { const candidate=await this.getPublicProfile(actor,record.candidateId);const snapshotId=`employer-ai-analysis-${actor.id}-${record.candidateId}`;const data={recordType:"employer-candidate-potential-analysis",...record};await sql`insert into career_cv_snapshots (id,candidate_id,profile_version,snapshot_data,created_at) values (${snapshotId},${record.candidateId},${candidate.version||1},${sql.json(data)},${record.createdAt}) on conflict (id) do update set profile_version=excluded.profile_version,snapshot_data=excluded.snapshot_data,created_at=excluded.created_at`;return data; },
    async createOutreach(actor,input) { if(actor?.role!=="employer"||!canAccessCompany(actor,input.companyId))throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});if(!publicProfile(await profile(input.candidateId)))throw Object.assign(Error("Profile unavailable."),{code:"NOT_FOUND"});const threadId=`outreach-${Date.now()}`;try{await sql.begin(async(tx)=>{await tx`insert into employer_outreach_threads (id,candidate_id,company_id,job_id,subject,status,created_by) values (${threadId},${input.candidateId},${input.companyId},${input.jobId||null},${input.subject||"Employer outreach"},'Open',${actor.id})`;await tx`insert into employer_outreach_messages (id,thread_id,sender_role,sender_id,body) values (${`outreach-message-${Date.now()}`},${threadId},'employer',${actor.id},${input.body})`;});}catch(error){if(String(error?.code)==="23505")throw Object.assign(Error("Duplicate outreach."),{code:"DUPLICATE"});throw error;}return this.getOutreach(actor,threadId); },
    async createEmployerEnquiry(actor,input) { const candidateId=own(actor);if(candidateId!==input.candidateId||!input.companyId||!input.body)throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const candidate=await profile(candidateId);const threadId=`enquiry-${Date.now()}`;let snapshotId="";try{await sql.begin(async(tx)=>{if(input.attachCurrentCv===true){snapshotId=`cv-expression-${Date.now()}`;await tx`insert into career_cv_snapshots (id,candidate_id,profile_version,snapshot_data) values (${snapshotId},${candidateId},${candidate?.version||1},${tx.json(buildCvSnapshot(candidate))})`;}const storedContext=encodeEnquiryContext(input,snapshotId);await tx`insert into employer_outreach_threads (id,candidate_id,company_id,job_id,subject,status,created_by) values (${threadId},${candidateId},${input.companyId},${storedContext},${input.subject||`Enquiry about ${input.roleTitle||"an opportunity"}`},'Open',${candidateId})`;await tx`insert into employer_outreach_messages (id,thread_id,sender_role,sender_id,body) values (${`enquiry-message-${Date.now()}`},${threadId},'candidate',${candidateId},${input.body})`;});}catch(error){if(String(error?.code)==="23505")throw Object.assign(Error("Duplicate enquiry."),{code:"DUPLICATE"});throw error;}return this.getOutreach(actor,threadId); },
    async listOutreach(actor) { const scoped=normalizeAccessActor(actor);if(!["candidate","employer"].includes(scoped?.role))throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});let rows;if(scoped.role==="candidate")rows=await sql`select * from employer_outreach_threads where candidate_id=${scoped.studentId} order by updated_at desc`;else if(isAggregateDemo(scoped))rows=await sql`select o.* from employer_outreach_threads o join demo_users d on d.id=o.candidate_id and d.role='candidate' and d.id=${CANDIDATE_ID} order by o.updated_at desc limit 200`;else rows=await sql`select * from employer_outreach_threads where company_id=${scoped.companyId} order by updated_at desc`;return Promise.all(rows.map(async(row)=>{const context=decodeEnquiryContext(row.job_id);const legacyEnquiry=String(row.job_id||"").startsWith("enquiry:")||row.created_by===row.candidate_id;const candidate=await profile(row.candidate_id);const job=context.jobId?getJob(context.jobId):null;const relationship=context.opportunityId?getVerifiedRelationship(context.opportunityId):null;const companyRelationship=listVerifiedRelationships({companyId:row.company_id})[0];const messages=(await sql`select * from employer_outreach_messages where thread_id=${row.id} order by created_at`).map((message)=>({...message,threadId:message.thread_id,senderRole:message.sender_role,senderId:message.sender_id,createdAt:message.created_at}));const latestMessage=messages.at(-1)||null;const isExpression=context.sourceType==="cv_expression_of_interest";return{...row,recordType:isExpression?"CV expression of interest":legacyEnquiry||context.sourceType!=="employer_outreach"?"Employer enquiry":"Employer outreach",sourceType:context.sourceType,candidateId:row.candidate_id,candidateName:candidate?.fullName||row.candidate_id,companyId:row.company_id,companyName:job?.company||relationship?.companyName||companyRelationship?.companyName||row.company_id,jobId:context.jobId||"",opportunityId:context.opportunityId||"",roleTitle:job?.title||context.roleTitle||row.subject||"",cvSnapshotId:context.snapshotId||"",universityId:normalizeUniversityId(candidate?.universityId||candidate?.university),universityName:candidate?.university||"University not selected",latestMessage,unread:Boolean(latestMessage&&latestMessage.senderRole!==scoped.role),createdAt:row.created_at,updatedAt:row.updated_at,messages};})); },
    async getOutreach(actor,threadId) { const rows=await this.listOutreach(actor);const row=rows.find((item)=>item.id===threadId);if(!row)throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});return row; },
    async updateOutreach(actor,threadId,action) { if(actor?.role!=="candidate")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});if(action==="dismiss")await sql`update employer_outreach_threads set status='Dismissed',updated_at=now() where id=${threadId} and candidate_id=${actor.studentId}`;else if(action==="save-job")await sql`update employer_outreach_threads set saved_job=true,updated_at=now() where id=${threadId} and candidate_id=${actor.studentId} and job_id is not null`;else throw Object.assign(Error("Invalid outreach action."),{code:"VALIDATION"});return this.getOutreach(actor,threadId); },
    async addOutreachMessage(actor,input) { const thread=await this.getOutreach(actor,input.threadId);const messageId=`outreach-message-${Date.now()}`;const [row]=await sql`insert into employer_outreach_messages (id,thread_id,sender_role,sender_id,body) values (${messageId},${thread.id},${actor.role},${actor.id},${input.body}) returning *`;await sql`update employer_outreach_threads set updated_at=now() where id=${thread.id}`;return row; },
    async listUniversityCandidates(actor) {
      if (actor?.role !== "university") throw Object.assign(Error("Not permitted."), {code:"FORBIDDEN"});
      const rows = isAggregateDemo(actor)?await sql`select p.profile_data from candidate_profiles p join demo_users d on d.id=p.candidate_id and d.role='candidate' and d.id=${CANDIDATE_ID} order by p.updated_at desc limit 100`:await sql`select profile_data from candidate_profiles order by updated_at desc limit 100`;
      return rows.map((row) => row.profile_data).filter((item) => canAccessUniversity(actor,normalizeUniversityId(item.universityId || item.university))).map((item) => ({candidateId:item.candidateId,name:item.fullName,universityId:normalizeUniversityId(item.universityId||item.university),universityName:item.university||"University not selected",programme:item.programme,academicStage:item.academicStage,careerFields:item.careerFields || []}));
    },
    async createPartnerOpportunity(actor,input) {
      const relationship=getVerifiedRelationship(input.verifiedRelationshipId);
      if(actor?.role!=="employer"||!relationship||!canAccessCompany(actor,relationship.companyId))throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});
      const opportunityId=input.id||`partner-opportunity-${Date.now()}`;
      await sql.begin(async(tx)=>{
        await tx`insert into partner_companies (id,university_id,relationship_type,source_url,company_id,company_name,evidence_summary,verification_status) values (${relationship.id},${relationship.universityId},${relationship.relationshipType},${relationship.sourceUrl},${relationship.companyId},${relationship.companyName},${relationship.evidenceSummary},'Verified') on conflict (id) do update set company_id=excluded.company_id,company_name=excluded.company_name,evidence_summary=excluded.evidence_summary,verification_status='Verified',updated_at=now()`;
        await tx`insert into internship_opportunities (id,partner_company_id,status,title,created_by,company_id,university_id,description,career_field,location,work_mode,internship_duration,start_period,required_skills,preferred_courses,application_deadline,capacity,source_channel,is_demo) values (${opportunityId},${relationship.id},'Draft',${input.title},${actor.id},${relationship.companyId},${relationship.universityId},${input.description},${input.careerField},${input.location},${input.workMode},${input.internshipDuration},${input.startPeriod},${tx.json(input.requiredSkills||[])},${tx.json(input.preferredCourses||[])},${input.applicationDeadline},${input.capacity||null},'university-partner',true)`;
      });
      return this.getPartnerOpportunity(actor,opportunityId);
    },
    async listPartnerOpportunities(actor) {
      let rows=[];
      if(actor?.role==="employer"&&isAggregateDemo(actor))rows=await sql`select * from internship_opportunities where source_channel='university-partner' and is_demo=true order by updated_at desc limit 100`;
      else if(actor?.role==="employer"&&actor.companyId)rows=await sql`select * from internship_opportunities where source_channel='university-partner' and company_id=${actor.companyId} and is_demo=true order by updated_at desc limit 100`;
      if(actor?.role==="university"&&isAggregateDemo(actor))rows=await sql`select * from internship_opportunities where source_channel='university-partner' and is_demo=true order by updated_at desc limit 100`;
      else if(actor?.role==="university")rows=await sql`select * from internship_opportunities where source_channel='university-partner' and university_id=${actor.universityId} and is_demo=true order by updated_at desc limit 100`;
      if(actor?.role==="candidate"){const candidate=await profile(actor.studentId);const universityId=normalizeUniversityId(candidate?.universityId||candidate?.university);rows=await sql`select * from internship_opportunities where source_channel='university-partner' and university_id=${universityId} and status='Open' order by updated_at desc limit 100`;}
      return Promise.all(rows.map(async(row)=>({...row,verifiedRelationshipId:row.partner_company_id,companyId:row.company_id,companyName:getVerifiedRelationship(row.partner_company_id)?.companyName||row.company_id,universityId:row.university_id,careerField:row.career_field,workMode:row.work_mode,internshipDuration:row.internship_duration,startPeriod:row.start_period,requiredSkills:row.required_skills||[],preferredCourses:row.preferred_courses||[],applicationDeadline:row.application_deadline,sourceChannel:row.source_channel,isDemo:row.is_demo,relationship:getVerifiedRelationship(row.partner_company_id),interestCount:Number((await sql`select count(*)::int as count from opportunity_interests where opportunity_id=${row.id}`)[0].count),applicationCount:Number((await sql`select count(*)::int as count from internship_applications where opportunity_id=${row.id}`)[0].count)})));
    },
    async getPartnerOpportunity(actor,opportunityId) { const rows=await this.listPartnerOpportunities(actor);const row=rows.find((item)=>item.id===opportunityId);if(!row)throw Object.assign(Error("Opportunity unavailable."),{code:"NOT_FOUND"});return row; },
    async updatePartnerOpportunity(actor,opportunityId,input) {
      if(actor?.role!=="employer")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});
      const [current]=await sql`select * from internship_opportunities where id=${opportunityId} and source_channel='university-partner' and is_demo=true`;
      if(!current||!canAccessCompany(actor,current.company_id))throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});
      const status=input.status||current.status;if(status!==current.status)assertTransition(OPPORTUNITY,current.status,status);
      const value=(key,column)=>Object.hasOwn(input,key)?input[key]:current[column];
      await sql`update internship_opportunities set status=${status},title=${value("title","title")},description=${value("description","description")},career_field=${value("careerField","career_field")},location=${value("location","location")},work_mode=${value("workMode","work_mode")},internship_duration=${value("internshipDuration","internship_duration")},start_period=${value("startPeriod","start_period")},required_skills=${sql.json(value("requiredSkills","required_skills")||[])},preferred_courses=${sql.json(value("preferredCourses","preferred_courses")||[])},application_deadline=${value("applicationDeadline","application_deadline")},capacity=${value("capacity","capacity")},updated_at=now() where id=${opportunityId}`;
      return this.getPartnerOpportunity(actor,opportunityId);
    },
    async createPartnerRecommendation(actor,opportunityId,input) {
      if(actor?.role!=="university")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const opportunity=await this.getPartnerOpportunity(actor,opportunityId);const candidate=await profile(input.candidateId);const universityId=normalizeUniversityId(candidate?.universityId||candidate?.university);
      if(opportunity.status!=="Open"||opportunity.universityId!==universityId||!canAccessUniversity(actor,universityId))throw Object.assign(Error("Candidate or opportunity is not eligible."),{code:"FORBIDDEN"});
      const recommendationId=`partner-recommendation-${Date.now()}`;try{const[row]=await sql`insert into opportunity_recommendations (id,opportunity_id,student_id,status,created_by,university_id,company_id,verified_relationship_id,reason,preparation_note,invite_to_apply,follow_up_date) values (${recommendationId},${opportunityId},${input.candidateId},'Recommended',${actor.id},${universityId},${opportunity.companyId},${opportunity.verifiedRelationshipId},${input.reason},${input.preparationNote||""},${input.inviteToApply===true},${input.followUpDate||""}) returning *`;return mapRecommendation(row);}catch(error){if(String(error?.code)==="23505")throw Object.assign(Error("Duplicate recommendation."),{code:"DUPLICATE"});throw error;}
    },
    async listPartnerRecommendations(actor) { if(!["candidate","university"].includes(actor?.role))throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});let rows;if(actor.role==="candidate")rows=await sql`select * from opportunity_recommendations where student_id=${actor.studentId} order by created_at desc`;else if(isAggregateDemo(actor))rows=await sql`select r.* from opportunity_recommendations r join demo_users d on d.id=r.student_id and d.role='candidate' and d.id=${CANDIDATE_ID} order by r.created_at desc`;else rows=await sql`select * from opportunity_recommendations where university_id=${actor.universityId} order by created_at desc`;return rows.map(mapRecommendation); },
    async expressPartnerInterest(actor,opportunityId) { if(actor?.role!=="candidate")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const opportunity=await this.getPartnerOpportunity(actor,opportunityId);const interestId=`partner-interest-${Date.now()}`;try{const[row]=await sql`insert into opportunity_interests (id,opportunity_id,student_id,university_id,company_id,verified_relationship_id) values (${interestId},${opportunityId},${actor.studentId},${opportunity.universityId},${opportunity.companyId},${opportunity.verifiedRelationshipId}) returning *`;return mapInterest(row);}catch(error){if(String(error?.code)==="23505")throw Object.assign(Error("Duplicate interest."),{code:"DUPLICATE"});throw error;} },
    async listPartnerInterests(actor) { let rows;if(actor?.role==="candidate")rows=await sql`select * from opportunity_interests where student_id=${actor.studentId}`;else if(actor?.role==="university"&&isAggregateDemo(actor))rows=await sql`select i.* from opportunity_interests i join demo_users d on d.id=i.student_id and d.role='candidate' and d.id=${CANDIDATE_ID}`;else if(actor?.role==="university")rows=await sql`select * from opportunity_interests where university_id=${actor.universityId}`;else if(actor?.role==="employer"&&isAggregateDemo(actor))rows=await sql`select i.* from opportunity_interests i join demo_users d on d.id=i.student_id and d.role='candidate' and d.id=${CANDIDATE_ID}`;else if(actor?.role==="employer"&&actor.companyId)rows=await sql`select * from opportunity_interests where company_id=${actor.companyId}`;else throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});return rows.map(mapInterest); },
    async applyPartnerOpportunity(actor,opportunityId,input={}) {
      if(actor?.role!=="candidate")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const opportunity=await this.getPartnerOpportunity(actor,opportunityId);const candidate=await profile(actor.studentId);if(!candidate)throw Object.assign(Error("Profile unavailable."),{code:"NOT_FOUND"});const applicationId=`application-${Date.now()}`;
      await sql`insert into student_profiles (id,university_id,programme_id,stage) values (${actor.studentId},${opportunity.universityId},${candidate.programme||null},${candidate.academicStage||null}) on conflict (id) do update set university_id=excluded.university_id,programme_id=excluded.programme_id,stage=excluded.stage,updated_at=now()`;
      try{const[row]=await sql`insert into internship_applications (id,opportunity_id,student_id,status,created_by,university_id,company_id,verified_relationship_id,recommendation_id,source_channel,role_title,cover_note,cv_snapshot) values (${applicationId},${opportunityId},${actor.studentId},'Submitted',${actor.id},${opportunity.universityId},${opportunity.companyId},${opportunity.verifiedRelationshipId},${input.recommendationId||null},'university-partner',${opportunity.title},${input.coverNote||""},${sql.json(buildCvSnapshot(candidate))}) returning *`;return{...row,cvSnapshot:{data:row.cv_snapshot}};}catch(error){if(String(error?.code)==="23505")throw Object.assign(Error("Duplicate application."),{code:"DUPLICATE"});throw error;}
    },
    async listApplications(actor) {
      let school=[];let jobs=[];
      if(actor?.role==="candidate"){school=await sql`select * from internship_applications where student_id=${actor.studentId} order by updated_at desc`;jobs=await sql`select * from career_job_applications where student_id=${actor.studentId} order by updated_at desc`;}
      else if(actor?.role==="university"&&isAggregateDemo(actor))school=await sql`select a.* from internship_applications a join demo_users d on d.id=a.student_id and d.role='candidate' and d.id=${CANDIDATE_ID} order by a.updated_at desc`;
      else if(actor?.role==="university")school=await sql`select * from internship_applications where university_id=${actor.universityId} order by updated_at desc`;
      else if(actor?.role==="employer"&&actor.companyId){school=await sql`select * from internship_applications where company_id=${actor.companyId} order by updated_at desc`;jobs=await sql`select * from career_job_applications where company_id=${actor.companyId} order by updated_at desc`;}
      else if(actor?.role==="employer"&&isAggregateDemo(actor)){school=await sql`select a.* from internship_applications a join demo_users d on d.id=a.student_id and d.role='candidate' and d.id=${CANDIDATE_ID} order by a.updated_at desc limit 200`;jobs=await sql`select a.* from career_job_applications a join demo_users d on d.id=a.student_id and d.role='candidate' and d.id=${CANDIDATE_ID} order by a.updated_at desc limit 200`;}
      else throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});
      const schoolIds=school.map((row)=>row.id);const jobIds=jobs.map((row)=>row.id);const candidateIds=[...new Set([...school,...jobs].map((row)=>row.student_id))];
      const schoolMessages=schoolIds.length?await sql`select * from school_application_messages where application_id in ${sql(schoolIds)} ${actor.role==="candidate"?sql`and visibility<>'employer-private'`:sql``} order by created_at`:[];
      const jobMessages=jobIds.length?await sql`select * from career_job_application_messages where application_id in ${sql(jobIds)} ${actor.role==="candidate"?sql`and visibility<>'employer-private'`:sql``} order by created_at`:[];
      const candidateProfiles=new Map(await Promise.all(candidateIds.map(async(candidateId)=>[candidateId,await profile(candidateId)])));
      const attach=(item,messages)=>{const relevant=messages.filter((message)=>message.application_id===item.id).map(mapApplicationMessage);const latestMessage=relevant.at(-1)||null;const candidate=candidateProfiles.get(item.candidateId);return{...item,candidateName:candidate?.fullName||item.candidateId,latestMessage,unread:Boolean(latestMessage&&latestMessage.senderRole!==actor.role),messages:actor.role==="university"?[]:relevant};};
      return [...school.map((row)=>attach(mapApplication(row),schoolMessages)),...jobs.map((row)=>attach(mapJobApplication(row),jobMessages))].sort((a,b)=>new Date(b.updatedAt||b.createdAt)-new Date(a.updatedAt||a.createdAt));
    },
    async getJobApplication(actor,applicationId) {
      const rows=await this.listApplications(actor);const application=rows.find((item)=>item.id===applicationId);if(!application)throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});
      if(application.sourceChannel==="public-job"){const[snapshot]=await sql`select * from career_cv_snapshots where id=${application.cvSnapshotId}`;const messages=actor.role==="candidate"?await sql`select * from career_job_application_messages where application_id=${applicationId} and visibility<>'employer-private' order by created_at`:actor.role==="employer"?await sql`select * from career_job_application_messages where application_id=${applicationId} order by created_at`:[];const data=snapshot?.snapshot_data||{};return{...application,candidateName:data.name||data.fullName||application.candidateId,universityName:data.university||"University not selected",cvSnapshot:snapshot?{id:snapshot.id,candidateId:snapshot.candidate_id,version:snapshot.profile_version,data,createdAt:snapshot.created_at}:null,messages:messages.map(mapApplicationMessage)};}
      let messages=[];if(actor.role==="candidate")messages=await sql`select * from school_application_messages where application_id=${applicationId} and visibility<>'employer-private' order by created_at`;if(actor.role==="employer")messages=await sql`select * from school_application_messages where application_id=${applicationId} order by created_at`;const data=application.cv_snapshot||{};return{...application,candidateName:data.name||data.fullName||application.candidateId,universityName:data.university||"University not selected",cvSnapshot:{data},messages:actor.role==="university"?[]:messages.map(mapApplicationMessage)};
    },
    async updateApplication(actor,applicationId,status) { const application=await this.getJobApplication(actor,applicationId);if(actor.role!=="employer"||!canAccessCompany(actor,application.companyId))throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});assertTransition(APPLICATION,application.status,status);if(application.sourceChannel==="public-job"){if(isAggregateDemo(actor))await sql`update career_job_applications set status=${status},updated_at=now() where id=${applicationId}`;else await sql`update career_job_applications set status=${status},updated_at=now() where id=${applicationId} and company_id=${actor.companyId}`;}else{if(isAggregateDemo(actor))await sql`update internship_applications set status=${status},updated_at=now() where id=${applicationId}`;else await sql`update internship_applications set status=${status},updated_at=now() where id=${applicationId} and company_id=${actor.companyId}`;}await sql`insert into status_events (id,entity_type,entity_id,status,created_by) values (${`status-${applicationId}-${Date.now()}`},'application',${applicationId},${status},${actor.id})`;return this.getJobApplication(actor,applicationId); },
    async createApplicationMessage(actor,input) { const application=await this.getJobApplication(actor,input.applicationId);if(actor.role==="university"||actor.role!=="employer"&&input.visibility==="employer-private")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const messageId=`application-message-${Date.now()}-${Math.random().toString(36).slice(2,6)}`;try{let row;if(application.sourceChannel==="public-job"){[row]=await sql`insert into career_job_application_messages (id,application_id,sender_role,sender_id,body,visibility,client_message_id) values (${messageId},${application.id},${actor.role},${actor.id},${input.body},${input.visibility||"shared"},${input.clientMessageId||null}) returning *`;await sql`update career_job_applications set updated_at=now() where id=${application.id}`;}else{[row]=await sql`insert into school_application_messages (id,application_id,sender_role,sender_id,body,visibility,client_message_id) values (${messageId},${application.id},${actor.role},${actor.id},${input.body},${input.visibility||"shared"},${input.clientMessageId||null}) returning *`;await sql`update internship_applications set updated_at=now() where id=${application.id}`;}return row;}catch(error){if(String(error?.code)==="23505")throw Object.assign(Error("Duplicate message."),{code:"DUPLICATE"});throw error;} },
    async createUniversityCoopThread(actor,input) {
      if(!["employer","university"].includes(actor?.role)||!COOP_THREAD_TYPES.has(input.threadType))throw Object.assign(Error("Invalid co-op thread."),{code:"VALIDATION"});
      const relationship=listVerifiedRelationships({universityId:UNIVERSITY_ID,companyId:input.companyId})[0];
      if(!relationship||actor.role==="employer"&&!canAccessCompany(actor,relationship.companyId)||actor.role==="university"&&!canAccessUniversity(actor,UNIVERSITY_ID))throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});
      const threadId=input.id||`university-coop-${Date.now()}`;const reference=input.reference||`UCSI-COOP-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      const recipientUniversityIds=input.recipientUniversityIds||[UNIVERSITY_ID];const recipientUniversityNames=input.recipientUniversityNames||[UNIVERSITY_NAME];
      const context={reference,companyId:relationship.companyId,companyName:relationship.companyName,recipientUniversityIds,recipientUniversityNames,universityId:recipientUniversityIds[0],universityName:recipientUniversityNames[0],threadType:input.threadType,category:input.category||input.threadType,subject:input.subject,roleTitle:input.roleTitle||"",requestedStudentCount:Number(input.requestedStudentCount)||0,intakePeriod:input.intakePeriod||"",location:input.location||"",workMode:input.workMode||"",requestedSkills:input.requestedSkills||[],description:input.description||"",originalMessage:input.message||input.description||"",candidateReferral:null,cvSnapshotId:""};
      const metadata={channel:COOP_CHANNEL,coop:context,readAt:{employer:"",university:""}};const senderName=actor.role==="university"?"UCSI Career Services":`${relationship.companyName} Demo Employer`;
      const status=actor.role==="employer"?"Awaiting university reply":"New";
      try{await sql.begin(async(tx)=>{await tx`insert into guidance_threads (id,student_id,university_id,status,consultation_type,title,question,consent_scope,created_by) values (${threadId},${CANDIDATE_ID},${recipientUniversityIds[0]},${status},${input.threadType},${input.subject},${input.description||input.message},${tx.json(metadata)},${actor.id})`;await tx`insert into guidance_messages (id,thread_id,sender_role,sender_name,body,visibility,created_by) values (${`${threadId}-opening`},${threadId},${actor.role},${senderName},${input.message||input.description},'shared',${actor.id})`;});}catch(error){if(String(error?.code)==="23505")throw Object.assign(Error("Duplicate co-op thread."),{code:"DUPLICATE"});throw error;}
      return this.getUniversityCoopThread(actor,threadId);
    },
    async listUniversityCoopThreads(actor) {
      if(!["employer","university"].includes(actor?.role))throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});
      const rows=await sql`select * from guidance_threads order by updated_at desc limit 200`;
      const allowed=rows.filter((row)=>row.consent_scope?.channel===COOP_CHANNEL&&coopAllowed(actor,row.consent_scope.coop||{}));
      return Promise.all(allowed.map((row)=>readCoopThread(actor,row)));
    },
    async getUniversityCoopThread(actor,threadId) {
      const[row]=await sql`select * from guidance_threads where id=${threadId}`;if(!row)throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});
      const current=await readCoopThread(actor,row);const metadata=row.consent_scope||{};metadata.readAt={...(metadata.readAt||{}),[actor.role]:new Date().toISOString()};
      await sql`update guidance_threads set consent_scope=${sql.json(metadata)} where id=${threadId}`;
      return{...current,unread:false};
    },
    async addUniversityCoopMessage(actor,input) {
      const thread=await this.getUniversityCoopThread(actor,input.threadId);const senderName=actor.role==="university"?"UCSI Career Services":`${thread.companyName} Demo Employer`;const status=actor.role==="university"?"University replied":"Employer follow-up";const messageId=input.id||`coop-message-${Date.now()}`;
      const[row]=await sql`insert into guidance_messages (id,thread_id,sender_role,sender_name,body,visibility,created_by) values (${messageId},${thread.id},${actor.role},${senderName},${input.body},'shared',${actor.id}) returning *`;
      await sql`update guidance_threads set status=${status},updated_at=now() where id=${thread.id}`;
      return mapCoopMessage(row);
    },
    async updateUniversityCoopStatus(actor,threadId,status) {
      if(actor?.role!=="university"||!COOP_STATUSES.has(status))throw Object.assign(Error("Invalid co-op status."),{code:"VALIDATION"});
      await this.getUniversityCoopThread(actor,threadId);await sql`update guidance_threads set status=${status},updated_at=now() where id=${threadId}`;return this.getUniversityCoopThread(actor,threadId);
    },
    async referCandidateToUniversityCoop(actor,threadId,input={}) {
      if(actor?.role!=="university")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const[row]=await sql`select * from guidance_threads where id=${threadId}`;if(!row)throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});
      const thread=await readCoopThread(actor,row);if(!(thread.recipientUniversityIds||[thread.universityId]).includes(UNIVERSITY_ID))throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const candidate=await profile(CANDIDATE_ID);const metadata=row.consent_scope||{};const context=metadata.coop||{};const snapshotId=input.shareCv?(context.cvSnapshotId||`coop-cv-${threadId}`):context.cvSnapshotId||"";
      context.candidateReferral=buildCandidateReferral(candidate,snapshotId);if(input.shareCv)context.cvSnapshotId=snapshotId;metadata.coop=context;
      const messageId=`${threadId}-${input.shareCv?"cv-referral":"candidate-referral"}`;const messageBody=input.shareCv?"Aisha Rahman's current fictional Demo CV has been shared with this referral. No formal application was created.":"Aisha Rahman's fictional Demo Candidate card has been shared for review. This is not a job application.";
      await sql.begin(async(tx)=>{if(input.shareCv)await tx`insert into career_cv_snapshots (id,candidate_id,profile_version,snapshot_data) values (${snapshotId},${CANDIDATE_ID},${candidate?.version||1},${tx.json(buildCvSnapshot(candidate))}) on conflict (id) do nothing`;await tx`update guidance_threads set status='Candidate referred',consent_scope=${tx.json(metadata)},updated_at=now() where id=${threadId}`;await tx`insert into guidance_messages (id,thread_id,sender_role,sender_name,body,visibility,created_by) values (${messageId},${threadId},'university','UCSI Career Services',${messageBody},'shared',${actor.id}) on conflict (id) do nothing`;});
      return this.getUniversityCoopThread(actor,threadId);
    },
    async messageUniversityCoopCandidate(actor,threadId,input) {
      if(actor?.role!=="employer")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const thread=await this.getUniversityCoopThread(actor,threadId);if(!thread.candidateReferral)throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});
      const privateId=`coop-private-${thread.id}`;const[existing]=await sql`select id from employer_outreach_threads where id=${privateId}`;if(existing)return this.getOutreach(actor,privateId);
      const storedContext=encodeEnquiryContext({sourceType:"university_referral",opportunityId:thread.id,roleTitle:thread.roleTitle||thread.subject});
      await sql.begin(async(tx)=>{await tx`insert into employer_outreach_threads (id,candidate_id,company_id,job_id,subject,status,created_by) values (${privateId},${CANDIDATE_ID},${thread.companyId},${storedContext},${`Private follow-up: ${thread.subject}`},'Open',${actor.id})`;await tx`insert into employer_outreach_messages (id,thread_id,sender_role,sender_id,body) values (${`${privateId}-opening`},${privateId},'employer',${actor.id},${input.body})`;});
      return this.getOutreach(actor,privateId);
    },
    async askAdvisorAboutPartnerOpportunity(actor,opportunityId,input) { if(actor?.role!=="candidate")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const opportunity=await this.getPartnerOpportunity(actor,opportunityId);const candidate=await profile(actor.studentId);const context={opportunityId,opportunityTitle:opportunity.title,companyId:opportunity.companyId,companyName:opportunity.companyName,verifiedRelationshipId:opportunity.verifiedRelationshipId};const threads=await this.listThreads(actor);const existing=threads.find((thread)=>thread.universityId===opportunity.universityId&&thread.status!=="Closed");if(existing){await this.addMessage(actor,{threadId:existing.id,body:input.body,visibility:"shared"});const metadata={consent:{...existing.consent,sharedNotes:true},programme:existing.programme,year:existing.year,urgency:existing.urgency,additionalNotes:existing.additionalNotes,opportunityContext:context,assignedAdvisor:existing.assignedAdvisor,followUpDate:existing.followUpDate};await sql`update guidance_threads set consent_scope=${sql.json(metadata)},updated_at=now() where id=${existing.id}`;return this.getThread(actor,existing.id);}return this.createGuidanceThread(actor,{id:`thread-partner-${Date.now()}`,studentId:actor.studentId,type:"Internship and partner opportunity",title:`Question about ${opportunity.title}`,question:input.body,programme:candidate?.programme||"",year:candidate?.academicStage||"",consent:{sharedNotes:true},opportunityContext:context}); },
    async close() { await sql.end({timeout:1}); },
  };
}

module.exports = { createPostgresCareerOSRepository };
