// Server Endpoint handler for POST /api/university/pathway-insights/analyze
const { buildPathwayEvidence } = require("./pathway-evidence-engine");
const { ALUMNI_DATASET_METADATA, ALUMNI_OUTCOME_RECORDS } = require("../data/alumni-outcomes-demo");
const { PATHWAY_COURSE_CATALOGUE, CONTROLLED_CAREER_FAMILIES } = require("../data/pathway-course-catalogue");
const { CANDIDATE_ID, DISPLAY_NAME, UNIVERSITY_ID, UNIVERSITY_NAME } = require("./single-ucsi-demo-scenario");
const { getCareerOsAiConfig } = require("./ai-provider");
const { requestStructuredCareerAnalysis } = require("./structured-career-ai");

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
    fallbackUsed:values.fallbackUsed === true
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
    careerOptions: evidence.careerCandidates.slice(0, 4).map((c) => ({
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
    limitations: evidence.limitations
  };
}

function validateAndSanitizeAiReport(aiReport, evidence) {
  if (!aiReport || typeof aiReport !== "object") return null;

  const validCourseIds = new Set(evidence.courseCandidates.map((c) => c.courseId));
  const validCareerIds = new Set(evidence.careerCandidates.map((c) => c.careerId));
  const validAlumniIds = new Set(evidence.comparableOutcomes.map((a) => a.alumniId));

  const overview = {
    summary: String(aiReport.overview?.summary || "Pathway report derived from student evidence and alumni outcomes."),
    currentStage: String(aiReport.overview?.currentStage || "Year 3"),
    confidence: ["High", "Medium", "Low"].includes(aiReport.overview?.confidence) ? aiReport.overview.confidence : "Medium"
  };

  const courseRecommendations = Array.isArray(aiReport.courseRecommendations)
    ? aiReport.courseRecommendations
        .filter((c) => validCourseIds.has(c.courseId))
        .slice(0, 3)
        .map((c) => ({
          courseId: c.courseId,
          title: String(c.title || ""),
          reason: String(c.reason || ""),
          evidence: Array.isArray(c.evidence) ? c.evidence.map(String) : [String(c.evidence || "")],
          confidence: ["High", "Medium", "Low"].includes(c.confidence) ? c.confidence : "Medium"
        }))
    : [];

  const skillPriorities = Array.isArray(aiReport.skillPriorities)
    ? aiReport.skillPriorities.slice(0, 5).map((s) => ({
        skill: String(s.skill || ""),
        reason: String(s.reason || ""),
        recommendedAction: String(s.recommendedAction || ""),
        confidence: ["High", "Medium", "Low"].includes(s.confidence) ? s.confidence : "High"
      }))
    : [];

  const careerOptions = Array.isArray(aiReport.careerOptions)
    ? aiReport.careerOptions
        .filter((c) => validCareerIds.has(c.careerId))
        .slice(0, 4)
        .map((c) => ({
          careerId: c.careerId,
          title: String(c.title || ""),
          fitReason: String(c.fitReason || ""),
          evidence: Array.isArray(c.evidence) ? c.evidence.map(String) : [String(c.evidence || "")],
          gaps: Array.isArray(c.gaps) ? c.gaps.map(String) : [],
          confidence: ["High", "Medium", "Low"].includes(c.confidence) ? c.confidence : "Medium"
        }))
    : [];

  const internshipProjectDirections = Array.isArray(aiReport.internshipProjectDirections)
    ? aiReport.internshipProjectDirections.slice(0, 3).map((d) => ({
        direction: String(d.direction || ""),
        reason: String(d.reason || ""),
        nextAction: String(d.nextAction || "")
      }))
    : [];

  const comparableAlumni = Array.isArray(aiReport.comparableAlumni)
    ? aiReport.comparableAlumni
        .filter((a) => validAlumniIds.has(a.alumniId))
        .slice(0, 5)
        .map((a) => ({
          alumniId: a.alumniId,
          similarityScore: typeof a.similarityScore === "number" ? Math.max(0, Math.min(100, a.similarityScore)) : 75,
          outcome: String(a.outcome || ""),
          comparisonReason: String(a.comparisonReason || "")
        }))
    : [];

  const nextSteps = Array.isArray(aiReport.nextSteps)
    ? aiReport.nextSteps.slice(0, 5).map((step, idx) => ({
        priority: Number(step.priority) || idx + 1,
        action: String(step.action || ""),
        timeframe: String(step.timeframe || "")
      }))
    : [];

  if (!courseRecommendations.length || !careerOptions.length || nextSteps.length < 3) {
    return null; // Fallback if AI response failed schema constraints
  }

  return {
    overview,
    courseRecommendations,
    skillPriorities,
    careerOptions,
    internshipProjectDirections,
    comparableAlumni: comparableAlumni.length ? comparableAlumni : buildDeterministicBaselineReport(null, evidence).comparableAlumni,
    nextSteps,
    limitations: Array.isArray(aiReport.limitations) ? aiReport.limitations.map(String) : evidence.limitations
  };
}

async function handlePathwayInsightsAnalyze(req, res, config, dependencies = {}) {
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

  const prompt = `You are an expert university career services AI advisor. Analyze this student evidence package against anonymised alumni outcome data and generate a structured JSON report.
STUDENT EVIDENCE PACKAGE:
${JSON.stringify({
  studentProgramme: studentProfile.programme,
  academicStage: studentProfile.academicStage,
  skills: studentProfile.skills,
  completedModules: studentProfile.modules,
  projects: studentProfile.projects,
  skillGaps: evidence.skillGaps,
  comparableOutcomes: evidence.comparableOutcomes,
  allowedCourseCandidates: evidence.courseCandidates,
  allowedCareerCandidates: evidence.careerCandidates,
  scopes: selectedScopes || ["course", "skill", "career", "internship"]
})}

Return ONLY a JSON object matching this schema:
{
  "overview": { "summary": "string", "currentStage": "string", "confidence": "High|Medium|Low" },
  "courseRecommendations": [{ "courseId": "valid_id", "title": "string", "reason": "string", "evidence": ["string"], "confidence": "High|Medium|Low" }],
  "skillPriorities": [{ "skill": "string", "reason": "string", "recommendedAction": "string", "confidence": "High|Medium|Low" }],
  "careerOptions": [{ "careerId": "valid_id", "title": "string", "fitReason": "string", "evidence": ["string"], "gaps": ["string"], "confidence": "High|Medium|Low" }],
  "internshipProjectDirections": [{ "direction": "string", "reason": "string", "nextAction": "string" }],
  "comparableAlumni": [{ "alumniId": "valid_id", "similarityScore": number, "outcome": "string", "comparisonReason": "string" }],
  "nextSteps": [{ "priority": number, "action": "string", "timeframe": "string" }],
  "limitations": ["string"]
}`;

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
      category:"provider_request_started",
      safeMessage:"Provider request started."
    });
    try {
      const requestProvider = dependencies.requestStructuredCareerAnalysis || requestStructuredCareerAnalysis;
      const report = await requestProvider({
        config:providerConfig,
        scope:"pathway_insights",
        prompt,
        normalize:(value) => {
          const sanitized = validateAndSanitizeAiReport(value, evidence);
          if (!sanitized) throw new Error("Invalid Pathway Insights schema.");
          return sanitized;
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
        upstreamStatus:providerUpstreamStatus ?? 200,
        category:providerCategory || "provider_success",
        safeMessage:"Provider request completed.",
        elapsedMs:providerElapsedMs,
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
    upstreamStatus:fallbackUpstreamStatus,
    category:fallbackCategory,
    safeMessage:"Deterministic fallback used.",
    elapsedMs:providerElapsedMs,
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

module.exports = { handlePathwayInsightsAnalyze, getDemoStudentProfile, buildDeterministicBaselineReport, logPathwayProvider, validateAndSanitizeAiReport };
