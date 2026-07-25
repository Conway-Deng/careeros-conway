const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const fixtureSource = fs.readFileSync(path.join(root, "data", "university-guidance-demo.js"), "utf8");
const guidanceSource = fs.readFileSync(path.join(root, "university-guidance.js"), "utf8");
const supportSource = fs.readFileSync(path.join(root, "support-ticket-workspace.js"), "utf8");
const stylesSource = fs.readFileSync(path.join(root, "styles.css"), "utf8");
const sandbox = { window:{} };

vm.runInNewContext(fixtureSource, sandbox, { filename:"data/university-guidance-demo.js" });

const students = sandbox.window.CAREEROS_DEMO_STUDENTS;
const ids = students.map((student) => student.id);
const names = students.map((student) => student.name);
const aisha = students.find((student) => student.id === "demo-ucsi-aisha-rahman");

assert.equal(students.length, new Set(ids).size, "Demo student IDs must be unique.");
assert.equal(students.length, new Set(names.map((name) => name.toLowerCase())).size, "Demo student names must be unique.");
assert.equal(names.filter((name) => name === "Aisha Rahman").length, 1, "Aisha must have one canonical fixture.");
assert.equal(aisha?.education?.university, "UCSI University");
assert.equal(aisha?.education?.programmeId, "ucsi-kuala-lumpur-bachelor-of-computer-science-honours");
assert.equal(aisha?.education?.year, 2);

assert.match(guidanceSource, /const canonicalStudent = getCanonicalDemoStudent\(candidate\);/);
assert.match(guidanceSource, /&& !canonicalStudent\)\s*\{\s*students\.push\(candidate\);/);
assert.match(guidanceSource, /candidateId && demoStudent\.id === candidateId/);
assert.match(guidanceSource, /demoScenarioId && demoStudent\.demoScenarioId === demoScenarioId/);
assert.doesNotMatch(guidanceSource, /demoStudent\.name === student\.name/);
assert.match(guidanceSource, /return getCanonicalDemoStudent\(candidate\) \|\| candidate;/);
assert.doesNotMatch(guidanceSource, /Consented cohort signals|Open Candidate response view/);
assert.doesNotMatch(guidanceSource, /Profile & CV|Academic & Career|Guidance & Contact|Development Timeline|AI & Recommendations/);
assert.equal([...guidanceSource.matchAll(/<section class="student-record-section"/g)].length, 2);
assert.match(guidanceSource, /data-open-guidance-student=.*aria-expanded=/);
assert.match(guidanceSource, /guidanceState\.selectedStudentId === studentId \? "" : studentId/);
assert.match(guidanceSource, /data-contact-guidance-student=/);
assert.match(guidanceSource, /getUniversityThreadsForStudent/);
assert.match(guidanceSource, /No recorded conversations with this student yet\./);
assert.match(guidanceSource, /Keeping a record of the student’s interests, concerns and development goals/);
assert.match(stylesSource, /\.university-student-list\s*\{\s*display:\s*grid;\s*gap:\s*10px;\s*\}/);

const referencedStudentIds = [
  ...sandbox.window.CAREEROS_UNIVERSITY_GUIDANCE_SEED.advisorNotes,
  ...sandbox.window.CAREEROS_UNIVERSITY_GUIDANCE_SEED.recommendations,
].map((record) => record.studentId);
assert.ok(referencedStudentIds.every((studentId) => ids.includes(studentId)), "Seed references must use canonical fixture IDs.");

const supportRoot = { innerHTML:"", querySelector:() => null };
const supportSandbox = {
  window:{
    CareerOSModuleNavigation:{ active:() => "guidance-inbox" },
    CareerOSGuidance:{ getStudents:() => [aisha] },
  },
  document:{
    addEventListener:() => {},
    querySelector:(selector) => selector === "#universityGuidanceApp" ? supportRoot : null,
  },
  console,
  FormData,
  CSS:{ escape:(value) => value },
};
vm.runInNewContext(supportSource, supportSandbox, { filename:"support-ticket-workspace.js" });

supportSandbox.window.CareerOSSupportTickets.setThreads([], [
  { id:"thread-old", studentId:aisha.id, title:"Course discussion", question:"Earlier guidance", createdAt:"2026-07-20T09:00:00Z" },
  { id:"thread-other", studentId:"another-student", title:"Other student", question:"Separate record", createdAt:"2026-07-25T09:00:00Z" },
  { id:"thread-new", studentId:aisha.id, title:"Career discussion", question:"Latest guidance", createdAt:"2026-07-24T09:00:00Z" },
]);
assert.deepEqual(
  Array.from(supportSandbox.window.CareerOSSupportTickets.getUniversityThreadsForStudent(aisha.id), (thread) => thread.id),
  ["thread-new", "thread-old"],
  "Student Records must use newest-first Student Support conversations for the selected stable ID.",
);

supportSandbox.window.CareerOSSupportTickets.openUniversityContact(aisha.id);
supportSandbox.window.CareerOSSupportTickets.renderUniversity();
assert.match(supportRoot.innerHTML, new RegExp(`<option value="${aisha.id}" selected>`));
assert.match(supportRoot.innerHTML, /Create university message/);

console.log("University Student Records accordion and contact checks passed.");
