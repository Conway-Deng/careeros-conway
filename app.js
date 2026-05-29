const skillCatalog = [
  "React",
  "REST API",
  "Data visualization",
  "SQL",
  "Communication",
  "Portfolio evidence",
  "Product thinking",
  "Python",
  "Research",
  "Stakeholder management",
  "AI prompting",
  "Dashboard design"
];

const students = [
  {
    id: "student-1",
    name: "Alya Tan",
    degree: "Computer Science",
    year: "Year 2",
    targetSector: "Technology",
    skills: ["React", "Data visualization", "Communication", "Product thinking"],
    evidence: "Built a student finance dashboard and documented product decisions.",
    workMode: "Hybrid",
    location: "Kuala Lumpur"
  },
  {
    id: "student-2",
    name: "Ravi Menon",
    degree: "Software Engineering",
    year: "Year 1",
    targetSector: "Technology",
    skills: ["REST API", "Python", "AI prompting", "Research"],
    evidence: "Shipped a small API and chatbot prototype for campus services.",
    workMode: "Remote",
    location: "Penang"
  },
  {
    id: "student-3",
    name: "Nur Aina",
    degree: "Business Analytics",
    year: "Final year",
    targetSector: "Finance",
    skills: ["SQL", "Data visualization", "Communication", "Dashboard design"],
    evidence: "Created a Tableau-style banking churn dashboard and wrote insights.",
    workMode: "Hybrid",
    location: "Kuala Lumpur"
  },
  {
    id: "student-4",
    name: "Jason Lim",
    degree: "Information Systems",
    year: "Year 3",
    targetSector: "Operations",
    skills: ["Stakeholder management", "Research", "SQL", "Communication"],
    evidence: "Mapped support workflows and proposed automation for a class project.",
    workMode: "On-site",
    location: "Selangor"
  }
];

const employers = [
  {
    id: "employer-1",
    name: "NexaCloud",
    sector: "Technology"
  },
  {
    id: "employer-2",
    name: "Maybank Digital Lab",
    sector: "Finance"
  },
  {
    id: "employer-3",
    name: "Talentbank Labs",
    sector: "Technology"
  }
];

const internships = [
  {
    id: "role-1",
    employerId: "employer-1",
    company: "NexaCloud",
    role: "Frontend Product Intern",
    sector: "Technology",
    requiredSkills: ["React", "Communication", "Product thinking"],
    niceSkills: ["REST API", "Dashboard design"],
    location: "Kuala Lumpur",
    workMode: "Hybrid",
    description: "Build product screens, interpret user feedback, and improve onboarding flows."
  },
  {
    id: "role-2",
    employerId: "employer-2",
    company: "Maybank Digital Lab",
    role: "Data Analytics Intern",
    sector: "Finance",
    requiredSkills: ["SQL", "Data visualization", "Communication"],
    niceSkills: ["Python", "Dashboard design"],
    location: "Kuala Lumpur",
    workMode: "Hybrid",
    description: "Create dashboards, prepare data quality checks, and explain trends to stakeholders."
  },
  {
    id: "role-3",
    employerId: "employer-3",
    company: "Talentbank Labs",
    role: "AI Career Product Intern",
    sector: "Technology",
    requiredSkills: ["AI prompting", "Research", "Product thinking"],
    niceSkills: ["React", "Portfolio evidence"],
    location: "Remote",
    workMode: "Remote",
    description: "Prototype AI-assisted career workflows and test them with student users."
  },
  {
    id: "role-4",
    employerId: "employer-1",
    company: "NexaCloud",
    role: "Platform API Intern",
    sector: "Technology",
    requiredSkills: ["REST API", "Python", "SQL"],
    niceSkills: ["Communication", "Portfolio evidence"],
    location: "Penang",
    workMode: "On-site",
    description: "Build internal APIs, write documentation, and improve data integrations."
  }
];

const universityCohortReadiness = {
  id: "cohort-2026-cs",
  name: "Computer Science Year 1-3",
  school: "Faculty of Computing",
  students: students.map((student) => student.id)
};

const matchResults = [
  {
    studentId: "student-1",
    roleId: "role-1",
    note: "Strong product-facing frontend evidence with good communication signals."
  },
  {
    studentId: "student-2",
    roleId: "role-4",
    note: "Good API and Python evidence, but needs clearer portfolio documentation."
  },
  {
    studentId: "student-3",
    roleId: "role-2",
    note: "Strong analytics fit with dashboard evidence and finance-sector alignment."
  }
];

