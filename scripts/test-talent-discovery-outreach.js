const assert = require("node:assert/strict");
const fs = require("node:fs");
const { createInMemoryRepository } = require("../server/in-memory-careeros-repository");
const { buildCvSnapshot } = require("../server/candidate-profile-schema");
const { matches } = require("../server/connected-workflows-api");
const { getCompanyContexts, getJob, validJobForCompany } = require("../server/market-job-context");
const { ACCESS_SCOPES } = require("../server/access-scope");

const repo = createInMemoryRepository();
const faris = { id:"faris-hakim", role:"candidate", studentId:"faris-hakim" };
const workspace = { id:"demo-employer-operations", role:"employer", aggregateWorkspace:true };
const contexts = getCompanyContexts();
assert.ok(contexts.length > 1);
const firstCompany = contexts[0];
const secondCompany = contexts.find((item) => item.id !== firstCompany.id);
const employer = { id:"company-user-1", role:"employer", accessScope:ACCESS_SCOPES.COMPANY_SCOPED, companyId:firstCompany.id };
const unrelated = { id:"company-user-2", role:"employer", accessScope:ACCESS_SCOPES.COMPANY_SCOPED, companyId:secondCompany.id };

assert.equal(repo.listPublicProfiles(workspace).length, 0, "Untouched seed profiles must not appear in Employer discovery");
repo.updateCandidateProfile(faris, { fullName:"Faris Hakim", university:"Asia Pacific University", universityId:"apu", careerFields:["Software Engineering"], skills:["JavaScript","SQL"], age:"21", salaryGoal:"MYR 4,000", publicSalaryGoal:false, publicEmployerProfile:false });
assert.equal(repo.listPublicProfiles(workspace).length, 0);
assert.throws(() => repo.getPublicProfile(workspace, "faris-hakim"), /unavailable/);
repo.setCandidateVisibility(faris, true);
repo.addCandidateExperience(faris, { type:"internship", title:"Public Intern", organisation:"Demo Lab", visibility:"public" });
repo.addCandidateExperience(faris, { type:"research", title:"Private Research", organisation:"Private Lab", visibility:"private" });
repo.addCandidateCredential(faris, { category:"award", title:"Public Award", visibility:"public" });
repo.addCandidateCredential(faris, { category:"certification", title:"Private Certificate", visibility:"private" });

const publicProfile = repo.getPublicProfile(workspace, "faris-hakim");
assert.equal(publicProfile.candidateId, "faris-hakim");
assert.equal(Object.hasOwn(publicProfile, "age"), false);
assert.equal(publicProfile.salaryGoal, "");
assert.deepEqual(publicProfile.experiences.map((item) => item.title), ["Public Intern"]);
assert.deepEqual(publicProfile.credentials.map((item) => item.title), ["Public Award"]);
for (const forbidden of ["email","phone","address","advisorNotes","applications"]) assert.equal(Object.hasOwn(publicProfile, forbidden), false);
assert.equal(matches(publicProfile, new URLSearchParams({skill:"JavaScript",university:"Asia Pacific",careerField:"Software"})), true);
assert.equal(matches(publicProfile, new URLSearchParams({skill:"COBOL"})), false);

const job = require("../data/market-jobs.json").map((item) => getJob(item.id)).find((item) => item.companyId === firstCompany.id);
assert.ok(job);
assert.equal(validJobForCompany(job.id, firstCompany.id), true);
assert.equal(validJobForCompany(job.id, secondCompany.id), false);
const outreach = repo.createOutreach(employer, { candidateId:"faris-hakim", companyId:firstCompany.id, jobId:job.id, subject:"Review this role", body:"Please review this existing job." });
assert.equal(repo.listApplications(faris).length, 0, "Outreach must not create an application");
assert.equal(repo.listOutreach(faris)[0].jobId, job.id);
assert.equal(repo.listOutreach(workspace).length, 1, "Aggregate Demo employer sees all demo-company records");
assert.equal(repo.listOutreach(unrelated).length, 0);
assert.throws(() => repo.getOutreach(unrelated, outreach.id));
repo.addOutreachMessage(faris, { threadId:outreach.id, body:"Thanks, I am interested." });
assert.equal(repo.listOutreach(employer)[0].messages.at(-1).senderRole, "candidate");
assert.throws(() => repo.addOutreachMessage(unrelated, { threadId:outreach.id, body:"Cross-company access" }));
repo.updateOutreach(faris, outreach.id, "save-job");
assert.equal(repo.getOutreach(faris, outreach.id).savedJob, true);

const snapshot = buildCvSnapshot(repo.getCandidateProfile(faris));
const application = repo.createJobApplication(faris, { candidateId:"faris-hakim", jobId:job.id, companyId:firstCompany.id, roleTitle:job.title, cvSnapshot:snapshot });
assert.equal(application.jobId, job.id);
assert.equal(repo.getJobApplication(employer, application.id).cvSnapshot.data.profileVersion, snapshot.profileVersion);
repo.updateOutreach(faris, outreach.id, "dismiss");
assert.equal(repo.getOutreach(faris, outreach.id).status, "Dismissed");

const client = fs.readFileSync(require.resolve("../talent-discovery-workspace.js"), "utf8");
assert.doesNotMatch(client, /localStorage/);
assert.match(client, /setTimeout\(loadDiscovery,250\)/);
assert.match(client, /AbortController/);
console.log("public profile discovery, company isolation, outreach, invitation, and response tests passed");
