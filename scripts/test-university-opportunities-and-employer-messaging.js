const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createInMemoryRepository } = require("../server/in-memory-careeros-repository");
const { loadCompleteDemoStudent } = require("../server/complete-demo-student");
const { getJob } = require("../server/market-job-context");
const { listVerifiedRelationships } = require("../server/verified-university-partners");
const {
  APPLICATION_JOB_ID,
  CANDIDATE_ID,
  ENQUIRY_JOB_ID,
  buildCanonicalProfile,
} = require("../server/single-ucsi-demo-scenario");

const root = path.resolve(__dirname, "..");
const source = (file) => fs.readFileSync(path.join(root, file), "utf8");
const candidate = {id:CANDIDATE_ID,role:"candidate",studentId:CANDIDATE_ID};
const employer = {id:"demo-employer-operations",role:"employer",aggregateWorkspace:true};

async function profileOnlyRepository() {
  const repository = createInMemoryRepository();
  const {candidateId, ...profile} = buildCanonicalProfile();
  assert.equal(candidateId, CANDIDATE_ID);
  await repository.updateCandidateProfile(candidate, profile);
  return repository;
}

async function run() {
  const relationships = listVerifiedRelationships({universityId:"ucsi"});
  assert.equal(relationships.length, 6);
  assert.deepEqual(relationships, listVerifiedRelationships({universityId:"ucsi"}), "Candidate and University must use one canonical source");
  relationships.forEach((row) => {
    assert.equal(row.universityId, "ucsi");
    assert.ok(row.companyId && row.companyName && row.relationshipType);
    assert.match(row.sourceUrl, /^https:\/\/www\.ucsiuniversity\.edu\.my\//);
    assert.match(row.companyCareerUrl, /^https:\/\//);
    assert.ok(row.companyOverview && row.pathwaySummary && row.eligibilitySummary);
    assert.ok(Array.isArray(row.relevantCareerTracks) && row.relevantCareerTracks.length);
    assert.equal(row.isLiveVacancy, false);
  });

  const workspace = source("partner-opportunity-workspace.js");
  assert.doesNotMatch(workspace, /Partner programme|Partnership plan|Partner scheme|Verified relationship programme|Placement network evidence/i);
  assert.match(workspace, /These opportunities come from UCSI's employer and internship network\. Availability may vary\./);
  assert.match(workspace, /Apply with current CV/);
  assert.match(workspace, /Share CV with employer/);
  assert.match(workspace, /Contact employer/);
  assert.match(workspace, /View original posting/);
  assert.match(workspace, /View information source/);
  const relationshipActions = workspace.slice(workspace.indexOf("function relationshipActions"), workspace.indexOf("function candidateWorkspaceMarkup"));
  assert.doesNotMatch(relationshipActions, /Apply with current CV/, "relationship-only records must not show Apply");
  assert.match(workspace, /state\.candidateRelationshipId===id\?""/);
  assert.match(workspace, /state\.candidateOpportunityId===id\?""/);
  assert.doesNotMatch(workspace, /candidateRelationshipId\s*=\s*relationships\[0\]/);
  assert.doesNotMatch(workspace, /candidateOpportunityId\s*=\s*rows\[0\]/);

  const repository = createInMemoryRepository();
  await loadCompleteDemoStudent(repository, candidate);
  const first = repository.snapshot();
  await loadCompleteDemoStudent(repository, candidate);
  const second = repository.snapshot();
  const threads = repository.listOutreach(employer);
  const applications = repository.listApplications(employer);
  assert.equal(threads.length, 3);
  assert.equal(applications.length, 1);
  assert.equal(threads.length + applications.length, 4);
  assert.ok([...threads, ...applications].every((row) => row.candidateId === CANDIDATE_ID));
  assert.deepEqual(threads.map((row) => row.id).sort(), [
    "ucsi-demo-cv-expression",
    "ucsi-demo-partner-enquiry",
    "ucsi-demo-public-job-enquiry",
  ]);
  assert.equal(applications[0].id, "ucsi-demo-public-job-application");
  assert.equal(applications[0].status, "Under review");
  assert.equal(applications[0].messages.length, 3);
  assert.equal(threads.find((row) => row.sourceType === "public_job").messages.length, 2);
  assert.equal(threads.find((row) => row.sourceType === "university_opportunity").messages.length, 2);
  const expression = threads.find((row) => row.sourceType === "cv_expression_of_interest");
  assert.equal(expression.recordType, "CV expression of interest");
  assert.ok(expression.cvSnapshotId);
  assert.equal(expression.messages.length, 2);
  assert.equal(second.cvSnapshots.filter((row) => row.candidateId === CANDIDATE_ID).length, 2);
  assert.deepEqual(
    first.outreachThreads.map((row) => row.id).sort(),
    second.outreachThreads.map((row) => row.id).sort(),
    "Demo outreach fixtures must be idempotent",
  );
  assert.deepEqual(
    first.applicationMessages.map((row) => row.id).sort(),
    second.applicationMessages.map((row) => row.id).sort(),
    "Demo application messages must be idempotent",
  );

  const publicEnquiry = threads.find((row) => row.sourceType === "public_job");
  const partnerEnquiry = threads.find((row) => row.sourceType === "university_opportunity");
  assert.equal(publicEnquiry.jobId, ENQUIRY_JOB_ID);
  assert.ok(getJob(publicEnquiry.jobId));
  assert.ok(relationships.some((row) => row.id === partnerEnquiry.opportunityId && row.companyId === partnerEnquiry.companyId));
  assert.ok(relationships.some((row) => row.id === expression.opportunityId && row.companyId === expression.companyId));
  assert.ok(getJob(applications[0].jobId));
  assert.equal(applications[0].jobId, APPLICATION_JOB_ID);

  const roundTrip = repository.getOutreach(candidate, partnerEnquiry.id);
  repository.addOutreachMessage(employer, {threadId:roundTrip.id,body:"Employer follow-up",clientMessageId:"focused-employer"});
  repository.addOutreachMessage(candidate, {threadId:roundTrip.id,body:"Candidate follow-up",clientMessageId:"focused-candidate"});
  assert.equal(repository.getOutreach(employer, roundTrip.id).messages.at(-1).body, "Candidate follow-up");
  assert.equal(repository.getOutreach(candidate, roundTrip.id).messages.at(-2).body, "Employer follow-up");

  const actionRepository = await profileOnlyRepository();
  const relationship = relationships.find((row) => row.id === "ucsi-cimb");
  const beforeContact = actionRepository.snapshot();
  actionRepository.createEmployerEnquiry(candidate, {
    candidateId:CANDIDATE_ID, companyId:relationship.companyId, companyName:relationship.companyName,
    opportunityId:relationship.id, roleTitle:"CIMB student opportunities", subject:"Student opportunity enquiry",
    body:"Could you share information about student opportunities?", sourceType:"university_opportunity",
  });
  const afterContact = actionRepository.snapshot();
  assert.equal(afterContact.applications.length, beforeContact.applications.length);
  assert.equal(afterContact.cvSnapshots.length, beforeContact.cvSnapshots.length);

  const cvRelationship = relationships.find((row) => row.id === "ucsi-accenture");
  actionRepository.createEmployerEnquiry(candidate, {
    candidateId:CANDIDATE_ID, companyId:cvRelationship.companyId, companyName:cvRelationship.companyName,
    opportunityId:cvRelationship.id, roleTitle:"Future student opportunities", subject:"CV expression of interest",
    body:"I would like to share my CV.", sourceType:"cv_expression_of_interest", attachCurrentCv:true,
  });
  const afterShare = actionRepository.snapshot();
  assert.equal(afterShare.applications.length, 0);
  assert.equal(afterShare.cvSnapshots.length, 1);
  assert.equal(afterShare.outreachThreads.at(-1).sourceType, "cv_expression_of_interest");

  const applicationJob = getJob(APPLICATION_JOB_ID);
  const beforeApplication = actionRepository.snapshot();
  const application = actionRepository.createJobApplication(candidate, {
    candidateId:CANDIDATE_ID, jobId:applicationJob.id, companyId:applicationJob.companyId,
    companyName:applicationJob.company, roleTitle:applicationJob.title, coverNote:"Fictional application note",
    cvSnapshot:{name:"Aisha Rahman",university:"UCSI University"},
  });
  const afterApplication = actionRepository.snapshot();
  assert.equal(application.status, "Submitted");
  assert.equal(afterApplication.applications.length - beforeApplication.applications.length, 1);
  assert.equal(afterApplication.cvSnapshots.length - beforeApplication.cvSnapshots.length, 1);

  const fixtureText = JSON.stringify({
    profile:buildCanonicalProfile(),
    threads:second.outreachThreads.filter((row) => row.candidateId === CANDIDATE_ID),
    applications:second.applications.filter((row) => row.candidateId === CANDIDATE_ID),
    messages:[...second.outreachMessages, ...second.applicationMessages],
  });
  for (const term of ["Conway","University of Nottingham","CareerOS Compass","MediConsensus","hackathon history","github.com"]) {
    assert.equal(fixtureText.toLowerCase().includes(term.toLowerCase()), false, `prohibited data found: ${term}`);
  }
  assert.doesNotMatch(fixtureText, /@[a-z0-9._-]+\.[a-z]{2,}/i);

  const flowSource = source("career-workflows.js");
  assert.match(flowSource, /CV expression of interest/);
  assert.match(flowSource, /University opportunity enquiry/);
  assert.match(flowSource, /data-open-candidate-conversation/);
  assert.match(flowSource, /data-open-employer-enquiry/);
  assert.match(flowSource, /sourceType:context\.sourceType/);

  console.log("university opportunities and employer messaging passed");
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