const storageKeys = {
  studentProfile: "careeros.demo.studentProfile",
  employerBrief: "careeros.demo.employerBrief"
};

const moduleSuites = {
  student: [
    {
      id: "career-path-navigator",
      number: "Student 01",
      title: "Career Path Navigator",
      question: "See realistic next moves without guessing.",
      purpose: "Shows several possible career paths with skill gaps, salary ranges, transition difficulty, and human-readable trade-offs.",
      ai: "AI compares student profile shape against similar pathways and explains uncertainty instead of pretending to predict the future.",
      flow: ["Profile", "Path options", "Action plan"]
    },
    {
      id: "living-portfolio",
      number: "Student 02",
      title: "Living Portfolio",
      question: "A CV that updates itself and stays evidence-backed.",
      purpose: "Turns projects, internships, coursework, and decisions into a verified proof layer that employers can understand.",
      ai: "AI extracts skills from evidence, drafts case studies, and flags claims that need stronger proof.",
      flow: ["Evidence", "Skill proof", "Shareable profile"]
    },
    {
      id: "ai-career-coach",
      number: "Student 03",
      title: "AI Career Coach",
      question: "A senior mentor watching your back over time.",
      purpose: "Gives students contextual guidance for next steps, outreach, interview prep, and career reflection.",
      ai: "AI uses the student's profile, goals, and market data to generate advice with caveats and next-best actions.",
      flow: ["Goal", "Context", "Coaching plan"]
    },
    {
      id: "fair-pay-engine",
      number: "Student 04",
      title: "Fair Pay Engine",
      question: "Know whether pay is fair, not only accepted.",
      purpose: "Helps candidates compare offers and salary expectations against role, skill, and market benchmarks.",
      ai: "AI explains compensation differences and prepares negotiation talking points without false precision.",
      flow: ["Offer", "Benchmark", "Negotiation prep"]
    },
    {
      id: "life-chapter-designer",
      number: "Student 05",
      title: "Life Chapter Designer",
      question: "Plan a career around life, not only work.",
      purpose: "Models career options around location, caregiving, health, study breaks, entrepreneurship, and energy constraints.",
      ai: "AI shows trade-offs across paths and helps users choose a route that fits their real life.",
      flow: ["Constraints", "Trade-offs", "Chapter plan"]
    }
  ],
  employer: [
    {
      id: "smart-talent-matching",
      number: "Employer 01",
      title: "Smart Talent Matching",
      question: "Hire for trajectory, not only history.",
      purpose: "Creates explainable student shortlists from role requirements, skills, evidence, and career direction.",
      ai: "AI explains why each candidate fits, which proof is strong, and what risk remains.",
      flow: ["Role brief", "Shortlist", "Match reason"]
    },
    {
      id: "talent-retention-signals",
      number: "Employer 02",
      title: "Talent Retention Signals",
      question: "Spot disengagement before resignation.",
      purpose: "Surfaces early signals that a person may be underused, blocked, or pulled by the market.",
      ai: "AI summarizes changes in engagement, growth fit, and internal mobility options for managers.",
      flow: ["Signals", "Risk reason", "Retention action"]
    },
    {
      id: "talent-re-engagement",
      number: "Employer 03",
      title: "Talent Re-Engagement",
      question: "Turn no today into yes later.",
      purpose: "Maintains warm, consent-based talent pools for candidates who may fit future roles.",
      ai: "AI recommends when to re-engage and drafts respectful outreach based on candidate interest.",
      flow: ["Talent pool", "Timing", "Outreach"]
    },
    {
      id: "onboarding-success-predictor",
      number: "Employer 04",
      title: "Onboarding Success Predictor",
      question: "Know who needs support in the first 60 days.",
      purpose: "Flags onboarding risks and recommends support plans before early attrition happens.",
      ai: "AI compares role expectations, manager feedback, and new hire signals to suggest interventions.",
      flow: ["New hire", "Risk signal", "Support plan"]
    },
    {
      id: "workforce-resilience-planner",
      number: "Employer 05",
      title: "Workforce Resilience Planner",
      question: "Plan talent supply over 10-30 years.",
      purpose: "Helps employers model demographic shifts, skill shortages, AI substitution, and hiring strategy.",
      ai: "AI turns workforce scenarios into hiring, reskilling, and partnership recommendations.",
      flow: ["Scenario", "Gap forecast", "Workforce plan"]
    }
  ],
  university: [
    {
      id: "lifelong-outcome-loop",
      number: "University 01",
      title: "Lifelong Outcome Loop",
      question: "Track outcomes beyond graduation.",
      purpose: "Shows where alumni actually go and which pathways create long-term value.",
      ai: "AI finds patterns across alumni journeys and converts them into guidance for current students.",
      flow: ["Alumni path", "Outcome pattern", "Student guidance"]
    },
    {
      id: "future-state-curriculum-engine",
      number: "University 02",
      title: "Future-State Curriculum Engine",
      question: "Teach what the market will need.",
      purpose: "Compares curriculum coverage against emerging skill demand and employer signals.",
      ai: "AI translates job market trends into curriculum gaps, project ideas, and course updates.",
      flow: ["Market signal", "Curriculum gap", "Course update"]
    },
    {
      id: "adaptive-readiness-profile",
      number: "University 03",
      title: "Adaptive Readiness Profile",
      question: "Make readiness a live signal.",
      purpose: "Measures student readiness through skills, evidence, projects, internships, and interventions.",
      ai: "AI summarizes readiness by cohort and recommends where career teams should intervene.",
      flow: ["Student evidence", "Readiness signal", "Intervention"]
    },
    {
      id: "live-internship-marketplace",
      number: "University 04",
      title: "Live Internship Marketplace",
      question: "Match internships like a real marketplace.",
      purpose: "Connects student direction, employer needs, and university placement goals in one system.",
      ai: "AI ranks opportunities, explains fit, and helps career teams spot placement gaps.",
      flow: ["Student profile", "Employer role", "Placement match"]
    },
    {
      id: "lifelong-learning-wallet",
      number: "University 05",
      title: "Lifelong Learning Wallet",
      question: "Let the degree keep learning.",
      purpose: "Turns education into an evolving credential wallet that updates across a graduate's career.",
      ai: "AI recommends learning refreshes and verifies new evidence against changing market needs.",
      flow: ["Credential", "Skill refresh", "Verified wallet"]
    }
  ]
};

