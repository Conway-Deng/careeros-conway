const assert = require("node:assert/strict");
const { createInMemoryRepository } = require("../server/in-memory-careeros-repository");

const repo = createInMemoryRepository();
const faris = { id:"faris-hakim", role:"candidate", studentId:"faris-hakim" };
const apu = { id:"apu-career-advisor", role:"university", universityId:"apu" };
const ucsi = { id:"ucsi-career-advisor", role:"university", universityId:"ucsi" };
const maybank = { id:"maybank-employer", role:"employer", companyId:"maybank" };
const unrelated = { id:"other-employer", role:"employer", companyId:"cimb" };

const draft = repo.createPartnerOpportunity(maybank, {
  id:"demo-apu-maybank-software",
  verifiedRelationshipId:"apu-maybank-mcf26",
  title:"Software Engineering Co-op Intern",
  description:"Build and test a fictional student-facing product feature.",
  careerField:"Software Engineering",
  location:"Kuala Lumpur",
  workMode:"Hybrid",
  internshipDuration:"12 weeks",
  startPeriod:"June 2027",
  requiredSkills:["JavaScript", "SQL"],
  preferredCourses:["Software Engineering", "Database Systems"],
  applicationDeadline:"2027-03-31",
  capacity:2,
  status:"Draft",
});
assert.equal(draft.isDemo, true);
assert.equal(draft.status, "Draft");
assert.equal(draft.verifiedRelationshipId, "apu-maybank-mcf26");
assert.throws(() => repo.createPartnerOpportunity(unrelated, {...draft, id:"invalid", verifiedRelationshipId:"apu-maybank-mcf26"}));
assert.throws(() => repo.createPartnerOpportunity(maybank, {...draft, id:"invented", verifiedRelationshipId:"invented-relationship"}));
assert.throws(() => repo.updatePartnerOpportunity(unrelated, draft.id, {status:"Open"}));

const open = repo.updatePartnerOpportunity(maybank, draft.id, {status:"Open"});
assert.equal(open.status, "Open");
assert.equal(repo.listPartnerOpportunities(apu).length, 1);
assert.equal(repo.listPartnerOpportunities(ucsi).length, 0);
assert.equal(repo.listPartnerOpportunities(unrelated).length, 0);

const recommendation = repo.createPartnerRecommendation(apu, draft.id, {
  candidateId:"faris-hakim",
  reason:"Your software project evidence aligns with this learning opportunity.",
  preparationNote:"Review JavaScript testing and database design.",
  inviteToApply:true,
  followUpDate:"2027-02-15",
});
assert.equal(repo.listPartnerRecommendations(faris)[0].id, recommendation.id);
assert.throws(() => repo.createPartnerRecommendation(apu, draft.id, {candidateId:"faris-hakim",reason:"Duplicate"}), /Duplicate/);
assert.throws(() => repo.createPartnerRecommendation(ucsi, draft.id, {candidateId:"faris-hakim",reason:"Wrong university"}));

const interest = repo.expressPartnerInterest(faris, draft.id);
assert.equal(interest.status, "Interested");
assert.equal(repo.listApplications(faris).length, 0, "interest must not create an application");
assert.throws(() => repo.expressPartnerInterest(faris, draft.id), /Duplicate/);

const application = repo.applyPartnerOpportunity(faris, draft.id, {
  recommendationId:recommendation.id,
  coverNote:"I would like to apply my current software project experience.",
});
assert.equal(application.sourceChannel, "university-partner");
assert.equal(application.companyId, "maybank");
assert.equal(application.universityId, "apu");
assert.equal(application.verifiedRelationshipId, "apu-maybank-mcf26");
assert.equal(application.cvSnapshot.data.name, "Faris Hakim");
assert.equal(repo.listApplications(maybank).length, 1);
assert.equal(repo.listApplications(unrelated).length, 0);
assert.throws(() => repo.applyPartnerOpportunity(faris, draft.id, {}), /Duplicate/);

const originalSnapshot = repo.getJobApplication(faris, application.id).cvSnapshot.data;
repo.updateCandidateProfile(faris, {careerSummary:"Updated after the school-channel application."});
assert.deepEqual(repo.getJobApplication(faris, application.id).cvSnapshot.data, originalSnapshot);

