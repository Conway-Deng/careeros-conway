const configuredProvider = String(process.env.CAREEROS_AI_PROVIDER || "").trim();
const configuredModel = String(process.env.CAREEROS_AI_MODEL || "").trim();
const hasConfiguredKey = Boolean(String(process.env.CAREEROS_AI_API_KEY || "").trim());

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function getAiProviderStatus() {
  // External adapters are intentionally not enabled in this local prototype.
  return {
    status: "Not configured",
    connected: false,
    providerConfigured: Boolean(configuredProvider && configuredModel && hasConfiguredKey),
  };
}

function analyzeStudentCareerProfile(input = {}) {
  const reflection = [
    input.studentReflection?.interestText,
    input.studentReflection?.personalReflection,
    ...(input.studentReflection?.topicsToLearn || []),
  ].join(" ").toLowerCase();
  const skills = (input.skills || []).map((skill) => String(skill));
  const selectedCourses = input.courseSelections || [];
  const themes = [];
  const tracks = [];

  if (/database|data|sql|analytics|pipeline/.test(reflection) || skills.some((skill) => /sql|data|python/i.test(skill))) {
    themes.push("Data systems");
    tracks.push(/pipeline|backend|database/.test(reflection) ? "Data Engineering" : "Data Analytics");
  }
  if (/security|cyber|threat|network/.test(reflection) || skills.some((skill) => /security|linux|network/i.test(skill))) {
    themes.push("Secure systems");
    tracks.push("Cybersecurity");
  }
  if (/software|backend|programming|developer/.test(reflection) || skills.some((skill) => /java|software|git/i.test(skill))) {
    themes.push("Software delivery");
    tracks.push("Software Engineering");
  }
  if (/finance|accounting|bank|risk|audit/.test(reflection) || skills.some((skill) => /finance|accounting|excel/i.test(skill))) {
    themes.push("Financial analysis");
    tracks.push("Risk Management");
  }
  if (/\benergy\b|petroleum|production|\bwell\b/.test(reflection) || skills.some((skill) => /petroleum|energy systems|well logging/i.test(skill))) {
    themes.push("Energy systems");
    tracks.push("Energy Systems");
  }

  const suggestedCourseIds = selectedCourses
    .filter((selection) => ["Interested", "Planned"].includes(selection.status))
    .map((selection) => selection.moduleId);
  const evidence = unique([
    skills.length ? `${skills.slice(0, 4).join(", ")} skills` : "",
    selectedCourses.length ? `${selectedCourses.length} shared course selections` : "",
    input.experience?.length ? `${input.experience.length} experience records` : "",
    input.advisorNotes?.length ? `${input.advisorNotes.length} consented advisor notes` : "",
  ]);

  return {
    interestThemes: unique(themes).slice(0, 4),
    suggestedCareerTracks: unique(tracks).slice(0, 4),
    suggestedCourseIds,
    suggestedEmployerNetworkIds: [],
    evidence,
    confidence: Math.min(0.78, 0.38 + evidence.length * 0.08 + unique(themes).length * 0.06),
    limitations: [
      "Local rule-based fallback; no external AI provider was called.",
      "Guidance is exploratory and must not be used for hiring or eligibility decisions.",
    ],
  };
}

module.exports = { analyzeStudentCareerProfile, getAiProviderStatus };