const state = {
  currentView: "landing",
  studentProfile: loadSavedStudentProfile(),
  employerBrief: loadSavedEmployerBrief(),
  selectedCandidateId: "student-1",
  selectedModules: {
    student: "career-path-navigator",
    employer: "smart-talent-matching",
    university: "adaptive-readiness-profile"
  }
};

function $(selector) {
  return document.querySelector(selector);
}

function $all(selector) {
  return Array.from(document.querySelectorAll(selector));
}

function init() {
  bindNavigation();
  bindStudentForm();
  bindEmployerForm();
  bindPersistenceActions();
  hydrateForms();
  renderAll();
  const initialView = new URLSearchParams(window.location.search).get("view");
  if (["landing", "student", "employer", "university", "about"].includes(initialView)) {
    setView(initialView);
  }
}

function getDefaultEmployerBrief() {
  return {
    company: "NexaCloud",
    role: "Frontend Product Intern",
    requiredSkills: ["React", "Communication", "Product thinking"],
    niceSkills: ["REST API", "Dashboard design"],
    location: "Kuala Lumpur",
    workMode: "Hybrid",
    description: "Build product screens, interpret user feedback, and improve onboarding flows."
  };
}

function loadSavedStudentProfile() {
  const saved = readJsonFromStorage(storageKeys.studentProfile);
  return saved ? { ...structuredClone(students[0]), ...saved } : structuredClone(students[0]);
}

function loadSavedEmployerBrief() {
  const saved = readJsonFromStorage(storageKeys.employerBrief);
  return saved ? { ...getDefaultEmployerBrief(), ...saved } : getDefaultEmployerBrief();
}

function readJsonFromStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function bindNavigation() {
  $all("[data-view]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });

  $all("[data-view-jump]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.viewJump));
  });
}

function setView(view) {
  state.currentView = view;
  $all(".view").forEach((section) => section.classList.remove("is-active"));
  $(`#view-${view}`).classList.add("is-active");

  $all(".nav-item").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === view);
  });
}

function bindStudentForm() {
  ["studentName", "studentDegree", "studentYear", "studentSector", "studentWorkMode", "studentLocation", "studentEvidence"].forEach((id) => {
    $(`#${id}`).addEventListener("input", () => {
      state.studentProfile = readStudentProfile();
      renderStudentPortal();
      renderUniversityDashboard();
      renderLandingStats();
    });
  });
}

