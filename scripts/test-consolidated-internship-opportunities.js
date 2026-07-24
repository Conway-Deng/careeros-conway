const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const workspacePath = path.join(root, "partner-opportunity-workspace.js");
const dataPath = path.join(root, "data", "university-partner-opportunities.js");

const workspaceContent = fs.readFileSync(workspacePath, "utf8");
const { VERIFIED_INTERNSHIP_OPPORTUNITIES } = require(dataPath);

// 1. Verify 12 records loaded
assert.equal(VERIFIED_INTERNSHIP_OPPORTUNITIES.length, 12, "Must contain exactly 12 verified records");

// 2. Verify universities represented
const universities = new Set(VERIFIED_INTERNSHIP_OPPORTUNITIES.map(item => item.universityShortName));
assert.ok(universities.has("UCSI"), "Must contain UCSI records");
assert.ok(universities.has("APU"), "Must contain APU records");
assert.ok(universities.has("UTP"), "Must contain UTP records");

// 3. Verify no university selector or 'Demo university context'
assert.doesNotMatch(workspaceContent, /Demo university context/i, "Must not contain 'Demo university context'");
assert.doesNotMatch(workspaceContent, /data-university-partner-context/i, "Must not contain university context selector");

// 4. Verify no 'Fictional Demo' wording in University Portal opportunity view
assert.doesNotMatch(workspaceContent, /Fictional Demo/i, "Must not contain 'Fictional Demo' wording");

// 5. Verify records have non-'Open' status labels
const statusLabels = VERIFIED_INTERNSHIP_OPPORTUNITIES.map(item => item.statusLabel);
assert.ok(!statusLabels.includes("Open"), "Verified partner/fair records must not be falsely labelled 'Open'");

// 6. Verify required fields on all 12 records
VERIFIED_INTERNSHIP_OPPORTUNITIES.forEach((item) => {
  assert.ok(item.id, "Record must have id");
  assert.ok(item.title, "Record must have title");
  assert.ok(item.company, "Record must have company");
  assert.ok(item.university, "Record must have university");
  assert.ok(item.universityShortName, "Record must have universityShortName");
  assert.ok(item.opportunityType, "Record must have opportunityType");
  assert.ok(item.verificationType, "Record must have verificationType");
  assert.ok(item.statusLabel, "Record must have statusLabel");
  assert.ok(item.industry, "Record must have industry");
  assert.ok(item.relevantStudyAreas, "Record must have relevantStudyAreas");
  assert.ok(item.location, "Record must have location");
  assert.ok(item.workMode, "Record must have workMode");
  assert.ok(item.duration, "Record must have duration");
  assert.ok(item.applicationTiming, "Record must have applicationTiming");
  assert.ok(item.summary, "Record must have summary");
  assert.ok(item.evidence, "Record must have evidence");
  assert.ok(item.availabilityNote, "Record must have availabilityNote");
  assert.ok(item.sourceLabel, "Record must have sourceLabel");
  assert.ok(item.sourceUrl && item.sourceUrl.startsWith("https://"), "Record must have valid sourceUrl");
});

console.log("✓ All 12 consolidated internship opportunity tests passed successfully.");
