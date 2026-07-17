const { createUnavailableAnalysis } = require("./ai-provider");
const { getVerifiedGuidanceData } = require("./verified-guidance-data");

const MAX_BODY_LENGTH = 100_000;
const MAX_ITEMS = 8;
const MAX_TEXT_LENGTH = 500;
const courseStatuses = new Set(["Completed", "Current", "Interested", "Planned", "Not interested"]);

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function limitedText(value, length = MAX_TEXT_LENGTH) {
  return typeof value === "string" ? value.trim().slice(0, length) : "";
}

function limitedList(value, itemLength = 100) {
  return unique(Array.isArray(value) ? value.map((item) => limitedText(item, itemLength)).filter(Boolean).slice(0, MAX_ITEMS) : []);
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > MAX_BODY_LENGTH) throw new Error("Request body is too large.");
  }
  return body ? JSON.parse(body) : {};
}

function sanitizeAnalysisInput(body, data) {
  const programmeId = limitedText(body.programmeId, 180);
  const programme = data.programmeById.get(programmeId);
  const universityId = programme?.universityId || "";
  const selections = [];
  const seenModuleIds = new Set();
  (Array.isArray(body.courseSelections) ? body.courseSelections : []).forEach((selection) => {
    const moduleId = limitedText(selection?.moduleId, 220);
    const module = data.moduleById.get(moduleId);
    if (!module || module.programmeId !== programmeId || seenModuleIds.has(moduleId)) return;
    seenModuleIds.add(moduleId);
    selections.push({ moduleId, status: courseStatuses.has(selection?.status) ? selection.status : "" });
  });

  const reflection = body.studentReflection || {};
  const preferences = body.careerPreferences || {};
  const consent = body.consent || {};
  return {
    consented: consent.shareWithUniversity === true,
    studentId: limitedText(body.studentId, 120),
    programmeId,
    programme: programme?.selectionLabel || programme?.officialName || limitedText(body.programme, 180),
    year: Number.isInteger(Number(body.year)) ? Number(body.year) : 0,
    universityId,
    university: programme?.university || limitedText(body.university, 180),
    courseSelections: selections,
    skills: limitedList(body.skills),
    experience: (Array.isArray(body.experience) ? body.experience : []).slice(0, MAX_ITEMS).map((item) => ({
      title: limitedText(item?.title, 160),
      description: limitedText(item?.description, 300),
      skills: limitedList(item?.skills, 80),
    })),
    studentReflection: {
      interestText: limitedText(reflection.interestText),
      personalReflection: limitedText(reflection.personalReflection),
      topicsToLearn: limitedList(reflection.topicsToLearn),
      favouriteModules: limitedList(reflection.favouriteModules),
      careerUncertainty: limitedText(reflection.careerUncertainty, 120),
    },
    careerPreferences: {
      careerFieldId: limitedText(preferences.careerFieldId, 120),
      careerTrackId: limitedText(preferences.careerTrackId, 120),
      preferredIndustries: limitedList(preferences.preferredIndustries),
      preferredWorkTypes: limitedList(preferences.preferredWorkTypes),
    },
    advisorNotes: consent.aiAnalysisConsent ? limitedList(body.advisorNotes, 400) : [],
  };
}

function createModelContext(input, data) {
  const selectedIds = new Set(input.courseSelections.map((selection) => selection.moduleId));
  const programmeCourses = [...data.moduleById.values()]
    .filter((module) => module.programmeId === input.programmeId)
    .sort((a, b) => a.title.localeCompare(b.title));
  const selectedCourses = programmeCourses.filter((module) => selectedIds.has(module.moduleId));
  const courseOptions = unique([...selectedCourses, ...programmeCourses].map((course) => course.moduleId))
    .slice(0, 60)
    .map((moduleId) => data.moduleById.get(moduleId));
  const employerOptions = [...data.employerById.values()]
    .filter((employer) => employer.universityId === input.universityId)
    .slice(0, 20);
  return {
    courseOptions,
    employerOptions,
    allowedCourseIds: new Set(courseOptions.map((course) => course.moduleId)),
    allowedEmployerIds: new Set(employerOptions.map((employer) => employer.id)),
  };
}

