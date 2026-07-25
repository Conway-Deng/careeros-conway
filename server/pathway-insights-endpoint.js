// Server Endpoint handler for POST /api/university/pathway-insights/analyze
const { buildPathwayEvidence } = require("./pathway-evidence-engine");
const { ALUMNI_DATASET_METADATA, ALUMNI_OUTCOME_RECORDS } = require("../data/alumni-outcomes-demo");
const { PATHWAY_COURSE_CATALOGUE, CONTROLLED_CAREER_FAMILIES } = require("../data/pathway-course-catalogue");
const { CANDIDATE_ID, DISPLAY_NAME, UNIVERSITY_ID, UNIVERSITY_NAME } = require("./single-ucsi-demo-scenario");
const { getCareerOsAiConfig } = require("./ai-provider");
const { requestStructuredCareerAnalysis } = require("./structured-career-ai");
const PATHWAY_MAX_TOKENS = 700;

const compactText = (value, length = 120) => typeof value === "string" ? value.trim().slice(0, length) : "";
const compactWords = (value, count) => compactText(String(value || ""), 500).split(/\s+/).filter(Boolean).slice(0, count).join(" ");

function buildCompactPathwayProviderInput(studentProfile, baselineReport) {
  return {
    student:{
      stage:compactText(studentProfile.academicStage, 40),
      interestTags:[
        ...studentProfile.careerPreferences.targetRoles,
        ...studentProfile.careerPreferences.preferredIndustries
      ].slice(0, 6).map((value) => compactText(value, 45))
    },
    courses:baselineReport.courseRecommendations.slice(0, 3).map((item) => ({
      courseId:item.courseId,
      evidenceTags:item.evidence.slice(0, 2).map((value) => compactText(value, 55))
    })),
    careers:baselineReport.careerOptions.slice(0, 3).map((item) => ({
      careerId:item.careerId,
      evidenceTags:item.evidence.slice(0, 2).map((value) => compactText(value, 55))
    })),
    limitations:baselineReport.limitations.slice(0, 4).map((value) => compactText(value, 100))
  };
}

function logPathwayProvider(event, values = {}) {
  console.log(JSON.stringify({
    event,
    scope:"pathway_insights",
    providerMode:values.providerMode || "",
    model:values.model || "",
    providerConfigured:values.providerConfigured === true,
    providerAttempted:values.providerAttempted === true,
    attemptCount:Number.isInteger(values.attemptCount) ? values.attemptCount : 0,
    upstreamStatus:values.upstreamStatus ?? null,
    category:values.category || "",
    safeMessage:values.safeMessage || values.category || "",
    elapsedMs:Number.isInteger(values.elapsedMs) ? values.elapsedMs : 0,
    resultType:values.resultType || "",
    fallbackUsed:values.fallbackUsed === true,
    totalPromptBytes:Number.isInteger(values.totalPromptBytes) ? values.totalPromptBytes : 0,
    maxTokens:Number.isInteger(values.maxTokens) ? values.maxTokens : 0,
    attempt:Number.isInteger(values.attempt) ? values.attempt : 0,
    providerElapsedMs:Number.isInteger(values.providerElapsedMs) ? values.providerElapsedMs : 0,
    totalElapsedMs:Number.isInteger(values.totalElapsedMs) ? values.totalElapsedMs : 0,
    timeoutTriggered:values.timeoutTriggered === true
  }));
}

function getDemoStudentProfile(studentId = CANDIDATE_ID) {
  if (studentId && studentId !== CANDIDATE_ID && studentId !== "std-001") {
    return null; // For testing 404 student not found
  }
  return {
    studentId: studentId || CANDIDATE_ID,
    fullName: DISPLAY_NAME,
    programme: "BSc (Hons) Computing & Software Engineering",
    academicStage: "Year 3",
    universityId: UNIVERSITY_ID,
    university: UNIVERSITY_NAME,
    profileVersion: 1,
    lastUpdated: "2026-07-20",
    modules: ["Data Structures & Algorithms", "Database Systems", "Software Engineering", "Web Application Development"],
    skills: ["JavaScript", "TypeScript", "Node.js", "React", "PostgreSQL", "Git", "REST APIs"],
    certifications: ["AWS Certified Cloud Practitioner"],
    projects: ["Campus CareerOS Prototype", "Microservices API Portal"],
    experiences: [
      { title: "Software Engineering Intern", organisation: "Tech Solutions Asia", duration: "3 months" }
    ],
    careerPreferences: {
      preferredIndustries: ["Technology & Software", "FinTech", "Data Analytics"],
      targetRoles: ["Software Engineer", "Full-Stack Developer", "Data Analyst"]
    },
    missingEvidenceAreas: ["Cloud Infrastructure deployment experience", "Large-scale system design"]
  };
}

