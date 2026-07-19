const { normalizeCandidateProfile } = require("./candidate-profile-schema");

function clean(value) { return String(value ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim(); }

async function generateCandidateDocx(profile, selected = {}) {
  profile = normalizeCandidateProfile(profile);
  const { Document, HeadingLevel, Packer, Paragraph, TextRun } = require("docx");
  const include = { experience:true, research:true, projects:true, volunteering:true, awards:true, credentials:true, ...selected };
  const children = [];
  const paragraph = (text, options = {}) => new Paragraph({ ...options, children:[new TextRun({ text:clean(text), bold:Boolean(options.bold) })] });
  const heading = (text) => children.push(new Paragraph({ text:clean(text), heading:HeadingLevel.HEADING_2, keepNext:true }));
  const bullets = (items) => items.filter(Boolean).forEach((item) => children.push(new Paragraph({ text:clean(item), bullet:{level:0} })));
  children.push(new Paragraph({ text:clean(profile.fullName), heading:HeadingLevel.TITLE }));
  children.push(paragraph([profile.programme, profile.university, profile.academicStage, profile.graduationYear].filter(Boolean).join(" | ")));
  if (profile.careerSummary) { heading("Candidate Summary");children.push(paragraph(profile.careerSummary)); }
  const publicSkills = profile.skillInventory.filter((item) => item.visibility === "public");
  const proficiencyLabels = { familiar:"Familiar", proficient:"Proficient", advanced:"Advanced" };
  if (publicSkills.length) {
    heading("Skills and Tools");
    const categories = new Map();
    publicSkills.forEach((item) => categories.set(item.categoryLabel, [...(categories.get(item.categoryLabel) || []), item]));
    categories.forEach((items, label) => {
      children.push(paragraph(label, { bold:true }));
      bullets(items.map((item) => proficiencyLabels[item.proficiency] ? item.name + " - " + proficiencyLabels[item.proficiency] : item.name));
    });
  }
  const publicLanguages = profile.languages.filter((item) => item.visibility === "public");
  if (publicLanguages.length) {
    heading("Languages");
    const languageLabels = { basic:"Basic", "working-proficiency":"Working Proficiency", fluent:"Fluent" };
    bullets(publicLanguages.map((item) => item.name + " - " + languageLabels[item.proficiency]));
  }
  const groups = [
    ["Experience", include.experience, ["internship","employment"]], ["Research", include.research, ["research"]],
    ["Projects", include.projects, ["university-project","personal-project"]], ["Volunteering and Leadership", include.volunteering, ["volunteering","leadership"]],
  ];
  for (const [label, enabled, types] of groups) {
    const entries = profile.experiences.filter((item) => enabled && types.includes(item.type));
    if (!entries.length) continue;
    heading(label);
    for (const item of entries) {
      children.push(new Paragraph({ keepNext:true, children:[new TextRun({text:clean(item.title),bold:true}),new TextRun({text:clean(item.organisation?` | ${item.organisation}`:"")})] }));
      children.push(paragraph([item.startDate, item.currentlyActive?"Present":item.endDate].filter(Boolean).join(" - ")));
      if (item.summary) children.push(paragraph(item.summary));
      bullets([...(item.responsibilities||[]),...(item.outcomes||[])]);
      if (item.evidenceUrl) children.push(paragraph(`Evidence: ${item.evidenceUrl}`));
    }
  }
  const credentialGroups = [
    ["Awards and Achievements", include.awards, ["award","competition","scholarship","academic-achievement"]],
    ["Certifications and Credentials", include.credentials, ["certification","online-course","language-credential"]],
  ];
  for (const [label, enabled, categories] of credentialGroups) {
    const entries = profile.credentials.filter((item) => enabled && categories.includes(item.category));
    if (!entries.length) continue;
    heading(label);
    for (const item of entries) {
      children.push(new Paragraph({ keepNext:true, children:[new TextRun({text:clean(item.title),bold:true}),new TextRun({text:clean(item.issuer?` | ${item.issuer}`:"")})] }));
      if (item.date) children.push(paragraph(item.date));
      if (item.description) children.push(paragraph(item.description));
      if (item.evidenceUrl) children.push(paragraph(`Evidence: ${item.evidenceUrl}`));
    }
  }
  const document = new Document({ sections:[{ properties:{ page:{ margin:{top:720,right:720,bottom:720,left:720} } }, children }] });
  return Packer.toBuffer(document);
}

module.exports = { generateCandidateDocx };
