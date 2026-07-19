const assert = require("node:assert/strict");
const fs = require("node:fs");
const JSZip = require("jszip");
const catalog = require("../data/candidate-skills-catalog");
const {
  buildCvSnapshot,
  defaultCandidateProfile,
  normalizeCandidateProfile,
  sanitizeBasicProfile,
  sanitizeLanguages,
  sanitizeSkillInventory,
} = require("../server/candidate-profile-schema");
const { createInMemoryRepository } = require("../server/in-memory-careeros-repository");
const { generateCandidateDocx } = require("../server/candidate-docx");
const { matches } = require("../server/connected-workflows-api");

(async () => {
  assert.equal(catalog.CAREEROS_CANDIDATE_SKILL_CATEGORIES.length, 14);
  assert.deepEqual(catalog.CAREEROS_SKILL_PROFICIENCIES.map((item) => item.label), ["Familiar", "Proficient", "Advanced"]);
  assert.deepEqual(catalog.CAREEROS_LANGUAGE_PROFICIENCIES.map((item) => item.label), ["Basic", "Working Proficiency", "Fluent"]);
  assert.equal(catalog.CAREEROS_CANDIDATE_SKILLS_CATALOG.filter((item) => item.name === "Microsoft Excel").length, 1);
  for (const query of ["Python", "advanced excel", "Canva", "Figma", "SAP", "Power BI", "vscode", "k8s", "GA4"]) {
    assert.ok(catalog.searchCandidateSkills(query).length > 0, "Catalog search missed " + query);
  }
  assert.ok(catalog.searchCandidateSkills("", "", 1000).length <= 12, "Catalog results must stay bounded");

  const custom = sanitizeSkillInventory([{
    id:"custom-lab-platform", name:"Lab Platform", categoryId:"engineering-technical",
    kind:"tool-platform", proficiency:"advanced", visibility:"private"
  }], true);
  assert.equal(custom[0].name, "Lab Platform");
  assert.throws(() => sanitizeSkillInventory([
    { id:"python", name:"Python", proficiency:"familiar", visibility:"public" },
    { id:"custom-python", name:" python ", categoryId:"professional-skills", kind:"skill", proficiency:"advanced", visibility:"private" }
  ], true), /already in the Profile/);

  const legacy = defaultCandidateProfile({
    candidateId:"faris-hakim", savedByUser:true, fullName:"Legacy Candidate",
    skills:["Python", "Git", "Python"], tools:["Git", "Power BI"], languages:["English", "Malay"]
  });
  assert.deepEqual(legacy.skillInventory.map((item) => item.name), ["Python", "Git", "Power BI"]);
  assert.equal(normalizeCandidateProfile(normalizeCandidateProfile(legacy)).skillInventory.length, 3);
  assert.deepEqual(legacy.languages.map((item) => item.name), ["English", "Malay"]);

  const levels = ["familiar", "proficient", "advanced"];
  const inventory = levels.map((proficiency, index) => ({
    id:["python", "javascript", "sql"][index],
    name:["Python", "JavaScript", "SQL"][index],
    categoryId:"programming-languages", categoryLabel:"Programming Languages",
    kind:"programming-language", proficiency, visibility:"public"
  })).concat({
    id:"figma", name:"Figma", categoryId:"design-creative", categoryLabel:"Design & Creative",
    kind:"tool-platform", proficiency:"proficient", visibility:"private"
  });
  const languages = sanitizeLanguages([
    { id:"language-english", name:"English", proficiency:"fluent", visibility:"public" },
    { id:"language-malay", name:"Malay", proficiency:"working-proficiency", visibility:"private" }
  ], true);

  const repo = createInMemoryRepository();
  const candidate = { id:"faris-hakim", role:"candidate", studentId:"faris-hakim" };
  const employer = { id:"demo-employer-operations", role:"employer", aggregateWorkspace:true };
  let saved = repo.updateCandidateProfile(candidate, {
    fullName:"Faris Hakim", university:"Asia Pacific University", universityId:"apu",
    programme:"Computer Science", academicStage:"Year 2", publicEmployerProfile:true,
    skillInventory:inventory, languages
  });
  assert.deepEqual(saved.skillInventory.map((item) => item.proficiency), ["familiar", "proficient", "advanced", "proficient"]);
  assert.equal(repo.getCandidateProfile(candidate).languages[0].proficiency, "fluent");

  const publicProfile = repo.getPublicProfile(employer, "faris-hakim");
  assert.deepEqual(publicProfile.skills, ["Python", "JavaScript", "SQL"]);
  assert.equal(publicProfile.skillInventory.some((item) => item.name === "Figma"), false);
  assert.deepEqual(publicProfile.languageNames, ["English"]);
  assert.equal(matches(publicProfile, new URLSearchParams({ skill:"JavaScript" })), true);
  assert.equal(matches(publicProfile, new URLSearchParams({ skill:"Figma" })), false);

  const snapshotA = buildCvSnapshot(saved);
  assert.deepEqual(snapshotA.skillInventory.map((item) => item.proficiency), levels);
  assert.equal(snapshotA.skills.includes("Figma"), false);
  assert.deepEqual(snapshotA.languageNames, ["English"]);
  const application = repo.createJobApplication(candidate, {
    candidateId:"faris-hakim", jobId:"job-structured-skills", companyId:"maybank",
    roleTitle:"Software Intern", cvSnapshot:snapshotA
  });
  saved = repo.updateCandidateProfile(candidate, {
    skillInventory:inventory.map((item) => item.id === "python" ? { ...item, proficiency:"advanced" } : item)
  });
  assert.equal(repo.getJobApplication(candidate, application.id).cvSnapshot.data.skillInventory[0].proficiency, "familiar");
  assert.equal(saved.skillInventory[0].proficiency, "advanced");

  const buffer = await generateCandidateDocx(repo.getCandidateProfile(candidate));
  const archive = await JSZip.loadAsync(buffer);
  const documentXml = await archive.file("word/document.xml").async("string");
  assert.match(documentXml, /Skills and Tools/);
  assert.match(documentXml, /Python/);
  assert.match(documentXml, /Advanced/);
  assert.match(documentXml, /English/);
  assert.doesNotMatch(documentXml, /Figma/);
  assert.doesNotMatch(documentXml, /Malay/);

  const basicPatch = sanitizeBasicProfile({ skillInventory:inventory, languages }, true);
  assert.equal(basicPatch.skillInventory.length, 4);
  assert.equal(basicPatch.languages.length, 2);

  const client = fs.readFileSync(require.resolve("../candidate-profile-workspace.js"), "utf8");
  const basicSection = client.slice(client.indexOf("function renderBasic"), client.indexOf("function setupUniversityCombobox"));
  assert.doesNotMatch(basicSection, /field\("Skills"|field\("Tools and technologies"|field\("Languages"/);
  assert.match(client, /\["skills","Skills & Tools"\]/);
  assert.match(client, /setTimeout\(updateSkillSearchResults,225\)/);
  assert.doesNotMatch(client, /\bMaster\b|percentage proficiency|<input[^>]+type="month"/);

  const aiClient = fs.readFileSync(require.resolve("../career-ai-workflows.js"), "utf8");
  assert.match(aiClient, /skillInventory \|\| \[\]\)\.filter\(\(item\) => item\.visibility === "public"\)/);
  for (const forbidden of ["email", "phone", "apiKey", "Authorization"]) {
    const payload = JSON.stringify({ skillInventory:snapshotA.skillInventory, skills:snapshotA.skills });
    assert.equal(payload.includes(forbidden), false);
  }

  console.log("Candidate Skills & Tools catalog, persistence, privacy, CV, DOCX, snapshot, and AI compatibility tests passed");
})().catch((error) => { console.error(error);process.exitCode=1; });
