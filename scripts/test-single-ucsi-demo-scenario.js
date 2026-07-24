const assert = require("node:assert/strict");
const { createInMemoryRepository } = require("../server/in-memory-careeros-repository");
const { loadCompleteDemoStudent } = require("../server/complete-demo-student");
const { getVerifiedGuidanceData } = require("../server/verified-guidance-data");
const { listVerifiedRelationships } = require("../server/verified-university-partners");
const {
  APPLICATION_JOB_ID,
  CANDIDATE_ID,
  COURSE_IDS,
  DEMO_SCENARIO_ID,
  DISPLAY_NAME,
  buildCanonicalProfile,
  buildConnectedFixtures,
} = require("../server/single-ucsi-demo-scenario");

const candidate = { id:CANDIDATE_ID, role:"candidate", studentId:CANDIDATE_ID };
const university = { id:"ucsi-career-advisor", role:"university", aggregateWorkspace:true, universityId:"ucsi" };
const employer = { id:"employer-aggregate", role:"employer", aggregateWorkspace:true };

function stableIds(snapshot) {
  return {
    threads:snapshot.threads.map((row) => row.id).sort(),
    messages:snapshot.messages.map((row) => row.id).sort(),
    appointments:snapshot.appointments.map((row) => row.id).sort(),
    outreach:snapshot.outreachThreads.filter((row) => row.candidateId === CANDIDATE_ID).map((row) => row.id).sort(),
    applications:snapshot.applications.filter((row) => row.studentId === CANDIDATE_ID).map((row) => row.id).sort(),
    snapshots:snapshot.cvSnapshots.filter((row) => row.candidateId === CANDIDATE_ID).map((row) => row.id).sort(),
  };
}

