"use strict";

const { getVerifiedGuidanceData } = require("./verified-guidance-data");
const { requestStructuredCareerAnalysis } = require("./structured-career-ai");

const MAX_BODY_LENGTH = 100000;
const COURSE_RECOMMENDATION_MAX_TOKENS = 700;
const COURSE_RECOMMENDATION_PROMPT_MAX_BYTES = 1500;

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

async function readBody(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > MAX_BODY_LENGTH) throw new Error("too large");
  }
  return raw ? JSON.parse(raw) : {};
}

function text(value, max = 300) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function words(value, maxWords) {
  return text(value, 1000).split(/\s+/).filter(Boolean).slice(0, maxWords).join(" ");
}

function list(value, maxItems = 8, maxLength = 100) {
  return Array.isArray(value)
    ? value.map((item) => text(item, maxLength)).filter(Boolean).slice(0, maxItems)
    : [];
}

function recommendationCount(value) {
  const count = Number(value);
  return Number.isInteger(count) && count >= 1 && count <= 3 ? count : 3;
}

function moduleSearchText(module) {
  return `${module.title || ""} ${module.code || ""}`.toLowerCase();
}

function buildCourseRecommendationEvidence(plannerState, verifiedModules) {
  const marked = new Map((plannerState.markedModules || []).map((item) => [
    text(item?.moduleId, 220),
    { status: text(item?.status, 40), note: text(item?.note, 120) },
  ]));
  const signals = [
    ...list(plannerState.interests, 4),
    ...list(plannerState.favouriteModules, 4),
    ...list(plannerState.topicsToLearn, 4),
    text(plannerState.targetCareerTrack, 100),
    text(plannerState.careerUncertainty, 100),
  ].filter(Boolean);
  const terms = [...new Set(signals
    .join(" ")
    .toLowerCase()
    .split(/[^a-z0-9+#.]+/)
    .filter((term) => term.length >= 4))];
  const disliked = list(plannerState.dislikedModules, 4).map((item) => item.toLowerCase());

  const deterministicCandidates = verifiedModules
    .filter((module) => {
      const status = marked.get(module.moduleId)?.status;
      return !["Completed", "Current", "Not interested"].includes(status);
    })
    .map((module) => {
      const searchable = moduleSearchText(module);
      const matchedTags = terms.filter((term) => searchable.includes(term)).slice(0, 4);
      const mark = marked.get(module.moduleId);
      let score = matchedTags.length * 10;
      if (["Interested", "Planned"].includes(mark?.status)) score += 18;
      if (mark?.note) score += 6;
      if (disliked.some((term) => searchable.includes(term))) score -= 30;
      return {
        moduleId: module.moduleId,
        title: module.title,
        score,
        matchedTags,
        status: mark?.status || "",
        note: mark?.note || "",
      };
    })
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, 4);

  return {
    candidateName: text(plannerState.candidateName, 80),
    selectedContext: {
      universityId: text(plannerState.universityId, 100),
      programmeId: text(plannerState.programmeId, 180),
      year: Number(plannerState.year) || 0,
      careerFieldId: text(plannerState.careerFieldId, 120),
      careerTrackId: text(plannerState.careerTrackId, 120),
      planningGoal: text(plannerState.planningGoal, 120),
    },
    allowedModules: verifiedModules.map((module) => module.moduleId),
    markedModules: [...marked.entries()].map(([moduleId, value]) => ({ moduleId, ...value })),
    interests: signals.slice(0, 8),
    targetCareerTrack: text(plannerState.targetCareerTrack, 100),
    deterministicCandidates,
    limitations: [
      "Only verified modules in the current programme and year are considered.",
      "Official prerequisites and scheduling still need advisor confirmation.",
    ],
  };
}

function buildBaselineRecommendations(evidence, verifiedModules, count) {
  const byId = new Map(verifiedModules.map((module) => [module.moduleId, module]));
  const recommendedCourses = evidence.deterministicCandidates.slice(0, count).map((candidate, index) => {
    const module = byId.get(candidate.moduleId);
    const signal = candidate.matchedTags.length ? candidate.matchedTags.join(", ") : "the selected programme and year";
    return {
      moduleId: candidate.moduleId,
      title: module.title,
      year: module.years?.[0] || evidence.selectedContext.year,
      sourceUrl: module.sourceUrl || "",
      sourceStatus: module.sourceStatus || "Verified official module",
      priority: index + 1,
      reason: `This verified module aligns with ${signal}.`,
      careerFit: evidence.targetCareerTrack
        ? `Supports exploration of ${evidence.targetCareerTrack}.`
        : "Supports the selected course-planning direction.",
      evidenceToBuild: "Complete a practical assignment or portfolio artefact.",
    };
  });
  return {
    summary: recommendedCourses.length
      ? "These verified modules offer the clearest evidence-based fit for the current plan."
      : "No uncompleted verified modules are available for recommendation in the current selection.",
    recommendedCourses,
    nextStep: recommendedCourses.length
      ? "Review module sequencing and workload with your programme advisor."
      : "Change the current selection or ask an advisor about verified module availability.",
    limitations: evidence.limitations.slice(0, 2),
    provider: "rule-based-fallback",
    model: "",
  };
}

function buildCourseRecommendationPrompt(evidence, count) {
  const compact = {
    context: {
      year: evidence.selectedContext.year,
      careerTrack: evidence.targetCareerTrack,
      goal: evidence.selectedContext.planningGoal,
    },
    interests: evidence.interests.slice(0, 6),
    candidates: evidence.deterministicCandidates.map((item) => ({
      moduleId: item.moduleId,
      title: item.title,
      tags: item.matchedTags,
      status: item.status,
      note: item.note,
    })),
    count,
    limitations: evidence.limitations,
  };
  return `Choose and explain only from candidates. Return JSON only:
{"summary":"max 50 words","recommendedCourses":[{"moduleId":"allowed ID","priority":1,"reason":"max 35 words","careerFit":"max 25 words","evidenceToBuild":"max 25 words"}],"nextStep":"max 30 words","limitations":["max 2 short strings"]}
Return ${count === 3 ? "1 to 3" : count} course recommendation${count === 1 ? "" : "s"}. Priorities must start at 1. No invented IDs or titles.
Input:${JSON.stringify(compact)}`;
}

function normalizeCourseRecommendations(model, evidence, verifiedModules, count, providerModel) {
  if (!model || typeof model !== "object" || !Array.isArray(model.recommendedCourses)) throw new Error("Invalid course recommendation schema.");
  const allowed = new Set(evidence.deterministicCandidates.map((item) => item.moduleId));
  const byId = new Map(verifiedModules.map((module) => [module.moduleId, module]));
  const rows = model.recommendedCourses.slice(0, count);
  if (!rows.length || rows.some((item) => !allowed.has(text(item?.moduleId, 220)))) throw new Error("Unknown or missing module ID.");
  const seen = new Set();
  const recommendedCourses = rows.map((item, index) => {
    const moduleId = text(item.moduleId, 220);
    if (seen.has(moduleId)) throw new Error("Duplicate module ID.");
    seen.add(moduleId);
    const module = byId.get(moduleId);
    return {
      moduleId,
      title: module.title,
      year: module.years?.[0] || evidence.selectedContext.year,
      sourceUrl: module.sourceUrl || "",
      sourceStatus: module.sourceStatus || "Verified official module",
      priority: index + 1,
      reason: words(item.reason, 35),
      careerFit: words(item.careerFit, 25),
      evidenceToBuild: words(item.evidenceToBuild, 25),
    };
  });
  if (recommendedCourses.some((item) => !item.reason || !item.careerFit || !item.evidenceToBuild)) throw new Error("Missing recommendation explanation.");
  return {
    summary: words(model.summary, 50),
    recommendedCourses,
    nextStep: words(model.nextStep, 30),
    limitations: list(model.limitations, 2, 160),
    provider: "siliconflow",
    model: providerModel,
  };
}

function getVerifiedModules(body, data) {
  const programmeId = text(body.programmeId, 180);
  const year = Number(body.year);
  const requested = new Set(list(body.allowedModuleIds, 100, 220));
  return [...data.moduleById.values()].filter((module) => (
    module.programmeId === programmeId
    && module.years?.includes(year)
    && requested.has(module.moduleId)
  ));
}

async function handleCandidateCourseAnalysis(req, res, config, dependencies = {}) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { ok: false, message: "Method not allowed." });
  }
  let body;
  try { body = await readBody(req); }
  catch { return sendJson(res, 400, { ok: false, message: "Invalid analysis request." }); }

  const data = (dependencies.getVerifiedGuidanceData || getVerifiedGuidanceData)();
  const verifiedModules = getVerifiedModules(body, data);
  const count = recommendationCount(body.recommendationCount);
  const evidence = buildCourseRecommendationEvidence(body, verifiedModules);
  const baseline = buildBaselineRecommendations(evidence, verifiedModules, count);
  let diagnostic = null;
  let prompt = "";
  const fallback = (category = "provider_unavailable") => sendJson(res, 200, {
    ok: true,
    resultType: "deterministic_fallback",
    fallbackUsed: true,
    category,
    providerStatus: diagnostic?.upstreamStatus ?? null,
    providerElapsedMs: diagnostic?.elapsedMs ?? null,
    promptBytes: prompt ? Buffer.byteLength(prompt) : 0,
    analysis: baseline,
  });

  if (!verifiedModules.length) return fallback("no_verified_modules");
  if (!(config.provider === "siliconflow" && config.apiKey && config.baseUrl)) return fallback();

  prompt = buildCourseRecommendationPrompt(evidence, count);
  if (Buffer.byteLength(prompt) > COURSE_RECOMMENDATION_PROMPT_MAX_BYTES) return fallback("prompt_too_large");

  try {
    const requestAnalysis = dependencies.requestStructuredCareerAnalysis || requestStructuredCareerAnalysis;
    const analysis = await requestAnalysis({
      config,
      scope: "candidate_course_analysis",
      prompt,
      maxTokens: COURSE_RECOMMENDATION_MAX_TOKENS,
      maxAttempts: 1,
      retryOnTimeout: false,
      onDiagnostic: (value) => { diagnostic = value; },
      normalize: (model, providerModel) => normalizeCourseRecommendations(model, evidence, verifiedModules, count, providerModel),
    });
    return sendJson(res, 200, {
      ok: true,
      resultType: "provider_success",
      fallbackUsed: false,
      providerStatus: diagnostic?.upstreamStatus ?? 200,
      providerElapsedMs: diagnostic?.elapsedMs ?? null,
      promptBytes: Buffer.byteLength(prompt),
      analysis,
    });
  } catch (error) {
    return fallback(error?.category || "provider_unavailable");
  }
}

module.exports = {
  COURSE_RECOMMENDATION_MAX_TOKENS,
  COURSE_RECOMMENDATION_PROMPT_MAX_BYTES,
  buildBaselineRecommendations,
  buildCourseRecommendationEvidence,
  buildCourseRecommendationPrompt,
  handleCandidateCourseAnalysis,
  normalizeCourseRecommendations,
};
