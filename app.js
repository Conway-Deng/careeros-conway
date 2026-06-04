const educationLevels = [
  { id: "secondary-or-below", label: "Secondary school or below" },
  { id: "foundation-pre-u", label: "Foundation / Pre-university" },
  { id: "diploma-associate", label: "Diploma / Associate degree" },
  { id: "bachelors", label: "Bachelor's degree" },
  { id: "masters", label: "Master's degree" },
  { id: "doctorate-phd", label: "Doctorate / PhD" },
  { id: "other-education", label: "Other" }
];

const degreeOptionsByEducation = {
  "secondary-or-below": ["General secondary education", "Computer science / IT interest", "Business / commerce interest", "Science stream", "Arts / humanities stream", "Other"],
  "foundation-pre-u": ["Computing / IT pathway", "Business / finance pathway", "Engineering pathway", "Law pathway", "Medicine / healthcare pathway", "Arts / design pathway", "Other"],
  "diploma-associate": ["Information Technology", "Software Engineering", "Business Administration", "Accounting", "Finance", "Design / Media", "Engineering Technology", "Hospitality / Tourism", "Other"],
  "bachelors": ["Computer Science", "Software Engineering", "Information Systems", "Data Science / Statistics", "Business Analytics", "Accounting / Finance", "Economics", "Business / Management", "Law", "Engineering", "Medicine / Healthcare", "Marketing / Communications", "Design / Media", "Psychology / Social Science", "Other"],
  "masters": ["Computer Science", "Data Science / AI", "Information Systems", "Business Analytics", "MBA / Management", "Finance", "Accounting", "Law", "Engineering", "Public Policy", "Education", "Other"],
  "doctorate-phd": ["Computer Science / AI", "Data Science / Statistics", "Engineering", "Business / Management", "Finance / Economics", "Law", "Medicine / Healthcare", "Social Science", "Education", "Other"],
  "other-education": ["Other"]
};

const degreeIndustryMap = {
  "General secondary education": ["Technology", "Business / Management", "Marketing", "Design / UX", "Operations", "Education"],
  "Computer science / IT interest": ["Technology", "Software Engineering", "Data / AI", "Cybersecurity", "Cloud Infrastructure", "Product / SaaS"],
  "Business / commerce interest": ["Finance / Banking", "Accounting / Audit", "Marketing", "Operations", "Consulting"],
  "Science stream": ["Engineering", "Healthcare", "Data / AI", "Research", "Technology"],
  "Arts / humanities stream": ["Marketing", "Media / Creative", "Design / UX", "Legal Practice", "Education", "Public Policy"],
  "Computing / IT pathway": ["Technology", "Software Engineering", "Data / AI", "Cybersecurity", "Cloud Infrastructure", "Product / SaaS"],
  "Business / finance pathway": ["Finance / Banking", "Accounting / Audit", "Consulting", "Operations", "Marketing"],
  "Engineering pathway": ["Engineering", "Manufacturing", "Energy", "Operations", "Technology"],
  "Law pathway": ["Legal Practice", "Compliance", "Corporate Legal", "Public Policy"],
  "Medicine / healthcare pathway": ["Healthcare", "HealthTech", "Clinical Research", "Public Health"],
  "Arts / design pathway": ["Design / UX", "Media / Creative", "Marketing", "Product / SaaS"],
  "Information Technology": ["Technology", "Software Engineering", "Cybersecurity", "Cloud Infrastructure", "IT Consulting"],
  "Software Engineering": ["Technology", "Software Engineering", "Cloud Infrastructure", "Cybersecurity", "Product / SaaS", "IT Consulting"],
  "Business Administration": ["Operations", "Consulting", "Marketing", "HR", "Sales / Customer Success"],
  "Accounting": ["Accounting / Audit", "Tax", "Finance / Banking", "Risk / Compliance"],
  "Finance": ["Finance / Banking", "FinTech", "Risk / Compliance", "Consulting"],
  "Design / Media": ["Design / UX", "Media / Creative", "Product / SaaS", "Marketing"],
  "Engineering Technology": ["Engineering", "Manufacturing", "Energy", "Operations", "Technology"],
  "Hospitality / Tourism": ["Operations", "Sales / Customer Success", "Marketing", "HR"],
  "Computer Science": ["Technology", "Software Engineering", "Data / AI", "Cybersecurity", "Cloud Infrastructure", "FinTech", "Product / SaaS", "IT Consulting"],
  "Information Systems": ["Technology", "Data / AI", "IT Consulting", "Product / SaaS", "Operations", "Finance / Banking"],
  "Data Science / Statistics": ["Data / AI", "Finance / Banking", "Technology", "Consulting", "Research"],
  "Data Science / AI": ["Data / AI", "Technology", "Research", "Product / SaaS", "Finance / Banking"],
  "Business Analytics": ["Data / AI", "Consulting", "Finance / Banking", "Product / SaaS", "Operations"],
  "Accounting / Finance": ["Accounting / Audit", "Finance / Banking", "Tax", "Risk / Compliance", "FinTech", "Consulting"],
  "Economics": ["Finance / Banking", "Consulting", "Public Policy", "Research", "Data / AI"],
  "Business / Management": ["Consulting", "Operations", "Marketing", "HR", "Product / SaaS"],
  "MBA / Management": ["Consulting", "Operations", "Product / SaaS", "Finance / Banking", "HR"],
  "Law": ["Legal Practice", "Compliance", "Risk / Governance", "Public Policy", "Corporate Legal"],
  "Engineering": ["Engineering", "Manufacturing", "Energy", "Operations", "Technology"],
  "Medicine / Healthcare": ["Healthcare", "HealthTech", "Clinical Research", "Public Health"],
  "Marketing / Communications": ["Marketing", "Media / Creative", "Sales / Customer Success", "Product / SaaS"],
  "Psychology / Social Science": ["HR", "Research", "Education", "Community / Social Impact", "Consulting"],
  "Finance / Economics": ["Finance / Banking", "Risk / Compliance", "Consulting", "Public Policy", "Research"],
  "Social Science": ["HR", "Research", "Education", "Community / Social Impact", "Consulting"],
  "Public Policy": ["Public Policy", "Compliance", "Research", "Community / Social Impact"],
  "Education": ["Education", "Research", "Community / Social Impact", "HR"],
  "Other": ["Other / custom industry"]
};

