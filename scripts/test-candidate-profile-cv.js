const assert = require("node:assert/strict");
const fs = require("node:fs");
const JSZip = require("jszip");
const { createInMemoryRepository } = require("../server/in-memory-careeros-repository");
const { buildCvSnapshot } = require("../server/candidate-profile-schema");
const { generateCandidateDocx } = require("../server/candidate-docx");

(async () => {
  const repo = createInMemoryRepository();
  const faris = { id:"faris-hakim", role:"candidate", studentId:"faris-hakim" };
  const other = { id:"other-candidate", role:"candidate", studentId:"other-candidate" };
  const seededRepo = createInMemoryRepository({ candidateProfiles:[{
    candidateId:"faris-hakim", savedByUser:false, version:7, fullName:"Faris Hakim",
    university:"Asia Pacific University", programme:"Computer Science", skills:["JavaScript"],
    experiences:[], credentials:[], publicEmployerProfile:true
  }] });
  const firstWrite = seededRepo.addCandidateExperience(faris, {
    type:"personal-project", title:"My first entry", startDate:"2026-07", visibility:"private"
  });
  assert.equal(firstWrite.fullName, "", "First user write must not expose hidden seed identity");
  assert.equal(firstWrite.version, 8);
  assert.equal(firstWrite.experiences.length, 1);

  const original = repo.getCandidateProfile(faris);
  assert.equal(original.candidateId, "faris-hakim");

  let saved = repo.updateCandidateProfile(faris, {
    fullName:"Faris Hakim", university:"UCSI University", programme:"Computer Science",
    academicStage:"Year 3", graduationYear:"2027", skills:["JavaScript","SQL"],
    publicEmployerProfile:true,
  });
  assert.equal(saved.university, "UCSI University");
  assert.equal(repo.getCandidateProfile(faris).academicStage, "Year 3");
  assert.throws(() => repo.getCandidateProfile(other), /Profile not found/);

  saved = repo.addCandidateExperience(faris, { type:"internship", organisation:"Demo Technology Lab", title:"Software Intern", startDate:"2026-06", endDate:"2026-08", summary:"Built internal tooling.", skills:["JavaScript"], visibility:"public", evidenceUrl:"https://example.test/portfolio" });
  saved = repo.addCandidateExperience(faris, { type:"research", organisation:"UCSI University", title:"Student Researcher", startDate:"2026-09", currentlyActive:true, summary:"Exploring responsible recommendation systems.", visibility:"public" });
  saved = repo.addCandidateCredential(faris, { category:"award", title:"Fictional Hackathon Finalist", issuer:"Demo Event", date:"2026-05", visibility:"public" });
  assert.equal(saved.experiences.length, 2);
  assert.equal(saved.credentials.length, 1);
  assert.throws(() => repo.addCandidateExperience(faris, { type:"internship", organisation:"Demo Technology Lab", title:"Software Intern", startDate:"2026-06" }), /Duplicate experience/);
  assert.throws(() => repo.addCandidateExperience(faris, { type:"research", title:"Bad dates", startDate:"2026-08", endDate:"2026-07" }), /End date/);
  assert.throws(() => repo.addCandidateCredential(faris, { category:"award", title:"Bad URL", evidenceUrl:"javascript:alert(1)" }), /Invalid URL/);

  const profileA = repo.getCandidateProfile(faris);
  const applicationA = repo.createJobApplication(faris, { candidateId:"faris-hakim", jobId:"job-a", companyId:"demo-company", roleTitle:"Software Intern", cvSnapshot:buildCvSnapshot(profileA) });
  repo.updateCandidateProfile(faris, { careerSummary:"Profile version B summary." });
  const profileB = repo.getCandidateProfile(faris);
  const applicationB = repo.createJobApplication(faris, { candidateId:"faris-hakim", jobId:"job-b", companyId:"demo-company", roleTitle:"Data Intern", cvSnapshot:buildCvSnapshot(profileB) });
  assert.equal(repo.getJobApplication(faris, applicationA.id).cvSnapshot.data.careerSummary, profileA.careerSummary);
  assert.equal(repo.getJobApplication(faris, applicationB.id).cvSnapshot.data.careerSummary, "Profile version B summary.");
  assert.notEqual(applicationA.cvSnapshot.data.profileVersion, applicationB.cvSnapshot.data.profileVersion);

  const buffer = await generateCandidateDocx(profileB, profileB.cvSections);
  assert.equal(buffer.subarray(0, 2).toString(), "PK");
  const archive = await JSZip.loadAsync(buffer);
  for (const required of ["[Content_Types].xml", "word/document.xml", "word/styles.xml"]) assert.ok(archive.file(required), `${required} missing`);
  const documentXml = await archive.file("word/document.xml").async("string");
  assert.match(documentXml, /Faris Hakim/);
  assert.match(documentXml, /Student Researcher/);

  const client = fs.readFileSync(require.resolve("../candidate-profile-workspace.js"), "utf8");
  const styles = fs.readFileSync(require.resolve("../styles.css"), "utf8");
  assert.doesNotMatch(client, /localStorage/);
  assert.match(styles, /body\.printing-candidate-cv/);
  assert.match(styles, /@page\s*\{\s*size:\s*A4/);
  console.log("candidate profile, CV snapshot, print, and DOCX tests passed");
})().catch((error) => { console.error(error);process.exitCode=1; });
