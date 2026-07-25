const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const fixtureSource = fs.readFileSync(path.join(root, "data", "university-guidance-demo.js"), "utf8");
const guidanceSource = fs.readFileSync(path.join(root, "university-guidance.js"), "utf8");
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

const referencedStudentIds = [
  ...sandbox.window.CAREEROS_UNIVERSITY_GUIDANCE_SEED.advisorNotes,
  ...sandbox.window.CAREEROS_UNIVERSITY_GUIDANCE_SEED.recommendations,
].map((record) => record.studentId);
assert.ok(referencedStudentIds.every((studentId) => ids.includes(studentId)), "Seed references must use canonical fixture IDs.");

console.log("University Student Records identity checks passed.");
