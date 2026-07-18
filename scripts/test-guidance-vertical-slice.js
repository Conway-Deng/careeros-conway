const assert = require("node:assert/strict");
const { createInMemoryRepository } = require("../server/in-memory-careeros-repository");

const faris = { id: "faris-hakim", role: "candidate", studentId: "faris-hakim" };
const apuAdvisor = { id: "apu-career-advisor", role: "university", universityId: "apu" };
const unrelatedUniversity = { id: "ucsi-career-advisor", role: "university", universityId: "ucsi" };
const employer = { id: "employer-accenture", role: "employer" };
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
console.log("guidance vertical slice passed");
