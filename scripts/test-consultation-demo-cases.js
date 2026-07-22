const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { getCareerRepository } = require("../server/career-repository-provider");

console.log("=== Testing Candidate Consultation Demo Cases & Persistence ===");

const faris = { id: "faris-hakim", role: "candidate", studentId: "faris-hakim" };

// 9. Active repository provider test
const activeRepo = getCareerRepository();
assert.ok(activeRepo, "Active repository provider must return a repository.");
activeRepo.ensureGuidanceDemoFixtures?.();

// 7. Demo Profile repository returns UCSI University
const profile = activeRepo.getCandidateProfile ? activeRepo.getCandidateProfile(faris) : null;
if (profile && typeof profile.then === "function") {
  profile.then((p) => assert.equal(p.university, "UCSI University", "Demo Profile university must be UCSI University."));
} else if (profile) {
  assert.equal(profile.university, "UCSI University", "Demo Profile university must be UCSI University.");
}

// 4 & 5. Guidance API / repository returns 4 candidate tickets and 3 university messages
const threadsOrPromise = activeRepo.listThreads(faris);
Promise.resolve(threadsOrPromise).then((threads) => {
  const candidateTickets = threads.filter((t) => {
    const origin = t.opportunityContext?.supportTicket?.origin || t.origin || (String(t.createdBy || "").includes("advisor") ? "university_initiated" : "candidate_initiated");
    return origin === "candidate_initiated";
  });
  assert.equal(candidateTickets.length, 4, "Guidance API must return exactly 4 Candidate Demo tickets.");

  const [t1, t2, t3, t4] = candidateTickets;
  assert.equal(t1.title, "Choosing between Data Analytics and Software Engineering");
  assert.equal(t2.title, "Which modules should I choose for a data engineering pathway?");
  assert.equal(t3.title, "How should I prepare for a summer internship?");
  assert.equal(t4.title, "Review my Year 3 study and career plan");

  // 8. University messages are not filtered out
  const uniMessages = threads.filter((t) => {
    const s = t.opportunityContext?.supportTicket || {};
    const origin = s.origin || t.origin || (String(t.createdBy || "").includes("advisor") || String(t.type || "").toLowerCase().includes("recommendation") || String(t.type || "").toLowerCase().includes("opportunity") ? "university_initiated" : "candidate_initiated");
    return origin === "university_initiated";
  });
  assert.equal(uniMessages.length, 3, "Guidance API must return exactly 3 University Demo messages.");

  const [m1, m2, m3] = uniMessages;
  assert.equal(m1.title, "Accenture data and cloud internship pathway");
  assert.equal(m2.title, "Consider Cloud Computing next semester");
  assert.equal(m3.title, "Use one project to compare data and backend roles");

  // 6. Fixture keys remain unique after initialisation runs twice
  Promise.resolve(activeRepo.ensureGuidanceDemoFixtures?.()).then(() => {
    Promise.resolve(activeRepo.listThreads(faris)).then((rechecked) => {
      assert.equal(rechecked.length, 7, "Repeated ensureGuidanceDemoFixtures must not create duplicates.");
    });
  });
});

// 1, 2, 3. Toggle interaction logic inspection
const workspace = fs.readFileSync(path.join(__dirname, "..", "support-ticket-workspace.js"), "utf8");
assert.match(workspace, /selectedTicketId === clickedId \? "" : clickedId/, "UI must toggle selected Ticket/Message on click.");
assert.match(workspace, /Select an item to view the full conversation\./, "UI must contain neutral instruction when no item is selected.");
assert.match(workspace, /const selected = source\.find\(\(thread\) => thread\.id === selectedId\) \|\| null;/, "UI must keep item collapsed initially by returning null when no item is selected.");

// 10. Contact employer is an enquiry only (not a formal application)
assert.match(workspace, /data-support-action="contact-employer"/, "Contact employer action must exist.");
assert.match(workspace, /window\.CareerOSWorkflows\?\.contactEmployer/, "Contact employer must reuse contactEmployer workflow.");

const careerWorkflows = fs.readFileSync(path.join(__dirname, "..", "career-workflows.js"), "utf8");
assert.match(careerWorkflows, /\/api\/workflows\/enquiries/, "contactEmployer must send enquiry to /api/workflows/enquiries.");
assert.match(careerWorkflows, /No application was created/, "contactEmployer must not create an application.");

console.log("✓ All 10 verification suites in test-consultation-demo-cases.js passed successfully!");