async function run() {
  const repository = createInMemoryRepository({
    threads:[{ id:"smoke-test-consultation", studentId:"faris-hakim", universityId:"ucsi" }],
    outreachThreads:[
      { id:"api-test-outreach", candidateId:"student-faris", companyId:"legacy-company", status:"Open" },
      { id:"real-record", candidateId:"real-candidate", companyId:"real-company", status:"Open" },
    ],
    applications:[{ id:"preview-verification-application", studentId:"demo-ucsi-daniel-lim", cvSnapshotId:"preview-verification-cv" }],
    cvSnapshots:[{ id:"preview-verification-cv", candidateId:"demo-ucsi-daniel-lim" }],
  });

  const first = await loadCompleteDemoStudent(repository, candidate);
  const firstSnapshot = repository.snapshot();
  const firstIds = stableIds(firstSnapshot);
  const firstCvSnapshot = firstSnapshot.cvSnapshots.find((row) => row.candidateId === CANDIDATE_ID);
  const second = await loadCompleteDemoStudent(repository, candidate);
  const secondSnapshot = repository.snapshot();

  assert.equal(first.profile.candidateId, CANDIDATE_ID);
  assert.equal(second.profile.candidateId, CANDIDATE_ID);
  assert.equal(second.profile.demoScenarioId, DEMO_SCENARIO_ID);
  assert.equal(second.profile.fullName, DISPLAY_NAME);
  assert.equal(second.profile.universityId, "ucsi");
  assert.equal(second.profile.university, "UCSI University");
  assert.equal(second.profile.experiences.length, 3);
  assert.equal(second.profile.credentials.length, 5);
  assert.equal(second.profile.skillInventory.length, 12);
  assert.equal(second.profile.languages.length, 3);
  assert.deepEqual(stableIds(secondSnapshot), firstIds, "reloading must update stable fixture IDs without duplicates");
  assert.deepEqual(secondSnapshot.cvSnapshots.find((row) => row.candidateId === CANDIDATE_ID), firstCvSnapshot, "the submitted CV snapshot must remain immutable");

  const moduleById = getVerifiedGuidanceData().moduleById;
  assert.deepEqual(second.profile.coursePlanning.moduleSelections.map((row) => row.moduleId), COURSE_IDS);
  assert.ok(COURSE_IDS.every((courseId) => moduleById.has(courseId)), "all Demo courses must exist in the verified catalog");

  const candidateThreads = repository.listThreads(candidate);
  const universityThreads = repository.listThreads(university);
  assert.equal(candidateThreads.length, 6);
  assert.deepEqual(universityThreads.map((row) => row.id).sort(), candidateThreads.map((row) => row.id).sort());
  assert.ok(candidateThreads.every((row) => row.studentId === CANDIDATE_ID));
  assert.equal(candidateThreads.filter((row) => row.createdBy === CANDIDATE_ID).length, 3);
  assert.equal(candidateThreads.filter((row) => row.createdBy === "ucsi-career-advisor").length, 3);

  const publicCandidates = repository.listPublicProfiles(employer);
  const universityCandidates = repository.listUniversityCandidates(university);
  assert.deepEqual(publicCandidates.map((row) => row.candidateId), [CANDIDATE_ID]);
  assert.deepEqual(universityCandidates.map((row) => row.candidateId), [CANDIDATE_ID]);

  const enquiries = repository.listOutreach(employer);
  const applications = repository.listApplications(employer);
  assert.equal(enquiries.length, 3);
  assert.ok(enquiries.every((row) => row.candidateId === CANDIDATE_ID));
  assert.deepEqual(enquiries.map((row) => row.sourceType).sort(), ["cv_expression_of_interest","public_job","university_opportunity"]);
  assert.equal(applications.length, 1);
  assert.equal(applications[0].candidateId, CANDIDATE_ID);
  assert.equal(applications[0].jobId, APPLICATION_JOB_ID);
  assert.equal(applications[0].status, "Under review");
  assert.equal(secondSnapshot.cvSnapshots.filter((row) => row.candidateId === CANDIDATE_ID).length, 2);
  assert.ok(secondSnapshot.cvSnapshots.some((row) => row.id === applications[0].cvSnapshotId));

  assert.ok(secondSnapshot.outreachThreads.some((row) => row.id === "real-record"), "non-Demo records must be preserved");
  assert.ok(!repository.listOutreach(employer).some((row) => row.candidateId !== CANDIDATE_ID));
  assert.ok(!repository.listApplications(employer).some((row) => row.candidateId !== CANDIDATE_ID));
  assert.ok(!repository.listThreads(university).some((row) => row.studentId !== CANDIDATE_ID));

  const candidatePartnerRows = listVerifiedRelationships({ universityId:"ucsi" });
  const universityPartnerRows = listVerifiedRelationships({ universityId:"ucsi" });
  assert.ok(candidatePartnerRows.length > 0, "Candidate partner information must be non-empty");
  assert.deepEqual(candidatePartnerRows, universityPartnerRows, "Candidate and University views must use the same source");
  assert.ok(candidatePartnerRows.every((row) => row.companyId && /^https:\/\//.test(row.sourceUrl)));
  const connected = buildConnectedFixtures(second.profile);
  const sourceRelationship = candidatePartnerRows.find((row) => row.id === connected.relationship.id);
  assert.equal(connected.relationship.companyId, sourceRelationship.companyId);
  assert.equal(connected.relationship.sourceUrl, sourceRelationship.sourceUrl);

  const fixtureText = JSON.stringify({ profile:buildCanonicalProfile(), connected });
  const prohibited = [
    "Conway", "Nottingham", "CareerOS Compass", "MediConsensus", "TCM", "RAG",
    "Multi-Agent", "Hackathon", "SocialFerry", "Singapore internship", "Mathematical Modelling",
  ];
  prohibited.forEach((term) => assert.equal(fixtureText.toLowerCase().includes(term.toLowerCase()), false, `fixture contains prohibited term: ${term}`));
  assert.equal(/github\.com|@[a-z0-9._-]+/i.test(fixtureText), false, "fixture must not contain an email address or GitHub handle");

  const enquiryOnlyRepository = createInMemoryRepository();
  const { candidateId, ...profileInput } = buildCanonicalProfile();
  assert.equal(candidateId, CANDIDATE_ID);
  await enquiryOnlyRepository.updateCandidateProfile(candidate, profileInput);
  const beforeEnquiry = enquiryOnlyRepository.snapshot();
  enquiryOnlyRepository.createEmployerEnquiry(candidate, {
    candidateId:CANDIDATE_ID,
    companyId:connected.relationship.companyId,
    companyName:connected.relationship.companyName,
    opportunityId:connected.relationship.id,
    roleTitle:"University opportunity",
    subject:"Question about student opportunities",
    body:"Fictional Demo enquiry about general company information.",
    sourceType:"university_opportunity",
  });
  const afterEnquiry = enquiryOnlyRepository.snapshot();
  assert.equal(afterEnquiry.applications.length, beforeEnquiry.applications.length, "an enquiry must not create an application");
  assert.equal(afterEnquiry.cvSnapshots.length, beforeEnquiry.cvSnapshots.length, "an enquiry must not create a CV snapshot");

  assert.equal(first.summary, "UCSI Demo loaded: profile, skills, courses and connected portal activity are ready.");
  console.log("single fictional UCSI Demo scenario passed");
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
