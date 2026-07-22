const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createInMemoryRepository } = require("../server/in-memory-careeros-repository");

console.log("=== Testing Candidate Consultation Demo Cases ===");

const faris = { id: "faris-hakim", role: "candidate", studentId: "faris-hakim" };
const repo = createInMemoryRepository();
repo.ensureGuidanceDemoFixtures();

// 1. Check Demo university source
const profile = repo.getCandidateProfile(faris);
assert.equal(profile.university, "UCSI University", "Demo Profile university must be UCSI University.");

// 2. Check Candidate Demo tickets (4 items)
const threads = repo.listThreads(faris);
const candidateTickets = threads.filter((t) => t.opportunityContext?.supportTicket?.origin === "candidate_initiated");
assert.equal(candidateTickets.length, 4, "Must have exactly 4 Candidate Demo tickets.");

const [t1, t2, t3, t4] = candidateTickets;
assert.equal(t1.title, "Choosing between Data Analytics and Software Engineering");
assert.equal(t1.status, "Advisor responded");
assert.equal(t2.title, "Which modules should I choose for a data engineering pathway?");
assert.equal(t2.status, "Under review");
assert.equal(t3.title, "How should I prepare for a summer internship?");
assert.equal(t3.status, "Follow-up scheduled");
assert.equal(t4.title, "Review my Year 3 study and career plan");
assert.equal(t4.status, "Closed");

// 3. Check University Demo messages (3 items)
const uniMessages = threads.filter((t) => t.opportunityContext?.supportTicket?.origin === "university_initiated");
assert.equal(uniMessages.length, 3, "Must have exactly 3 University Demo messages.");

const [m1, m2, m3] = uniMessages;
assert.equal(m1.title, "Accenture data and cloud internship pathway");
assert.equal(m1.opportunityContext.companyName, "Accenture");
assert.equal(m2.title, "Consider Cloud Computing next semester");
assert.equal(m3.title, "Use one project to compare data and backend roles");

// 4. Duplicate prevention
repo.ensureGuidanceDemoFixtures();
assert.equal(repo.listThreads(faris).length, 7, "Repeated ensureGuidanceDemoFixtures must not duplicate records.");

// 5. Candidate ability to reply in University message thread
const replyMessage = repo.addMessage(faris, { threadId: m1.id, body: "Thank you for recommending this pathway! I will review it.", visibility: "shared" });
assert.equal(replyMessage.body, "Thank you for recommending this pathway! I will review it.");
const updatedM1 = repo.getThread(faris, m1.id);
assert.equal(updatedM1.messages.at(-1).body, "Thank you for recommending this pathway! I will review it.");

// 6. UI workspace file inspection
const workspace = fs.readFileSync(path.join(__dirname, "..", "support-ticket-workspace.js"), "utf8");
assert.match(workspace, /Select an item to view the full conversation\./, "UI must contain neutral instruction when no item is selected.");
assert.match(workspace, /const selected = source\.find\(\(thread\) => thread\.id === selectedId\) \|\| null;/, "UI must keep item collapsed initially by returning null when no item is selected.");
assert.match(workspace, /data-support-action="contact-employer"/, "Contact employer action must exist.");
assert.match(workspace, /window\.CareerOSWorkflows\?\.contactEmployer/, "Contact employer must reuse contactEmployer workflow.");

console.log("✓ All 6 assertion suites in test-consultation-demo-cases.js passed successfully!");
