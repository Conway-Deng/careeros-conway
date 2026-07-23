const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { createInMemoryRepository } = require("../server/in-memory-careeros-repository");
const { COURSE_IDS, loadCompleteDemoStudent } = require("../server/complete-demo-student");
const { buildStudentAnalysisSnapshot } = require("../server/student-analysis-snapshot");
const {
  careerFallback,
  courseFallback,
  normalizeCareerCoach,
  normalizeCoursePlanner,
} = require("../server/student-analysis-endpoint");
const { SILICONFLOW_TIMEOUT_MS, parseModelJson } = require("../server/structured-career-ai");

const actor = { id:"faris-hakim", role:"candidate", studentId:"faris-hakim" };

(async () => {
  const repository = createInMemoryRepository();
  const first = await loadCompleteDemoStudent(repository, actor);
  assert.match(first.summary, /14 skills, 3 experiences, 5 credentials and 8 course records/);
  assert.equal(first.profile.fullName, "Faris Hakim");
  assert.equal(first.profile.university, "UCSI University");
  assert.equal(first.profile.skillInventory.length, 14);
  assert.equal(first.profile.languages.length, 3);
  assert.equal(first.profile.experiences.length, 3);
  assert.equal(first.profile.credentials.length, 5);
  assert.deepEqual(first.profile.coursePlanning.moduleSelections.map((item) => item.moduleId), COURSE_IDS);

  const stableIds = {
    experiences:first.profile.experiences.map((item) => item.id),
    credentials:first.profile.credentials.map((item) => item.id),
    courses:first.profile.coursePlanning.moduleSelections.map((item) => item.moduleId),
  };
  const firstSnapshot = await buildStudentAnalysisSnapshot("faris-hakim", repository);
  const second = await loadCompleteDemoStudent(repository, actor);
  assert.deepEqual(second.profile.experiences.map((item) => item.id), stableIds.experiences);
  assert.deepEqual(second.profile.credentials.map((item) => item.id), stableIds.credentials);
  assert.deepEqual(second.profile.coursePlanning.moduleSelections.map((item) => item.moduleId), stableIds.courses);
  assert.equal(new Set(stableIds.experiences).size, 3);
  assert.equal(new Set(stableIds.credentials).size, 5);

  const built = await buildStudentAnalysisSnapshot("faris-hakim", repository);
  assert.notEqual(built.hash, firstSnapshot.hash);
  for (const key of ["education","targetRoles","careerDirections","interests","skills","tools","languages","experience","projects","research","awardsAndCredentials","courses","cvReadiness","evidenceSummary","preferences","marketplace"]) {
    assert.ok(Object.hasOwn(built.snapshot, key), `snapshot is missing ${key}`);
  }
  const serialized = JSON.stringify(built.snapshot);
  for (const privateField of ["email","phone","address","advisorNotes","consultationHistory","apiKey"]) {
    assert.equal(serialized.includes(privateField), false);
  }
  assert.ok(built.allowedCourses.length > COURSE_IDS.length);
  assert.ok(built.allowedCourses.every((course) => course.courseId.startsWith("ucsi-kuala-lumpur-bachelor-of-computer-science-honours-")));

  const career = normalizeCareerCoach({
    summary:"Profile summary",
    readinessStage:"Building evidence",
    strengths:["Python"],
    priorityGaps:["Testing"],
    careerPaths:[
      {name:"Software Engineering",fitScore:78,confidence:"High",why:["Project evidence"],gaps:["Testing"],nextAction:"Build tests",trajectory:[{label:"Now",readiness:-5},{label:"3 months",readiness:120}]},
      {name:"Data Engineering",fitScore:70,confidence:"Medium",trajectory:[]},
      {name:"Backend Development",fitScore:68,confidence:"Medium",trajectory:[]},
    ],
    roadmap:[{period:"Next 30 days",actions:["One","Two","Three","Ignored"]}],
  });
  assert.equal(career.careerPaths.length, 3);
  assert.deepEqual(career.careerPaths[0].trajectory.map((item) => item.label), ["Now","3 months","6 months","9 months","12 months","Graduation"]);
  assert.ok(career.careerPaths.flatMap((item) => item.trajectory).every((item) => Number.isInteger(item.readiness) && item.readiness >= 0 && item.readiness <= 100));
  assert.equal(career.roadmap[0].actions.length, 3);

  const validCourse = built.allowedCourses[0];
  const course = normalizeCoursePlanner({
    summary:"Course summary",
    recommendations:[
      {courseId:validCourse.courseId,priority:"Take next",reason:"Relevant",skillsCovered:["Programming"],timing:"Next term",workloadNote:"Review workload"},
      {courseId:"invented-course-id",priority:"Take next",reason:"Invalid"},
    ],
    currentCoverage:[{area:"Programming",score:-1}],
    projectedCoverage:[{area:"Programming",score:140}],
    sequence:["invented-course-id",validCourse.courseId],
  }, built.allowedCourses);
  assert.deepEqual(course.recommendations.map((item) => item.courseId), [validCourse.courseId]);
  assert.deepEqual(course.sequence, [validCourse.courseId]);
  assert.equal(course.currentCoverage[0].score, 0);
  assert.equal(course.projectedCoverage[0].score, 100);

  assert.doesNotThrow(() => careerFallback(built.snapshot));
  assert.doesNotThrow(() => courseFallback(built.snapshot, built.allowedCourses, "Software Engineering"));
  assert.throws(() => parseModelJson("not valid JSON"));
  assert.equal(SILICONFLOW_TIMEOUT_MS, 45000);

  const root = path.resolve(__dirname, "..");
  const frontend = ["candidate-profile-workspace.js","career-ai-workflows.js","university-guidance.js"].map((file) => fs.readFileSync(path.join(root, file), "utf8")).join("\n");
  assert.doesNotMatch(frontend, /SILICONFLOW_API_KEY|api\.siliconflow\.cn/);
  assert.match(frontend, /\/api\/ai\/student-analysis/);
  const endpoint = fs.readFileSync(path.join(root, "server/student-analysis-endpoint.js"), "utf8");
  assert.match(endpoint, /requestStructuredCareerAnalysis/);
  const guidance = fs.readFileSync(path.join(root, "university-guidance.js"), "utf8");
  assert.match(guidance, /function addCourseToPlan[\s\S]*updateCandidateCourseSelection\(moduleId, planned\)/);

  const changed = execFileSync("git", ["diff","--name-only"], { cwd:root, encoding:"utf8" }).trim().split(/\r?\n/).filter(Boolean);
  const allowed = new Set([
    "api/ai/student-analysis.js",
    "candidate-profile-workspace.js",
    "career-ai-workflows.js",
    "scripts/test-complete-demo-ai-analysis.js",
    "server.js",
    "server/candidate-profile-api.js",
    "server/candidate-profile-schema.js",
    "server/complete-demo-student.js",
    "server/student-analysis-endpoint.js",
    "server/student-analysis-snapshot.js",
    "styles.css",
    "university-guidance.js",
  ]);
  assert.ok(changed.every((file) => allowed.has(file)), `unrelated file changed: ${changed.filter((file) => !allowed.has(file)).join(", ")}`);
  console.log("complete Demo student and AI planning tests passed");
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
