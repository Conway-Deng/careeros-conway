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
  },
  {
    id: "employer-4",
    name: "CloudOps Studio",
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
    requiredSkills: ["React", "JavaScript", "Product thinking"],
    niceSkills: ["Communication", "REST API", "Dashboard design"],
    preferredEvidence: ["Frontend project", "GitHub link", "UI prototype"],
    location: "Kuala Lumpur",
    workMode: "Hybrid",
    description: "Build product screens, interpret user feedback, and improve onboarding flows.",
    growthValue: "Good for students moving toward product-facing software roles.",
    employerNeeds: "A student who can show working interface decisions, product thinking, and enough implementation evidence for a guided internship."
  },
  {
    id: "role-2",
    employerId: "employer-2",
    company: "Maybank Digital Lab",
    role: "Data Analyst Intern",
    sector: "FinTech / Banking",
    requiredSkills: ["SQL", "Data visualization", "Communication"],
    niceSkills: ["Python", "Dashboard design", "Research"],
    preferredEvidence: ["Dashboard project", "coursework report", "data cleaning notes"],
    location: "Kuala Lumpur",
    workMode: "Hybrid",
    description: "Create dashboards, prepare data quality checks, and explain trends to stakeholders.",
    growthValue: "Good for students exploring fintech and analytics.",
    employerNeeds: "A student who can turn messy data into readable dashboard stories and communicate trade-offs clearly."
  },
  {
    id: "role-3",
    employerId: "employer-3",
    company: "CareerBridge Labs",
    role: "AI Product Intern",
    sector: "Technology",
    requiredSkills: ["AI prompting", "Research", "Product thinking"],
    niceSkills: ["React", "Portfolio evidence", "Communication"],
    preferredEvidence: ["Hackathon", "AI workflow prototype", "product memo"],
    location: "Remote",
    workMode: "Remote",
    description: "Prototype career workflows and test them with student users.",
    growthValue: "Good for students combining CS with business/product thinking.",
    employerNeeds: "A student who can explain product assumptions, prototype quickly, and document evidence behind workflow decisions."
  },
  {
    id: "role-4",
    employerId: "employer-4",
    company: "CloudOps Studio",
    role: "Platform API Intern",
    sector: "Technology",
    requiredSkills: ["REST API", "Python", "SQL"],
    niceSkills: ["Communication", "Git", "Cloud fundamentals"],
    preferredEvidence: ["API project", "documentation", "deployment note"],
    location: "Penang",
    workMode: "On-site",
    description: "Build internal APIs, write documentation, and improve data integrations.",
    growthValue: "Good for students growing toward backend/platform roles.",
    employerNeeds: "A student who can document APIs, work with data storage, and show evidence of backend or platform learning."
  }
];

const careerTrajectoryBenchmarks = [
  {
    track: "Software Engineering",
    salaryBands: [
      { year: 0, lower: 1800, typical: 2800, upper: 4000, role: "Intern / Graduate Developer" },
      { year: 1, lower: 3000, typical: 4500, upper: 6500, role: "Junior Software Engineer" },
      { year: 3, lower: 5500, typical: 8000, upper: 12000, role: "Mid-level Software Engineer" },
      { year: 5, lower: 8500, typical: 13000, upper: 20000, role: "Senior Software Engineer" },
      { year: 10, lower: 13000, typical: 22000, upper: 35000, role: "Tech Lead / Engineering Manager / Specialist" }
    ],
    pivots: ["AI Product", "Cloud / DevOps", "Product Management"],
    keyProof: ["GitHub projects", "API or deployment proof", "testing or system design evidence"]
  },
  {
    track: "Data Analytics",
    salaryBands: [
      { year: 0, lower: 1600, typical: 2500, upper: 3600, role: "Data Intern / Graduate Analyst" },
      { year: 1, lower: 3000, typical: 4200, upper: 6000, role: "Junior Data Analyst" },
      { year: 3, lower: 5200, typical: 7500, upper: 10500, role: "Data Analyst / BI Analyst" },
      { year: 5, lower: 7800, typical: 11500, upper: 17000, role: "Senior Data Analyst" },
      { year: 10, lower: 12000, typical: 19000, upper: 30000, role: "Analytics Lead / Data Manager" }
    ],
    pivots: ["Product Analyst", "Data Science", "FinTech Analytics"],
    keyProof: ["dashboard projects", "SQL analysis notes", "data cleaning or insight reports"]
  },
  {
    track: "AI Product",
    salaryBands: [
      { year: 0, lower: 1800, typical: 2800, upper: 4200, role: "AI Product Intern" },
      { year: 1, lower: 3500, typical: 5200, upper: 7500, role: "Associate AI Product Analyst" },
      { year: 3, lower: 6500, typical: 9500, upper: 14000, role: "AI Product Analyst / Product Associate" },
      { year: 5, lower: 9500, typical: 14500, upper: 22000, role: "AI Product Manager" },
      { year: 10, lower: 15000, typical: 26000, upper: 42000, role: "AI Product Lead / Group PM" }
    ],
    pivots: ["Software Engineering to AI Product", "Data Analyst to Product Analyst", "Business Analyst to Product Manager"],
    keyProof: ["AI workflow prototype", "product memo", "user research or evaluation notes"]
  },
  {
    track: "Business Analyst",
    salaryBands: [
      { year: 0, lower: 1500, typical: 2400, upper: 3400, role: "Business Analyst Intern" },
      { year: 1, lower: 2800, typical: 4000, upper: 5600, role: "Junior Business Analyst" },
      { year: 3, lower: 4800, typical: 7000, upper: 9800, role: "Business Analyst" },
      { year: 5, lower: 7200, typical: 10500, upper: 15500, role: "Senior Business Analyst" },
      { year: 10, lower: 11000, typical: 18000, upper: 28000, role: "BA Lead / Transformation Manager" }
    ],
    pivots: ["Product Management", "Consulting", "Operations Analytics"],
    keyProof: ["process maps", "stakeholder notes", "requirements or case study evidence"]
  },
  {
    track: "Product Management",
    salaryBands: [
      { year: 0, lower: 1600, typical: 2600, upper: 3800, role: "Product Intern / Product Ops Intern" },
      { year: 1, lower: 3500, typical: 5000, upper: 7200, role: "Associate Product Manager" },
      { year: 3, lower: 6500, typical: 9500, upper: 14000, role: "Product Manager" },
      { year: 5, lower: 9500, typical: 15000, upper: 23000, role: "Senior Product Manager" },
      { year: 10, lower: 15000, typical: 27000, upper: 45000, role: "Product Lead / Head of Product" }
    ],
    pivots: ["AI Product", "Growth Product", "Founder / Startup"],
    keyProof: ["product specs", "user research", "shipped prototype or experiment results"]
  },
  {
    track: "Cybersecurity",
    salaryBands: [
      { year: 0, lower: 1700, typical: 2600, upper: 3800, role: "Security Intern / SOC Intern" },
      { year: 1, lower: 3200, typical: 4700, upper: 6800, role: "Junior Security Analyst" },
      { year: 3, lower: 6000, typical: 8500, upper: 12500, role: "Security Analyst / Engineer" },
      { year: 5, lower: 9000, typical: 13500, upper: 20500, role: "Senior Security Engineer" },
      { year: 10, lower: 14000, typical: 24000, upper: 38000, role: "Security Lead / GRC Specialist" }
    ],
    pivots: ["Cloud Security", "Risk / Compliance", "Security Product"],
    keyProof: ["lab writeups", "networking fundamentals", "security operations or risk assessment notes"]
  },
  {
    track: "Finance / Banking",
    salaryBands: [
      { year: 0, lower: 1500, typical: 2400, upper: 3600, role: "Finance Intern / Banking Intern" },
      { year: 1, lower: 3200, typical: 4700, upper: 7000, role: "Graduate Analyst" },
      { year: 3, lower: 5800, typical: 8500, upper: 13000, role: "Analyst / Associate" },
      { year: 5, lower: 8500, typical: 13000, upper: 21000, role: "Senior Analyst / Manager" },
      { year: 10, lower: 13000, typical: 23000, upper: 40000, role: "VP / Finance Lead / Specialist" }
    ],
    pivots: ["FinTech Product", "Risk Analytics", "Consulting"],
    keyProof: ["financial model", "market brief", "Excel, SQL, or dashboard evidence"]
  },
  {
    track: "Consulting",
    salaryBands: [
      { year: 0, lower: 1600, typical: 2600, upper: 4200, role: "Consulting Intern" },
      { year: 1, lower: 3500, typical: 5200, upper: 7600, role: "Business Analyst / Associate Consultant" },
      { year: 3, lower: 6500, typical: 9800, upper: 15000, role: "Consultant" },
      { year: 5, lower: 10000, typical: 16000, upper: 25000, role: "Senior Consultant / Manager" },
      { year: 10, lower: 16000, typical: 29000, upper: 50000, role: "Principal / Director / Specialist" }
    ],
    pivots: ["Strategy Ops", "Product Management", "Corporate Development"],
    keyProof: ["case competition", "structured analysis deck", "stakeholder or research evidence"]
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
    nextSteps: ["Prototype one career workflow", "Document user problem, limits, and evaluation criteria", "Add a short product memo"],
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
  livingPortfolioProfile: "careeros.demo.livingPortfolioProfile",
  livingPortfolioEvidence: "careeros.demo.livingPortfolioEvidence",
  livingPortfolioGeneratedCv: "careeros.demo.livingPortfolioGeneratedCv"
};

const state = {
  currentView: "landing",
  studentProfile: loadSavedStudentProfile(),
  livingPortfolioProfile: loadSavedLivingPortfolioProfile(),
  livingPortfolioEvidence: loadSavedLivingPortfolioEvidence(),
  generatedCvText: loadSavedLivingPortfolioGeneratedCv(),
  isStudentDemoSample: !readJsonFromStorage(storageKeys.studentProfile),
  editedDemoFields: new Set(),
  selectedLivingEvidenceId: null,
  selectedOpportunityId: "role-1"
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
  bindPersistenceActions();
  bindLivingPortfolio();
  bindCareerTrajectoryCoach();
  hydrateForms();
  renderAll();
  const initialView = normalizeViewName(new URLSearchParams(window.location.search).get("view") || state.currentView);
  setView(["landing", "student", "marketplace", "employer", "about"].includes(initialView) ? initialView : "landing");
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

function getDefaultLivingPortfolioProfile() {
  const profile = loadSavedStudentProfile();
  return {
    fullName: profile.name || "Alya Tan",
    email: "",
    phone: "",
    linkedinUrl: "",
    githubUrl: "",
    portfolioUrl: "",
    university: profile.university || "University of Nottingham Malaysia",
    degree: profile.degree || "Computer Science",
    year: profile.year || "",
    location: "",
    summary: "",
    targetRole: "Software Engineering Intern"
  };
}

function loadSavedLivingPortfolioProfile() {
  const saved = readJsonFromStorage(storageKeys.livingPortfolioProfile);
  return normalizeLivingPortfolioProfile(saved ? { ...getDefaultLivingPortfolioProfile(), ...saved } : getDefaultLivingPortfolioProfile());
}

function loadSavedLivingPortfolioEvidence() {
  const saved = readJsonFromStorage(storageKeys.livingPortfolioEvidence);
  return Array.isArray(saved) ? saved.map(normalizeLivingEvidenceItem) : [];
}

function loadSavedLivingPortfolioGeneratedCv() {
  const saved = localStorage.getItem(storageKeys.livingPortfolioGeneratedCv) || "";
  return /PROOF NOTE|evidence entered/i.test(saved) ? "" : saved;
}

function getDemoLivingPortfolioEvidence() {
  return [
    {
      id: createLivingEvidenceId(),
      type: "Academic project",
      title: "Student Finance Dashboard",
      organisation: "Software Engineering coursework",
      industry: "Software Engineering",
      activityType: "Academic",
      start: "Jan 2026",
      end: "Feb 2026",
      role: "Frontend/product builder",
      description: "Built a dashboard prototype to help students understand spending categories and monthly budget patterns.",
      responsibilities: "Designed the interface, organised the dashboard sections, and connected sample finance data to visual components.",
      decisions: "Chose React for quick iteration, prioritised clear category breakdowns, and documented product decisions for future improvement.",
      tools: "React, JavaScript, Data visualization, Git",
      skills: "React, JavaScript, Data visualization, Product thinking, Git",
      outcome: "Built a working dashboard prototype and documented product decisions for the portfolio.",
      proof: "GitHub / demo link placeholder"
    },
    {
      id: createLivingEvidenceId(),
      type: "Coursework",
      title: "C Socket Programming Coursework",
      organisation: "Computer Networking course",
      industry: "Software Engineering",
      activityType: "Academic",
      start: "Oct 2025",
      end: "Nov 2025",
      role: "Individual developer",
      description: "Implemented a client-server coursework assignment using C socket programming.",
      responsibilities: "Handled command parsing, client connection flow, error cases, and technical documentation.",
      decisions: "Structured the server around multi-client command handling and documented the assumptions behind the protocol design.",
      tools: "C, Networking, Client-server design, Documentation",
      skills: "C, Networking, Client-server design, Technical documentation, Problem solving",
      outcome: "Implemented multi-client command handling and wrote documentation for the coursework submission.",
      proof: "Coursework submission note"
    },
    {
      id: createLivingEvidenceId(),
      type: "Research assistant / professor project",
      title: "AI Career Path Research Assistant",
      organisation: "Professor-led career pathways research",
      industry: "Research / Academia",
      activityType: "Academic",
      start: "Mar 2026",
      end: "Apr 2026",
      role: "Student research assistant",
      description: "Helped review career pathway data and summarise findings for a faculty research project.",
      responsibilities: "Reviewed source material, grouped career pathway themes, and prepared summary notes for discussion.",
      decisions: "Separated technical career paths from business and research paths so findings were easier to compare.",
      tools: "Desk research, spreadsheet notes, summary writing",
      skills: "Research, Data organisation, Communication, Critical thinking",
      outcome: "Prepared structured summary notes for professor review.",
      proof: "Professor reference note placeholder"
    },
    {
      id: createLivingEvidenceId(),
      type: "Industrial internship",
      title: "Data Analyst Intern",
      organisation: "Demo Analytics Lab",
      industry: "Data / AI",
      activityType: "Internship",
      start: "May 2026",
      end: "Jul 2026",
      role: "Data Analyst Intern",
      description: "Supported dashboard reporting and simple analysis tasks during an internship placement.",
      responsibilities: "Cleaned spreadsheet data, wrote SQL queries, and updated dashboard views for weekly reporting.",
      decisions: "Grouped dashboard metrics around usage, completion, and trend signals so the report was easier to scan.",
      tools: "SQL, Excel, dashboard",
      skills: "SQL, Excel, Data analysis, Dashboard reporting",
      outcome: "Prepared dashboard updates used for weekly internal review.",
      proof: "Internship certificate placeholder"
    },
    {
      id: createLivingEvidenceId(),
      type: "Certificate",
      title: "Google Data Analytics Certificate",
      organisation: "Google Career Certificates",
      industry: "Data / AI",
      activityType: "Self-initiated project",
      start: "Aug 2025",
      end: "Sep 2025",
      role: "Learner",
      description: "Completed a data analytics certificate covering spreadsheets, SQL, dashboards, and analysis workflow basics.",
      responsibilities: "",
      decisions: "",
      tools: "SQL, spreadsheets, dashboards",
      skills: "Data analysis, SQL, Spreadsheet analysis, Dashboard design",
      outcome: "Completed certificate coursework and practice exercises.",
      proof: "Certificate URL placeholder"
    }
  ];
}

function normalizeLivingPortfolioProfile(profile) {
  return {
    ...getDefaultLivingPortfolioProfile(),
    ...profile,
    fullName: profile?.fullName || profile?.name || "",
    email: profile?.email || "",
    phone: profile?.phone || "",
    linkedinUrl: profile?.linkedinUrl || "",
    githubUrl: profile?.githubUrl || "",
    portfolioUrl: profile?.portfolioUrl || "",
    university: profile?.university || "",
    degree: profile?.degree || "",
    year: profile?.year || "",
    location: profile?.location || "",
    summary: profile?.summary || "",
    targetRole: profile?.targetRole || "Software Engineering Intern"
  };
}

function normalizeLivingEvidenceItem(item) {
  return {
    id: item?.id || createLivingEvidenceId(),
    type: normalizeLivingEntryType(item?.type),
    title: item?.title || "",
    organisation: item?.organisation || item?.organization || "",
    industry: item?.industry || "",
    activityType: item?.activityType || "Not applicable",
    start: item?.start || "",
    end: item?.end || "",
    role: item?.role || "",
    description: item?.description || "",
    responsibilities: item?.responsibilities || "",
    decisions: item?.decisions || "",
    tools: item?.tools || "",
    skills: item?.skills || "",
    outcome: item?.outcome || "",
    proof: item?.proof || ""
  };
}

function normalizeLivingEntryType(type) {
  const mapping = {
    Project: "Personal project",
    Internship: "Industrial internship",
    Leadership: "Club / society leadership",
    Competition: "Competition",
    Certificate: "Certificate",
    Volunteering: "Volunteering",
    Coursework: "Coursework"
  };
  return mapping[type] || type || "Academic project";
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

function normalizeViewName(view) {
  const aliases = {
    profile: "student",
    records: "student",
    opportunities: "marketplace"
  };
  return aliases[view] || view || "landing";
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
  view = normalizeViewName(view);
  state.currentView = view;
  $all(".view").forEach((section) => section.classList.remove("is-active"));
  const targetView = $(`#view-${view}`);
  if (targetView) targetView.classList.add("is-active");

  $all(".nav-item").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === view);
  });

  if (view === "landing") {
    renderLandingStats();
  }
  if (view === "student") {
    renderStudentPortal();
  }
  if (view === "marketplace") {
    renderOpportunityMarketplace();
  }
  if (view === "employer") {
    renderEmployerProofView();
  }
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
    renderOpportunityMarketplace();
    renderEmployerProofView();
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
    renderOpportunityMarketplace();
    renderEmployerProofView();
    renderLandingStats();
  });

  $("#studentSector").addEventListener("change", () => {
    markStudentProfileEdited("studentSector");
    state.studentProfile = readStudentProfile();
    hydrateTargetIndustryControls();
    renderStudentProfileControls();
    renderStudentPortal();
    renderOpportunityMarketplace();
    renderEmployerProofView();
    renderLandingStats();
  });

  ["studentName", "studentUniversity", "studentYear", "studentWorkMode", "studentExperience", "customEducationMajor", "customTargetIndustry", "otherCredentialText", "otherCareerInterestText", "studentEvidence"].forEach((id) => {
    $(`#${id}`).addEventListener("input", () => {
      markStudentProfileEdited(id);
      state.studentProfile = readStudentProfile();
      if (id === "customTargetIndustry" || id === "customEducationMajor") renderStudentProfileControls();
      renderStudentPortal();
      renderOpportunityMarketplace();
      renderEmployerProofView();
      renderLandingStats();
    });
  });

  ["studentName", "studentUniversity", "studentEducationLevel", "studentDegree", "studentYear", "studentSector", "customEducationMajor", "customTargetIndustry", "studentWorkMode", "studentExperience", "otherCredentialText", "otherCareerInterestText", "studentEvidence"].forEach((id) => {
    $(`#${id}`).addEventListener("focus", () => markStudentProfileEdited(id));
  });
}