repo.updateApplication(maybank, application.id, "Employer reviewing");
repo.updateApplication(maybank, application.id, "Interview requested");
repo.createApplicationMessage(maybank, {applicationId:application.id,body:"We would like to invite you to a first interview."});
repo.createApplicationMessage(maybank, {applicationId:application.id,body:"Private hiring note",visibility:"employer-private"});
assert.equal(repo.getJobApplication(faris, application.id).status, "Interview requested");
assert.equal(repo.getJobApplication(faris, application.id).messages.length, 1);
assert.equal(repo.getJobApplication(apu, application.id).status, "Interview requested");
assert.equal(repo.getJobApplication(apu, application.id).messages.length, 0);
assert.throws(() => repo.getJobApplication(ucsi, application.id));

const guidance = repo.askAdvisorAboutPartnerOpportunity(faris, draft.id, {body:"How should I prepare before applying?"});
assert.equal(guidance.opportunityContext.opportunityId, draft.id);
assert.equal(repo.listThreads(apu).some((thread) => thread.id === guidance.id), true);
assert.throws(() => repo.getThread(maybank, guidance.id));

repo.createJobApplication(faris, {candidateId:"faris-hakim",jobId:"public-job-1",companyId:"public-company",roleTitle:"Public role",cvSnapshot:{name:"Faris Hakim"}});
repo.updateCandidateProfile(faris, {university:"Other university"});
assert.equal(repo.listPartnerOpportunities(faris).length, 0);
assert.equal(repo.listApplications(faris).length, 2, "existing applications remain after university changes");
assert.equal(repo.getJobApplication(faris, application.id).universityId, "apu");

const refreshed = repo.snapshot();
assert.equal(refreshed.opportunities.length, 1);
assert.equal(refreshed.recommendations.length, 1);
assert.equal(refreshed.interests.length, 1);
assert.equal(refreshed.applications.length, 2);

const filterRepo = createInMemoryRepository({
  publicProfiles:[
    {candidateId:"candidate-apu",name:"APU Candidate",university:"Asia Pacific University",universityId:"apu",publicEmployerProfile:false},
    {candidateId:"candidate-ucsi",name:"UCSI Candidate",university:"UCSI University",universityId:"ucsi",publicEmployerProfile:false},
    {candidateId:"candidate-utp",name:"UTP Candidate",university:"Universiti Teknologi PETRONAS",universityId:"utp",publicEmployerProfile:false},
    {candidateId:"candidate-other",name:"Other Candidate",university:"Other university",universityId:"other",publicEmployerProfile:false},
  ],
  students:[
    {id:"candidate-apu",universityId:"apu",name:"APU Candidate"},
    {id:"candidate-ucsi",universityId:"ucsi",name:"UCSI Candidate"},
    {id:"candidate-utp",universityId:"utp",name:"UTP Candidate"},
    {id:"candidate-other",universityId:"other",name:"Other Candidate"},
  ],
});
const filterOpportunity = (verifiedRelationshipId,title) => ({verifiedRelationshipId,title,description:"Fictional filtering test.",careerField:"Technology",location:"Malaysia",workMode:"Hybrid",internshipDuration:"12 weeks",startPeriod:"June 2027",requiredSkills:["Communication"],preferredCourses:[],applicationDeadline:"2027-03-31",status:"Draft"});
for (const [employerActor,relationshipId,title] of [
  [{id:"maybank",role:"employer",companyId:"maybank"},"apu-maybank-mcf26","APU Demo opportunity"],
  [{id:"cimb",role:"employer",companyId:"cimb"},"ucsi-cimb","UCSI Demo opportunity"],
  [{id:"petronas",role:"employer",companyId:"petronas"},"utp-petronas-tec24","UTP Demo opportunity"],
]) {
  const created = filterRepo.createPartnerOpportunity(employerActor,filterOpportunity(relationshipId,title));
  filterRepo.updatePartnerOpportunity(employerActor,created.id,{status:"Open"});
}
for (const universityId of ["apu","ucsi","utp"]) {
  const candidate={id:`candidate-${universityId}`,role:"candidate",studentId:`candidate-${universityId}`};
  const rows=filterRepo.listPartnerOpportunities(candidate);
  assert.equal(rows.length,1);
  assert.equal(rows[0].universityId,universityId);
}
assert.deepEqual(filterRepo.listPartnerOpportunities({id:"candidate-other",role:"candidate",studentId:"candidate-other"}),[]);
console.log("university partner Co-op workflow passed");
