const assert = require("node:assert/strict");
const postgres = require("postgres");
const { createPostgresCareerOSRepository } = require("../server/postgres-careeros-repository");
const { getJob, slug } = require("../server/market-job-context");
const jobs = require("../data/market-jobs.json");

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not available.");
  if (process.env.CAREEROS_DATA_BACKEND !== "postgres") throw new Error("CAREEROS_DATA_BACKEND is not postgres.");
  const repo = createPostgresCareerOSRepository(process.env);
  const cleanup = postgres(process.env.DATABASE_URL, { prepare:false, max:1 });
  const tag = `pgtest-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
  const faris = { id:"faris-hakim", role:"candidate", studentId:"faris-hakim" };
  const apu = { id:"apu-career-advisor", role:"university", universityId:"apu" };
  const ucsi = { id:"ucsi-career-advisor", role:"university", universityId:"ucsi" };
  const employerAggregate = { id:"demo-employer-operations", role:"employer", aggregateWorkspace:true };
  const partnerEmployer = { id:"demo-employer-operations", role:"employer", companyId:"finterra-technologies" };
  const unrelatedEmployer = { id:"demo-employer-operations", role:"employer", companyId:"unrelated-company" };
  const created = { publicApplications:[], snapshots:[], guidanceThread:"", partnerOpportunity:"", partnerApplication:"", recommendation:"", interest:"" };
  let originalProfile;
  try {
    originalProfile = await repo.getCandidateProfile(faris);
    assert.equal(originalProfile.candidateId, "faris-hakim");
    const versionA = `${originalProfile.careerSummary} [${tag}-A]`;
    let profile = await repo.updateCandidateProfile(faris, { careerSummary:versionA });
    assert.equal((await repo.getCandidateProfile(faris)).careerSummary, versionA);

    profile = await repo.addCandidateExperience(faris, { type:"university-project",organisation:"CareerOS Demo Lab",title:`Temporary Postgres Experience ${tag}`,startDate:"2026-07",endDate:"2026-07",summary:"Temporary integration record.",responsibilities:[],skills:["SQL"],tools:["Git"],outcomes:[],evidenceUrl:"",visibility:"public" });
    const experience = profile.experiences.find((item) => item.title.includes(tag));
    assert.ok(experience);
    profile = await repo.addCandidateCredential(faris, { category:"certification",title:`Temporary Postgres Credential ${tag}`,issuer:"CareerOS Demo Lab",date:"2026-07",expiryDate:"",description:"Temporary integration record.",evidenceUrl:"",visibility:"public" });
    const credential = profile.credentials.find((item) => item.title.includes(tag));
    assert.ok(credential);
    const refetched = await repo.getCandidateProfile(faris);
    assert.ok(refetched.experiences.some((item) => item.id === experience.id));
    assert.ok(refetched.credentials.some((item) => item.id === credential.id));

    await repo.setCandidateVisibility(faris, false);
    assert.ok(!(await repo.listPublicProfiles(employerAggregate)).some((item) => item.candidateId === "faris-hakim"));
    await repo.setCandidateVisibility(faris, true);
    assert.ok((await repo.listPublicProfiles(employerAggregate)).some((item) => item.candidateId === "faris-hakim"));

    const used = new Set((await cleanup`select job_id from career_job_applications where student_id='faris-hakim'`).map((row) => row.job_id));
    const selectedJobs = jobs.filter((job) => !used.has(job.id)).slice(0,2);
    assert.equal(selectedJobs.length, 2);
    const jobA = getJob(selectedJobs[0].id);const jobB = getJob(selectedJobs[1].id);
    const appA = await repo.createJobApplication(faris, { id:`application-${tag}-a`,candidateId:"faris-hakim",jobId:jobA.id,companyId:jobA.companyId,roleTitle:jobA.title,coverNote:"Temporary Postgres integration application A." });
    created.publicApplications.push(appA.id);created.snapshots.push(appA.cvSnapshot.id);
    assert.equal(appA.cvSnapshot.data.careerSummary, versionA);
    const versionB = `${originalProfile.careerSummary} [${tag}-B]`;
    await repo.updateCandidateProfile(faris, { careerSummary:versionB });
    assert.equal((await repo.getJobApplication(faris,appA.id)).cvSnapshot.data.careerSummary, versionA);
    const appB = await repo.createJobApplication(faris, { id:`application-${tag}-b`,candidateId:"faris-hakim",jobId:jobB.id,companyId:jobB.companyId,roleTitle:jobB.title,coverNote:"Temporary Postgres integration application B." });
    created.publicApplications.push(appB.id);created.snapshots.push(appB.cvSnapshot.id);
    assert.equal(appB.cvSnapshot.data.careerSummary, versionB);

    const correctEmployer = { id:"demo-employer-operations",role:"employer",companyId:jobA.companyId };
    assert.equal((await repo.getJobApplication(correctEmployer,appA.id)).companyId, jobA.companyId);
    await assert.rejects(() => repo.getJobApplication(unrelatedEmployer,appA.id));
    await repo.createApplicationMessage(correctEmployer,{applicationId:appA.id,body:`Employer update ${tag}`,clientMessageId:`employer-${tag}`});
    await repo.updateApplication(correctEmployer,appA.id,"Employer reviewing");
    const candidateApplication = await repo.getJobApplication(faris,appA.id);
    assert.equal(candidateApplication.status,"Employer reviewing");
    assert.ok(candidateApplication.messages.some((message)=>message.body.includes(tag)));

    const guidance = await repo.createGuidanceThread(faris,{id:`guidance-${tag}`,studentId:"faris-hakim",type:"Career direction",title:`Temporary guidance ${tag}`,question:"Which evidence should I prioritise?",programme:"Computer Science",year:"Year 2",consent:{skills:true,experience:true}});
    created.guidanceThread = guidance.id;
    assert.ok((await repo.listThreads(apu)).some((thread)=>thread.id===guidance.id));
    assert.ok(!(await repo.listThreads(ucsi)).some((thread)=>thread.id===guidance.id));
    await repo.addMessage(apu,{threadId:guidance.id,body:`Advisor reply ${tag}`,visibility:"shared"});
    await repo.updateThreadStatus(apu,guidance.id,"Under review");
    await repo.updateThreadStatus(apu,guidance.id,"Advisor responded");
    assert.ok((await repo.getThread(faris,guidance.id)).messages.some((message)=>message.body.includes(tag)));
    await assert.rejects(() => repo.getThread(ucsi,guidance.id));
    await assert.rejects(() => repo.getThread(unrelatedEmployer,guidance.id));

    const opportunity = await repo.createPartnerOpportunity(partnerEmployer,{id:`partner-opportunity-${tag}`,verifiedRelationshipId:"apu-finterra",title:`Temporary Software Internship ${tag}`,description:"Fictional opportunity created for product demonstration.",careerField:"Software Engineering",location:"Kuala Lumpur",workMode:"Hybrid",internshipDuration:"12 weeks",startPeriod:"June 2027",requiredSkills:["JavaScript","SQL"],preferredCourses:["Computer Science"],applicationDeadline:"2027-04-30",capacity:1});
    created.partnerOpportunity=opportunity.id;
    await repo.updatePartnerOpportunity(partnerEmployer,opportunity.id,{status:"Open"});
    assert.ok((await repo.listPartnerOpportunities(apu)).some((item)=>item.id===opportunity.id));
    assert.ok(!(await repo.listPartnerOpportunities(ucsi)).some((item)=>item.id===opportunity.id));
    const recommendation=await repo.createPartnerRecommendation(apu,opportunity.id,{candidateId:"faris-hakim",reason:`Recommendation ${tag}`,preparationNote:"Review requirements.",inviteToApply:true,followUpDate:"2026-08-01"});created.recommendation=recommendation.id;
    assert.ok((await repo.listPartnerRecommendations(faris)).some((item)=>item.id===recommendation.id));
    const interest=await repo.expressPartnerInterest(faris,opportunity.id);created.interest=interest.id;
    const schoolApplication=await repo.applyPartnerOpportunity(faris,opportunity.id,{recommendationId:recommendation.id,coverNote:`Partner application ${tag}`});created.partnerApplication=schoolApplication.id;
    assert.equal((await repo.getJobApplication(partnerEmployer,schoolApplication.id)).companyId,"finterra-technologies");
    await assert.rejects(() => repo.getJobApplication(unrelatedEmployer,schoolApplication.id));
    await assert.rejects(() => repo.getJobApplication(ucsi,schoolApplication.id));
    await repo.updateApplication(partnerEmployer,schoolApplication.id,"Employer reviewing");
    assert.equal((await repo.getJobApplication(faris,schoolApplication.id)).status,"Employer reviewing");

    console.log(JSON.stringify({
      candidateProfile:true,experiencePersistence:true,credentialPersistence:true,visibilityDiscovery:true,
      cvSnapshotAStable:true,cvSnapshotBCurrent:true,guidance:true,candidateEmployer:true,partnerCoop:true,accessIsolation:true,
    }));
  } finally {
    if(created.partnerApplication)await cleanup`delete from school_application_messages where application_id=${created.partnerApplication}`;
    if(created.partnerApplication)await cleanup`delete from internship_applications where id=${created.partnerApplication}`;
    if(created.interest)await cleanup`delete from opportunity_interests where id=${created.interest}`;
    if(created.recommendation)await cleanup`delete from opportunity_recommendations where id=${created.recommendation}`;
    if(created.partnerOpportunity)await cleanup`delete from internship_opportunities where id=${created.partnerOpportunity}`;
    if(created.guidanceThread){await cleanup`delete from guidance_messages where thread_id=${created.guidanceThread}`;await cleanup`delete from appointments where thread_id=${created.guidanceThread}`;await cleanup`delete from guidance_threads where id=${created.guidanceThread}`;}
    for(const applicationId of created.publicApplications)await cleanup`delete from career_job_application_messages where application_id=${applicationId}`;
    for(const applicationId of created.publicApplications)await cleanup`delete from career_job_applications where id=${applicationId}`;
    for(const snapshotId of created.snapshots)await cleanup`delete from career_cv_snapshots where id=${snapshotId}`;
    await cleanup`delete from status_events where entity_id like ${`%${tag}%`}`;
    if(originalProfile)await cleanup`update candidate_profiles set profile_data=${cleanup.json(originalProfile)},public_employer_profile=${originalProfile.publicEmployerProfile===true},version=${originalProfile.version},updated_at=now() where candidate_id='faris-hakim'`;
    await repo.close();
    await cleanup.end({ timeout:1 });
  }
}

main().catch((error) => { console.error(error.stack || error.message); process.exitCode = 1; });