function bindPersistenceActions() {
  $("#saveStudentProfile").addEventListener("click", () => {
    markStudentProfileEdited();
    state.studentProfile = readStudentProfile();
    localStorage.setItem(storageKeys.studentProfile, JSON.stringify(getPersistableStudentProfile(state.studentProfile)));
    renderStudentPortal();
    renderOpportunityMarketplace();
    renderEmployerProofView();
    renderLandingStats();
    showSaveMessage("studentSaveMessage", "Profile saved for this demo. Directions and fit bands updated.");
  });

  $("#resetStudentProfile").addEventListener("click", () => {
    localStorage.removeItem(storageKeys.studentProfile);
    state.studentProfile = getDefaultStudentProfile();
    state.isStudentDemoSample = true;
    state.editedDemoFields = new Set();
    hydrateStudentForm();
    renderStudentProfileControls();
    renderStudentPortal();
    renderOpportunityMarketplace();
    renderEmployerProofView();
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
    renderOpportunityMarketplace();
    renderEmployerProofView();
    renderLandingStats();
    showSaveMessage("navigatorSaveMessage", "Example profile loaded. Save it to keep it in this browser.");
  });

  $("#saveNavigatorProfile").addEventListener("click", () => {
    markStudentProfileEdited();
    state.studentProfile = readStudentProfile();
    localStorage.setItem(storageKeys.studentProfile, JSON.stringify(getPersistableStudentProfile(state.studentProfile)));
    renderStudentPortal();
    renderOpportunityMarketplace();
    renderEmployerProofView();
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
    renderOpportunityMarketplace();
    renderEmployerProofView();
    renderLandingStats();
    showSaveMessage("navigatorSaveMessage", "Navigator demo reset.");
  });
}