function bindEmployerForm() {
  ["companyName", "roleTitle", "roleLocation", "roleWorkMode", "roleDescription"].forEach((id) => {
    $(`#${id}`).addEventListener("input", () => {
      state.employerBrief = readEmployerBrief();
      renderEmployerPortal();
    });
  });
}

function bindPersistenceActions() {
  $("#saveStudentProfile").addEventListener("click", () => {
    state.studentProfile = readStudentProfile();
    localStorage.setItem(storageKeys.studentProfile, JSON.stringify(state.studentProfile));
    renderStudentPortal();
    renderEmployerPortal();
    renderUniversityDashboard();
    renderLandingStats();
    showSaveMessage("studentSaveMessage", "Profile saved for this demo. Readiness and matches updated.");
  });

  $("#resetStudentProfile").addEventListener("click", () => {
    localStorage.removeItem(storageKeys.studentProfile);
    state.studentProfile = structuredClone(students[0]);
    hydrateStudentForm();
    renderSkillChips("studentSkills", state.studentProfile.skills, "student");
    renderStudentPortal();
    renderEmployerPortal();
    renderUniversityDashboard();
    renderLandingStats();
    showSaveMessage("studentSaveMessage", "Demo profile reset.");
  });

  $("#saveEmployerBrief").addEventListener("click", () => {
    state.employerBrief = readEmployerBrief();
    localStorage.setItem(storageKeys.employerBrief, JSON.stringify(state.employerBrief));
    renderEmployerPortal();
    showSaveMessage("employerSaveMessage", "Role brief saved for this demo. Candidate shortlist updated.");
  });

  $("#resetEmployerBrief").addEventListener("click", () => {
    localStorage.removeItem(storageKeys.employerBrief);
    state.employerBrief = getDefaultEmployerBrief();
    hydrateEmployerForm();
    renderSkillChips("requiredSkills", state.employerBrief.requiredSkills, "required");
    renderSkillChips("niceSkills", state.employerBrief.niceSkills, "nice");
    renderEmployerPortal();
    showSaveMessage("employerSaveMessage", "Demo brief reset.");
  });
}

function hydrateForms() {
  hydrateStudentForm();
  hydrateEmployerForm();
}

function hydrateStudentForm() {
  $("#studentName").value = state.studentProfile.name;
  $("#studentDegree").value = state.studentProfile.degree;
  $("#studentYear").value = state.studentProfile.year;
  $("#studentSector").value = state.studentProfile.targetSector;
  $("#studentWorkMode").value = state.studentProfile.workMode;
  $("#studentLocation").value = state.studentProfile.location;
  $("#studentEvidence").value = state.studentProfile.evidence;
}

function hydrateEmployerForm() {
  $("#companyName").value = state.employerBrief.company;
  $("#roleTitle").value = state.employerBrief.role;
  $("#roleLocation").value = state.employerBrief.location;
  $("#roleWorkMode").value = state.employerBrief.workMode;
  $("#roleDescription").value = state.employerBrief.description;
}

function readStudentProfile() {
  return {
    ...state.studentProfile,
    name: $("#studentName").value.trim() || "Unnamed student",
    degree: $("#studentDegree").value.trim() || "Degree not set",
    year: $("#studentYear").value,
    targetSector: $("#studentSector").value,
    workMode: $("#studentWorkMode").value,
    location: $("#studentLocation").value.trim() || "Malaysia",
    evidence: $("#studentEvidence").value.trim()
  };
}

function readEmployerBrief() {
  return {
    ...state.employerBrief,
    company: $("#companyName").value.trim() || "Company",
    role: $("#roleTitle").value.trim() || "Internship role",
    location: $("#roleLocation").value.trim() || "Malaysia",
    workMode: $("#roleWorkMode").value,
    description: $("#roleDescription").value.trim()
  };
}

function renderAll() {
  renderLandingStats();
  renderSkillChips("studentSkills", state.studentProfile.skills, "student");
  renderSkillChips("requiredSkills", state.employerBrief.requiredSkills, "required");
  renderSkillChips("niceSkills", state.employerBrief.niceSkills, "nice");
  renderModuleSuites();
  renderStudentPortal();
  renderEmployerPortal();
  renderUniversityDashboard();
  renderAbout();
}

function renderLandingStats() {
  const cohort = getCohortSummary();
  $("#landingStudents").textContent = students.length;
  $("#landingRoles").textContent = internships.length;
  $("#landingCohort").textContent = `${cohort.score}%`;
}