function buildDeterministicBaselineReport(studentProfile, evidence) {
  return {
    overview: {
      summary: `Evidence-based baseline pathway analysis derived from ${ALUMNI_OUTCOME_RECORDS.length} anonymised alumni outcomes and current student profile records.`,
      currentStage: studentProfile.academicStage || "Year 3",
      confidence: evidence.evidenceStrength || "Medium"
    },
    courseRecommendations: evidence.courseCandidates.slice(0, 3).map((c) => ({
      courseId: c.courseId,
      title: c.title,
      reason: c.reason,
      evidence: c.evidence,
      confidence: c.confidence
    })),
    skillPriorities: evidence.skillGaps.slice(0, 4).map((skill) => ({
      skill,
      reason: `Identified as a core skill in comparable graduate outcomes for ${studentProfile.programme}.`,
      recommendedAction: `Complete practical project or certification covering ${skill}.`,
      confidence: "High"
    })),
    careerOptions: evidence.careerCandidates.slice(0, 3).map((c) => ({
      careerId: c.careerId,
      title: c.title,
      fitReason: c.fitReason,
      evidence: c.evidence,
      gaps: c.gaps,
      confidence: c.confidence
    })),
    internshipProjectDirections: [
      {
        direction: "Full-Stack & Cloud Portfolio Project",
        reason: "Aligns with top matched software engineering and technology consultant alumni outcomes.",
        nextAction: "Deploy a containerized cloud microservices application to public portfolio."
      },
      {
        direction: "Enterprise Co-op or Tech Internship",
        reason: "85% of comparable alumni completed a 3-6 month software or analytics internship before graduation.",
        nextAction: "Apply for verified internship pathways under University Partner Opportunities."
      }
    ],
    comparableAlumni: evidence.comparableOutcomes.slice(0, 5).map((a) => ({
      alumniId: a.alumniId,
      similarityScore: a.similarityScore,
      outcome: `${a.firstRole} at ${a.employerSector}`,
      comparisonReason: a.comparisonReason
    })),
    nextSteps: [
      { priority: 1, action: "Review recommended module options with academic advisor.", timeframe: "Next 2 weeks" },
      { priority: 2, action: "Address top skill gaps through targeted project work.", timeframe: "Next 1 month" },
      { priority: 3, action: "Prepare tailored CV snapshot for partner internship applications.", timeframe: "Next 6 weeks" },
      { priority: 4, action: "Schedule follow-up consultation with University Career Services.", timeframe: "Next 2 months" }
    ],
    evidenceTags: [
      ...evidence.courseCandidates.slice(0, 3).flatMap((item) => item.evidence.slice(0, 1)),
      ...evidence.careerCandidates.slice(0, 3).flatMap((item) => item.evidence.slice(0, 1))
    ].map((value) => compactText(value, 100)),
    limitations: evidence.limitations
  };
}

function validateAndSanitizeAiReport(aiReport, baselineReport) {
  if (!aiReport || typeof aiReport !== "object") return null;

  const validCourseIds = new Set(baselineReport.courseRecommendations.map((item) => item.courseId));
  const validCareerIds = new Set(baselineReport.careerOptions.map((item) => item.careerId));
  const courseReasons = Array.isArray(aiReport.courseReasons) ? aiReport.courseReasons.slice(0, 3) : null;
  const careerReasons = Array.isArray(aiReport.careerReasons) ? aiReport.careerReasons.slice(0, 3) : null;
  if (!courseReasons || !careerReasons) return null;
  if (courseReasons.some((item) => !validCourseIds.has(item?.courseId))) return null;
  if (careerReasons.some((item) => !validCareerIds.has(item?.careerId))) return null;

  const summary = compactWords(aiReport.overview?.summary, 60);
  const overallAdvice = compactWords(aiReport.overallAdvice, 50);
  if (!summary || !overallAdvice) return null;

  return {
    overview: {
      summary,
      confidence: ["High", "Medium", "Low"].includes(aiReport.overview?.confidence)
        ? aiReport.overview.confidence
        : "Medium"
    },
    courseReasons: courseReasons.map((item) => ({
      courseId:item.courseId,
      reason:compactWords(item.reason, 25)
    })).filter((item) => item.reason),
    careerReasons: careerReasons.map((item) => ({
      careerId:item.careerId,
      reason:compactWords(item.reason, 25)
    })).filter((item) => item.reason),
    overallAdvice
  };
}

