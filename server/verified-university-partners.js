const relationships = require("../data/university-employer-network");
const { clone } = require("./careeros-data-repository");
const { slug } = require("./market-job-context");

const UNIVERSITY_NAMES = {
  apu: "Asia Pacific University (APU)",
  ucsi: "UCSI University",
  utp: "Universiti Teknologi PETRONAS (UTP)",
};

function normalizeUniversityId(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "apu" || normalized.includes("asia pacific university")) return "apu";
  if (normalized === "ucsi" || normalized.includes("ucsi university")) return "ucsi";
  if (normalized === "utp" || normalized.includes("teknologi petronas")) return "utp";
  return "other";
}

const verifiedRelationships = relationships.map((relationship) => Object.freeze({
  ...relationship,
  companyId: slug(relationship.companyName),
  universityName: UNIVERSITY_NAMES[relationship.universityId] || relationship.universityId,
  verificationStatus: "Verified",
}));
const byId = new Map(verifiedRelationships.map((relationship) => [relationship.id, relationship]));
const byUniversity = new Map(Object.keys(UNIVERSITY_NAMES).map((universityId) => [
  universityId,
  verifiedRelationships.filter((relationship) => relationship.universityId === universityId),
]));
const byCompany = new Map();
verifiedRelationships.forEach((relationship) => {
  const rows = byCompany.get(relationship.companyId) || [];
  rows.push(relationship);
  byCompany.set(relationship.companyId, rows);
});

function getVerifiedRelationship(relationshipId) {
  const relationship = byId.get(String(relationshipId || ""));
  return relationship ? clone(relationship) : null;
}

function listVerifiedRelationships(filters = {}) {
  let rows = verifiedRelationships;
  if (filters.universityId) rows = byUniversity.get(normalizeUniversityId(filters.universityId)) || [];
  if (filters.companyId) rows = (byCompany.get(String(filters.companyId)) || []).filter((row) => !filters.universityId || row.universityId === normalizeUniversityId(filters.universityId));
  return clone(rows);
}

function isVerifiedRelationshipMatch(relationshipId, universityId, companyId) {
  const relationship = byId.get(String(relationshipId || ""));
  return Boolean(relationship
    && relationship.universityId === normalizeUniversityId(universityId)
    && relationship.companyId === String(companyId || ""));
}

module.exports = {
  UNIVERSITY_NAMES,
  getVerifiedRelationship,
  isVerifiedRelationshipMatch,
  listVerifiedRelationships,
  normalizeUniversityId,
};
