const { clone } = require("./careeros-data-repository");

const EXPERIENCE_TYPES = new Set(["internship", "employment", "research", "university-project", "personal-project", "volunteering", "leadership"]);
const CREDENTIAL_CATEGORIES = new Set(["award", "competition", "scholarship", "certification", "online-course", "academic-achievement", "language-credential"]);
const VISIBILITY = new Set(["public", "private"]);
const UNIVERSITIES = new Set(["Asia Pacific University", "UCSI University", "Universiti Teknologi PETRONAS", "Other university"]);

function validation(message) { throw Object.assign(new Error(message), { code: "VALIDATION" }); }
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

function defaultCandidateProfile(input = {}) {
  return {
    candidateId: input.candidateId || "faris-hakim",
    fictionalDemo: input.fictionalDemo === true,
    savedByUser: input.savedByUser === true,
    profileSource: input.profileSource === "demo" ? "demo" : "user",
    fullName: input.fullName || input.name || "",
    university: input.university || "",
    universityId: input.universityId || "",
    programme: input.programme || "",
    studyLevel: input.studyLevel || "",
    academicStage: input.academicStage || input.studyStage || "",
    graduationYear: input.graduationYear || "",
    age: input.age || "",
    careerFields: clone(input.careerFields || []),
    preferredIndustries: clone(input.preferredIndustries || []),
    preferredLocations: clone(input.preferredLocations || []),
    workMode: input.workMode || "",
    internshipAvailability: input.internshipAvailability || "",
    skills: clone(input.skills || []),
    tools: clone(input.tools || []),
    languages: clone(input.languages || []),
    careerSummary: input.careerSummary || "",
    salaryGoal: input.salaryGoal || "",
    publicSalaryGoal: Boolean(input.publicSalaryGoal),
    publicEmployerProfile: input.publicEmployerProfile !== false,
    experiences: clone(input.experiences || []),
    credentials: clone(input.credentials || []),
    cvSections: { experience:true, research:true, projects:true, volunteering:true, awards:true, credentials:true, ...(input.cvSections || {}) },
    version: Number(input.version) || 1,
    updatedAt: input.updatedAt || "2026-07-18T00:00:00.000Z",
  };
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
    preferredIndustries:[],
    preferredLocations:[],
    workMode:"",
    internshipAvailability:"",
    skills:[],
    tools:[],
    languages:[],
    careerSummary:"",
    salaryGoal:"",
    publicSalaryGoal:false,
    publicEmployerProfile:false,
    experiences:[],
    credentials:[]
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
  const allowed = new Set(["fullName", "university", "universityId", "programme", "studyLevel", "academicStage", "graduationYear", "age", "careerFields", "preferredIndustries", "preferredLocations", "workMode", "internshipAvailability", "skills", "tools", "languages", "careerSummary", "salaryGoal", "publicSalaryGoal", "publicEmployerProfile", "cvSections", "experiences", "credentials", "profileSource", "fictionalDemo"]);
  for (const key of Object.keys(input)) if (!allowed.has(key)) validation("Unsupported profile field.");
  const output = {};
  const addText = (key, max, required = false) => { if (!partial || Object.hasOwn(input, key)) output[key] = text(input[key], max, required); };
  addText("fullName", 160, true); addText("programme", 180, true); addText("studyLevel", 100); addText("academicStage", 100);
  addText("graduationYear", 4); addText("age", 3); addText("workMode", 80); addText("internshipAvailability", 180);
  addText("careerSummary", 1200); addText("salaryGoal", 180);
  if (!partial || Object.hasOwn(input, "university")) {
    output.university = text(input.university, 180, true);
    if (!Object.hasOwn(input, "universityId")) {
      output.universityId = universityId(output.university);
    }
  }
  if (!partial || Object.hasOwn(input, "universityId")) {
    output.universityId = text(input.universityId, 80) || universityId(output.university || "");
  }
  for (const key of ["careerFields", "preferredIndustries", "preferredLocations", "skills", "tools", "languages"]) if (!partial || Object.hasOwn(input, key)) output[key] = list(input[key]);
  for (const key of ["publicSalaryGoal", "publicEmployerProfile"]) if (!partial || Object.hasOwn(input, key)) output[key] = input[key] === true;
  if (!partial || Object.hasOwn(input, "profileSource")) output.profileSource = input.profileSource === "demo" ? "demo" : "user";
  if (!partial || Object.hasOwn(input, "fictionalDemo")) output.fictionalDemo = input.fictionalDemo === true;
  if (!partial || Object.hasOwn(input, "experiences")) output.experiences = (Array.isArray(input.experiences) ? input.experiences : []).slice(0, 50).map((item) => sanitizeExperience(item));
  if (!partial || Object.hasOwn(input, "credentials")) output.credentials = (Array.isArray(input.credentials) ? input.credentials : []).slice(0, 50).map((item) => sanitizeCredential(item));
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
    id: existing.id || text(input.id, 100), type, organisation:text(input.organisation ?? existing.organisation, 180),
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
  return {
    candidateId:profile.candidateId, fictionalDemo:profile.fictionalDemo === true, fullName:profile.fullName, name:profile.fullName,
    university:profile.university, universityId:profile.universityId, programme:profile.programme, studyLevel:profile.studyLevel,
    academicStage:profile.academicStage, studyStage:profile.academicStage, graduationYear:profile.graduationYear,
    careerFields:clone(profile.careerFields), careerField:profile.careerFields[0] || "", preferredIndustries:clone(profile.preferredIndustries),
    preferredLocations:clone(profile.preferredLocations), workMode:profile.workMode, internshipAvailability:profile.internshipAvailability,
    skills:clone(profile.skills), tools:clone(profile.tools), languages:clone(profile.languages), careerSummary:profile.careerSummary,
    salaryGoal:profile.publicSalaryGoal ? profile.salaryGoal : "",
    experiences:clone(profile.experiences.filter((item) => item.visibility === "public")),
    credentials:clone(profile.credentials.filter((item) => item.visibility === "public")),
    version:profile.version,
  };
}

function buildCvSnapshot(profile) {
  return clone({
    candidateId:profile.candidateId, profileVersion:profile.version, name:profile.fullName, university:profile.university,
    programme:profile.programme, studyLevel:profile.studyLevel, studyStage:profile.academicStage, graduationYear:profile.graduationYear,
    careerSummary:profile.careerSummary, skills:profile.skills, tools:profile.tools, languages:profile.languages,
    careerInterests:profile.careerFields, workPreferences:[profile.workMode, ...profile.preferredLocations].filter(Boolean),
    experience:profile.experiences.filter((item) => ["internship", "employment"].includes(item.type)),
    projects:profile.experiences.filter((item) => item.type.includes("project")), research:profile.experiences.filter((item) => item.type === "research"),
    volunteering:profile.experiences.filter((item) => ["volunteering", "leadership"].includes(item.type)),
    credentials:profile.credentials, cvSections:profile.cvSections, submittedAt:new Date().toISOString(),
  });
}

module.exports = { blankCandidateProfile, buildCvSnapshot, defaultCandidateProfile, publicProfile, sanitizeBasicProfile, sanitizeCredential, sanitizeExperience };