function mergeAiExplanations(baselineReport, aiExplanations) {
  const courseReasons = new Map(aiExplanations.courseReasons.map((item) => [item.courseId, item.reason]));
  const careerReasons = new Map(aiExplanations.careerReasons.map((item) => [item.careerId, item.reason]));
  return {
    ...baselineReport,
    overview:{
      ...baselineReport.overview,
      summary:aiExplanations.overview.summary
    },
    courseRecommendations:baselineReport.courseRecommendations.map((item) => ({
      ...item,
      reason:courseReasons.get(item.courseId) || item.reason
    })),
    careerOptions:baselineReport.careerOptions.map((item) => ({
      ...item,
      fitReason:careerReasons.get(item.careerId) || item.fitReason
    })),
    overallAdvice:aiExplanations.overallAdvice
  };
}

async function handlePathwayInsightsAnalyze(req, res, config, dependencies = {}) {
  const routeStartedAt = Date.now();
  let body = {};
  try {
    const text = await new Promise((resolve, reject) => {
      let data = "";
      req.on("data", (chunk) => { data += chunk; });
      req.on("end", () => resolve(data));
      req.on("error", reject);
    });
    body = JSON.parse(text || "{}");
  } catch (err) {
    if (typeof res.status === "function") res.status(400);
    else res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
    const payload = JSON.stringify({ ok: false, resultType: "invalid_input", error: "Invalid JSON request body." });
    if (typeof res.json === "function") res.json(JSON.parse(payload));
    else res.end(payload);
    return true;
  }

  const { studentId, selectedScopes, expectedStudentProfileVersion, expectedAlumniDatasetVersion } = body;

  const studentProfile = getDemoStudentProfile(studentId);
  if (!studentProfile) {
    if (typeof res.status === "function") res.status(404);
    else res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
    const payload = JSON.stringify({ ok: false, resultType: "student_not_found", error: `Student '${studentId}' not found.` });
    if (typeof res.json === "function") res.json(JSON.parse(payload));
    else res.end(payload);
    return true;
  }

  if (expectedStudentProfileVersion && expectedStudentProfileVersion !== studentProfile.profileVersion) {
    if (typeof res.status === "function") res.status(409);
    else res.writeHead(409, { "Content-Type": "application/json; charset=utf-8" });
    const payload = JSON.stringify({ ok: false, resultType: "stale_version_conflict", error: "Stale student profile or dataset version. Please refresh student record." });
    if (typeof res.json === "function") res.json(JSON.parse(payload));
    else res.end(payload);
    return true;
  }

  let evidence, baselineReport;
  try {
    evidence = buildPathwayEvidence(studentProfile, ALUMNI_OUTCOME_RECORDS, PATHWAY_COURSE_CATALOGUE);
    baselineReport = buildDeterministicBaselineReport(studentProfile, evidence);
  } catch (err) {
    if (typeof res.status === "function") res.status(500);
    else res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
    const payload = JSON.stringify({ ok: false, resultType: "internal_error", error: "Failed to generate deterministic baseline report." });
    if (typeof res.json === "function") res.json(JSON.parse(payload));
    else res.end(payload);
    return true;
  }

  const compactInput = buildCompactPathwayProviderInput(studentProfile, baselineReport);
  const prompt = `Explain the supplied selections. Do not rank, add IDs, or invent evidence.
INPUT:
${JSON.stringify(compactInput)}

Return JSON only, with no Markdown or commentary.
{
  "overview": { "summary": "maximum 60 words", "confidence": "High|Medium|Low" },
  "courseReasons": [{ "courseId": "supplied_id", "reason": "maximum 25 words" }],
  "careerReasons": [{ "careerId": "supplied_id", "reason": "maximum 25 words" }],
  "overallAdvice": "maximum 50 words"
}
Return at most 3 courseReasons and 3 careerReasons. Use only supplied IDs.`;
  const totalPromptBytes = Buffer.byteLength(prompt, "utf8");

  const providerConfig = config || getCareerOsAiConfig();
  const providerConfigured = providerConfig.enabled === true
    || (providerConfig.provider === "siliconflow" && Boolean(providerConfig.apiKey && providerConfig.baseUrl));
  const providerMetadata = {
    providerMode:providerConfig.provider || "",
    model:providerConfig.model || "Qwen/Qwen3-8B",
    providerConfigured
  };
  logPathwayProvider("provider_config_resolved", {
    ...providerMetadata,
    category:providerConfigured ? "provider_configured" : "provider_unconfigured",
    safeMessage:providerConfigured ? "Provider configuration resolved." : "Provider is not configured."
  });

  let providerAttempted = false;
  let fallbackCategory = "provider_unconfigured";
  let fallbackAttemptCount = 0;
  let fallbackUpstreamStatus = null;
  let providerElapsedMs = 0;
  let providerAttemptCount = 0;
  let providerUpstreamStatus = null;
  let providerCategory = "";
  if (providerConfigured) {
    providerAttempted = true;
    const providerStartedAt = Date.now();
    logPathwayProvider("provider_attempt_started", {
      ...providerMetadata,
      providerAttempted:true,
      attemptCount:1,
      attempt:1,
      category:"provider_request_started",
      safeMessage:"Provider request started.",
      totalPromptBytes,
      maxTokens:PATHWAY_MAX_TOKENS
    });
    try {
      const requestProvider = dependencies.requestStructuredCareerAnalysis || requestStructuredCareerAnalysis;
      const report = await requestProvider({
        config:providerConfig,
        scope:"pathway_insights",
        prompt,
        maxTokens:PATHWAY_MAX_TOKENS,
        retryOnTimeout:false,
        normalize:(value) => {
          const sanitized = validateAndSanitizeAiReport(value, baselineReport);
          if (!sanitized) throw new Error("Invalid Pathway Insights schema.");
          return mergeAiExplanations(baselineReport, sanitized);
        },
        onDiagnostic:(diagnostic) => {
          providerAttemptCount = diagnostic.attempt;
          providerUpstreamStatus = diagnostic.upstreamStatus;
          providerCategory = diagnostic.category;
        },
      });
      providerElapsedMs = Math.max(0, Date.now() - providerStartedAt);
      logPathwayProvider("provider_attempt_completed", {
        ...providerMetadata,
        providerAttempted:true,
        attemptCount:providerAttemptCount || 1,
        attempt:providerAttemptCount || 1,
        upstreamStatus:providerUpstreamStatus ?? 200,
        category:providerCategory || "provider_success",
        safeMessage:"Provider request completed.",
        elapsedMs:providerElapsedMs,
        providerElapsedMs,
        totalElapsedMs:Math.max(0, Date.now() - routeStartedAt),
        totalPromptBytes,
        maxTokens:PATHWAY_MAX_TOKENS,
        resultType:"provider_success",
        fallbackUsed:false
      });
      if (typeof res.status === "function") res.status(200);
      else res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      const payload = JSON.stringify({
        ok: true,
        resultType: "provider_success",
        fallbackUsed: false,
        report,
        warning: null,
        metadata: {
          studentProfileVersion: studentProfile.profileVersion,
          alumniDatasetVersion: ALUMNI_DATASET_METADATA.datasetVersion,
          generatedAt: new Date().toISOString()
        }
      });
      if (typeof res.json === "function") res.json(JSON.parse(payload));
      else res.end(payload);
      return true;
    } catch (error) {
      providerElapsedMs = Math.max(0, Date.now() - providerStartedAt);
      fallbackCategory = typeof error?.category === "string" ? error.category : "provider_invalid_schema";
      fallbackAttemptCount = Number.isInteger(error?.attemptCount) && error.attemptCount > 0 ? error.attemptCount : providerAttemptCount || 1;
      fallbackUpstreamStatus = Number.isInteger(error?.status) ? error.status : providerUpstreamStatus;
      if (providerCategory) fallbackCategory = providerCategory;
    }
  }

  logPathwayProvider("provider_fallback_used", {
    ...providerMetadata,
    providerAttempted,
    attemptCount:fallbackAttemptCount,
    attempt:fallbackAttemptCount,
    upstreamStatus:fallbackUpstreamStatus,
    category:fallbackCategory,
    safeMessage:"Deterministic fallback used.",
    elapsedMs:providerElapsedMs,
    providerElapsedMs,
    totalElapsedMs:Math.max(0, Date.now() - routeStartedAt),
    totalPromptBytes,
    maxTokens:PATHWAY_MAX_TOKENS,
    timeoutTriggered:fallbackCategory === "provider_timeout" && fallbackUpstreamStatus === null,
    resultType:"deterministic_fallback",
    fallbackUsed:true
  });

  // Fallback to deterministic baseline report with HTTP 200
  if (typeof res.status === "function") res.status(200);
  else res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
  const payload = JSON.stringify({
    ok: true,
    resultType: "deterministic_fallback",
    fallbackUsed: true,
    report: baselineReport,
    warning: "AI narrative is temporarily unavailable. Showing the evidence-based baseline report.",
    metadata: {
      studentProfileVersion: studentProfile.profileVersion,
      alumniDatasetVersion: ALUMNI_DATASET_METADATA.datasetVersion,
      generatedAt: new Date().toISOString()
    }
  });
  if (typeof res.json === "function") res.json(JSON.parse(payload));
  else res.end(payload);
  return true;
}

module.exports = { PATHWAY_MAX_TOKENS, buildCompactPathwayProviderInput, handlePathwayInsightsAnalyze, getDemoStudentProfile, buildDeterministicBaselineReport, logPathwayProvider, validateAndSanitizeAiReport, mergeAiExplanations };
