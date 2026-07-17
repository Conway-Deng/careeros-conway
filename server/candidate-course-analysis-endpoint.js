const { createUnavailableAnalysis } = require("./ai-provider");
const { getVerifiedGuidanceData } = require("./verified-guidance-data");

const SILICONFLOW_TIMEOUT_MS = 45000;
const MAX_BODY_LENGTH = 100000;

function sendJson(res, status, payload) { res.statusCode = status; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.setHeader("Cache-Control", "no-store"); res.end(JSON.stringify(payload)); }
async function readBody(req) { let raw = ""; for await (const chunk of req) { raw += chunk; if (raw.length > MAX_BODY_LENGTH) throw new Error("too large"); } return raw ? JSON.parse(raw) : {}; }
function text(value, max = 300) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function unique(values) { return [...new Set(values.filter(Boolean))]; }
function createFallback(input, courses) {
  const track = text(input.careerPreferences?.careerTrackId).toLowerCase();
  const interest = text(input.studentReflection?.interestText).toLowerCase();
  const advisorIds = new Set((input.advisorRecommendations || []).map((item) => text(item.moduleId)));
  const ranked = courses.map((course) => {
    const label = `${course.title} ${course.code || ""}`.toLowerCase();
    const career = track && label.includes(track.split("-").pop()) ? 25 : 10;
    const advisor = advisorIds.has(course.moduleId) ? 20 : 0;
    const studentInterest = interest && label.split(/\s+/).some((word) => word.length > 4 && interest.includes(word)) ? 10 : 0;
    const score = Math.min(100, career + advisor + studentInterest + 15 + 10 + 5 + 5);
    return { courseId: course.moduleId, title: course.title, score, reason: `${advisor ? "Advisor recommendation and " : ""}verified curriculum fit for the selected direction.`, recommendedTiming: `Year ${course.years?.[0] || input.year || "next"}`, careerAlignment: [track || "Exploration"], skillCoverage: [], cautions: ["Check official sequencing with an advisor."] };
  }).sort((a, b) => b.score - a.score).slice(0, 5);
  return { summary: "Verified eligible modules were ranked with the transparent local course-fit rules.", suggestedCourseIds: ranked.map((item) => item.courseId), suggestedCareerTracks: track ? [track] : [], skillGaps: [], courseReasons: ranked, sequenceAdvice: ["Prioritise official module sequencing and workload balance."], advisorRecommendationImpact: advisorIds.size ? ["Advisor recommendations influenced the score without overriding eligibility."] : [], evidence: ["Verified programme curriculum", "Student course selections and preferences"], confidence: 0.58, limitations: ["Rule-based course-fit analysis; no external AI provider was used.", "Prerequisites are not inferred where official curriculum data is absent."], provider: "rule-based-fallback", model: "", usedFallback: true };
}
function parseJson(content) { const source = text(content, 20000); const start = source.indexOf("{"); const end = source.lastIndexOf("}"); if (start < 0 || end < start) throw new Error("invalid"); return JSON.parse(source.slice(start, end + 1)); }
async function handleCandidateCourseAnalysis(req, res, config) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return sendJson(res, 405, { ok: false, message: "Method not allowed." }); }
  let body; try { body = await readBody(req); } catch { return sendJson(res, 400, { ok: false, message: "Invalid analysis request." }); }
  const data = getVerifiedGuidanceData(); const programmeId = text(body.programmeId, 180); const selected = new Set((body.courseSelections || []).filter((item) => ["Completed", "Current"].includes(item?.status)).map((item) => text(item.moduleId, 220)));
  const eligible = [...data.moduleById.values()].filter((course) => course.programmeId === programmeId && !selected.has(course.moduleId)).slice(0, 60);
  const fallback = () => sendJson(res, 200, { ok: true, mode: "demo-fallback", analysis: createFallback(body, eligible) });
  if (!(config.provider === "siliconflow" && config.apiKey && config.baseUrl) || !eligible.length) return fallback();
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), SILICONFLOW_TIMEOUT_MS);
  try {
    const payload = { model: config.model || "Qwen/Qwen3-8B", messages: [{ role: "user", content: `Return JSON only: summary, suggestedCourseIds, suggestedCareerTracks, skillGaps, courseReasons, sequenceAdvice, advisorRecommendationImpact, evidence, confidence, limitations. Rank only these verified eligible modules: ${JSON.stringify(eligible.map((course) => ({ id: course.moduleId, title: course.title, code: course.code })))}. Student context: ${JSON.stringify({ year: body.year, skills: body.skills || [], careerPreferences: body.careerPreferences || {}, studentReflection: body.studentReflection || {}, advisorRecommendations: body.advisorRecommendations || [] })}` }], temperature: 0.2, max_tokens: 1600, stream: false, enable_thinking: false };
    const response = await fetch(`${config.baseUrl.replace(/\/+$/, "")}/chat/completions`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.apiKey}` }, body: JSON.stringify(payload), signal: controller.signal });
    if (!response.ok) throw new Error("provider"); const provider = await response.json(); const model = parseJson(provider?.choices?.[0]?.message?.content);
    const allowed = new Set(eligible.map((course) => course.moduleId)); const ids = unique((model.suggestedCourseIds || []).map((id) => text(id, 220))).filter((id) => allowed.has(id));
    const byId = new Map(eligible.map((course) => [course.moduleId, course])); const reasons = (model.courseReasons || []).filter((item) => allowed.has(text(item?.courseId, 220))).slice(0, 5).map((item) => ({ ...item, courseId: text(item.courseId, 220), title: byId.get(text(item.courseId, 220))?.title || "", reason: text(item.reason), recommendedTiming: text(item.recommendedTiming), careerAlignment: Array.isArray(item.careerAlignment) ? item.careerAlignment.slice(0, 4) : [], skillCoverage: Array.isArray(item.skillCoverage) ? item.skillCoverage.slice(0, 4) : [], cautions: Array.isArray(item.cautions) ? item.cautions.slice(0, 3) : [] }));
    return sendJson(res, 200, { ok: true, mode: "siliconflow", analysis: { summary: text(model.summary, 700), suggestedCourseIds: ids, suggestedCareerTracks: Array.isArray(model.suggestedCareerTracks) ? model.suggestedCareerTracks.slice(0, 4) : [], skillGaps: Array.isArray(model.skillGaps) ? model.skillGaps.slice(0, 5) : [], courseReasons: reasons, sequenceAdvice: Array.isArray(model.sequenceAdvice) ? model.sequenceAdvice.slice(0, 5) : [], advisorRecommendationImpact: Array.isArray(model.advisorRecommendationImpact) ? model.advisorRecommendationImpact.slice(0, 4) : [], evidence: Array.isArray(model.evidence) ? model.evidence.slice(0, 5) : [], confidence: Math.max(0, Math.min(1, Number(model.confidence) || 0.5)), limitations: unique([...(Array.isArray(model.limitations) ? model.limitations.slice(0, 4) : []), "Guidance is exploratory and does not replace official academic advice."]), provider: "siliconflow", model: config.model || "Qwen/Qwen3-8B", usedFallback: false } });
  } catch { return fallback(); } finally { clearTimeout(timer); }
}
module.exports = { handleCandidateCourseAnalysis };
