const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createInMemoryRepository } = require("../server/in-memory-careeros-repository");

const faris = { id: "faris-hakim", role: "candidate", studentId: "faris-hakim" };
const apuAdvisor = { id: "apu-career-advisor", role: "university", universityId: "apu" };
const unrelatedUniversity = { id: "ucsi-career-advisor", role: "university", universityId: "ucsi" };
const employer = { id: "employer-accenture", role: "employer" };
const aggregateAdvisor = { id:"apu-career-advisor", role:"university", aggregateWorkspace:true };
const repo = createInMemoryRepository();

const request = repo.createGuidanceThread(faris, {
  id: "faris-guidance-request",
  studentId: "faris-hakim",
  type: "Career direction",
  title: "Software engineering career direction",
  question: "Which next steps should I prioritise?",
  programme: "Computer Science",
  year: "2",
  consent: { courses: true, skills: true, experience: true, preferences: true },
  opportunityContext: { supportTicket:{origin:"candidate_initiated", category:"Career advice", department:"Career Services", reference:"CS-2026-0014"} },
});
assert.equal(request.status, "Submitted");
assert.equal(repo.listThreads(faris).length, 1);
assert.equal(repo.listThreads(apuAdvisor).length, 1);
assert.equal(repo.listThreads(unrelatedUniversity).length, 0);
assert.throws(() => repo.getThread(unrelatedUniversity, request.id));
assert.throws(() => repo.getThread(employer, request.id));
repo.addMessage(apuAdvisor, { threadId: request.id, body: "Build one deployable portfolio project and book a review.", visibility: "shared" });
repo.updateThreadStatus(apuAdvisor, request.id, "Under review");
repo.updateThreadStatus(apuAdvisor, request.id, "Advisor responded");
const candidateView = repo.getThread(faris, request.id);
assert.equal(candidateView.status, "Advisor responded");
assert.equal(candidateView.messages[0].body, "Build one deployable portfolio project and book a review.");
assert.equal(repo.getThread(faris, request.id).messages.length, 1);

const universityMessage = repo.createGuidanceThread(aggregateAdvisor, {
  id:"university-course-message",
  studentId:"faris-hakim",
  type:"Course recommendation",
  title:"Consider Cloud Computing",
  question:"This module supports backend and infrastructure interests.",
  opportunityContext:{courseId:"demo-cloud",courseTitle:"Cloud Computing",supportTicket:{origin:"university_initiated",category:"Course recommendation",messageType:"Course recommendation",department:"Course Advice Centre",reference:"CA-2026-0015"}},
});
repo.updateGuidanceAssignment(aggregateAdvisor, universityMessage.id, {department:"Course Advice Centre",assignedStaffId:"course-advisor",assignedStaffName:"Course Advisor"});
repo.addMessage(faris, {threadId:universityMessage.id,body:"Can we discuss the module sequence?",visibility:"shared"});
const connectedMessage = repo.getThread(aggregateAdvisor, universityMessage.id);
assert.equal(connectedMessage.opportunityContext.supportTicket.origin,"university_initiated");
assert.equal(connectedMessage.opportunityContext.supportTicket.department,"Course Advice Centre");
assert.equal(connectedMessage.assignedAdvisor,"Course Advisor");
assert.equal(connectedMessage.messages.at(-1).senderRole,"candidate");

repo.ensureGuidanceDemoFixtures();
const demoThreads = repo.snapshot().threads.filter((thread) => thread.id.startsWith("demo-ticket-"));
assert.equal(demoThreads.filter((thread) => thread.opportunityContext.supportTicket.origin === "candidate_initiated").length,4);
assert.equal(demoThreads.filter((thread) => thread.opportunityContext.supportTicket.origin === "university_initiated").length,3);

const workspace = fs.readFileSync(path.join(__dirname,"..","support-ticket-workspace.js"),"utf8");
assert.match(workspace,/New request/);
assert.match(workspace,/My tickets/);
assert.match(workspace,/University messages/);
assert.match(workspace,/reference\(thread\)/);
assert.match(workspace,/CareerOSWorkflows\?\.contactEmployer/);
assert.doesNotMatch(workspace,/applyJob/);
assert.doesNotMatch(workspace,/candidateRecommendationInbox|candidateConsultationRecommendationsTab/);
console.log("guidance vertical slice passed");
