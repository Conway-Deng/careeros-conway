const {
  CANDIDATE_ID,
  COURSE_IDS,
  DEMO_SCENARIO_ID,
  DEMO_VERSION,
  PROGRAMME_ID,
  buildCanonicalProfile,
  buildConnectedFixtures,
} = require("./single-ucsi-demo-scenario");

function comparable(profile) {
  const keys = [
    "profileSource", "fictionalDemo", "demoScenarioId", "demoFixtureVersion",
    "fullName", "university", "universityId", "programme", "studyLevel",
    "academicStage", "graduationYear", "targetRoles", "careerFields",
    "careerInterests", "preferredIndustries", "preferredLocations", "workMode",
    "workModePreferences", "internshipAvailability", "skillInventory",
    "languages", "careerSummary", "publicEmployerProfile", "experiences",
    "credentials", "coursePlanning", "cvSections",
  ];
  return Object.fromEntries(keys.map((key) => [key, profile?.[key]]));
}

async function loadCompleteDemoStudent(repository, actor, confirmReplace = false) {
  if (actor?.studentId !== CANDIDATE_ID) throw Object.assign(new Error("Demo Candidate is not permitted."), { code:"FORBIDDEN" });
  const current = await repository.getCandidateProfile(actor);
  if (current.savedByUser === true && !(current.fictionalDemo === true && current.profileSource === "demo")) {
    throw Object.assign(new Error("A non-Demo Candidate profile cannot be replaced."), { code:"NON_DEMO_PROFILE" });
  }
  const fixture = buildCanonicalProfile();
  const changedDemo = current.savedByUser === true
    && current.fictionalDemo === true
    && current.profileSource === "demo"
    && JSON.stringify(comparable(current)) !== JSON.stringify(comparable(fixture));
  if (changedDemo && !confirmReplace) {
    throw Object.assign(new Error("Confirm replacement of manually changed Demo information."), { code:"CONFIRM_REPLACE" });
  }
  const { candidateId:fixtureCandidateId, ...profileInput } = fixture;
  if (fixtureCandidateId !== CANDIDATE_ID) throw new Error("Canonical Demo Candidate ID is invalid.");
  const profile = await repository.updateCandidateProfile(actor, profileInput);
  const connected = buildConnectedFixtures(profile);
  if (typeof repository.initializeSingleUcsiDemoScenario !== "function") {
    throw Object.assign(new Error("Connected Demo storage is unavailable."), { code:"SERVER_SYNC_NOT_CONFIGURED" });
  }
  const activity = await repository.initializeSingleUcsiDemoScenario(actor, connected);
  return {
    profile,
    activity,
    summary:"UCSI Demo loaded: profile, skills, courses and connected portal activity are ready.",
  };
}

module.exports = {
  CANDIDATE_ID,
  COURSE_IDS,
  DEMO_SCENARIO_ID,
  DEMO_VERSION,
  PROGRAMME_ID,
  buildCompleteDemoProfile:buildCanonicalProfile,
  loadCompleteDemoStudent,
};