function renderSkillChips(containerId, selectedSkills, context) {
  const container = $(`#${containerId}`);
  container.innerHTML = skillCatalog
    .map((skill) => {
      const isActive = selectedSkills.includes(skill);
      return `<button class="chip${isActive ? " is-active" : ""}" data-skill="${skill}" data-context="${context}">${skill}</button>`;
    })
    .join("");

  container.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => toggleSkill(button.dataset.skill, button.dataset.context));
  });

  updateSkillCounts();
}

function toggleSkill(skill, context) {
  if (context === "student") {
    state.studentProfile.skills = toggleArrayValue(state.studentProfile.skills, skill);
    renderSkillChips("studentSkills", state.studentProfile.skills, "student");
    renderStudentPortal();
    renderUniversityDashboard();
  }

  if (context === "required") {
    state.employerBrief.requiredSkills = toggleArrayValue(state.employerBrief.requiredSkills, skill);
    state.employerBrief.niceSkills = state.employerBrief.niceSkills.filter((item) => item !== skill);
    renderSkillChips("requiredSkills", state.employerBrief.requiredSkills, "required");
    renderSkillChips("niceSkills", state.employerBrief.niceSkills, "nice");
    renderEmployerPortal();
  }

  if (context === "nice") {
    state.employerBrief.niceSkills = toggleArrayValue(state.employerBrief.niceSkills, skill);
    state.employerBrief.requiredSkills = state.employerBrief.requiredSkills.filter((item) => item !== skill);
    renderSkillChips("requiredSkills", state.employerBrief.requiredSkills, "required");
    renderSkillChips("niceSkills", state.employerBrief.niceSkills, "nice");
    renderEmployerPortal();
  }
}

function toggleArrayValue(items, value) {
  return items.includes(value) ? items.filter((item) => item !== value) : [...items, value];
}

function updateSkillCounts() {
  $("#studentSkillCount").textContent = `${state.studentProfile.skills.length} selected`;
  $("#requiredSkillCount").textContent = `${state.employerBrief.requiredSkills.length} selected`;
  $("#niceSkillCount").textContent = `${state.employerBrief.niceSkills.length} selected`;
}

function showSaveMessage(elementId, message) {
  const element = $(`#${elementId}`);
  element.textContent = message;
  window.clearTimeout(element.dataset.timeoutId);
  const timeoutId = window.setTimeout(() => {
    element.textContent = "";
    delete element.dataset.timeoutId;
  }, 3500);
  element.dataset.timeoutId = String(timeoutId);
}

function scoreStudentAgainstRole(student, role) {
  const requiredMatches = role.requiredSkills.filter((skill) => student.skills.includes(skill));
  const niceMatches = role.niceSkills.filter((skill) => student.skills.includes(skill));
  const missingRequired = role.requiredSkills.filter((skill) => !student.skills.includes(skill));
  const sectorBoost = student.targetSector === role.sector ? 8 : 0;
  const modeBoost = student.workMode === role.workMode ? 5 : 0;
  const locationBoost = student.location.toLowerCase().includes(role.location.toLowerCase()) || role.location === "Remote" ? 4 : 0;
  const evidenceBoost = getEvidenceStrength(student.evidence) >= 2 ? 8 : 0;
  const score = Math.min(98, 35 + requiredMatches.length * 13 + niceMatches.length * 6 + sectorBoost + modeBoost + locationBoost + evidenceBoost - missingRequired.length * 4);

  return {
    score,
    requiredMatches,
    niceMatches,
    matchedSkills: [...requiredMatches, ...niceMatches],
    missingSkills: missingRequired
  };
}

function getEvidenceStrength(evidence) {
  if (!evidence) return 0;
  const text = evidence.toLowerCase();
  let strength = 0;
  ["built", "created", "shipped", "dashboard", "api", "documented", "portfolio", "prototype"].forEach((word) => {
    if (text.includes(word)) strength += 1;
  });
  return Math.min(4, strength);
}

