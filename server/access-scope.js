const ACCESS_SCOPES = Object.freeze({
  CANDIDATE_OWNED: "candidate-owned",
  AGGREGATE_DEMO: "aggregate-demo",
  COMPANY_SCOPED: "company-scoped",
  UNIVERSITY_SCOPED: "university-scoped",
});

const { CANDIDATE_ID } = require("./single-ucsi-demo-scenario");
const DEMO_CANDIDATE_IDS = new Set([CANDIDATE_ID]);
const DEMO_UNIVERSITY_ACTOR_IDS = new Set([
  "apu-career-advisor",
  "ucsi-career-advisor",
  "utp-career-advisor",
]);

function normalizeAccessActor(value) {
  if (!value || typeof value !== "object") return value;
  if (value.accessScope) return value;
  if (value.role === "candidate") return { ...value, accessScope: ACCESS_SCOPES.CANDIDATE_OWNED };
  if (value.role === "employer") {
    return {
      ...value,
      accessScope: value.aggregateWorkspace || !value.companyId
        ? ACCESS_SCOPES.AGGREGATE_DEMO
        : ACCESS_SCOPES.COMPANY_SCOPED,
    };
  }
  if (value.role === "university") {
    return {
      ...value,
      accessScope: value.aggregateWorkspace || !value.universityId
        ? ACCESS_SCOPES.AGGREGATE_DEMO
        : ACCESS_SCOPES.UNIVERSITY_SCOPED,
    };
  }
  return value;
}

function demoActorFromRequest(req) {
  const role = String(req.headers["x-careeros-demo-role"] || "");
  const id = String(req.headers["x-careeros-demo-id"] || "");
  if (role === "candidate" && id === CANDIDATE_ID) {
    return { id, role, studentId: id, accessScope: ACCESS_SCOPES.CANDIDATE_OWNED };
  }
  if (role === "employer" && id === "demo-employer-operations") {
    return {
      id,
      role,
      accessScope: ACCESS_SCOPES.AGGREGATE_DEMO,
      aggregateWorkspace: true,
      displayCompanyId: String(req.headers["x-careeros-company-id"] || ""),
    };
  }
  if (role === "university" && DEMO_UNIVERSITY_ACTOR_IDS.has(id)) {
    return {
      id,
      role,
      accessScope: ACCESS_SCOPES.AGGREGATE_DEMO,
      aggregateWorkspace: true,
      displayUniversityId: String(req.headers["x-careeros-university-id"] || ""),
    };
  }
  return null;
}

function isAggregateDemo(actor) {
  return normalizeAccessActor(actor)?.accessScope === ACCESS_SCOPES.AGGREGATE_DEMO;
}

function canAccessCompany(actor, companyId) {
  const scoped = normalizeAccessActor(actor);
  return scoped?.role === "employer" && (
    scoped.accessScope === ACCESS_SCOPES.AGGREGATE_DEMO
    || scoped.accessScope === ACCESS_SCOPES.COMPANY_SCOPED && scoped.companyId === companyId
  );
}

function canAccessUniversity(actor, universityId) {
  const scoped = normalizeAccessActor(actor);
  return scoped?.role === "university" && (
    scoped.accessScope === ACCESS_SCOPES.AGGREGATE_DEMO
    || scoped.accessScope === ACCESS_SCOPES.UNIVERSITY_SCOPED && scoped.universityId === universityId
  );
}

function canAccessCandidate(actor, candidateId, universityId = "") {
  const scoped = normalizeAccessActor(actor);
  if (scoped?.role === "candidate") return scoped.studentId === candidateId;
  if (scoped?.role === "university") return canAccessUniversity(scoped, universityId);
  return false;
}

function isDemoCandidateId(candidateId) {
  return DEMO_CANDIDATE_IDS.has(String(candidateId || ""));
}

module.exports = {
  ACCESS_SCOPES,
  canAccessCandidate,
  canAccessCompany,
  canAccessUniversity,
  demoActorFromRequest,
  isAggregateDemo,
  isDemoCandidateId,
  normalizeAccessActor,
};
