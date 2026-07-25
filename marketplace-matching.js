(function initCareerOSMarketplaceMatching(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.CareerOSMarketplaceMatching = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createCareerOSMarketplaceMatching() {
  "use strict";

  const WEIGHTS = Object.freeze({
    careerAlignment: 30,
    seniority: 25,
    requiredSkills: 20,
    degree: 10,
    preferredSkills: 5,
    evidence: 5,
    preferences: 5
  });

  const normalize = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9+#.]+/g, " ").trim();
  const values = (items) => (Array.isArray(items) ? items : []).map(normalize).filter(Boolean);

  const familyPatterns = [
    ["Cybersecurity", /\b(cyber|information security|security analyst|penetration|soc)\b/],
    ["AI / Machine Learning", /\b(machine learning|artificial intelligence|ai engineer|data scientist|nlp|computer vision)\b/],
    ["Data / Analytics", /\b(data analyst|analytics|business intelligence|data engineer|bi analyst)\b/],
    ["IT / Cloud", /\b(cloud|devops|infrastructure|network|systems administrator|it support|technical support)\b/],
    ["Software Engineering", /\b(software|developer|programmer|front end|frontend|back end|backend|full stack|web development|mobile development)\b/],
    ["Accounting / Audit", /\b(accounting|accountant|audit|bookkeep|tax|accounts payable|accounts receivable)\b/],
    ["Finance", /\b(finance|financial analyst|banking|investment|treasury|wealth)\b/],
    ["Sales", /\b(sales|business development|account manager|revenue)\b/],
    ["Marketing", /\b(marketing|brand|campaign|seo|social media)\b/],
    ["Product Management", /\b(product manager|product management|product owner)\b/],
    ["Design / UX", /\b(design|ux|user experience|user interface|interior)\b/],
    ["Media / Creative", /\b(video|videograph|photograph|content creator|copywriter|creative)\b/],
    ["Human Resources", /\b(human resources|recruit|talent acquisition|people operations)\b/],
    ["Customer Service", /\b(customer service|customer support|customer experience|contact centre)\b/],
    ["Logistics / Supply Chain", /\b(logistics|supply chain|warehouse|procurement|inventory)\b/],
    ["Hospitality / Tourism", /\b(hospitality|hotel|tourism|travel|guest relations)\b/],
    ["Food and Beverage", /\b(food and beverage|f&b|chef|cook|barista|restaurant)\b/],
    ["Engineering", /\b(civil|mechanical|electrical|electronic|chemical|engineering)\b/],
    ["Education", /\b(education|teacher|lecturer|tutor|academic)\b/],
    ["Legal / Compliance", /\b(legal|law|compliance|paralegal)\b/],
    ["Healthcare", /\b(healthcare|medical|nursing|pharmacy|clinical)\b/],
    ["Operations", /\b(operations|project coordinator|process improvement)\b/],
    ["Administration", /\b(administration|administrative|office assistant|secretary)\b/]
  ];

  const adjacentFamilies = {
    "Software Engineering": ["IT / Cloud", "AI / Machine Learning", "Data / Analytics", "Cybersecurity"],
    "IT / Cloud": ["Software Engineering", "Cybersecurity", "Data / Analytics"],
    "Data / Analytics": ["AI / Machine Learning", "Software Engineering", "Finance"],
    "AI / Machine Learning": ["Data / Analytics", "Software Engineering"],
    Cybersecurity: ["IT / Cloud", "Software Engineering"],
    "Accounting / Audit": ["Finance"], Finance: ["Accounting / Audit", "Data / Analytics"],
    Sales: ["Marketing", "Customer Service"], Marketing: ["Sales", "Media / Creative"],
    "Design / UX": ["Media / Creative", "Product Management"], "Media / Creative": ["Design / UX", "Marketing"],
    "Logistics / Supply Chain": ["Operations"], Operations: ["Logistics / Supply Chain", "Administration"]
  };

  function inferTargetFamily(student) {
    student = student && typeof student === "object" ? student : {};
    if (familyPatterns.some(([family]) => family === student.targetCareerFamily)) return student.targetCareerFamily;
    const target = normalize([student.targetRole, ...(Array.isArray(student.careerDirections) ? student.careerDirections : [])].join(" "));
    return familyPatterns.find(([, pattern]) => pattern.test(target))?.[0] || "";
  }

  function getCareerAlignment(student, job) {
    job = job && typeof job === "object" ? job : {};
    const targetFamily = inferTargetFamily(student);
    const jobFamily = job.careerFamily || "Other";
    if (!targetFamily) return { score: 0, targetFamily, mismatch: false, adjacent: false };
    if (targetFamily === jobFamily) return { score: 30, targetFamily, mismatch: false, adjacent: false };
    if ((adjacentFamilies[targetFamily] || []).includes(jobFamily)) return { score: 18, targetFamily, mismatch: false, adjacent: true };
    return { score: 0, targetFamily, mismatch: true, adjacent: false };
  }

  function getSeniority(job) {
    job = job && typeof job === "object" ? job : {};
    const role = normalize([job.title, job.seniority, job.experienceLevel, job.employmentType, job.experienceRequirements].join(" "));
    if (/\b(senior|lead|manager|director|head|principal|chief|vp|vice president)\b/.test(role)) return "senior";
    if (/\b(mid|intermediate|associate)\b/.test(role)) return "mid";
    if (/\b(intern|internship|trainee)\b/.test(role)) return "internship";
    if (/\b(graduate|entry|entry level|junior|fresh graduate)\b/.test(role)) return "entry";
    return "unspecified";
  }

  function isStudentCandidate(student) {
    student = student && typeof student === "object" ? student : {};
    const signal = normalize([student.studentStatus, student.graduationStage, student.year, student.targetRole].join(" "));
    return /\b(student|intern|internship|undergraduate|year [1-9]|fresh graduate)\b/.test(signal);
  }

  function getSeniorityScore(student, job) {
    student = student && typeof student === "object" ? student : {};
    const seniority = getSeniority(job);
    const studentCandidate = isStudentCandidate(student);
    if (studentCandidate) {
      if (seniority === "internship") return { score: 25, seniority, mismatch: false };
      if (seniority === "entry") return { score: 22, seniority, mismatch: false };
      if (seniority === "mid") return { score: 7, seniority, mismatch: false };
      if (seniority === "senior") return { score: 0, seniority, mismatch: true };
      return { score: 15, seniority, mismatch: false };
    }
    const experience = normalize(student.experienceLength);
    if (seniority === "senior") return { score: /[3-9]|10|senior/.test(experience) ? 22 : 8, seniority, mismatch: false };
    if (seniority === "mid") return { score: /[2-9]|10/.test(experience) ? 23 : 14, seniority, mismatch: false };
    if (seniority === "internship") return { score: 16, seniority, mismatch: false };
    return { score: 22, seniority, mismatch: false };
  }

  function skillMatches(studentSkills, jobSkills) {
    const candidate = values(studentSkills);
    return values(jobSkills).filter((required) => candidate.some((skill) => skill === required || skill.includes(required) || required.includes(skill)));
  }

  function getDegreeScore(student, family) {
    student = student && typeof student === "object" ? student : {};
    const degree = normalize(student.degree);
    if (!degree || degree.includes("not set")) return 0;
    const groups = [
      { degree: /computer science|software|information technology|computing/, strong: ["Software Engineering", "IT / Cloud", "Data / Analytics", "AI / Machine Learning", "Cybersecurity"] },
      { degree: /accounting|accountancy/, strong: ["Accounting / Audit", "Finance"] },
      { degree: /finance|banking|economics/, strong: ["Finance", "Accounting / Audit", "Data / Analytics"] },
      { degree: /marketing|business|commerce|management/, strong: ["Marketing", "Sales", "Product Management", "Operations", "Human Resources"] },
      { degree: /design|architecture|creative|media/, strong: ["Design / UX", "Media / Creative"] },
      { degree: /engineering/, strong: ["Engineering", "Software Engineering", "IT / Cloud"] },
      { degree: /law|legal/, strong: ["Legal / Compliance"] },
      { degree: /medicine|medical|nursing|pharmacy|health/, strong: ["Healthcare"] },
      { degree: /education|teaching/, strong: ["Education"] }
    ];
    const group = groups.find((item) => item.degree.test(degree));
    if (!group) return 4;
    if (group.strong.includes(family)) return 10;
    if (group.strong.some((item) => (adjacentFamilies[item] || []).includes(family))) return 6;
    return 2;
  }

  function getPreferenceScore(student, job) {
    student = student && typeof student === "object" ? student : {};
    job = job && typeof job === "object" ? job : {};
    let score = 0;
    const mode = normalize(student.workMode);
    const jobMode = normalize(job.workMode);
    if (!mode || mode.includes("not set") || !jobMode || jobMode.includes("not specified")) score += 1.25;
    else if (mode.includes(jobMode) || jobMode.includes(mode) || (mode.includes("hybrid") && /remote|site/.test(jobMode))) score += 2.5;
    const location = normalize(student.location);
    const jobLocation = normalize([job.location, job.state, job.remoteEligibility].join(" "));
    if (!location || location.includes("not set") || !jobLocation) score += 1.25;
    else if (jobLocation.includes("remote") || location.split(/\s+/).some((part) => part.length > 3 && jobLocation.includes(part))) score += 2.5;
    return score;
  }

  function getMatchLabel(score) {
    if (score >= 75) return "Strong match";
    if (score >= 55) return "Good match";
    if (score >= 35) return "Partial match";
    return "Low match";
  }

  function calculateJobMatch(student, job, context = {}) {
    if (!student || typeof student !== "object" || !job || typeof job !== "object") {
      return {
        score: 0,
        label: "Low match",
        components: { careerAlignment:0, seniority:0, degree:0, evidence:0, preferences:0, requiredSkills:0, preferredSkills:0 },
        weights: WEIGHTS,
        hardCap: 0,
        careerMismatch: false,
        seniorityMismatch: false,
        requiredMatches: [],
        preferredMatches: [],
        why: "Not enough profile and job data is available to calculate a match.",
        gaps: "Complete the profile and job details before comparing fit."
      };
    }
    student = student && typeof student === "object" ? student : {};
    job = job && typeof job === "object" ? job : {};
    context = context && typeof context === "object" ? context : {};
    const career = getCareerAlignment(student, job);
    const seniority = getSeniorityScore(student, job);
    const candidateSkills = [student.professionalSkills, student.toolsAndPlatforms, student.coreSkills, student.profileSkills, student.portfolioSkills].flatMap((items) => Array.isArray(items) ? items : []);
    const requiredSkills = Array.isArray(job.requiredSkills) ? job.requiredSkills : [];
    const preferredSkills = Array.isArray(job.niceSkills) ? job.niceSkills : Array.isArray(job.preferredSkills) ? job.preferredSkills : [];
    const requiredMatches = skillMatches(candidateSkills, requiredSkills);
    const preferredMatches = skillMatches(candidateSkills, preferredSkills);
    let availablePoints = 75;
    const components = {
      careerAlignment: career.score,
      seniority: seniority.score,
      degree: getDegreeScore(student, job.careerFamily),
      evidence: Math.min(5, context.matchedEvidenceCount ? 3 + Math.min(2, context.matchedEvidenceCount - 1) : student.recordCount ? 1 : 0),
      preferences: getPreferenceScore(student, job),
      requiredSkills: 0,
      preferredSkills: 0
    };
    if (requiredSkills.length) {
      availablePoints += WEIGHTS.requiredSkills;
      components.requiredSkills = requiredMatches.length / requiredSkills.length * WEIGHTS.requiredSkills;
    }
    if (preferredSkills.length) {
      availablePoints += WEIGHTS.preferredSkills;
      components.preferredSkills = preferredMatches.length / preferredSkills.length * WEIGHTS.preferredSkills;
    }
    const rawScore = Object.values(components).reduce((sum, value) => sum + value, 0) / availablePoints * 100;
    let score = Math.round(rawScore);
    let hardCap = 100;
    if (career.mismatch && seniority.mismatch) hardCap = 20;
    else if (seniority.mismatch) hardCap = 30;
    else if (career.mismatch) hardCap = 40;
    score = Math.max(0, Math.min(score, hardCap));

    const positives = [];
    const gaps = [];
    if (career.score === 30) positives.push("career direction aligns");
    else if (career.adjacent) positives.push("career direction is adjacent");
    else if (career.mismatch) gaps.push("career family does not match the target role");
    if (components.degree >= 8) positives.push("degree is relevant");
    if (seniority.score >= 20) positives.push("career stage aligns");
    else if (seniority.mismatch) gaps.push("role seniority is unsuitable for a student or intern target");
    if (requiredMatches.length) positives.push(`${requiredMatches.length} required skill${requiredMatches.length === 1 ? " matches" : "s match"}`);
    const missingRequired = values(requiredSkills).filter((skill) => !requiredMatches.includes(skill));
    if (missingRequired.length) gaps.push(`add evidence for ${missingRequired.slice(0, 3).join(", ")}`);
    if (!context.matchedEvidenceCount && !student.recordCount) gaps.push("add portfolio or experience evidence");

    return {
      score,
      label: getMatchLabel(score),
      components,
      weights: WEIGHTS,
      hardCap,
      careerMismatch: career.mismatch,
      seniorityMismatch: seniority.mismatch,
      requiredMatches,
      preferredMatches,
      why: positives.length ? `${positives.join(", ")}.` : "No strong positive match signals are recorded yet.",
      gaps: gaps.length ? `${gaps.join("; ")}.` : "No major gap is visible from the available structured data."
    };
  }

  return { WEIGHTS, calculateJobMatch, getMatchLabel, inferTargetFamily };
});
