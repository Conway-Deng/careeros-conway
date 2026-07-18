const assert = require("node:assert/strict");
const network = require("../data/university-employer-network");
const {
  getVerifiedRelationship,
  isVerifiedRelationshipMatch,
  listVerifiedRelationships,
  normalizeUniversityId,
} = require("../server/verified-university-partners");

assert.equal(normalizeUniversityId("Asia Pacific University"), "apu");
assert.equal(normalizeUniversityId("APU"), "apu");
assert.equal(normalizeUniversityId("UCSI University"), "ucsi");
assert.equal(normalizeUniversityId("Universiti Teknologi PETRONAS"), "utp");
assert.equal(normalizeUniversityId("UTP"), "utp");
assert.equal(normalizeUniversityId("Other university"), "other");

for (const universityId of ["apu", "ucsi", "utp"]) {
  const rows = listVerifiedRelationships({ universityId });
  assert.ok(rows.length > 0, `${universityId} should have verified relationships`);
  assert.ok(rows.every((row) => row.universityId === universityId));
  assert.ok(rows.every((row) => row.verificationStatus === "Verified"));
  assert.ok(rows.every((row) => row.evidenceSummary && row.sourceUrl.startsWith("https://")));
  assert.ok(rows.every((row) => getVerifiedRelationship(row.id)?.id === row.id));
  assert.ok(rows.every((row) => isVerifiedRelationshipMatch(row.id, universityId, row.companyId)));
}

assert.deepEqual(listVerifiedRelationships({ universityId:"unsupported" }), []);
assert.equal(getVerifiedRelationship("invented-relationship"), null);
assert.equal(isVerifiedRelationshipMatch("invented-relationship", "apu", "invented-company"), false);
assert.equal(network.some((row) => row.status === "Open" || row.title), false, "verified relationships must not be treated as vacancies");
console.log("verified university-partner filtering passed");
