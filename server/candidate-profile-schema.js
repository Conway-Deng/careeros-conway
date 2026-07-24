const { clone } = require("./careeros-data-repository");
const {
  CAREEROS_CANDIDATE_SKILL_CATEGORIES,
  CAREEROS_SKILL_PROFICIENCIES,
  CAREEROS_LANGUAGE_PROFICIENCIES,
  findCandidateSkill,
} = require("../data/candidate-skills-catalog");
const { CANDIDATE_ID, DISPLAY_NAME, UNIVERSITY_ID, UNIVERSITY_NAME } = require("./single-ucsi-demo-scenario");

const EXPERIENCE_TYPES = new Set(["internship", "employment", "research", "university-project", "personal-project", "volunteering", "leadership"]);
const CREDENTIAL_CATEGORIES = new Set(["award", "competition", "scholarship", "certification", "online-course", "academic-achievement", "language-credential"]);
const VISIBILITY = new Set(["public", "private"]);
const SKILL_KINDS = new Set(["skill", "programming-language", "tool-platform"]);
const SKILL_PROFICIENCIES = new Set(CAREEROS_SKILL_PROFICIENCIES.map((item) => item.id));
const LANGUAGE_PROFICIENCIES = new Set(CAREEROS_LANGUAGE_PROFICIENCIES.map((item) => item.id));
const SKILL_CATEGORIES = new Map(CAREEROS_CANDIDATE_SKILL_CATEGORIES.map((item) => [item.id, item.label]));