function getReadiness(profile) {
  const evidenceStrength = getEvidenceStrength(profile.evidence);
  const hasPortfolioEvidence = profile.skills.includes("Portfolio evidence") || evidenceStrength >= 2;
  const skillScore = Math.min(44, profile.skills.length * 7);
  const evidenceScore = evidenceStrength * 8 + (hasPortfolioEvidence ? 8 : 0);
  const sectorScore = profile.targetSector ? 8 : 0;
  const preferenceScore = profile.workMode && profile.location ? 8 : 0;
  const yearScore = profile.year === "Final year" ? 10 : profile.year === "Year 3" ? 8 : profile.year === "Year 2" ? 6 : 4;
  const score = Math.min(96, 18 + skillScore + evidenceScore + sectorScore + preferenceScore + yearScore);
  const missing = getMissingEvidence(profile);

  return {
    score,
    missing,
    marketFit: score >= 82 ? "Strong" : score >= 68 ? "Developing" : "Early",
    confidence: score >= 82 ? "High" : score >= 68 ? "Medium" : "Low"
  };
}

function getMissingEvidence(profile) {
  const missing = [];
  if (!profile.skills.includes("REST API")) missing.push("REST API");
  if (!profile.skills.includes("Data visualization")) missing.push("data visualization");
  if (!profile.skills.includes("Portfolio evidence") && getEvidenceStrength(profile.evidence) < 2) missing.push("portfolio evidence");
  if (!profile.skills.includes("Communication")) missing.push("communication proof");
  return missing;
}

function renderStudentPortal() {
  updateSkillCounts();
  const profile = state.studentProfile;
  const readiness = getReadiness(profile);

  $("#readinessScore").textContent = readiness.score;
  $("#marketFit").textContent = readiness.marketFit;
  $("#pathConfidence").textContent = readiness.confidence;
  $("#missingEvidence").textContent = readiness.missing.length ? `${readiness.missing.length} items` : "None";
  $("#readinessExplanation").innerHTML = `
    <p><strong>${profile.name}</strong> is currently strongest where profile skills and portfolio evidence point in the same direction.</p>
    <p>The system sees ${profile.skills.length} declared skills, ${readiness.marketFit.toLowerCase()} market fit for ${profile.targetSector}, and ${readiness.confidence.toLowerCase()} path confidence. The next improvement is to add stronger proof for ${readiness.missing.slice(0, 2).join(" and ") || "role-ready work"}.</p>
  `;

  const rankedInternships = internships
    .map((role) => ({ ...role, match: scoreStudentAgainstRole(profile, role) }))
    .sort((a, b) => b.match.score - a.match.score);

  $("#internshipMatches").innerHTML = rankedInternships
    .map((role) => `
      <article class="data-card">
        <div class="card-head">
          <div>
            <span class="muted">${role.company}</span>
            <h3>${role.role}</h3>
          </div>
          <span class="score-pill">${role.match.score}%</span>
        </div>
        <p>${role.description}</p>
        <div class="tag-row">
          ${renderTags(role.match.matchedSkills, "Matched")}
          ${renderTags(role.match.missingSkills, "Missing")}
        </div>
      </article>
    `)
    .join("");

  $("#skillGapPlan").innerHTML = getSkillGapPlan(profile)
    .map((item, index) => `
      <article class="plan-item">
        <span>${String(index + 1).padStart(2, "0")}</span>
        <div>
          <h3>${item.title}</h3>
          <p>${item.detail}</p>
        </div>
      </article>
    `)
    .join("");
}

function renderModuleSuites() {
  renderModuleSuite("student", "studentModuleGrid", "studentModuleDetail");
  renderModuleSuite("employer", "employerModuleGrid", "employerModuleDetail");
  renderModuleSuite("university", "universityModuleGrid", "universityModuleDetail");
}

function renderModuleSuite(audience, gridId, detailId) {
  const modules = moduleSuites[audience];
  const selectedId = state.selectedModules[audience];
  const selected = modules.find((module) => module.id === selectedId) || modules[0];
  const grid = $(`#${gridId}`);
  const detail = $(`#${detailId}`);

  grid.innerHTML = modules
    .map((module) => `
      <button class="module-button${module.id === selected.id ? " is-active" : ""}" data-module-audience="${audience}" data-module-id="${module.id}">
        <span>${module.number}</span>
        <strong>${module.title}</strong>
        <small>${module.question}</small>
      </button>
    `)
    .join("");

  detail.innerHTML = `
    <span class="tag">${selected.number}</span>
    <h3>${selected.title}</h3>
    <p>${selected.purpose}</p>
    <div class="module-flow">
      ${selected.flow.map((step, index) => `
        <div>
          <span>Step ${index + 1}</span>
          <strong>${step}</strong>
        </div>
      `).join("")}
    </div>
    <p><strong>AI role:</strong> ${selected.ai}</p>
  `;

  grid.querySelectorAll("[data-module-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedModules[button.dataset.moduleAudience] = button.dataset.moduleId;
      renderModuleSuite(audience, gridId, detailId);
    });
  });
}