function bindLivingPortfolio() {
  const profileFields = ["lpFullName", "lpEmail", "lpPhone", "lpLinkedinUrl", "lpGithubUrl", "lpPortfolioUrl", "lpUniversity", "lpDegree", "lpYear", "lpLocation", "lpSummary", "lpTargetRole"];
  profileFields.forEach((id) => {
    const element = $(`#${id}`);
    element.addEventListener("input", () => {
      state.livingPortfolioProfile = readLivingPortfolioProfile();
      clearGeneratedLivingCv();
      saveLivingPortfolio();
      renderLivingPortfolio();
    });
    element.addEventListener("change", () => {
      state.livingPortfolioProfile = readLivingPortfolioProfile();
      clearGeneratedLivingCv();
      saveLivingPortfolio();
      renderLivingPortfolio();
    });
  });

  $("#livingEvidenceForm").addEventListener("submit", (event) => event.preventDefault());
  $("#lpAddEvidence").addEventListener("click", saveAllLivingPortfolioChanges);
  $("#lpAddAnotherExperience").addEventListener("click", addAnotherExperienceRecord);
  $("#lpCancelEdit").addEventListener("click", () => {
    state.selectedLivingEvidenceId = null;
    resetLivingEvidenceForm();
    renderLivingPortfolio();
  });
  $("#lpLoadDemo").addEventListener("click", () => {
    if (!window.confirm("Load demo? This will replace saved work records with sample data.")) {
      return;
    }
    state.livingPortfolioProfile = {
      ...state.livingPortfolioProfile,
      fullName: state.livingPortfolioProfile.fullName || state.studentProfile.name || "Alya Tan",
      email: state.livingPortfolioProfile.email || "alya.tan@example.com",
      linkedinUrl: state.livingPortfolioProfile.linkedinUrl || "https://linkedin.com/in/alya-tan-placeholder",
      githubUrl: state.livingPortfolioProfile.githubUrl || "https://github.com/alya-placeholder",
      portfolioUrl: state.livingPortfolioProfile.portfolioUrl || "https://portfolio.example.com/alya",
      university: state.livingPortfolioProfile.university || state.studentProfile.university || "University of Nottingham Malaysia",
      degree: state.livingPortfolioProfile.degree || state.studentProfile.degree || "Computer Science",
      year: state.livingPortfolioProfile.year || state.studentProfile.year || "Year 2",
      location: state.livingPortfolioProfile.location || "Kuala Lumpur, Malaysia",
      targetRole: state.livingPortfolioProfile.targetRole || "Software Engineering Intern"
    };
    state.livingPortfolioEvidence = getDemoLivingPortfolioEvidence();
    state.selectedLivingEvidenceId = null;
    clearGeneratedLivingCv();
    hydrateLivingPortfolioProfileForm();
    resetLivingEvidenceForm();
    saveLivingPortfolio();
    renderLivingPortfolio();
    showSaveMessage("lpSaveMessage", "Demo loaded. You can edit, delete, or add your own records.");
  });
  $("#lpClearPortfolio").addEventListener("click", clearLivingPortfolio);
  $("#lpGenerateCv").addEventListener("click", generateCvPreview);
  $("#lpCopyCv").addEventListener("click", copyCvText);
  $("#lpPrintCv").addEventListener("click", printCv);
  $("#lpDownloadDoc").addEventListener("click", downloadCvAsDoc);
  $("#lpDownloadTxt").addEventListener("click", downloadCvAsTxt);
}

function hydrateLivingPortfolioForm() {
  hydrateLivingPortfolioProfileForm();
  resetLivingEvidenceForm();
}

function hydrateLivingPortfolioProfileForm() {
  $("#lpFullName").value = state.livingPortfolioProfile.fullName;
  $("#lpEmail").value = state.livingPortfolioProfile.email;
  $("#lpPhone").value = state.livingPortfolioProfile.phone;
  $("#lpLinkedinUrl").value = state.livingPortfolioProfile.linkedinUrl;
  $("#lpGithubUrl").value = state.livingPortfolioProfile.githubUrl;
  $("#lpPortfolioUrl").value = state.livingPortfolioProfile.portfolioUrl;
  $("#lpUniversity").value = state.livingPortfolioProfile.university;
  $("#lpDegree").value = state.livingPortfolioProfile.degree;
  $("#lpYear").value = state.livingPortfolioProfile.year;
  $("#lpLocation").value = state.livingPortfolioProfile.location;
  $("#lpSummary").value = state.livingPortfolioProfile.summary;
  $("#lpTargetRole").value = state.livingPortfolioProfile.targetRole;
}

function readLivingPortfolioProfile() {
  return {
    fullName: $("#lpFullName").value.trim(),
    email: $("#lpEmail").value.trim(),
    phone: $("#lpPhone").value.trim(),
    linkedinUrl: $("#lpLinkedinUrl").value.trim(),
    githubUrl: $("#lpGithubUrl").value.trim(),
    portfolioUrl: $("#lpPortfolioUrl").value.trim(),
    university: $("#lpUniversity").value.trim(),
    degree: $("#lpDegree").value.trim(),
    year: $("#lpYear").value,
    location: $("#lpLocation").value.trim(),
    summary: $("#lpSummary").value.trim(),
    targetRole: $("#lpTargetRole").value
  };
}

function readLivingEvidenceForm() {
  return {
    id: $("#lpEvidenceId").value || createLivingEvidenceId(),
    type: $("#lpEvidenceType").value,
    title: $("#lpTitle").value.trim(),
    organisation: $("#lpOrganisation").value.trim(),
    industry: $("#lpIndustry").value,
    activityType: $("#lpActivityType").value,
    start: $("#lpStart").value.trim(),
    end: $("#lpEnd").value.trim(),
    role: $("#lpRole").value.trim(),
    description: $("#lpDescription").value.trim(),
    responsibilities: $("#lpResponsibilities").value.trim(),
    decisions: $("#lpDecisions").value.trim(),
    tools: $("#lpTools").value.trim(),
    skills: $("#lpSkills").value.trim(),
    outcome: $("#lpOutcome").value.trim(),
    proof: $("#lpProof").value.trim()
  };
}

function setLivingEvidenceForm(evidence) {
  $("#lpEvidenceId").value = evidence.id || "";
  $("#lpEvidenceType").value = evidence.type || "Academic project";
  $("#lpTitle").value = evidence.title || "";
  $("#lpOrganisation").value = evidence.organisation || "";
  $("#lpIndustry").value = evidence.industry || "";
  $("#lpActivityType").value = evidence.activityType || "Not applicable";
  $("#lpStart").value = evidence.start || "";
  $("#lpEnd").value = evidence.end || "";
  $("#lpRole").value = evidence.role || "";
  $("#lpDescription").value = evidence.description || "";
  $("#lpResponsibilities").value = evidence.responsibilities || "";
  $("#lpDecisions").value = evidence.decisions || "";
  $("#lpTools").value = evidence.tools || "";
  $("#lpSkills").value = evidence.skills || "";
  $("#lpOutcome").value = evidence.outcome || "";
  $("#lpProof").value = evidence.proof || "";
  $("#lpAddEvidence").textContent = "Save record";
}

function resetLivingEvidenceForm() {
  setLivingEvidenceForm({
    id: "",
    type: "Academic project",
    title: "",
    organisation: "",
    industry: "",
    activityType: "Not applicable",
    start: "",
    end: "",
    role: "",
    description: "",
    responsibilities: "",
    decisions: "",
    tools: "",
    skills: "",
    outcome: "",
    proof: ""
  });
}

function saveLivingPortfolio() {
  localStorage.setItem(storageKeys.livingPortfolioProfile, JSON.stringify(state.livingPortfolioProfile));
  localStorage.setItem(storageKeys.livingPortfolioEvidence, JSON.stringify(state.livingPortfolioEvidence));
  localStorage.setItem(storageKeys.livingPortfolioGeneratedCv, state.generatedCvText || "");
}

