const crypto = require("node:crypto");
const referenceData = require("../data/demo-career-progression-sample.json");
const { compactMarket } = require("./student-analysis-snapshot");

const clean = (value, max = 500) => typeof value === "string" ? value.trim().slice(0, max) : "";
const list = (value, count = 30) => Array.isArray(value) ? value.slice(0, count) : [];

function syntheticReferenceSummary() {
  const examples = list(referenceData.examples, 6);
  return {
    label:referenceData.label,
    sampleSize:examples.length,
    readinessRange:examples.map((item) => Number(item.startingReadiness) || 0),
    evidencePatterns:examples.map((item) => ({
      degreeArea:clean(item.degreeArea, 80),
      studyStage:clean(item.studyStage, 40),
      skillCoverage:clean(item.skillCoverage, 100),
      projectEvidenceLevel:clean(item.projectEvidenceLevel, 80),
      internshipEvidence:clean(item.internshipEvidence, 80),
      milestones:[item.milestone6Months, item.milestone12Months, item.milestone24Months, item.milestone36Months].map((value) => clean(value, 120))
    }))
  };
}

async function buildEmployerCandidateAnalysisSnapshot(candidateId, repository, actor) {
  const profile = await repository.getPublicProfile(actor, candidateId);
  const publicExperiences = list(profile.experiences, 30).map((item) => ({
    type:clean(item.type, 60),
    title:clean(item.title, 180),
    organisation:clean(item.organisation, 180),
    summary:clean(item.summary, 500),
    responsibilities:list(item.responsibilities, 8).map((value) => clean(value, 220)),
    skills:list(item.skills, 20).map((value) => clean(value, 120)),
    outcomes:list(item.outcomes, 8).map((value) => clean(value, 220)),
    publicProof:clean(item.evidenceUrl, 500)
  }));
  const stableProfile = {
    programme:clean(profile.programme, 180),
    studyYear:clean(profile.academicStage, 80),
    graduationYear:clean(profile.graduationYear, 20),
    targetRoles:list(profile.targetRoles, 8).map((value) => clean(value, 140)),
    careerInterests:list(profile.careerInterests, 12).map((value) => clean(value, 140)),
    skills:list(profile.skillInventory, 80).map((item) => ({ name:clean(item.name, 120), proficiency:clean(item.proficiency, 40) })),
    publicExperience:publicExperiences.filter((item) => !item.type.includes("project")),
    publicProjects:publicExperiences.filter((item) => item.type.includes("project")),
    awardsAndCredentials:list(profile.credentials, 30).map((item) => ({
      category:clean(item.category, 80),
      title:clean(item.title, 180),
      issuer:clean(item.issuer, 180),
      description:clean(item.description, 300),
      publicProof:clean(item.evidenceUrl, 500)
    })),
    courses:list(profile.courses, 80).map((item) => ({ title:clean(item.title, 180), status:clean(item.status, 40) })),
    cvReadiness:{
      hasSummary:Boolean(clean(profile.careerSummary, 600)),
      experienceRecords:publicExperiences.length,
      projectRecords:publicExperiences.filter((item) => item.type.includes("project")).length,
      proofLinks:publicExperiences.filter((item) => item.publicProof).length + list(profile.credentials, 30).filter((item) => item.evidenceUrl).length
    },
    publicEvidence:publicExperiences.filter((item) => item.publicProof).map((item) => ({ title:item.title, url:item.publicProof })),
    preferences:{ workMode:clean(profile.workMode, 80), locations:list(profile.preferredLocations, 10).map((value) => clean(value, 120)) },
    marketContext:compactMarket(profile)
  };
  const { marketContext, ...profileHashData } = stableProfile;
  const profileHash = crypto.createHash("sha256").update(JSON.stringify(profileHashData)).digest("hex");
  return {
    snapshot:stableProfile,
    profileHash,
    profileUpdatedAt:profile.updatedAt || "",
    syntheticReference:syntheticReferenceSummary()
  };
}

module.exports = { buildEmployerCandidateAnalysisSnapshot, syntheticReferenceSummary };