function getSkillGapPlan(profile) {
  const missing = getMissingEvidence(profile);
  const plan = [];

  if (missing.includes("REST API")) {
    plan.push({
      title: "Build a REST API project",
      detail: "Create a small API with authentication, documentation, and sample requests."
    });
  }

  if (missing.includes("data visualization")) {
    plan.push({
      title: "Add a dashboard project",
      detail: "Turn a public dataset into a dashboard with three clear business insights."
    });
  }

  if (missing.includes("portfolio evidence")) {
    plan.push({
      title: "Improve portfolio evidence",
      detail: "Write one case study that explains the problem, your decisions, and the result."
    });
  }

  if (missing.includes("communication proof")) {
    plan.push({
      title: "Add communication proof",
      detail: "Record a short walkthrough or add a project README for non-technical readers."
    });
  }

  if (!plan.length) {
    plan.push({
      title: "Apply to two aligned internships",
      detail: "Your profile has enough evidence to start testing employer response."
    });
  }

  return plan.slice(0, 4);
}

function renderEmployerPortal() {
  updateSkillCounts();
  const role = {
    requiredSkills: state.employerBrief.requiredSkills,
    niceSkills: state.employerBrief.niceSkills,
    sector: inferSectorFromRole(state.employerBrief.role),
    workMode: state.employerBrief.workMode,
    location: state.employerBrief.location
  };

  const rankedStudents = getAllStudents()
    .map((student) => ({ ...student, match: scoreStudentAgainstRole(student, role) }))
    .sort((a, b) => b.match.score - a.match.score);

  if (!rankedStudents.some((student) => student.id === state.selectedCandidateId)) {
    state.selectedCandidateId = rankedStudents[0]?.id;
  }

  $("#candidateShortlist").innerHTML = rankedStudents
    .map((student) => `
      <article class="candidate-card${student.id === state.selectedCandidateId ? " is-selected" : ""}">
        <button data-candidate="${student.id}">
          <div>
            <span class="muted">${student.degree} - ${student.year}</span>
            <h3>${student.name}</h3>
            <p>${student.evidence}</p>
          </div>
          <span class="score-pill">${student.match.score}%</span>
        </button>
        <div class="tag-row">
          ${renderTags(student.match.matchedSkills, "Strength")}
          ${renderTags(student.match.missingSkills, "Risk")}
        </div>
      </article>
    `)
    .join("");

  $all("[data-candidate]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedCandidateId = button.dataset.candidate;
      renderEmployerPortal();
    });
  });

  const selected = rankedStudents.find((student) => student.id === state.selectedCandidateId) || rankedStudents[0];
  renderCandidateExplanation(selected, role);
}

function inferSectorFromRole(roleTitle) {
  const text = roleTitle.toLowerCase();
  if (text.includes("data") || text.includes("bank") || text.includes("finance")) return "Finance";
  if (text.includes("operations")) return "Operations";
  return "Technology";
}

function getAllStudents() {
  const merged = [state.studentProfile, ...students.filter((student) => student.id !== state.studentProfile.id)];
  return merged.map((student) => ({ ...student }));
}

function renderCandidateExplanation(student, role) {
  const match = scoreStudentAgainstRole(student, role);
  const selectedNote = matchResults.find((item) => item.studentId === student.id);
  $("#candidateExplanation").innerHTML = `
    <p><strong>${student.name}</strong> matches <strong>${state.employerBrief.role}</strong> because the profile has evidence connected to the role requirements, not because of a hidden score.</p>
    <div class="explain-points">
      <div><span>Candidate Profile</span><strong>${student.degree}, ${student.year}, ${student.location}</strong></div>
      <div><span>Skills / Evidence</span><strong>${match.matchedSkills.join(", ") || "No direct match yet"}</strong></div>
      <div><span>Role Requirements</span><strong>${state.employerBrief.requiredSkills.join(", ") || "No required skills set"}</strong></div>
      <div><span>Employer Need</span><strong>${state.employerBrief.company} needs ${state.employerBrief.role} support in ${state.employerBrief.workMode.toLowerCase()} mode.</strong></div>
    </div>
    <p>${selectedNote?.note || "The main risk is missing evidence for some required skills. Review the student's project proof before outreach."}</p>
  `;
}

