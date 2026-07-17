const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const context = vm.createContext({ window: {} });
const files = [
  "data/ucsi-curricula.js",
  "data/utp-curricula.js",
  "data/apu-curricula.js",
  "data/university-employer-network.js",
  "data/university-guidance-demo.js",
];
files.forEach((file) => vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, { filename: file }));

const programmes = [
  ...(context.window.CAREEROS_UCSI_PROGRAMMES || []),
  ...(context.window.CAREEROS_UTP_PROGRAMMES || []),
  ...(context.window.CAREEROS_APU_PROGRAMMES || []),
];
const programmeById = new Map(programmes.map((programme) => [programme.programmeId, programme]));
const moduleById = new Map(programmes.flatMap((programme) => (programme.years || []).flatMap((year) =>
  (year.modules || []).map((module) => [module.moduleId, { ...module, programmeId: programme.programmeId }])
)));
const employers = context.window.CAREEROS_UNIVERSITY_EMPLOYER_NETWORK || [];
const students = context.window.CAREEROS_DEMO_STUDENTS || [];
const seed = context.window.CAREEROS_UNIVERSITY_GUIDANCE_SEED || {};
const recommendations = seed.recommendations || [];

const relationshipTypes = new Set([
  "formal-industry-partner",
  "internship-placement-network",
  "career-fair-employer",
  "recruitment-platform-employer",
  "curriculum-collaborator",
  "research-collaborator",
  "industry-training-partner",
  "officially-documented-employer",
]);
const allowedDomains = {
  ucsi: ["ucsiuniversity.edu.my"],
  utp: ["utp.edu.my"],
  apu: ["apu.edu.my"],
};

const issues = [];
function assert(condition, message) {
  if (!condition) issues.push(message);
}
function assertUnique(items, label) {
  const seen = new Set();
  items.forEach((item) => {
    assert(item.id && !seen.has(item.id), `${label} has a missing or duplicate ID: ${item.id || "(empty)"}`);
    seen.add(item.id);
  });
}

assertUnique(students, "Demo student");
assertUnique(employers, "Employer-network entry");
assertUnique(recommendations, "Recommendation");
assertUnique(seed.advisorNotes || [], "Advisor note");

const studentIds = new Set(students.map((student) => student.id));
const employerIds = new Set(employers.map((employer) => employer.id));

students.forEach((student) => {
  assert(student.demoLabel === "Demo student", `${student.id} is not clearly labelled Demo student`);
  const programme = programmeById.get(student.education?.programmeId);
  assert(Boolean(programme), `${student.id} references missing programme ${student.education?.programmeId}`);
  assert(programme?.universityId === student.education?.universityId, `${student.id} programme does not belong to its university`);
  (student.coursePlanning?.moduleSelections || []).forEach((selection) => {
    const module = moduleById.get(selection.moduleId);
    assert(Boolean(module), `${student.id} references missing module ${selection.moduleId}`);
    assert(module?.programmeId === student.education?.programmeId, `${student.id} module ${selection.moduleId} belongs to another programme`);
  });
});

employers.forEach((employer) => {
  assert(relationshipTypes.has(employer.relationshipType), `${employer.id} has invalid relationship type ${employer.relationshipType}`);
  assert(employer.sourceUrl && employer.sourceTitle && employer.evidenceSummary, `${employer.id} lacks official-source evidence`);
  try {
    const hostname = new URL(employer.sourceUrl).hostname.toLowerCase();
    assert((allowedDomains[employer.universityId] || []).some((domain) => hostname === domain || hostname.endsWith(`.${domain}`)), `${employer.id} uses unsupported source domain ${hostname}`);
  } catch {
    assert(false, `${employer.id} has an invalid source URL`);
  }
  assert(employer.verifiedAt === "2026-07-17", `${employer.id} has the wrong verification date`);
});

recommendations.forEach((recommendation) => {
  assert(studentIds.has(recommendation.studentId), `${recommendation.id} references missing student ${recommendation.studentId}`);
  if (recommendation.moduleId) {
    const module = moduleById.get(recommendation.moduleId);
    const student = students.find((item) => item.id === recommendation.studentId);
    assert(Boolean(module), `${recommendation.id} references missing module ${recommendation.moduleId}`);
    assert(module?.programmeId === student?.education?.programmeId, `${recommendation.id} recommends a module outside the student's programme`);
  }
  if (recommendation.employerNetworkId) {
    const employer = employers.find((item) => item.id === recommendation.employerNetworkId);
    const student = students.find((item) => item.id === recommendation.studentId);
    assert(employerIds.has(recommendation.employerNetworkId), `${recommendation.id} references missing employer ${recommendation.employerNetworkId}`);
    assert(employer?.universityId === student?.education?.universityId, `${recommendation.id} uses another university's employer evidence`);
  }
});

(seed.advisorNotes || []).forEach((note) => {
  assert(studentIds.has(note.studentId), `${note.id} references missing student ${note.studentId}`);
  assert(["internal-advisor-note", "shared-with-student"].includes(note.visibility), `${note.id} has invalid visibility`);
});

const frontendFiles = ["app.js", "university-guidance.js", "index.html", "data/university-employer-network.js", "data/university-guidance-demo.js"];
const frontendText = frontendFiles.map((file) => fs.readFileSync(path.join(root, file), "utf8")).join("\n");
assert(!/(?:CAREEROS_AI_API_KEY|SILICONFLOW_API_KEY)/.test(frontendText), "AI key environment name appears in frontend code");
assert(!/localStorage[^\n]*(?:api.?key|secret)/i.test(frontendText), "Frontend stores an API key or secret in localStorage");
const secretPattern = /(?:sk-[A-Za-z0-9_-]{20,}|AIza[A-Za-z0-9_-]{20,}|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----)/;
assert(!secretPattern.test(frontendText), "A possible secret appears in frontend code");
const envExample = fs.readFileSync(path.join(root, ".env.example"), "utf8");
const envValues = Object.fromEntries(envExample.split(/\r?\n/).filter(Boolean).map((line) => line.split(/=(.*)/s).slice(0, 2)));
assert(envValues.CAREEROS_AI_PROVIDER === "siliconflow", ".env.example must set CAREEROS_AI_PROVIDER=siliconflow");
assert(envValues.SILICONFLOW_API_KEY === "", ".env.example must leave SILICONFLOW_API_KEY empty");
assert(envValues.SILICONFLOW_BASE_URL === "https://api.siliconflow.cn/v1", ".env.example must set the SiliconFlow base URL");
assert(envValues.SILICONFLOW_MODEL === "Qwen/Qwen3-8B", ".env.example must set the default SiliconFlow model");

const curriculumDiff = execFileSync("git", ["diff", "--name-only", "HEAD", "--", "data/*-curricula.js"], { cwd: root, encoding: "utf8" }).trim();
assert(!curriculumDiff, `Unrelated curriculum data changed: ${curriculumDiff}`);

const report = {
  demoStudents: students.length,
  verifiedEmployerNetworkEntries: employers.length,
  seedRecommendations: recommendations.length,
  advisorNotes: (seed.advisorNotes || []).length,
  verifiedModuleReferences: students.reduce((count, student) => count + (student.coursePlanning?.moduleSelections || []).length, 0),
  issues: issues.length,
};
console.log(JSON.stringify(report));
issues.forEach((issue) => console.error(`- ${issue}`));
if (issues.length) process.exitCode = 1;