function slugify(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function getRelatedIndustriesForDegree(label) {
  return degreeIndustryMap[label] || ["Other / custom industry"];
}

function createDegreeOption(educationLevelId, label) {
  return {
    id: `${educationLevelId}-${slugify(label)}`,
    label,
    family: educationLevels.find((level) => level.id === educationLevelId)?.label || "Other",
    educationLevel: educationLevelId,
    relatedIndustries: getRelatedIndustriesForDegree(label)
  };
}

const degreeTaxonomy = Object.entries(degreeOptionsByEducation).flatMap(([educationLevelId, labels]) => labels.map((label) => createDegreeOption(educationLevelId, label)));

const transferableSkills = ["Communication", "Research", "Problem solving", "Stakeholder management", "Portfolio evidence"];

const skillsByIndustry = {
  "Technology": ["C", "Java", "Python", "JavaScript", "React", "REST API", "SQL", "Git", "Testing / QA", "Cloud fundamentals", "Cybersecurity", "Portfolio evidence"],
  "Software Engineering": ["C", "Java", "Python", "JavaScript", "React", "REST API", "SQL", "Git", "Testing / QA", "System design basics", "Portfolio evidence"],
  "Data / AI": ["Python", "SQL", "Data visualization", "Statistics", "Machine learning basics", "AI prompting", "Dashboard design", "Research", "Portfolio evidence"],
  "Cybersecurity": ["Cybersecurity", "Networking basics", "Linux basics", "Python", "Risk assessment", "Security operations", "Cloud fundamentals", "Communication"],
  "Cloud Infrastructure": ["Cloud fundamentals", "Linux basics", "Networking basics", "Python", "REST API", "Monitoring basics", "Deployment basics", "Communication"],
  "Finance / Banking": ["Financial analysis", "Excel", "SQL", "Data visualization", "Risk analysis", "Communication", "Stakeholder management"],
  "Accounting / Audit": ["Financial reporting", "IFRS basics", "Audit basics", "Tax basics", "Excel", "Accounting software", "Communication"],
  "Tax": ["Tax basics", "Financial reporting", "Compliance", "Excel", "Research", "Communication"],
  "Legal Practice": ["Legal research", "Case analysis", "Contract drafting", "Legal writing", "Compliance", "Negotiation", "Research"],
  "Compliance": ["Compliance", "Risk assessment", "Legal research", "Policy analysis", "Communication", "Stakeholder management"],
  "Risk / Compliance": ["Compliance", "Risk assessment", "Legal research", "Policy analysis", "Communication", "Stakeholder management"],
  "Risk / Governance": ["Compliance", "Risk assessment", "Policy analysis", "Communication", "Stakeholder management"],
  "Corporate Legal": ["Legal research", "Contract drafting", "Compliance", "Legal writing", "Stakeholder management"],
  "Public Policy": ["Policy analysis", "Research", "Legal writing", "Communication", "Stakeholder management"],
  "IT Consulting": ["Research", "Communication", "Stakeholder management", "Data visualization", "Problem solving", "Presentation", "Business analysis"],
  "Consulting": ["Research", "Communication", "Stakeholder management", "Data visualization", "Problem solving", "Presentation", "Business analysis"],
  "Marketing": ["Content strategy", "SEO basics", "Campaign analysis", "Communication", "Data visualization", "Customer research"],
  "Media / Creative": ["Content strategy", "Campaign analysis", "Communication", "Customer research", "Presentation"],
  "Design / UX": ["UX research", "Wireframing", "Figma", "User testing", "Communication", "Product thinking"],
  "Product / SaaS": ["Product thinking", "Research", "Communication", "Data visualization", "Stakeholder management", "AI prompting"],
  "FinTech": ["SQL", "Data visualization", "Risk analysis", "Financial analysis", "Python", "Communication"],
  "Operations": ["Process mapping", "Excel", "SQL", "Stakeholder management", "Communication", "Problem solving"],
  "HR": ["Recruitment basics", "People analytics", "Communication", "Stakeholder management", "Research", "HR operations"],
  "Engineering": ["Problem solving", "Research", "Data visualization", "Communication", "Project coordination"],
  "Manufacturing": ["Process mapping", "Excel", "Problem solving", "Operations planning", "Communication"],
  "Energy": ["Research", "Data visualization", "Risk assessment", "Project coordination", "Communication"],
  "Healthcare": ["Research", "Communication", "Data analysis", "Ethics basics", "Stakeholder management"],
  "HealthTech": ["Research", "Data visualization", "Product thinking", "Communication", "Python"],
  "Clinical Research": ["Research", "Statistics", "Communication", "Data analysis", "Ethics basics"],
  "Public Health": ["Research", "Data visualization", "Communication", "Policy analysis"],
  "Sales / Customer Success": ["Communication", "Customer research", "Stakeholder management", "Presentation", "Problem solving"],
  "Education": ["Communication", "Research", "Curriculum design", "Presentation", "Stakeholder management"],
  "Community / Social Impact": ["Research", "Communication", "Stakeholder management", "Policy analysis", "Program coordination"],
  "Other / custom industry": transferableSkills
};

const credentialsByIndustry = {
  "Technology": ["AWS Cloud Practitioner", "Microsoft Azure Fundamentals (AZ-900)", "Google Data Analytics Certificate", "Google Cybersecurity Certificate", "CompTIA A+", "CompTIA Network+", "CompTIA Security+", "Cisco CCNA", "Oracle Java Certification", "Microsoft Power BI PL-300", "MCM/ICM Meritorious Winner or above", "Other"],
  "Software Engineering": ["AWS Cloud Practitioner", "Microsoft Azure Fundamentals (AZ-900)", "Oracle Java Certification", "CompTIA A+", "MCM/ICM Meritorious Winner or above", "Other"],
  "Data / AI": ["Google Data Analytics Certificate", "Microsoft Power BI PL-300", "IBM Data Science Professional Certificate", "AWS Cloud Practitioner", "MCM/ICM Meritorious Winner or above", "Kaggle competition award", "Other"],
  "Cybersecurity": ["Google Cybersecurity Certificate", "CompTIA Security+", "CompTIA Network+", "Cisco CCNA", "AWS Cloud Practitioner", "Other"],
  "Cloud Infrastructure": ["AWS Cloud Practitioner", "Microsoft Azure Fundamentals (AZ-900)", "CompTIA Network+", "Cisco CCNA", "Other"],
  "Finance / Banking": ["CFA Level I or above", "FRM Part I or above", "ACCA", "CPA", "CIMA", "CMA", "Bloomberg Market Concepts", "Other"],
  "Accounting / Audit": ["ACCA", "CPA", "ICAEW", "CIMA", "CMA", "Certified Internal Auditor (CIA)", "Other"],
  "Tax": ["ACCA", "CPA", "Tax training certificate", "Legal / regulatory training", "Other"],
  "Legal Practice": ["Bar qualification / bar course", "SQE / LPC or equivalent", "CLP Malaysia or equivalent", "Moot court award", "Legal writing competition award", "Other"],
  "Compliance": ["Compliance certification", "Risk management certification", "Anti-money laundering certificate", "Legal / regulatory training", "Other"],
  "Risk / Compliance": ["Compliance certification", "Risk management certification", "Anti-money laundering certificate", "Legal / regulatory training", "Other"],
  "Marketing": ["Google Analytics Certification", "HubSpot Content Marketing", "Meta Digital Marketing Associate", "Google Ads Certification", "Other"],
  "Design / UX": ["Google UX Design Certificate", "Figma certification / verified course", "UX portfolio case study", "Design award", "Other"],
  "Consulting": ["Case competition finalist / winner", "MCM/ICM Meritorious Winner or above", "Google Data Analytics Certificate", "Other"],
  "IT Consulting": ["Case competition finalist / winner", "MCM/ICM Meritorious Winner or above", "Google Data Analytics Certificate", "Other"],
  "Product / SaaS": ["Google Data Analytics Certificate", "UX portfolio case study", "Case competition finalist / winner", "Other"]
};

const interestsByIndustry = {
  "Technology": ["frontend", "backend", "full-stack", "data", "AI product", "cybersecurity", "cloud", "fintech", "SaaS"],
  "Software Engineering": ["frontend", "backend", "full-stack", "mobile", "platform", "testing", "SaaS"],
  "Data / AI": ["data analytics", "machine learning", "AI product", "business intelligence", "research", "fintech"],
  "Finance / Banking": ["banking", "investment", "audit", "tax", "risk", "fintech", "business analytics"],
  "Accounting / Audit": ["audit", "tax", "financial reporting", "risk", "compliance"],
  "Legal Practice": ["corporate law", "compliance", "dispute resolution", "legal research", "public policy"],
  "Compliance": ["compliance", "risk", "governance", "policy", "financial crime"],
  "Marketing": ["content", "growth", "campaigns", "analytics", "brand", "customer research"],
  "Design / UX": ["UX research", "product design", "wireframing", "user testing", "service design"],
  "Consulting": ["strategy", "operations", "technology consulting", "case interviews", "business analysis"],
  "Operations": ["process improvement", "supply chain", "automation", "analytics", "service operations"],
  "HR": ["recruitment", "people analytics", "learning", "employee experience", "HR operations"],
  "Other / custom industry": ["exploration", "career pivot", "research", "portfolio building"]
};

const skillCatalog = [
  ...new Set([
    ...Object.values(skillsByIndustry).flat(),
    ...transferableSkills,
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
  ])
];

const students = [
  {
    id: "student-1",
    name: "Alya Tan",
    university: "University of Nottingham Malaysia",
    educationLevel: "bachelors",
    degreeId: "bachelors-computer-science",
    degree: "Computer Science",
    customEducationMajor: "",
    year: "Year 2",
    targetSector: "Technology",
    targetIndustry: "Technology",
    customTargetIndustry: "",
    skills: ["React", "Data visualization", "Communication", "Product thinking"],
    selectedSkills: ["React", "Data visualization", "Communication", "Product thinking"],
    certificates: ["Google Data Analytics Certificate"],
    selectedCredentials: ["Google Data Analytics Certificate"],
    otherCredentialText: "",
    experienceLength: "0-6 months",
    careerInterests: ["software", "data", "AI product"],
    selectedCareerInterests: ["frontend", "data", "AI product"],
    otherCareerInterestText: "",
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
    name: "CareerBridge Labs",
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
    company: "CareerBridge Labs",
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

const careerPaths = [
  {
    title: "Software Engineer",
    sector: "Technology",
    typicalFirstRoles: ["Software Engineering Intern", "Junior Software Developer", "Application Developer"],
    relevantSkills: ["C", "Java", "Python", "REST API", "SQL", "Communication", "Portfolio evidence"],
    helpfulCredentials: ["AWS Cloud Practitioner"],
    alignedDegrees: ["Computer Science", "Software Engineering", "Information Systems"],
    alignedIndustries: ["Technology", "Software Engineering", "Product / SaaS"],
    explanation: "Software engineering is a realistic direction when programming, problem solving, API, database, and portfolio signals are present.",
    tradeOffs: "Breadth helps early on, but employers still need proof that code can be shipped, reviewed, and explained.",
    nextSteps: ["Ship one small full-stack feature", "Write a README with setup steps and screenshots", "Practice explaining one technical decision"],
    interestKeywords: ["software", "engineering", "backend", "frontend", "full-stack", "technology"],
    compatibleWorkModes: ["Hybrid", "Remote", "On-site"]
  },
  {
    title: "Frontend Developer",
    sector: "Technology",
    typicalFirstRoles: ["Frontend Intern", "UI Developer Intern", "Product Engineering Intern"],
    relevantSkills: ["React", "JavaScript", "Communication", "Product thinking", "Dashboard design", "Portfolio evidence"],
    helpfulCredentials: [],
    alignedDegrees: ["Computer Science", "Software Engineering", "Information Systems", "Design Technology"],
    alignedIndustries: ["Technology", "Software Engineering", "Product / SaaS", "Design / UX"],
    explanation: "Frontend development fits students who combine interface building, product judgment, and evidence of usable projects.",
    tradeOffs: "The route is visible and portfolio-friendly, but weak API or testing evidence can limit role range.",
    nextSteps: ["Polish one React project", "Add responsive states and accessibility checks", "Connect the frontend to a small API"],
    interestKeywords: ["frontend", "software", "product", "ui", "web"],
    compatibleWorkModes: ["Hybrid", "Remote", "On-site"]
  },
  {
    title: "Backend Developer",
    sector: "Technology",
    typicalFirstRoles: ["Backend Intern", "API Developer Intern", "Platform Engineering Intern"],
    relevantSkills: ["Java", "Python", "REST API", "SQL", "Communication", "Portfolio evidence"],
    helpfulCredentials: ["AWS Cloud Practitioner"],
    alignedDegrees: ["Computer Science", "Software Engineering", "Information Systems"],
    alignedIndustries: ["Technology", "Software Engineering", "Cloud Infrastructure", "Product / SaaS"],
    explanation: "Backend development becomes more realistic when the profile shows API, database, programming, and documentation signals.",
    tradeOffs: "Backend paths reward depth and reliability, so missing tests, deployment, or documentation can make fit harder to prove.",
    nextSteps: ["Build a documented REST API", "Add database queries and validation", "Deploy a small demo endpoint"],
    interestKeywords: ["backend", "api", "software", "cloud", "systems"],
    compatibleWorkModes: ["Hybrid", "Remote", "On-site"]
  },
  {
    title: "Data Analyst",
    sector: "Data / Finance",
    typicalFirstRoles: ["Data Analyst Intern", "Business Intelligence Intern", "Reporting Analyst Intern"],
    relevantSkills: ["SQL", "Python", "Data visualization", "Dashboard design", "Communication", "Research"],
    helpfulCredentials: ["Google Data Analytics Certificate", "Microsoft Power BI PL-300"],
    alignedDegrees: ["Computer Science", "Business Analytics", "Data Science", "Information Systems", "Statistics"],
    alignedIndustries: ["Data / AI", "Finance / Banking", "Technology", "Consulting"],
    explanation: "Data analytics is a realistic direction when SQL, dashboards, analysis, and communication signals appear together.",
    tradeOffs: "A dashboard alone is not enough; reviewers need to see data cleaning, assumptions, and business interpretation.",
    nextSteps: ["Turn one dataset into a dashboard", "Write three insights with caveats", "Add SQL snippets or a notebook to the portfolio"],
    interestKeywords: ["data", "analytics", "fintech", "finance", "insights"],
    compatibleWorkModes: ["Hybrid", "Remote", "On-site"]
  },
  {
    title: "AI Product Intern",
    sector: "Technology",
    typicalFirstRoles: ["AI Product Intern", "Product Analyst Intern", "AI Workflow Intern"],
    relevantSkills: ["AI prompting", "Product thinking", "Research", "Communication", "Python", "Portfolio evidence"],
    helpfulCredentials: ["Google Data Analytics Certificate", "AWS Cloud Practitioner"],
    alignedDegrees: ["Computer Science", "Software Engineering", "Information Systems", "Business Analytics"],
    alignedIndustries: ["Technology", "Data / AI", "Product / SaaS", "FinTech"],
    explanation: "AI product work fits profiles that combine technical curiosity, user research, product framing, and careful communication.",
    tradeOffs: "This route can sound broad, so the profile needs concrete product decisions, experiments, and responsible AI caveats.",
    nextSteps: ["Prototype one AI-assisted workflow", "Document user problem, prompt limits, and evaluation criteria", "Add a short product memo"],
    interestKeywords: ["ai", "AI product", "product", "software", "innovation"],
    compatibleWorkModes: ["Hybrid", "Remote"]
  },
  {
    title: "Business Analyst",
    sector: "Consulting / Operations",
    typicalFirstRoles: ["Business Analyst Intern", "Technology Consulting Intern", "Operations Analyst Intern"],
    relevantSkills: ["Stakeholder management", "Research", "SQL", "Communication", "Data visualization", "Product thinking"],
    helpfulCredentials: ["Google Data Analytics Certificate", "Case competition finalist / winner"],
    alignedDegrees: ["Business Analytics", "Information Systems", "Computer Science", "Management"],
    alignedIndustries: ["Consulting", "IT Consulting", "Operations", "Finance / Banking"],
    explanation: "Business analysis fits students who can connect data, process understanding, stakeholder needs, and clear recommendations.",
    tradeOffs: "The path needs strong communication proof; technical skill alone will not show consulting or stakeholder readiness.",
    nextSteps: ["Map one process and identify bottlenecks", "Create a one-page recommendation memo", "Practice presenting trade-offs to a non-technical reader"],
    interestKeywords: ["business", "consulting", "fintech", "operations", "product"],
    compatibleWorkModes: ["Hybrid", "On-site", "Remote"]
  },
  {
    title: "Cybersecurity Analyst",
    sector: "Cybersecurity",
    typicalFirstRoles: ["Cybersecurity Intern", "Security Operations Intern", "Risk Analyst Intern"],
    relevantSkills: ["Cybersecurity", "Python", "Research", "Communication", "SQL"],
    helpfulCredentials: ["Google Cybersecurity Certificate", "CompTIA Security+", "AWS Cloud Practitioner"],
    alignedDegrees: ["Computer Science", "Software Engineering", "Information Systems", "Cybersecurity"],
    alignedIndustries: ["Cybersecurity", "Technology", "Cloud Infrastructure", "Risk / Compliance"],
    explanation: "Cybersecurity is a realistic exploration path when the profile shows technical fundamentals, research habits, and risk awareness.",
    tradeOffs: "Security roles often require sharper proof of labs, threat modeling, or basic networking knowledge than general software roles.",
    nextSteps: ["Complete a beginner security lab", "Write a short threat model for a web app", "Document basic network and access-control concepts"],
    interestKeywords: ["security", "cybersecurity", "risk", "cloud", "technology"],
    compatibleWorkModes: ["Hybrid", "On-site", "Remote"]
  },
  {
    title: "Product Manager",
    sector: "Technology",
    typicalFirstRoles: ["Associate Product Intern", "Product Operations Intern", "Product Analyst Intern"],
    relevantSkills: ["Product thinking", "Research", "Communication", "Stakeholder management", "Data visualization"],
    helpfulCredentials: ["Google Data Analytics Certificate", "Case competition finalist / winner"],
    alignedDegrees: ["Computer Science", "Business Analytics", "Information Systems", "Management"],
    alignedIndustries: ["Product / SaaS", "Technology", "Data / AI", "Marketing"],
    explanation: "Product management is worth exploring when the student can show user understanding, prioritisation, communication, and data-informed decisions.",
    tradeOffs: "Early product roles are competitive; the strongest profiles show shipped work or decisions, not only interest in product.",
    nextSteps: ["Write a product teardown", "Prioritise three improvements with evidence", "Interview two users and summarize findings"],
    interestKeywords: ["product", "AI product", "software", "fintech", "strategy"],
    compatibleWorkModes: ["Hybrid", "On-site", "Remote"]
  },
  {
    title: "Cloud / DevOps Associate",
    sector: "Cloud Infrastructure",
    typicalFirstRoles: ["Cloud Intern", "DevOps Intern", "Platform Operations Intern"],
    relevantSkills: ["Cloud fundamentals", "Python", "REST API", "SQL", "Communication"],
    helpfulCredentials: ["AWS Cloud Practitioner", "Microsoft Azure Fundamentals (AZ-900)"],
    alignedDegrees: ["Computer Science", "Software Engineering", "Information Systems"],
    alignedIndustries: ["Cloud Infrastructure", "Technology", "Software Engineering"],
    explanation: "Cloud and DevOps paths become realistic when software fundamentals connect with deployment, reliability, and infrastructure curiosity.",
    tradeOffs: "The path may require extra proof beyond coursework, especially deployment, monitoring, and command-line comfort.",
    nextSteps: ["Deploy a small app to a cloud-like environment", "Document environment variables and deployment steps", "Study basic networking and monitoring terms"],
    interestKeywords: ["cloud", "devops", "software", "backend", "infrastructure"],
    compatibleWorkModes: ["Hybrid", "Remote", "On-site"]
  },
  {
    title: "QA / Test Engineer",
    sector: "Technology",
    typicalFirstRoles: ["QA Intern", "Test Automation Intern", "Software Quality Intern"],
    relevantSkills: ["Testing / QA", "Python", "REST API", "Communication", "Research"],
    helpfulCredentials: [],
    alignedDegrees: ["Computer Science", "Software Engineering", "Information Systems"],
    alignedIndustries: ["Technology", "Software Engineering"],
    explanation: "QA and test engineering fit students who like structured problem finding, quality checks, automation, and clear bug communication.",
    tradeOffs: "Manual testing alone can narrow options, so automation evidence and technical debugging proof matter.",
    nextSteps: ["Write test cases for an existing project", "Automate two checks with Python or JavaScript", "Document one bug clearly with reproduction steps"],
    interestKeywords: ["qa", "testing", "software", "quality", "automation"],
    compatibleWorkModes: ["Hybrid", "Remote", "On-site"]
  },
  {
    title: "Financial Analyst",
    sector: "Finance / Banking",
    typicalFirstRoles: ["Finance Intern", "Financial Analyst Intern", "Investment Analyst Intern"],
    relevantSkills: ["Financial analysis", "Excel", "SQL", "Data visualization", "Risk analysis", "Communication"],
    helpfulCredentials: ["CFA Level I or above", "FRM Part I or above", "Bloomberg Market Concepts"],
    alignedDegrees: ["Accounting / Finance", "Business Analytics", "Data Science / Statistics"],
    alignedIndustries: ["Finance / Banking", "FinTech", "Consulting"],
    explanation: "Financial analysis fits profiles with finance interest, analytical discipline, spreadsheet strength, and communication evidence.",
    tradeOffs: "The path is competitive and can require stronger finance-specific credentials or modelling examples.",
    nextSteps: ["Build a simple financial model", "Summarize one company or market in a one-page brief", "Add Excel or dashboard evidence"],
    interestKeywords: ["banking", "investment", "finance", "fintech", "business analytics"],
    compatibleWorkModes: ["Hybrid", "On-site", "Remote"]
  },
  {
    title: "Accounting / Audit Associate",
    sector: "Accounting / Audit",
    typicalFirstRoles: ["Audit Intern", "Accounting Associate", "Assurance Intern"],
    relevantSkills: ["Financial reporting", "IFRS basics", "Audit basics", "Excel", "Communication", "Research"],
    helpfulCredentials: ["ACCA", "CPA", "ICAEW", "CIMA", "Certified Internal Auditor (CIA)"],
    alignedDegrees: ["Accounting / Finance"],
    alignedIndustries: ["Accounting / Audit", "Tax", "Finance / Banking"],
    explanation: "Accounting and audit routes fit profiles with finance coursework, reporting basics, structured evidence, and detail orientation.",
    tradeOffs: "This route values recognised professional credentials; unrelated profiles need stronger bridging coursework or project evidence.",
    nextSteps: ["Document a simple audit or reporting case", "Revise IFRS and Excel fundamentals", "Map a credential path such as ACCA or CPA"],
    interestKeywords: ["audit", "tax", "financial reporting", "accounting", "risk"],
    compatibleWorkModes: ["Hybrid", "On-site"]
  },
  {
    title: "Risk / Compliance Analyst",
    sector: "Risk / Compliance",
    typicalFirstRoles: ["Risk Intern", "Compliance Analyst Intern", "Governance Intern"],
    relevantSkills: ["Compliance", "Risk assessment", "Policy analysis", "Communication", "Stakeholder management", "Research"],
    helpfulCredentials: ["Compliance certification", "Risk management certification", "Anti-money laundering certificate", "Legal / regulatory training"],
    alignedDegrees: ["Law", "Accounting / Finance", "Business Analytics", "Psychology / Social Science"],
    alignedIndustries: ["Risk / Compliance", "Compliance", "Finance / Banking", "Corporate Legal"],
    explanation: "Risk and compliance paths fit students who connect policy, evidence, stakeholder communication, and structured judgment.",
    tradeOffs: "The work can be documentation-heavy, so profiles need proof of careful writing and regulatory reasoning.",
    nextSteps: ["Write a short compliance case note", "Map one risk control process", "Add a policy or regulatory research sample"],
    interestKeywords: ["risk", "compliance", "governance", "policy", "financial crime"],
    compatibleWorkModes: ["Hybrid", "On-site", "Remote"]
  },
  {
    title: "Management Consulting Analyst",
    sector: "Consulting",
    typicalFirstRoles: ["Consulting Intern", "Business Analyst Intern", "Strategy Analyst Intern"],
    relevantSkills: ["Research", "Communication", "Stakeholder management", "Problem solving", "Presentation", "Business analysis"],
    helpfulCredentials: ["Case competition finalist / winner", "MCM/ICM Meritorious Winner or above", "Google Data Analytics Certificate"],
    alignedDegrees: ["Business Analytics", "Accounting / Finance", "Computer Science", "Engineering", "Psychology / Social Science"],
    alignedIndustries: ["Consulting", "IT Consulting", "Operations", "Finance / Banking"],
    explanation: "Consulting is a realistic exploration path when a profile shows structured problem solving, research, presentation, and stakeholder signals.",
    tradeOffs: "The route rewards communication under ambiguity; missing case or presentation evidence can weaken fit.",
    nextSteps: ["Create one case-style recommendation deck", "Practice a market sizing or operations problem", "Add a concise project memo"],
    interestKeywords: ["strategy", "consulting", "operations", "business analysis", "case interviews"],
    compatibleWorkModes: ["Hybrid", "On-site", "Remote"]
  },
  {
    title: "Legal Assistant / Paralegal",
    sector: "Legal Practice",
    typicalFirstRoles: ["Legal Intern", "Paralegal Assistant", "Legal Research Assistant"],
    relevantSkills: ["Legal research", "Case analysis", "Contract drafting", "Legal writing", "Research", "Communication"],
    helpfulCredentials: ["Moot court award", "Legal writing competition award", "CLP Malaysia or equivalent"],
    alignedDegrees: ["Law"],
    alignedIndustries: ["Legal Practice", "Corporate Legal", "Public Policy"],
    explanation: "Legal assistant and paralegal routes fit profiles with legal study, research, drafting, and careful writing evidence.",
    tradeOffs: "Non-law profiles can still pivot, but they need strong legal research samples or relevant credentials.",
    nextSteps: ["Write a short case brief", "Annotate one contract clause", "Add a legal research or writing sample"],
    interestKeywords: ["corporate law", "legal research", "dispute resolution", "public policy"],
    compatibleWorkModes: ["Hybrid", "On-site"]
  },
  {
    title: "Compliance Analyst",
    sector: "Compliance",
    typicalFirstRoles: ["Compliance Intern", "Regulatory Analyst Intern", "Governance Assistant"],
    relevantSkills: ["Compliance", "Risk assessment", "Legal research", "Policy analysis", "Communication", "Stakeholder management"],
    helpfulCredentials: ["Compliance certification", "Anti-money laundering certificate", "Legal / regulatory training", "Risk management certification"],
    alignedDegrees: ["Law", "Accounting / Finance", "Business Analytics"],
    alignedIndustries: ["Compliance", "Risk / Compliance", "Corporate Legal", "Finance / Banking"],
    explanation: "Compliance analysis fits profiles that can interpret rules, document decisions, and communicate risk clearly.",
    tradeOffs: "The path can be detail-heavy and regulated; pivot profiles need stronger legal, finance, or policy evidence.",
    nextSteps: ["Summarize one regulatory change", "Map a simple compliance checklist", "Add a policy analysis or risk memo"],
    interestKeywords: ["compliance", "governance", "policy", "financial crime", "risk"],
    compatibleWorkModes: ["Hybrid", "On-site", "Remote"]
  },
  {
    title: "Corporate Legal Trainee",
    sector: "Corporate Legal",
    typicalFirstRoles: ["Corporate Legal Intern", "Legal Trainee", "Contracts Intern"],
    relevantSkills: ["Contract drafting", "Legal writing", "Compliance", "Stakeholder management", "Research"],
    helpfulCredentials: ["Bar qualification / bar course", "SQE / LPC or equivalent", "CLP Malaysia or equivalent", "Moot court award"],
    alignedDegrees: ["Law"],
    alignedIndustries: ["Corporate Legal", "Legal Practice", "Compliance"],
    explanation: "Corporate legal work fits students who combine legal foundations with contracts, compliance, and business communication.",
    tradeOffs: "The path needs strong writing and attention to detail; general interest alone is not enough.",
    nextSteps: ["Draft a sample clause summary", "Map one compliance requirement", "Prepare a legal writing portfolio sample"],
    interestKeywords: ["corporate law", "compliance", "contracts", "legal research"],
    compatibleWorkModes: ["Hybrid", "On-site"]
  },
  {
    title: "Digital Marketing Analyst",
    sector: "Marketing",
    typicalFirstRoles: ["Digital Marketing Intern", "Growth Analyst Intern", "Campaign Analyst Intern"],
    relevantSkills: ["Content strategy", "SEO basics", "Campaign analysis", "Communication", "Data visualization", "Customer research"],
    helpfulCredentials: ["Google Analytics Certification", "HubSpot Content Marketing", "Meta Digital Marketing Associate", "Google Ads Certification"],
    alignedDegrees: ["Marketing / Communications", "Business Analytics", "Design / Media"],
    alignedIndustries: ["Marketing", "Media / Creative", "Sales / Customer Success"],
    explanation: "Digital marketing analysis fits profiles that combine audience understanding, campaign metrics, communication, and creative testing.",
    tradeOffs: "The path needs evidence of campaign thinking or analytics; generic social media interest is weak evidence.",
    nextSteps: ["Audit one campaign funnel", "Create a simple content experiment plan", "Build a small performance dashboard"],
    interestKeywords: ["content", "growth", "campaigns", "analytics", "brand"],
    compatibleWorkModes: ["Hybrid", "Remote", "On-site"]
  },
  {
    title: "UX Researcher",
    sector: "Design / UX",
    typicalFirstRoles: ["UX Research Intern", "Product Research Intern", "User Research Assistant"],
    relevantSkills: ["UX research", "User testing", "Wireframing", "Communication", "Product thinking", "Research"],
    helpfulCredentials: ["Google UX Design Certificate", "UX portfolio case study", "Design award"],
    alignedDegrees: ["Design / Media", "Psychology / Social Science", "Marketing / Communications", "Computer Science"],
    alignedIndustries: ["Design / UX", "Product / SaaS", "Marketing"],
    explanation: "UX research fits students who can investigate user needs, synthesize findings, and connect insights to product decisions.",
    tradeOffs: "Research quality matters; weak profiles often lack interview notes, testing evidence, or portfolio case studies.",
    nextSteps: ["Run two lightweight user interviews", "Write findings and design implications", "Create one UX case study page"],
    interestKeywords: ["UX research", "product design", "user testing", "service design"],
    compatibleWorkModes: ["Hybrid", "Remote", "On-site"]
  },
  {
    title: "Operations Analyst",
    sector: "Operations",
    typicalFirstRoles: ["Operations Intern", "Process Analyst Intern", "Service Operations Intern"],
    relevantSkills: ["Process mapping", "Excel", "SQL", "Stakeholder management", "Communication", "Problem solving"],
    helpfulCredentials: ["Google Data Analytics Certificate", "Case competition finalist / winner"],
    alignedDegrees: ["Business Analytics", "Engineering", "Information Systems", "Psychology / Social Science"],
    alignedIndustries: ["Operations", "Manufacturing", "Energy", "Consulting"],
    explanation: "Operations analysis fits profiles that show process thinking, stakeholder communication, and practical improvement ideas.",
    tradeOffs: "The path often needs real-world workflow evidence, so classroom-only profiles should add process mapping proof.",
    nextSteps: ["Map a service or campus process", "Identify three bottlenecks", "Create a before-and-after improvement proposal"],
    interestKeywords: ["process improvement", "automation", "operations", "service operations"],
    compatibleWorkModes: ["Hybrid", "On-site", "Remote"]
  },
  {
    title: "HR / People Analytics Intern",
    sector: "HR",
    typicalFirstRoles: ["HR Intern", "People Analytics Intern", "Talent Operations Intern"],
    relevantSkills: ["Recruitment basics", "People analytics", "Communication", "Stakeholder management", "Research", "HR operations"],
    helpfulCredentials: ["Google Data Analytics Certificate", "HR training certificate", "Other"],
    alignedDegrees: ["Psychology / Social Science", "Business Analytics", "Marketing / Communications"],
    alignedIndustries: ["HR", "Consulting", "Community / Social Impact"],
    explanation: "HR and people analytics fit students who combine communication, research, people understanding, and basic data interpretation.",
    tradeOffs: "People interest should be backed by evidence such as research, analytics, recruitment operations, or facilitation.",
    nextSteps: ["Analyze a simple recruiting funnel", "Write a short candidate experience improvement memo", "Document one people research insight"],
    interestKeywords: ["recruitment", "people analytics", "employee experience", "HR operations"],
    compatibleWorkModes: ["Hybrid", "On-site", "Remote"]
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
  isStudentDemoSample: !readJsonFromStorage(storageKeys.studentProfile),
  editedDemoFields: new Set(),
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

function getDefaultStudentProfile() {
  return structuredClone(students[0]);
}

function getExampleNavigatorProfile() {
  return {
    ...getDefaultStudentProfile(),
    name: "Alya Tan",
    university: "University of Nottingham Malaysia",
    educationLevel: "bachelors",
    degreeId: "bachelors-computer-science",
    degree: "Computer Science",
    customEducationMajor: "",
    year: "Year 2",
    targetSector: "Technology",
    targetIndustry: "Technology",
    customTargetIndustry: "",
    skills: ["C", "Java", "Python", "React", "SQL", "Communication"],
    selectedSkills: ["C", "Java", "Python", "React", "SQL", "Communication"],
    certificates: ["Google Data Analytics Certificate", "AWS Cloud Practitioner"],
    selectedCredentials: ["Google Data Analytics Certificate", "AWS Cloud Practitioner"],
    otherCredentialText: "",
    experienceLength: "0-6 months",
    location: "Kuala Lumpur / Remote",
    workMode: "Hybrid",
    careerInterests: ["software", "data", "AI product", "fintech"],
    selectedCareerInterests: ["frontend", "data", "AI product", "fintech"],
    otherCareerInterestText: "",
    evidence: "Built a React study planner, wrote Python data scripts, and documented SQL analysis for a coursework project."
  };
}

function loadSavedStudentProfile() {
  const saved = readJsonFromStorage(storageKeys.studentProfile);
  const profile = saved ? { ...getDefaultStudentProfile(), ...saved } : getDefaultStudentProfile();
  return normalizeStudentProfile(profile);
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

function getPersistableStudentProfile(profile) {
  const { location, ...persistable } = profile;
  return persistable;
}

function normalizeStudentProfile(profile) {
  const educationLevel = profile.educationLevel || getEducationLevelForDegree(profile.degreeId, profile.degree);
  const degreeId = profile.degreeId || getDegreeIdFromLabel(profile.degree, educationLevel);
  const degree = getDegreeById(degreeId);
  const targetIndustry = profile.targetIndustry || profile.targetSector || "";
  const selectedSkills = Array.isArray(profile.selectedSkills) ? profile.selectedSkills : Array.isArray(profile.skills) ? profile.skills : parseDelimitedList(profile.skills);
  const selectedCredentials = Array.isArray(profile.selectedCredentials) ? profile.selectedCredentials : Array.isArray(profile.certificates) ? profile.certificates : parseDelimitedList(profile.certificates);
  const selectedCareerInterests = Array.isArray(profile.selectedCareerInterests) ? profile.selectedCareerInterests : Array.isArray(profile.careerInterests) ? profile.careerInterests : parseDelimitedList(profile.careerInterests);

  return {
    ...profile,
    university: profile.university || "University not set",
    educationLevel,
    degreeId,
    degree: degree?.label || profile.degree || "",
    customEducationMajor: profile.customEducationMajor || "",
    year: profile.year || "Year 1",
    targetIndustry,
    targetSector: targetIndustry,
    customTargetIndustry: profile.customTargetIndustry || "",
    selectedSkills,
    skills: selectedSkills,
    selectedCredentials,
    certificates: selectedCredentials,
    otherCredentialText: profile.otherCredentialText || "",
    experienceLength: profile.experienceLength || "0-6 months",
    selectedCareerInterests,
    careerInterests: selectedCareerInterests,
    otherCareerInterestText: profile.otherCareerInterestText || "",
    workMode: profile.workMode || "Hybrid",
    location: profile.location || "Malaysia",
    evidence: profile.evidence || ""
  };
}

function parseDelimitedList(value) {
  if (!value) return [];
  return String(value)
    .split(/[,;/]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .filter((item) => item.toLowerCase() !== "none");
}

function normalizeText(value) {
  return String(value || "").trim().toLowerCase();
}

function getDegreeById(degreeId) {
  return degreeTaxonomy.find((degree) => degree.id === degreeId);
}

function getEducationLevelLabel(educationLevelId) {
  return educationLevels.find((level) => level.id === educationLevelId)?.label || "";
}

function getDegreeIdFromLabel(label, educationLevelId = "") {
  const normalized = normalizeText(label);
  return degreeTaxonomy.find((degree) => normalizeText(degree.label) === normalized && (!educationLevelId || degree.educationLevel === educationLevelId))?.id || degreeTaxonomy.find((degree) => normalizeText(degree.label) === normalized)?.id || "";
}

function getEducationLevelForDegree(degreeId, degreeLabel) {
  const degree = getDegreeById(degreeId);
  if (degree) return degree.educationLevel;
  const inferredDegree = degreeTaxonomy.find((item) => normalizeText(item.label) === normalizeText(degreeLabel));
  return inferredDegree?.educationLevel || "";
}

function getIndustryOptions(profile) {
  const degree = getDegreeById(profile.degreeId);
  return degree ? [...degree.relatedIndustries, "Other / unrelated pivot"] : [];
}

function getResolvedIndustry(profile) {
  if (profile.targetIndustry === "Other / unrelated pivot") {
    return profile.customTargetIndustry || "Other / custom industry";
  }
  return profile.targetIndustry || "Other / custom industry";
}

function getIndustrySkills(profile) {
  const industry = getResolvedIndustry(profile);
  return [...new Set([...(skillsByIndustry[industry] || transferableSkills), ...transferableSkills])];
}

function getIndustryCredentials(profile) {
  const industry = getResolvedIndustry(profile);
  return credentialsByIndustry[industry] || credentialsByIndustry[profile.targetIndustry] || ["Other"];
}

function getIndustryInterests(profile) {
  const industry = getResolvedIndustry(profile);
  return interestsByIndustry[industry] || interestsByIndustry[profile.targetIndustry] || interestsByIndustry["Other / custom industry"];
}

function isPivotProfile(profile) {
  return profile.targetIndustry === "Other / unrelated pivot";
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
  $("#studentEducationLevel").addEventListener("change", () => {
    markStudentProfileEdited("studentEducationLevel");
    state.studentProfile = normalizeStudentProfile({
      ...state.studentProfile,
      educationLevel: $("#studentEducationLevel").value,
      degreeId: "",
      degree: "",
      customEducationMajor: "",
      targetIndustry: "",
      targetSector: "",
      customTargetIndustry: ""
    });
    populateDegreeOptions();
    populateTargetIndustryOptions();
    hydrateStudentForm();
    renderStudentProfileControls();
    renderStudentPortal();
    renderUniversityDashboard();
    renderLandingStats();
  });

  $("#studentDegree").addEventListener("change", () => {
    markStudentProfileEdited("studentDegree");
    const degree = getDegreeById($("#studentDegree").value);
    state.studentProfile = normalizeStudentProfile({
      ...state.studentProfile,
      educationLevel: $("#studentEducationLevel").value,
      degreeId: degree?.id || "",
      degree: degree?.label || "",
      customEducationMajor: "",
      targetIndustry: "",
      targetSector: "",
      customTargetIndustry: ""
    });
    populateTargetIndustryOptions();
    hydrateStudentForm();
    renderStudentProfileControls();
    renderStudentPortal();
    renderUniversityDashboard();
    renderLandingStats();
  });

  $("#studentSector").addEventListener("change", () => {
    markStudentProfileEdited("studentSector");
    state.studentProfile = readStudentProfile();
    hydrateTargetIndustryControls();
    renderStudentProfileControls();
    renderStudentPortal();
    renderUniversityDashboard();
    renderLandingStats();
  });

  ["studentName", "studentUniversity", "studentYear", "studentWorkMode", "studentExperience", "customEducationMajor", "customTargetIndustry", "otherCredentialText", "otherCareerInterestText", "studentEvidence"].forEach((id) => {
    $(`#${id}`).addEventListener("input", () => {
      markStudentProfileEdited(id);
      state.studentProfile = readStudentProfile();
      if (id === "customTargetIndustry" || id === "customEducationMajor") renderStudentProfileControls();
      renderStudentPortal();
      renderUniversityDashboard();
      renderLandingStats();
    });
  });

  ["studentName", "studentUniversity", "studentEducationLevel", "studentDegree", "studentYear", "studentSector", "customEducationMajor", "customTargetIndustry", "studentWorkMode", "studentExperience", "otherCredentialText", "otherCareerInterestText", "studentEvidence"].forEach((id) => {
    $(`#${id}`).addEventListener("focus", () => markStudentProfileEdited(id));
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
    markStudentProfileEdited();
    state.studentProfile = readStudentProfile();
    localStorage.setItem(storageKeys.studentProfile, JSON.stringify(getPersistableStudentProfile(state.studentProfile)));
    renderStudentPortal();
    renderEmployerPortal();
    renderUniversityDashboard();
    renderLandingStats();
    showSaveMessage("studentSaveMessage", "Profile saved for this demo. Readiness and matches updated.");
  });

  $("#resetStudentProfile").addEventListener("click", () => {
    localStorage.removeItem(storageKeys.studentProfile);
    state.studentProfile = getDefaultStudentProfile();
    state.isStudentDemoSample = true;
    state.editedDemoFields = new Set();
    hydrateStudentForm();
    renderStudentProfileControls();
    renderStudentPortal();
    renderEmployerPortal();
    renderUniversityDashboard();
    renderLandingStats();
    showSaveMessage("studentSaveMessage", "Demo profile reset.");
  });

  $("#useNavigatorExample").addEventListener("click", () => {
    state.studentProfile = getExampleNavigatorProfile();
    state.isStudentDemoSample = true;
    state.editedDemoFields = new Set();
    hydrateStudentForm();
    renderStudentProfileControls();
    renderStudentPortal();
    renderEmployerPortal();
    renderUniversityDashboard();
    renderLandingStats();
    showSaveMessage("navigatorSaveMessage", "Example profile loaded. Save it to keep it in this browser.");
  });

  $("#saveNavigatorProfile").addEventListener("click", () => {
    markStudentProfileEdited();
    state.studentProfile = readStudentProfile();
    localStorage.setItem(storageKeys.studentProfile, JSON.stringify(getPersistableStudentProfile(state.studentProfile)));
    renderStudentPortal();
    renderEmployerPortal();
    renderUniversityDashboard();
    renderLandingStats();
    showSaveMessage("navigatorSaveMessage", "Navigator profile saved for this demo.");
  });

  $("#resetNavigatorDemo").addEventListener("click", () => {
    localStorage.removeItem(storageKeys.studentProfile);
    state.studentProfile = getDefaultStudentProfile();
    state.isStudentDemoSample = true;
    state.editedDemoFields = new Set();
    hydrateStudentForm();
    renderStudentProfileControls();
    renderStudentPortal();
    renderEmployerPortal();
    renderUniversityDashboard();
    renderLandingStats();
    showSaveMessage("navigatorSaveMessage", "Navigator demo reset.");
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
  populateEducationLevelOptions();
  populateDegreeOptions();
  populateTargetIndustryOptions();
  $("#studentName").value = state.studentProfile.name;
  $("#studentUniversity").value = state.studentProfile.university;
  $("#studentEducationLevel").value = state.studentProfile.educationLevel;
  $("#studentDegree").value = state.studentProfile.degreeId;
  $("#customEducationMajor").value = state.studentProfile.customEducationMajor;
  $("#studentYear").value = state.studentProfile.year;
  $("#studentSector").value = state.studentProfile.targetIndustry;
  $("#customTargetIndustry").value = state.studentProfile.customTargetIndustry;
  $("#studentWorkMode").value = state.studentProfile.workMode;
  $("#studentExperience").value = state.studentProfile.experienceLength;
  $("#otherCredentialText").value = state.studentProfile.otherCredentialText;
  $("#otherCareerInterestText").value = state.studentProfile.otherCareerInterestText;
  $("#studentEvidence").value = state.studentProfile.evidence;
  hydrateTargetIndustryControls();
  updateDemoValueStyles();
}

function hydrateEmployerForm() {
  $("#companyName").value = state.employerBrief.company;
  $("#roleTitle").value = state.employerBrief.role;
  $("#roleLocation").value = state.employerBrief.location;
  $("#roleWorkMode").value = state.employerBrief.workMode;
  $("#roleDescription").value = state.employerBrief.description;
}

function readStudentProfile() {
  const degree = getDegreeById($("#studentDegree").value);
  const educationLevel = $("#studentEducationLevel").value;
  const targetIndustry = $("#studentSector").value;
  const selectedSkills = state.studentProfile.selectedSkills || [];
  const selectedCredentials = state.studentProfile.selectedCredentials || [];
  const selectedCareerInterests = state.studentProfile.selectedCareerInterests || [];

  return normalizeStudentProfile({
    ...state.studentProfile,
    name: $("#studentName").value.trim() || "Unnamed student",
    university: $("#studentUniversity").value.trim() || "University not set",
    educationLevel,
    degreeId: degree?.id || "",
    degree: degree?.label || "",
    customEducationMajor: $("#customEducationMajor").value.trim(),
    year: $("#studentYear").value,
    targetIndustry,
    targetSector: targetIndustry,
    customTargetIndustry: $("#customTargetIndustry").value.trim(),
    workMode: $("#studentWorkMode").value,
    location: state.studentProfile.location || "Malaysia",
    selectedSkills,
    skills: selectedSkills,
    selectedCredentials,
    certificates: selectedCredentials,
    otherCredentialText: $("#otherCredentialText").value.trim(),
    experienceLength: $("#studentExperience").value,
    selectedCareerInterests,
    careerInterests: selectedCareerInterests,
    otherCareerInterestText: $("#otherCareerInterestText").value.trim(),
    evidence: $("#studentEvidence").value.trim()
  });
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
  renderStudentProfileControls();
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

function renderStudentProfileControls() {
  renderSkillChips("studentSkills", state.studentProfile.selectedSkills, "student");
  renderCredentialChips();
  renderCareerInterestChips();
  updateDemoValueStyles();
}

function renderSkillChips(containerId, selectedSkills, context) {
  const container = $(`#${containerId}`);
  if (context === "student") {
    const suggestedSkills = getIndustrySkills(state.studentProfile);
    const selectedFromAnotherCategory = selectedSkills.filter((skill) => !suggestedSkills.includes(skill));
    container.innerHTML = `
      <div class="chip-group">
        <span class="muted">${state.studentProfile.targetIndustry ? `Suggested for ${getResolvedIndustry(state.studentProfile)}` : "Select a degree and target industry to see suggested skills"}</span>
        <div class="tag-row">
          ${suggestedSkills.map((skill) => renderChip(skill, selectedSkills.includes(skill), context)).join("")}
        </div>
      </div>
      ${selectedFromAnotherCategory.length ? `
        <div class="chip-group selected-other-group">
          <span class="muted">Selected from another category</span>
          <div class="tag-row">
            ${selectedFromAnotherCategory.map((skill) => renderChip(skill, true, context)).join("")}
          </div>
        </div>
      ` : ""}
    `;
  } else {
    container.innerHTML = skillCatalog
      .map((skill) => renderChip(skill, selectedSkills.includes(skill), context))
      .join("");
  }

  container.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => toggleSkill(button.dataset.skill, button.dataset.context));
  });
  updateSkillCounts();
}

function renderChip(value, isActive, context) {
  return `<button class="chip${isActive ? " is-active" : ""}" data-skill="${value}" data-context="${context}" type="button">${value}</button>`;
}

function renderCredentialChips() {
  const credentials = getIndustryCredentials(state.studentProfile);
  const selected = state.studentProfile.selectedCredentials;
  const selectedFromAnotherCategory = selected.filter((credential) => !credentials.includes(credential));
  $("#studentCredentials").innerHTML = `
    <div class="chip-group">
      <span class="muted">${state.studentProfile.targetIndustry ? `Recognised for ${getResolvedIndustry(state.studentProfile)}` : "Select a target industry to see recognised credentials and awards"}</span>
      <div class="tag-row">
        ${credentials.map((credential) => `<button class="chip${selected.includes(credential) ? " is-active" : ""}" data-credential="${credential}" type="button">${credential}</button>`).join("")}
      </div>
    </div>
    ${selectedFromAnotherCategory.length ? `
      <div class="chip-group selected-other-group">
        <span class="muted">Selected from another category</span>
        <div class="tag-row">
          ${selectedFromAnotherCategory.map((credential) => `<button class="chip is-active" data-credential="${credential}" type="button">${credential}</button>`).join("")}
        </div>
      </div>
    ` : ""}
  `;

  $("#studentCredentials").querySelectorAll("[data-credential]").forEach((button) => {
    button.addEventListener("click", () => toggleCredential(button.dataset.credential));
  });
  $("#otherCredentialField").classList.toggle("is-hidden", !selected.includes("Other"));
  updateSkillCounts();
}

function renderCareerInterestChips() {
  const interests = getIndustryInterests(state.studentProfile);
  const selected = state.studentProfile.selectedCareerInterests;
  const selectedFromAnotherCategory = selected.filter((interest) => !interests.includes(interest));
  $("#studentCareerInterests").innerHTML = `
    <div class="chip-group">
      <span class="muted">${state.studentProfile.targetIndustry ? `Common interests for ${getResolvedIndustry(state.studentProfile)}` : "Select a target industry to see career interest options"}</span>
      <div class="tag-row">
        ${interests.map((interest) => `<button class="chip${selected.includes(interest) ? " is-active" : ""}" data-interest="${interest}" type="button">${interest}</button>`).join("")}
      </div>
    </div>
    ${selectedFromAnotherCategory.length ? `
      <div class="chip-group selected-other-group">
        <span class="muted">Selected from another category</span>
        <div class="tag-row">
          ${selectedFromAnotherCategory.map((interest) => `<button class="chip is-active" data-interest="${interest}" type="button">${interest}</button>`).join("")}
        </div>
      </div>
    ` : ""}
  `;

  $("#studentCareerInterests").querySelectorAll("[data-interest]").forEach((button) => {
    button.addEventListener("click", () => toggleCareerInterest(button.dataset.interest));
  });
  updateSkillCounts();
}

function populateEducationLevelOptions() {
  $("#studentEducationLevel").innerHTML = `
    <option value="">Select your education level</option>
    ${educationLevels.map((level) => `<option value="${level.id}">${level.label}</option>`).join("")}
  `;
}

function populateDegreeOptions() {
  const educationLevel = state.studentProfile.educationLevel;
  const options = educationLevel ? degreeOptionsByEducation[educationLevel] || ["Other"] : [];
  const select = $("#studentDegree");
  if (!educationLevel) {
    select.disabled = true;
    select.innerHTML = `<option value="">Select education level first</option>`;
    return;
  }

  select.disabled = false;
  $("#studentDegree").innerHTML = `
    <option value="">Select your degree / major</option>
    ${options.map((label) => {
      const degree = degreeTaxonomy.find((item) => item.educationLevel === educationLevel && item.label === label);
      return `<option value="${degree?.id || ""}">${label}</option>`;
    }).join("")}
  `;
}

function populateTargetIndustryOptions() {
  const options = getIndustryOptions(state.studentProfile);
  const select = $("#studentSector");
  if (!state.studentProfile.degreeId || !options.length) {
    select.disabled = true;
    select.innerHTML = `<option value="">Select degree / major first</option>`;
    return;
  }

  select.disabled = false;
  select.innerHTML = `
    <option value="">Select target industry</option>
    ${options.map((industry) => `<option value="${industry}">${industry}</option>`).join("")}
  `;
}

function hydrateTargetIndustryControls() {
  const degree = getDegreeById(state.studentProfile.degreeId);
  const showCustomEducation = state.studentProfile.educationLevel === "other-education" || degree?.label === "Other";
  $("#customEducationField").classList.toggle("is-hidden", !showCustomEducation);
  $("#customIndustryField").classList.toggle("is-hidden", state.studentProfile.targetIndustry !== "Other / unrelated pivot");
}

function toggleSkill(skill, context) {
  if (context === "student") {
    markStudentProfileEdited();
    state.studentProfile.selectedSkills = toggleArrayValue(state.studentProfile.selectedSkills, skill);
    state.studentProfile.skills = state.studentProfile.selectedSkills;
    renderStudentProfileControls();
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

function toggleCredential(credential) {
  markStudentProfileEdited();
  state.studentProfile.selectedCredentials = toggleArrayValue(state.studentProfile.selectedCredentials, credential);
  state.studentProfile.certificates = state.studentProfile.selectedCredentials;
  renderStudentProfileControls();
  renderStudentPortal();
}

function toggleCareerInterest(interest) {
  markStudentProfileEdited();
  state.studentProfile.selectedCareerInterests = toggleArrayValue(state.studentProfile.selectedCareerInterests, interest);
  state.studentProfile.careerInterests = state.studentProfile.selectedCareerInterests;
  renderStudentProfileControls();
  renderStudentPortal();
}

function toggleArrayValue(items, value) {
  return items.includes(value) ? items.filter((item) => item !== value) : [...items, value];
}

function markStudentProfileEdited(fieldId) {
  if (fieldId) {
    state.editedDemoFields.add(fieldId);
  } else {
    state.isStudentDemoSample = false;
  }
  updateDemoValueStyles();
}

function updateDemoValueStyles() {
  const fields = ["studentName", "studentUniversity", "studentEducationLevel", "studentDegree", "customEducationMajor", "studentYear", "studentSector", "customTargetIndustry", "studentWorkMode", "studentExperience", "otherCredentialText", "otherCareerInterestText", "studentEvidence"];
  fields.forEach((id) => {
    const element = $(`#${id}`);
    if (element) element.classList.toggle("is-demo-value", state.isStudentDemoSample && !state.editedDemoFields.has(id));
  });
  $("#studentDemoBadge").classList.toggle("is-hidden", !state.isStudentDemoSample);
}

function updateSkillCounts() {
  $("#studentSkillCount").textContent = `${state.studentProfile.selectedSkills.length} selected`;
  $("#studentCredentialCount").textContent = `${state.studentProfile.selectedCredentials.length} selected`;
  $("#studentInterestCount").textContent = `${state.studentProfile.selectedCareerInterests.length} selected`;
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

function scoreCareerPath(profile, path) {
  const selectedSkills = profile.selectedSkills || profile.skills || [];
  const selectedCredentials = profile.selectedCredentials || profile.certificates || [];
  const selectedInterests = [...(profile.selectedCareerInterests || profile.careerInterests || []), profile.otherCareerInterestText].filter(Boolean);
  const helpfulCredentials = path.helpfulCredentials || [];
  const matchedSkills = path.relevantSkills.filter((skill) => hasProfileSignal(selectedSkills, skill));
  const missingSkills = path.relevantSkills.filter((skill) => !hasProfileSignal(selectedSkills, skill));
  const credentialMatches = helpfulCredentials.filter((credential) => hasProfileSignal(selectedCredentials, credential));
  const otherCredentialMatch = getOtherCredentialStrength(profile.otherCredentialText, path);
  const degreeAligned = path.alignedDegrees.some((degree) => {
    const profileDegree = normalizeText(profile.degree);
    const pathDegree = normalizeText(degree);
    return profileDegree.includes(pathDegree) || pathDegree.includes(profileDegree);
  });
  const resolvedIndustry = getResolvedIndustry(profile);
  const industryAligned = (path.alignedIndustries || []).some((industry) => normalizeText(industry) === normalizeText(profile.targetIndustry) || normalizeText(industry) === normalizeText(resolvedIndustry));
  const isPivot = isPivotProfile(profile) || (!industryAligned && Boolean(profile.targetIndustry));
  const interestMatches = path.interestKeywords.filter((keyword) => {
    const normalizedKeyword = normalizeText(keyword);
    const interests = selectedInterests.map(normalizeText).join(" ");
    return interests.includes(normalizedKeyword) || normalizedKeyword.includes(normalizeText(resolvedIndustry));
  });
  const evidenceStrength = getEvidenceStrength(profile.evidence);
  const modeCompatible = path.compatibleWorkModes.includes(profile.workMode);
  const educationLevelScore = getEducationLevelScore(profile.educationLevel, path);
  const skillScore = Math.round((matchedSkills.length / path.relevantSkills.length) * 38);
  const degreeScore = degreeAligned ? 14 : isPivot ? 1 : 4;
  const industryScore = industryAligned ? 12 : isPivot ? 1 : 4;
  const interestScore = Math.min(12, interestMatches.length * 4);
  const credentialScore = Math.min(10, credentialMatches.length * 6 + otherCredentialMatch);
  const experienceScore = getExperienceScore(profile.experienceLength, path);
  const evidenceScore = evidenceStrength >= 3 ? 9 : evidenceStrength >= 1 ? 5 : 0;
  const preferenceScore = modeCompatible ? 4 : 0;
  const pivotPenalty = isPivot ? 8 : 0;
  const bridgeRecovery = isPivot ? Math.min(10, credentialScore + evidenceScore + Math.round(skillScore / 5)) : 0;
  const score = Math.min(98, 18 + educationLevelScore + skillScore + degreeScore + industryScore + interestScore + credentialScore + experienceScore + evidenceScore + preferenceScore + bridgeRecovery - pivotPenalty);
  const missingEvidence = [];

  if (evidenceStrength < 2) missingEvidence.push("stronger portfolio evidence");
  if (helpfulCredentials.length && !credentialMatches.length && !otherCredentialMatch) missingEvidence.push(`recognised credential or award such as ${helpfulCredentials[0]}`);
  if (profile.experienceLength === "0-6 months") missingEvidence.push("more workplace or project exposure");
  if (isPivot) missingEvidence.push("bridging evidence for the pivot");

  return {
    score,
    matchedSkills,
    missingSkills: missingSkills.slice(0, 4),
    credentialMatches,
    interestMatches: interestMatches.slice(0, 3),
    degreeAligned,
    educationLevelScore,
    industryAligned,
    isPivot,
    modeCompatible,
    missingEvidence: missingEvidence.slice(0, 3),
    why: buildCareerPathReason(profile, path, matchedSkills, credentialMatches, interestMatches, degreeAligned, industryAligned, isPivot)
  };
}

function getEducationLevelScore(educationLevel, path) {
  const level = educationLevels.find((item) => item.id === educationLevel)?.label || "";
  if (!educationLevel) return 0;
  if (educationLevel === "secondary-or-below" || educationLevel === "foundation-pre-u") {
    return path.typicalFirstRoles.some((role) => normalizeText(role).includes("intern") || normalizeText(role).includes("assistant")) ? 4 : 2;
  }
  if (educationLevel === "diploma-associate") return 5;
  if (educationLevel === "bachelors") return 7;
  if (educationLevel === "masters" || educationLevel === "doctorate-phd") return path.sector === "Research" || normalizeText(path.title).includes("analyst") ? 8 : 6;
  return level ? 3 : 0;
}

function getOtherCredentialStrength(otherCredentialText, path) {
  const text = normalizeText(otherCredentialText);
  if (!text) return 0;
  const keywords = [...path.relevantSkills, ...path.interestKeywords, path.sector, ...(path.alignedIndustries || [])].map(normalizeText);
  return keywords.some((keyword) => keyword && text.includes(keyword)) ? 5 : 2;
}

function hasProfileSignal(items, target) {
  return items.some((item) => normalizeText(item) === normalizeText(target));
}

function getExperienceScore(experienceLength, path) {
  const earlyRoles = path.typicalFirstRoles.some((role) => normalizeText(role).includes("intern") || normalizeText(role).includes("junior") || normalizeText(role).includes("associate"));
  if (experienceLength === "0-6 months") return earlyRoles ? 5 : 2;
  if (experienceLength === "6-12 months") return 7;
  if (experienceLength === "1-2 years") return 8;
  return 7;
}

function buildCareerPathReason(profile, path, matchedSkills, credentialMatches, interestMatches, degreeAligned, industryAligned, isPivot) {
  const signals = [];
  if (degreeAligned) signals.push(`${profile.degree} aligns with common entry routes`);
  if (industryAligned) signals.push(`${getResolvedIndustry(profile)} is an aligned target industry`);
  if (matchedSkills.length) signals.push(`${matchedSkills.slice(0, 3).join(", ")} already match`);
  if (credentialMatches.length) signals.push(`${credentialMatches.join(", ")} adds credential or award support`);
  if (interestMatches.length) signals.push(`interests mention ${interestMatches.slice(0, 2).join(" and ")}`);
  if (isPivot) signals.push("this is treated as a pivot path and needs stronger bridging evidence");

  return `${path.explanation} Suggested because ${signals.join("; ") || "the current profile has early exploratory signals"}.`;
}

function getCareerPathRecommendations(profile) {
  return careerPaths
    .map((path) => ({ ...path, fit: scoreCareerPath(profile, path) }))
    .sort((a, b) => b.fit.score - a.fit.score)
    .slice(0, 3);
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

function renderCareerPathNavigator(profile) {
  const recommendations = getCareerPathRecommendations(profile);
  $("#navigatorSignalTags").innerHTML = [
    ["University", profile.university],
    ["Education level", getEducationLevelLabel(profile.educationLevel) || "Not set"],
    ["Degree", profile.degree],
    ["Target industry", getResolvedIndustry(profile) || "Not set"],
    ["Year", profile.year],
    ["Skills", `${profile.selectedSkills.length} selected`],
    ["Credentials / awards", formatList(profile.selectedCredentials, "None")],
    ["Experience", profile.experienceLength],
    ["Work mode", profile.workMode],
    ["Interests", formatList([...profile.selectedCareerInterests, profile.otherCareerInterestText].filter(Boolean), "Not set")]
  ]
    .map(([label, value]) => `<span class="tag">${label}: ${value}</span>`)
    .join("");

  $("#careerPathRecommendations").innerHTML = recommendations
    .map((path) => {
      const missingEvidence = path.fit.missingEvidence.length ? path.fit.missingEvidence : ["no major evidence gap for this stage"];
      const credentialTags = [...path.fit.credentialMatches];
      if (profile.selectedCredentials.includes("Other") && profile.otherCredentialText) {
        credentialTags.push(`Other: ${profile.otherCredentialText}`);
      }
      return `
        <article class="data-card career-path-card">
          <div class="card-head">
            <div>
              <span class="muted">${path.sector}</span>
              <h3>${path.title}</h3>
            </div>
            <span class="score-pill">Fit ${path.fit.score}%</span>
          </div>
          <p><strong>Why this path fits:</strong> ${path.fit.why}</p>
          <div class="path-section">
            <span>Matched degree / industry signals</span>
            <div class="tag-row">
              <span class="tag${path.fit.educationLevelScore ? "" : " is-muted"}">Education: ${path.fit.educationLevelScore ? "usable signal" : "not set"}</span>
              <span class="tag${path.fit.degreeAligned ? "" : " is-muted"}">Degree: ${path.fit.degreeAligned ? "aligned" : "needs bridge"}</span>
              <span class="tag${path.fit.industryAligned ? "" : " is-muted"}">Industry: ${path.fit.industryAligned ? "aligned" : "pivot or adjacent"}</span>
            </div>
          </div>
          <div class="path-section">
            <span>Typical first roles</span>
            <div class="tag-row">${renderTags(path.typicalFirstRoles, "Role")}</div>
          </div>
          <div class="path-section">
            <span>Skills already matched</span>
            <div class="tag-row">${renderTags(path.fit.matchedSkills, "Matched")}</div>
          </div>
          <div class="path-section">
            <span>Credentials / awards matched</span>
            <div class="tag-row">${renderTags(credentialTags, "Credential")}</div>
          </div>
          <div class="path-section">
            <span>Missing skills or evidence</span>
            <div class="tag-row">${renderTags([...path.fit.missingSkills, ...missingEvidence].slice(0, 5), "Gap")}</div>
          </div>
          ${path.fit.isPivot ? `<p class="pivot-warning">This is a pivot path. The profile needs stronger bridging evidence such as relevant credentials, projects, or experience.</p>` : ""}
          <p><strong>Trade-offs:</strong> ${path.tradeOffs}</p>
          <div class="path-section">
            <span>Suggested 2-4 week action plan</span>
            <ol class="compact-actions">
              ${path.nextSteps.map((step) => `<li>${step}</li>`).join("")}
            </ol>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderStudentPortal() {
  updateSkillCounts();
  const profile = state.studentProfile;
  renderCareerPathNavigator(profile);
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

function formatList(items, fallback) {
  return items.length ? items.join(", ") : fallback;
}

document.addEventListener("DOMContentLoaded", init);