function renderUniversityDashboard() {
  const cohort = getCohortSummary();
  $("#cohortName").textContent = universityCohortReadiness.name;
  $("#cohortScore").textContent = cohort.score;
  $("#readyCount").textContent = cohort.ready;
  $("#almostReadyCount").textContent = cohort.almostReady;
  $("#needsInterventionCount").textContent = cohort.needsIntervention;

  $("#skillGapTrends").innerHTML = cohort.trends
    .map((trend) => `
      <article class="trend-item">
        <div>
          <h3>${trend.skill}</h3>
          <p>${trend.count} students need stronger evidence.</p>
        </div>
        <div class="trend-bar"><span style="width: ${trend.percent}%"></span></div>
      </article>
    `)
    .join("");

  $("#interventionSuggestions").innerHTML = getInterventions(cohort.trends)
    .map((item) => `
      <article class="data-card">
        <span class="muted">${item.owner}</span>
        <h3>${item.title}</h3>
        <p>${item.detail}</p>
      </article>
    `)
    .join("");
}

function getCohortSummary() {
  const cohortStudents = getAllStudents();
  const readiness = cohortStudents.map((student) => getReadiness(student));
  const score = Math.round(readiness.reduce((sum, item) => sum + item.score, 0) / readiness.length);
  const ready = readiness.filter((item) => item.score >= 82).length;
  const almostReady = readiness.filter((item) => item.score >= 68 && item.score < 82).length;
  const needsIntervention = readiness.filter((item) => item.score < 68).length;
  const gapCounts = {};

  cohortStudents.forEach((student) => {
    getMissingEvidence(student).forEach((gap) => {
      gapCounts[gap] = (gapCounts[gap] || 0) + 1;
    });
  });

  const trends = Object.entries(gapCounts)
    .map(([skill, count]) => ({
      skill: normalizeGapLabel(skill),
      count,
      percent: Math.round((count / cohortStudents.length) * 100)
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return { score, ready, almostReady, needsIntervention, trends };
}

function normalizeGapLabel(gap) {
  const labels = {
    "REST API": "REST API",
    "data visualization": "Data visualization",
    "portfolio evidence": "Portfolio evidence",
    "communication proof": "Communication"
  };
  return labels[gap] || gap;
}

function getInterventions(trends) {
  const interventions = {
    "REST API": {
      owner: "Academic team",
      title: "Run a REST API portfolio workshop for Year 1 CS students",
      detail: "Help students ship a small API, document endpoints, and connect it to a frontend."
    },
    "Data visualization": {
      owner: "Career office",
      title: "Launch a dashboard project clinic",
      detail: "Use public datasets and teach students how to turn analysis into a readable portfolio story."
    },
    "Portfolio evidence": {
      owner: "Career office",
      title: "Host portfolio evidence reviews",
      detail: "Students bring one project and leave with a clearer case study, screenshots, and proof of contribution."
    },
    "Communication": {
      owner: "Employer relations",
      title: "Invite employers for mock project walkthroughs",
      detail: "Students practice explaining technical work to hiring managers and non-technical stakeholders."
    }
  };

  const items = trends.map((trend) => interventions[trend.skill]).filter(Boolean);
  return items.length ? items : [
    {
      owner: "Career office",
      title: "Maintain monthly readiness reviews",
      detail: "The cohort is broadly ready. Keep checking evidence quality before internship season."
    }
  ];
}

function renderAbout() {
  $("#buildPlan").innerHTML = [
    ["Week 1", "Build profiles, role briefs, seeded data, and static auth-free navigation."],
    ["Week 2", "Ship student readiness, internship matching, and skill gap planning."],
    ["Week 3", "Ship employer shortlist, match explanations, and university readiness trends."],
    ["Week 4", "Add tests, polish responsive UI, deploy live demo, and prepare handoff notes."]
  ]
    .map(([title, text]) => `
      <article class="data-card">
        <span class="muted">${title}</span>
        <h3>${title.replace("Week ", "Build phase ")}</h3>
        <p>${text}</p>
      </article>
    `)
    .join("");
}

function renderTags(items, label) {
  if (!items.length) {
    return `<span class="tag is-muted">${label}: none</span>`;
  }
  return items.map((item) => `<span class="tag">${label}: ${item}</span>`).join("");
}

document.addEventListener("DOMContentLoaded", init);
