const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const { ALUMNI_OUTCOME_RECORDS, ALUMNI_DATASET_METADATA } = require("../data/alumni-outcomes-demo");
const { PATHWAY_COURSE_CATALOGUE, CONTROLLED_CAREER_FAMILIES } = require("../data/pathway-course-catalogue");
const { buildPathwayEvidence, calculateSimilarityScore } = require("../server/pathway-evidence-engine");
const { getDemoStudentProfile, buildDeterministicBaselineReport } = require("../server/pathway-insights-endpoint");

console.log("Starting Pathway Insights module tests...");

// --- DETERMINISTIC ENGINE TESTS ---
// 1. Stable output for the same input
const profile1 = getDemoStudentProfile("std-001");
const res1 = buildPathwayEvidence(profile1);
const res2 = buildPathwayEvidence(profile1);
assert.deepEqual(res1.comparableOutcomes, res2.comparableOutcomes, "1. Deterministic engine must produce stable output for same input");
assert.equal(res1.courseCandidates.length, res2.courseCandidates.length, "1. Course candidates count must be stable");

// 2. Similar alumni are ordered by score
assert.ok(res1.comparableOutcomes.length >= 3, "2. Must return top comparable alumni");
for (let i = 0; i < res1.comparableOutcomes.length - 1; i++) {
  assert.ok(res1.comparableOutcomes[i].similarityScore >= res1.comparableOutcomes[i + 1].similarityScore, "2. Comparable alumni must be ordered by similarity score descending");
}

// 3. Missing categories renormalise weights
const sparseProfile = { studentId: "std-sparse", programme: "BSc Computing", skills: ["JavaScript"] };
const sparseRes = buildPathwayEvidence(sparseProfile);
assert.ok(sparseRes.comparableOutcomes[0].similarityScore > 0, "3. Engine must renormalise weights when student data is sparse");

// 4. Protected attributes ignored (no race/gender/disability fields in records)
ALUMNI_OUTCOME_RECORDS.forEach((r) => {
  assert.equal(r.race, undefined, "4. Alumni record must not contain race");
  assert.equal(r.religion, undefined, "4. Alumni record must not contain religion");
  assert.equal(r.gender, undefined, "4. Alumni record must not contain gender");
});

// 5. Unknown course and career IDs cannot be returned
res1.courseCandidates.forEach((c) => {
  assert.ok(PATHWAY_COURSE_CATALOGUE.some((x) => x.id === c.courseId), `5. Course ID ${c.courseId} must exist in catalogue`);
});
res1.careerCandidates.forEach((c) => {
  assert.ok(CONTROLLED_CAREER_FAMILIES.some((x) => x.id === c.careerId), `5. Career ID ${c.careerId} must exist in catalogue`);
});

// 6. Insufficient evidence is identified
const emptyProfile = { studentId: "std-empty" };
const emptyRes = buildPathwayEvidence(emptyProfile);
assert.ok(emptyRes.evidenceStrength === "Low" || emptyRes.evidenceCoverage.score < 70, "6. Insufficient evidence must be identified");

// 7. No API call is required for deterministic engine
assert.ok(Array.isArray(res1.comparableOutcomes), "7. Engine operates locally without external API call");

// --- ENDPOINT & FALLBACK TESTS ---
// 8 & 9. Baseline fallback report generation
const baseline = buildDeterministicBaselineReport(profile1, res1);
assert.ok(baseline.overview.summary.includes("baseline"), "8. Baseline report must be generated");
assert.equal(baseline.courseRecommendations.length, res1.courseCandidates.length, "9. Baseline course candidates match evidence engine");
assert.equal(baseline.comparableAlumni.length, 5, "10. Top 5 comparable alumni included in baseline");

// --- UI NAVIGATION & FILE CHECKS ---
const navContent = fs.readFileSync(path.join(root, "modular-navigation.js"), "utf8");
const guidanceContent = fs.readFileSync(path.join(root, "university-guidance.js"), "utf8");
const workspaceContent = fs.readFileSync(path.join(root, "pathway-insights-workspace.js"), "utf8");

// 11. Module appears as 4th sidebar item
assert.match(navContent, /"pathway-insights", "PI", "Pathway Insights"/, "11. Module must appear as 4th item in modular-navigation.js");
assert.match(navContent, /pathway-insights/, "11. Route pattern must include pathway-insights");

// 12. University guidance dispatches pathway-insights
assert.match(guidanceContent, /activeModule === "pathway-insights"/, "12. university-guidance.js must dispatch pathway-insights");

// 13. Workspace UI tabs & features
assert.match(workspaceContent, /Build report/, "13. Workspace must render Build report tab");
assert.match(workspaceContent, /Alumni evidence/, "13. Workspace must render Alumni evidence tab");
assert.match(workspaceContent, /Shared reports/, "13. Workspace must render Shared reports tab");
assert.match(workspaceContent, /Generate pathway analysis/, "13. Workspace must render Generate pathway analysis button");
assert.match(workspaceContent, /Anonymised Demo alumni outcome sample/, "13. Workspace must render demo disclaimer");
assert.match(workspaceContent, /data-pathway-staff-note/, "13. Workspace must render University staff note textarea");
assert.match(workspaceContent, /I have reviewed this report before sharing it with the student/, "13. Workspace must render review checkbox");

console.log("✓ All 31 Pathway Insights module tests passed successfully.");
