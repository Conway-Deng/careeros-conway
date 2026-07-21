const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createInMemoryRepository } = require("../server/in-memory-careeros-repository");
const { ACCESS_SCOPES } = require("../server/access-scope");

const root = path.join(__dirname, "..");
const profiles = [
  { candidateId:"faris-hakim", name:"Faris Hakim", university:"Asia Pacific University", universityId:"apu", publicEmployerProfile:true, savedByUser:true, skills:["JavaScript"] },
  { candidateId:"student-faris", name:"Faris Demo", university:"UCSI University", universityId:"ucsi", publicEmployerProfile:true, savedByUser:true, skills:["SQL"] },
];
const repo = createInMemoryRepository({
  publicProfiles:profiles,
  students:profiles.map((item) => ({ id:item.candidateId, name:item.name, universityId:item.universityId, consent:{courses:true,skills:true,experience:true,cv:true} })),
});
const candidateA = { id:"faris-hakim", role:"candidate", studentId:"faris-hakim" };
const candidateB = { id:"student-faris", role:"candidate", studentId:"student-faris" };
const employerDemo = { id:"demo-employer-operations", role:"employer", aggregateWorkspace:true };
const universityDemo = { id:"apu-career-advisor", role:"university", aggregateWorkspace:true };
const maybankScoped = { id:"maybank-user", role:"employer", accessScope:ACCESS_SCOPES.COMPANY_SCOPED, companyId:"maybank" };
const apuScoped = { id:"apu-user", role:"university", accessScope:ACCESS_SCOPES.UNIVERSITY_SCOPED, universityId:"apu" };

repo.updateCandidateProfile(candidateA, { university:"UCSI University", universityId:"ucsi" });
const apuThread = repo.createGuidanceThread(candidateB, { studentId:"student-faris", type:"Career direction", title:"UCSI direction", question:"What should I pursue?", consent:{skills:true} });
const ucsiThread = repo.createGuidanceThread(candidateA, { studentId:"faris-hakim", type:"Course selection", title:"Updated university", question:"Which module fits?", programme:"Ignored input", consent:{courses:true} });
assert.equal(ucsiThread.universityId, "ucsi", "Consultation university derives from the saved Candidate Profile");
assert.equal(repo.listThreads(universityDemo).length, 2, "Aggregate University sees all Demo consultations");
assert.equal(repo.listThreads(apuScoped).length, 0, "Future university-scoped access remains isolated");
assert.equal(repo.listThreads(candidateA).length, 1, "Candidate sees only their own consultation");
assert.throws(() => repo.getThread(candidateA, apuThread.id), /Not permitted/);
repo.addMessage(universityDemo, { threadId:ucsiThread.id, body:"Use the saved university context.", visibility:"shared" });
repo.addMessage(universityDemo, { threadId:ucsiThread.id, body:"Private advisor note.", visibility:"internal" });
assert.equal(repo.getThread(candidateA, ucsiThread.id).messages.length, 1, "Internal advisor notes remain private");
repo.updateThreadStatus(candidateA, ucsiThread.id, "Closed");
repo.updateThreadStatus(candidateA, ucsiThread.id, "Submitted");
assert.equal(repo.getThread(candidateA, ucsiThread.id).status, "Submitted", "Closed consultations can use the exposed reopen action");
assert.throws(() => repo.updateThreadStatus(candidateA, ucsiThread.id, "Advisor responded"), /Invalid status transition/);

const appA = repo.createJobApplication(candidateA, { candidateId:"faris-hakim", jobId:"job-maybank-demo", companyId:"maybank", companyName:"Maybank", roleTitle:"Engineer", cvSnapshot:{summary:"Immutable version"} });
const appB = repo.createJobApplication(candidateB, { candidateId:"student-faris", jobId:"job-cimb-demo", companyId:"cimb", companyName:"CIMB", roleTitle:"Analyst", cvSnapshot:{summary:"Second CV"} });
assert.deepEqual(repo.listApplications(employerDemo).map((row) => row.companyId).sort(), ["cimb", "maybank"]);
assert.deepEqual(repo.listApplications(maybankScoped).map((row) => row.id), [appA.id], "Future company scope remains isolated");
repo.updateCandidateProfile(candidateA, { careerSummary:"Profile changed after applying" });
assert.equal(repo.getJobApplication(candidateA, appA.id).cvSnapshot.data.summary, "Immutable version");
assert.throws(() => repo.createJobApplication(candidateA, { candidateId:"faris-hakim", jobId:"job-maybank-demo", companyId:"maybank", cvSnapshot:{} }), /Duplicate application/);

const beforeEnquiry = repo.snapshot();
const enquiryA = repo.createEmployerEnquiry(candidateA, { candidateId:"faris-hakim", companyId:"marriott", companyName:"Marriott", jobId:"job-marriott-demo", roleTitle:"Coordinator", body:"Could you share the schedule?" });
const enquiryB = repo.createEmployerEnquiry(candidateB, { candidateId:"student-faris", companyId:"accenture", companyName:"Accenture", opportunityId:"partner-opportunity-1", roleTitle:"Co-op Intern", body:"May I ask about the placement?" });
const afterEnquiry = repo.snapshot();
assert.equal(afterEnquiry.applications.length, beforeEnquiry.applications.length, "Contact employer creates no application");
assert.equal(afterEnquiry.cvSnapshots.length, beforeEnquiry.cvSnapshots.length, "Contact employer creates no CV snapshot");
assert.deepEqual(repo.listOutreach(employerDemo).filter((row) => row.recordType === "Enquiry").map((row) => row.companyId).sort(), ["accenture", "marriott"]);
assert.equal(repo.getOutreach(candidateB, enquiryB.id).opportunityId, "partner-opportunity-1");
assert.throws(() => repo.createEmployerEnquiry(candidateA, { candidateId:"faris-hakim", companyId:"marriott", jobId:"job-marriott-demo", body:"Duplicate" }), /Duplicate enquiry/);
repo.addOutreachMessage(employerDemo, { threadId:enquiryA.id, body:"The schedule is flexible.", clientMessageId:"reply-1" });
assert.throws(() => repo.addOutreachMessage(employerDemo, { threadId:enquiryA.id, body:"Duplicate", clientMessageId:"reply-1" }), /Duplicate message/);
assert.equal(repo.getOutreach(candidateA, enquiryA.id).messages.at(-1).senderRole, "employer");

const employerUi = fs.readFileSync(path.join(root, "career-workflows.js"), "utf8");
const universityUi = fs.readFileSync(path.join(root, "candidate-university-workflow.js"), "utf8");
assert.match(employerUi, /<option value="">All companies<\/option>/);
assert.match(employerUi, /employerApplications\.filter/);
assert.match(employerUi, /employerEnquiries\.filter/);
assert.match(universityUi, /"All universities"/);
assert.match(universityUi, /universityFilters\.universityId/);
assert.doesNotMatch(universityUi, /universityName:\s*"Asia Pacific University"|universityId:\s*"apu"/);

console.log("aggregate Demo access, dynamic identity, enquiry separation, and future isolation passed");
