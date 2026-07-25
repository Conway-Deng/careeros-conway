"use strict";

const { getVerifiedGuidanceData } = require("./verified-guidance-data");
const { requestStructuredCareerAnalysis } = require("./structured-career-ai");

const MAX_BODY_LENGTH = 100000;
const COURSE_RECOMMENDATION_MAX_TOKENS = 700;
const COURSE_RECOMMENDATION_PROMPT_MAX_BYTES = 2500;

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

function hasExactKeys(value, expected) {
  return value && typeof value === "object" && !Array.isArray(value)
    && Object.keys(value).sort().join("|") === [...expected].sort().join("|");
}

function requiredWords(value, maxWords) {
  if (typeof value !== "string") throw new Error("Invalid course recommendation text.");
  const normalized = value.trim();
  const count = normalized.split(/\s+/).filter(Boolean).length;
  if (!normalized || count > maxWords) throw new Error("Invalid course recommendation text.");
  return normalized;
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
    },
    allowedModules: verifiedModules.map((module) => module.moduleId),
    verifiedModules: verifiedModules.map((module) => ({
      moduleId: module.moduleId,
      title: text(module.title, 140),
    })),
    markedModules: [...marked.entries()].map(([moduleId, value]) => ({ moduleId, ...value })),
    interests: list(plannerState.interests, 4, 60),
    preferredIndustries: list(plannerState.preferredIndustries, 3, 50),
    preferredWorkTypes: list(plannerState.preferredWorkTypes, 3, 50),
    favouriteModules: list(plannerState.favouriteModules, 3, 70),
    dislikedModules: list(plannerState.dislikedModules, 3, 70),
    topicsToLearn: list(plannerState.topicsToLearn, 3, 70),
    careerUncertainty: text(plannerState.careerUncertainty, 100),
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
      careerFit: "Supports your course-fit and skill development direction.",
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
  const ids = evidence.verifiedModules.map((item) => item.moduleId);
  let sharedPrefix = ids[0] || "";
  while (sharedPrefix && ids.some((id) => !id.startsWith(sharedPrefix))) sharedPrefix = sharedPrefix.slice(0, -1);
  sharedPrefix = sharedPrefix.slice(0, sharedPrefix.lastIndexOf("-") + 1);
  if (sharedPrefix.length < 8) sharedPrefix = "";
  const compact = {
    n: evidence.candidateName,
    c: [evidence.selectedContext.universityId, evidence.selectedContext.programmeId, evidence.selectedContext.year],
    p: sharedPrefix,
    m: evidence.verifiedModules.map((item) => [item.moduleId.slice(sharedPrefix.length), item.title]),
    x: evidence.markedModules
      .filter((item) => evidence.allowedModules.includes(item.moduleId))
      .map((item) => [item.moduleId.slice(sharedPrefix.length), item.status, item.note]),
    i: evidence.interests,
    pi: evidence.preferredIndustries,
    pw: evidence.preferredWorkTypes,
    f: evidence.favouriteModules,
    d: evidence.dislikedModules,
    t: evidence.topicsToLearn,
    u: evidence.careerUncertainty,
    k: count,
  };
  return `Return JSON only: {"summary":"<=45 words","recommendedCourses":[{"moduleId":"full ID","priority":1,"reason":"<=30 words","careerFit":"<=20 words","evidenceToBuild":"<=20 words"}],"nextStep":"<=25 words","limitations":["<=2 short strings"]}. Return ${count === 3 ? "1-3" : count} courses with sequential priority. Valid full IDs are p + an ID suffix in m. No invented IDs, Markdown, or extra fields. Input keys: n=name,c=[university,programme,year],p=ID prefix,m=[suffix,title],x=[suffix,status,note],i=interests,pi=industries,pw=work,f=favourites,d=disliked,t=topics,u=uncertainty,k=count. Input:${JSON.stringify(compact)}`;
}

function normalizeCourseRecommendations(model, evidence, verifiedModules, count, providerModel) {
  if (!hasExactKeys(model, ["summary", "recommendedCourses", "nextStep", "limitations"])
    || !Array.isArray(model.recommendedCourses)
    || !Array.isArray(model.limitations)) throw new Error("Invalid course recommendation schema.");
  const allowed = new Set(evidence.allowedModules);
  const byId = new Map(verifiedModules.map((module) => [module.moduleId, module]));
  const rows = model.recommendedCourses;
  if (rows.length > count || rows.length > 3) throw new Error("Invalid recommendation count.");
  if (!rows.length || rows.some((item) => !allowed.has(text(item?.moduleId, 220)))) throw new Error("Unknown or missing module ID.");
  const seen = new Set();
  const recommendedCourses = rows.map((item, index) => {
    if (!hasExactKeys(item, ["moduleId", "priority", "reason", "careerFit", "evidenceToBuild"])) throw new Error("Invalid recommendation row.");
    const moduleId = text(item.moduleId, 220);
    if (seen.has(moduleId)) throw new Error("Duplicate module ID.");
    if (!Number.isInteger(item.priority) || item.priority !== index + 1) throw new Error("Invalid recommendation priority.");
    seen.add(moduleId);
    const module = byId.get(moduleId);
    return {
      moduleId,
      title: module.title,
      year: module.years?.[0] || evidence.selectedContext.year,
      sourceUrl: module.sourceUrl || "",
      sourceStatus: module.sourceStatus || "Verified official module",
      priority: index + 1,
      reason: requiredWords(item.reason, 30),
      careerFit: requiredWords(item.careerFit, 20),
      evidenceToBuild: requiredWords(item.evidenceToBuild, 20),
    };
  });
  if (model.limitations.length > 2 || model.limitations.some((item) => typeof item !== "string" || !item.trim() || item.trim().split(/\s+/).length > 20)) {
    throw new Error("Invalid course recommendation limitations.");
  }
  return {
    summary: requiredWords(model.summary, 45),
    recommendedCourses,
    nextStep: requiredWords(model.nextStep, 25),
    limitations: model.limitations.map((item) => item.trim()),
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
  const providerConfigured = config?.enabled === true
    || (config?.provider === "siliconflow" && Boolean(config?.apiKey && config?.baseUrl));
  let providerAttempted = false;
  const providerMeta = (category = "") => ({
    providerConfigured,
    providerAttempted,
    upstreamStatus: diagnostic?.upstreamStatus ?? null,
    category: category || diagnostic?.category || "",
    elapsedMs: diagnostic?.elapsedMs ?? 0,
    promptBytes: prompt ? Buffer.byteLength(prompt) : 0,
    maxTokens: COURSE_RECOMMENDATION_MAX_TOKENS,
  });
  const fallback = (category = "provider_unavailable") => sendJson(res, 200, {
    ok: true,
    resultType: "deterministic_fallback",
    fallbackUsed: true,
    analysis: baseline,
    warning: "AI analysis is temporarily unavailable.",
    providerMeta: providerMeta(category),
  });

  if (!verifiedModules.length) return fallback("no_verified_modules");
  if (!providerConfigured) return fallback("provider_unconfigured");

  prompt = buildCourseRecommendationPrompt(evidence, count);
  if (Buffer.byteLength(prompt) > COURSE_RECOMMENDATION_PROMPT_MAX_BYTES) return fallback("prompt_too_large");

  try {
    const requestAnalysis = dependencies.requestStructuredCareerAnalysis || requestStructuredCareerAnalysis;
    providerAttempted = true;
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
      analysis,
      providerMeta: {
        ...providerMeta("provider_success"),
        upstreamStatus: diagnostic?.upstreamStatus ?? 200,
      },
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
