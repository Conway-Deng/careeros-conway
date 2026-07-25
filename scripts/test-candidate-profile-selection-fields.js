"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createInMemoryRepository } = require("../server/in-memory-careeros-repository");
const { defaultCandidateProfile } = require("../server/candidate-profile-schema");
const { buildCanonicalProfile } = require("../server/single-ucsi-demo-scenario");

const rootDir = path.resolve(__dirname, "..");
const source = fs.readFileSync(path.join(rootDir, "candidate-profile-workspace.js"), "utf8");
const styles = fs.readFileSync(path.join(rootDir, "styles.css"), "utf8");

assert.match(source, /const STUDY_LEVEL_OPTIONS = \[\s*"Secondary School",\s*"Foundation \/ Pre-University",\s*"Diploma",\s*"Bachelor’s Degree",\s*"Master’s Degree",\s*"Doctorate \/ PhD",\s*"Other",\s*\]/);
assert.match(source, /const ACADEMIC_STAGE_OPTIONS = \["Year 1", "Year 2", "Year 3", "Year 4\+", "Final year", "Graduated"\]/);
assert.match(source, /const WORK_MODE_OPTIONS = \["On-site", "Hybrid", "Remote", "Flexible \/ No preference"\]/);
assert.match(source, /window\.CAREEROS_UNIVERSITY_CATALOGS/);
assert.match(source, /<select id="universityInput" class="profile-standard-select">/);
assert.match(source, /selectField\("Study level","studyLevel"/);
assert.match(source, /selectField\("Academic stage","academicStage"/);
assert.match(source, /selectField\("Preferred work mode","workMode"/);
assert.match(source, /undergraduate:"Bachelor’s Degree"/);
assert.doesNotMatch(source, /setupUniversityCombobox|combobox-clear|universityDropdown|id="customUniversityInput"/);
assert.match(styles, /\.candidate-profile-workspace \.profile-standard-select/);
assert.doesNotMatch(styles, /\.combobox-clear|\.combobox-dropdown|\.custom-university-container/);

const demo = buildCanonicalProfile();
assert.equal(demo.universityId, "ucsi");
assert.equal(demo.studyLevel, "Bachelor's Degree");
assert.equal(demo.academicStage, "Year 2");
assert.equal(demo.workMode, "Hybrid");

const repository = createInMemoryRepository({ candidateProfiles:[defaultCandidateProfile({ candidateId:"faris-hakim" })] });
const actor = { id:"faris-hakim", role:"candidate", studentId:"faris-hakim" };
repository.updateCandidateProfile(actor, {
  university:"UCSI University",
  universityId:"ucsi",
  studyLevel:"Bachelor’s Degree",
  academicStage:"Year 2",
  workMode:"Hybrid",
});
const saved = repository.getCandidateProfile(actor);
assert.equal(saved.university, "UCSI University");
assert.equal(saved.universityId, "ucsi");
assert.equal(saved.studyLevel, "Bachelor’s Degree");
assert.equal(saved.academicStage, "Year 2");
assert.equal(saved.workMode, "Hybrid");

console.log("Candidate Profile selection field tests passed");