function createLivingEvidenceId() {
  return `evidence-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function isLivingDraftEmpty() {
  const draft = readLivingEvidenceForm();
  const hasNonDefaultType = draft.type && draft.type !== "Academic project";
  const hasNonDefaultActivityType = draft.activityType && draft.activityType !== "Not applicable";
  return !hasNonDefaultType && !hasNonDefaultActivityType && [
    draft.title,
    draft.organisation,
    draft.industry,
    draft.start,
    draft.end,
    draft.role,
    draft.description,
    draft.responsibilities,
    draft.decisions,
    draft.tools,
    draft.skills,
    draft.outcome,
    draft.proof
  ].every((value) => !String(value || "").trim());
}

function validateLivingDraft(message = "Please complete the required fields before adding another record.") {
  const draft = readLivingEvidenceForm();
  const missing = [
    { value: draft.type, element: $("#lpEvidenceType") },
    { value: draft.title, element: $("#lpTitle") },
    { value: draft.description, element: $("#lpDescription") }
  ].find((field) => !String(field.value || "").trim());

  return {
    valid: !missing,
    firstMissingField: missing?.element || null,
    message: missing ? message : ""
  };
}

function focusLivingDraftField(field) {
  if (!field) return;
  field.focus();
  if (typeof field.select === "function") {
    field.select();
  }
}

function saveCurrentDraftAsRecord() {
  state.livingPortfolioProfile = readLivingPortfolioProfile();
  const evidence = normalizeLivingEvidenceItem(readLivingEvidenceForm());
  const editingId = state.selectedLivingEvidenceId || $("#lpEvidenceId").value;

  if (editingId) {
    evidence.id = editingId;
    let didUpdate = false;
    state.livingPortfolioEvidence = state.livingPortfolioEvidence.map((item) => {
      if (item.id !== editingId) return item;
      didUpdate = true;
      return evidence;
    });
    if (!didUpdate) {
      state.livingPortfolioEvidence.push(evidence);
    }
    clearGeneratedLivingCv();
    return { evidence, mode: "updated" };
  }

  state.livingPortfolioEvidence.push(evidence);
  clearGeneratedLivingCv();
  return { evidence, mode: "created" };
}

function prepareNextExperienceRecord() {
  state.selectedLivingEvidenceId = null;
  resetLivingEvidenceForm();
}

function addAnotherExperienceRecord() {
  state.livingPortfolioProfile = readLivingPortfolioProfile();
  if (isLivingDraftEmpty()) {
    showSaveMessage("lpSaveMessage", "Please fill in the current work record first.");
    return;
  }

  const validation = validateLivingDraft();
  if (!validation.valid) {
    showSaveMessage("lpSaveMessage", validation.message);
    focusLivingDraftField(validation.firstMissingField);
    return;
  }

  saveCurrentDraftAsRecord();
  prepareNextExperienceRecord();
  saveLivingPortfolio();
  renderLivingPortfolio();
  showSaveMessage("lpSaveMessage", "Record saved. You can now add the next work record.");
}

function saveAllLivingPortfolioChanges() {
  state.livingPortfolioProfile = readLivingPortfolioProfile();
  const isEditing = Boolean(state.selectedLivingEvidenceId || $("#lpEvidenceId").value);

  if (isLivingDraftEmpty() && !isEditing) {
    saveLivingPortfolio();
    renderLivingPortfolio();
    showSaveMessage("lpSaveMessage", "All changes saved.");
    return;
  }

  const validation = validateLivingDraft("Please complete the required fields before saving this record.");
  if (!validation.valid) {
    saveLivingPortfolio();
    showSaveMessage("lpSaveMessage", validation.message);
    focusLivingDraftField(validation.firstMissingField);
    return;
  }

  const result = saveCurrentDraftAsRecord();
  prepareNextExperienceRecord();
  saveLivingPortfolio();
  renderLivingPortfolio();
  showSaveMessage("lpSaveMessage", result.mode === "updated" ? "Record saved." : "Record saved.");
}

function editLivingEvidence(id) {
  const evidence = state.livingPortfolioEvidence.find((item) => item.id === id);
  if (!evidence) return;
  state.selectedLivingEvidenceId = id;
  setLivingEvidenceForm(normalizeLivingEvidenceItem(evidence));
  renderLivingPortfolio();
  $("#livingEvidenceForm").scrollIntoView({ behavior: "smooth", block: "start" });
}

function deleteLivingEvidence(id) {
  state.livingPortfolioEvidence = state.livingPortfolioEvidence.filter((item) => item.id !== id);
  if (state.selectedLivingEvidenceId === id) {
    state.selectedLivingEvidenceId = null;
    resetLivingEvidenceForm();
  }
  clearGeneratedLivingCv();
  saveLivingPortfolio();
  renderLivingPortfolio();
  showSaveMessage("lpSaveMessage", "Experience record deleted.");
}

function clearLivingPortfolio() {
  if (!state.livingPortfolioEvidence.length) {
    showSaveMessage("lpSaveMessage", "No saved records to clear.");
    return;
  }
  if (!window.confirm("Clear all saved work records? Your profile details will be kept.")) {
    return;
  }
  state.livingPortfolioEvidence = [];
  state.selectedLivingEvidenceId = null;
  clearGeneratedLivingCv();
  resetLivingEvidenceForm();
  saveLivingPortfolio();
  renderLivingPortfolio();
  showSaveMessage("lpSaveMessage", "Saved records cleared. Profile details kept.");
}

function clearGeneratedLivingCv() {
  state.generatedCvText = "";
  localStorage.removeItem(storageKeys.livingPortfolioGeneratedCv);
}

function renderLivingPortfolio() {
  const panel = $("#livingPortfolioPanel");
  if (!panel) return;
  panel.classList.remove("is-hidden");
  $("#livingPortfolioStatus").textContent = `${state.livingPortfolioEvidence.length} saved record${state.livingPortfolioEvidence.length === 1 ? "" : "s"}`;
  $("#lpCancelEdit").classList.toggle("is-hidden", !state.selectedLivingEvidenceId);
  const editingIndex = state.livingPortfolioEvidence.findIndex((item) => item.id === state.selectedLivingEvidenceId);
  $("#lpActiveEntryTitle").textContent = editingIndex >= 0 ? `Editing Work Record ${editingIndex + 1}` : `Work Record ${state.livingPortfolioEvidence.length + 1}`;
  $("#lpAddEvidence").textContent = "Save record";
  $("#lpEntrySavedPrompt").classList.toggle("is-hidden", !state.livingPortfolioEvidence.length);
  $("#lpEvidenceCount").textContent = `${state.livingPortfolioEvidence.length} saved record${state.livingPortfolioEvidence.length === 1 ? "" : "s"}`;
  renderLivingEvidenceTimeline();
  renderSkillProofMap();
  renderClaimsNeedingProof();
  renderCvPreview();
  renderCareerTrajectoryCoach();
}

function renderLivingEvidenceTimeline() {
  const container = $("#lpEvidenceTimeline");
  if (!state.livingPortfolioEvidence.length) {
    container.innerHTML = `
      <div class="empty-state">
        Add your first work record. Projects, coursework, research activity, internships, certificates, jobs, and leadership records all count.
      </div>
    `;
    return;
  }

  container.innerHTML = state.livingPortfolioEvidence
    .map((item, index) => {
      const entry = normalizeLivingEvidenceItem(item);
      const completeness = calculateEntryCompleteness(entry);
      const entryNumber = `Experience ${index + 1}`;
      return `
        <article class="evidence-card">
          <div class="card-head">
            <div>
              <div class="tag-row">
                <span class="tag entry-number-tag">${escapeHtml(entryNumber)}</span>
                <span class="tag">${escapeHtml(entry.type || "Experience / Project")}</span>
                <span class="entry-completeness ${completeness.className}">${completeness.label}</span>
              </div>
              <h3>${escapeHtml(entry.title || "Untitled work record")}</h3>
              <p class="muted">${escapeHtml(formatEvidenceMeta(entry))}</p>
            </div>
            <div class="evidence-card-actions">
              <button class="secondary-action" data-living-edit="${escapeHtml(entry.id)}" type="button">Edit</button>
              <button class="secondary-action danger-action" data-living-delete="${escapeHtml(entry.id)}" type="button">Delete</button>
            </div>
          </div>
          <dl class="evidence-details">
            ${renderOptionalEvidenceDetail("Organisation / course / company", entry.organisation)}
            ${renderOptionalEvidenceDetail("Industry / field", entry.industry)}
            ${renderOptionalEvidenceDetail("Date / period", [entry.start, entry.end].filter(Boolean).join(" - "))}
            ${renderOptionalEvidenceDetail("Role / position", entry.role)}
            ${renderOptionalEvidenceDetail("Employment / activity type", entry.activityType && entry.activityType !== "Not applicable" ? entry.activityType : "")}
            ${renderEvidenceDetail("What I did", entry.description)}
            ${renderOptionalEvidenceDetail("Responsibilities", entry.responsibilities)}
            ${renderOptionalEvidenceDetail("Key decisions", entry.decisions)}
            ${renderOptionalEvidenceDetail("Tools / technologies", entry.tools)}
            ${renderOptionalEvidenceDetail("Skills demonstrated", entry.skills)}
            ${renderOptionalEvidenceDetail("Outcome / impact", entry.outcome)}
            ${renderOptionalEvidenceDetail("Proof link / proof note", entry.proof)}
          </dl>
        </article>
      `;
    })
    .join("");

  container.querySelectorAll("[data-living-edit]").forEach((button) => {
    button.addEventListener("click", () => editLivingEvidence(button.dataset.livingEdit));
  });
  container.querySelectorAll("[data-living-delete]").forEach((button) => {
    button.addEventListener("click", () => deleteLivingEvidence(button.dataset.livingDelete));
  });
}

function renderEvidenceDetail(label, value) {
  return `
    <div>
      <dt>${escapeHtml(label)}</dt>
      <dd>${value ? escapeHtml(value) : "<span class=\"muted\">Missing required detail</span>"}</dd>
    </div>
  `;
}

function renderOptionalEvidenceDetail(label, value) {
  if (!value) return "";
  return `
    <div>
      <dt>${escapeHtml(label)}</dt>
      <dd>${escapeHtml(value)}</dd>
    </div>
  `;
}

function formatEvidenceMeta(item) {
  const parts = [
    item.organisation,
    item.industry,
    [item.start, item.end].filter(Boolean).join(" - "),
    item.role
  ].filter(Boolean);
  return parts.length ? parts.join(" | ") : "Optional organisation, field, period, and role not added yet";
}

function calculateEntryCompleteness(entry) {
  const hasTitle = Boolean(String(entry.title || "").trim());
  const hasDescription = Boolean(String(entry.description || "").trim());
  const hasUsefulCvDetail = [entry.skills, entry.tools, entry.outcome, entry.proof].some((value) => Boolean(String(value || "").trim()));

  if (hasTitle && hasDescription && hasUsefulCvDetail) {
    return { label: "Complete", className: "is-complete", score: 3 };
  }
  if (hasTitle && hasDescription) {
    return { label: "Partially complete", className: "is-partial", score: 2 };
  }
  return { label: "Missing details", className: "is-missing", score: 1 };
}

function aggregateSkillProof(evidenceItems) {
  const skillMap = new Map();

  evidenceItems.forEach((item) => {
    const entry = normalizeLivingEvidenceItem(item);
    const completeness = calculateEntryCompleteness(entry);
    const skills = [...parseDelimitedList(entry.skills), ...parseDelimitedList(entry.tools)];
    [...new Set(skills)].forEach((skill) => {
      const key = normalizeSkillName(skill);
      if (!key) return;
      const existing = skillMap.get(key) || {
        skill: skill.trim(),
        count: 0,
        strongestEvidence: entry,
        strongestScore: 0,
        evidence: []
      };
      existing.count += 1;
      existing.evidence.push(entry);
      if (completeness.score > existing.strongestScore) {
        existing.strongestEvidence = entry;
        existing.strongestScore = completeness.score;
      }
      skillMap.set(key, existing);
    });
  });

  return Array.from(skillMap.values())
    .map((item) => ({
      ...item,
      support: getSkillSupportLevel(item)
    }))
    .sort((a, b) => {
      const supportRank = { high: 3, medium: 2, low: 1 };
      return supportRank[b.support.level] - supportRank[a.support.level] || b.count - a.count || a.skill.localeCompare(b.skill);
    });
}

function getSkillSupportLevel(item) {
  if (item.count >= 2 || item.strongestScore === 3) {
    return { label: "Well supported by records", className: "high", level: "high" };
  }
  if (item.strongestScore === 2) {
    return { label: "Some support", className: "medium", level: "medium" };
  }
  return { label: "Limited support", className: "low", level: "low" };
}

function normalizeSkillName(skill) {
  return String(skill || "").trim().toLowerCase();
}

function renderSkillProofMap() {
  const skillProof = aggregateSkillProof(state.livingPortfolioEvidence);
  const container = $("#lpSkillProofMap");

  if (!skillProof.length) {
    container.innerHTML = `<div class="empty-state">Skills and tools will appear here after work records are added.</div>`;
    return;
  }

  container.innerHTML = skillProof
    .map((item) => `
      <article class="skill-proof-card">
        <div class="card-head">
          <h3>${escapeHtml(item.skill)}</h3>
          <span class="skill-support ${item.support.className}">${item.support.label}</span>
        </div>
        <p><strong>${item.count}</strong> record${item.count === 1 ? "" : "s"} mention this skill or tool.</p>
        <p><span class="muted">Example record:</span> ${escapeHtml(item.strongestEvidence?.title || "Untitled work record")}</p>
      </article>
    `)
    .join("");
}

function renderClaimsNeedingProof() {
  const claims = getClaimsNeedingProof();
  $("#lpClaimsNeedingProof").innerHTML = claims.length
    ? claims.map((claim) => `<div>${escapeHtml(claim)}</div>`).join("")
    : `<div>Every record is usable. Optional proof links can still make it easier for employers to review your work.</div>`;
}

function getClaimsNeedingProof() {
  const claims = [];

  state.livingPortfolioEvidence.forEach((item) => {
    const entry = normalizeLivingEvidenceItem(item);
    const title = entry.title || "this record";

    if (!entry.proof) {
      claims.push(`Add a GitHub, demo, report, certificate, or LinkedIn link for ${title} if available.`);
    }
    if (!entry.outcome) {
      claims.push(`Add outcome or impact for ${title} if you want this to produce a stronger profile bullet.`);
    }
    if (!entry.tools && !entry.skills) {
      claims.push(`Add tools or skills for ${title} so the profile preview can place it under the right role.`);
    }
    if (entry.proof && entry.outcome && (entry.tools || entry.skills)) {
      claims.push(`This record is usable, but optional proof links would make it easier for employers to review.`);
    }
  });

  return [...new Set(claims)].slice(0, 8);
}

function generateCvPreview() {
  state.livingPortfolioProfile = readLivingPortfolioProfile();
  if (!isLivingDraftEmpty() && validateLivingDraft().valid) {
    showSaveMessage("lpCvMessage", "You have an unsaved work record. Please save it before generating the profile preview.");
    return;
  }
  if (!state.livingPortfolioEvidence.length) {
    showSaveMessage("lpCvMessage", "Please add at least one work record or load demo before generating a profile preview.");
    return;
  }
  if (!validateLivingPortfolioProfileForCv()) return;

  state.generatedCvText = buildLivingPortfolioCvText();
  saveLivingPortfolio();
  renderLivingPortfolio();
  const educationWarning = !state.livingPortfolioProfile.university || !state.livingPortfolioProfile.degree ? " Profile preview generated, but add school and degree to strengthen the education section." : " Profile preview generated from your saved records.";
  showSaveMessage("lpCvMessage", educationWarning);
}

function validateLivingPortfolioProfileForCv() {
  if (!state.livingPortfolioProfile.fullName) {
    showSaveMessage("lpCvMessage", "Please add your full name before generating a profile preview.");
    return false;
  }
  if (!state.livingPortfolioProfile.email) {
    showSaveMessage("lpCvMessage", "Please add your email before generating a profile preview.");
    return false;
  }
  return true;
}

function buildLivingPortfolioCvText() {
  const profile = state.livingPortfolioProfile;
  const entries = state.livingPortfolioEvidence.map(normalizeLivingEvidenceItem);
  const skillProof = aggregateSkillProof(entries);
  const topSkills = getRoleSortedSkills(skillProof, profile.targetRole).slice(0, 12).map((item) => item.skill);
  const sections = [];

  sections.push((profile.fullName || "Student Name").toUpperCase());
  sections.push(profile.targetRole || "Target role not added");
  sections.push([profile.email, profile.phone, profile.location].filter(Boolean).join(" | "));
  sections.push([profile.linkedinUrl, profile.githubUrl, profile.portfolioUrl].filter(Boolean).join(" | "));
  if (profile.summary) {
    sections.push("");
    sections.push("PROFILE");
    sections.push(profile.summary);
  }
  sections.push("");
  sections.push("EDUCATION");
  sections.push(`${profile.university || "University not added"}${profile.degree ? ` - ${profile.degree}` : " - Degree not added"}${profile.year ? `, ${profile.year}` : ""}`);
  sections.push("");
  sections.push("TARGET ROLE SUMMARY");
  sections.push(buildCvSummary(profile, topSkills, entries));

  if (topSkills.length) {
    sections.push("");
    sections.push("TECHNICAL SKILLS / SKILLS");
    sections.push(topSkills.join(", "));
  }

  if (!entries.length) {
    sections.push("");
    sections.push("NEXT STEP");
    sections.push("Add projects, coursework, research, internships, or certificates to make this profile stronger.");
  }

  if (entries.length) {
    sections.push("");
    sections.push("EXPERIENCE & PROJECT RECORDS");
  }

  entries.forEach((item, index) => {
    sections.push(`Experience ${index + 1}: ${formatCvEvidenceHeading(item)}`);
    sections.push(`- ${buildCvBullet(item, profile.targetRole)}`);
    if (item.proof) {
      sections.push(`  Proof: ${item.proof}`);
    }
  });

  sections.push("");
  sections.push("PROOF LINKS NOTE");
  sections.push("Proof links and notes are student-provided. This prototype does not verify them; employers or reviewers can inspect the links manually.");

  return sections.filter((line, index, arr) => line !== "" || arr[index - 1] !== "").join("\n");
}

function buildCvSummary(profile, topSkills, entries) {
  const role = profile.targetRole || "graduate role";
  const degree = profile.degree || "student";
  if (!entries.length) {
    return `${degree} student targeting ${role}. Add projects, coursework, research, internships, or certificates to make this profile stronger.`;
  }
  const skills = topSkills.length ? topSkills.slice(0, 5).join(", ") : "documented project work";
  const entryTitles = entries.slice(0, 2).map((item) => item.title).filter(Boolean).join(" and ");
  return `${degree} student targeting ${role} with work records in ${skills}. Saved records include ${entryTitles || "documented work"} with student-provided responsibilities, tools, outcomes, and optional proof links.`;
}

function formatCvEvidenceHeading(item) {
  const period = [item.start, item.end].filter(Boolean).join(" - ");
  const org = item.organisation ? ` - ${item.organisation}` : "";
  const date = period ? ` (${period})` : "";
  const role = item.role ? ` | ${item.role}` : "";
  return `${item.title || "Untitled work record"}${org}${role}${date}`;
}

function getCvEntrySections(entries) {
  const sectionMap = [
    {
      heading: "PROJECTS",
      types: ["Academic project", "Personal project", "Coursework", "Startup / founder project", "Hackathon", "Open-source contribution"]
    },
    {
      heading: "RESEARCH EXPERIENCE",
      types: ["Research assistant / professor project", "Research internship", "Publication / presentation"]
    },
    {
      heading: "INTERNSHIP / WORK EXPERIENCE",
      types: ["Industrial internship", "Full-time work", "Part-time work", "Freelance / client work"]
    },
    {
      heading: "LEADERSHIP & ACTIVITIES",
      types: ["Club / society leadership", "Volunteering", "Teaching assistant / tutoring"]
    },
    {
      heading: "CERTIFICATES & AWARDS",
      types: ["Certificate", "Award", "Competition"]
    },
    {
      heading: "ADDITIONAL EXPERIENCE",
      types: ["Other"]
    }
  ];

  return sectionMap.map((section) => ({
    heading: section.heading,
    items: entries.filter((item) => section.types.includes(item.type))
  }));
}

function getRoleSortedEvidence(evidenceItems, targetRole) {
  return [...evidenceItems].sort((a, b) => scoreEvidenceForRole(b, targetRole) - scoreEvidenceForRole(a, targetRole));
}

function getRoleSortedSkills(skillProof, targetRole) {
  const priority = getRoleSpecificPriority(targetRole).map(normalizeSkillName);
  return [...skillProof].sort((a, b) => {
    const aPriority = priority.findIndex((term) => normalizeSkillName(a.skill).includes(term));
    const bPriority = priority.findIndex((term) => normalizeSkillName(b.skill).includes(term));
    const aRank = aPriority === -1 ? 99 : aPriority;
    const bRank = bPriority === -1 ? 99 : bPriority;
    const supportRank = { high: 3, medium: 2, low: 1 };
    return aRank - bRank || supportRank[b.support.level] - supportRank[a.support.level] || b.count - a.count;
  });
}

function scoreEvidenceForRole(evidence, targetRole) {
  const text = normalizeText([evidence.type, evidence.title, evidence.role, evidence.description, evidence.responsibilities, evidence.decisions, evidence.tools, evidence.skills, evidence.outcome].join(" "));
  const priority = getRoleSpecificPriority(targetRole);
  const keywordScore = priority.reduce((score, keyword) => score + (text.includes(normalizeText(keyword)) ? 1 : 0), 0);
  return keywordScore * 3 + calculateEntryCompleteness(evidence).score;
}

function getRoleSpecificPriority(targetRole) {
  const priorities = {
    "Software Engineering Intern": ["programming", "javascript", "python", "c", "java", "api", "git", "testing", "system", "technical", "shipped", "project"],
    "Data Analyst Intern": ["sql", "python", "dashboard", "data", "analysis", "cleaning", "insight", "business impact", "visualization"],
    "AI Product Intern": ["ai prompting", "prompting", "product", "user problem", "prototype", "experiment", "workflow", "validation"],
    "Business Analyst Intern": ["stakeholder", "communication", "process", "mapping", "research", "recommendation", "insight", "business impact"],
    "General Graduate Profile": ["communication", "project", "leadership", "certificate", "research", "problem solving", "teamwork"]
  };
  return priorities[targetRole] || priorities["General Graduate Profile"];
}

function buildCvBullet(evidence, targetRole) {
  const title = evidence.title || "work record";
  const toolsOrSkills = [evidence.tools, evidence.skills].filter(Boolean).join(", ");
  const responsibility = evidence.responsibilities || evidence.description || "";
  const decision = evidence.decisions ? ` Decisions included ${evidence.decisions}.` : "";
  const evidenceText = normalizeText([evidence.type, evidence.title, evidence.description, evidence.responsibilities, evidence.decisions, evidence.tools, evidence.skills, evidence.outcome].join(" "));
  const hasRoleSignal = getRoleSpecificPriority(targetRole).some((keyword) => evidenceText.includes(normalizeText(keyword)));
  const verb = getCvActionVerb(evidence, targetRole, hasRoleSignal);

  if (evidence.outcome) {
    return cleanCvSentence(`${verb} ${title}${toolsOrSkills ? ` using ${toolsOrSkills}` : ""}${responsibility ? `, with responsibilities including ${responsibility}` : ""}, resulting in ${evidence.outcome}.${decision}`);
  }

  return cleanCvSentence(`Completed ${title}${toolsOrSkills ? ` involving ${toolsOrSkills}` : ""}${responsibility ? `, with responsibilities including ${responsibility}` : ""}.${decision}`);
}

function getCvActionVerb(evidence, targetRole, hasRoleSignal) {
  const type = evidence.type || "";
  if (type.includes("Certificate") || type.includes("Award")) return "Completed";
  if (type.includes("Leadership") || type.includes("Volunteering") || type.includes("Teaching")) return "Led";
  if (targetRole === "Data Analyst Intern" && hasRoleSignal) return "Analysed";
  if (targetRole === "Business Analyst Intern" && hasRoleSignal) return "Mapped";
  if (targetRole === "AI Product Intern" && hasRoleSignal) return "Designed";
  if (targetRole === "Software Engineering Intern" && hasRoleSignal) return "Built";
  if (type.includes("Research")) return "Researched";
  if (type.includes("Hackathon") || type.includes("project") || type.includes("Coursework")) return "Built";
  return "Completed";
}

function cleanCvSentence(value) {
  return value.replace(/\s+/g, " ").replace(/\s+\./g, ".").replace(/\.\s+\./g, ".").trim();
}

function renderCvPreview() {
  const preview = $("#lpCvPreview");
  if (!state.generatedCvText) {
    preview.innerHTML = `<p class="empty-state">Add work records or load demo, then generate a profile preview.</p>`;
    return;
  }
  preview.innerHTML = `<pre class="cv-text">${escapeHtml(state.generatedCvText)}</pre>`;
}

async function copyCvText() {
  if (!ensureGeneratedCvText()) return;
  try {
    await navigator.clipboard.writeText(state.generatedCvText);
    showSaveMessage("lpCvMessage", "Profile text copied.");
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = state.generatedCvText;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    showSaveMessage("lpCvMessage", "Profile text copied.");
  }
}

function printCv() {
  if (!ensureGeneratedCvText()) return;
  renderLivingPortfolio();
  window.print();
}

function downloadCvAsDoc() {
  if (!ensureGeneratedCvText()) return;
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>CareerOS Compass Profile</title></head><body><pre style="font-family:Arial,sans-serif;white-space:pre-wrap;line-height:1.45;">${escapeHtml(state.generatedCvText)}</pre></body></html>`;
  downloadBlob("careeros-compass-profile.doc", "application/msword", html);
  showSaveMessage("lpCvMessage", "Word-compatible .doc downloaded.");
}