function createPrompt(input, context) {
  const student = {
    programme: input.programme,
    year: input.year,
    selectedOfficialCourses: input.courseSelections.map((selection) => ({
      ...selection,
      title: context.courseOptions.find((course) => course.moduleId === selection.moduleId)?.title || "",
    })),
    skills: input.skills,
    experienceSummary: input.experience,
    studentReflection: input.studentReflection,
    careerPreferences: input.careerPreferences,
    advisorNotes: input.advisorNotes,
  };
  const courses = context.courseOptions.map((course) => ({ id: course.moduleId, code: course.code, title: course.title }));
  const employers = context.employerOptions.map((employer) => ({ id: employer.id, companyName: employer.companyName, relationshipType: employer.relationshipType, relevantCareerTracks: employer.relevantCareerTracks }));
  return [
    "You provide exploratory university career guidance, never a hiring, admission, or eligibility decision.",
    "Return only a JSON object with interestThemes, suggestedCareerTracks, suggestedCourseIds, suggestedEmployerNetworkIds, evidence, confidence, and limitations.",
    "Use only IDs in the official course and employer options. Do not invent modules, employers, placements, vacancies, or guarantees. Keep arrays short and evidence-based.",
    `Consented student data: ${JSON.stringify(student)}`,
    `Official course options: ${JSON.stringify(courses)}`,
    `Official employer-network options: ${JSON.stringify(employers)}`,
  ].join("\n\n");
}

function parseModelJson(content) {
  const text = limitedText(content, 20_000).replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end < start) throw new Error("Model response did not contain JSON.");
  return JSON.parse(text.slice(start, end + 1));
}

function normalizeModelAnalysis(value, context, model) {
  const courseIds = limitedList(value?.suggestedCourseIds, 220).filter((id) => context.allowedCourseIds.has(id));
  const employerIds = limitedList(value?.suggestedEmployerNetworkIds, 220).filter((id) => context.allowedEmployerIds.has(id));
  const confidence = Number(value?.confidence);
  return {
    label: "SiliconFlow analysis",
    interestThemes: limitedList(value?.interestThemes, 120).slice(0, 4),
    suggestedCareerTracks: limitedList(value?.suggestedCareerTracks, 120).slice(0, 4),
    suggestedCourseIds: courseIds,
    suggestedEmployerNetworkIds: employerIds,
    evidence: limitedList(value?.evidence, 240).slice(0, 5),
    confidence: Number.isFinite(confidence) ? Math.max(0, Math.min(1, confidence)) : 0.5,
    limitations: unique([
      ...limitedList(value?.limitations, 240).slice(0, 4),
      "Guidance is exploratory and is not a hiring or eligibility decision.",
    ]),
    provider: "siliconflow",
    model,
  };
}

async function requestSiliconFlow(input, config, data) {
  const context = createModelContext(input, data);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch(`${config.baseUrl.replace(/\/+$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.apiKey}` },
      body: JSON.stringify({
        model: config.model || "Qwen/Qwen3-8B",
        messages: [{ role: "user", content: createPrompt(input, context) }],
        temperature: 0.2,
        max_tokens: 1600,
        stream: false,
        enable_thinking: false,
      }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("SiliconFlow request failed.");
    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;
    return normalizeModelAnalysis(parseModelJson(content), context, config.model || "Qwen/Qwen3-8B");
  } finally {
    clearTimeout(timeout);
  }
}

async function handleUniversityAnalysisRequest(req, res, config) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    sendJson(res, 405, { ok: false, message: "Method not allowed." });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { ok: false, message: "Invalid analysis request." });
    return;
  }

  const data = getVerifiedGuidanceData();
  const input = sanitizeAnalysisInput(body, data);
  if (!input.consented) {
    sendJson(res, 403, { ok: false, message: "University sharing consent is required." });
    return;
  }

  const configured = config.provider === "siliconflow" && Boolean(config.apiKey && config.baseUrl);
  if (!configured) {
    sendJson(res, 200, { ok: true, mode: "demo-fallback", analysis: createUnavailableAnalysis(input) });
    return;
  }

  try {
    const analysis = await requestSiliconFlow(input, config, data);
    sendJson(res, 200, { ok: true, mode: "siliconflow", analysis });
  } catch {
    sendJson(res, 200, { ok: true, mode: "demo-fallback", analysis: createUnavailableAnalysis(input) });
  }
}

module.exports = { handleUniversityAnalysisRequest };