function validation(message) { throw Object.assign(new Error(message), { code:"VALIDATION" }); }
function text(value, max, required = false) {
  const result = typeof value === "string" ? value.trim().slice(0, max) : "";
  if (required && !result) validation("A required field is missing.");
  return result;
}
function list(value, max = 100, count = 30) {
  return [...new Set(Array.isArray(value) ? value.map((item) => text(item, max)).filter(Boolean).slice(0, count) : [])];
}
function url(value) {
  const result = text(value, 500);
  if (!result) return "";
  try { const parsed = new URL(result); if (!["http:", "https:"].includes(parsed.protocol)) validation("Invalid URL."); }
  catch { validation("Invalid URL."); }
  return result;
}
function month(value) {
  const result = text(value, 7);
  if (result && !/^\d{4}-(0[1-9]|1[0-2])$/.test(result)) validation("Invalid date.");
  return result;
}
function visibility(value) { return VISIBILITY.has(value) ? value : "private"; }
function slug(value) { return text(value, 120).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

function sanitizeSkillInventory(value, rejectDuplicates = false) {
  const records = Array.isArray(value) ? value.slice(0, 100) : [];
  const seen = new Set();
  return records.map((raw) => {
    const input = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : { name:raw };
    const catalog = findCandidateSkill(input.id) || findCandidateSkill(input.name);
    const name = text(catalog?.name || input.name, 120, true);
    const duplicateKey = name.toLowerCase();
    if (seen.has(duplicateKey)) {
      if (rejectDuplicates) validation("That skill or tool is already in the Profile.");
      return null;
    }
    seen.add(duplicateKey);
    const categoryId = catalog?.categoryId || text(input.categoryId, 80, true);
    const categoryLabel = SKILL_CATEGORIES.get(categoryId);
    if (!categoryLabel) validation("Invalid skill or tool category.");
    const kind = catalog?.kind || text(input.kind, 40, true);
    if (!SKILL_KINDS.has(kind)) validation("Invalid skill or tool type.");
    const proficiency = SKILL_PROFICIENCIES.has(input.proficiency) ? input.proficiency : "familiar";
    return {
      id:catalog?.id || text(input.id, 120) || "custom-" + slug(name),
      name,
      categoryId,
      categoryLabel,
      kind,
      proficiency,
      visibility:visibility(input.visibility)
    };
  }).filter(Boolean);
}

function inventoryFromLegacy(skills, tools) {
  const records = [];
  for (const [values, fallbackKind] of [[skills, "skill"], [tools, "tool-platform"]]) {
    for (const name of list(values, 120, 100)) {
      const catalog = findCandidateSkill(name);
      records.push({
        id:catalog?.id || "custom-" + slug(name),
        name:catalog?.name || name,
        categoryId:catalog?.categoryId || (fallbackKind === "tool-platform" ? "software-engineering" : "professional-skills"),
        categoryLabel:catalog?.categoryLabel || (fallbackKind === "tool-platform" ? "Software Engineering & Development" : "Professional Skills"),
        kind:catalog?.kind || fallbackKind,
        proficiency:"familiar",
        visibility:"public"
      });
    }
  }
  return sanitizeSkillInventory(records, false);
}

function sanitizeLanguages(value, rejectDuplicates = false) {
  const records = Array.isArray(value) ? value.slice(0, 30) : [];
  const seen = new Set();
  return records.map((raw) => {
    const legacy = typeof raw === "string";
    const input = legacy ? { name:raw, proficiency:"working-proficiency", visibility:"public" } : raw;
    const name = text(input?.name || input?.label, 100, true);
    const duplicateKey = name.toLowerCase();
    if (seen.has(duplicateKey)) {
      if (rejectDuplicates) validation("That language is already in the Profile.");
      return null;
    }
    seen.add(duplicateKey);
    return {
      id:text(input?.id, 120) || "language-" + slug(name),
      name,
      proficiency:LANGUAGE_PROFICIENCIES.has(input?.proficiency) ? input.proficiency : "working-proficiency",
      visibility:visibility(input?.visibility)
    };
  }).filter(Boolean);
}

function skillNames(inventory, includeTools = true) {
  return inventory.filter((item) => includeTools || item.kind !== "tool-platform").map((item) => item.name);
}

function normalizeCandidateProfile(input = {}) {
  const hasStructuredInventory = Array.isArray(input.skillInventory);
  const skillInventory = hasStructuredInventory
    ? sanitizeSkillInventory(input.skillInventory, false)
    : inventoryFromLegacy(input.skills, input.tools);
  const languages = sanitizeLanguages(input.languages, false);
  return {
    ...input,
    skillInventory,
    languages,
    skills:skillNames(skillInventory, false),
    tools:skillInventory.filter((item) => item.kind === "tool-platform").map((item) => item.name)
  };
}

function sanitizeCoursePlanning(value = {}) {
  const input = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const allowedStatuses = new Set(["Completed", "Current", "Planned", "Interested"]);
  const seen = new Set();
  const moduleSelections = (Array.isArray(input.moduleSelections) ? input.moduleSelections : []).slice(0, 80).map((item) => {
    const moduleId = text(item?.moduleId, 220, true);
    if (seen.has(moduleId)) return null;
    seen.add(moduleId);
    return { moduleId, status:allowedStatuses.has(item?.status) ? item.status : "Planned", note:text(item?.note, 300) };
  }).filter(Boolean);
  return {
    universityId:text(input.universityId, 80),
    programmeId:text(input.programmeId, 220),
    year:text(input.year, 20),
    moduleSelections
  };
}

function defaultCandidateProfile(input = {}) {
  const isDemoCandidate = input.candidateId === CANDIDATE_ID || input.fictionalDemo === true;
  return normalizeCandidateProfile({
    candidateId:input.candidateId || CANDIDATE_ID,
    fictionalDemo:input.fictionalDemo === true || isDemoCandidate,
    savedByUser:input.savedByUser === true,
    profileSource:input.profileSource === "demo" ? "demo" : "user",
    fullName:input.fullName || input.name || (isDemoCandidate ? DISPLAY_NAME : ""),
    university:input.university || (isDemoCandidate ? UNIVERSITY_NAME : ""),
    universityId:input.universityId || (isDemoCandidate ? UNIVERSITY_ID : ""),
    programme:input.programme || (isDemoCandidate ? "Computer Science" : ""),
    studyLevel:input.studyLevel || (isDemoCandidate ? "Bachelor's Degree" : ""),
    academicStage:input.academicStage || input.studyStage || (isDemoCandidate ? "Year 2" : ""),
    graduationYear:input.graduationYear || "",
    age:input.age || "",
    careerFields:clone(input.careerFields || []),
    targetRoles:clone(input.targetRoles || []),
    careerInterests:clone(input.careerInterests || input.careerFields || []),
    preferredIndustries:clone(input.preferredIndustries || []),
    preferredLocations:clone(input.preferredLocations || []),
    workMode:input.workMode || "",
    workModePreferences:clone(input.workModePreferences || (input.workMode ? [input.workMode] : [])),
    internshipAvailability:input.internshipAvailability || "",
    skillInventory:Array.isArray(input.skillInventory) ? clone(input.skillInventory) : undefined,
    skills:clone(input.skills || []),
    tools:clone(input.tools || []),
    languages:clone(input.languages || []),
    careerSummary:input.careerSummary || "",
    salaryGoal:input.salaryGoal || "",
    publicSalaryGoal:Boolean(input.publicSalaryGoal),
    publicEmployerProfile:input.publicEmployerProfile === true,
    experiences:clone(input.experiences || []),
    credentials:clone(input.credentials || []),
    coursePlanning:sanitizeCoursePlanning(input.coursePlanning),
    demoScenarioId:input.demoScenarioId || "",
    demoFixtureVersion:input.demoFixtureVersion || "",
    cvSections:{ experience:true, research:true, projects:true, volunteering:true, awards:true, credentials:true, ...(input.cvSections || {}) },
    version:Number(input.version) || 1,
    updatedAt:input.updatedAt || "2026-07-18T00:00:00.000Z",
  });
}

function blankCandidateProfile(input = {}) {
  return defaultCandidateProfile({
    ...input,
    fictionalDemo:false,
    savedByUser:false,
    profileSource:"user",
    fullName:"",
    university:"",
    universityId:"",
    programme:"",
    studyLevel:"",
    academicStage:"",
    graduationYear:"",
    age:"",
    careerFields:[],
    targetRoles:[],
    careerInterests:[],
    preferredIndustries:[],
    preferredLocations:[],
    workMode:"",
    workModePreferences:[],
    internshipAvailability:"",
    skillInventory:[],
    skills:[],
    tools:[],
    languages:[],
    careerSummary:"",
    salaryGoal:"",
    publicSalaryGoal:false,
    publicEmployerProfile:false,
    experiences:[],
    credentials:[],
    demoScenarioId:""
  });
}

function universityId(name) {
  const value = name.toLowerCase();
  if (value.includes("ucsi")) return "ucsi";
  if (value.includes("petronas")) return "utp";
  if (value.includes("asia pacific")) return "apu";
  return "other";
}

function sanitizeBasicProfile(input = {}, partial = true) {
  const allowed = new Set(["fullName", "university", "universityId", "programme", "studyLevel", "academicStage", "graduationYear", "age", "careerFields", "targetRoles", "careerInterests", "preferredIndustries", "preferredLocations", "workMode", "workModePreferences", "internshipAvailability", "skillInventory", "skills", "tools", "languages", "careerSummary", "salaryGoal", "publicSalaryGoal", "publicEmployerProfile", "cvSections", "experiences", "credentials", "coursePlanning", "demoScenarioId", "demoFixtureVersion", "profileSource", "fictionalDemo"]);
  for (const key of Object.keys(input)) if (!allowed.has(key)) validation("Unsupported profile field.");
  const output = {};
  const addText = (key, max, required = false) => { if (!partial || Object.hasOwn(input, key)) output[key] = text(input[key], max, required); };
  addText("fullName", 160, true); addText("programme", 180, true); addText("studyLevel", 100); addText("academicStage", 100);
  addText("graduationYear", 4); addText("age", 3); addText("workMode", 80); addText("internshipAvailability", 180);
  addText("careerSummary", 1200); addText("salaryGoal", 180);
  if (!partial || Object.hasOwn(input, "university")) {
    output.university = text(input.university, 180, true);
    if (!Object.hasOwn(input, "universityId")) output.universityId = universityId(output.university);
  }
  if (!partial || Object.hasOwn(input, "universityId")) output.universityId = text(input.universityId, 80) || universityId(output.university || "");
  for (const key of ["careerFields", "targetRoles", "careerInterests", "preferredIndustries", "preferredLocations", "workModePreferences"]) if (!partial || Object.hasOwn(input, key)) output[key] = list(input[key]);
  if (!partial || Object.hasOwn(input, "skillInventory")) output.skillInventory = sanitizeSkillInventory(input.skillInventory, true);
  if (Object.hasOwn(input, "skills") || Object.hasOwn(input, "tools")) {
    if (Object.hasOwn(input, "skills")) output.skills = list(input.skills);
    if (Object.hasOwn(input, "tools")) output.tools = list(input.tools);
    if (!Object.hasOwn(input, "skillInventory")) output.skillInventory = null;
  }
  if (!partial || Object.hasOwn(input, "languages")) output.languages = sanitizeLanguages(input.languages, true);
  for (const key of ["publicSalaryGoal", "publicEmployerProfile"]) if (!partial || Object.hasOwn(input, key)) output[key] = input[key] === true;
  if (!partial || Object.hasOwn(input, "profileSource")) output.profileSource = input.profileSource === "demo" ? "demo" : "user";
  if (!partial || Object.hasOwn(input, "fictionalDemo")) output.fictionalDemo = input.fictionalDemo === true;
  if (!partial || Object.hasOwn(input, "experiences")) output.experiences = (Array.isArray(input.experiences) ? input.experiences : []).slice(0, 50).map((item) => sanitizeExperience(item));
  if (!partial || Object.hasOwn(input, "credentials")) output.credentials = (Array.isArray(input.credentials) ? input.credentials : []).slice(0, 50).map((item) => sanitizeCredential(item));
  if (!partial || Object.hasOwn(input, "coursePlanning")) output.coursePlanning = sanitizeCoursePlanning(input.coursePlanning);
  if (!partial || Object.hasOwn(input, "demoScenarioId")) output.demoScenarioId = text(input.demoScenarioId, 100);
  if (!partial || Object.hasOwn(input, "demoFixtureVersion")) output.demoFixtureVersion = text(input.demoFixtureVersion, 80);
  if (!partial || Object.hasOwn(input, "cvSections")) {
    const sections = input.cvSections && typeof input.cvSections === "object" ? input.cvSections : {};
    output.cvSections = Object.fromEntries(["experience", "research", "projects", "volunteering", "awards", "credentials"].map((key) => [key, sections[key] !== false]));
  }
  return output;
}

function sanitizeExperience(input = {}, existing = {}) {
  const type = text(input.type ?? existing.type, 40, true);
  if (!EXPERIENCE_TYPES.has(type)) validation("Invalid experience type.");
  const startDate = month(input.startDate ?? existing.startDate);
  const currentlyActive = (input.currentlyActive ?? existing.currentlyActive) === true;
  const endDate = currentlyActive ? "" : month(input.endDate ?? existing.endDate);
  if (startDate && endDate && endDate < startDate) validation("End date must not be before start date.");
  return {
    id:existing.id || text(input.id, 100), type, organisation:text(input.organisation ?? existing.organisation, 180),
    title:text(input.title ?? existing.title, 180, true), startDate, endDate, currentlyActive,
    summary:text(input.summary ?? existing.summary, 1000), responsibilities:list(input.responsibilities ?? existing.responsibilities, 300, 12),
    skills:list(input.skills ?? existing.skills), tools:list(input.tools ?? existing.tools), outcomes:list(input.outcomes ?? existing.outcomes, 300, 10),
    evidenceUrl:url(input.evidenceUrl ?? existing.evidenceUrl), visibility:visibility(input.visibility ?? existing.visibility), order:Number.isFinite(Number(input.order ?? existing.order)) ? Number(input.order ?? existing.order) : 0,
  };
}

function sanitizeCredential(input = {}, existing = {}) {
  const category = text(input.category ?? existing.category, 40, true);
  if (!CREDENTIAL_CATEGORIES.has(category)) validation("Invalid credential category.");
  const date = month(input.date ?? existing.date); const expiryDate = month(input.expiryDate ?? existing.expiryDate);
  if (date && expiryDate && expiryDate < date) validation("Expiry date must not be before issue date.");
  return {
    id:existing.id || text(input.id, 100), category, title:text(input.title ?? existing.title, 180, true),
    issuer:text(input.issuer ?? existing.issuer, 180), date, expiryDate, description:text(input.description ?? existing.description, 1000),
    evidenceUrl:url(input.evidenceUrl ?? existing.evidenceUrl), visibility:visibility(input.visibility ?? existing.visibility), order:Number.isFinite(Number(input.order ?? existing.order)) ? Number(input.order ?? existing.order) : 0,
  };
}

function publicProfile(profile) {
  if (profile?.savedByUser !== true || !profile.publicEmployerProfile) return null;
  const normalized = normalizeCandidateProfile(profile);
  const skillInventory = normalized.skillInventory.filter((item) => item.visibility === "public");
  const languages = normalized.languages.filter((item) => item.visibility === "public");
  const { moduleById } = require("./verified-guidance-data").getVerifiedGuidanceData();
  const courses = (normalized.coursePlanning?.moduleSelections || []).map((selection) => {
    const course = moduleById.get(selection.moduleId);
    return course ? { title:course.title, code:course.code || "", status:selection.status } : null;
  }).filter(Boolean);
  return {
    candidateId:normalized.candidateId, fictionalDemo:normalized.fictionalDemo === true, fullName:normalized.fullName, name:normalized.fullName,
    university:normalized.university, universityId:normalized.universityId, programme:normalized.programme, studyLevel:normalized.studyLevel,
    academicStage:normalized.academicStage, studyStage:normalized.academicStage, graduationYear:normalized.graduationYear,
    careerFields:clone(normalized.careerFields), careerField:normalized.careerFields[0] || "", targetRoles:clone(normalized.targetRoles),
    careerInterests:clone(normalized.careerInterests), preferredIndustries:clone(normalized.preferredIndustries),
    preferredLocations:clone(normalized.preferredLocations), workMode:normalized.workMode, internshipAvailability:normalized.internshipAvailability,
    skillInventory:clone(skillInventory), skills:skillNames(skillInventory), tools:skillInventory.filter((item) => item.kind === "tool-platform").map((item) => item.name),
    languages:clone(languages), languageNames:languages.map((item) => item.name), careerSummary:normalized.careerSummary,
    salaryGoal:normalized.publicSalaryGoal ? normalized.salaryGoal : "",
    experiences:clone(normalized.experiences.filter((item) => item.visibility === "public")),
    credentials:clone(normalized.credentials.filter((item) => item.visibility === "public")),
    courses, updatedAt:normalized.updatedAt, version:normalized.version,
  };
}

function buildCvSnapshot(profile) {
  const normalized = normalizeCandidateProfile(profile);
  const skillInventory = normalized.skillInventory.filter((item) => item.visibility === "public");
  const languages = normalized.languages.filter((item) => item.visibility === "public");
  return clone({
    candidateId:normalized.candidateId, profileVersion:normalized.version, name:normalized.fullName, university:normalized.university,
    programme:normalized.programme, studyLevel:normalized.studyLevel, studyStage:normalized.academicStage, graduationYear:normalized.graduationYear,
    careerSummary:normalized.careerSummary, skillInventory, skills:skillNames(skillInventory),
    tools:skillInventory.filter((item) => item.kind === "tool-platform").map((item) => item.name),
    languages, languageNames:languages.map((item) => item.name),
    careerInterests:normalized.careerFields, workPreferences:[normalized.workMode, ...normalized.preferredLocations].filter(Boolean),
    experience:normalized.experiences.filter((item) => ["internship", "employment"].includes(item.type)),
    projects:normalized.experiences.filter((item) => item.type.includes("project")), research:normalized.experiences.filter((item) => item.type === "research"),
    volunteering:normalized.experiences.filter((item) => ["volunteering", "leadership"].includes(item.type)),
    credentials:normalized.credentials, cvSections:normalized.cvSections, submittedAt:new Date().toISOString(),
  });
}

module.exports = {
  blankCandidateProfile,
  buildCvSnapshot,
  defaultCandidateProfile,
  normalizeCandidateProfile,
  publicProfile,
  sanitizeBasicProfile,
  sanitizeCredential,
  sanitizeExperience,
  sanitizeLanguages,
  sanitizeSkillInventory,
  skillNames,
};