function downloadCvAsTxt() {
  if (!ensureGeneratedCvText()) return;
  downloadBlob("careeros-compass-profile.txt", "text/plain;charset=utf-8", state.generatedCvText);
  showSaveMessage("lpCvMessage", ".txt profile downloaded.");
}

function ensureGeneratedCvText() {
  if (!state.generatedCvText) {
    state.livingPortfolioProfile = readLivingPortfolioProfile();
    if (!isLivingDraftEmpty() && validateLivingDraft().valid) {
      showSaveMessage("lpCvMessage", "You have an unsaved work record. Please save it before generating the profile preview.");
      return false;
    }
    if (!state.livingPortfolioEvidence.length) {
      showSaveMessage("lpCvMessage", "Please add at least one work record or load demo before generating a profile preview.");
      return false;
    }
    if (!validateLivingPortfolioProfileForCv()) return false;
    state.generatedCvText = buildLivingPortfolioCvText();
    saveLivingPortfolio();
    renderLivingPortfolio();
  }
  return true;
}

function downloadBlob(filename, type, content) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function hydrateForms() {
  hydrateStudentForm();
  hydrateLivingPortfolioForm();
  hydrateCareerTrajectoryForm();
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

function bindCareerTrajectoryCoach() {
  ["trajectoryTrack", "trajectoryStartingPoint", "trajectoryLocation", "trajectoryLifeChapter", "trajectoryRisk"].forEach((id) => {
    const element = $(`#${id}`);
    if (element) element.addEventListener("change", renderCareerTrajectoryCoach);
  });

  const viewOpportunitiesButton = $("#trajectoryViewOpportunities");
  if (viewOpportunitiesButton) {
    viewOpportunitiesButton.addEventListener("click", () => setView("marketplace"));
  }
}

function hydrateCareerTrajectoryForm() {
  const trackSelect = $("#trajectoryTrack");
  if (!trackSelect) return;

  trackSelect.value = inferTrajectoryTrackFromProfile();
  $("#trajectoryStartingPoint").value = inferStartingPointFromProfile();
  $("#trajectoryLocation").value = inferTrajectoryLocationFromProfile();
  $("#trajectoryLifeChapter").value = "Standard full-time path";
  $("#trajectoryRisk").value = "Balanced";
  renderCareerTrajectoryCoach();
}

function inferTrajectoryTrackFromProfile(profile = state.studentProfile) {
  const profileText = [
    getResolvedIndustry(profile),
    profile.targetIndustry,
    profile.degree,
    profile.customEducationMajor,
    profile.customTargetIndustry,
    ...(profile.selectedCareerInterests || []),
    profile.otherCareerInterestText,
    ...(profile.selectedSkills || [])
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (profileText.includes("cyber") || profileText.includes("security")) return "Cybersecurity";
  if (profileText.includes("finance") || profileText.includes("bank") || profileText.includes("fintech") || profileText.includes("accounting")) return "Finance / Banking";
  if (profileText.includes("consult")) return "Consulting";
  if (profileText.includes("ai product")) return "AI Product";
  if (profileText.includes("product")) return "Product Management";
  if (profileText.includes("business analyst") || profileText.includes("business analytics") || profileText.includes("operations")) return "Business Analyst";
  if (profileText.includes("data") || profileText.includes("analytics") || profileText.includes("sql") || profileText.includes("dashboard")) return "Data Analytics";
  if (profileText.includes("software") || profileText.includes("computer") || profileText.includes("react") || profileText.includes("api") || profileText.includes("python")) return "Software Engineering";
  return "Software Engineering";
}

function inferStartingPointFromProfile(profile = state.studentProfile) {
  if (profile.experienceLength === "2+ years") return "3-5 years experience";
  if (profile.experienceLength === "1-2 years") return "0-2 years experience";
  if (profile.experienceLength === "6-12 months") return "Internship stage";
  return "Student / no full-time experience";
}

function inferTrajectoryLocationFromProfile(profile = state.studentProfile) {
  const location = normalizeText(profile.location || state.livingPortfolioProfile.location || "");
  if (location.includes("singapore")) return "Singapore";
  if (location.includes("remote")) return "Remote APAC";
  return "Malaysia";
}

function getSelectedTrajectoryBenchmark() {
  const track = $("#trajectoryTrack")?.value || inferTrajectoryTrackFromProfile();
  return careerTrajectoryBenchmarks.find((item) => item.track === track) || careerTrajectoryBenchmarks[0];
}

function calculateLifeChapterAdjustment() {
  const scenario = $("#trajectoryLifeChapter")?.value || "Standard full-time path";
  const riskPreference = $("#trajectoryRisk")?.value || "Balanced";
  const location = $("#trajectoryLocation")?.value || "Malaysia";
  const startingPoint = $("#trajectoryStartingPoint")?.value || inferStartingPointFromProfile();
  const lifeAdjustments = {
    "Standard full-time path": {
      timeline: "Timeline follows the reference progression range.",
      risk: "Main risk is weak proof of applied skills.",
      proof: "Use projects, internships, coursework, and proof notes to make the path more evidence-backed.",
      multipliers: { lower: 1, typical: 1, upper: 1 }
    },
    "Master's degree before full-time work": {
      timeline: "May delay full-time income by 1-2 years.",
      risk: "Specialist study helps most when it is paired with research or industry proof.",
      proof: "Add research, capstone, internship, or applied project records to show the degree is practical.",
      multipliers: { lower: 0.9, typical: 1.02, upper: 1.08 }
    },
    "Career break / family break": {
      timeline: "May create a visible gap that needs clearer re-entry evidence.",
      risk: "Employers may need proof that skills stayed current.",
      proof: "Add maintained skills, freelance work, updated projects, certificates, or recent practice records.",
      multipliers: { lower: 0.82, typical: 0.92, upper: 1 }
    },
    "Startup / founder attempt": {
      timeline: "Can accelerate ownership evidence but may make income timing less stable.",
      risk: "Higher uncertainty if the work is not documented clearly.",
      proof: "Capture shipped experiments, customer learning, product decisions, leadership moments, and outcomes.",
      multipliers: { lower: 0.72, typical: 0.95, upper: 1.24 }
    },
    "Career pivot after 3 years": {
      timeline: "May shift the role timeline while bridging proof catches up.",
      risk: "The pivot needs evidence in the new direction, not only intent.",
      proof: "Add projects, certificates, internships, or portfolio records that connect old skills to the new track.",
      multipliers: { lower: 0.8, typical: 0.95, upper: 1.08 }
    },
    "Part-time or flexible work path": {
      timeline: "May slow role progression but preserve flexibility.",
      risk: "Proof needs to show continuity, ownership, and enough recent practice.",
      proof: "Document part-time outcomes, freelance projects, open-source work, certificates, or repeatable routines.",
      multipliers: { lower: 0.78, typical: 0.9, upper: 1 }
    }
  };
  const locationMultipliers = {
    Malaysia: 1,
    Singapore: 2.35,
    "Remote APAC": 1.55,
    "Global benchmark": 2.2
  };
  const riskMultipliers = {
    "Stable progression": { lower: 0.96, typical: 0.98, upper: 0.96 },
    Balanced: { lower: 1, typical: 1, upper: 1 },
    "High-growth / higher uncertainty": { lower: 0.9, typical: 1.08, upper: 1.22 }
  };
  const startingMultipliers = {
    "Student / no full-time experience": 1,
    "Internship stage": 1.03,
    "0-2 years experience": 1.12,
    "3-5 years experience": 1.24
  };
  const life = lifeAdjustments[scenario] || lifeAdjustments["Standard full-time path"];
  const risk = riskMultipliers[riskPreference] || riskMultipliers.Balanced;
  const locationMultiplier = locationMultipliers[location] || 1;
  const startingMultiplier = startingMultipliers[startingPoint] || 1;

  return {
    scenario,
    riskPreference,
    location,
    startingPoint,
    timeline: life.timeline,
    risk: life.risk,
    proof: life.proof,
    multipliers: {
      lower: life.multipliers.lower * risk.lower * locationMultiplier * startingMultiplier,
      typical: life.multipliers.typical * risk.typical * locationMultiplier * startingMultiplier,
      upper: life.multipliers.upper * risk.upper * locationMultiplier * startingMultiplier
    }
  };
}

function renderCareerTrajectoryCoach() {
  const panel = $("#careerTrajectoryCoach");
  if (!panel) return;

  const benchmark = getSelectedTrajectoryBenchmark();
  const adjustment = calculateLifeChapterAdjustment();
  renderSalaryTimelineChart(benchmark, adjustment);
  renderRoleProgressionTimeline(benchmark, adjustment);
  renderPivotRoutes(benchmark);
  renderLifeChapterImpact(adjustment);
  renderCoachNotes(benchmark, adjustment);
  renderTrajectoryEvidenceNote(benchmark);
}

function getAdjustedSalaryBands(benchmark, adjustment) {
  return benchmark.salaryBands.map((band) => ({
    ...band,
    lower: Math.round((band.lower * adjustment.multipliers.lower) / 100) * 100,
    typical: Math.round((band.typical * adjustment.multipliers.typical) / 100) * 100,
    upper: Math.round((band.upper * adjustment.multipliers.upper) / 100) * 100
  }));
}

function renderSalaryTimelineChart(benchmark, adjustment) {
  const container = $("#trajectorySalaryChart");
  if (!container) return;

  const bands = getAdjustedSalaryBands(benchmark, adjustment);
  const maxUpper = Math.max(...bands.map((band) => band.upper), 1);
  container.innerHTML = `
    <p class="panel-note">Synthetic monthly bands for ${escapeHtml(adjustment.location)}. Ranges are illustrative and not guaranteed.</p>
    ${bands.map((band) => {
      const lowerPosition = Math.max(0, Math.min(100, (band.lower / maxUpper) * 100));
      const typicalPosition = Math.max(0, Math.min(100, (band.typical / maxUpper) * 100));
      const upperPosition = Math.max(lowerPosition, Math.min(100, (band.upper / maxUpper) * 100));
      return `
        <div class="salary-row">
          <div class="salary-row-head">
            <strong>Year ${band.year}</strong>
            <span>${escapeHtml(band.role)}</span>
          </div>
          <div class="salary-range-track" aria-label="Synthetic salary range">
            <span class="salary-range-fill" style="left: ${lowerPosition}%; width: ${Math.max(4, upperPosition - lowerPosition)}%;"></span>
            <span class="salary-typical-marker" style="left: ${typicalPosition}%;"></span>
          </div>
          <div class="salary-labels">
            <span>Lower range ${formatMonthlySalary(band.lower)}</span>
            <span>Typical range ${formatMonthlySalary(band.typical)}</span>
            <span>Upper range ${formatMonthlySalary(band.upper)}</span>
          </div>
        </div>
      `;
    }).join("")}
  `;
}

function renderRoleProgressionTimeline(benchmark, adjustment) {
  const container = $("#trajectoryRoleTimeline");
  if (!container) return;
  const roles = benchmark.salaryBands.map((band) => band.role);
  container.innerHTML = `
    ${roles.map((role, index) => `
      <div class="role-stage">
        <span>${index + 1}</span>
        <strong>${escapeHtml(role)}</strong>
      </div>
    `).join("")}
    <p class="panel-note">${escapeHtml(adjustment.timeline)}</p>
  `;
}

function renderPivotRoutes(benchmark) {
  const container = $("#trajectoryPivotRoutes");
  if (!container) return;
  container.innerHTML = benchmark.pivots
    .map((pivot) => {
      const label = pivot.includes(" to ") ? pivot : `${benchmark.track} to ${pivot}`;
      return `<span class="tag">${escapeHtml(label)}</span>`;
    })
    .join("");
}

function renderLifeChapterImpact(adjustment) {
  const container = $("#trajectoryLifeImpact");
  if (!container) return;
  container.innerHTML = `
    <div class="trajectory-micro-grid">
      <div class="life-impact-card">
        <span>Timeline shift</span>
        <strong>${escapeHtml(adjustment.timeline)}</strong>
      </div>
      <div class="life-impact-card">
        <span>Risk to watch</span>
        <strong>${escapeHtml(adjustment.risk)}</strong>
      </div>
      <div class="life-impact-card">
        <span>Proof that helps</span>
        <strong>${escapeHtml(adjustment.proof)}</strong>
      </div>
    </div>
  `;
}

function renderCoachNotes(benchmark, adjustment) {
  const container = $("#trajectoryCoachNotes");
  if (!container) return;
  const records = getPortfolioRecords();
  const proofText = records.map((record) => [record.title, record.description, record.skills, record.tools, record.outcome, record.proof].join(" ")).join(" ").toLowerCase();
  const missingProof = benchmark.keyProof.filter((proof) => !proofText.includes(normalizeText(proof).split(" ")[0])).slice(0, 2);
  const opportunityType = getSuggestedOpportunityType(benchmark.track);
  const notes = [
    `Next 12-month focus: add one ${benchmark.track.toLowerCase()} project or internship record with clear decisions, tools, and outcomes.`,
    missingProof.length
      ? `Missing proof to add: ${missingProof.join(", ")}.`
      : "Current proof signals already touch the main evidence themes for this track.",
    `Salary / role risk to watch: ${adjustment.riskPreference.toLowerCase()} path with ${adjustment.scenario.toLowerCase()} needs transparent assumptions and recent proof.`,
    records.length
      ? `Suggested portfolio record to improve: expand the strongest relevant record with a proof link, result, and reflection.`
      : "Suggested portfolio record to add: one project, coursework, internship, certificate, or competition record tied to this track.",
    `Opportunity type to explore: ${opportunityType}.`
  ];
  container.innerHTML = notes.map((note) => `<div class="coach-note">${escapeHtml(note)}</div>`).join("");
}

function renderTrajectoryEvidenceNote() {
  const note = $("#trajectoryEvidenceNote");
  if (!note) return;
  const records = getPortfolioRecords();
  const proofCount = getProofLinkCount(records);
  note.textContent = records.length
    ? `Your current Living Portfolio provides ${records.length} evidence record${records.length === 1 ? "" : "s"} and ${proofCount} proof link${proofCount === 1 ? "" : "s"} that can strengthen this trajectory.`
    : "Add at least one project, internship, coursework, or certificate record to make this trajectory more evidence-backed.";
}

function getSuggestedOpportunityType(track) {
  const suggestions = {
    "Software Engineering": "software engineering or platform internship",
    "Data Analytics": "data analyst or business intelligence internship",
    "AI Product": "AI product or product analyst internship",
    "Business Analyst": "business analyst or transformation internship",
    "Product Management": "associate product or product operations internship",
    Cybersecurity: "security analyst or cloud security internship",
    "Finance / Banking": "finance analyst, risk, or fintech internship",
    Consulting: "consulting, strategy, or operations internship"
  };
  return suggestions[track] || "student internship aligned with the chosen track";
}

function formatMonthlySalary(value) {
  return `MYR ${Number(value).toLocaleString("en-MY")}/mo`;
}

function renderAll() {
  renderLandingStats();
  renderStudentProfileControls();
  renderStudentPortal();
  renderOpportunityMarketplace();
  renderEmployerProofView();
}

function renderLandingStats() {
  if (!$("#landingSignals")) return;
  const signal = getStudentCareerSignal();
  const signalCount = [
    signal.degree,
    signal.targetRole,
    signal.targetIndustry,
    signal.workMode,
    signal.location,
    ...signal.topSkills
  ].filter(Boolean).length;
  $("#landingSignals").textContent = signalCount;
  $("#landingEvidenceRecords").textContent = signal.recordCount;
  $("#landingMockOpportunities").textContent = internships.length;
  $("#landingProofLinks").textContent = signal.proofCount;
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
    renderOpportunityMarketplace();
    renderEmployerProofView();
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

function getFitBandFromScore(score) {
  if (score >= 82) return "Strong fit";
  if (score >= 64) return "Developing fit";
  return "Exploratory fit";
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
            <span class="score-pill">${getFitBandFromScore(path.fit.score)}</span>
          </div>
          <p><strong>Why this direction may fit:</strong> ${path.fit.why}</p>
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
            <span>Missing signals</span>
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
  renderCareerPathNavigator(state.studentProfile);
  renderCareerTrajectoryCoach();
  renderLivingPortfolio();
  updateStudentModulePanels();
}

function updateStudentModulePanels() {
  const profilePanel = $("#careerNavigatorProfilePanel");
  const navigatorPanel = $("#careerPathNavigator");
  const trajectoryPanel = $("#careerTrajectoryCoach");
  const livingPanel = $("#livingPortfolioPanel");

  if (profilePanel) profilePanel.classList.remove("is-hidden");
  if (navigatorPanel) navigatorPanel.classList.remove("is-hidden");
  if (trajectoryPanel) trajectoryPanel.classList.remove("is-hidden");
  if (livingPanel) livingPanel.classList.remove("is-hidden");
}

function getPortfolioRecords(records = state.livingPortfolioEvidence) {
  return records.map(normalizeLivingEvidenceItem);
}

function getLivingPortfolioSkills(records = state.livingPortfolioEvidence) {
  return [
    ...new Set(
      getPortfolioRecords(records)
        .flatMap((entry) => [...parseDelimitedList(entry.skills), ...parseDelimitedList(entry.tools)])
        .map((skill) => skill.trim())
        .filter(Boolean)
    )
  ];
}

function getProofLinkCount(records = state.livingPortfolioEvidence) {
  return getPortfolioRecords(records).filter((entry) => Boolean(entry.proof)).length;
}

function getStudentCareerSignal() {
  const profile = state.studentProfile;
  const portfolioProfile = state.livingPortfolioProfile;
  const profileSkills = profile.selectedSkills || profile.skills || [];
  const portfolioSkills = getLivingPortfolioSkills();
  const careerDirections = getCareerPathRecommendations(profile).map((path) => getFitBandFromScore(path.fit.score) === "Exploratory fit" ? `${path.title} (exploratory fit)` : path.title);
  const records = getPortfolioRecords();
  const proofCount = getProofLinkCount(records);
  const topSkills = [...new Set([...profileSkills, ...portfolioSkills])].slice(0, 10);
  const cvReadinessNote = records.length
    ? `${records.length} saved record${records.length === 1 ? "" : "s"} available for your profile preview.`
    : "Add at least one work record to strengthen your profile preview.";

  return {
    name: portfolioProfile.fullName || profile.name || "Student candidate",
    degree: portfolioProfile.degree || profile.degree || "Degree not set",
    targetRole: portfolioProfile.targetRole || getResolvedIndustry(profile) || "Target role not set",
    targetIndustry: getResolvedIndustry(profile),
    workMode: profile.workMode || "Work mode not set",
    location: portfolioProfile.location || profile.location || "Location not set",
    profileSkills,
    portfolioSkills,
    topSkills,
    careerDirections,
    recordCount: records.length,
    proofCount,
    cvReadinessNote
  };
}

function getOpportunityEvidenceTerms(label) {
  const lookup = {
    "Frontend project": ["frontend", "react", "javascript", "ui", "interface", "dashboard", "prototype"],
    "GitHub link": ["github", "repository", "repo", "code link"],
    "UI prototype": ["ui", "prototype", "figma", "screen", "interface"],
    "Dashboard project": ["dashboard", "visualization", "visualisation", "reporting", "analytics"],
    "coursework report": ["coursework", "report", "assignment", "analysis notes"],
    "data cleaning notes": ["data cleaning", "cleaned", "spreadsheet", "sql", "data quality"],
    Hackathon: ["hackathon", "competition", "prototype", "demo"],
    "AI workflow prototype": ["ai", "prompt", "workflow", "prototype", "llm"],
    "product memo": ["product memo", "product decisions", "research", "assumptions"],
    "API project": ["api", "rest", "endpoint", "backend", "server"],
    documentation: ["documentation", "readme", "documented", "technical writing"],
    "deployment note": ["deployment", "deployed", "cloud", "hosting", "release note"]
  };
  return [label, ...(lookup[label] || [])].map(normalizeText).filter(Boolean);
}

function getEvidenceSearchText(entry) {
  return normalizeText([
    entry.type,
    entry.title,
    entry.organisation,
    entry.industry,
    entry.role,
    entry.description,
    entry.responsibilities,
    entry.decisions,
    entry.tools,
    entry.skills,
    entry.outcome,
    entry.proof
  ].join(" "));
}

function getMatchedEvidence(opportunity, records = state.livingPortfolioEvidence) {
  return getPortfolioRecords(records)
    .map((entry) => {
      const text = getEvidenceSearchText(entry);
      const preferredMatches = (opportunity.preferredEvidence || []).filter((evidenceLabel) =>
        getOpportunityEvidenceTerms(evidenceLabel).some((term) => text.includes(term))
      );
      const requiredSkillMatches = (opportunity.requiredSkills || []).filter((skill) => text.includes(normalizeText(skill)));
      const niceSkillMatches = (opportunity.niceSkills || []).filter((skill) => text.includes(normalizeText(skill)));
      const reasons = [...new Set([...preferredMatches, ...requiredSkillMatches, ...niceSkillMatches])];

      return reasons.length
        ? {
            entry,
            reasons
          }
        : null;
    })
    .filter(Boolean);
}

function getMissingProof(opportunity, records = state.livingPortfolioEvidence) {
  const portfolioRecords = getPortfolioRecords(records);
  const missing = [];

  if (!portfolioRecords.length) {
    missing.push("Add a saved work record");
  }

  const matchedEvidenceLabels = new Set(getMatchedEvidence(opportunity, portfolioRecords).flatMap((match) => match.reasons.map(normalizeText)));
  (opportunity.preferredEvidence || []).forEach((label) => {
    if (!matchedEvidenceLabels.has(normalizeText(label))) {
      missing.push(label);
    }
  });

  if (!getProofLinkCount(portfolioRecords)) {
    missing.push("Add at least one proof link or proof note");
  }

  return [...new Set(missing)].slice(0, 4);
}

function hasSkillSignal(skills, targetSkill) {
  const normalizedTarget = normalizeText(targetSkill);
  return skills.some((skill) => {
    const normalizedSkill = normalizeText(skill);
    return normalizedSkill === normalizedTarget || normalizedSkill.includes(normalizedTarget) || normalizedTarget.includes(normalizedSkill);
  });
}

function calculateOpportunityFit(studentSignal, opportunity) {
  const allSkills = [...new Set([...studentSignal.profileSkills, ...studentSignal.portfolioSkills])];
  const requiredMatches = opportunity.requiredSkills.filter((skill) => hasSkillSignal(allSkills, skill));
  const niceMatches = opportunity.niceSkills.filter((skill) => hasSkillSignal(allSkills, skill));
  const missingSkills = opportunity.requiredSkills.filter((skill) => !hasSkillSignal(allSkills, skill));
  const matchedEvidence = getMatchedEvidence(opportunity);
  const missingProof = getMissingProof(opportunity);
  const hasRelevantRecord = matchedEvidence.length > 0;
  const manyRequiredSkills = requiredMatches.length >= Math.max(2, opportunity.requiredSkills.length - 1);
  const someSignal = requiredMatches.length > 0 || niceMatches.length > 0 || hasRelevantRecord;
  const fitBand = manyRequiredSkills && hasRelevantRecord ? "Strong fit" : someSignal ? "Developing fit" : "Exploratory fit";
  const matchedEvidenceLabels = matchedEvidence
    .slice(0, 3)
    .map((match) => `${match.entry.title || "Untitled record"} (${match.reasons.slice(0, 2).join(", ")})`);

  return {
    fitBand,
    matchedSkills: [...new Set([...requiredMatches, ...niceMatches])],
    requiredMatches,
    niceMatches,
    missingSkills,
    matchedEvidence,
    matchedEvidenceLabels,
    missingProof,
    why: buildOpportunityFitReason(opportunity, requiredMatches, matchedEvidence, missingSkills),
    growth: opportunity.growthValue
  };
}

function buildOpportunityFitReason(opportunity, requiredMatches, matchedEvidence, missingSkills) {
  const parts = [];
  if (requiredMatches.length) {
    parts.push(`${requiredMatches.join(", ")} already connect to required skills`);
  }
  if (matchedEvidence.length) {
    parts.push(`${matchedEvidence.length} portfolio record${matchedEvidence.length === 1 ? "" : "s"} provide relevant evidence`);
  }
  if (missingSkills.length) {
    parts.push(`missing proof or skill signals remain for ${missingSkills.join(", ")}`);
  }
  return parts.length
    ? `${opportunity.company} is surfaced because ${parts.join("; ")}.`
    : `${opportunity.company} is adjacent to the current profile, but important skills and proof are still missing.`;
}

function renderOpportunityMarketplace() {
  const signalContainer = $("#marketplaceCareerSignal");
  const cardContainer = $("#opportunityCards");
  if (!signalContainer || !cardContainer) return;

  const signal = getStudentCareerSignal();
  signalContainer.innerHTML = `
    ${renderSignalItem("Target role", signal.targetRole)}
    ${renderSignalItem("Degree / major", signal.degree)}
    ${renderSignalItem("Top skills", signal.topSkills.length ? signal.topSkills.slice(0, 8).join(", ") : "Add skills in the Student Career OS")}
    ${renderSignalItem("Career directions", signal.careerDirections.join(", ") || "Save profile details to generate directions")}
    ${renderSignalItem("Saved work records", String(signal.recordCount))}
    ${renderSignalItem("Proof links / proof notes", String(signal.proofCount))}
    ${renderSignalItem("Profile preview", signal.cvReadinessNote)}
  `;

  cardContainer.innerHTML = internships
    .map((opportunity) => {
      const fit = calculateOpportunityFit(signal, opportunity);
      return `
        <article class="opportunity-card">
          <div class="card-head">
            <div>
              <span class="muted">${escapeHtml(opportunity.company)} - ${escapeHtml(opportunity.sector)}</span>
              <h3>${escapeHtml(opportunity.role)}</h3>
            </div>
            <span class="score-pill">${escapeHtml(fit.fitBand)}</span>
          </div>
          <p>${escapeHtml(opportunity.description)}</p>
          <div class="opportunity-meta">
            <span>${escapeHtml(opportunity.workMode)}</span>
            <span>${escapeHtml(opportunity.location)}</span>
          </div>
          <div class="path-section">
            <span>Matched skills</span>
            <div class="tag-row">${renderSafeTags(fit.matchedSkills, "Matched")}</div>
          </div>
          <div class="path-section">
            <span>Matched portfolio evidence</span>
            <div class="tag-row">${renderSafeTags(fit.matchedEvidenceLabels, "Evidence")}</div>
          </div>
          <div class="path-section">
            <span>Missing proof / missing skill</span>
            <div class="tag-row">${renderSafeTags([...fit.missingSkills, ...fit.missingProof].slice(0, 5), "Gap")}</div>
          </div>
          <p><strong>Why this matches:</strong> ${escapeHtml(fit.why)}</p>
          <p><strong>Growth value:</strong> ${escapeHtml(fit.growth)}</p>
          <button class="primary-action" data-opportunity-preview="${escapeHtml(opportunity.id)}" type="button">Preview employer view</button>
        </article>
      `;
    })
    .join("");

  cardContainer.querySelectorAll("[data-opportunity-preview]").forEach((button) => {
    button.addEventListener("click", () => selectOpportunityAndPreviewEmployerView(button.dataset.opportunityPreview));
  });
}

function renderSignalItem(label, value) {
  return `
    <div>
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value || "Not set")}</strong>
    </div>
  `;
}

function renderSafeTags(items, label) {
  if (!items.length) {
    return `<span class="tag is-muted">${escapeHtml(label)}: none yet</span>`;
  }
  return items.map((item) => `<span class="tag">${escapeHtml(label)}: ${escapeHtml(item)}</span>`).join("");
}

function selectOpportunityAndPreviewEmployerView(opportunityId) {
  state.selectedOpportunityId = opportunityId;
  renderEmployerProofView();
  setView("employer");
}

function renderEmployerProofView() {
  const container = $("#employerProofView");
  if (!container) return;

  const opportunity = internships.find((item) => item.id === state.selectedOpportunityId) || internships[0];
  state.selectedOpportunityId = opportunity.id;
  const signal = getStudentCareerSignal();
  const fit = calculateOpportunityFit(signal, opportunity);
  const records = getPortfolioRecords();

  container.innerHTML = `
    <section class="panel">
      <div class="panel-heading">
        <p class="eyebrow">Candidate Summary</p>
        <h2>${escapeHtml(signal.name)}</h2>
      </div>
      <div class="signal-list">
        ${renderSignalItem("Degree / major", signal.degree)}
        ${renderSignalItem("Target role", signal.targetRole)}
        ${renderSignalItem("Location / work mode", `${signal.location} / ${signal.workMode}`)}
        ${renderSignalItem("Career direction", signal.careerDirections[0] || "Direction not generated yet")}
        ${renderSignalItem(`Fit band for ${opportunity.role}`, fit.fitBand)}
      </div>
    </section>

    <section class="panel">
      <div class="panel-heading">
        <p class="eyebrow">Why this candidate was surfaced</p>
        <h2>${escapeHtml(opportunity.role)} at ${escapeHtml(opportunity.company)}</h2>
      </div>
      <div class="path-section">
        <span>Matched skills</span>
        <div class="tag-row">${renderSafeTags(fit.matchedSkills, "Matched")}</div>
      </div>
      <div class="path-section">
        <span>Relevant work records</span>
        <div class="tag-row">${renderSafeTags(fit.matchedEvidenceLabels, "Evidence")}</div>
      </div>
      <div class="path-section">
        <span>Missing proof / development areas</span>
        <div class="tag-row">${renderSafeTags([...fit.missingSkills, ...fit.missingProof].slice(0, 5), "Gap")}</div>
      </div>
      <p class="panel-note">${escapeHtml(opportunity.employerNeeds)}</p>
      <p class="panel-note">${escapeHtml(fit.growth)}</p>
    </section>

    <section class="panel full-span">
      <div class="panel-heading">
        <p class="eyebrow">Profile preview</p>
        <h2>Concise profile summary</h2>
      </div>
      ${renderProofCvPreview(signal, records)}
    </section>

    <section class="panel full-span">
      <div class="panel-heading">
        <p class="eyebrow">Experience Evidence</p>
        <h2>Student-submitted proof records</h2>
      </div>
      <div class="proof-evidence-list">${renderEmployerEvidenceList(records)}</div>
    </section>

    <section class="panel full-span">
      <div class="section-title">
        <div>
          <p class="eyebrow">Employer Review Checklist</p>
          <h2>Manual review before outreach</h2>
        </div>
      </div>
      <div class="review-checklist">
        <label><input type="checkbox"> Review proof links manually</label>
        <label><input type="checkbox"> Check project relevance</label>
        <label><input type="checkbox"> Check communication / explanation quality</label>
        <label><input type="checkbox"> Decide whether to invite for a conversation</label>
        <label class="wide-field">Optional note field<textarea id="employerReviewNote" placeholder="Employer review note for this mock preview"></textarea></label>
      </div>
      <div class="form-actions">
        <button class="primary-action" data-proof-action="ready" type="button">Mark ready for outreach</button>
        <button class="secondary-action" data-proof-action="request-proof" type="button">Request more proof</button>
        <button class="secondary-action" data-proof-back type="button">Back to marketplace</button>
      </div>
      <p class="save-message" id="employerProofMessage" role="status"></p>
    </section>
  `;

  container.querySelectorAll("[data-proof-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const message = button.dataset.proofAction === "ready"
        ? "Mock action recorded: proof review marked ready for outreach."
        : "Mock action recorded: request more proof before outreach.";
      showSaveMessage("employerProofMessage", message);
    });
  });
  const backButton = container.querySelector("[data-proof-back]");
  if (backButton) backButton.addEventListener("click", () => setView("marketplace"));
}

