const { GUIDANCE, APPOINTMENT, OPPORTUNITY, APPLICATION, assertTransition, assertRole, clone, id } = require("./careeros-data-repository");
const { blankCandidateProfile, buildCvSnapshot, defaultCandidateProfile, publicProfile: toPublicProfile, normalizeCandidateProfile, sanitizeBasicProfile, sanitizeCredential, sanitizeExperience } = require("./candidate-profile-schema");
const { getVerifiedRelationship, listVerifiedRelationships, normalizeUniversityId } = require("./verified-university-partners");
const { canAccessCandidate, canAccessCompany, canAccessUniversity, isAggregateDemo, isDemoCandidateId, normalizeAccessActor } = require("./access-scope");
const {
  CANDIDATE_ID, DEMO_SCENARIO_ID, DISPLAY_NAME, GUIDANCE_FIXTURES,
  UNIVERSITY_ID, UNIVERSITY_NAME, buildConnectedFixtures,
  isKnownDemoFixtureId, isLegacyDemoCandidateId,
} = require("./single-ucsi-demo-scenario");
const {
  COOP_CHANNEL, COOP_STATUSES, COOP_THREAD_TYPES,
  buildCandidateReferral, buildUniversityCoopFixtures,
} = require("./university-coop-fixtures");
function createInMemoryRepository(seed = {}) {
  const state = { threads:[], messages:[], appointments:[], opportunities:[], interests:[], applications:[], applicationMessages:[], outreachThreads:[], outreachMessages:[], cvSnapshots:[], recommendations:[], events:[], publicProfiles:[{candidateId:CANDIDATE_ID,universityId:UNIVERSITY_ID,university:UNIVERSITY_NAME,name:DISPLAY_NAME,programme:"Bachelor of Computer Science (Hons)",studyStage:"Year 2",careerField:"",skills:[],preferredIndustries:[],publicEmployerProfile:false}], students:[{id:CANDIDATE_ID,universityId:UNIVERSITY_ID,name:DISPLAY_NAME,consent:{courses:true,skills:true,experience:true,cv:true,preferences:true,sharedNotes:true,applicationEvidence:true}}], companies:[{id:"ucsi-accenture",universityId:"ucsi",employerId:"employer-accenture",relationshipType:"internship-placement-network"}], ...clone(seed) };
  state.candidateProfiles = clone(seed.candidateProfiles || state.publicProfiles.map((profile) => defaultCandidateProfile(profile)));
  const actor = (value) => {
    if (typeof value === "string") return {id:value, role:value.startsWith("university")?"university":value.startsWith("employer")?"employer":"candidate", universityId:"ucsi", companyId:"ucsi-accenture"};
    if (value?.role === "employer" && !value.companyId && value.id?.startsWith("employer-") && value.id !== "employer-aggregate") return normalizeAccessActor({...value,companyId:value.id.slice("employer-".length)});
    return normalizeAccessActor(value);
  };
  const student = (studentId) => state.students.find((item)=>item.id===studentId);
  const allowedStudent = (a, studentId) => canAccessCandidate(a, studentId, candidateUniversity(studentId));
  const thread = (threadId) => state.threads.find((item)=>item.id===threadId);
  const event = (entityType, entityId, status, createdBy) => state.events.push({id:id("event",state.events.length+1),entityType,entityId,status,createdBy,createdAt:"2026-07-18T00:00:00.000Z"});
  const profileFor = (candidateId) => state.candidateProfiles.find((item) => item.candidateId === candidateId);
  const candidateUniversity = (candidateId) => normalizeUniversityId(profileFor(candidateId)?.universityId || profileFor(candidateId)?.university || student(candidateId)?.universityId);
  const companyOwned = (a, companyId) => canAccessCompany(a, companyId);
  const partnerOpportunity = (opportunityId) => state.opportunities.find((item) => item.id === opportunityId && item.sourceChannel === "university-partner");
  const now = () => new Date().toISOString();
  const ownProfile = (a) => { a=actor(a);assertRole(a,["candidate"]);const profile=profileFor(a.studentId);if(!profile)throw Object.assign(Error("Profile not found."),{code:"NOT_FOUND"});return profile; };
  const mutateProfile = (a, change) => { const profile=ownProfile(a);if(profile.savedByUser!==true)Object.assign(profile,blankCandidateProfile(profile));change(profile);Object.assign(profile,normalizeCandidateProfile(profile));profile.savedByUser=true;profile.version=(profile.version||0)+1;profile.updatedAt=new Date().toISOString();return clone(profile); };
  const outreachAllowed = (a,row) => a.role==="candidate" ? row.candidateId===a.studentId : canAccessCompany(a,row.companyId);
  const coopAllowed = (a,row) => {
    if(a.role==="employer")return companyOwned(a,row.companyId);
    if(a.role!=="university")return false;
    const recipients=row.recipientUniversityIds?.length?row.recipientUniversityIds:[row.universityId];
    const selected=a.displayUniversityId||a.universityId||"";
    return (!selected||recipients.includes(selected))&&recipients.some((universityId)=>canAccessUniversity(a,universityId));
  };
  const coopThread = (threadId) => state.threads.find((item)=>item.id===threadId&&item.channel===COOP_CHANNEL);
  const coopView = (a,row) => {
    const messages=state.messages.filter((message)=>message.threadId===row.id);
    const latestMessage=messages.at(-1)||null;
    const readAt=row.readAt?.[a.role]||"";
    return {...row,messages,latestMessage,unread:Boolean(latestMessage&&latestMessage.senderRole!==a.role&&latestMessage.createdAt>readAt)};
  };
  return {
    reset(){ Object.keys(state).forEach((key)=>{ if(Array.isArray(state[key]) && !["students","companies","candidateProfiles","publicProfiles"].includes(key)) state[key]=[]; }); }, snapshot(){return clone(state);},
    ensureGuidanceDemoFixtures(){
      const canonicalProfile=profileFor(CANDIDATE_ID);
      if(!canonicalProfile?.demoScenarioId)return;
      if(!state.threads.some((item)=>item.id===GUIDANCE_FIXTURES[0].id)||!state.threads.some((item)=>item.id==="ucsi-demo-coop-accenture-referral")||!state.outreachThreads.some((item)=>item.id==="ucsi-demo-cv-expression")||!state.applications.some((item)=>item.id==="ucsi-demo-public-job-application"))return this.initializeSingleUcsiDemoScenario({id:CANDIDATE_ID,role:"candidate",studentId:CANDIDATE_ID},buildConnectedFixtures(canonicalProfile));
      return;
      if(state.threads.some((item)=>String(item.id).startsWith("demo-ticket-")))return;
      const candidateId="faris-hakim";
      let profile=profileFor(candidateId);
      if (profile && !profile.savedByUser && !profile.university) {
        profile.university = "UCSI University";
        profile.universityId = "ucsi";
      }
      const existingStudent=student(candidateId);
      if (existingStudent && !existingStudent.universityId) {
        existingStudent.universityId = "ucsi";
      }
      const universityId=candidateUniversity(candidateId) || "ucsi";
      const universityName=profile?.university || "UCSI University";

      const fixtures=[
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

      fixtures.forEach((f)=>{
        const {id:idValue, origin, type, messageType, department, title, question, staff, status, ref, createdAt, reply, appointmentTime, context:ctx}=f;
        state.threads.push({
          id:idValue,
          studentId:candidateId,
          candidateName:profile?.fullName||profile?.name||"Faris Hakim",
          universityId,
          universityName,
          status,
          type,
          title,
          question,
          programme:profile?.programme||"Computer Science",
          year:profile?.academicStage||"Year 2",
          urgency:"Normal",
          additionalNotes:"",
          consent:{courses:true,skills:true,experience:true,preferences:true},
          opportunityContext:{
            supportTicket:{
              origin,
              category:type,
              department,
              assignedStaffId:staff.toLowerCase().replace(/[^a-z0-9]+/g,"-"),
              assignedStaffName:staff,
              messageType:messageType||type,
              reference:ref
            },
            ...(ctx||{})
          },
          assignedAdvisor:staff,
          followUpDate:appointmentTime?"2026-07-25T10:00:00.000Z":"",
          createdBy:origin==="candidate_initiated"?candidateId:"apu-career-advisor",
          createdAt,
          updatedAt:createdAt
        });

        state.messages.push({
          id:`${idValue}-question`,
          threadId:idValue,
          senderRole:origin==="candidate_initiated"?"candidate":"university",
          senderName:origin==="candidate_initiated"?(profile?.fullName||"Faris Hakim"):staff,
          body:question,
          visibility:"shared",
          createdBy:origin==="candidate_initiated"?candidateId:"apu-career-advisor",
          createdAt
        });

        if(reply){
          const replyTime=new Date(Date.parse(createdAt)+3600000).toISOString();
          state.messages.push({
            id:`${idValue}-reply`,
            threadId:idValue,
            senderRole:"university",
            senderName:staff,
            body:reply,
            visibility:"shared",
            createdBy:"apu-career-advisor",
            createdAt:replyTime
          });
        }

        if(appointmentTime){
          state.appointments.push({
            id:`app-${idValue}`,
            threadId:idValue,
            studentId:candidateId,
            status:"Proposed",
            time:appointmentTime,
            createdBy:"apu-career-advisor"
          });
        }
      });
    },
    initializeSingleUcsiDemoScenario(a,connected){
      a=actor(a);assertRole(a,["candidate"]);if(a.studentId!==CANDIDATE_ID)throw Error("Not permitted.");
      const profile=profileFor(CANDIDATE_ID);if(!profile?.fictionalDemo||profile.demoScenarioId!==DEMO_SCENARIO_ID)throw Error("Canonical Demo profile is unavailable.");
      const canonicalThreadIds=new Set(GUIDANCE_FIXTURES.map((item)=>item.id));
      const fixtureCandidate=(value)=>value===CANDIDATE_ID||isLegacyDemoCandidateId(value);
      const removedThreadIds=new Set(state.threads.filter((item)=>isLegacyDemoCandidateId(item.studentId)||canonicalThreadIds.has(item.id)||isKnownDemoFixtureId(item.id)).map((item)=>item.id));
      const removedApplicationIds=new Set(state.applications.filter((item)=>isLegacyDemoCandidateId(item.studentId||item.candidateId)||item.id===connected.application.id||isKnownDemoFixtureId(item.id)).map((item)=>item.id));
      const removedSnapshotIds=new Set(state.applications.filter((item)=>removedApplicationIds.has(item.id)).map((item)=>item.cvSnapshotId).filter(Boolean));
      const existingCanonicalSnapshot=state.cvSnapshots.find((item)=>item.id===connected.application.snapshotId&&item.candidateId===CANDIDATE_ID);
      const fixtureOutreachIds=new Set(connected.employerThreads.map((item)=>item.id));
      const removedOutreachIds=new Set(state.outreachThreads.filter((item)=>isLegacyDemoCandidateId(item.candidateId)||fixtureOutreachIds.has(item.id)||isKnownDemoFixtureId(item.id)).map((item)=>item.id));
      state.candidateProfiles=state.candidateProfiles.filter((item)=>!isLegacyDemoCandidateId(item.candidateId));
      state.students=state.students.filter((item)=>!isLegacyDemoCandidateId(item.id)&&item.id!==CANDIDATE_ID);
      state.students.push({id:CANDIDATE_ID,universityId:UNIVERSITY_ID,name:DISPLAY_NAME,consent:{courses:true,skills:true,experience:true,cv:true,preferences:true,sharedNotes:true,applicationEvidence:true}});
      state.threads=state.threads.filter((item)=>!removedThreadIds.has(item.id));
      state.messages=state.messages.filter((item)=>!removedThreadIds.has(item.threadId));
      state.appointments=state.appointments.filter((item)=>!removedThreadIds.has(item.threadId)&&!isKnownDemoFixtureId(item.id));
      state.applications=state.applications.filter((item)=>!removedApplicationIds.has(item.id));
      state.applicationMessages=state.applicationMessages.filter((item)=>!removedApplicationIds.has(item.applicationId));
      state.cvSnapshots=state.cvSnapshots.filter((item)=>(!removedSnapshotIds.has(item.id)||item===existingCanonicalSnapshot)&&!isLegacyDemoCandidateId(item.candidateId));
      state.outreachThreads=state.outreachThreads.filter((item)=>!removedOutreachIds.has(item.id));
      state.outreachMessages=state.outreachMessages.filter((item)=>!removedOutreachIds.has(item.threadId));
      state.recommendations=state.recommendations.filter((item)=>!fixtureCandidate(item.studentId)||!isKnownDemoFixtureId(item.id));
      state.interests=state.interests.filter((item)=>!isLegacyDemoCandidateId(item.studentId));
      connected.threads.forEach((fixture)=>{
        const context={supportTicket:{origin:fixture.origin==="candidate"?"candidate_initiated":"university_initiated",category:fixture.type,department:fixture.staff,assignedStaffId:fixture.staff.toLowerCase().replace(/[^a-z0-9]+/g,"-"),assignedStaffName:fixture.staff,messageType:fixture.type,reference:fixture.id},...(fixture.context||{}),demoScenarioId:DEMO_SCENARIO_ID};
        state.threads.push({id:fixture.id,studentId:CANDIDATE_ID,candidateName:DISPLAY_NAME,universityId:UNIVERSITY_ID,universityName:UNIVERSITY_NAME,status:fixture.status,type:fixture.type,title:fixture.title,question:fixture.question,programme:profile.programme,year:profile.academicStage,urgency:"Normal",additionalNotes:"",consent:{courses:true,skills:true,experience:true,preferences:true},opportunityContext:context,assignedAdvisor:fixture.staff,followUpDate:fixture.appointmentTime||"",createdBy:fixture.origin==="candidate"?CANDIDATE_ID:"ucsi-career-advisor",createdAt:fixture.createdAt,updatedAt:fixture.createdAt,demoScenarioId:DEMO_SCENARIO_ID});
        state.messages.push({id:`${fixture.id}-opening`,threadId:fixture.id,senderRole:fixture.origin,senderName:fixture.origin==="candidate"?DISPLAY_NAME:fixture.staff,body:fixture.question,visibility:"shared",createdBy:fixture.origin==="candidate"?CANDIDATE_ID:"ucsi-career-advisor",createdAt:fixture.createdAt,demoScenarioId:DEMO_SCENARIO_ID});
        if(fixture.reply)state.messages.push({id:`${fixture.id}-reply`,threadId:fixture.id,senderRole:"university",senderName:fixture.staff,body:fixture.reply,visibility:"shared",createdBy:"ucsi-career-advisor",createdAt:new Date(Date.parse(fixture.createdAt)+3600000).toISOString(),demoScenarioId:DEMO_SCENARIO_ID});
        if(fixture.appointmentTime)state.appointments.push({id:`${fixture.id}-appointment`,threadId:fixture.id,studentId:CANDIDATE_ID,status:"Proposed",time:fixture.appointmentTime,createdBy:"ucsi-career-advisor",demoScenarioId:DEMO_SCENARIO_ID});
      });
      buildUniversityCoopFixtures(profile).forEach((fixture)=>{
        state.threads.push({...fixture,studentId:CANDIDATE_ID,candidateName:DISPLAY_NAME,createdBy:fixture.messages[0].senderRole==="employer"?`employer-${fixture.companyId}`:"ucsi-career-advisor",demoScenarioId:DEMO_SCENARIO_ID});
        fixture.messages.forEach((message)=>state.messages.push({...message,threadId:fixture.id,visibility:"shared",createdBy:message.senderRole==="employer"?`employer-${fixture.companyId}`:"ucsi-career-advisor",demoScenarioId:DEMO_SCENARIO_ID}));
        if(fixture.cvSnapshotId&&!state.cvSnapshots.some((snapshot)=>snapshot.id===fixture.cvSnapshotId)){
          state.cvSnapshots.push({id:fixture.cvSnapshotId,candidateId:CANDIDATE_ID,version:profile.version||1,data:buildCvSnapshot(profile),createdAt:fixture.updatedAt,demoScenarioId:DEMO_SCENARIO_ID});
        }
      });
      connected.employerThreads.forEach((fixture)=>{
        const lastMessage=fixture.messages.at(-1);
        state.outreachThreads.push({...fixture,cvSnapshotId:fixture.snapshotId||"",universityId:UNIVERSITY_ID,universityName:UNIVERSITY_NAME,status:"Open",savedJob:false,createdBy:CANDIDATE_ID,updatedAt:lastMessage?.createdAt||fixture.createdAt,demoScenarioId:DEMO_SCENARIO_ID});
        fixture.messages.forEach((message)=>state.outreachMessages.push({...message,threadId:fixture.id,senderId:message.senderRole==="candidate"?CANDIDATE_ID:`employer-${fixture.companyId}`,demoScenarioId:DEMO_SCENARIO_ID}));
      });
      const snapshot=existingCanonicalSnapshot||{id:connected.application.snapshotId,candidateId:CANDIDATE_ID,version:profile.version,data:buildCvSnapshot(profile),createdAt:"2026-07-22T13:00:00.000Z",demoScenarioId:DEMO_SCENARIO_ID};
      if(!existingCanonicalSnapshot)state.cvSnapshots.push(snapshot);
      const expression=connected.employerThreads.find((item)=>item.sourceType==="cv_expression_of_interest");
      if(expression&&!state.cvSnapshots.some((item)=>item.id===expression.snapshotId))state.cvSnapshots.push({id:expression.snapshotId,candidateId:CANDIDATE_ID,version:profile.version,data:buildCvSnapshot(profile),createdAt:expression.createdAt,demoScenarioId:DEMO_SCENARIO_ID});
      state.applications.push({...connected.application,recordType:"Application",studentId:CANDIDATE_ID,candidateName:DISPLAY_NAME,universityId:UNIVERSITY_ID,universityName:UNIVERSITY_NAME,cvSnapshotId:snapshot.id,updatedAt:connected.application.messages.at(-1)?.createdAt||connected.application.createdAt});
      connected.application.messages.forEach((message)=>state.applicationMessages.push({...message,applicationId:connected.application.id,senderId:message.senderRole==="candidate"?CANDIDATE_ID:`employer-${connected.application.companyId}`,visibility:"shared",demoScenarioId:DEMO_SCENARIO_ID}));
      return clone({candidateId:CANDIDATE_ID,guidanceCount:connected.threads.length,employerThreadCount:4,enquiryId:connected.enquiry.id,applicationId:connected.application.id,cvSnapshotId:snapshot.id,partnerRelationshipCount:6});
    },
    createGuidanceThread(a,input){a=actor(a);assertRole(a,["candidate","university"]);if(a.role==="candidate"&&a.studentId!==input.studentId)throw Error("Not permitted.");const profile=profileFor(input.studentId);if(!profile&&!student(input.studentId))throw Error("Unknown student.");const universityId=candidateUniversity(input.studentId);const universityName=profile?.university||"University not selected";const existingStudent=student(input.studentId);if(existingStudent)Object.assign(existingStudent,{universityId,name:profile?.fullName||existingStudent.name});else state.students.push({id:input.studentId,universityId,name:profile?.fullName||input.studentId,consent:clone(input.consent||{})});const timestamp=now();const row={id:input.id||id("thread",state.threads.length+1),studentId:input.studentId,candidateName:profile?.fullName||existingStudent?.name||input.studentId,universityId,universityName,status:"Submitted",type:input.type,title:input.title,question:input.question,programme:input.programme||profile?.programme||"",year:input.year||profile?.academicStage||"",urgency:input.urgency||"Normal",additionalNotes:input.additionalNotes||"",consent:clone(input.consent||{}),opportunityContext:clone(input.opportunityContext||{}),assignedAdvisor:"",followUpDate:"",createdBy:a.id,createdAt:timestamp,updatedAt:timestamp};if(state.threads.some((x)=>x.id===row.id))throw Object.assign(Error("Duplicate guidance request."),{code:"DUPLICATE"});state.threads.push(row);event("guidance",row.id,row.status,a.id);return clone(row);},
    listThreads(a){a=actor(a);assertRole(a,["candidate","university"]);return clone(state.threads.filter((x)=>x.channel!==COOP_CHANNEL&&allowedStudent(a,x.studentId)&&(!isAggregateDemo(a)||x.studentId===CANDIDATE_ID)));}, getThread(a,threadId){a=actor(a);const row=thread(threadId);if(!row||row.channel===COOP_CHANNEL||!allowedStudent(a,row.studentId)||a.role==="employer"||isAggregateDemo(a)&&row.studentId!==CANDIDATE_ID) throw Error("Not permitted.");return clone({...row,messages:state.messages.filter((m)=>m.threadId===row.id&&(a.role!=="candidate"||m.visibility!=="internal"))});},
    updateGuidanceAssignment(a,threadId,input){a=actor(a);assertRole(a,["university"]);const row=thread(threadId);if(!row||!allowedStudent(a,row.studentId))throw Error("Not permitted.");row.opportunityContext=row.opportunityContext||{};row.opportunityContext.supportTicket={...(row.opportunityContext.supportTicket||{}),department:input.department,assignedStaffId:input.assignedStaffId,assignedStaffName:input.assignedStaffName};row.assignedAdvisor=input.assignedStaffName;row.updatedAt=now();if(row.status==="Submitted")row.status="Under review";return clone(row);},
    addMessage(a,input){a=actor(a);const row=thread(input.threadId);if(!row||row.channel===COOP_CHANNEL||!allowedStudent(a,row.studentId)||a.role==="employer")throw Error("Not permitted.");if(a.role==="candidate"&&input.visibility==="internal")throw Error("Not permitted.");const timestamp=now();const message={id:input.id||id("message",state.messages.length+1),threadId:row.id,senderRole:a.role,senderName:a.role==="candidate"?row.candidateName:`${row.universityName||"University"} demo advisor`,body:input.body,visibility:input.visibility||"shared",opportunityId:input.opportunityId||"",companyId:input.companyId||"",verifiedRelationshipId:input.verifiedRelationshipId||"",createdBy:a.id,createdAt:timestamp};state.messages.push(message);row.updatedAt=timestamp;return clone(message);},
    updateThreadStatus(a,threadId,status){a=actor(a);assertRole(a,["candidate","university"]);const row=thread(threadId);if(!row||row.channel===COOP_CHANNEL||!allowedStudent(a,row.studentId))throw Error("Not permitted.");assertTransition(GUIDANCE,row.status,status);row.status=status;row.updatedAt=now();event("guidance",row.id,status,a.id);return clone(row);}, assignAdvisor(a,threadId,advisorId,followUpDate){a=actor(a);assertRole(a,["university"]);const row=thread(threadId);if(!row||row.channel===COOP_CHANNEL||!allowedStudent(a,row.studentId))throw Error("Not permitted.");row.assignedAdvisor=advisorId;row.followUpDate=followUpDate||"";row.updatedAt=now();return clone(row);},
    createAppointment(a,input){a=actor(a);const row=thread(input.threadId);if(!row||!allowedStudent(a,row.studentId)||a.role!=="university")throw Error("Not permitted.");const appointment={id:input.id||id("appointment",state.appointments.length+1),threadId:row.id,studentId:row.studentId,status:"Proposed",time:input.time,createdBy:a.id};state.appointments.push(appointment);event("appointment",appointment.id,"Proposed",a.id);return clone(appointment);}, updateAppointment(a,appointmentId,status,time){a=actor(a);const row=state.appointments.find((x)=>x.id===appointmentId);if(!row||!allowedStudent(a,row.studentId))throw Error("Not permitted.");assertTransition(APPOINTMENT,row.status,status);row.status=status;if(time)row.time=time;event("appointment",row.id,status,a.id);return clone(row);}, listAppointments(a){a=actor(a);return clone(state.appointments.filter((x)=>allowedStudent(a,x.studentId)&&(!isAggregateDemo(a)||x.studentId===CANDIDATE_ID)));},
    createOpportunity(a,input){a=actor(a);const relationship=getVerifiedRelationship(input.partnerCompanyId);const companyId=relationship?.companyId||"";const scoped={...a,companyId:a.companyId||((a.id===`employer-${companyId}`)?companyId:"")};return this.createPartnerOpportunity(scoped,{verifiedRelationshipId:input.partnerCompanyId,title:input.title,description:"Fictional opportunity",careerField:"General",location:"Malaysia",workMode:"Hybrid",internshipDuration:"12 weeks",startPeriod:"To be agreed",requiredSkills:[],preferredCourses:[],applicationDeadline:"2026-12-31",status:"Draft"});},
    updateOpportunity(a,opportunityId,status){a=actor(a);const row=state.opportunities.find((item)=>item.id===opportunityId);const scoped={...a,companyId:a.companyId||((a.id===`employer-${row?.companyId}`)?row?.companyId:"")};return this.updatePartnerOpportunity(scoped,opportunityId,{status});},
    listOpportunities(a){a=actor(a);if(a.role==="employer"&&!a.companyId){const own=state.opportunities.filter((row)=>row.createdBy===a.id);return clone(own);}return this.listPartnerOpportunities(a);},
    recommendOpportunity(a,opportunityId,studentId){return this.createPartnerRecommendation(a,opportunityId,{candidateId:studentId,reason:"Advisor recommendation",preparationNote:"Review the opportunity requirements.",inviteToApply:true});},
    createApplication(a,opportunityId,mode){if(mode==="apply")return this.applyPartnerOpportunity(a,opportunityId,{});return this.expressPartnerInterest(a,opportunityId);},
    createPartnerOpportunity(a,input){a=actor(a);assertRole(a,["employer"]);const relationship=getVerifiedRelationship(input.verifiedRelationshipId);if(!relationship||!companyOwned(a,relationship.companyId))throw Object.assign(Error("Verified relationship is not available for this company."),{code:"FORBIDDEN"});if(input.status&&input.status!=="Draft")throw Object.assign(Error("New opportunities must start as Draft."),{code:"VALIDATION"});const timestamp=now();const row={id:input.id||id("partner-opportunity",state.opportunities.length+1),sourceChannel:"university-partner",verifiedRelationshipId:relationship.id,companyId:relationship.companyId,companyName:relationship.companyName,universityId:relationship.universityId,title:input.title,description:input.description,careerField:input.careerField,location:input.location,workMode:input.workMode,internshipDuration:input.internshipDuration,startPeriod:input.startPeriod,requiredSkills:clone(input.requiredSkills||[]),preferredCourses:clone(input.preferredCourses||[]),applicationDeadline:input.applicationDeadline,capacity:input.capacity||null,status:"Draft",isDemo:true,createdBy:a.id,createdAt:timestamp,updatedAt:timestamp};if(state.opportunities.some((item)=>item.id===row.id))throw Object.assign(Error("Duplicate opportunity."),{code:"DUPLICATE"});state.opportunities.push(row);event("opportunity",row.id,row.status,a.id);return clone({...row,relationship});},
    updatePartnerOpportunity(a,opportunityId,input){a=actor(a);const row=partnerOpportunity(opportunityId);if(!row||!companyOwned(a,row.companyId))throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});if(input.status&&input.status!==row.status){assertTransition(OPPORTUNITY,row.status,input.status);row.status=input.status;}for(const key of ["title","description","careerField","location","workMode","internshipDuration","startPeriod","applicationDeadline","capacity"])if(Object.hasOwn(input,key)&&input[key]!==undefined)row[key]=clone(input[key]);for(const key of ["requiredSkills","preferredCourses"])if(Object.hasOwn(input,key))row[key]=clone(input[key]||[]);row.updatedAt=now();event("opportunity",row.id,row.status,a.id);return clone({...row,relationship:getVerifiedRelationship(row.verifiedRelationshipId)});},
    getPartnerOpportunity(a,opportunityId){a=actor(a);const row=partnerOpportunity(opportunityId);if(!row)throw Object.assign(Error("Opportunity unavailable."),{code:"NOT_FOUND"});const candidateAllowed=a.role==="candidate"&&candidateUniversity(a.studentId)===row.universityId&&row.status==="Open";const universityAllowed=canAccessUniversity(a,row.universityId);const employerAllowed=companyOwned(a,row.companyId);if(!candidateAllowed&&!universityAllowed&&!employerAllowed)throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});return clone({...row,relationship:getVerifiedRelationship(row.verifiedRelationshipId),interestCount:state.interests.filter((item)=>item.opportunityId===row.id).length,applicationCount:state.applications.filter((item)=>item.opportunityId===row.id&&item.sourceChannel==="university-partner").length});},
    listPartnerOpportunities(a){a=actor(a);let rows=[];if(a.role==="candidate"){const universityId=candidateUniversity(a.studentId);rows=state.opportunities.filter((row)=>row.sourceChannel==="university-partner"&&row.universityId===universityId&&row.status==="Open");}if(a.role==="university")rows=state.opportunities.filter((row)=>row.sourceChannel==="university-partner"&&canAccessUniversity(a,row.universityId));if(a.role==="employer")rows=state.opportunities.filter((row)=>row.sourceChannel==="university-partner"&&companyOwned(a,row.companyId));return clone(rows.map((row)=>({...row,relationship:getVerifiedRelationship(row.verifiedRelationshipId),interestCount:state.interests.filter((item)=>item.opportunityId===row.id).length,applicationCount:state.applications.filter((item)=>item.opportunityId===row.id&&item.sourceChannel==="university-partner").length,recommendations:state.recommendations.filter((item)=>item.opportunityId===row.id&&(a.role!=="candidate"||item.studentId===a.studentId))})));},
    createPartnerRecommendation(a,opportunityId,input){a=actor(a);assertRole(a,["university"]);const opportunity=partnerOpportunity(opportunityId);const universityId=candidateUniversity(input.candidateId);if(!opportunity||opportunity.status!=="Open"||!canAccessUniversity(a,opportunity.universityId)||opportunity.universityId!==universityId)throw Object.assign(Error("Candidate or opportunity is not eligible."),{code:"FORBIDDEN"});if(state.applications.some((item)=>item.opportunityId===opportunityId&&item.studentId===input.candidateId&&item.status==="Withdrawn"))throw Object.assign(Error("Candidate withdrew from this opportunity."),{code:"VALIDATION"});if(state.recommendations.some((item)=>item.opportunityId===opportunityId&&item.studentId===input.candidateId&&item.status!=="Withdrawn"))throw Object.assign(Error("Duplicate recommendation."),{code:"DUPLICATE"});const row={id:id("partner-recommendation",state.recommendations.length+1),opportunityId,studentId:input.candidateId,universityId,companyId:opportunity.companyId,verifiedRelationshipId:opportunity.verifiedRelationshipId,status:"Recommended",reason:input.reason,preparationNote:input.preparationNote||"",inviteToApply:input.inviteToApply===true,followUpDate:input.followUpDate||"",createdBy:a.id,createdAt:now()};state.recommendations.push(row);event("recommendation",row.id,row.status,a.id);return clone(row);},
    listPartnerRecommendations(a){a=actor(a);return clone(state.recommendations.filter((row)=>a.role==="candidate"?row.studentId===a.studentId:a.role==="university"?canAccessUniversity(a,row.universityId)&&(!isAggregateDemo(a)||row.studentId===CANDIDATE_ID):false));},
    expressPartnerInterest(a,opportunityId){a=actor(a);assertRole(a,["candidate"]);const opportunity=partnerOpportunity(opportunityId);if(!opportunity||opportunity.status!=="Open"||candidateUniversity(a.studentId)!==opportunity.universityId)throw Object.assign(Error("Opportunity is not available for this Candidate."),{code:"FORBIDDEN"});if(state.interests.some((item)=>item.opportunityId===opportunityId&&item.studentId===a.studentId))throw Object.assign(Error("Duplicate interest."),{code:"DUPLICATE"});const row={id:id("partner-interest",state.interests.length+1),opportunityId,studentId:a.studentId,universityId:opportunity.universityId,companyId:opportunity.companyId,verifiedRelationshipId:opportunity.verifiedRelationshipId,status:"Interested",createdAt:now()};state.interests.push(row);event("interest",row.id,row.status,a.id);return clone(row);},
    listPartnerInterests(a){a=actor(a);return clone(state.interests.filter((row)=>a.role==="candidate"?row.studentId===a.studentId:a.role==="university"?canAccessUniversity(a,row.universityId)&&(!isAggregateDemo(a)||row.studentId===CANDIDATE_ID):companyOwned(a,row.companyId)&&(!isAggregateDemo(a)||row.studentId===CANDIDATE_ID)));},
    applyPartnerOpportunity(a,opportunityId,input={}){a=actor(a);assertRole(a,["candidate"]);const opportunity=partnerOpportunity(opportunityId);const profile=profileFor(a.studentId)||defaultCandidateProfile({candidateId:a.studentId,universityId:candidateUniversity(a.studentId),university:"University not selected"});if(!opportunity||opportunity.status!=="Open"||candidateUniversity(a.studentId)!==opportunity.universityId)throw Object.assign(Error("Opportunity is not available for this Candidate."),{code:"FORBIDDEN"});if(state.applications.some((item)=>item.opportunityId===opportunityId&&item.studentId===a.studentId))throw Object.assign(Error("Duplicate application."),{code:"DUPLICATE"});const recommendation=input.recommendationId?state.recommendations.find((item)=>item.id===input.recommendationId&&item.opportunityId===opportunityId&&item.studentId===a.studentId):null;if(input.recommendationId&&!recommendation)throw Object.assign(Error("Recommendation is not valid."),{code:"VALIDATION"});const snapshot={id:id("cv",state.cvSnapshots.length+1),candidateId:a.studentId,version:state.cvSnapshots.length+1,data:buildCvSnapshot(profile),createdAt:now()};state.cvSnapshots.push(snapshot);const timestamp=now();const row={id:id("application",state.applications.length+1),recordType:"Application",sourceType:"application",sourceChannel:"university-partner",opportunityId,jobId:opportunityId,studentId:a.studentId,candidateId:a.studentId,candidateName:profile.fullName||a.studentId,universityId:opportunity.universityId,universityName:profile.university||"University not selected",companyId:opportunity.companyId,companyName:opportunity.companyName||"",verifiedRelationshipId:opportunity.verifiedRelationshipId,recommendationId:recommendation?.id||"",roleTitle:opportunity.title,status:"Submitted",coverNote:input.coverNote||"",cvSnapshotId:snapshot.id,createdAt:timestamp,updatedAt:timestamp};state.applications.push(row);if(recommendation)recommendation.status="Applied";event("application",row.id,row.status,a.id);return clone({...row,cvSnapshot:snapshot});},
    askAdvisorAboutPartnerOpportunity(a,opportunityId,input){a=actor(a);assertRole(a,["candidate"]);const opportunity=partnerOpportunity(opportunityId);if(!opportunity||opportunity.status!=="Open"||candidateUniversity(a.studentId)!==opportunity.universityId)throw Object.assign(Error("Opportunity is not available for this Candidate."),{code:"FORBIDDEN"});const context={opportunityId:opportunity.id,opportunityTitle:opportunity.title,companyId:opportunity.companyId,companyName:opportunity.companyName,verifiedRelationshipId:opportunity.verifiedRelationshipId};let row=state.threads.find((item)=>item.studentId===a.studentId&&item.universityId===opportunity.universityId&&item.status!=="Closed");if(!row)row=this.createGuidanceThread(a,{studentId:a.studentId,type:"Internship and partner opportunity",title:`Question about ${opportunity.title}`,question:input.body,programme:profileFor(a.studentId)?.programme||"",year:profileFor(a.studentId)?.academicStage||"",consent:{sharedNotes:true},opportunityContext:context});else this.addMessage(a,{threadId:row.id,body:input.body,visibility:"shared",...context});Object.assign(row,{opportunityContext:context});return this.getThread(a,row.id);},
    createUniversityCoopThread(a,input){
      a=actor(a);assertRole(a,["employer","university"]);
      if(!COOP_THREAD_TYPES.has(input.threadType))throw Object.assign(Error("Invalid co-op thread type."),{code:"VALIDATION"});
      const relationship=listVerifiedRelationships({universityId:UNIVERSITY_ID,companyId:input.companyId})[0] || {companyId:input.companyId||"oppstar", companyName:input.companyName||"Oppstar"};
      if(!relationship||(a.role==="employer"&&!companyOwned(a,relationship.companyId))||(a.role==="university"&&!canAccessUniversity(a,UNIVERSITY_ID)))throw Error("Not permitted.");
      const timestamp=now();const threadId=input.id||`university-coop-${Date.now()}`;const reference=input.reference||`UCSI-COOP-${new Date().getFullYear()}-${String(state.threads.filter((item)=>item.channel===COOP_CHANNEL).length+1).padStart(4,"0")}`;
      const recipientUniversityIds=clone(input.recipientUniversityIds||[UNIVERSITY_ID]);const recipientUniversityNames=clone(input.recipientUniversityNames||[UNIVERSITY_NAME]);
      const initialStatus=(input.shareCandidateCard||input.shareCv)?"Candidate referred":(a.role==="employer"?"Awaiting university reply":"New");
      const row={id:threadId,reference,channel:COOP_CHANNEL,studentId:CANDIDATE_ID,candidateName:DISPLAY_NAME,companyId:relationship.companyId,companyName:input.companyName||relationship.companyName,recipientUniversityIds,recipientUniversityNames,universityId:recipientUniversityIds[0],universityName:recipientUniversityNames[0],threadType:input.threadType,category:input.category||input.threadType,subject:input.subject,roleTitle:input.roleTitle||"",requestedStudentCount:Number(input.requestedStudentCount)||0,intakePeriod:input.intakePeriod||"",location:input.location||"",workMode:input.workMode||"",requestedSkills:clone(input.requestedSkills||[]),description:input.description||"",originalMessage:input.message||input.description||"",status:initialStatus,candidateReferral:null,cvSnapshotId:"",readAt:{employer:"",university:""},createdBy:a.id,createdAt:timestamp,updatedAt:timestamp};
      state.threads.push(row);
      state.messages.push({id:`${threadId}-opening`,threadId,senderRole:a.role,senderName:a.role==="university"?"UCSI Career Services":`${row.companyName} Demo Employer`,organisation:a.role==="university"?UNIVERSITY_NAME:row.companyName,body:input.message||input.description,visibility:"shared",createdBy:a.id,createdAt:timestamp});
      if(input.shareCandidateCard||input.shareCv){
        const profile=profileFor(CANDIDATE_ID);const snapshotId=input.shareCv?`coop-cv-${row.id}`:"";
        row.candidateReferral=buildCandidateReferral(profile,snapshotId);
        if(input.shareCv){
          row.cvSnapshotId=snapshotId;
          if(!state.cvSnapshots.some((snapshot)=>snapshot.id===snapshotId)){state.cvSnapshots.push({id:snapshotId,candidateId:CANDIDATE_ID,version:profile?.version||1,data:buildCvSnapshot(profile),createdAt:now()});}
        }
      }
      return clone(coopView(a,row));
    },
    listUniversityCoopThreads(a){a=actor(a);assertRole(a,["employer","university"]);return clone(state.threads.filter((row)=>row.channel===COOP_CHANNEL&&coopAllowed(a,row)).map((row)=>coopView(a,row)).sort((left,right)=>new Date(right.updatedAt)-new Date(left.updatedAt)));},
    getUniversityCoopThread(a,threadId){a=actor(a);assertRole(a,["employer","university"]);const row=coopThread(threadId);if(!row||!coopAllowed(a,row))throw Error("Not permitted.");row.readAt={...(row.readAt||{}),[a.role]:now()};const result=coopView(a,row);if(row.cvSnapshotId)result.cvSnapshot=state.cvSnapshots.find((snapshot)=>snapshot.id===row.cvSnapshotId)||null;return clone(result);},
    addUniversityCoopMessage(a,input){a=actor(a);assertRole(a,["employer","university"]);const row=coopThread(input.threadId);if(!row||!coopAllowed(a,row))throw Error("Not permitted.");const timestamp=now();const message={id:input.id||id("coop-message",state.messages.length+1),threadId:row.id,senderRole:a.role,senderName:a.role==="university"?"UCSI Career Services":`${row.companyName} Demo Employer`,organisation:a.role==="university"?UNIVERSITY_NAME:row.companyName,body:input.body,visibility:"shared",createdBy:a.id,createdAt:timestamp};state.messages.push(message);row.status=a.role==="university"?"University replied":"Employer follow-up";row.updatedAt=timestamp;return clone(message);},
    updateUniversityCoopStatus(a,threadId,status){a=actor(a);assertRole(a,["university"]);const row=coopThread(threadId);if(!row||!coopAllowed(a,row)||!COOP_STATUSES.has(status))throw Object.assign(Error("Invalid co-op status."),{code:"VALIDATION"});row.status=status;row.updatedAt=now();return clone(coopView(a,row));},
    referCandidateToUniversityCoop(a,threadId,input={}){
      a=actor(a);assertRole(a,["university"]);const row=coopThread(threadId);if(!row||!coopAllowed(a,row)||!(row.recipientUniversityIds||[row.universityId]).includes(UNIVERSITY_ID))throw Error("Not permitted.");
      const profile=profileFor(CANDIDATE_ID);const snapshotId=input.shareCv?`coop-cv-${row.id}`:row.cvSnapshotId||"";
      row.candidateReferral=buildCandidateReferral(profile,snapshotId);
      if(input.shareCv&&!state.cvSnapshots.some((snapshot)=>snapshot.id===snapshotId))state.cvSnapshots.push({id:snapshotId,candidateId:CANDIDATE_ID,version:profile?.version||1,data:buildCvSnapshot(profile),createdAt:now()});
      if(input.shareCv)row.cvSnapshotId=snapshotId;
      const messageId=`${row.id}-${input.shareCv?"cv-referral":"candidate-referral"}`;
      if(!state.messages.some((message)=>message.id===messageId))state.messages.push({id:messageId,threadId:row.id,senderRole:"university",senderName:"UCSI Career Services",organisation:UNIVERSITY_NAME,body:input.shareCv?"Aisha Rahman's current fictional Demo CV has been shared with this referral. No formal application was created.":"Aisha Rahman's fictional Demo Candidate card has been shared for review. This is not a job application.",visibility:"shared",createdBy:a.id,createdAt:now()});
      row.status="Candidate referred";row.updatedAt=now();return this.getUniversityCoopThread(a,row.id);
    },
    messageUniversityCoopCandidate(a,threadId,input){
      a=actor(a);assertRole(a,["employer"]);const row=coopThread(threadId);if(!row||!coopAllowed(a,row)||!row.candidateReferral)throw Error("Not permitted.");
      const privateId=`coop-private-${row.id}`;const existing=state.outreachThreads.find((item)=>item.id===privateId);
      if(existing)return clone({...existing,messages:state.outreachMessages.filter((message)=>message.threadId===privateId)});
      const timestamp=now();const outreach={id:privateId,recordType:"Employer outreach",sourceType:"university_referral",candidateId:CANDIDATE_ID,candidateName:DISPLAY_NAME,companyId:row.companyId,companyName:row.companyName,jobId:"",opportunityId:row.id,roleTitle:row.roleTitle||row.subject,universityId:UNIVERSITY_ID,universityName:UNIVERSITY_NAME,subject:`Private follow-up: ${row.subject}`,status:"Open",savedJob:false,createdBy:a.id,createdAt:timestamp,updatedAt:timestamp};
      state.outreachThreads.push(outreach);state.outreachMessages.push({id:`${privateId}-opening`,threadId:privateId,senderRole:"employer",senderId:a.id,body:input.body,createdAt:timestamp});
      return clone({...outreach,messages:state.outreachMessages.filter((message)=>message.threadId===privateId)});
    },
    listApplications(a){a=actor(a);return clone(state.applications.filter((x)=>(a.role==="candidate"?x.studentId===a.studentId:a.role==="university"?canAccessUniversity(a,x.universityId):a.role==="employer"?companyOwned(a,x.companyId):false)&&(!isAggregateDemo(a)||x.studentId===CANDIDATE_ID)).map((row)=>{const messages=state.applicationMessages.filter((message)=>message.applicationId===row.id&&(a.role==="employer"||a.role==="candidate"&&message.visibility!=="employer-private"));const latestMessage=messages.at(-1)||null;return{...row,latestMessage,unread:Boolean(latestMessage&&latestMessage.senderRole!==a.role),messages:a.role==="university"?[]:messages};}));}, updateApplication(a,applicationId,status){a=actor(a);const row=state.applications.find((x)=>x.id===applicationId);const op=state.opportunities.find((x)=>x.id===row?.opportunityId);const employerAllowed=a.role==="employer"&&companyOwned(a,row?.companyId||op?.companyId);if(!row||!((a.role==="candidate"&&row.studentId===a.studentId)||employerAllowed))throw Error("Not permitted.");assertTransition(APPLICATION,row.status,status);row.status=status;row.updatedAt=now();event("application",row.id,status,a.id);return clone(row);},
    getCandidateProfile(a){return clone(ownProfile(a));},
    getCandidateGrowthReport(a,candidateId){a=actor(a);assertRole(a,["candidate"]);if(a.studentId!==candidateId)throw Error("Not permitted.");const snapshot=state.cvSnapshots.find((item)=>item.id===`candidate-growth-report-${candidateId}`);return clone(snapshot?.data?.recordType==="candidate-growth-report"?snapshot.data:null);},
    saveCandidateGrowthReport(a,record){a=actor(a);assertRole(a,["candidate"]);if(a.studentId!==record.candidateId)throw Error("Not permitted.");const profile=ownProfile(a);const snapshotId=`candidate-growth-report-${record.candidateId}`;const data={recordType:"candidate-growth-report",...clone(record)};const existing=state.cvSnapshots.find((item)=>item.id===snapshotId);if(existing)Object.assign(existing,{candidateId:record.candidateId,version:record.profileVersion||profile.version||1,data,createdAt:record.updatedAt});else state.cvSnapshots.push({id:snapshotId,candidateId:record.candidateId,version:record.profileVersion||profile.version||1,data,createdAt:record.updatedAt});return clone(data);},
    listUniversityCandidates(a){a=actor(a);assertRole(a,["university"]);return clone(state.candidateProfiles.filter((profile)=>(!isAggregateDemo(a)||isDemoCandidateId(profile.candidateId))&&canAccessUniversity(a,normalizeUniversityId(profile.universityId||profile.university))).map((profile)=>({candidateId:profile.candidateId,name:profile.fullName,universityId:normalizeUniversityId(profile.universityId||profile.university),universityName:profile.university||"University not selected",programme:profile.programme,academicStage:profile.academicStage,careerFields:clone(profile.careerFields||[])})));},
    updateCandidateProfile(a,input){return mutateProfile(a,(profile)=>Object.assign(profile,sanitizeBasicProfile(input,true)));},
    addCandidateExperience(a,input){return mutateProfile(a,(profile)=>{const item=sanitizeExperience(input);item.id=id("experience",profile.experiences.length+1);const key=`${item.type}|${item.title}|${item.organisation}|${item.startDate}`.toLowerCase();if(profile.experiences.some((x)=>`${x.type}|${x.title}|${x.organisation}|${x.startDate}`.toLowerCase()===key))throw Object.assign(Error("Duplicate experience."),{code:"DUPLICATE"});item.order=profile.experiences.length;profile.experiences.push(item);});},
    updateCandidateExperience(a,itemId,input){return mutateProfile(a,(profile)=>{const index=profile.experiences.findIndex((x)=>x.id===itemId);if(index<0)throw Object.assign(Error("Experience not found."),{code:"NOT_FOUND"});profile.experiences[index]=sanitizeExperience(input,profile.experiences[index]);});},
    deleteCandidateExperience(a,itemId){return mutateProfile(a,(profile)=>{const before=profile.experiences.length;profile.experiences=profile.experiences.filter((x)=>x.id!==itemId);if(before===profile.experiences.length)throw Object.assign(Error("Experience not found."),{code:"NOT_FOUND"});});},
    addCandidateCredential(a,input){return mutateProfile(a,(profile)=>{const item=sanitizeCredential(input);item.id=id("credential",profile.credentials.length+1);const key=`${item.category}|${item.title}|${item.issuer}`.toLowerCase();if(profile.credentials.some((x)=>`${x.category}|${x.title}|${x.issuer}`.toLowerCase()===key))throw Object.assign(Error("Duplicate credential."),{code:"DUPLICATE"});item.order=profile.credentials.length;profile.credentials.push(item);});},
    updateCandidateCredential(a,itemId,input){return mutateProfile(a,(profile)=>{const index=profile.credentials.findIndex((x)=>x.id===itemId);if(index<0)throw Object.assign(Error("Credential not found."),{code:"NOT_FOUND"});profile.credentials[index]=sanitizeCredential(input,profile.credentials[index]);});},
    deleteCandidateCredential(a,itemId){return mutateProfile(a,(profile)=>{const before=profile.credentials.length;profile.credentials=profile.credentials.filter((x)=>x.id!==itemId);if(before===profile.credentials.length)throw Object.assign(Error("Credential not found."),{code:"NOT_FOUND"});});},
    setCandidateVisibility(a,value){return mutateProfile(a,(profile)=>{profile.publicEmployerProfile=value===true;});},
    savePublicProfile(a,input){a=actor(a);if(a.studentId!==input.candidateId)throw Error("Not permitted.");const patch={fullName:input.name,university:input.university,programme:input.programme,academicStage:input.studyStage,careerFields:input.careerField?[input.careerField]:[],skills:input.skills,preferredIndustries:input.preferredIndustries,publicEmployerProfile:input.publicEmployerProfile};Object.keys(patch).forEach((key)=>patch[key]===undefined&&delete patch[key]);return this.updateCandidateProfile(a,patch);},
    listPublicProfiles(a){a=actor(a);assertRole(a,["employer"]);return state.candidateProfiles.filter((profile)=>!isAggregateDemo(a)||isDemoCandidateId(profile.candidateId)).map(toPublicProfile).filter(Boolean);},
    getPublicProfile(a,candidateId){a=actor(a);assertRole(a,["employer"]);const result=toPublicProfile(profileFor(candidateId));if(!result)throw Object.assign(Error("Profile unavailable."),{code:"NOT_FOUND"});return result;},
    getEmployerCandidateAnalysis(a,candidateId){a=actor(a);assertRole(a,["employer"]);if(!toPublicProfile(profileFor(candidateId)))throw Object.assign(Error("Profile unavailable."),{code:"NOT_FOUND"});const snapshot=state.cvSnapshots.find((item)=>item.id===`employer-ai-analysis-${a.id}-${candidateId}`);return clone(snapshot?.data?.recordType==="employer-candidate-potential-analysis"?snapshot.data:null);},
    saveEmployerCandidateAnalysis(a,record){a=actor(a);assertRole(a,["employer"]);const profile=profileFor(record.candidateId);if(!toPublicProfile(profile))throw Object.assign(Error("Profile unavailable."),{code:"NOT_FOUND"});const snapshotId=`employer-ai-analysis-${a.id}-${record.candidateId}`;const data={recordType:"employer-candidate-potential-analysis",...clone(record)};const existing=state.cvSnapshots.find((item)=>item.id===snapshotId);if(existing)Object.assign(existing,{candidateId:record.candidateId,version:profile.version||1,data,createdAt:record.createdAt});else state.cvSnapshots.push({id:snapshotId,candidateId:record.candidateId,version:profile.version||1,data,createdAt:record.createdAt});return clone(data);},
    createJobApplication(a,input){a=actor(a);assertRole(a,["candidate"]);if(a.studentId!==input.candidateId||!input.jobId||!input.companyId)throw Error("Not permitted.");if(state.applications.some((x)=>x.sourceChannel==="public-job"&&x.jobId===input.jobId&&x.studentId===a.studentId))throw Object.assign(Error("Duplicate application."),{code:"DUPLICATE"});const timestamp=now();const snapshot={id:id("cv",state.cvSnapshots.length+1),candidateId:a.studentId,version:state.cvSnapshots.length+1,data:clone(input.cvSnapshot||{}),createdAt:timestamp};state.cvSnapshots.push(snapshot);const profile=profileFor(a.studentId);const row={id:id("application",state.applications.length+1),recordType:"Application",sourceType:"application",sourceChannel:"public-job",jobId:input.jobId,companyId:input.companyId,companyName:input.companyName||"",roleTitle:input.roleTitle||"Role",studentId:a.studentId,candidateId:a.studentId,candidateName:profile?.fullName||a.studentId,universityId:candidateUniversity(a.studentId),universityName:profile?.university||"University not selected",status:"Submitted",coverNote:input.coverNote||"",cvSnapshotId:snapshot.id,createdAt:timestamp,updatedAt:timestamp};state.applications.push(row);event("application",row.id,row.status,a.id);return clone({...row,cvSnapshot:snapshot});},
    getJobApplication(a,applicationId){a=actor(a);const row=state.applications.find((x)=>x.id===applicationId&&x.companyId);const universityAllowed=a.role==="university"&&canAccessUniversity(a,row?.universityId);const employerAllowed=a.role==="employer"&&companyOwned(a,row?.companyId);if(!row||!((a.role==="candidate"&&row.studentId===a.studentId)||employerAllowed||universityAllowed))throw Error("Not permitted.");const messages=state.applicationMessages.filter((x)=>x.applicationId===row.id&&(a.role==="employer"||a.role==="candidate"&&x.visibility!=="employer-private"));return clone({...row,recordType:"Application",cvSnapshot:state.cvSnapshots.find((x)=>x.id===row.cvSnapshotId),messages:a.role==="university"?[]:messages});},
    createApplicationMessage(a,input){a=actor(a);const application=this.getJobApplication(a,input.applicationId);if(state.applicationMessages.some((x)=>x.applicationId===input.applicationId&&x.clientMessageId&&x.clientMessageId===input.clientMessageId))throw Error("Duplicate message.");if(a.role!=="employer"&&input.visibility==="employer-private")throw Error("Not permitted.");const row={id:id("application-message",state.applicationMessages.length+1),applicationId:application.id,senderRole:a.role,senderId:a.id,body:input.body,visibility:input.visibility||"shared",clientMessageId:input.clientMessageId||"",createdAt:now()};state.applicationMessages.push(row);const stored=state.applications.find((item)=>item.id===application.id);if(stored)stored.updatedAt=row.createdAt;return clone(row);},
    createOutreach(a,input){a=actor(a);assertRole(a,["employer"]);const profile=profileFor(input.candidateId);if(!toPublicProfile(profile)||!input.companyId||!companyOwned(a,input.companyId))throw Error("Not permitted.");if(state.outreachThreads.some((x)=>x.candidateId===input.candidateId&&x.companyId===input.companyId&&x.jobId===(input.jobId||"")&&x.status==="Open"))throw Object.assign(Error("Duplicate outreach."),{code:"DUPLICATE"});const timestamp=now();const row={id:id("outreach",state.outreachThreads.length+1),recordType:"Employer outreach",candidateId:input.candidateId,candidateName:profile.fullName||input.candidateId,companyId:input.companyId,companyName:input.companyName||"",jobId:input.jobId||"",roleTitle:input.roleTitle||"",universityId:candidateUniversity(input.candidateId),universityName:profile.university||"University not selected",subject:input.subject||"Employer outreach",status:"Open",savedJob:false,createdBy:a.id,createdAt:timestamp,updatedAt:timestamp};state.outreachThreads.push(row);if(input.body)state.outreachMessages.push({id:id("outreach-message",state.outreachMessages.length+1),threadId:row.id,senderRole:"employer",senderId:a.id,body:input.body,createdAt:timestamp});return clone({...row,messages:state.outreachMessages.filter((message)=>message.threadId===row.id)});},
    createEmployerEnquiry(a,input){a=actor(a);assertRole(a,["candidate"]);if(a.studentId!==input.candidateId||!input.companyId)throw Error("Not permitted.");const sourceType=input.sourceType|| (input.opportunityId?"university_opportunity":"public_job");if(state.outreachThreads.some((x)=>x.candidateId===a.studentId&&x.companyId===input.companyId&&x.jobId===(input.jobId||"")&&x.opportunityId===(input.opportunityId||"")&&x.sourceType===sourceType&&x.status==="Open"))throw Object.assign(Error("Duplicate enquiry."),{code:"DUPLICATE"});const profile=profileFor(a.studentId);const timestamp=now();let cvSnapshotId="";if(input.attachCurrentCv===true){const snapshot={id:id("cv-expression",state.cvSnapshots.length+1),candidateId:a.studentId,version:profile?.version||1,data:buildCvSnapshot(profile),createdAt:timestamp};state.cvSnapshots.push(snapshot);cvSnapshotId=snapshot.id;}const row={id:id("enquiry",state.outreachThreads.length+1),recordType:sourceType==="cv_expression_of_interest"?"CV expression of interest":"Employer enquiry",sourceType,candidateId:a.studentId,candidateName:profile?.fullName||a.studentId,companyId:input.companyId,companyName:input.companyName||"",jobId:input.jobId||"",roleTitle:input.roleTitle||"",opportunityId:input.opportunityId||"",universityId:candidateUniversity(a.studentId),universityName:profile?.university||"University not selected",subject:input.subject||`Enquiry about ${input.roleTitle||"an opportunity"}`,status:"Open",unread:false,cvSnapshotId,savedJob:false,createdBy:a.id,createdAt:timestamp,updatedAt:timestamp};state.outreachThreads.push(row);state.outreachMessages.push({id:id("outreach-message",state.outreachMessages.length+1),threadId:row.id,senderRole:"candidate",senderId:a.id,body:input.body,createdAt:timestamp});return clone({...row,messages:state.outreachMessages.filter((message)=>message.threadId===row.id)});},
    listOutreach(a){a=actor(a);return clone(state.outreachThreads.filter((row)=>outreachAllowed(a,row)&&(!isAggregateDemo(a)||isDemoCandidateId(row.candidateId))).map((row)=>{const messages=state.outreachMessages.filter((message)=>message.threadId===row.id);const latestMessage=messages.at(-1)||null;return{...row,recordType:row.recordType||(row.createdBy===row.candidateId?"Employer enquiry":"Employer outreach"),sourceType:row.sourceType||(row.opportunityId?"university_opportunity":row.jobId?"public_job":"employer_outreach"),latestMessage,unread:Boolean(latestMessage&&latestMessage.senderRole!==a.role),messages};}));},
    getOutreach(a,threadId){a=actor(a);const row=state.outreachThreads.find((item)=>item.id===threadId);if(!row||!outreachAllowed(a,row)||isAggregateDemo(a)&&!isDemoCandidateId(row.candidateId))throw Error("Not permitted.");return clone({...row,recordType:row.recordType||(row.createdBy===row.candidateId?"Enquiry":"Employer outreach"),messages:state.outreachMessages.filter((message)=>message.threadId===row.id)});},
    updateOutreach(a,threadId,action){a=actor(a);const row=state.outreachThreads.find((item)=>item.id===threadId);if(!row||a.role!=="candidate"||row.candidateId!==a.studentId)throw Error("Not permitted.");if(action==="dismiss")row.status="Dismissed";else if(action==="save-job"&&row.jobId)row.savedJob=true;else throw Object.assign(Error("Invalid outreach action."),{code:"VALIDATION"});row.updatedAt=new Date().toISOString();return clone({...row,messages:state.outreachMessages.filter((message)=>message.threadId===row.id)});},
    addOutreachMessage(a,input){a=actor(a);const row=state.outreachThreads.find((item)=>item.id===input.threadId);if(!row||!outreachAllowed(a,row))throw Error("Not permitted.");if(input.clientMessageId&&state.outreachMessages.some((message)=>message.threadId===row.id&&message.clientMessageId===input.clientMessageId))throw Object.assign(Error("Duplicate message."),{code:"DUPLICATE"});const message={id:id("outreach-message",state.outreachMessages.length+1),threadId:row.id,senderRole:a.role,senderId:a.id,body:input.body,clientMessageId:input.clientMessageId||"",createdAt:now()};state.outreachMessages.push(message);row.updatedAt=message.createdAt;return clone(message);},
    listEvents(a,studentId){a=actor(a);if(!allowedStudent(a,studentId))throw Error("Not permitted.");return clone(state.events.filter((x)=>x.entityId.includes(studentId)||state.threads.find((t)=>t.id===x.entityId)?.studentId===studentId));}
  };
}
module.exports={createInMemoryRepository};