function renderProofCvPreview(signal, records) {
  if (state.generatedCvText) {
    return `<article class="cv-preview"><pre class="cv-text">${escapeHtml(state.generatedCvText)}</pre></article>`;
  }

  const topRecords = records.slice(0, 3).map((entry) => entry.title).filter(Boolean);
  const summary = records.length
    ? `${signal.degree} candidate targeting ${signal.targetRole}. Saved work records include ${topRecords.join(", ") || "documented work"} with student-submitted responsibilities, tools, outcomes, and optional proof notes.`
    : `${signal.degree} candidate targeting ${signal.targetRole}. Add work records to make this profile stronger.`;

  return `<article class="cv-preview"><p class="cv-text">${escapeHtml(summary)}</p></article>`;
}

function renderEmployerEvidenceList(records) {
  if (!records.length) {
    return `<div class="empty-state">No work records yet. Ask the student to add project, coursework, internship, research, certificate, or leadership evidence.</div>`;
  }

  return records
    .map((entry, index) => `
      <article class="evidence-card">
        <div class="card-head">
          <div>
            <div class="tag-row">
              <span class="tag entry-number-tag">Experience ${index + 1}</span>
              <span class="tag">${escapeHtml(entry.type)}</span>
            </div>
            <h3>${escapeHtml(entry.title || "Untitled work record")}</h3>
          </div>
        </div>
        <dl class="evidence-details">
          ${renderEvidenceDetail("What they did", entry.description)}
          ${renderOptionalEvidenceDetail("Skills demonstrated", entry.skills)}
          ${renderOptionalEvidenceDetail("Outcome", entry.outcome)}
          ${renderOptionalEvidenceDetail("Proof link / proof note", entry.proof)}
        </dl>
      </article>
    `)
    .join("");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderTags(items, label) {
  if (!items.length) {
    return `<span class="tag is-muted">${escapeHtml(label)}: none</span>`;
  }
  return items.map((item) => `<span class="tag">${escapeHtml(label)}: ${escapeHtml(item)}</span>`).join("");
}

function formatList(items, fallback) {
  return items.length ? items.join(", ") : fallback;
}

document.addEventListener("DOMContentLoaded", init);
