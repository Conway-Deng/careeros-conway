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

const careerStageOptions = [
  "Still studying",
  "Final-year student",
  "Recent graduate",
  "Early-career professional",
  "Experienced professional",
  "Career switcher",
  "Returning to work",
  "Freelancer / portfolio professional",
  "Other"
];

const profileDomainSpecialOptions = [
  { id: "not-sure-yet", label: "Not sure yet", description: "Keep career direction exploratory while CareerOS looks for broad evidence patterns." },
  { id: "explore-multiple-directions", label: "Explore multiple directions", description: "Use this when the candidate wants to compare several pathways." },
  { id: "other-type-your-own", label: "Other - type your own", description: "Add a custom direction in the other interests field." }
];

const profileLanguageProficiencyOptions = [
  "Basic",
  "Conversational",
  "Professional working proficiency",
  "Fluent",
  "Native / bilingual"
];

const profileLanguageOptions = [
  "English",
  "Malay",
  "Mandarin Chinese",
  "Tamil",
  "Cantonese",
  "Bahasa Indonesia",
  "Thai",
  "Vietnamese",
  "Japanese",
  "Korean",
  "Arabic",
  "Other"
];

const profileCoreSkills = [
  "Communication",
  "Written communication",
  "Presentation",
  "Problem solving",
  "Critical thinking",
  "Analytical thinking",
  "Teamwork",
  "Leadership",
  "Stakeholder management",
  "Project management",
  "Time management",
  "Adaptability",
  "Negotiation",
  "Customer orientation",
  "Research",
  "Attention to detail",
  "Creativity",
  "Decision making",
  "Cross-cultural collaboration"
];

const profileAchievementExamples = [
  "Hackathon participation",
  "Hackathon finalist",
  "Hackathon winner",
  "ICPC",
  "MCM / ICM",
  "International Mathematical Olympiad",
  "National mathematics competition",
  "Kaggle competition",
  "Datathon",
  "Case competition",
  "Business plan competition",
  "Innovation competition",
  "Moot court",
  "Debate competition",
  "Research poster competition",
  "Published paper",
  "Dean's List",
  "Scholarship",
  "Academic award",
  "Leadership award",
  "Sports achievement",
  "Volunteer recognition",
  "Other achievement"
];

const profileTargetRoleOptions = [
  "Not sure yet",
  "Explore multiple directions",
  "Software Engineering Intern",
  "Frontend Developer Intern",
  "Backend Developer Intern",
  "Data Analyst Intern",
  "AI Product Intern",
  "Business Analyst Intern",
  "Finance Analyst Intern",
  "Audit Associate",
  "Marketing Executive",
  "Product Operations Intern",
  "Cybersecurity Analyst Intern",
  "HR Analyst Intern",
  "Supply Chain Analyst",
  "Research Assistant",
  "General Graduate Profile",
  "Other - type your own"
];

const profileSignalCategoryLabels = {
  professionalSkills: "Skills",
  toolsAndPlatforms: "Tools",
  coreSkills: "Skills",
  languages: "Languages",
  credentials: "Certifications and licences",
  achievements: "Competitions and awards",
  portfolioEvidence: "Portfolio evidence"
};

const profileSignalTypeTabs = [
  { id: "professionalSkills", label: "Skills", types: ["professionalSkills", "coreSkills"] },
  { id: "toolsAndPlatforms", label: "Tools", types: ["toolsAndPlatforms"] },
  { id: "credentials", label: "Certifications & licences", types: ["credentials"] },
  { id: "achievements", label: "Competitions & awards", types: ["achievements"] }
];

const selectableProfileSignalTypes = ["professionalSkills", "toolsAndPlatforms", "coreSkills", "credentials", "achievements", "languages"];
const profileLanguagesBrowserId = "languages";

const broadCareerGroups = [
  {
    id: "computer-technology",
    label: "Computer & Technology",
    description: "Software, platforms, cloud, cybersecurity, and technical delivery.",
    internalDomains: ["technology-digital"]
  },
  {
    id: "data-mathematics-ai",
    label: "Data, Mathematics & AI",
    description: "Data analysis, mathematics, statistics, machine learning, and AI workflows.",
    internalDomains: ["data-ai-analytics"]
  },
  {
    id: "accounting-finance-business",
    label: "Accounting, Finance & Business",
    description: "Accounting, finance, banking, consulting, operations, and people-focused business work.",
    internalDomains: ["finance-accounting-banking", "business-consulting-operations", "human-resources-people"]
  },
  {
    id: "engineering-manufacturing",
    label: "Engineering & Manufacturing",
    description: "Engineering design, manufacturing systems, maintenance, and technical services.",
    internalDomains: ["engineering-manufacturing", "skilled-trades-technical-services"]
  },
  {
    id: "biology-healthcare-life-sciences",
    label: "Biology, Healthcare & Life Sciences",
    description: "Laboratory, clinical, biological, public-health, and life-science work.",
    internalDomains: ["healthcare-life-sciences"]
  },
  {
    id: "marketing-media-creative",
    label: "Marketing, Media & Creative",
    description: "Marketing, communications, media, design, content, and creative production.",
    internalDomains: ["sales-marketing-media", "creative-design-arts"]
  },
  {
    id: "law-government-social-sciences",
    label: "Law, Government & Social Sciences",
    description: "Law, policy, governance, compliance, public service, and social-impact work.",
    internalDomains: ["legal-compliance-risk", "government-public-ngo"]
  },
  {
    id: "education-research",
    label: "Education & Research",
    description: "Teaching, learning design, academic inquiry, and research practice.",
    internalDomains: ["education-research"]
  },
  {
    id: "construction-logistics-energy-environment",
    label: "Construction, Logistics, Energy & Environment",
    description: "Built environment, supply chains, transport, energy, sustainability, and agriculture.",
    internalDomains: ["construction-architecture-property", "supply-chain-logistics-transportation", "energy-environment-agriculture"]
  },
  {
    id: "hospitality-retail-services",
    label: "Hospitality, Retail & Services",
    description: "Hospitality, tourism, retail, food, events, and customer-service operations.",
    internalDomains: ["hospitality-tourism-retail-food"]
  },
  {
    id: "other-interdisciplinary",
    label: "Other / Interdisciplinary",
    description: "Cross-disciplinary, emerging, portfolio, or self-defined career directions.",
    internalDomains: ["interdisciplinary-other"]
  }
];

const careerAreaSpecialOptions = [
  { id: "not-sure-yet", label: "Not sure yet" },
  { id: "explore-multiple-areas", label: "Explore multiple areas" },
  { id: "other-custom", label: "Other - type your own" }
];

const commonProfileRecommendations = {
  coreSkills: ["Problem solving", "Analytical thinking", "Communication", "Teamwork", "Adaptability"]
};

const domainProfileRecommendationRules = {
  "technology-digital": {
    professionalSkills: ["JavaScript", "Python", "Java", "REST APIs", "SQL", "Software testing"],
    toolsAndPlatforms: ["Git", "GitHub", "Visual Studio Code", "Postman"],
    coreSkills: ["Problem solving", "Communication"],
    credentials: ["AWS Certified Cloud Practitioner"],
    achievements: ["ICPC", "Google Solution Challenge"],
    languages: ["English"]
  },
  "data-ai-analytics": {
    professionalSkills: ["SQL", "Python", "Statistics", "Data visualization", "Data cleaning", "Dashboard design"],
    toolsAndPlatforms: ["Microsoft Excel", "Power BI", "Tableau", "Google Sheets"],
    coreSkills: ["Analytical thinking", "Communication"],
    credentials: ["Google Data Analytics Certificate"],
    achievements: ["Kaggle Competition", "MCM / ICM"],
    languages: ["English"]
  },
  "finance-accounting-banking": {
    professionalSkills: ["Financial accounting", "Audit", "Taxation", "IFRS", "Financial reporting", "Risk analysis"],
    toolsAndPlatforms: ["Microsoft Excel", "Power BI", "SAP"],
    coreSkills: ["Attention to detail", "Analytical thinking", "Communication"],
    credentials: ["ACCA", "CPA"],
    achievements: ["CFA Institute Research Challenge", "ICAEW 100"],
    languages: ["English"]
  },
  "sales-marketing-media": {
    professionalSkills: ["Digital marketing", "Content marketing", "SEO", "Campaign management", "Market research", "CRM"],
    toolsAndPlatforms: ["Google Analytics", "HubSpot", "Canva", "Meta Business Suite"],
    coreSkills: ["Communication", "Creativity"],
    credentials: ["Google Analytics Certification"],
    achievements: ["Campaign portfolio"],
    languages: ["English"]
  },
  "healthcare-life-sciences": {
    professionalSkills: ["Patient care", "Clinical assessment", "Medical documentation", "Healthcare compliance"],
    toolsAndPlatforms: ["Microsoft Excel", "Electronic medical records", "SPSS"],
    coreSkills: ["Communication", "Attention to detail"],
    credentials: ["Relevant professional registration", "First aid / CPR"],
    achievements: ["Research poster competition"],
    languages: ["English"]
  }
};

const profileIndustryDomainRules = [
  { domainId: "technology-digital", match: /technology|software|digital|computer|information technology|\bit\b|cloud|cyber|developer|platform|web|app/i },
  { domainId: "data-ai-analytics", match: /data|analytics|artificial intelligence|\bai\b|machine learning|business intelligence|statistics|insight/i },
  { domainId: "finance-accounting-banking", match: /finance|accounting|banking|audit|tax|risk|fintech|investment|insurance/i },
  { domainId: "sales-marketing-media", match: /marketing|sales|media|content|brand|campaign|communications|advertising|creative/i },
  { domainId: "healthcare-life-sciences", match: /health|clinical|medical|life science|pharmacy|biotech|public health|laboratory/i },
  { domainId: "business-consulting-operations", match: /business|consulting|operations|strategy|project|product/i },
  { domainId: "human-resources-people", match: /human resources|\bhr\b|people|recruitment|talent|employee/i },
  { domainId: "engineering-manufacturing", match: /engineering|manufacturing|mechanical|electrical|civil|chemical|quality|automation/i },
  { domainId: "legal-compliance-risk", match: /legal|law|policy|compliance|regulatory|governance|risk/i },
  { domainId: "education-research", match: /education|teaching|academic|research|instruction|curriculum|training/i },
  { domainId: "creative-design-arts", match: /design|creative|ux|ui|visual|product design|graphic/i },
  { domainId: "hospitality-tourism-retail-food", match: /hospitality|tourism|hotel|events|travel|guest|revenue management|customer service|retail|store|food/i },
  { domainId: "energy-environment-agriculture", match: /environment|sustainability|climate|energy|esg|green|agriculture/i },
  { domainId: "government-public-ngo", match: /public sector|government|social impact|ngo|non-profit|community|policy/i },
  { domainId: "interdisciplinary-other", match: /startup|entrepreneur|venture|founder|innovation|business plan|sports|fitness|wellness|coaching|nutrition|physio/i },
  { domainId: "supply-chain-logistics-transportation", match: /logistics|transport|supply chain|procurement|warehouse|shipping/i },
  { domainId: "construction-architecture-property", match: /real estate|construction|built environment|property|quantity surveying|architecture/i },
  { domainId: "skilled-trades-technical-services", match: /skilled trade|technical service|technician|maintenance|field service/i }
];

const careerStageProfileRecommendationRules = {
  "still studying": {
    toolsAndPlatforms: ["Microsoft Excel"],
    coreSkills: ["Time management", "Research", "Communication"],
    achievements: ["Academic award"]
  },
  "final-year student": {
    toolsAndPlatforms: ["Microsoft Excel"],
    coreSkills: ["Presentation", "Project management", "Attention to detail"],
    achievements: ["Dean's List"]
  },
  "recent graduate": {
    toolsAndPlatforms: ["Microsoft Excel"],
    coreSkills: ["Communication", "Problem solving", "Adaptability"],
    credentials: ["Google Project Management Certificate"]
  },
  "early-career professional": {
    toolsAndPlatforms: ["Microsoft Excel"],
    coreSkills: ["Stakeholder management", "Project management", "Decision making"],
    credentials: ["Scrum Master"]
  },
  "experienced professional": {
    coreSkills: ["Leadership", "Stakeholder management", "Negotiation"],
    credentials: ["PMP"]
  },
  "career switcher": {
    coreSkills: ["Adaptability", "Research", "Cross-cultural collaboration"],
    credentials: ["Google Project Management Certificate"]
  },
  "returning to work": {
    toolsAndPlatforms: ["Microsoft Excel"],
    coreSkills: ["Time management", "Communication", "Adaptability"]
  },
  "freelancer / portfolio professional": {
    toolsAndPlatforms: ["Notion", "Trello"],
    coreSkills: ["Customer orientation", "Negotiation", "Project management"]
  },
  other: {
    coreSkills: ["Communication", "Problem solving", "Adaptability"]
  }
};

const roleProfileRecommendationRules = [
  {
    id: "software-engineering",
    match: /software|frontend|backend|developer|engineering|platform api|programmer/i,
    signals: domainProfileRecommendationRules["technology-digital"]
  },
  {
    id: "data-analyst",
    match: /data analyst|analytics|business intelligence|bi analyst/i,
    signals: domainProfileRecommendationRules["data-ai-analytics"]
  },
  {
    id: "accounting-audit",
    match: /accounting|audit|auditor|tax|finance analyst/i,
    signals: domainProfileRecommendationRules["finance-accounting-banking"]
  },
  {
    id: "marketing",
    match: /marketing|growth|content|campaign|brand|media/i,
    signals: domainProfileRecommendationRules["sales-marketing-media"]
  },
  {
    id: "healthcare",
    match: /health|clinical|medical|patient|pharmacy|life science/i,
    signals: domainProfileRecommendationRules["healthcare-life-sciences"]
  }
];

const profileTaxonomy = [
  {
    id: "technology-digital",
    label: "Technology & Digital",
    description: "Software, platforms, cybersecurity, cloud, and digital product delivery.",
    professionalSkills: ["C", "C++", "Java", "Python", "JavaScript", "TypeScript", "SQL", "HTML / CSS", "React", "Node.js", "REST APIs", "Database design", "Software testing", "System design", "Linux", "Cybersecurity", "Cloud computing", "API documentation", "Responsive UI"],
    toolsAndPlatforms: ["Git", "GitHub", "Docker", "Postman", "Jira", "Visual Studio Code", "AWS", "Microsoft Azure", "Google Cloud", "Firebase"],
    credentials: ["AWS Certified Cloud Practitioner", "Microsoft Azure Fundamentals AZ-900", "Cisco CCNA", "CompTIA A+", "CompTIA Security+", "Google Cybersecurity Certificate", "Oracle Java Certification"],
    achievements: ["ICPC", "Google Solution Challenge", "Microsoft Imagine Cup", "Huawei ICT Competition", "Kaggle Competition", "National or university coding competition - add exact event name"]
  },
  {
    id: "data-ai-analytics",
    label: "Data, AI & Analytics",
    description: "Analytics, BI, machine learning, AI workflows, and evidence-backed insight work.",
    professionalSkills: ["Statistics", "Probability", "Data visualization", "Machine learning", "Regression analysis", "Data cleaning", "Python", "R", "SQL", "Mathematical modelling", "Model evaluation", "Dashboard design", "Experiment design", "Data storytelling", "ETL", "A/B testing"],
    toolsAndPlatforms: ["Microsoft Excel", "Power BI", "Tableau", "RStudio", "Jupyter Notebook", "SPSS", "MATLAB", "BigQuery", "Snowflake", "Looker Studio", "GitHub", "Kaggle"],
    credentials: ["Google Data Analytics Certificate", "Microsoft Power BI Data Analyst PL-300", "IBM Data Science Professional Certificate", "Google Advanced Data Analytics Certificate", "AWS Certified Cloud Practitioner"],
    achievements: ["MCM / ICM", "International Mathematical Olympiad", "Kaggle Competition", "Datathon", "Data Science Challenge", "Research poster award"]
  },
  {
    id: "finance-accounting-banking",
    label: "Finance, Accounting & Banking",
    description: "Accounting, audit, banking, fintech, risk, financial planning, and valuation.",
    professionalSkills: ["Financial accounting", "Management accounting", "Audit", "Taxation", "Financial modelling", "Financial reporting", "FP&A", "Valuation", "Risk analysis", "Corporate finance", "IFRS", "Budgeting", "Treasury", "Banking operations", "Credit analysis", "FinTech analysis"],
    toolsAndPlatforms: ["Microsoft Excel", "Power BI", "Tableau", "SAP", "Bloomberg Terminal", "SQL", "QuickBooks", "Xero", "Oracle NetSuite", "Google Sheets"],
    credentials: ["ACCA", "CPA", "CFA", "CIMA", "ICAEW", "FRM", "CFP", "Malaysian tax credential", "Bloomberg Market Concepts"],
    achievements: ["CFA Institute Research Challenge", "ICAEW 100", "Investment research competition", "Finance case competition - add exact event name", "Dean's List", "Accounting scholarship"]
  },
  {
    id: "business-consulting-operations",
    label: "Business, Consulting & Operations",
    description: "Business analysis, strategy, operations, project work, and process improvement.",
    professionalSkills: ["Business analysis", "Process mapping", "Requirements gathering", "Market research", "Strategy analysis", "Operations planning", "Project coordination", "Change management", "Customer research", "Business model analysis", "Presentation storytelling", "KPI design", "Service blueprinting"],
    toolsAndPlatforms: ["Microsoft Excel", "PowerPoint", "Power BI", "Tableau", "Notion", "Miro", "Jira", "Asana", "Trello", "Google Workspace"],
    credentials: ["Google Project Management Certificate", "PMP", "PRINCE2", "Scrum Master", "Six Sigma Yellow Belt", "Six Sigma Green Belt"],
    achievements: ["Case competition", "Business plan competition", "Innovation competition", "Leadership award", "Volunteer recognition", "Consulting project showcase"]
  },
  {
    id: "engineering-manufacturing",
    label: "Engineering & Manufacturing",
    description: "Mechanical, electrical, civil, chemical, process, quality, and manufacturing systems.",
    professionalSkills: ["CAD", "Mechanical design", "Circuit design", "PLC programming", "Process engineering", "Quality engineering", "Lean manufacturing", "Six Sigma", "Maintenance engineering", "Technical drawing", "Root cause analysis", "Materials testing", "Automation", "Safety analysis"],
    toolsAndPlatforms: ["AutoCAD", "SolidWorks", "MATLAB", "Simulink", "ANSYS", "Arduino", "Siemens TIA Portal", "LabVIEW", "SAP", "Microsoft Excel", "Minitab"],
    credentials: ["Autodesk Certified User", "Certified SolidWorks Associate", "Six Sigma Yellow Belt", "Six Sigma Green Belt", "NEBOSH", "Relevant professional engineering registration"],
    achievements: ["Formula Student", "Shell Eco-marathon", "RoboCup", "Engineering Design Competition", "Robotics Competition - add exact event name", "Innovation award - add exact award name"]
  },
  {
    id: "healthcare-life-sciences",
    label: "Healthcare & Life Sciences",
    description: "Clinical, laboratory, public health, pharmacy, biotechnology, and health operations.",
    professionalSkills: ["Laboratory procedures", "PCR", "Microscopy", "Cell culture", "Biostatistics", "Clinical research", "Patient care", "Clinical assessment", "Medical documentation", "Scientific writing", "Public health", "Healthcare compliance", "Pharmacy operations", "Bioinformatics basics", "Quality assurance", "Health education"],
    toolsAndPlatforms: ["SPSS", "RStudio", "Microsoft Excel", "Laboratory information systems", "Electronic medical records", "PubMed", "Mendeley", "GraphPad Prism", "Power BI"],
    credentials: ["Good Clinical Practice", "First Aid / CPR", "Basic Life Support", "Relevant professional registration", "Laboratory safety certification", "Healthcare compliance training"],
    achievements: ["iGEM", "International Biology Olympiad", "Research Poster Competition", "Science Innovation Competition", "Published research paper", "Laboratory research award"]
  },
  {
    id: "sales-marketing-media",
    label: "Sales, Marketing & Media",
    description: "Growth, campaigns, brand, content, customer insight, sales, and communications.",
    professionalSkills: ["Content marketing", "Digital marketing", "SEO", "SEM", "Campaign management", "Brand strategy", "Market research", "Social media management", "CRM", "Performance marketing", "Copywriting", "Media planning", "Customer segmentation", "Sales prospecting"],
    toolsAndPlatforms: ["Google Analytics", "Google Ads", "Meta Business Suite", "HubSpot", "Salesforce", "Canva", "Adobe Creative Cloud", "Mailchimp", "Hootsuite", "TikTok Ads", "Power BI"],
    credentials: ["Google Analytics Certification", "Google Ads Certification", "HubSpot Content Marketing", "Meta Digital Marketing Associate", "Salesforce Associate"],
    achievements: ["Campaign portfolio", "Business plan competition", "Innovation competition", "Debate competition", "Leadership award", "Published media work"]
  },
  {
    id: "human-resources-people",
    label: "Human Resources & People",
    description: "Recruitment, learning, employee experience, people analytics, and HR operations.",
    professionalSkills: ["Recruitment", "Interview coordination", "People analytics", "Employee engagement", "Learning and development", "HR operations", "Onboarding", "Performance management", "Compensation basics", "Conflict resolution", "Policy communication", "Talent mapping"],
    toolsAndPlatforms: ["Microsoft Excel", "Power BI", "LinkedIn Recruiter", "Workday", "SAP SuccessFactors", "BambooHR", "Notion", "Google Workspace", "Survey tools"],
    credentials: ["SHRM foundation course", "CIPD foundation course", "HR analytics certificate", "Google Project Management Certificate", "Mental health first aid"],
    achievements: ["Leadership award", "Volunteer recognition", "Campus ambassador", "Debate competition", "Research poster competition", "Student society leadership"]
  },
  {
    id: "legal-compliance-risk",
    label: "Legal, Compliance & Risk",
    description: "Legal research, compliance, contracts, governance, privacy, risk, and policy.",
    professionalSkills: ["Legal research", "Contract drafting", "Regulatory compliance", "Corporate governance", "Data privacy", "Risk assessment", "Policy analysis", "Due diligence", "Legal writing", "AML basics", "Compliance monitoring", "Negotiation", "Case analysis"],
    toolsAndPlatforms: ["Microsoft Word", "Microsoft Excel", "LexisNexis", "Westlaw", "Google Scholar", "Notion", "Diligence platforms", "Policy management tools"],
    credentials: ["CLP Malaysia or equivalent", "Bar qualification / bar course", "Compliance certification", "Risk management certification", "Anti-money laundering certificate", "Data privacy certification"],
    achievements: ["Moot court", "Debate competition", "Legal writing competition", "Case competition", "Published paper", "Scholarship"]
  },
  {
    id: "education-research",
    label: "Education & Research",
    description: "Teaching, research, curriculum, instruction, academic support, and learning design.",
    professionalSkills: ["Teaching", "Curriculum design", "Academic research", "Quantitative research", "Qualitative research", "SPSS", "R", "Literature review", "Instructional design", "Assessment design", "Tutoring", "Data collection", "Academic writing"],
    toolsAndPlatforms: ["SPSS", "RStudio", "Google Scholar", "Mendeley", "Zotero", "Canvas", "Moodle", "Google Classroom", "Microsoft Teams", "Survey tools"],
    credentials: ["Teaching credential", "Research ethics training", "Google Project Management Certificate", "TESOL / TEFL", "Academic writing certificate"],
    achievements: ["Published paper", "Research poster competition", "Academic award", "Dean's List", "Scholarship", "Teaching assistant experience"]
  },
  {
    id: "construction-architecture-property",
    label: "Construction, Architecture & Property",
    description: "Built environment, design, surveying, property, planning, and project delivery.",
    professionalSkills: ["Architectural drafting", "Building information modelling", "Quantity surveying", "Construction planning", "Project scheduling", "Site coordination", "Sustainable design", "Cost estimation", "Property valuation", "Urban planning", "Contract administration", "Safety compliance"],
    toolsAndPlatforms: ["AutoCAD", "Revit", "SketchUp", "BIM 360", "Microsoft Project", "Primavera P6", "Microsoft Excel", "Adobe Creative Cloud", "GIS tools"],
    credentials: ["Professional architecture registration pathway", "Quantity surveying registration pathway", "Safety certification", "Green building certification", "Technical trade licence"],
    achievements: ["Design competition", "Innovation competition", "Research poster competition", "Academic award", "Portfolio showcase", "Volunteer build project"]
  },
  {
    id: "supply-chain-logistics-transportation",
    label: "Supply Chain, Logistics & Transportation",
    description: "Procurement, logistics, warehousing, demand planning, transport, and operations.",
    professionalSkills: ["Procurement", "Inventory management", "Logistics planning", "Demand forecasting", "Warehouse operations", "Vendor management", "Supply planning", "Route optimisation", "Operations analytics", "Import / export documentation", "Process improvement", "S&OP basics"],
    toolsAndPlatforms: ["SAP", "Microsoft Excel", "Power BI", "Tableau", "Warehouse management systems", "ERP systems", "SQL", "Google Sheets"],
    credentials: ["Supply chain certificate", "Procurement certificate", "Lean Six Sigma", "Forklift or technical licence where relevant", "Safety certification"],
    achievements: ["Case competition", "Operations improvement project", "Business plan competition", "Innovation competition", "Leadership award", "Academic award"]
  },
  {
    id: "hospitality-tourism-retail-food",
    label: "Hospitality, Tourism, Retail & Food",
    description: "Service operations, customer experience, retail, travel, events, and food service.",
    professionalSkills: ["Customer service", "Front office operations", "Event planning", "Revenue management", "Retail operations", "Food safety", "Guest experience", "Service recovery", "Visual merchandising", "Inventory control", "Tour planning", "Reservation operations"],
    toolsAndPlatforms: ["POS systems", "CRM", "Booking platforms", "Microsoft Excel", "Canva", "Google Workspace", "Inventory systems", "Social media tools"],
    credentials: ["Food safety certification", "First aid / CPR", "Hospitality operations certificate", "Event management certificate", "Customer service certification"],
    achievements: ["Volunteer recognition", "Leadership award", "Service excellence award", "Event portfolio", "Sports achievement", "Campus ambassador"]
  },
  {
    id: "government-public-ngo",
    label: "Government, Public Sector & NGO",
    description: "Policy, public service, impact work, community programmes, and public operations.",
    professionalSkills: ["Policy analysis", "Programme coordination", "Grant writing", "Stakeholder engagement", "Community research", "Monitoring and evaluation", "Public communication", "Data collection", "Impact reporting", "Event coordination", "Advocacy", "Public administration"],
    toolsAndPlatforms: ["Microsoft Excel", "Power BI", "Google Workspace", "Survey tools", "GIS tools", "Notion", "Canva", "CRM"],
    credentials: ["Project management certificate", "Monitoring and evaluation certificate", "Data privacy training", "First aid / CPR", "Public policy certificate"],
    achievements: ["Volunteer recognition", "Leadership award", "Debate competition", "Research poster competition", "Scholarship", "Community impact project"]
  },
  {
    id: "energy-environment-agriculture",
    label: "Energy, Environment & Agriculture",
    description: "Energy systems, climate, sustainability, agriculture, ESG, and environmental operations.",
    professionalSkills: ["Sustainability analysis", "ESG reporting", "Environmental impact assessment", "Renewable energy basics", "Energy auditing", "Agricultural operations", "Climate risk analysis", "GIS analysis", "Waste management", "Water management", "Field data collection", "Life cycle assessment"],
    toolsAndPlatforms: ["Microsoft Excel", "Power BI", "GIS tools", "AutoCAD", "MATLAB", "RStudio", "Remote sensing tools", "Sustainability reporting tools"],
    credentials: ["ESG certificate", "Safety certification", "Environmental management certificate", "Energy management certificate", "Technical trade licence"],
    achievements: ["Innovation competition", "Research poster competition", "Published paper", "Volunteer recognition", "Sustainability campaign", "Academic award"]
  },
  {
    id: "creative-design-arts",
    label: "Creative, Design & Arts",
    description: "Visual design, UX, content, creative production, arts, and portfolio-led work.",
    professionalSkills: ["UX research", "Wireframing", "Visual design", "User testing", "Brand design", "Illustration", "Motion design", "Video editing", "Copywriting", "Creative direction", "Design systems", "Storyboarding", "Photography"],
    toolsAndPlatforms: ["Figma", "Adobe Creative Cloud", "Canva", "Blender", "Final Cut Pro", "DaVinci Resolve", "Webflow", "Notion", "Miro"],
    credentials: ["Google UX Design Certificate", "Figma certification / verified course", "Adobe certification", "Design portfolio case study", "Creative coding certificate"],
    achievements: ["Design award", "Portfolio showcase", "Published media work", "Hackathon finalist", "Innovation competition", "Arts exhibition"]
  },
  {
    id: "skilled-trades-technical-services",
    label: "Skilled Trades & Technical Services",
    description: "Hands-on technical, maintenance, installation, safety, and service delivery work.",
    professionalSkills: ["Equipment maintenance", "Electrical troubleshooting", "Mechanical troubleshooting", "Installation", "Technical documentation", "Safety compliance", "Quality inspection", "Customer service", "Field service", "Calibration", "Repair diagnostics", "Preventive maintenance"],
    toolsAndPlatforms: ["Diagnostic tools", "CMMS", "Microsoft Excel", "AutoCAD", "PLC software", "Inventory systems", "Safety reporting tools"],
    credentials: ["Technical trade licence", "Safety certification", "First aid / CPR", "Equipment-specific certification", "Electrical competency certificate"],
    achievements: ["Skills competition", "Service excellence award", "Safety award", "Apprenticeship portfolio", "Volunteer recognition", "Technical project showcase"]
  },
  {
    id: "interdisciplinary-other",
    label: "Interdisciplinary / Other",
    description: "Exploratory paths, mixed majors, portfolio careers, or new roles that cross categories.",
    professionalSkills: ["Problem framing", "Interdisciplinary research", "Product thinking", "Systems thinking", "Rapid prototyping", "Community research", "Business model analysis", "Technical writing", "Experiment design", "Facilitation", "Data interpretation", "Portfolio storytelling"],
    toolsAndPlatforms: ["Microsoft Excel", "Notion", "Figma", "PowerPoint", "Canva", "Miro", "Google Workspace", "GitHub", "No-code tools"],
    credentials: ["Google Project Management Certificate", "Google Data Analytics Certificate", "Scrum Master", "Relevant professional registration", "Other credential or licence"],
    achievements: ["Hackathon participation", "Case competition", "Innovation competition", "Leadership award", "Volunteer recognition", "Other achievement"]
  }
];

let allTaxonomySignalCache = null;
let credentialSignalLabelCache = null;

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

const marketDataFiles = [
  {
    url: "data/market-jobs.json",
    source: "data/market-jobs.json",
    status: "Fixed Malaysia vacancy snapshot",
    statusClass: "is-current"
  }
];

const opportunityFitWeights = {
  professionalSkills: 26,
  toolsAndPlatforms: 14,
  portfolioEvidence: 16,
  requiredCredentials: 8,
  preferredCredentials: 5,
  coreSkills: 8,
  achievements: 4,
  languageRequirements: 3,
  careerAlignment: 8,
  workMode: 4,
  seniorityExperience: 3,
  location: 1
};

const marketJobsPerPage = 24;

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

const universityCourses = [
  {
    code: "COMP101",
    name: "Web Development Fundamentals",
    currentSkills: ["HTML", "CSS", "Basic JavaScript"],
    industrySignals: ["React", "API integration", "Testing", "Deployment"],
    gapLevel: "Medium",
    suggestedUpdate: "Add a small React project with API integration and deployment notes."
  },
  {
    code: "COMP202",
    name: "Database Systems",
    currentSkills: ["SQL", "ERD", "Normalization"],
    industrySignals: ["SQL", "Data cleaning", "Dashboard reporting", "Cloud database basics"],
    gapLevel: "Low",
    suggestedUpdate: "Add one analytics mini-project using messy data and a dashboard output."
  },
  {
    code: "COMP305",
    name: "Artificial Intelligence",
    currentSkills: ["Search", "Logic", "Machine learning basics"],
    industrySignals: ["AI workflow design", "Evaluation", "Prompting", "Responsible AI"],
    gapLevel: "High",
    suggestedUpdate: "Add an applied AI workflow assignment with evaluation and limitation notes."
  },
  {
    code: "BUS210",
    name: "Business Analytics",
    currentSkills: ["Excel", "Basic charts", "Business reports"],
    industrySignals: ["SQL", "Power BI", "Stakeholder communication", "Insight storytelling"],
    gapLevel: "Medium",
    suggestedUpdate: "Add SQL-to-dashboard coursework with a short executive insight memo."
  }
];

const universityInternshipPartners = [
  {
    partner: "Maybank Digital Lab",
    track: "Data Analyst Intern",
    seats: "6 sample places",
    courseSignals: ["Database Systems", "Business Analytics", "Statistics"],
    interestSignals: ["Data analytics", "Finance / Banking", "Dashboard reporting"],
    suggestedStudents: [
      {
        name: "Alya Tan",
        year: "Year 2",
        courses: ["Database Systems", "Business Analytics"],
        interests: ["Data analytics", "Fintech"]
      },
      {
        name: "Daniel Lim",
        year: "Year 3",
        courses: ["Database Systems", "Statistics"],
        interests: ["Banking", "Dashboard reporting"]
      }
    ],
    placementReadiness: "Developing",
    suggestedAction: "Recommend students who completed database or analytics courses, then run a short SQL dashboard sprint before matching."
  },
  {
    partner: "NexaCloud",
    track: "Frontend Product Intern",
    seats: "4 sample places",
    courseSignals: ["Web Development", "Software Engineering Project", "Human-Computer Interaction"],
    interestSignals: ["Frontend", "Product thinking", "Cloud tools"],
    suggestedStudents: [
      {
        name: "Mei Wong",
        year: "Year 2",
        courses: ["Web Development", "Software Engineering Project"],
        interests: ["Frontend", "Product design"]
      },
      {
        name: "Ryan Ong",
        year: "Year 3",
        courses: ["Web Development", "Human-Computer Interaction"],
        interests: ["Cloud tools", "User experience"]
      }
    ],
    placementReadiness: "Strong",
    suggestedAction: "Shortlist students with web development coursework, frontend interest, and project demo links."
  },
  {
    partner: "CareerBridge Labs",
    track: "AI Product Intern",
    seats: "3 sample places",
    courseSignals: ["Artificial Intelligence", "Human-Computer Interaction", "Software Engineering Project"],
    interestSignals: ["AI product", "Research", "Product thinking"],
    suggestedStudents: [
      {
        name: "Sara Nair",
        year: "Year 3",
        courses: ["Artificial Intelligence", "Human-Computer Interaction"],
        interests: ["AI product", "Research"]
      },
      {
        name: "Jason Teo",
        year: "Year 2",
        courses: ["Artificial Intelligence", "Software Engineering Project"],
        interests: ["AI workflow", "Product thinking"]
      }
    ],
    placementReadiness: "Exploratory",
    suggestedAction: "Use this as an early pilot group and ask students to add an AI workflow project or product memo before placement."
  }
];

const malaysiaProgrammeTemplates = {
  "Computer Science / IT": [
    { code: "IT101", title: "Programming Fundamentals", years: [1], directions: ["Software Engineering"], interests: ["Software engineering"], skills: ["Python", "Java", "Problem solving"], evidence: "Build a small command-line or web app and explain setup, inputs, and output.", gapLevel: "Low", programmes: ["Computer Science", "Software Engineering", "Information Technology"] },
    { code: "IT122", title: "Web and Mobile Application Development", years: [1, 2], directions: ["Software Engineering", "Product Management"], interests: ["Software engineering", "Product design"], skills: ["HTML", "CSS", "JavaScript", "Responsive UI"], evidence: "Publish a responsive student-facing feature with screenshots and accessibility notes.", gapLevel: "Low", programmes: ["Computer Science", "Software Engineering", "Mobile Computing"] },
    { code: "IT210", title: "Database Systems and SQL", years: [2], directions: ["Software Engineering", "Data Analytics"], interests: ["Data analytics", "Software engineering"], skills: ["SQL", "Data modeling", "Data cleaning"], evidence: "Turn a messy dataset into a schema, queries, and a short insight note.", gapLevel: "Low", programmes: ["Computer Science", "Information Systems", "Business Information Systems"] },
    { code: "IT232", title: "Software Engineering Project", years: [2, 3], directions: ["Software Engineering", "Product Management"], interests: ["Software engineering", "Product design"], skills: ["Git", "Testing", "Documentation", "Team delivery"], evidence: "Show issue tracking, feature delivery, tests, and your personal contribution.", gapLevel: "Low", programmes: ["Software Engineering", "Computer Science"] },
    { code: "IT330", title: "Cloud, API and DevOps Practice", years: [3, 4], directions: ["Software Engineering", "Cybersecurity"], interests: ["Software engineering", "Cybersecurity"], skills: ["REST API", "Cloud basics", "CI/CD", "Monitoring"], evidence: "Deploy a small API and record validation, logs, and failure handling.", gapLevel: "Medium", programmes: ["Computer Science", "Cloud Computing", "Information Technology"] },
    { code: "IT401", title: "Final Year Computing Capstone", years: [4], directions: ["Software Engineering", "AI Product", "Product Management"], interests: ["Software engineering", "AI product", "Startup"], skills: ["Product scoping", "Implementation", "Evaluation"], evidence: "Convert the final-year project into a portfolio case study with user problem, build, result, and reflection.", gapLevel: "Medium", programmes: ["Computer Science", "Software Engineering", "Information Systems"] }
  ],
  "Data / AI": [
    { code: "DA110", title: "Statistics and Data Thinking", years: [1], directions: ["Data Analytics", "Finance / Banking"], interests: ["Data analytics", "Finance / Banking"], skills: ["Statistics", "Data interpretation", "Excel"], evidence: "Explain one dataset with charts, assumptions, and caveats.", gapLevel: "Low", programmes: ["Data Science", "Business Analytics", "Statistics"] },
    { code: "DA205", title: "Data Visualisation and Storytelling", years: [2], directions: ["Data Analytics", "Consulting"], interests: ["Data analytics", "Consulting"], skills: ["Dashboard design", "Power BI", "Storytelling"], evidence: "Build a dashboard and write three stakeholder-ready insights.", gapLevel: "Low", programmes: ["Data Science", "Business Analytics", "Information Systems"] },
    { code: "DA260", title: "Machine Learning Foundations", years: [2, 3], directions: ["AI Product", "Data Analytics"], interests: ["AI product", "Research", "Data analytics"], skills: ["Machine learning", "Model evaluation", "Python"], evidence: "Compare models and create a model card with limitations.", gapLevel: "Medium", programmes: ["Artificial Intelligence", "Data Science", "Computer Science"] },
    { code: "DA320", title: "AI Workflow and Responsible AI", years: [3, 4], directions: ["AI Product", "Product Management"], interests: ["AI product", "Product design"], skills: ["AI workflow design", "Evaluation", "Responsible AI"], evidence: "Prototype an AI workflow and document user value, risks, and evaluation metrics.", gapLevel: "High", programmes: ["Artificial Intelligence", "AI Product", "Data Science"] },
    { code: "DA340", title: "Data Engineering and Analytics Pipelines", years: [3, 4], directions: ["Data Analytics", "Software Engineering"], interests: ["Data analytics", "Software engineering"], skills: ["ETL", "APIs", "Data quality"], evidence: "Create a small data pipeline with validation and monitoring notes.", gapLevel: "Medium", programmes: ["Data Science", "Computer Science", "Information Systems"] }
  ],
  "Cybersecurity": [
    { code: "CY120", title: "Computer Networks and Operating Systems", years: [1, 2], directions: ["Cybersecurity", "Software Engineering"], interests: ["Cybersecurity", "Software engineering"], skills: ["Networking", "Linux", "Systems thinking"], evidence: "Write a network lab report with commands, observations, and risk notes.", gapLevel: "Low", programmes: ["Cybersecurity", "Computer Science", "Networking"] },
    { code: "CY230", title: "Secure Coding and Application Security", years: [2, 3], directions: ["Cybersecurity", "Software Engineering"], interests: ["Cybersecurity"], skills: ["OWASP", "Input validation", "Threat modeling"], evidence: "Review one app feature and record vulnerabilities, fixes, and tests.", gapLevel: "Medium", programmes: ["Cybersecurity", "Software Engineering"] },
    { code: "CY310", title: "Cloud Security and Governance", years: [3, 4], directions: ["Cybersecurity"], interests: ["Cybersecurity"], skills: ["Cloud controls", "IAM", "Risk documentation"], evidence: "Create a cloud security checklist for a student-built app.", gapLevel: "Medium", programmes: ["Cybersecurity", "Cloud Computing"] },
    { code: "CY360", title: "Digital Forensics and Incident Response", years: [3, 4], directions: ["Cybersecurity", "Consulting"], interests: ["Cybersecurity", "Consulting"], skills: ["Incident response", "Evidence handling", "Reporting"], evidence: "Write a simulated incident response report with timeline and recommendations.", gapLevel: "High", programmes: ["Cybersecurity", "Digital Forensics"] }
  ],
  "Business / Management": [
    { code: "BM101", title: "Principles of Management", years: [1], directions: ["Product Management", "Consulting"], interests: ["Consulting", "Startup"], skills: ["Management", "Organisation", "Communication"], evidence: "Create a short management case reflection tied to a real organisation.", gapLevel: "Low", programmes: ["Business Administration", "Management", "International Business"] },
    { code: "BM205", title: "Marketing and Customer Insights", years: [2], directions: ["Product Management", "Consulting"], interests: ["Product design", "Consulting"], skills: ["Customer research", "Segmentation", "Positioning"], evidence: "Interview users and write a segment hypothesis with evidence.", gapLevel: "Low", programmes: ["Marketing", "Business", "Entrepreneurship"] },
    { code: "BM260", title: "Entrepreneurship and Innovation", years: [2, 3], directions: ["Product Management"], interests: ["Startup", "Product design"], skills: ["Business model", "Pitching", "Validation"], evidence: "Create a venture brief with problem, customer, solution, and test plan.", gapLevel: "Medium", programmes: ["Entrepreneurship", "Business", "Innovation"] },
    { code: "BM330", title: "Product and Operations Strategy", years: [3, 4], directions: ["Product Management", "Consulting"], interests: ["Product design", "Consulting"], skills: ["Roadmapping", "Operations", "Metrics"], evidence: "Write a product requirements memo with success metrics and trade-offs.", gapLevel: "Medium", programmes: ["Business Analytics", "Management", "Operations"] }
  ],
  "Finance / Banking": [
    { code: "FB110", title: "Financial Accounting and Reporting", years: [1], directions: ["Finance / Banking"], interests: ["Finance / Banking"], skills: ["Accounting", "Reporting", "Excel"], evidence: "Build a simple financial statement analysis with assumptions.", gapLevel: "Low", programmes: ["Accounting", "Finance", "Business"] },
    { code: "FB220", title: "Corporate Finance and Valuation", years: [2], directions: ["Finance / Banking", "Consulting"], interests: ["Finance / Banking", "Consulting"], skills: ["Valuation", "Financial modeling", "Risk"], evidence: "Create a valuation model and explain key sensitivities.", gapLevel: "Medium", programmes: ["Finance", "Banking", "Economics"] },
    { code: "FB280", title: "FinTech and Digital Banking", years: [2, 3], directions: ["Finance / Banking", "AI Product", "Data Analytics"], interests: ["Finance / Banking", "AI product", "Data analytics"], skills: ["Fintech", "Payments", "Digital products"], evidence: "Map one banking workflow and propose a digital improvement.", gapLevel: "Medium", programmes: ["Finance", "FinTech", "Business Analytics"] },
    { code: "FB340", title: "Risk Analytics and Compliance", years: [3, 4], directions: ["Finance / Banking", "Data Analytics"], interests: ["Finance / Banking", "Data analytics"], skills: ["Risk analytics", "Compliance", "Dashboard reporting"], evidence: "Build a risk dashboard and explain policy implications.", gapLevel: "Medium", programmes: ["Banking", "Risk Management", "Actuarial Science"] }
  ],
  Engineering: [
    { code: "EN101", title: "Engineering Mathematics and Design Thinking", years: [1], directions: ["Software Engineering", "Consulting"], interests: ["Software engineering", "Consulting"], skills: ["Engineering math", "Design thinking", "Problem solving"], evidence: "Document a design problem, constraints, and calculation approach.", gapLevel: "Low", programmes: ["Engineering", "Mechanical Engineering", "Electrical Engineering"] },
    { code: "EN210", title: "Electrical, Electronic and Embedded Systems", years: [2], directions: ["Software Engineering", "Cybersecurity"], interests: ["Software engineering", "Cybersecurity"], skills: ["Circuits", "Embedded systems", "Testing"], evidence: "Build or simulate a small embedded system and record test results.", gapLevel: "Medium", programmes: ["Electrical Engineering", "Mechatronics", "Computer Engineering"] },
    { code: "EN260", title: "Mechanical, Civil and Sustainable Systems", years: [2, 3], directions: ["Consulting"], interests: ["Consulting"], skills: ["Systems design", "Sustainability", "Project planning"], evidence: "Prepare an engineering design note with sustainability trade-offs.", gapLevel: "Medium", programmes: ["Mechanical Engineering", "Civil Engineering", "Chemical Engineering"] },
    { code: "EN360", title: "Robotics, Automation and Industry 4.0", years: [3, 4], directions: ["AI Product", "Software Engineering"], interests: ["AI product", "Software engineering"], skills: ["Automation", "Sensors", "Data collection"], evidence: "Create an automation prototype or simulation with measurement notes.", gapLevel: "High", programmes: ["Mechatronics", "Robotics", "Electrical Engineering"] }
  ],
  "Hospitality / Tourism": [
    { code: "HT101", title: "Hospitality Operations", years: [1], directions: ["Product Management", "Consulting"], interests: ["Consulting", "Product design"], skills: ["Service operations", "Customer experience", "Quality control"], evidence: "Map a service journey and identify one measurable improvement.", gapLevel: "Low", programmes: ["Hospitality Management", "Tourism", "Events"] },
    { code: "HT220", title: "Tourism, Events and Experience Design", years: [2], directions: ["Product Management"], interests: ["Product design", "Startup"], skills: ["Event planning", "Experience design", "Stakeholder coordination"], evidence: "Design an event or travel experience with user personas and budget.", gapLevel: "Medium", programmes: ["Tourism", "Events", "Hospitality"] },
    { code: "HT330", title: "Revenue Management and Digital Hospitality", years: [3, 4], directions: ["Data Analytics", "Product Management"], interests: ["Data analytics", "Product design"], skills: ["Revenue analytics", "Digital platforms", "Pricing"], evidence: "Create a pricing or occupancy analysis with recommendations.", gapLevel: "Medium", programmes: ["Hospitality Management", "Tourism Analytics"] }
  ],
  "Communication / Media": [
    { code: "CM101", title: "Media Writing and Communication", years: [1], directions: ["Product Management", "Consulting"], interests: ["Product design", "Consulting"], skills: ["Writing", "Audience analysis", "Presentation"], evidence: "Produce a campaign brief or product communication sample.", gapLevel: "Low", programmes: ["Mass Communication", "Media Studies", "Public Relations"] },
    { code: "CM220", title: "Digital Content and Social Analytics", years: [2, 3], directions: ["Data Analytics", "Product Management"], interests: ["Data analytics", "Product design"], skills: ["Content strategy", "Analytics", "Digital campaigns"], evidence: "Analyse a campaign and recommend an evidence-backed content change.", gapLevel: "Medium", programmes: ["Digital Media", "Marketing Communication"] },
    { code: "CM320", title: "Public Relations and Stakeholder Strategy", years: [3, 4], directions: ["Consulting"], interests: ["Consulting"], skills: ["Stakeholder mapping", "Crisis communication", "Research"], evidence: "Write a stakeholder brief with risks and response plan.", gapLevel: "Medium", programmes: ["Public Relations", "Strategic Communication"] }
  ],
  "Design / Built Environment": [
    { code: "DB110", title: "Design Studio and Visual Communication", years: [1], directions: ["Product Management"], interests: ["Product design"], skills: ["Design critique", "Visual communication", "Prototyping"], evidence: "Create a design case study with before/after iteration.", gapLevel: "Low", programmes: ["Design", "Architecture", "Interior Architecture"] },
    { code: "DB220", title: "Human-Centred and UX Design", years: [2, 3], directions: ["Product Management", "AI Product"], interests: ["Product design", "AI product"], skills: ["User research", "Wireframing", "Usability testing"], evidence: "Run a small usability test and document design changes.", gapLevel: "Low", programmes: ["UX Design", "Design", "Human-Computer Interaction"] },
    { code: "DB330", title: "Sustainable Built Environment and Project Delivery", years: [3, 4], directions: ["Consulting"], interests: ["Consulting"], skills: ["Sustainability", "Project planning", "Stakeholder coordination"], evidence: "Prepare a project delivery note with sustainability indicators.", gapLevel: "Medium", programmes: ["Architecture", "Quantity Surveying", "Construction Management"] }
  ],
  "Health / Life Sciences": [
    { code: "HL101", title: "Biology, Chemistry and Health Foundations", years: [1], directions: ["Data Analytics", "Consulting"], interests: ["Research", "Data analytics"], skills: ["Lab basics", "Scientific method", "Reporting"], evidence: "Write a lab or evidence summary with results and limitations.", gapLevel: "Low", programmes: ["Biomedical Science", "Biotechnology", "Medicine"] },
    { code: "HL220", title: "Public Health, Healthcare Systems and Data", years: [2, 3], directions: ["Data Analytics", "Consulting"], interests: ["Data analytics", "Consulting"], skills: ["Public health", "Healthcare data", "Policy thinking"], evidence: "Analyse a health dataset or policy issue with clear caveats.", gapLevel: "Medium", programmes: ["Public Health", "Biomedical Science", "Pharmacy"] },
    { code: "HL330", title: "Clinical Communication and Health Innovation", years: [3, 4], directions: ["Product Management", "AI Product"], interests: ["AI product", "Product design"], skills: ["Clinical communication", "Ethics", "Health innovation"], evidence: "Map a health workflow and propose a safe digital improvement.", gapLevel: "Medium", programmes: ["Medicine", "Pharmacy", "Health Sciences"] }
  ],
  "Law / Social Sciences": [
    { code: "LS110", title: "Malaysian Legal System and Public Institutions", years: [1], directions: ["Consulting"], interests: ["Consulting"], skills: ["Legal reasoning", "Policy awareness", "Writing"], evidence: "Write a short legal or policy briefing note.", gapLevel: "Low", programmes: ["Law", "Political Science", "Public Policy"] },
    { code: "LS230", title: "Business Law, Ethics and Governance", years: [2, 3], directions: ["Finance / Banking", "Consulting"], interests: ["Finance / Banking", "Consulting"], skills: ["Governance", "Compliance", "Ethics"], evidence: "Create a governance risk memo for a business scenario.", gapLevel: "Medium", programmes: ["Law", "Business Law", "Governance"] },
    { code: "LS310", title: "Social Research and Policy Evaluation", years: [3, 4], directions: ["Consulting", "Data Analytics"], interests: ["Research", "Consulting"], skills: ["Research methods", "Policy evaluation", "Survey analysis"], evidence: "Design a survey or policy evaluation with findings and limitations.", gapLevel: "Medium", programmes: ["Psychology", "Sociology", "Public Policy"] }
  ],
  Education: [
    { code: "ED110", title: "Learning Design and Student Development", years: [1, 2], directions: ["Product Management", "Consulting"], interests: ["Product design", "Consulting"], skills: ["Learning design", "Communication", "Student support"], evidence: "Design a short learning activity and explain learner outcomes.", gapLevel: "Low", programmes: ["Education", "TESL", "Early Childhood Education"] },
    { code: "ED260", title: "Assessment, EdTech and Learning Analytics", years: [2, 3], directions: ["Data Analytics", "AI Product"], interests: ["Data analytics", "AI product"], skills: ["Assessment", "EdTech", "Learning analytics"], evidence: "Prototype an education tool or analyse learning progress data.", gapLevel: "Medium", programmes: ["Education", "Instructional Design", "TESL"] }
  ]
};

const malaysiaUniversitySeeds = [
  { id: "um", university: "Universiti Malaya", shortName: "Universiti Malaya", aliases: ["UM", "University of Malaya"], campusLocation: "Kuala Lumpur", campusType: "Malaysian public university", codePrefix: "UM", programmeFamilies: ["Computer Science / IT", "Data / AI", "Business / Management", "Finance / Banking", "Engineering", "Health / Life Sciences", "Law / Social Sciences", "Design / Built Environment", "Communication / Media", "Education"], coopStatus: "Programme-specific", coopModel: "Industrial training, faculty internships, research projects, and career centre placements vary by faculty.", coopFocus: ["Digital banking", "AI applications", "Healthcare innovation", "Policy and consulting"], partnerExamples: ["Maybank", "CIMB", "Axiata", "Petronas", "Deloitte"] },
  { id: "ukm", university: "Universiti Kebangsaan Malaysia", shortName: "Universiti Kebangsaan Malaysia", aliases: ["UKM", "National University of Malaysia"], campusLocation: "Bangi / Kuala Lumpur", campusType: "Malaysian public university", codePrefix: "UKM", programmeFamilies: ["Computer Science / IT", "Data / AI", "Cybersecurity", "Business / Management", "Engineering", "Health / Life Sciences", "Law / Social Sciences", "Education"], coopStatus: "Programme-specific", coopModel: "Faculty practicum, research attachment, internship and industry-linked final-year projects vary by school.", coopFocus: ["Public sector digitalisation", "Cybersecurity", "Health data", "Engineering systems"], partnerExamples: ["MDEC", "CyberSecurity Malaysia", "MOH partners", "Deloitte", "Telekom Malaysia"] },
  { id: "upm", university: "Universiti Putra Malaysia", shortName: "Universiti Putra Malaysia", aliases: ["UPM"], campusLocation: "Serdang", campusType: "Malaysian public university", codePrefix: "UPM", programmeFamilies: ["Computer Science / IT", "Data / AI", "Business / Management", "Engineering", "Health / Life Sciences", "Education", "Communication / Media"], coopStatus: "Programme-specific", coopModel: "Industrial training, agriculture/biotech attachments, research placements and entrepreneurship projects vary by faculty.", coopFocus: ["AgriTech", "Data analytics", "Biotech", "Sustainable engineering"], partnerExamples: ["Sime Darby", "MARDI", "Petronas", "Maybank", "Top Glove"] },
  { id: "usm", university: "Universiti Sains Malaysia", shortName: "Universiti Sains Malaysia", aliases: ["USM"], campusLocation: "Penang / Kelantan / Nibong Tebal", campusType: "Malaysian public university", codePrefix: "USM", programmeFamilies: ["Computer Science / IT", "Data / AI", "Business / Management", "Engineering", "Health / Life Sciences", "Design / Built Environment", "Communication / Media", "Education"], coopStatus: "Programme-specific", coopModel: "Industrial training and community/research projects vary by school; health and engineering routes have structured placement components.", coopFocus: ["Semiconductor ecosystem", "Healthcare", "Sustainability", "Creative media"], partnerExamples: ["Intel", "Keysight", "Penang tech manufacturers", "MOH partners", "Deloitte"] },
  { id: "utm", university: "Universiti Teknologi Malaysia", shortName: "Universiti Teknologi Malaysia", aliases: ["UTM"], campusLocation: "Johor Bahru / Kuala Lumpur", campusType: "Malaysian public university", codePrefix: "UTM", programmeFamilies: ["Computer Science / IT", "Data / AI", "Cybersecurity", "Engineering", "Design / Built Environment", "Business / Management"], coopStatus: "Programme-specific", coopModel: "Engineering industrial training, capstone, research and industry project routes vary by faculty.", coopFocus: ["Engineering design", "Software systems", "Smart cities", "Cyber-physical systems"], partnerExamples: ["Petronas", "Intel", "TM", "Deloitte", "Johor industry partners"] },
  { id: "utp", university: "Universiti Teknologi PETRONAS", shortName: "Universiti Teknologi PETRONAS", aliases: ["UTP", "Petronas University"], campusLocation: "Seri Iskandar", campusType: "Malaysian private university", codePrefix: "UTP", programmeFamilies: ["Computer Science / IT", "Data / AI", "Cybersecurity", "Engineering", "Business / Management", "Finance / Banking"], coopStatus: "Structured internship route", coopModel: "Industry internship and energy-sector project exposure are central to many UTP programmes.", coopFocus: ["Energy systems", "Petroleum engineering", "Data/AI in operations", "Cybersecurity"], partnerExamples: ["Petronas", "Schlumberger", "Shell", "Accenture", "Deloitte"] },
  { id: "taylors", university: "Taylor's University", shortName: "Taylor's University", aliases: ["Taylor's", "Taylors"], campusLocation: "Subang Jaya", campusType: "Malaysian private university", codePrefix: "TAY", programmeFamilies: ["Computer Science / IT", "Data / AI", "Business / Management", "Finance / Banking", "Hospitality / Tourism", "Communication / Media", "Design / Built Environment", "Law / Social Sciences", "Health / Life Sciences", "Education"], coopStatus: "Programme-specific", coopModel: "Internship and industry project routes vary by school, especially hospitality, business, computing and design.", coopFocus: ["Hospitality", "Digital business", "Software/product", "Creative media"], partnerExamples: ["Hilton", "Accor", "Maybank", "Deloitte", "Grab"] },
  { id: "ucsi", university: "UCSI University", shortName: "UCSI University", aliases: ["UCSI"], campusLocation: "Kuala Lumpur / Springhill / Kuching", campusType: "Malaysian private university", codePrefix: "UCSI", programmeFamilies: ["Computer Science / IT", "Data / AI", "Business / Management", "Finance / Banking", "Engineering", "Health / Life Sciences", "Hospitality / Tourism", "Communication / Media", "Design / Built Environment"], coopStatus: "Programme-specific", coopModel: "Co-operative placement / internship style routes vary by faculty and programme.", coopFocus: ["Health sciences", "Hospitality", "Engineering", "Digital business"], partnerExamples: ["Healthcare providers", "Hospitality groups", "Deloitte", "Maybank", "Tech SMEs"] },
  { id: "sunway", university: "Sunway University", shortName: "Sunway University", aliases: ["Sunway"], campusLocation: "Bandar Sunway", campusType: "Malaysian private university", codePrefix: "SUN", programmeFamilies: ["Computer Science / IT", "Data / AI", "Business / Management", "Finance / Banking", "Communication / Media", "Hospitality / Tourism", "Design / Built Environment", "Law / Social Sciences", "Health / Life Sciences"], coopStatus: "Programme-specific", coopModel: "Internship, industry projects and employer-linked learning vary by school.", coopFocus: ["Digital business", "Data analytics", "Hospitality", "Sustainable cities"], partnerExamples: ["Sunway Group", "Maybank", "Deloitte", "Grab", "Healthcare partners"] },
  { id: "uum", university: "Universiti Utara Malaysia", shortName: "Universiti Utara Malaysia", aliases: ["UUM"], campusLocation: "Sintok", campusType: "Malaysian public university", codePrefix: "UUM", programmeFamilies: ["Business / Management", "Finance / Banking", "Data / AI", "Computer Science / IT", "Communication / Media", "Law / Social Sciences", "Education"], coopStatus: "Programme-specific", coopModel: "Practicum, internship and industry-linked business projects vary by college.", coopFocus: ["Business analytics", "Banking", "Public management", "Consulting"], partnerExamples: ["Bank Negara ecosystem", "Maybank", "CIMB", "Deloitte", "Public sector agencies"] },
  { id: "uitm", university: "Universiti Teknologi MARA", shortName: "Universiti Teknologi MARA", aliases: ["UiTM"], campusLocation: "Shah Alam and multi-campus Malaysia", campusType: "Malaysian public university", codePrefix: "UITM", programmeFamilies: ["Computer Science / IT", "Data / AI", "Cybersecurity", "Business / Management", "Finance / Banking", "Engineering", "Design / Built Environment", "Communication / Media", "Hospitality / Tourism", "Health / Life Sciences", "Law / Social Sciences", "Education"], coopStatus: "Programme-specific", coopModel: "Industrial training and professional practicum vary widely across UiTM faculties and campuses.", coopFocus: ["Accounting", "Creative media", "Engineering", "Computing", "Hospitality"], partnerExamples: ["Maybank", "CIMB", "TM", "Media Prima", "Deloitte"] },
  { id: "iium", university: "International Islamic University Malaysia", shortName: "International Islamic University Malaysia", aliases: ["IIUM", "UIAM"], campusLocation: "Gombak / Kuantan / Pagoh", campusType: "Malaysian public university", codePrefix: "IIUM", programmeFamilies: ["Computer Science / IT", "Data / AI", "Business / Management", "Finance / Banking", "Engineering", "Health / Life Sciences", "Law / Social Sciences", "Education", "Communication / Media"], coopStatus: "Programme-specific", coopModel: "Internship, practicum and clinical/professional attachments depend on faculty and programme.", coopFocus: ["Islamic finance", "Law", "Health sciences", "ICT", "Policy"], partnerExamples: ["Islamic finance institutions", "Legal firms", "MOH partners", "MDEC", "Deloitte"] },
  { id: "uniten", university: "Universiti Tenaga Nasional", shortName: "Universiti Tenaga Nasional", aliases: ["UNITEN"], campusLocation: "Putrajaya / Muadzam Shah", campusType: "Malaysian private university", codePrefix: "UNITEN", programmeFamilies: ["Computer Science / IT", "Data / AI", "Cybersecurity", "Engineering", "Business / Management", "Finance / Banking"], coopStatus: "Programme-specific", coopModel: "Engineering and computing industrial training commonly align with energy, utilities and digital systems.", coopFocus: ["Energy tech", "Cybersecurity", "Software systems", "Business analytics"], partnerExamples: ["TNB", "Petronas", "TM", "Deloitte", "Energy-sector vendors"] },
  { id: "mmu", university: "Multimedia University", shortName: "Multimedia University", aliases: ["MMU"], campusLocation: "Cyberjaya / Melaka", campusType: "Malaysian private university", codePrefix: "MMU", programmeFamilies: ["Computer Science / IT", "Data / AI", "Cybersecurity", "Business / Management", "Finance / Banking", "Communication / Media", "Design / Built Environment"], coopStatus: "Programme-specific", coopModel: "Internship and industry project routes are common across computing, creative multimedia and business programmes.", coopFocus: ["Cyberjaya tech", "Software", "Creative multimedia", "Fintech"], partnerExamples: ["MDEC", "Axiata", "TM", "Deloitte", "Cyberjaya tech firms"] },
  { id: "utar", university: "Universiti Tunku Abdul Rahman", shortName: "Universiti Tunku Abdul Rahman", aliases: ["UTAR"], campusLocation: "Kampar / Sungai Long", campusType: "Malaysian private university", codePrefix: "UTAR", programmeFamilies: ["Computer Science / IT", "Data / AI", "Cybersecurity", "Business / Management", "Finance / Banking", "Engineering", "Communication / Media", "Design / Built Environment", "Health / Life Sciences", "Law / Social Sciences", "Education"], coopStatus: "Programme-specific", coopModel: "Industrial training and final-year project routes vary by faculty.", coopFocus: ["Engineering", "Accounting", "Computing", "Healthcare", "Creative media"], partnerExamples: ["Maybank", "Deloitte", "Manufacturing SMEs", "Healthcare partners", "Tech firms"] },
  { id: "msu", university: "Management and Science University", shortName: "Management and Science University", aliases: ["MSU"], campusLocation: "Shah Alam", campusType: "Malaysian private university", codePrefix: "MSU", programmeFamilies: ["Business / Management", "Finance / Banking", "Computer Science / IT", "Data / AI", "Health / Life Sciences", "Hospitality / Tourism", "Communication / Media", "Education"], coopStatus: "Programme-specific", coopModel: "Industry placement and practical learning routes vary by faculty; co-op availability should be confirmed by programme.", coopFocus: ["Health sciences", "Hospitality", "Business", "Digital media"], partnerExamples: ["Healthcare providers", "Hospitality groups", "Retail groups", "Deloitte", "Local SMEs"] },
  { id: "inti", university: "INTI International University", shortName: "INTI International University", aliases: ["INTI"], campusLocation: "Nilai / Subang / Penang / Sabah", campusType: "Malaysian private university", codePrefix: "INTI", programmeFamilies: ["Computer Science / IT", "Data / AI", "Business / Management", "Finance / Banking", "Engineering", "Communication / Media", "Design / Built Environment", "Health / Life Sciences"], coopStatus: "Programme-specific", coopModel: "Industry projects, internships and employer-linked learning vary by school and campus.", coopFocus: ["Business", "Computing", "Engineering", "Design"], partnerExamples: ["IBM ecosystem", "Deloitte", "Maybank", "Tech SMEs", "Manufacturing partners"] },
  { id: "segi", university: "SEGi University", shortName: "SEGi University", aliases: ["SEGi", "SEGi University and Colleges"], campusLocation: "Kota Damansara / multi-campus Malaysia", campusType: "Malaysian private university", codePrefix: "SEGI", programmeFamilies: ["Computer Science / IT", "Data / AI", "Cybersecurity", "Business / Management", "Finance / Banking", "Engineering", "Communication / Media", "Design / Built Environment", "Health / Life Sciences", "Law / Social Sciences", "Education"], coopStatus: "Programme-specific", coopModel: "Internship, clinical/professional practice and industry project routes vary by faculty; confirm formal co-op availability by programme.", coopFocus: ["Medicine and health sciences", "Business", "Computing", "Creative media"], partnerExamples: ["Healthcare providers", "Deloitte", "Maybank", "Tech SMEs", "Media and creative firms"] },
  { id: "umpsa", university: "Universiti Malaysia Pahang Al-Sultan Abdullah", shortName: "Universiti Malaysia Pahang Al-Sultan Abdullah", aliases: ["UMPSA", "UMP"], campusLocation: "Pahang", campusType: "Malaysian public university", codePrefix: "UMPSA", programmeFamilies: ["Engineering", "Computer Science / IT", "Data / AI", "Cybersecurity", "Business / Management"], coopStatus: "Programme-specific", coopModel: "Engineering industrial training and applied technical projects vary by faculty.", coopFocus: ["Automotive", "Manufacturing", "Engineering systems", "Software"], partnerExamples: ["DRB-HICOM ecosystem", "Petronas", "Manufacturing firms", "Deloitte", "Local SMEs"] },
  { id: "unimap", university: "Universiti Malaysia Perlis", shortName: "Universiti Malaysia Perlis", aliases: ["UniMAP"], campusLocation: "Perlis", campusType: "Malaysian public university", codePrefix: "UNIMAP", programmeFamilies: ["Engineering", "Computer Science / IT", "Data / AI", "Cybersecurity", "Business / Management"], coopStatus: "Programme-specific", coopModel: "Engineering industrial training and technical industry attachments vary by programme.", coopFocus: ["Electronics", "Manufacturing", "Embedded systems", "Cyber-physical systems"], partnerExamples: ["Northern corridor manufacturers", "Intel ecosystem", "Keysight ecosystem", "SMEs", "Deloitte"] },
  { id: "upsi", university: "Universiti Pendidikan Sultan Idris", shortName: "Universiti Pendidikan Sultan Idris", aliases: ["UPSI"], campusLocation: "Tanjong Malim", campusType: "Malaysian public university", codePrefix: "UPSI", programmeFamilies: ["Education", "Computer Science / IT", "Data / AI", "Business / Management", "Communication / Media", "Design / Built Environment", "Law / Social Sciences"], coopStatus: "Programme-specific", coopModel: "Teaching practicum and education-sector placements are central; co-op style employer routes vary by programme.", coopFocus: ["Teacher training", "EdTech", "Learning analytics", "Creative education"], partnerExamples: ["Schools", "MOE ecosystem", "EdTech SMEs", "Public sector agencies", "Deloitte"] },
  { id: "monash-malaysia", university: "Monash University Malaysia", shortName: "Monash University Malaysia", aliases: ["Monash Malaysia"], campusLocation: "Bandar Sunway", campusType: "Malaysia campus of international university", codePrefix: "MON", programmeFamilies: ["Computer Science / IT", "Data / AI", "Business / Management", "Finance / Banking", "Engineering", "Health / Life Sciences", "Law / Social Sciences"], coopStatus: "Programme-specific", coopModel: "Work-integrated learning, internships and industry projects vary by school; confirm exact co-op route by programme.", coopFocus: ["Data/AI", "Health sciences", "Engineering", "Business analytics"], partnerExamples: ["Sunway ecosystem", "Deloitte", "Maybank", "Healthcare partners", "Tech firms"] },
  { id: "nottingham-malaysia", university: "University of Nottingham Malaysia", shortName: "University of Nottingham Malaysia", aliases: ["Nottingham Malaysia", "UNM"], campusLocation: "Semenyih", campusType: "Malaysia campus of international university", codePrefix: "UNM", programmeFamilies: ["Computer Science / IT", "Data / AI", "Business / Management", "Finance / Banking", "Engineering", "Communication / Media", "Education", "Health / Life Sciences"], coopStatus: "Programme-specific", coopModel: "Internships, placements and industry projects vary by school; some programmes use dissertation or project routes instead of formal co-op.", coopFocus: ["Engineering", "Business analytics", "Software", "Research"], partnerExamples: ["Deloitte", "Maybank", "Petronas", "Engineering firms", "Tech SMEs"] },
  { id: "reading-malaysia", university: "University of Reading Malaysia", shortName: "University of Reading Malaysia", aliases: ["Reading Malaysia", "UoRM"], campusLocation: "Iskandar Puteri", campusType: "Malaysia campus of international university", codePrefix: "READ", programmeFamilies: ["Business / Management", "Finance / Banking", "Law / Social Sciences", "Education", "Communication / Media", "Data / AI", "Design / Built Environment"], coopStatus: "Awaiting school confirmation", coopModel: "No single campus-wide co-op is assumed in this prototype; show programme-level internship or placement availability after school confirmation.", coopFocus: ["Business", "Finance", "Law", "Psychology", "Real estate"], partnerExamples: ["Johor business community", "Banks", "Legal firms", "Property firms", "Deloitte"] },
  { id: "heriot-watt-malaysia", university: "Heriot-Watt University Malaysia", shortName: "Heriot-Watt University Malaysia", aliases: ["Heriot-Watt Malaysia", "HWUM"], campusLocation: "Putrajaya", campusType: "Malaysia campus of international university", codePrefix: "HW", programmeFamilies: ["Data / AI", "Computer Science / IT", "Business / Management", "Finance / Banking", "Engineering", "Design / Built Environment"], coopStatus: "Programme-specific", coopModel: "Work placement and industry project availability varies by programme; confirm co-op route with school.", coopFocus: ["Actuarial science", "Data science", "Engineering", "Business analytics"], partnerExamples: ["Takaful/insurance firms", "Banks", "Engineering firms", "Deloitte", "Tech SMEs"] },
  { id: "southampton-malaysia", university: "University of Southampton Malaysia", shortName: "University of Southampton Malaysia", aliases: ["Southampton Malaysia", "UoSM"], campusLocation: "Iskandar Puteri", campusType: "Malaysia campus of international university", codePrefix: "SOTON", programmeFamilies: ["Engineering", "Computer Science / IT", "Data / AI", "Cybersecurity", "Business / Management"], coopStatus: "Programme-specific", coopModel: "Engineering industry exposure, projects and internship availability vary by programme; formal co-op should be confirmed by school.", coopFocus: ["Electrical engineering", "Mechanical engineering", "Software", "AI systems"], partnerExamples: ["Johor manufacturers", "Engineering firms", "Tech SMEs", "Deloitte", "Energy-sector partners"] },
  { id: "newcastle-malaysia", university: "Newcastle University Medicine Malaysia", shortName: "Newcastle University Medicine Malaysia", aliases: ["NUMed Malaysia", "Newcastle Malaysia"], campusLocation: "Iskandar Puteri", campusType: "Malaysia campus of international university", codePrefix: "NUMED", programmeFamilies: ["Health / Life Sciences", "Data / AI", "Law / Social Sciences"], coopStatus: "Clinical placement route", coopModel: "Health programmes use clinical and professional placement structures rather than a generic co-op model.", coopFocus: ["Medicine", "Biomedical science", "Healthcare innovation"], partnerExamples: ["Clinical training partners", "Healthcare providers", "MOH ecosystem", "HealthTech SMEs"] },
  { id: "curtin-malaysia", university: "Curtin University Malaysia", shortName: "Curtin University Malaysia", aliases: ["Curtin Malaysia"], campusLocation: "Miri", campusType: "Malaysia campus of international university", codePrefix: "CUR", programmeFamilies: ["Engineering", "Computer Science / IT", "Data / AI", "Business / Management", "Finance / Banking", "Communication / Media", "Design / Built Environment"], coopStatus: "Programme-specific", coopModel: "Internship and industry-linked learning vary by school; Sarawak energy and engineering routes are especially relevant.", coopFocus: ["Energy", "Engineering", "Business", "Digital media"], partnerExamples: ["Sarawak Energy", "Shell", "Petronas", "Engineering firms", "Deloitte"] },
  { id: "swinburne-sarawak", university: "Swinburne University of Technology Sarawak", shortName: "Swinburne Sarawak", aliases: ["Swinburne Malaysia", "Swinburne Sarawak"], campusLocation: "Kuching", campusType: "Malaysia campus of international university", codePrefix: "SWIN", programmeFamilies: ["Computer Science / IT", "Data / AI", "Cybersecurity", "Engineering", "Business / Management", "Design / Built Environment", "Communication / Media"], coopStatus: "Programme-specific", coopModel: "Industry-based learning, internships and projects vary by programme; confirm formal co-op availability by school.", coopFocus: ["Software", "Design", "Engineering", "Sarawak digital economy"], partnerExamples: ["Sarawak Digital Economy Corporation ecosystem", "Tech SMEs", "Engineering firms", "Deloitte"] },
  { id: "xiamen-malaysia", university: "Xiamen University Malaysia", shortName: "Xiamen University Malaysia", aliases: ["XMUM", "Xiamen Malaysia"], campusLocation: "Sepang", campusType: "Malaysia campus of international university", codePrefix: "XMUM", programmeFamilies: ["Computer Science / IT", "Data / AI", "Cybersecurity", "Business / Management", "Finance / Banking", "Engineering", "Communication / Media", "Health / Life Sciences"], coopStatus: "Programme-specific", coopModel: "Internship and industry project routes vary by school; confirm co-op availability by programme.", coopFocus: ["China-ASEAN business", "AI/data", "Engineering", "Digital media"], partnerExamples: ["China-ASEAN business networks", "Deloitte", "Maybank", "Tech SMEs", "Manufacturing partners"] }
];

function buildMalaysiaCourses(seed) {
  return seed.programmeFamilies.flatMap((family) => {
    const template = malaysiaProgrammeTemplates[family] || [];
    return template.map((course, index) => ({
      ...course,
      code: `${seed.codePrefix}${String(index + 1).padStart(2, "0")}-${course.code}`,
      sourceFamily: family
    }));
  });
}

function buildMalaysiaCourseCatalog(seed) {
  return {
    ...seed,
    country: "Malaysia",
    courses: buildMalaysiaCourses(seed)
  };
}

const scrapedUniversityCourseCatalogs = Array.isArray(window.CAREEROS_UNIVERSITY_CATALOGS) ? window.CAREEROS_UNIVERSITY_CATALOGS : [];
const universityCourseCatalogs = scrapedUniversityCourseCatalogs.length ? scrapedUniversityCourseCatalogs : malaysiaUniversitySeeds.map(buildMalaysiaCourseCatalog);

const candidatePotentialSignals = {
  profile: {
    name: "Alya Tan",
    degree: "BSc Computer Science",
    year: "Year 2",
    academicStanding: "First-class track",
    targetDirection: "AI Product / Product-facing Software",
    personalityStyle: "Curious, reflective, product-minded, comfortable learning new tools",
    interests: ["AI product", "frontend", "data storytelling", "student career tools"]
  },

  academicTrend: [
    { label: "Year 1 Sem 1", value: 68 },
    { label: "Year 1 Sem 2", value: 72 },
    { label: "Year 2 Sem 1", value: 75 },
    { label: "Current", value: 78 }
  ],

  potentialTrend: [
    { stage: "Now", value: 58, label: "Early signal" },
    { stage: "6 months", value: 66, label: "Stronger project base" },
    { stage: "12 months", value: 74, label: "Internship-ready" },
    { stage: "24 months", value: 83, label: "Strong graduate profile" },
    { stage: "36 months", value: 89, label: "High-growth early career" }
  ],

  growthDrivers: [
    {
      title: "Academic momentum",
      text: "Grades show an upward trend, suggesting the student is adapting well and improving over time."
    },
    {
      title: "Relevant experience signals",
      text: "Projects and early internship-style work point toward product-facing technical roles."
    },
    {
      title: "Awards and certificates",
      text: "Certificates, academic recognition, and hackathon participation suggest learning initiative beyond normal coursework."
    },
    {
      title: "Personality and interests",
      text: "Curiosity, product interest, and willingness to document work can support faster development in ambiguous roles."
    }
  ],

  developmentOutlook: [
    {
      stage: "Short term",
      text: "Likely to grow fastest through guided internships, project-based work, and product/AI workflow exposure."
    },
    {
      stage: "Medium term",
      text: "Could become a strong candidate for AI product, product analyst, or product-facing software roles if academic momentum and project execution continue."
    },
    {
      stage: "Long term",
      text: "Potential upside is strongest where technical foundation, communication, and product judgment are all used together."
    }
  ],

  recruiterInterpretation: "This candidate shows a positive growth pattern rather than a finished profile. Academic momentum, relevant interests, early project evidence, and learning initiative suggest strong development potential for early-career technical/product roles. The current profile is still early-stage, but the direction of improvement is promising."
};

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
  livingPortfolioGeneratedCv: "careeros.demo.livingPortfolioGeneratedCv",
  activePortal: "careeros.activePortal"
};

const portalDefaultViews = {
  candidate: "student",
  employer: "employer",
  university: "university"
};

const portalViewRules = {
  candidate: new Set(["student", "marketplace"]),
  employer: new Set(["employer"]),
  university: new Set(["university"])
};

const state = {
  currentView: "landing",
  studentProfile: loadSavedStudentProfile(),
  livingPortfolioProfile: loadSavedLivingPortfolioProfile(),
  livingPortfolioEvidence: loadSavedLivingPortfolioEvidence(),
  generatedCvText: loadSavedLivingPortfolioGeneratedCv(),
  marketJobs: getBuiltInMarketJobs(),
  marketDataStatus: {
    status: "Built-in demonstration data",
    source: "existing hardcoded jobs",
    statusClass: "is-seed",
    lastUpdated: "",
    message: ""
  },
  marketFilters: getDefaultMarketFilters(),
  marketMode: "all",
  marketCurrentPage: 1,
  marketJobsLoadStarted: false,
  hasSavedStudentProfile: Boolean(readJsonFromStorage(storageKeys.studentProfile)),
  isStudentDemoSample: false,
  editedDemoFields: new Set(),
  selectedLivingEvidenceId: null,
  selectedOpportunityId: "role-1",
  activeNavTarget: "",
  activePortal: readSavedPortalChoice()
};

function createUniversityCareerTrack(id, label, capabilityFocus, options = {}) {
  const focus = capabilityFocus.length ? capabilityFocus : [label, "Applied problem solving", "Communication"];
  return {
    id,
    label,
    aliases: [label, ...(options.aliases || [])],
    capabilityFocus: focus,
    isCustom: Boolean(options.isCustom),
    recommendedCourseAreas: options.recommendedCourseAreas || focus,
    suggestedActivities: options.suggestedActivities || [
      `Apply ${label} concepts in one scoped project or case study`,
      `Explain the methods, assumptions, and trade-offs you used`,
      "Turn the work into concise portfolio evidence"
    ],
    reason: options.reason || `${label} needs practical strength in ${focus.slice(0, 3).join(", ").toLowerCase()}.`
  };
}

function createUniversityCareerField(id, label, defaultFocus, tracks) {
  return {
    id,
    label,
    tracks: tracks.map(([trackId, trackLabel, capabilityFocus = defaultFocus, options = {}]) => (
      createUniversityCareerTrack(trackId, trackLabel, capabilityFocus, options)
    ))
  };
}

const universityCareerFields = [
  createUniversityCareerField("computing-information-technology", "Computing & Information Technology", ["Programming", "Systems thinking", "Technical communication"], [
    ["software-engineering", "Software Engineering", ["Programming", "Software design", "Testing", "Documentation"], { aliases: ["Software"] }],
    ["web-mobile-development", "Web & Mobile Development", ["Frontend development", "APIs", "Responsive design", "User experience"]],
    ["cloud-engineering-devops", "Cloud Engineering & DevOps", ["Cloud infrastructure", "Automation", "Deployment", "Reliability"]],
    ["cybersecurity", "Cybersecurity", ["Network security", "Threat modelling", "Security controls", "Incident response"]],
    ["it-infrastructure-systems", "IT Infrastructure & Systems", ["Networks", "Systems administration", "Service management", "Troubleshooting"]],
    ["product-management", "Product Management", ["User research", "Product strategy", "Metrics", "Stakeholder communication"]],
    ["ui-ux-human-computer-interaction", "UI/UX & Human-Computer Interaction", ["User research", "Interaction design", "Usability testing", "Prototyping"]],
    ["quality-assurance-software-testing", "Quality Assurance & Software Testing", ["Test design", "Automation", "Quality analysis", "Defect communication"]],
    ["games-interactive-technology", "Games & Interactive Technology", ["Interactive programming", "Game systems", "User experience", "Performance"]]
  ]),
  createUniversityCareerField("data-ai-mathematics", "Data, AI & Mathematics", ["Quantitative reasoning", "Programming", "Data communication"], [
    ["data-analytics", "Data Analytics", ["SQL", "Data cleaning", "Dashboard reporting", "Insight storytelling"]],
    ["data-science", "Data Science", ["Statistics", "Data modelling", "Programming", "Experimentation"]],
    ["machine-learning-ai-engineering", "Machine Learning & AI Engineering", ["Machine learning", "Model evaluation", "Data pipelines", "Responsible AI"]],
    ["data-engineering", "Data Engineering", ["Data pipelines", "Databases", "Cloud data tools", "Data quality"]],
    ["business-intelligence", "Business Intelligence", ["Reporting", "Dashboards", "Data modelling", "Stakeholder communication"]],
    ["quantitative-analysis", "Quantitative Analysis", ["Probability", "Statistics", "Modelling", "Programming"]],
    ["statistics-applied-mathematics", "Statistics & Applied Mathematics", ["Statistical inference", "Mathematical modelling", "Probability", "Research methods"]],
    ["operations-research", "Operations Research", ["Optimisation", "Decision modelling", "Simulation", "Quantitative reasoning"]],
    ["ai-product", "AI Product", ["AI workflow design", "User research", "Product thinking", "Responsible AI"]]
  ]),
  createUniversityCareerField("finance-economics", "Finance & Economics", ["Financial analysis", "Economics", "Communication"], [
    ["investment-banking", "Investment Banking (IBD)", ["Corporate finance", "Valuation", "Financial modelling", "Financial accounting"], {
      aliases: ["IBD", "Investment Banking"],
      recommendedCourseAreas: ["Corporate finance", "Financial accounting", "Valuation", "Financial modelling", "Economics", "Excel", "Presentation and communication"],
      suggestedActivities: ["Build a valuation or corporate finance case", "Prepare a concise deal or company-analysis deck", "Explain assumptions, risks, and recommendations"],
      reason: "Investment Banking (IBD) needs corporate finance, accounting, valuation, financial modelling, and concise deal communication."
    }],
    ["sales-trading", "Sales & Trading (S&T)", ["Markets", "Derivatives", "Probability", "Macroeconomics", "Programming"], {
      aliases: ["S&T", "Sales and Trading"],
      recommendedCourseAreas: ["Financial markets", "Derivatives", "Probability", "Statistics", "Macroeconomics", "Programming"],
      suggestedActivities: ["Analyse a market move with clear assumptions", "Build a small derivatives or risk exercise", "Practice concise, time-sensitive quantitative reasoning"],
      reason: "Sales & Trading (S&T) needs market awareness, derivatives, probability, macroeconomics, and fast quantitative reasoning."
    }],
    ["asset-management", "Asset Management (AM)", ["Portfolio theory", "Investment analysis", "Equity research", "Risk analysis"], {
      aliases: ["AM", "Asset Management"],
      recommendedCourseAreas: ["Portfolio theory", "Investment analysis", "Equity research", "Fixed income", "Economics", "Risk and performance analysis"],
      suggestedActivities: ["Write an investment thesis with downside risks", "Compare portfolio or fund performance", "Document research sources and assumptions"],
      reason: "Asset Management (AM) needs portfolio theory, investment analysis, equity or fixed-income research, and risk-aware performance analysis."
    }],
    ["private-banking-wealth-management", "Private Banking & Wealth Management (PB/WM)", ["Investment products", "Portfolio construction", "Client advisory", "Financial planning"], {
      aliases: ["PB", "WM", "Private Banking", "Wealth Management"],
      recommendedCourseAreas: ["Investment products", "Portfolio construction", "Client advisory", "Taxation awareness", "Financial planning"],
      suggestedActivities: ["Prepare a client-friendly investment allocation brief", "Explain product suitability and risk", "Practice advisory communication with clear caveats"],
      reason: "Private Banking & Wealth Management (PB/WM) needs investment-product knowledge, portfolio construction, client advisory, and financial-planning judgement."
    }],
    ["equity-research", "Equity Research", ["Financial statement analysis", "Valuation", "Industry research", "Writing"]],
    ["corporate-banking", "Corporate Banking", ["Credit analysis", "Corporate finance", "Relationship management", "Risk"]],
    ["commercial-banking", "Commercial Banking", ["Credit assessment", "Financial analysis", "Client service", "Risk"]],
    ["risk-management", "Risk Management", ["Risk frameworks", "Quantitative analysis", "Controls", "Reporting"]],
    ["quantitative-finance", "Quantitative Finance", ["Probability", "Statistics", "Programming", "Financial modelling"]],
    ["fintech", "FinTech", ["Financial systems", "Data analysis", "Product design", "Risk and regulation"]],
    ["economic-research", "Economic Research", ["Macroeconomics", "Econometrics", "Research methods", "Writing"]],
    ["treasury", "Treasury", ["Liquidity", "Markets", "Risk management", "Financial modelling"]]
  ]),
  createUniversityCareerField("accounting-professional-services", "Accounting & Professional Services", ["Financial reporting", "Professional judgement", "Communication"], [
    ["audit-assurance", "Audit & Assurance"], ["taxation", "Taxation"], ["financial-accounting", "Financial Accounting"], ["management-accounting", "Management Accounting"], ["corporate-finance-advisory", "Corporate Finance Advisory"], ["transaction-services", "Transaction Services"], ["forensic-accounting", "Forensic Accounting"], ["internal-audit", "Internal Audit"], ["compliance", "Compliance"], ["actuarial-services", "Actuarial Services"]
  ]),
  createUniversityCareerField("management-marketing-entrepreneurship", "Management, Marketing & Entrepreneurship", ["Strategy", "Communication", "Execution"], [
    ["management-consulting", "Management Consulting", ["Structured problem solving", "Research", "Quantitative analysis", "Recommendation writing"]], ["corporate-strategy", "Corporate Strategy"], ["operations-management", "Operations Management"], ["supply-chain-logistics", "Supply Chain & Logistics"], ["marketing-brand-management", "Marketing & Brand Management"], ["digital-marketing-growth", "Digital Marketing & Growth"], ["human-resources", "Human Resources"], ["business-development", "Business Development"], ["entrepreneurship-startups", "Entrepreneurship & Startups"], ["project-management", "Project Management"], ["product-marketing", "Product Marketing"]
  ]),
  createUniversityCareerField("engineering-manufacturing", "Engineering & Manufacturing", ["Engineering fundamentals", "Systems design", "Problem solving"], [
    ["mechanical-engineering", "Mechanical Engineering"], ["electrical-electronic-engineering", "Electrical & Electronic Engineering"], ["civil-structural-engineering", "Civil & Structural Engineering"], ["chemical-engineering", "Chemical Engineering"], ["computer-engineering", "Computer Engineering"], ["robotics-automation", "Robotics & Automation"], ["manufacturing-engineering", "Manufacturing Engineering"], ["automotive-engineering", "Automotive Engineering"], ["aerospace-engineering", "Aerospace Engineering"], ["quality-process-engineering", "Quality & Process Engineering"]
  ]),
  createUniversityCareerField("biology-chemistry-life-sciences", "Biology, Chemistry & Life Sciences", ["Scientific methods", "Laboratory practice", "Research communication"], [
    ["molecular-biology", "Molecular Biology"], ["biotechnology", "Biotechnology", ["Biology", "Laboratory methods", "Process development", "Data analysis"]], ["bioinformatics", "Bioinformatics", ["Biology", "Programming", "Genomics data", "Statistics"]], ["biochemistry", "Biochemistry"], ["pharmaceutical-science", "Pharmaceutical Science"], ["laboratory-research", "Laboratory Research"], ["clinical-research", "Clinical Research"], ["genetics-genomics", "Genetics & Genomics"], ["microbiology", "Microbiology"], ["food-science", "Food Science"], ["environmental-biology", "Environmental Biology"]
  ]),
  createUniversityCareerField("healthcare-medicine", "Healthcare & Medicine", ["Clinical foundations", "Patient care", "Evidence-based practice"], [
    ["medicine", "Medicine"], ["nursing", "Nursing"], ["pharmacy", "Pharmacy"], ["public-health", "Public Health"], ["allied-health", "Allied Health"], ["healthcare-administration", "Healthcare Administration"], ["clinical-data-health-informatics", "Clinical Data & Health Informatics"], ["medical-research", "Medical Research"], ["health-policy", "Health Policy"], ["rehabilitation-sciences", "Rehabilitation Sciences"]
  ]),
  createUniversityCareerField("psychology-behavioural-sciences", "Psychology & Behavioural Sciences", ["Research methods", "Ethics", "Behavioural analysis"], [
    ["clinical-psychology", "Clinical Psychology", ["Psychological assessment", "Ethics", "Evidence-based practice", "Communication"]], ["counselling-psychology", "Counselling Psychology"], ["organisational-psychology", "Organisational Psychology", ["Behavioural analysis", "Workplace research", "People data", "Communication"]], ["educational-psychology", "Educational Psychology"], ["cognitive-psychology-neuroscience", "Cognitive Psychology & Neuroscience"], ["behavioural-science", "Behavioural Science"], ["human-factors", "Human Factors"], ["psychology-research", "Psychology Research"], ["consumer-behaviour", "Consumer Behaviour"], ["people-analytics", "People Analytics"]
  ]),
  createUniversityCareerField("law-government-social-sciences", "Law, Government & Social Sciences", ["Research", "Policy analysis", "Professional writing"], [
    ["corporate-commercial-law", "Corporate & Commercial Law"], ["criminal-law", "Criminal Law"], ["international-law", "International Law"], ["public-policy", "Public Policy"], ["government-civil-service", "Government & Civil Service"], ["international-relations", "International Relations"], ["political-research", "Political Research"], ["sociology", "Sociology"], ["social-policy", "Social Policy"], ["non-profit-development", "Non-profit & Development"]
  ]),
  createUniversityCareerField("education-research", "Education & Research", ["Learning design", "Research methods", "Communication"], [
    ["teaching", "Teaching"], ["higher-education", "Higher Education"], ["curriculum-design", "Curriculum Design"], ["education-technology", "Education Technology"], ["academic-research", "Academic Research"], ["research-administration", "Research Administration"], ["learning-development", "Learning & Development"], ["education-policy", "Education Policy"], ["student-services", "Student Services"]
  ]),
  createUniversityCareerField("design-media-communications", "Design, Media & Communications", ["Creative practice", "Audience understanding", "Communication"], [
    ["graphic-visual-design", "Graphic & Visual Design"], ["ui-ux-design", "UI/UX Design"], ["media-production", "Media Production"], ["journalism", "Journalism"], ["public-relations", "Public Relations"], ["corporate-communications", "Corporate Communications"], ["advertising", "Advertising"], ["content-strategy", "Content Strategy"], ["film-animation", "Film & Animation"], ["creative-technology", "Creative Technology"]
  ]),
  createUniversityCareerField("environment-energy-sustainability", "Environment, Energy & Sustainability", ["Systems thinking", "Environmental analysis", "Stakeholder communication"], [
    ["renewable-energy", "Renewable Energy"], ["environmental-science", "Environmental Science"], ["sustainability-consulting", "Sustainability Consulting"], ["environmental-engineering", "Environmental Engineering"], ["energy-management", "Energy Management"], ["climate-policy", "Climate Policy"], ["esg-sustainable-finance", "ESG & Sustainable Finance"], ["conservation", "Conservation"], ["urban-planning", "Urban Planning"]
  ]),
  createUniversityCareerField("other-interdisciplinary", "Other / Interdisciplinary", ["Research", "Systems thinking", "Communication"], [
    ["interdisciplinary-research", "Interdisciplinary Research"], ["social-entrepreneurship", "Social Entrepreneurship"], ["technology-consulting", "Technology Consulting"], ["scientific-communication", "Scientific Communication"], ["public-interest-technology", "Public Interest Technology"], ["custom-career-track", "Custom career track", ["Applied learning", "Research", "Communication"], { isCustom: true, reason: "Use a specific custom track when your pathway combines disciplines not represented above." }]
  ])
];

const universityProgrammeCareerSuggestions = [
  { pattern: /computer engineering/i, fields: ["computing-information-technology", "engineering-manufacturing", "data-ai-mathematics"], tracks: ["computer-engineering", "software-engineering", "robotics-automation", "data-engineering"] },
  { pattern: /computer science|information technology|software/i, fields: ["computing-information-technology", "data-ai-mathematics"], tracks: ["software-engineering", "web-mobile-development", "data-analytics", "cybersecurity"] },
  { pattern: /accounting|actuarial/i, fields: ["accounting-professional-services", "finance-economics"], tracks: ["audit-assurance", "financial-accounting", "taxation", "risk-management", "investment-banking"] },
  { pattern: /finance|economics|banking/i, fields: ["finance-economics", "accounting-professional-services"], tracks: ["investment-banking", "equity-research", "risk-management", "quantitative-finance", "fintech"] },
  { pattern: /biology|biomedical|biochemistry|life science/i, fields: ["biology-chemistry-life-sciences", "healthcare-medicine", "environment-energy-sustainability"], tracks: ["biotechnology", "bioinformatics", "clinical-research", "medical-research", "environmental-biology"] },
  { pattern: /psychology/i, fields: ["psychology-behavioural-sciences", "management-marketing-entrepreneurship", "education-research"], tracks: ["clinical-psychology", "organisational-psychology", "consumer-behaviour", "educational-psychology"] },
  { pattern: /marketing|business|management/i, fields: ["management-marketing-entrepreneurship", "finance-economics"], tracks: ["marketing-brand-management", "digital-marketing-growth", "management-consulting", "business-development"] }
];

let universityTrackWarning = "";

state.isStudentDemoSample = state.studentProfile.profileMeta?.mode === "sample";

const profileUi = {
  activeStage: "basics",
  activeDomainId: "technology-digital",
  activeBroadGroupId: "computer-technology",
  activeBrowserView: "field",
  activeSignalType: "professionalSkills",
  searchQuery: "",
  domainSearchQuery: "",
  showAllSignals: false,
  recommendationVisibleLimit: 12,
  searchVisibleLimit: 36,
  domainComboboxOpen: false,
  domainActiveIndex: 0,
  searchDebounceId: 0,
  searchVersion: 0,
  browseModalOpen: false,
  browseSearchQuery: "",
  browseDomainId: "",
  browseDomainIds: [],
  browseSignalType: "",
  browseVisibleLimit: 48,
  selectedSheetOpen: false,
  sampleModalOpen: false,
  suggestionsHidden: false,
  lastOverlayTrigger: null
};

function $(selector) {
  return document.querySelector(selector);
}

function $all(selector) {
  return Array.from(document.querySelectorAll(selector));
}

function init() {
  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }
  const roleModal = $("#roleModal");
  if (roleModal) document.body.appendChild(roleModal);
  const sampleProfileModal = $("#sampleProfileModal");
  if (sampleProfileModal) document.body.appendChild(sampleProfileModal);
  bindNavigation();
  bindPortalSelection();
  bindStudentForm();
  bindPersistenceActions();
  bindLivingPortfolio();
  bindCareerTrajectoryCoach();
  bindUniversityDemo();
  bindMarketplaceFilters();
  bindMarketplaceModeControls();
  bindMarketplacePagination();
  resetProfileUiForProfile(state.studentProfile);
  hydrateForms();
  const requestedView = normalizeViewName(new URLSearchParams(window.location.search).get("view") || "");
  let initialView = state.activePortal ? portalDefaultViews[state.activePortal] : "landing";
  if (requestedView && requestedView !== "landing") {
    const requestedPortal = state.activePortal || getPortalForView(requestedView);
    if (requestedPortal && !state.activePortal) {
      state.activePortal = requestedPortal;
      localStorage.setItem(storageKeys.activePortal, requestedPortal);
    }
    initialView = requestedPortal && !isViewAllowedForPortal(requestedView, requestedPortal)
      ? portalDefaultViews[requestedPortal]
      : requestedView;
  }
  state.currentView = ["landing", "student", "marketplace", "employer", "university"].includes(initialView) ? initialView : "landing";
  renderAll();
  setView(state.currentView);
  window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "auto" }));
}

function getDefaultStudentProfile() {
  return {
    name: "",
    email: "",
    phone: "",
    linkedinUrl: "",
    githubUrl: "",
    portfolioUrl: "",
    university: "",
    educationLevel: "",
    degreeId: "",
    degree: "",
    customEducationMajor: "",
    year: "",
    targetSector: "",
    targetIndustry: "",
    customTargetIndustry: "",
    careerStage: "",
    workEligibility: "Not specified",
    preferredLocation: "",
    location: "",
    targetRole: "",
    workMode: "Not sure yet",
    experienceLength: "",
    careerPreferences: {
      careerStages: [],
      targetBroadAreas: [],
      targetDomains: [],
      targetIndustries: [],
      targetRoles: [],
      preferredLocations: [],
      workPreferences: []
    },
    capabilities: {
      professionalSkills: [],
      toolsAndPlatforms: [],
      coreSkills: [],
      languages: []
    },
    credentials: [],
    achievements: [],
    portfolioEvidence: [],
    customProfileSignals: [],
    otherCareerInterestText: "",
    otherCredentialText: "",
    otherCredentialIssuer: "",
    evidence: "",
    summary: "",
    profileMeta: { mode: "blank" }
  };
}

function getSampleStudentProfiles() {
  const sample = (id, label, description, values) => normalizeStudentProfile({
    ...getDefaultStudentProfile(),
    ...values,
    profileMeta: { mode: "sample", sampleId: id, sampleLabel: label, isDemonstration: true }
  });
  return [
    sample("computer-science-student", "Computer Science student", "Year 2 student exploring software and data roles with a small technical skill set.", {
      educationLevel: "bachelors",
      degreeId: "bachelors-computer-science",
      degree: "Computer Science",
      year: "Year 2",
      careerStage: "Still studying",
      experienceLength: "0-6 months",
      careerPreferences: {
        careerStages: ["Still studying"],
        targetBroadAreas: ["computer-technology", "data-mathematics-ai"],
        targetDomains: ["technology-digital", "data-ai-analytics"],
        targetIndustries: [], targetRoles: [], preferredLocations: [], workPreferences: ["Not sure yet"]
      },
      capabilities: {
        professionalSkills: ["Python", "Java", "SQL"],
        toolsAndPlatforms: ["Git"], coreSkills: [], languages: []
      },
      achievements: [{ id: "achievement:icpc-demo", label: "ICPC example (demo)", type: "achievement", organiser: "ICPC", level: "University", result: "Participant", year: "2026", description: "Demonstration record only." }]
    }),
    sample("accounting-graduate", "Accounting graduate", "Recent graduate exploring audit and financial analysis with accounting fundamentals.", {
      educationLevel: "bachelors",
      degreeId: "bachelors-accounting-finance",
      degree: "Accounting and Finance",
      year: "Graduated 2026",
      careerStage: "Recent graduate",
      experienceLength: "0-6 months",
      careerPreferences: {
        careerStages: ["Recent graduate"], targetBroadAreas: ["accounting-finance-business"],
        targetDomains: ["finance-accounting-banking", "business-consulting-operations"],
        targetIndustries: [], targetRoles: [], preferredLocations: [], workPreferences: ["Not sure yet"]
      },
      capabilities: {
        professionalSkills: ["Financial accounting", "IFRS"],
        toolsAndPlatforms: ["Microsoft Excel"], coreSkills: [], languages: []
      },
      credentials: [{ id: "credential:acca-demo", label: "ACCA example (demo)", type: "credential", issuer: "ACCA", year: "2026", description: "Demonstration record only." }],
      achievements: [{ id: "achievement:cfa-research-demo", label: "CFA Institute Research Challenge example (demo)", type: "achievement", organiser: "CFA Institute", level: "University", result: "Participant", year: "2026", description: "Demonstration record only." }]
    }),
    sample("biology-student", "Biology student", "Final-year student exploring laboratory and research roles with practical science signals.", {
      educationLevel: "bachelors",
      degreeId: "bachelors-biological-sciences",
      degree: "Biological Sciences",
      year: "Final year",
      careerStage: "Final-year student",
      experienceLength: "0-6 months",
      careerPreferences: {
        careerStages: ["Final-year student"], targetBroadAreas: ["biology-healthcare-life-sciences", "education-research"],
        targetDomains: ["healthcare-life-sciences", "education-research"],
        targetIndustries: [], targetRoles: [], preferredLocations: [], workPreferences: ["Not sure yet"]
      },
      capabilities: {
        professionalSkills: ["PCR", "Microscopy", "Biostatistics"],
        toolsAndPlatforms: [], coreSkills: [], languages: []
      },
      achievements: [{ id: "achievement:igem-demo", label: "iGEM example (demo)", type: "achievement", organiser: "iGEM Foundation", level: "International", result: "Participant", year: "2026", description: "Demonstration record only." }]
    })
  ];
}

function getExampleNavigatorProfile() {
  return getSampleStudentProfiles()[0];
}

function loadSavedStudentProfile() {
  const saved = readJsonFromStorage(storageKeys.studentProfile);
  const savedLivingProfile = readJsonFromStorage(storageKeys.livingPortfolioProfile) || {};
  const migratedProfileFields = Object.fromEntries(Object.entries({
    name: savedLivingProfile.fullName,
    email: savedLivingProfile.email,
    phone: savedLivingProfile.phone,
    linkedinUrl: savedLivingProfile.linkedinUrl,
    githubUrl: savedLivingProfile.githubUrl,
    portfolioUrl: savedLivingProfile.portfolioUrl,
    university: savedLivingProfile.university,
    degree: savedLivingProfile.degree,
    year: savedLivingProfile.year,
    location: savedLivingProfile.location,
    targetRole: savedLivingProfile.targetRole,
    summary: savedLivingProfile.summary,
    evidence: savedLivingProfile.summary
  }).filter(([, value]) => value));
  const hasMigratedProfile = Object.keys(migratedProfileFields).length > 0;
  const profile = saved
    ? {
      ...getDefaultStudentProfile(),
      ...migratedProfileFields,
      ...saved,
      ...(Object.hasOwn(saved, "capabilities") ? {} : { capabilities: undefined }),
      profileMeta: saved.profileMeta || { mode: "user" }
    }
    : hasMigratedProfile
      ? { ...getDefaultStudentProfile(), ...migratedProfileFields, profileMeta: { mode: "user" } }
      : getDefaultStudentProfile();
  return normalizeStudentProfile(profile);
}

function getDefaultLivingPortfolioProfile() {
  const profile = loadSavedStudentProfile();
  return {
    fullName: profile.name || "",
    email: profile.email || "",
    phone: profile.phone || "",
    linkedinUrl: profile.linkedinUrl || "",
    githubUrl: profile.githubUrl || "",
    portfolioUrl: profile.portfolioUrl || "",
    university: profile.university || "",
    degree: profile.degree || "",
    year: profile.year || "",
    location: profile.location || "",
    summary: profile.summary || profile.evidence || "",
    targetRole: profile.targetRole || ""
  };
}

function loadSavedLivingPortfolioProfile() {
  const saved = readJsonFromStorage(storageKeys.livingPortfolioProfile);
  return normalizeLivingPortfolioProfile(saved ? { ...getDefaultLivingPortfolioProfile(), ...saved } : getDefaultLivingPortfolioProfile());
}

function loadSavedLivingPortfolioEvidence() {
  const saved = readJsonFromStorage(storageKeys.livingPortfolioEvidence);
  if (Array.isArray(saved)) return saved.map(normalizeLivingEvidenceItem);
  const savedProfile = readJsonFromStorage(storageKeys.studentProfile);
  if (savedProfile && Array.isArray(savedProfile.experience)) {
    return savedProfile.experience.map(normalizeLivingEvidenceItem);
  }
  return [];
}

function loadSavedLivingPortfolioGeneratedCv() {
  const saved = localStorage.getItem(storageKeys.livingPortfolioGeneratedCv) || "";
  if (/PROOF NOTE|evidence entered/i.test(saved)) return "";
  if (saved && !/Professional Summary[\s\S]*Experience, projects, and achievements/i.test(saved)) return "";
  return saved;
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
    targetRole: profile?.targetRole || ""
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
  return profile;
}

function persistStudentProfile() {
  localStorage.setItem(storageKeys.studentProfile, JSON.stringify(getPersistableStudentProfile(state.studentProfile)));
  state.hasSavedStudentProfile = true;
}

function uniqueStrings(values) {
  const list = Array.isArray(values) ? values : [values];
  return [...new Set(
    list
      .flatMap((value) => Array.isArray(value) ? value : [value])
      .map((value) => String(value || "").trim())
      .filter(Boolean)
  )];
}

function normalizeSignalRecord(item, fallbackType = "") {
  if (!item) return null;
  if (typeof item === "string") {
    const label = item.trim();
    return label ? { id: `${fallbackType || "signal"}:${slugify(label)}`, label, type: fallbackType } : null;
  }
  const label = String(item.label || item.name || item.title || "").trim();
  if (!label) return null;
  return {
    id: item.id || `${item.type || fallbackType || "signal"}:${slugify(label)}`,
    label,
    type: item.type || fallbackType,
    category: item.category || fallbackType,
    domainId: item.domainId || "",
    issuer: item.issuer || item.issuingOrganisation || "",
    issueYear: item.issueYear || item.year || "",
    expiryYear: item.expiryYear || "",
    credentialId: item.credentialId || item.credentialID || "",
    organiser: item.organiser || item.organizer || "",
    level: item.level || "",
    result: item.result || "",
    year: item.year || "",
    description: item.description || "",
    evidenceLink: item.evidenceLink || item.evidence || item.proof || "",
    isCustom: Boolean(item.isCustom)
  };
}

function normalizeSignalRecords(items, fallbackType = "") {
  return (Array.isArray(items) ? items : parseDelimitedList(items))
    .map((item) => normalizeSignalRecord(item, fallbackType))
    .filter(Boolean)
    .filter((item, index, list) => list.findIndex((candidate) => normalizeText(candidate.label) === normalizeText(item.label) && candidate.type === item.type) === index);
}

function normalizeLanguageRecords(items) {
  return (Array.isArray(items) ? items : parseDelimitedList(items))
    .map((item) => {
      if (typeof item === "string") {
        return { label: item.trim(), proficiency: "Professional working proficiency" };
      }
      return {
        label: String(item?.label || item?.name || "").trim(),
        proficiency: item?.proficiency || "Professional working proficiency"
      };
    })
    .filter((item) => item.label)
    .filter((item, index, list) => list.findIndex((candidate) => normalizeText(candidate.label) === normalizeText(item.label)) === index);
}

function getAllCareerDomainOptions() {
  return [...profileDomainSpecialOptions, ...profileTaxonomy.map(({ id, label, description }) => ({ id, label, description }))];
}

function getBroadCareerGroup(groupId) {
  return broadCareerGroups.find((group) => group.id === groupId) || broadCareerGroups[0];
}

function getBroadGroupForDomain(domainId) {
  return broadCareerGroups.find((group) => group.internalDomains.includes(domainId));
}

function getBroadGroupSignalTypes(tabId = profileUi.activeSignalType) {
  return profileSignalTypeTabs.find((tab) => tab.id === tabId)?.types || [tabId];
}

function isLanguagesBrowserView() {
  return profileUi.activeBrowserView === profileLanguagesBrowserId;
}

function getProfileFieldBrowserItems() {
  return [
    { id: profileLanguagesBrowserId, label: "Languages", view: profileLanguagesBrowserId },
    ...broadCareerGroups.map((group) => ({ id: group.id, label: group.label, view: "field" }))
  ];
}

function setProfileFieldBrowserView(itemId) {
  profileUi.activeBrowserView = itemId === profileLanguagesBrowserId ? profileLanguagesBrowserId : "field";
  if (profileUi.activeBrowserView === "field") {
    const group = getBroadCareerGroup(itemId);
    profileUi.activeBroadGroupId = group.id;
    profileUi.activeDomainId = group.internalDomains[0];
  }
  profileUi.recommendationVisibleLimit = 12;
  profileUi.searchQuery = "";
  if ($("#profileGlobalSearch")) $("#profileGlobalSearch").value = "";
  renderProfileSignalSelector();
}

function getSelectedTargetBroadAreas(profile = state.studentProfile) {
  const existing = uniqueStrings(profile.careerPreferences?.targetBroadAreas || profile.targetBroadAreas || []);
  const mapped = getSelectedTargetDomains(profile)
    .map((domainId) => getBroadGroupForDomain(domainId)?.id)
    .filter(Boolean);
  return uniqueStrings([...existing, ...mapped]);
}

function getInternalDomainsForBroadAreas(areaIds) {
  return uniqueStrings(areaIds.flatMap((areaId) => broadCareerGroups.find((group) => group.id === areaId)?.internalDomains || []));
}

function getDomainById(domainId) {
  return profileTaxonomy.find((domain) => domain.id === domainId) || profileTaxonomy[0];
}

function getTaxonomyItemsForDomain(domain, key) {
  const baseItems = domain?.[key] || [];
  if (key === "coreSkills") return profileCoreSkills;
  if (key === "achievements") return uniqueStrings([...baseItems, ...profileAchievementExamples, "Other achievement"]);
  if (key === "credentials") return uniqueStrings([...baseItems, "Other credential or licence"]);
  return uniqueStrings(baseItems);
}

function getAllTaxonomySignals() {
  if (allTaxonomySignalCache) return allTaxonomySignalCache;
  const domainSignals = profileTaxonomy.flatMap((domain) => [
    ...getTaxonomyItemsForDomain(domain, "professionalSkills").map((label) => ({ label, type: "professionalSkills", domainId: domain.id, domainLabel: domain.label })),
    ...getTaxonomyItemsForDomain(domain, "toolsAndPlatforms").map((label) => ({ label, type: "toolsAndPlatforms", domainId: domain.id, domainLabel: domain.label })),
    ...getTaxonomyItemsForDomain(domain, "credentials").map((label) => ({ label, type: "credentials", domainId: domain.id, domainLabel: domain.label })),
    ...getTaxonomyItemsForDomain(domain, "achievements").map((label) => ({ label, type: "achievements", domainId: domain.id, domainLabel: domain.label }))
  ]);
  const globalSignals = [
    ...profileCoreSkills.map((label) => ({ label, type: "coreSkills", domainId: "core", domainLabel: "Core skills" })),
    ...profileLanguageOptions.map((label) => ({ label, type: "languages", domainId: "languages", domainLabel: "Languages" }))
  ];
  const combinedSignals = new Map();
  [...domainSignals, ...globalSignals].forEach((signal) => {
    const key = `${signal.type}:${normalizeText(signal.label)}`;
    const existing = combinedSignals.get(key);
    if (existing) {
      existing.domainIds = uniqueStrings([...(existing.domainIds || []), signal.domainId]);
      existing.domainLabels = uniqueStrings([...(existing.domainLabels || []), signal.domainLabel]);
      return;
    }
    combinedSignals.set(key, {
      ...signal,
      domainIds: [signal.domainId],
      domainLabels: [signal.domainLabel]
    });
  });
  allTaxonomySignalCache = Array.from(combinedSignals.values()).map((signal) => ({
    ...signal,
    id: createProfileSignalId(signal.type, signal.label),
    searchText: normalizeText([signal.label, ...(signal.domainLabels || []), profileSignalCategoryLabels[signal.type]].join(" "))
  }));
  return allTaxonomySignalCache;
}

function findSignalCategory(label) {
  const normalized = normalizeText(label);
  const signal = getAllTaxonomySignals().find((item) => normalizeText(item.label) === normalized);
  if (signal) return signal.type;
  if (profileCoreSkills.some((item) => normalizeText(item) === normalized)) return "coreSkills";
  return "professionalSkills";
}

function createProfileSignalId(type, label) {
  const encodedLabel = encodeURIComponent(normalizeText(label))
    .toLowerCase()
    .replace(/%/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${type}:${encodedLabel || slugify(label) || "signal"}`;
}

function getCredentialSignalLabels() {
  if (credentialSignalLabelCache) return credentialSignalLabelCache;
  credentialSignalLabelCache = uniqueStrings(
    getAllTaxonomySignals()
      .filter((signal) => signal.type === "credentials")
      .map((signal) => signal.label)
  );
  return credentialSignalLabelCache;
}

function isAchievementLabel(label) {
  const normalized = normalizeText(label);
  return profileAchievementExamples.some((item) => normalizeText(item) === normalized) || /award|winner|finalist|competition|hackathon|scholarship|dean|published|poster|moot|debate|olympiad|kaggle|datathon/.test(normalized);
}

function getProfileSignalLabels(profile, key) {
  if (key === "credentials") return normalizeSignalRecords(profile.credentials, "credential").map((item) => item.label);
  if (key === "achievements") return normalizeSignalRecords(profile.achievements, "achievement").map((item) => item.label);
  if (key === "portfolioEvidence") return normalizeSignalRecords(profile.portfolioEvidence, "portfolioEvidence").map((item) => item.label);
  if (key === "languages") return normalizeLanguageRecords(profile.capabilities?.languages || profile.languages).map((item) => item.label);
  return uniqueStrings(profile.capabilities?.[key] || []);
}

function addUniqueSignalLabel(items, label) {
  return uniqueStrings([...(items || []), label]);
}

function removeSignalLabel(items, label) {
  return uniqueStrings(items || []).filter((item) => normalizeText(item) !== normalizeText(label));
}

function normalizeProfileSignalType(type) {
  const aliases = {
    credential: "credentials",
    achievement: "achievements",
    language: "languages",
    skill: "professionalSkills",
    tool: "toolsAndPlatforms",
    portfolio: "portfolioEvidence"
  };
  return aliases[type] || type;
}

function isSelectableProfileSignalType(type) {
  return selectableProfileSignalTypes.includes(normalizeProfileSignalType(type));
}

function isSupportedCustomProfileSignalType(type) {
  const normalizedType = normalizeProfileSignalType(type);
  return isSelectableProfileSignalType(normalizedType) || normalizedType === "portfolioEvidence";
}

function getCustomProfileSignalRecords(profile = state.studentProfile) {
  return normalizeSignalRecords(profile.customProfileSignals || [], "custom");
}

function hasCustomProfileSignal(profile, type, label) {
  const normalizedType = normalizeProfileSignalType(type);
  const normalizedLabel = normalizeText(label);
  return getCustomProfileSignalRecords(profile).some((item) => {
    const itemType = normalizeProfileSignalType(item.category || item.type);
    return itemType === normalizedType && normalizeText(item.label) === normalizedLabel;
  });
}

function setBrowseCustomSignalMessage(message, tone = "neutral") {
  const element = $("#browseCustomSignalMessage");
  if (!element) return;
  element.textContent = message;
  element.dataset.tone = tone;
}

function createCredentialRecord(label, domainId = "", extra = {}) {
  return {
    id: `credential:${slugify(label)}:${slugify(domainId || "general")}`,
    label,
    type: "credential",
    domainId,
    ...extra
  };
}

function createAchievementRecord(label, extra = {}) {
  return {
    id: `achievement:${slugify(label)}:${Date.now().toString(36)}`,
    label,
    type: "achievement",
    ...extra
  };
}

function createPortfolioEvidenceRecord(label, extra = {}) {
  return {
    id: `portfolio:${slugify(label)}:${Date.now().toString(36)}`,
    label,
    type: "portfolioEvidence",
    ...extra
  };
}

function addCustomProfileSignalToState(type, label, extra = {}) {
  const normalizedType = normalizeProfileSignalType(type);
  const profile = state.studentProfile;
  const capabilities = structuredClone(profile.capabilities || normalizeProfileCapabilities(profile));
  let credentials = normalizeSignalRecords(profile.credentials || [], "credential");
  let achievements = normalizeSignalRecords(profile.achievements || [], "achievement");
  let portfolioEvidence = normalizeSignalRecords(profile.portfolioEvidence || [], "portfolioEvidence");
  const customProfileSignals = getCustomProfileSignalRecords(profile);
  const customRecord = normalizeSignalRecord({
    label,
    type: normalizedType,
    category: normalizedType,
    description: extra.description || "",
    evidenceLink: extra.evidenceLink || "",
    isCustom: true
  }, normalizedType);

  if (normalizedType === "professionalSkills" || normalizedType === "toolsAndPlatforms" || normalizedType === "coreSkills") {
    capabilities[normalizedType] = addUniqueSignalLabel(capabilities[normalizedType] || [], label);
  } else if (normalizedType === "credentials") {
    credentials = normalizeSignalRecords([...credentials, createCredentialRecord(label, "", { ...extra, isCustom: true })], "credential");
  } else if (normalizedType === "achievements") {
    achievements = normalizeSignalRecords([...achievements, createAchievementRecord(label, { ...extra, isCustom: true })], "achievement");
  } else if (normalizedType === "portfolioEvidence") {
    portfolioEvidence = normalizeSignalRecords([...portfolioEvidence, createPortfolioEvidenceRecord(label, { ...extra, isCustom: true })], "portfolioEvidence");
  } else if (normalizedType === "languages") {
    capabilities.languages = normalizeLanguageRecords([...(capabilities.languages || []), {
      label,
      proficiency: extra.proficiency || "Professional working proficiency"
    }]);
  }

  state.studentProfile = normalizeStudentProfile({
    ...profile,
    capabilities,
    credentials,
    achievements,
    portfolioEvidence,
    customProfileSignals: hasCustomProfileSignal(profile, normalizedType, label) || !customRecord
      ? customProfileSignals
      : [...customProfileSignals, customRecord]
  });
}

function normalizeCareerPreferences(profile, targetIndustry) {
  const existing = profile.careerPreferences || {};
  const legacyTargetDomains = uniqueStrings([
    ...(existing.targetDomains || []),
    ...(profile.targetDomains || []),
    ...(Array.isArray(profile.selectedCareerInterests) ? profile.selectedCareerInterests.filter((item) => profileTaxonomy.some((domain) => domain.id === item)) : [])
  ]);
  const mappedBroadAreas = legacyTargetDomains.map((domainId) => getBroadGroupForDomain(domainId)?.id).filter(Boolean);
  const targetBroadAreas = uniqueStrings([...(existing.targetBroadAreas || []), ...(profile.targetBroadAreas || []), ...mappedBroadAreas]);
  const hasExplicitBroadAreas = Array.isArray(existing.targetBroadAreas) || Array.isArray(profile.targetBroadAreas);
  const targetDomains = hasExplicitBroadAreas ? getInternalDomainsForBroadAreas(targetBroadAreas) : legacyTargetDomains;
  return {
    careerStages: uniqueStrings(existing.careerStages || profile.careerStage || []),
    targetBroadAreas,
    targetDomains,
    customBroadArea: existing.customBroadArea || profile.customCareerAreaText || "",
    targetIndustries: targetIndustry ? [targetIndustry] : uniqueStrings(existing.targetIndustries || []),
    targetRoles: profile.targetRole ? [profile.targetRole] : [],
    preferredLocations: uniqueStrings([...(existing.preferredLocations || []), profile.preferredLocation || profile.location].filter(Boolean)),
    workPreferences: uniqueStrings([...(existing.workPreferences || []), profile.workMode].filter(Boolean))
  };
}

function normalizeProfileCapabilities(profile) {
  const existing = profile.capabilities || {};
  const hasStructuredProfessionalSkills = Object.hasOwn(existing, "professionalSkills");
  const hasStructuredTools = Object.hasOwn(existing, "toolsAndPlatforms");
  const hasStructuredCoreSkills = Object.hasOwn(existing, "coreSkills");
  const hasStructuredLanguages = Object.hasOwn(existing, "languages");
  const professionalSkills = uniqueStrings(existing.professionalSkills || []);
  const toolsAndPlatforms = uniqueStrings(existing.toolsAndPlatforms || []);
  const coreSkills = uniqueStrings(existing.coreSkills || []);
  const languages = normalizeLanguageRecords(existing.languages || []);

  const legacySkills = uniqueStrings([
    ...(Array.isArray(profile.selectedSkills) ? profile.selectedSkills : parseDelimitedList(profile.selectedSkills)),
    ...(Array.isArray(profile.skills) ? profile.skills : parseDelimitedList(profile.skills))
  ]);

  legacySkills.forEach((skill) => {
    const category = findSignalCategory(skill);
    if (category === "toolsAndPlatforms" && !hasStructuredTools) toolsAndPlatforms.push(skill);
    else if (category === "coreSkills" && !hasStructuredCoreSkills) coreSkills.push(skill);
    else if (category === "languages" && !hasStructuredLanguages) languages.push({ label: skill, proficiency: "Professional working proficiency" });
    else if (category === "professionalSkills" && !hasStructuredProfessionalSkills) professionalSkills.push(skill);
  });

  if (!hasStructuredLanguages) languages.push(...normalizeLanguageRecords(profile.languages || []));

  return {
    professionalSkills: uniqueStrings(professionalSkills),
    toolsAndPlatforms: uniqueStrings(toolsAndPlatforms),
    coreSkills: uniqueStrings(coreSkills),
    languages: normalizeLanguageRecords(languages)
  };
}

function normalizeProfileCredentials(profile) {
  if (profile.credentials) {
    return normalizeSignalRecords(profile.credentials, "credential");
  }
  const legacyCredentials = uniqueStrings([
    ...(Array.isArray(profile.selectedCredentials) ? profile.selectedCredentials : parseDelimitedList(profile.selectedCredentials)),
    ...(Array.isArray(profile.certificates) ? profile.certificates : parseDelimitedList(profile.certificates))
  ])
    .filter((label) => !isAchievementLabel(label))
    .map((label) => createCredentialRecord(label));
  return normalizeSignalRecords(legacyCredentials, "credential");
}

function normalizeProfileAchievements(profile) {
  if (profile.achievements) {
    return normalizeSignalRecords(profile.achievements, "achievement");
  }
  const legacyAchievements = uniqueStrings([
    ...(Array.isArray(profile.selectedCredentials) ? profile.selectedCredentials : parseDelimitedList(profile.selectedCredentials)),
    ...(Array.isArray(profile.certificates) ? profile.certificates : parseDelimitedList(profile.certificates))
  ])
    .filter(isAchievementLabel)
    .map((label) => createAchievementRecord(label));
  return normalizeSignalRecords(legacyAchievements, "achievement");
}

function getFlatSelectedSkills(capabilities) {
  return uniqueStrings([
    ...(capabilities.professionalSkills || []),
    ...(capabilities.toolsAndPlatforms || []),
    ...(capabilities.coreSkills || [])
  ]);
}

function getFlatCredentials(credentials) {
  return normalizeSignalRecords(credentials, "credential").map((item) => item.label);
}

function getFlatCareerInterests(profile, careerPreferences) {
  const targetDomains = careerPreferences.targetDomains || [];
  const broadAreas = (careerPreferences.targetBroadAreas || [])
    .filter((areaId) => broadCareerGroups.some((group) => group.id === areaId))
    .map(getTargetDomainLabel);
  return uniqueStrings([
    ...targetDomains,
    ...targetDomains.map(getTargetDomainLabel),
    ...broadAreas,
    careerPreferences.customBroadArea,
    ...(careerPreferences.targetIndustries || []),
    ...(Array.isArray(profile.selectedCareerInterests) ? profile.selectedCareerInterests : parseDelimitedList(profile.selectedCareerInterests)),
    ...(Array.isArray(profile.careerInterests) ? profile.careerInterests : parseDelimitedList(profile.careerInterests))
  ]);
}

function normalizeStudentProfile(profile) {
  const educationLevel = profile.educationLevel || getEducationLevelForDegree(profile.degreeId, profile.degree);
  const degreeId = profile.degreeId || getDegreeIdFromLabel(profile.degree, educationLevel);
  const degree = getDegreeById(degreeId);
  const targetIndustry = profile.targetIndustry || profile.targetSector || "";
  const capabilities = normalizeProfileCapabilities(profile);
  const credentials = normalizeProfileCredentials(profile);
  const achievements = normalizeProfileAchievements(profile);
  const portfolioEvidence = normalizeSignalRecords(profile.portfolioEvidence || [], "portfolioEvidence");
  const careerPreferences = normalizeCareerPreferences(profile, targetIndustry);
  const selectedSkills = getFlatSelectedSkills(capabilities);
  const selectedCredentials = getFlatCredentials(credentials);
  const selectedCareerInterests = getFlatCareerInterests(profile, careerPreferences);
  const preferredLocation = profile.preferredLocation || careerPreferences.preferredLocations[0] || profile.location || "";
  const careerStage = profile.careerStage || careerPreferences.careerStages[0] || "";
  const workEligibility = profile.workEligibility || "Not specified";
  const profileMeta = {
    mode: profile.profileMeta?.mode || "user",
    ...(profile.profileMeta || {})
  };

  return {
    ...profile,
    name: profile.name || "",
    email: profile.email || "",
    phone: profile.phone || "",
    linkedinUrl: profile.linkedinUrl || "",
    githubUrl: profile.githubUrl || "",
    portfolioUrl: profile.portfolioUrl || "",
    university: profile.university || "",
    educationLevel,
    degreeId,
    degree: degree?.label || profile.degree || "",
    customEducationMajor: profile.customEducationMajor || "",
    year: profile.year || "",
    targetIndustry,
    targetSector: targetIndustry,
    customTargetIndustry: profile.customTargetIndustry || "",
    careerStage,
    workEligibility,
    preferredLocation,
    profileBasics: {
      ...(profile.profileBasics || {}),
      fullName: profile.name || profile.profileBasics?.fullName || "",
      email: profile.email || profile.profileBasics?.email || "",
      currentLocation: profile.location || profile.profileBasics?.currentLocation || "",
      careerStage,
      workEligibility,
      preferredWorkArrangement: profile.workMode || profile.profileBasics?.preferredWorkArrangement || "Not sure yet",
      phone: profile.phone || profile.profileBasics?.phone || "",
      linkedinUrl: profile.linkedinUrl || profile.profileBasics?.linkedinUrl || "",
      githubUrl: profile.githubUrl || profile.profileBasics?.githubUrl || "",
      portfolioUrl: profile.portfolioUrl || profile.profileBasics?.portfolioUrl || ""
    },
    education: {
      ...(profile.education || {}),
      university: profile.university || profile.education?.university || "",
      educationLevel,
      degreeId,
      degree: degree?.label || profile.degree || profile.education?.degree || "",
      year: profile.year || profile.education?.year || "",
      experienceLength: profile.experienceLength || profile.education?.experienceLength || ""
    },
    careerPreferences,
    capabilities,
    credentials,
    achievements,
    portfolioEvidence,
    experience: Array.isArray(profile.experience) ? profile.experience.map(normalizeLivingEvidenceItem) : [],
    profileMeta,
    customProfileSignals: normalizeSignalRecords(profile.customProfileSignals || [], "custom"),
    selectedSkills,
    skills: selectedSkills,
    selectedCredentials,
    certificates: selectedCredentials,
    otherCredentialText: profile.otherCredentialText || "",
    otherCredentialIssuer: profile.otherCredentialIssuer || "",
    experienceLength: profile.experienceLength || "",
    selectedCareerInterests,
    careerInterests: selectedCareerInterests,
    otherCareerInterestText: profile.otherCareerInterestText || "",
    workMode: profile.workMode || "Not sure yet",
    location: profile.location || "",
    preferredLocations: careerPreferences.preferredLocations,
    targetRole: profile.targetRole || "",
    evidence: profile.evidence || profile.summary || "",
    summary: profile.summary || profile.evidence || ""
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
  const broadDomains = profileTaxonomy.map((domain) => domain.label);
  const exploratory = ["Not sure yet", "Explore multiple directions"];
  return degree ? uniqueStrings([...exploratory, ...degree.relatedIndustries, ...broadDomains, "Other / unrelated pivot"]) : exploratory;
}

function getResolvedIndustry(profile) {
  if (profile.targetIndustry === "Other / unrelated pivot") {
    return profile.customTargetIndustry || "Other / custom industry";
  }
  if (profile.targetIndustry === "Not sure yet" || profile.targetIndustry === "Explore multiple directions") {
    const firstDomain = getSelectedTargetDomains(profile).find((domainId) => profileTaxonomy.some((domain) => domain.id === domainId));
    return firstDomain ? getTargetDomainLabel(firstDomain) : profile.targetIndustry;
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

function readSavedPortalChoice() {
  const savedPortal = localStorage.getItem(storageKeys.activePortal) || "";
  return Object.hasOwn(portalDefaultViews, savedPortal) ? savedPortal : "";
}

function getPortalForView(view) {
  if (view === "employer") return "employer";
  if (view === "university") return "university";
  if (view === "student" || view === "marketplace") return "candidate";
  return "";
}

function isViewAllowedForPortal(view, portal) {
  if (!view || view === "landing") return false;
  return portalViewRules[portal]?.has(view) || false;
}

function openRoleModal() {
  const modal = $("#roleModal");
  if (!modal) return;
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  window.setTimeout(() => modal.querySelector("[data-role-select]")?.focus(), 0);
}

function closeRoleModal() {
  const modal = $("#roleModal");
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
}

function selectPortal(portal) {
  if (!Object.hasOwn(portalDefaultViews, portal)) return;
  state.activePortal = portal;
  state.activeNavTarget = "";
  localStorage.setItem(storageKeys.activePortal, portal);
  closeRoleModal();
  setView(portalDefaultViews[portal]);
}

function exitPortal() {
  state.activePortal = "";
  state.activeNavTarget = "";
  localStorage.removeItem(storageKeys.activePortal);
  closeRoleModal();
  setView("landing");
}

function updatePortalShell() {
  document.body.classList.toggle("is-public-landing", state.currentView === "landing");
  document.body.classList.toggle("has-active-portal", Boolean(state.activePortal) && state.currentView !== "landing");
  ["candidate", "employer", "university"].forEach((portal) => {
    document.body.classList.toggle(`portal-${portal}`, state.activePortal === portal && state.currentView !== "landing");
  });

  const brandSubtitle = $(".brand span");
  if (brandSubtitle) {
    const subtitles = {
      candidate: "Candidate portal",
      employer: "Employer portal",
      university: "University portal"
    };
    brandSubtitle.textContent = subtitles[state.activePortal] || "Career workspace";
  }

  const navLabels = {
    landing: "Home",
    student: state.activePortal === "candidate" ? "Career Profile" : "Candidate",
    marketplace: state.activePortal === "candidate" ? "Job Market" : "Market",
    employer: state.activePortal === "employer" ? "Talent Console" : "Employers",
    university: state.activePortal === "university" ? "University OS" : "Universities"
  };

  $all(".nav-item").forEach((button) => {
    const view = button.dataset.view;
    const label = button.querySelector("strong");
    if (label && navLabels[view] && !button.dataset.navScope) label.textContent = navLabels[view];
    const scope = button.dataset.navScope || "";
    const shouldHide = state.currentView !== "landing" && (
      scope === "public" ||
      (state.activePortal && scope && scope !== state.activePortal) ||
      (!scope && state.activePortal && !isViewAllowedForPortal(view, state.activePortal))
    );
    button.classList.toggle("is-hidden-nav", shouldHide);
  });
}

function bindNavigation() {
  $all("[data-view]").forEach((button) => {
    button.addEventListener("click", () => jumpToView(button.dataset.view, button.dataset.scrollTarget));
  });

  $all("[data-view-jump]").forEach((button) => {
    button.addEventListener("click", () => jumpToView(button.dataset.viewJump, button.dataset.scrollTarget));
  });
}

function bindPortalSelection() {
  $all("[data-role-modal-open]").forEach((button) => {
    button.addEventListener("click", openRoleModal);
  });

  $all("[data-role-modal-close]").forEach((button) => {
    button.addEventListener("click", closeRoleModal);
  });

  $all("[data-role-select]").forEach((button) => {
    button.addEventListener("click", () => selectPortal(button.dataset.roleSelect));
  });

  $all("[data-portal-exit]").forEach((button) => {
    button.addEventListener("click", exitPortal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeRoleModal();
  });
}

function jumpToView(view, scrollTargetId) {
  view = normalizeViewName(view);
  if (scrollTargetId === "livingPortfolioPanel") {
    setProfileStage("experience");
    scrollTargetId = "careerNavigatorProfilePanel";
  }
  state.activeNavTarget = scrollTargetId || "";
  if (view !== "landing" && !state.activePortal) {
    const inferredPortal = getPortalForView(view);
    if (inferredPortal) {
      state.activePortal = inferredPortal;
      localStorage.setItem(storageKeys.activePortal, inferredPortal);
    }
  }
  setView(view);
  if (scrollTargetId) {
    window.setTimeout(() => scrollToTarget(scrollTargetId), 0);
  }
}

function scrollToTarget(targetId) {
  let finalTargetId = targetId;
  if (targetId === "livingPortfolioPanel") {
    setProfileStage("experience");
    finalTargetId = "careerNavigatorProfilePanel";
  }
  const target = $(`#${finalTargetId}`);
  if (!target) return;
  target.scrollIntoView({ behavior: "smooth", block: "start" });
}

function bindUniversityDemo() {
  const careerField = $("#universityCareerField");
  if (careerField) careerField.addEventListener("change", handleUniversityCareerFieldChange);

  const careerTrack = $("#universityCareerTrack");
  if (careerTrack) careerTrack.addEventListener("change", () => {
    universityTrackWarning = "";
    renderUniversityDemo();
  });

  const customCareerTrack = $("#universityCustomCareerTrack");
  if (customCareerTrack) customCareerTrack.addEventListener("input", renderUniversityPlannerViews);

  ["#universityDataset", "#universityStudentYear", "#universityLearningGoal"].forEach((selector) => {
    const control = $(selector);
    if (control) control.addEventListener("change", renderUniversityDemo);
  });

  const programme = $("#universityProgramme");
  if (programme) programme.addEventListener("change", handleUniversityProgrammeChange);

  const universitySearch = $("#universitySearch");
  if (universitySearch) {
    universitySearch.addEventListener("focus", () => {
      universitySearch.select();
      openUniversityCombobox();
    });
    universitySearch.addEventListener("input", () => {
      openUniversityCombobox();
      renderUniversitySearchResults();
    });
    universitySearch.addEventListener("keydown", handleUniversitySearchKeydown);
  }

  const comboToggle = $("#universityComboToggle");
  if (comboToggle) {
    comboToggle.addEventListener("click", () => {
      const combo = $("#universityCombobox");
      if (combo?.classList.contains("is-open")) {
        closeUniversityCombobox(true);
      } else {
        openUniversityCombobox();
        $("#universitySearch")?.focus();
      }
    });
  }

  const universityCombobox = $("#universityCombobox");
  if (universityCombobox) {
    universityCombobox.addEventListener("focusout", () => {
      window.setTimeout(() => {
        if (!universityCombobox.contains(document.activeElement)) closeUniversityCombobox(true);
      }, 0);
    });
  }

  const searchResults = $("#universitySearchResults");
  if (searchResults) {
    searchResults.addEventListener("click", (event) => {
      const button = event.target.closest("[data-university-select]");
      if (!button) return;
      selectUniversityCatalog(button.dataset.universitySelect);
    });
    searchResults.addEventListener("keydown", handleUniversityResultsKeydown);
  }

  document.addEventListener("click", (event) => {
    const combo = $("#universityCombobox");
    if (combo && !combo.contains(event.target)) closeUniversityCombobox(true);
  });
}

function getDefaultMarketFilters() {
  return {
    keyword: "",
    company: "",
    careerFamily: "",
    industry: "",
    location: "",
    state: "",
    workMode: "",
    employmentType: "",
    level: "",
    stage: "",
    source: "",
    datePosted: "",
    verificationStatus: "",
    sort: "newest"
  };
}

function bindMarketplaceFilters() {
  const filterBindings = [
    ["#marketKeywordFilter", "keyword", "input"],
    ["#marketCompanyFilter", "company", "input"],
    ["#marketCareerFamilyFilter", "careerFamily", "change"],
    ["#marketIndustryFilter", "industry", "change"],
    ["#marketLocationFilter", "location", "change"],
    ["#marketStateFilter", "state", "change"],
    ["#marketWorkModeFilter", "workMode", "change"],
    ["#marketEmploymentTypeFilter", "employmentType", "change"],
    ["#marketLevelFilter", "level", "change"],
    ["#marketStageFilter", "stage", "change"],
    ["#marketSourceFilter", "source", "change"],
    ["#marketDatePostedFilter", "datePosted", "change"],
    ["#marketVerificationFilter", "verificationStatus", "change"],
    ["#marketSortFilter", "sort", "change"]
  ];

  filterBindings.forEach(([selector, key, eventName]) => {
    const element = $(selector);
    if (!element) return;
    element.addEventListener(eventName, () => {
      state.marketFilters = {
        ...state.marketFilters,
        [key]: element.value
      };
      state.marketCurrentPage = 1;
      renderOpportunityMarketplace();
    });
  });
}

function bindMarketplaceModeControls() {
  $all("[data-market-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextMode = button.dataset.marketMode === "match" ? "match" : "all";
      state.marketMode = nextMode;
      state.marketFilters = {
        ...state.marketFilters,
        sort: nextMode === "match" ? "fit" : "newest"
      };
      state.marketCurrentPage = 1;
      renderOpportunityMarketplace();
    });
  });
}

function bindMarketplacePagination() {
  const pagination = $("#marketPagination");
  if (!pagination) return;
  pagination.addEventListener("click", (event) => {
    const button = event.target.closest("[data-market-page]");
    if (!button || button.disabled) return;
    state.marketCurrentPage = Number(button.dataset.marketPage) || 1;
    renderOpportunityMarketplace();
    $("#opportunityCards")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

function setView(view) {
  const previousView = state.currentView;
  view = normalizeViewName(view);
  if (view !== "student") {
    state.activeNavTarget = "";
  }
  if (view !== "landing") {
    const nextPortal = state.activePortal || getPortalForView(view);
    if (nextPortal && !isViewAllowedForPortal(view, nextPortal)) {
      view = portalDefaultViews[nextPortal];
    }
    if (nextPortal && !state.activePortal) {
      state.activePortal = nextPortal;
      localStorage.setItem(storageKeys.activePortal, nextPortal);
    }
  }
  state.currentView = view;
  if (view !== previousView) {
    window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "auto" }));
  }
  $all(".view").forEach((section) => section.classList.remove("is-active"));
  const targetView = $(`#view-${view}`);
  if (targetView) targetView.classList.add("is-active");

  $all(".nav-item").forEach((button) => {
    const target = button.dataset.scrollTarget || "";
    let isActive = button.dataset.view === view;
    if (view === "student" && state.activePortal === "candidate") {
      const preferredTarget = state.activeNavTarget || "careerNavigatorProfilePanel";
      isActive = button.dataset.view === "student" && target === preferredTarget;
    } else if (target) {
      isActive = false;
    }
    button.classList.toggle("is-active", isActive);
  });
  updatePortalShell();

  if (view === "landing") {
    renderLandingStats();
  }
  if (view === "student") {
    renderStudentPortal();
  }
  if (view === "marketplace") {
    ensureMarketJobsLoaded();
    renderOpportunityMarketplace();
  }
  if (view === "employer") {
    ensureMarketJobsLoaded();
    renderEmployerProofView();
  }
  if (view === "university") {
    renderUniversityDemo();
  }
}

function bindProfileStageControls() {
  $("#profileStageProgress")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-profile-stage]");
    if (!button) return;
    setProfileStage(button.dataset.profileStage);
  });
  $all("[data-profile-next]").forEach((button) => {
    button.addEventListener("click", () => {
      syncStudentProfileFromForm({ renderControls: true });
      localStorage.setItem(storageKeys.studentProfile, JSON.stringify(getPersistableStudentProfile(state.studentProfile)));
      state.hasSavedStudentProfile = true;
      setProfileStage(button.dataset.profileNext);
    });
  });

  $all("[data-profile-back]").forEach((button) => {
    button.addEventListener("click", () => {
      syncStudentProfileFromForm({ renderControls: true });
      localStorage.setItem(storageKeys.studentProfile, JSON.stringify(getPersistableStudentProfile(state.studentProfile)));
      state.hasSavedStudentProfile = true;
      setProfileStage(button.dataset.profileBack);
    });
  });
}

function setProfileStage(stage) {
  const allowedStages = ["basics", "direction", "signals", "experience", "preview"];
  profileUi.activeStage = allowedStages.includes(stage) ? stage : "basics";
  $all("[data-profile-stage]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.profileStage === profileUi.activeStage);
  });
  $all("[data-profile-stage-panel]").forEach((panel) => {
    panel.classList.toggle("is-active", panel.dataset.profileStagePanel === profileUi.activeStage);
  });
  if (profileUi.activeStage === "signals") {
    renderProfileSignalSelector();
  }
  if (profileUi.activeStage === "experience") {
    renderLivingPortfolio();
  }
  if (profileUi.activeStage === "preview") {
    renderCvPreviewStage();
  }
  $("#careerNavigatorProfilePanel")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function setBodyScrollLocked(isLocked) {
  document.body.classList.toggle("is-profile-overlay-open", isLocked);
  document.body.style.overflow = isLocked ? "hidden" : "";
}

function closeProfileOverlays() {
  closeTargetDomainCombobox();
  closeBrowseSignalsModal();
  closeSelectedSignalsSheet();
  closeSampleProfileModal();
}

function hasMeaningfulStudentProfile(profile = state.studentProfile) {
  return Boolean(
    profile.name
    || profile.email
    || profile.university
    || profile.degree
    || profile.targetRole
    || profile.evidence
    || getSelectedTargetBroadAreas(profile).length
    || getSelectedProfileSignalCount(profile)
  );
}

function renderProfileSetupControls() {
  const mode = state.studentProfile.profileMeta?.mode || "user";
  const status = $("#profileSetupStatus");
  const sampleLabel = state.studentProfile.profileMeta?.sampleLabel || "Sample";
  if (status) {
    status.textContent = mode === "sample"
      ? `${sampleLabel} loaded as demonstration data.`
      : mode === "blank"
        ? "Blank profile ready. Add only the information that belongs to you."
        : "Your profile is ready to continue and save locally.";
  }
  $("#continueSavedProfile")?.classList.toggle("is-hidden", !state.hasSavedStudentProfile);
  $("#resetSavedProfile")?.classList.toggle("is-hidden", !state.hasSavedStudentProfile && !hasMeaningfulStudentProfile());
  $("#clearSampleProfile")?.classList.toggle("is-hidden", mode !== "sample");
  $("#studentDemoBadge")?.classList.toggle("is-hidden", mode !== "sample");
}

function renderSampleProfileModal() {
  const modal = $("#sampleProfileModal");
  const options = $("#sampleProfileOptions");
  if (!modal || !options) return;
  modal.classList.toggle("is-open", profileUi.sampleModalOpen);
  modal.setAttribute("aria-hidden", profileUi.sampleModalOpen ? "false" : "true");
  if (!profileUi.sampleModalOpen) return;
  options.innerHTML = getSampleStudentProfiles().map((profile) => `
    <article class="sample-profile-card">
      <span class="demo-badge">Demonstration data</span>
      <h4>${escapeHtml(profile.profileMeta.sampleLabel)}</h4>
      <p>${escapeHtml(profile.profileMeta.sampleId === "computer-science-student"
        ? "Computer Science · Year 2 · exploring software and data roles"
        : profile.profileMeta.sampleId === "accounting-graduate"
          ? "Accounting and Finance · recent graduate · exploring audit and analysis"
          : "Biological Sciences · final year · exploring laboratory and research roles")}</p>
      <div class="sample-signal-preview">${getSelectedProfileSignalRecords(profile).slice(0, 5).map((signal) => `<span>${escapeHtml(signal.label)}</span>`).join("")}</div>
      <button class="primary-action" data-load-sample-profile="${escapeHtml(profile.profileMeta.sampleId)}" type="button">Load sample</button>
    </article>
  `).join("");
}

function openSampleProfileModal(trigger = null) {
  profileUi.lastOverlayTrigger = trigger || document.activeElement;
  profileUi.sampleModalOpen = true;
  setBodyScrollLocked(true);
  renderSampleProfileModal();
  window.requestAnimationFrame(() => $("#sampleProfileOptions [data-load-sample-profile]")?.focus());
}

function closeSampleProfileModal() {
  if (!profileUi.sampleModalOpen) return;
  profileUi.sampleModalOpen = false;
  renderSampleProfileModal();
  setBodyScrollLocked(profileUi.browseModalOpen || profileUi.selectedSheetOpen);
  const trigger = profileUi.lastOverlayTrigger;
  if (trigger && typeof trigger.focus === "function") trigger.focus();
}

function resetProfileUiForProfile(profile) {
  const firstArea = getSelectedTargetBroadAreas(profile).find((areaId) => broadCareerGroups.some((group) => group.id === areaId));
  profileUi.activeBroadGroupId = firstArea || "computer-technology";
  profileUi.activeDomainId = getBroadCareerGroup(profileUi.activeBroadGroupId).internalDomains[0];
  profileUi.activeBrowserView = "field";
  profileUi.activeSignalType = "professionalSkills";
  profileUi.searchQuery = "";
  profileUi.searchVisibleLimit = 36;
  profileUi.recommendationVisibleLimit = 12;
  profileUi.suggestionsHidden = false;
  const search = $("#profileGlobalSearch");
  if (search) search.value = "";
}

function applyCandidateProfile(profile, message) {
  state.studentProfile = normalizeStudentProfile(profile);
  state.isStudentDemoSample = state.studentProfile.profileMeta?.mode === "sample";
  state.editedDemoFields = new Set();
  resetProfileUiForProfile(state.studentProfile);
  hydrateStudentForm();
  clearGeneratedLivingCv();
  renderStudentProfileControls();
  renderStudentPortal();
  renderOpportunityMarketplace();
  renderEmployerProofView();
  renderLandingStats();
  if (message) showSaveMessage("studentSaveMessage", message);
}

function startBlankCandidateProfile({ removeSaved = false } = {}) {
  if (hasMeaningfulStudentProfile() && !window.confirm("Replace the current profile form with a blank profile? Unsaved changes will be lost.")) return;
  if (removeSaved) {
    localStorage.removeItem(storageKeys.studentProfile);
    state.hasSavedStudentProfile = false;
  }
  applyCandidateProfile(getDefaultStudentProfile(), "Blank profile ready.");
}

function loadCandidateSample(sampleId) {
  if (hasMeaningfulStudentProfile() && !window.confirm("Load this demonstration profile? It will replace the current unsaved form data.")) return;
  const sample = getSampleStudentProfiles().find((profile) => profile.profileMeta.sampleId === sampleId);
  if (!sample) return;
  closeSampleProfileModal();
  applyCandidateProfile(sample, "Sample profile loaded. This is demonstration data.");
}

function getSelectedProfileSignalCount(profile = state.studentProfile) {
  return [
    ...getProfileSignalLabels(profile, "professionalSkills"),
    ...getProfileSignalLabels(profile, "toolsAndPlatforms"),
    ...getProfileSignalLabels(profile, "coreSkills"),
    ...getProfileSignalLabels(profile, "languages"),
    ...getProfileSignalLabels(profile, "credentials"),
    ...getProfileSignalLabels(profile, "achievements"),
    ...getProfileSignalLabels(profile, "portfolioEvidence")
  ].length;
}

function refreshProfileSignalUi() {
  renderProfileSignalSelector();
  renderBrowseSignalsModal();
}

function populateCareerStageOptions() {
  const select = $("#studentCareerStage");
  if (!select) return;
  select.innerHTML = [
    `<option value="">Select current stage</option>`,
    ...careerStageOptions.map((stage) => `<option value="${escapeHtml(stage)}">${escapeHtml(stage)}</option>`)
  ].join("");
}

function populateProfileDatalists() {
  const roleList = $("#targetRoleOptions");
  if (roleList) {
    roleList.innerHTML = profileTargetRoleOptions.map((role) => `<option value="${escapeHtml(role)}"></option>`).join("");
  }
}

function populateProfileLanguageOptions() {
  const datalist = $("#languageOptions");
  if (datalist) {
    datalist.innerHTML = profileLanguageOptions.map((language) => `<option value="${escapeHtml(language)}"></option>`).join("");
  }
  const proficiencySelect = $("#profileLanguageProficiency");
  if (proficiencySelect) {
    proficiencySelect.innerHTML = profileLanguageProficiencyOptions.map((level) => `<option>${escapeHtml(level)}</option>`).join("");
    proficiencySelect.value = "Professional working proficiency";
  }
}

function getSelectedTargetDomains(profile = state.studentProfile) {
  return uniqueStrings(profile.careerPreferences?.targetDomains || profile.targetDomains || []);
}

function getTargetDomainLabel(domainId) {
  return broadCareerGroups.find((group) => group.id === domainId)?.label
    || careerAreaSpecialOptions.find((option) => option.id === domainId)?.label
    || getAllCareerDomainOptions().find((domain) => domain.id === domainId)?.label
    || domainId;
}

function renderTargetDomainSelector() {
  const chips = $("#targetDomainChips");
  const optionsContainer = $("#targetCareerAreaOptions");
  if (!chips || !optionsContainer) return;
  const selected = getSelectedTargetBroadAreas();
  const options = [...broadCareerGroups, ...careerAreaSpecialOptions];

  optionsContainer.innerHTML = options.map((option) => `
    <button class="career-area-option${selected.includes(option.id) ? " is-active" : ""}" data-target-domain="${escapeHtml(option.id)}" type="button" aria-pressed="${selected.includes(option.id) ? "true" : "false"}">
      ${escapeHtml(option.label)}
    </button>
  `).join("");

  chips.innerHTML = selected.length
    ? selected.map((areaId) => `
      <button class="selected-mini-chip" data-remove-target-domain="${escapeHtml(areaId)}" type="button" aria-label="Remove ${escapeHtml(getTargetDomainLabel(areaId))}">
        ${escapeHtml(getTargetDomainLabel(areaId))}
        <span aria-hidden="true">&times;</span>
      </button>
    `).join("")
    : `<span class="empty-inline-note">No career area selected. You can still browse every field in the next step.</span>`;
  $("#customCareerAreaField")?.classList.toggle("is-hidden", !selected.includes("other-custom"));
}

function handleTargetDomainSearchKeydown(event) {
  const buttons = $all("#targetDomainSuggestions [data-target-domain]");
  if (event.key === "Escape") {
    event.preventDefault();
    closeTargetDomainCombobox();
    return;
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    if (!profileUi.domainComboboxOpen) openTargetDomainCombobox();
    const count = Math.max(1, buttons.length);
    profileUi.domainActiveIndex = event.key === "ArrowDown"
      ? (profileUi.domainActiveIndex + 1) % count
      : (profileUi.domainActiveIndex - 1 + count) % count;
    renderTargetDomainSelector();
    return;
  }
  if (event.key === "Enter") {
    const active = buttons[profileUi.domainActiveIndex] || buttons[0];
    if (active) {
      event.preventDefault();
      toggleTargetDomain(active.dataset.targetDomain);
    }
  }
}

function openTargetDomainCombobox() {
  profileUi.domainComboboxOpen = false;
}

function closeTargetDomainCombobox() {
  profileUi.domainComboboxOpen = false;
}

function toggleTargetDomain(areaId) {
  markStudentProfileEdited();
  const selected = getSelectedTargetBroadAreas();
  let nextAreas = selected.includes(areaId)
    ? selected.filter((item) => item !== areaId)
    : uniqueStrings([...selected, areaId]);
  if (areaId === "not-sure-yet" && !selected.includes(areaId)) nextAreas = ["not-sure-yet"];
  if (!careerAreaSpecialOptions.some((option) => option.id === areaId)) {
    nextAreas = nextAreas.filter((item) => item !== "not-sure-yet");
  }
  state.studentProfile = normalizeStudentProfile({
    ...state.studentProfile,
    careerPreferences: {
      ...(state.studentProfile.careerPreferences || {}),
      targetBroadAreas: nextAreas,
      targetDomains: getInternalDomainsForBroadAreas(nextAreas)
    }
  });
  renderTargetDomainSelector();
  renderProfileSignalSelector();
}

function removeTargetDomain(areaId) {
  markStudentProfileEdited();
  const nextAreas = getSelectedTargetBroadAreas().filter((item) => item !== areaId);
  state.studentProfile = normalizeStudentProfile({
    ...state.studentProfile,
    careerPreferences: {
      ...(state.studentProfile.careerPreferences || {}),
      targetBroadAreas: nextAreas,
      targetDomains: getInternalDomainsForBroadAreas(nextAreas)
    }
  });
  renderTargetDomainSelector();
  renderProfileSignalSelector();
}

function isProfileSignalSelected(type, label) {
  const normalizedType = normalizeProfileSignalType(type);
  if (normalizedType === "credentials") return getProfileSignalLabels(state.studentProfile, "credentials").some((item) => normalizeText(item) === normalizeText(label));
  if (normalizedType === "achievements") return getProfileSignalLabels(state.studentProfile, "achievements").some((item) => normalizeText(item) === normalizeText(label));
  if (normalizedType === "portfolioEvidence") return getProfileSignalLabels(state.studentProfile, "portfolioEvidence").some((item) => normalizeText(item) === normalizeText(label));
  if (normalizedType === "languages") return getProfileSignalLabels(state.studentProfile, "languages").some((item) => normalizeText(item) === normalizeText(label));
  return getProfileSignalLabels(state.studentProfile, normalizedType).some((item) => normalizeText(item) === normalizeText(label));
}

function getRecommendedSignalLimit(type) {
  if (type === "coreSkills") return 8;
  if (type === "credentials" || type === "achievements") return 6;
  return 10;
}

function groupProfileSignals(signals) {
  return signals.reduce((acc, signal) => {
    acc[signal.type] = acc[signal.type] || [];
    acc[signal.type].push(signal);
    return acc;
  }, {});
}

function getSignalByTypeAndLabel(type, label) {
  const normalized = normalizeText(label);
  return getAllTaxonomySignals().find((signal) => signal.type === type && normalizeText(signal.label) === normalized);
}

function getDomainRecommendationLabels(domainId) {
  const directRules = domainProfileRecommendationRules[domainId];
  if (directRules) return directRules;
  const domain = profileTaxonomy.find((item) => item.id === domainId);
  if (!domain) return {};
  return {
    professionalSkills: getTaxonomyItemsForDomain(domain, "professionalSkills").slice(0, 6),
    toolsAndPlatforms: getTaxonomyItemsForDomain(domain, "toolsAndPlatforms").slice(0, 4),
    credentials: getTaxonomyItemsForDomain(domain, "credentials").slice(0, 2),
    achievements: getTaxonomyItemsForDomain(domain, "achievements").slice(0, 1),
    coreSkills: ["Communication", "Problem solving"]
  };
}

function getTargetIndustryRecommendationDomainIds(profile) {
  const industryTexts = uniqueStrings([
    profile.targetIndustry,
    profile.customTargetIndustry,
    getResolvedIndustry(profile),
    ...(profile.careerPreferences?.targetIndustries || [])
  ]).filter((item) => !["not sure yet", "explore multiple directions", "other / custom industry"].includes(normalizeText(item)));

  return uniqueStrings(industryTexts.flatMap((text) => {
    const normalized = normalizeText(text);
    const directDomain = profileTaxonomy.find((domain) => {
      const domainLabel = normalizeText(domain.label);
      return domainLabel === normalized || domainLabel.includes(normalized) || normalized.includes(domainLabel);
    });
    if (directDomain) return [directDomain.id];
    return profileIndustryDomainRules
      .filter((rule) => rule.match.test(text))
      .map((rule) => rule.domainId);
  })).filter((domainId) => profileTaxonomy.some((domain) => domain.id === domainId));
}

function getCareerStageRecommendationLabels(profile) {
  const stage = normalizeText(profile.careerStage || profile.careerPreferences?.careerStages?.[0] || "");
  return careerStageProfileRecommendationRules[stage] || {};
}

function addRecommendationLabels(collection, labelsByType = {}, reason = "Recommended") {
  selectableProfileSignalTypes.forEach((type) => {
    (labelsByType[type] || []).forEach((label) => {
      const signal = getSignalByTypeAndLabel(type, label);
      if (!signal) return;
      const key = `${signal.type}:${normalizeText(signal.label)}`;
      if (!collection.has(key)) collection.set(key, { ...signal, reason });
    });
  });
}

function getSelectedProfileSignalRecords(profile = state.studentProfile) {
  const selected = [];
  selectableProfileSignalTypes.forEach((type) => {
    getProfileSignalLabels(profile, type).forEach((label) => {
      selected.push(getSignalByTypeAndLabel(type, label) || {
        label,
        type,
        domainId: "",
        domainLabel: profileSignalCategoryLabels[type] || "Custom profile signal",
        isCustom: true
      });
    });
  });
  return selected;
}

function getRecommendedProfileSignals(profile = state.studentProfile) {
  const roleText = normalizeText([
    profile.targetRole,
    ...(profile.careerPreferences?.targetRoles || [])
  ].join(" "));
  const targetDomains = getSelectedTargetDomains(profile).filter((domainId) => profileTaxonomy.some((domain) => domain.id === domainId));
  const industryDomains = getTargetIndustryRecommendationDomainIds(profile).filter((domainId) => !targetDomains.includes(domainId));
  const recommendations = new Map();
  const roleRule = roleProfileRecommendationRules.find((rule) => rule.match.test(roleText));
  const hasProfileContext = Boolean(
    roleText
    || targetDomains.length
    || profile.degree
    || profile.customEducationMajor
    || profile.careerStage
  );

  if (!hasProfileContext) return [];
  if (roleRule) addRecommendationLabels(recommendations, roleRule.signals, "Target-role match");
  targetDomains.forEach((domainId) => addRecommendationLabels(recommendations, getDomainRecommendationLabels(domainId), "Career-area match"));
  industryDomains.forEach((domainId) => addRecommendationLabels(recommendations, getDomainRecommendationLabels(domainId), "Target-industry match"));
  profileIndustryDomainRules
    .filter((rule) => rule.match.test(`${profile.degree || ""} ${profile.customEducationMajor || ""}`))
    .slice(0, 2)
    .forEach((rule) => addRecommendationLabels(recommendations, getDomainRecommendationLabels(rule.domainId), "Degree match"));
  addRecommendationLabels(recommendations, getCareerStageRecommendationLabels(profile), "Career-stage match");
  addRecommendationLabels(recommendations, commonProfileRecommendations, "Common core skills");
  return Array.from(recommendations.values());
}

function getSearchProfileSignals() {
  const query = normalizeText(profileUi.searchQuery);
  if (!query) return [];
  const allowedTypes = isLanguagesBrowserView() ? ["languages"] : getBroadGroupSignalTypes();
  return getAllTaxonomySignals()
    .filter((signal) => signal.searchText.includes(query))
    .filter((signal) => allowedTypes.includes(signal.type))
    .slice(0, Math.max(profileUi.searchVisibleLimit, 1));
}

function getSearchProfileSignalsTotalCount() {
  const query = normalizeText(profileUi.searchQuery);
  const allowedTypes = isLanguagesBrowserView() ? ["languages"] : getBroadGroupSignalTypes();
  return query ? getAllTaxonomySignals().filter((signal) => signal.searchText.includes(query) && allowedTypes.includes(signal.type)).length : 0;
}

function getVisibleRecommendedSignals() {
  if (isLanguagesBrowserView()) return [];
  return getRecommendedProfileSignals()
    .filter((signal) => getBroadGroupSignalTypes().includes(signal.type))
    .slice(0, 8);
}

function renderProfileCareerContext() {
  const profile = state.studentProfile;
  const context = $("#profileSuggestionsContext");
  if (!context) return;
  const areas = getSelectedTargetBroadAreas(profile)
    .filter((areaId) => broadCareerGroups.some((group) => group.id === areaId))
    .map(getTargetDomainLabel);
  const parts = uniqueStrings([profile.targetRole, ...areas, profile.degree, profile.careerStage]);
  context.textContent = parts.length
    ? `Based on ${parts.slice(0, 3).join(", ")}. Suggestions never limit what you can browse.`
    : "Browse any field or load a sample. No target role is assumed.";
}

function renderProfileSignalTabs() {
  const tabs = $("#profileSignalTabs");
  if (!tabs) return;
  const languagesView = isLanguagesBrowserView();
  tabs.classList.toggle("is-hidden", languagesView);
  tabs.setAttribute("aria-hidden", languagesView ? "true" : "false");
  if (languagesView) {
    tabs.innerHTML = "";
    return;
  }
  tabs.innerHTML = profileSignalTypeTabs.map(({ id, label, types }) => {
    const selectedCount = types.reduce((count, type) => count + getProfileSignalLabels(state.studentProfile, type).length, 0);
    return `
      <button class="${id === profileUi.activeSignalType ? "is-active" : ""}" data-profile-signal-tab="${escapeHtml(id)}" role="tab" aria-selected="${id === profileUi.activeSignalType ? "true" : "false"}" type="button">
        <span>${escapeHtml(label)}</span>
        ${selectedCount ? `<strong>${selectedCount}</strong>` : ""}
      </button>
    `;
  }).join("");
}

function renderProfileFieldBrowser() {
  const list = $("#profileFieldList");
  const select = $("#profileFieldSelect");
  const items = getProfileFieldBrowserItems();
  const selectedId = isLanguagesBrowserView() ? profileLanguagesBrowserId : profileUi.activeBroadGroupId;
  if (list) {
    list.innerHTML = items.map((item) => `
      <button class="${item.id === selectedId ? "is-active" : ""}" data-profile-browser-view="${escapeHtml(item.id)}" type="button">${escapeHtml(item.label)}</button>
    `).join("");
  }
  if (select) {
    select.innerHTML = items.map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.label)}</option>`).join("");
    select.value = selectedId;
  }
}

function renderProfileSuggestions() {
  const block = $("#profileSuggestionsBlock");
  const list = $("#profileSuggestionsList");
  if (!block || !list) return;
  if (isLanguagesBrowserView()) {
    block.classList.add("is-hidden");
    return;
  }
  block.classList.remove("is-hidden");
  block.classList.toggle("is-collapsed", profileUi.suggestionsHidden);
  const hideButton = $("#hideProfileSuggestions");
  if (hideButton) hideButton.textContent = profileUi.suggestionsHidden ? "Show suggestions" : "Hide suggestions";
  if (profileUi.suggestionsHidden) {
    list.innerHTML = "";
    $("#addAllProfileSuggestions")?.classList.add("is-hidden");
    return;
  }
  const suggestions = getRecommendedProfileSignals().slice(0, 8);
  list.innerHTML = suggestions.length
    ? renderProfileSignalCards(suggestions)
    : `<p class="profile-suggestions-empty">No tailored suggestions yet. Browse a field or load a sample profile.</p>`;
  $("#addAllProfileSuggestions")?.classList.toggle("is-hidden", !suggestions.some((signal) => !isProfileSignalSelected(signal.type, signal.label)));
}

function getActiveBroadGroupSignals() {
  if (isLanguagesBrowserView()) {
    return getAllTaxonomySignals().filter((signal) => signal.type === "languages");
  }
  const group = getBroadCareerGroup(profileUi.activeBroadGroupId);
  const allowedTypes = getBroadGroupSignalTypes();
  return getAllTaxonomySignals().filter((signal) => (
    allowedTypes.includes(signal.type)
    && ((signal.domainIds || [signal.domainId]).some((domainId) => group.internalDomains.includes(domainId)) || signal.domainId === "core")
  ));
}

function renderSignalCardMarkup(signal, selected, query, isBrowse = false) {
  const typeLabel = profileSignalCategoryLabels[signal.type] || signal.type;
  const attributeName = isBrowse ? "data-browse-signal" : "data-profile-signal";

  if (signal.type === "languages") {
    const record = normalizeLanguageRecords(state.studentProfile.capabilities?.languages || []).find((item) => normalizeText(item.label) === normalizeText(signal.label));
    const proficiency = record ? record.proficiency : "Professional working proficiency";
    return `
      <div class="profile-signal-option language-option-card${selected ? " is-active" : ""}" ${attributeName}="${escapeHtml(signal.label)}" data-signal-type="languages" data-signal-domain="${escapeHtml(signal.domainId || "")}" aria-pressed="${selected ? "true" : "false"}">
        <div class="language-card-clickable" style="cursor: pointer; display: flex; flex-direction: column; width: 100%; flex-grow: 1;">
          <strong>${highlightSearchMatch(signal.label, query)}</strong>
          <span>${escapeHtml(typeLabel)}${selected ? " · selected" : ""}</span>
        </div>
        ${selected ? `
          <select class="language-proficiency-inline-select" style="margin-top: 8px; width: 100%; font-size: 12px; padding: 4px; border-radius: 4px; border: 1px solid var(--border-color, #cbd5e1); background: #fff;" data-inline-language="${escapeHtml(signal.label)}">
            ${profileLanguageProficiencyOptions.map((level) => `<option value="${escapeHtml(level)}"${level === proficiency ? " selected" : ""}>${escapeHtml(level)}</option>`).join("")}
          </select>
        ` : ""}
      </div>
    `;
  }

  return `
    <button class="profile-signal-option${selected ? " is-active" : ""}" ${attributeName}="${escapeHtml(signal.label)}" data-signal-type="${escapeHtml(signal.type)}" data-signal-domain="${escapeHtml(signal.domainId || "")}" type="button" aria-pressed="${selected ? "true" : "false"}">
      <strong>${highlightSearchMatch(signal.label, query)}</strong>
      <span>${escapeHtml(typeLabel)}${selected ? " · selected" : ""}</span>
    </button>
  `;
}

function renderProfileSignalCards(signals, query = "") {
  return signals.map((signal) => {
    const selected = isProfileSignalSelected(signal.type, signal.label);
    return renderSignalCardMarkup(signal, selected, query, false);
  }).join("");
}

function renderProfileSignalSelector() {
  renderProfileCareerContext();
  renderProfileFieldBrowser();
  renderProfileSuggestions();
  renderProfileSignalTabs();
  const title = $("#profileActiveDomainTitle");
  const description = $("#profileActiveDomainDescription");
  const eyebrow = $("#profileActiveDomainEyebrow");
  const search = $("#profileGlobalSearch");
  const languagesView = isLanguagesBrowserView();
  const activeGroup = getBroadCareerGroup(profileUi.activeBroadGroupId);
  const activeTabLabel = profileSignalTypeTabs.find((tab) => tab.id === profileUi.activeSignalType)?.label || "Signals";
  if (search) {
    search.placeholder = languagesView ? "Search languages" : "Search this field: Python, Excel, ACCA, iGEM...";
    search.setAttribute("aria-label", languagesView ? "Search languages" : "Search profile signals in this field");
  }
  if (title) title.textContent = profileUi.searchQuery ? (languagesView ? "Language search results" : "Search results in this field") : (languagesView ? "Languages" : activeGroup.label);
  if (description) description.textContent = profileUi.searchQuery
    ? (languagesView ? "Search the language options available for your profile." : `Searching ${activeTabLabel.toLowerCase()} in ${activeGroup.label}. Clear search to return to this field.`)
    : (languagesView ? "Add the languages you can use and record your proficiency." : activeGroup.description);
  if (eyebrow) eyebrow.textContent = profileUi.searchQuery ? "Search" : (languagesView ? "Global profile category" : "Browse by field");

  const container = $("#profileSignalResults");
  if (!container) return;
  const moreButton = $("#profileSignalShowMore");
  const query = normalizeText(profileUi.searchQuery);

  if (query) {
    const results = getSearchProfileSignals();
    const total = getSearchProfileSignalsTotalCount();
    const grouped = groupProfileSignals(results);
    container.innerHTML = results.length
      ? Object.entries(grouped).map(([type, items]) => `
          <section class="profile-signal-group" data-signal-group="${escapeHtml(type)}">
            <div class="profile-signal-group-head">
              <h5>${escapeHtml(profileSignalCategoryLabels[type] || type)}</h5>
              <span>${items.length} shown</span>
            </div>
            <div class="profile-signal-grid">${renderProfileSignalCards(items, query)}</div>
          </section>
        `).join("")
      : `<div class="empty-state">No matching signal found. Add a custom item below if this is important evidence.</div>`;
    if (moreButton) {
      moreButton.textContent = `Show more${total > results.length ? ` (${total - results.length} more)` : ""}`;
      moreButton.classList.toggle("is-hidden", results.length >= total);
    }
    renderProfileSelectedTray();
    updateSkillCounts();
    return;
  }

  const fieldSignals = getActiveBroadGroupSignals();
  const fieldLabel = languagesView ? "Languages" : activeTabLabel;
  const visibleSignals = fieldSignals.slice(0, Math.max(profileUi.recommendationVisibleLimit, 1));
  container.innerHTML = visibleSignals.length
    ? `
      <section class="profile-signal-group" data-signal-group="${escapeHtml(languagesView ? "languages" : profileUi.activeSignalType)}">
        <div class="profile-signal-group-head">
          <h5>${escapeHtml(fieldLabel)}</h5>
          <span>${visibleSignals.length} of ${fieldSignals.length} shown</span>
        </div>
        <div class="profile-signal-grid">${renderProfileSignalCards(visibleSignals)}</div>
      </section>
    `
    : `<div class="empty-state">No ${escapeHtml(fieldLabel.toLowerCase())} are listed here yet. Use search or add a specific custom item.</div>`;
  if (moreButton) {
    moreButton.textContent = `Show more${fieldSignals.length > visibleSignals.length ? ` (${fieldSignals.length - visibleSignals.length} more)` : ""}`;
    moreButton.classList.toggle("is-hidden", visibleSignals.length >= fieldSignals.length);
  }

  renderProfileSelectedTray();
  updateSkillCounts();
}

function getBrowseSignalsResults() {
  const query = normalizeText(profileUi.browseSearchQuery);
  const domainIds = profileUi.browseDomainIds || [];
  const signalType = profileUi.browseSignalType;
  return getAllTaxonomySignals()
    .filter((signal) => !query || signal.searchText.includes(query))
    .filter((signal) => !domainIds.length || (signal.domainIds || [signal.domainId]).some((domainId) => domainIds.includes(domainId)) || signal.domainId === "core" || signal.domainId === "languages")
    .filter((signal) => !signalType || signal.type === signalType)
    .slice(0, Math.max(profileUi.browseVisibleLimit, 1));
}

function getBrowseSignalsTotalCount() {
  const query = normalizeText(profileUi.browseSearchQuery);
  const domainIds = profileUi.browseDomainIds || [];
  const signalType = profileUi.browseSignalType;
  return getAllTaxonomySignals()
    .filter((signal) => !query || signal.searchText.includes(query))
    .filter((signal) => !domainIds.length || (signal.domainIds || [signal.domainId]).some((domainId) => domainIds.includes(domainId)) || signal.domainId === "core" || signal.domainId === "languages")
    .filter((signal) => !signalType || signal.type === signalType)
    .length;
}

function renderBrowseSignalsModal() {
  const modal = $("#browseSignalsModal");
  if (!modal) return;
  modal.classList.toggle("is-open", profileUi.browseModalOpen);
  modal.setAttribute("aria-hidden", profileUi.browseModalOpen ? "false" : "true");
  if (!profileUi.browseModalOpen) return;

  const domainSelect = $("#browseSignalsDomain");
  if (domainSelect && !domainSelect.options.length) {
    domainSelect.innerHTML = [
      ...profileTaxonomy.map((domain) => `<option value="${escapeHtml(domain.id)}">${escapeHtml(domain.label)}</option>`)
    ].join("");
  }
  if (domainSelect) {
    Array.from(domainSelect.options).forEach((option) => {
      option.selected = (profileUi.browseDomainIds || []).includes(option.value);
    });
  }
  const typeSelect = $("#browseSignalsType");
  if (typeSelect) typeSelect.value = profileUi.browseSignalType;
  const searchInput = $("#browseSignalsSearch");
  if (searchInput && document.activeElement !== searchInput) searchInput.value = profileUi.browseSearchQuery;

  const results = getBrowseSignalsResults();
  const total = getBrowseSignalsTotalCount();
  const grouped = results.reduce((acc, signal) => {
    acc[signal.type] = acc[signal.type] || [];
    acc[signal.type].push(signal);
    return acc;
  }, {});
  const container = $("#browseSignalsResults");
  if (container) {
    container.innerHTML = results.length
      ? Object.entries(grouped).map(([type, items]) => `
          <section class="browse-result-group">
            <h4>${escapeHtml(profileSignalCategoryLabels[type] || type)}</h4>
            <div class="browse-result-grid">
              ${items.map((signal) => {
                const selected = isProfileSignalSelected(signal.type, signal.label);
                return renderSignalCardMarkup(signal, selected, normalizeText(profileUi.browseSearchQuery), true);
              }).join("")}
            </div>
          </section>
        `).join("")
      : `<div class="empty-state">No matching signals. Try another keyword, domain, or type.</div>`;
  }

  const count = $("#browseSignalsCount");
  const selectedCount = $("#browseSignalsSelectedCount");
  const more = $("#browseSignalsMore");
  if (count) count.textContent = `${Math.min(results.length, total)} of ${total} results shown`;
  if (selectedCount) selectedCount.textContent = `${getSelectedProfileSignalCount()} selected`;
  if (more) more.classList.toggle("is-hidden", results.length >= total);
}

function openBrowseSignalsModal(trigger = null) {
  profileUi.lastOverlayTrigger = trigger || document.activeElement;
  profileUi.browseModalOpen = true;
  profileUi.browseVisibleLimit = 48;
  setBrowseCustomSignalMessage("");
  closeTargetDomainCombobox();
  setBodyScrollLocked(true);
  renderBrowseSignalsModal();
  window.requestAnimationFrame(() => $("#browseSignalsSearch")?.focus());
}

function closeBrowseSignalsModal() {
  if (!profileUi.browseModalOpen) return;
  profileUi.browseModalOpen = false;
  renderBrowseSignalsModal();
  setBodyScrollLocked(profileUi.selectedSheetOpen);
  const trigger = profileUi.lastOverlayTrigger;
  if (trigger && typeof trigger.focus === "function") trigger.focus();
}

function handleProfileGlobalSearchKeydown(event) {
  if (event.key === "ArrowDown") {
    const first = $("#profileSignalResults [data-profile-signal]");
    if (first) {
      event.preventDefault();
      first.focus();
    }
  }
  if (event.key === "Enter") {
    const first = $("#profileSignalResults [data-profile-signal]");
    if (first) {
      event.preventDefault();
      toggleProfileSignal(first.dataset.signalType, first.dataset.profileSignal, first.dataset.signalDomain || "");
    }
  }
}

function toggleProfileSignal(type, label, domainId = "") {
  const normalizedType = normalizeProfileSignalType(type);
  if (!normalizedType || !label) return;
  if (normalizedType === "achievements" && requiresSpecificAchievementName(label)) {
    setProfileStage("signals");
    $("#achievementName")?.focus();
    showSaveMessage("studentSaveMessage", "Enter the specific competition or award name before adding it.");
    return;
  }
  markStudentProfileEdited();
  const profile = state.studentProfile;
  const capabilities = structuredClone(profile.capabilities || normalizeProfileCapabilities(profile));
  let credentials = normalizeSignalRecords(profile.credentials || [], "credential");
  let achievements = normalizeSignalRecords(profile.achievements || [], "achievement");
  let portfolioEvidence = normalizeSignalRecords(profile.portfolioEvidence || [], "portfolioEvidence");
  let customProfileSignals = getCustomProfileSignalRecords(profile);
  const wasSelected = isProfileSignalSelected(normalizedType, label);

  if (normalizedType === "professionalSkills" || normalizedType === "toolsAndPlatforms" || normalizedType === "coreSkills") {
    capabilities[normalizedType] = wasSelected
      ? removeSignalLabel(capabilities[normalizedType], label)
      : addUniqueSignalLabel(capabilities[normalizedType], label);
  } else if (normalizedType === "credentials") {
    credentials = wasSelected
      ? credentials.filter((item) => normalizeText(item.label) !== normalizeText(label))
      : [...credentials, createCredentialRecord(label, domainId)];
  } else if (normalizedType === "achievements") {
    achievements = wasSelected
      ? achievements.filter((item) => normalizeText(item.label) !== normalizeText(label))
      : [...achievements, createAchievementRecord(label, { domainId })];
  } else if (normalizedType === "portfolioEvidence") {
    portfolioEvidence = wasSelected
      ? portfolioEvidence.filter((item) => normalizeText(item.label) !== normalizeText(label))
      : [...portfolioEvidence, createPortfolioEvidenceRecord(label, { domainId })];
  } else if (normalizedType === "languages") {
    capabilities.languages = wasSelected
      ? normalizeLanguageRecords(capabilities.languages).filter((item) => normalizeText(item.label) !== normalizeText(label))
      : normalizeLanguageRecords([...(capabilities.languages || []), { label, proficiency: "Professional working proficiency" }]);
  }

  if (wasSelected) {
    customProfileSignals = customProfileSignals.filter((item) => {
      const itemType = normalizeProfileSignalType(item.category || item.type);
      return !(itemType === normalizedType && normalizeText(item.label) === normalizeText(label));
    });
  }

  state.studentProfile = normalizeStudentProfile({
    ...profile,
    capabilities,
    credentials,
    achievements,
    portfolioEvidence,
    customProfileSignals
  });
  persistStudentProfile();
  refreshProfileSignalUi();
}

function removeProfileSignal(type, label) {
  if (!type || !label) return;
  if (isProfileSignalSelected(type, label)) {
    toggleProfileSignal(type, label);
  }
}

function addBrowseCustomSignal() {
  const labelInput = $("#browseCustomSignalLabel");
  const type = normalizeProfileSignalType($("#browseCustomSignalType")?.value || "");
  const label = labelInput?.value.trim();
  setBrowseCustomSignalMessage("");
  if (!label) {
    setBrowseCustomSignalMessage("Add a label before adding a custom signal.", "error");
    return;
  }
  if (!isSelectableProfileSignalType(type)) {
    setBrowseCustomSignalMessage("Choose a signal type before adding a custom signal.", "error");
    return;
  }
  if (getSignalByTypeAndLabel(type, label)) {
    setBrowseCustomSignalMessage("That signal already exists in Browse all. Select the existing item instead.", "error");
    return;
  }
  if (isProfileSignalSelected(type, label) || hasCustomProfileSignal(state.studentProfile, type, label)) {
    setBrowseCustomSignalMessage("That signal is already selected.", "error");
    return;
  }
  addCustomProfileSignalToState(type, label);
  markStudentProfileEdited();
  if (labelInput) labelInput.value = "";
  setBrowseCustomSignalMessage("Custom signal added to your profile.", "success");
  refreshProfileSignalUi();
}

function getSelectedSignalReviewGroups(profile = state.studentProfile) {
  const toSimpleItems = (type, labels) => labels.map((label) => ({
    label,
    type,
    typeLabel: profileSignalCategoryLabels[type] || type
  }));
  const credentials = normalizeSignalRecords(profile.credentials || [], "credential").map((item) => ({
    ...item,
    type: "credentials",
    typeLabel: profileSignalCategoryLabels.credentials
  }));
  const achievements = normalizeSignalRecords(profile.achievements || [], "achievement").map((item) => ({
    ...item,
    type: "achievements",
    typeLabel: profileSignalCategoryLabels.achievements
  }));
  const portfolioEvidence = normalizeSignalRecords(profile.portfolioEvidence || [], "portfolioEvidence").map((item) => ({
    ...item,
    type: "portfolioEvidence",
    typeLabel: profileSignalCategoryLabels.portfolioEvidence
  }));

  return [
    {
      type: "professionalSkills",
      label: "Skills",
      items: [
        ...toSimpleItems("professionalSkills", getProfileSignalLabels(profile, "professionalSkills")),
        ...toSimpleItems("coreSkills", getProfileSignalLabels(profile, "coreSkills"))
      ]
    },
    { type: "toolsAndPlatforms", label: "Tools", items: toSimpleItems("toolsAndPlatforms", getProfileSignalLabels(profile, "toolsAndPlatforms")) },
    { type: "credentials", label: "Certifications and licences", items: credentials },
    { type: "achievements", label: "Competitions and awards", items: [...achievements, ...portfolioEvidence] },
    { type: "languages", label: "Languages", items: normalizeLanguageRecords(profile.capabilities?.languages || []).map((item) => ({
      ...item,
      type: "languages",
      typeLabel: profileSignalCategoryLabels.languages
    })) }
  ];
}

function renderSelectedSignalMeta(item) {
  const meta = uniqueStrings([
    item.issuer ? `Issuer: ${item.issuer}` : "",
    item.issueYear ? `Issued: ${item.issueYear}` : "",
    item.expiryYear ? `Expires: ${item.expiryYear}` : "",
    item.credentialId ? `ID: ${item.credentialId}` : "",
    item.organiser ? `Organiser: ${item.organiser}` : "",
    item.level ? `Level: ${item.level}` : "",
    item.result ? `Result: ${item.result}` : "",
    item.year ? `Year: ${item.year}` : "",
    item.description,
    item.evidenceLink ? "Evidence link saved" : ""
  ]).slice(0, 4);
  return meta.length
    ? `<div class="selected-review-meta">${meta.map((value) => `<span>${escapeHtml(value)}</span>`).join("")}</div>`
    : "";
}

function renderSelectedRecordEditor(item) {
  if (item.type !== "credentials" && item.type !== "achievements") return "";
  const isCredential = item.type === "credentials";
  const field = (name, label, value = "", inputType = "text") => `
    <label>${escapeHtml(label)}<input data-profile-record-field="${escapeHtml(name)}" type="${escapeHtml(inputType)}" value="${escapeHtml(value)}"></label>
  `;
  return `
    <details class="selected-record-editor" data-profile-record-type="${escapeHtml(item.type)}" data-profile-record-id="${escapeHtml(item.id)}">
      <summary>Edit details</summary>
      <div class="selected-record-grid">
        ${field("label", isCredential ? "Title" : "Exact event or award name", item.label)}
        ${isCredential
          ? field("issuer", "Issuing organisation", item.issuer)
          : field("organiser", "Organiser", item.organiser)}
        ${isCredential
          ? `${field("issueYear", "Issue year", item.issueYear || item.year, "number")}${field("expiryYear", "Expiry year", item.expiryYear, "number")}${field("credentialId", "Credential ID", item.credentialId)}`
          : `
            <label>Level<select data-profile-record-field="level">${["University", "Regional", "National", "International"].map((value) => `<option${value === item.level ? " selected" : ""}>${value}</option>`).join("")}</select></label>
            <label>Result<select data-profile-record-field="result">${["Participant", "Finalist", "Merit", "Runner-up", "Winner", "Recipient"].map((value) => `<option${value === item.result ? " selected" : ""}>${value}</option>`).join("")}</select></label>
            ${field("year", "Year", item.year, "number")}
          `}
        ${field("evidenceLink", "Evidence link", item.evidenceLink, "url")}
        ${!isCredential ? field("description", "Short description", item.description) : ""}
      </div>
    </details>
  `;
}

function renderProfileSelectedTray() {
  const tray = $("#profileSelectedTray");
  const sheetTray = $("#profileSelectedSheetTray");
  if (!tray && !sheetTray) return;
  const profile = state.studentProfile;
  const reviewGroups = getSelectedSignalReviewGroups(profile);
  const summaryCounts = [
    ["Skills", getProfileSignalLabels(profile, "professionalSkills").length + getProfileSignalLabels(profile, "coreSkills").length],
    ["Tools", getProfileSignalLabels(profile, "toolsAndPlatforms").length],
    ["Certifications", getProfileSignalLabels(profile, "credentials").length],
    ["Competitions and awards", getProfileSignalLabels(profile, "achievements").length + getProfileSignalLabels(profile, "portfolioEvidence").length],
    ["Languages", getProfileSignalLabels(profile, "languages").length]
  ].filter(([, count]) => count);
  const allItems = reviewGroups.flatMap((group) => group.items);
  const hasAny = allItems.length > 0;
  const selectedCount = getSelectedProfileSignalCount(profile);
  const mobileCount = $("#selectedSignalsMobileCount");
  if (mobileCount) mobileCount.textContent = `${selectedCount} signal${selectedCount === 1 ? "" : "s"} selected`;
  if (!hasAny) {
    const empty = `<div class="empty-state">No profile signals selected yet. Choose recommended items or search across all categories.</div>`;
    if (tray) tray.innerHTML = empty;
    if (sheetTray) sheetTray.innerHTML = empty;
    return;
  }
  const countHtml = summaryCounts
    .map(([label, count]) => `<span>${count} ${escapeHtml(label)}</span>`)
    .join("");
  const previewChips = allItems
    .slice(0, 5)
    .map((item) => `<span class="selected-preview-chip">${escapeHtml(item.label)}</span>`)
    .join("");
  const compactHtml = `
    <div class="selected-compact-summary">
      <strong>${selectedCount} profile signal${selectedCount === 1 ? "" : "s"} selected</strong>
      <div class="selected-count-breakdown">${countHtml}</div>
      <div class="selected-preview-list">${previewChips}</div>
      <button class="secondary-action" data-open-selected-review type="button">Review selected</button>
    </div>
  `;
  const reviewHtml = reviewGroups
    .filter((group) => group.items.length)
    .map((group) => `
      <div class="selected-signal-group">
        <span>${escapeHtml(group.label)}</span>
        <div class="selected-signal-list">
          ${group.items.map((item) => {
            const language = item.type === "languages" ? item : null;
            return `
              <div class="selected-review-item">
                <div>
                  <strong>${escapeHtml(item.label)}</strong>
                  <span>${escapeHtml(item.typeLabel || profileSignalCategoryLabels[item.type] || item.type)}</span>
                  ${renderSelectedSignalMeta(item)}
                  ${renderSelectedRecordEditor(item)}
                </div>
                ${language ? `
                  <select data-language-proficiency="${escapeHtml(item.label)}" aria-label="Set ${escapeHtml(item.label)} proficiency">
                    ${profileLanguageProficiencyOptions.map((level) => `<option value="${escapeHtml(level)}"${level === language.proficiency ? " selected" : ""}>${escapeHtml(level)}</option>`).join("")}
                  </select>
                ` : ""}
                <button data-remove-profile-signal="${escapeHtml(item.label)}" data-signal-type="${escapeHtml(item.type)}" type="button" aria-label="Remove ${escapeHtml(item.label)}">&times;</button>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `)
    .join("");
  if (tray) tray.innerHTML = compactHtml;
  if (sheetTray) sheetTray.innerHTML = reviewHtml;
}

function openSelectedSignalsSheet(trigger = null) {
  profileUi.lastOverlayTrigger = trigger || document.activeElement;
  profileUi.selectedSheetOpen = true;
  closeTargetDomainCombobox();
  setBodyScrollLocked(true);
  renderSelectedSignalsSheet();
  window.requestAnimationFrame(() => $("#closeSelectedSignalsSheet")?.focus());
}

function closeSelectedSignalsSheet() {
  if (!profileUi.selectedSheetOpen) return;
  profileUi.selectedSheetOpen = false;
  renderSelectedSignalsSheet();
  setBodyScrollLocked(profileUi.browseModalOpen);
  const trigger = profileUi.lastOverlayTrigger;
  if (trigger && typeof trigger.focus === "function") trigger.focus();
}

function renderSelectedSignalsSheet() {
  const sheet = $("#selectedSignalsSheet");
  if (!sheet) return;
  sheet.classList.toggle("is-open", profileUi.selectedSheetOpen);
  sheet.setAttribute("aria-hidden", profileUi.selectedSheetOpen ? "false" : "true");
  renderProfileSelectedTray();
}

function updateProfileLanguageProficiency(label, proficiency) {
  const capabilities = structuredClone(state.studentProfile.capabilities || normalizeProfileCapabilities(state.studentProfile));
  capabilities.languages = normalizeLanguageRecords(capabilities.languages || []).map((item) => (
    normalizeText(item.label) === normalizeText(label) ? { ...item, proficiency } : item
  ));
  state.studentProfile = normalizeStudentProfile({ ...state.studentProfile, capabilities });
  markStudentProfileEdited();
  persistStudentProfile();
  refreshProfileSignalUi();
}

function updateSelectedProfileRecord(type, recordId, field, value) {
  if (!type || !recordId || !field) return;
  const key = type === "credentials" ? "credentials" : type === "achievements" ? "achievements" : "";
  if (!key) return;
  const records = normalizeSignalRecords(state.studentProfile[key] || [], type === "credentials" ? "credential" : "achievement");
  const target = records.find((item) => item.id === recordId);
  if (!target) return;
  const nextValue = String(value || "").trim();
  if (field === "label" && (!nextValue || (type === "achievements" && requiresSpecificAchievementName(nextValue)))) {
    showSaveMessage("studentSaveMessage", "Use a specific, recognisable title for this record.");
    renderSelectedSignalsSheet();
    return;
  }
  const updated = records.map((item) => item.id === recordId ? { ...item, [field]: nextValue } : item);
  const customProfileSignals = getCustomProfileSignalRecords(state.studentProfile).map((item) => {
    const itemType = normalizeProfileSignalType(item.category || item.type);
    return itemType === type && normalizeText(item.label) === normalizeText(target.label)
      ? { ...item, [field]: nextValue }
      : item;
  });
  state.studentProfile = normalizeStudentProfile({ ...state.studentProfile, [key]: updated, customProfileSignals });
  markStudentProfileEdited();
  if (field === "label") refreshProfileSignalUi();
  else updateSkillCounts();
}

function addProfileLanguageFromForm() {
  const input = $("#profileLanguageSearch");
  const proficiency = $("#profileLanguageProficiency")?.value || "Professional working proficiency";
  const label = input?.value.trim();
  if (!label) {
    showSaveMessage("studentSaveMessage", "Add a language first.");
    return;
  }
  markStudentProfileEdited();
  const capabilities = structuredClone(state.studentProfile.capabilities || normalizeProfileCapabilities(state.studentProfile));
  capabilities.languages = normalizeLanguageRecords([...(capabilities.languages || []), { label, proficiency }]);
  state.studentProfile = normalizeStudentProfile({ ...state.studentProfile, capabilities });
  if (input) input.value = "";
  persistStudentProfile();
  refreshProfileSignalUi();
}

function addCustomProfileSignalFromForm() {
  const category = normalizeProfileSignalType($("#customSignalCategory")?.value || "professionalSkills");
  const label = $("#customSignalLabel")?.value.trim();
  const description = $("#customSignalDescription")?.value.trim();
  const evidenceLink = $("#customSignalEvidence")?.value.trim();
  if (!label) {
    showSaveMessage("studentSaveMessage", "Add a custom label first.");
    return;
  }
  if (!isSupportedCustomProfileSignalType(category)) {
    showSaveMessage("studentSaveMessage", "Choose a valid signal category first.");
    return;
  }
  if (getSignalByTypeAndLabel(category, label)) {
    showSaveMessage("studentSaveMessage", "That signal already exists in the selector or Browse all.");
    return;
  }
  if (isProfileSignalSelected(category, label) || hasCustomProfileSignal(state.studentProfile, category, label)) {
    showSaveMessage("studentSaveMessage", "That signal is already selected.");
    return;
  }
  markStudentProfileEdited();
  addCustomProfileSignalToState(category, label, { description, evidenceLink });
  ["customSignalLabel", "customSignalDescription", "customSignalEvidence"].forEach((id) => {
    const element = $(`#${id}`);
    if (element) element.value = "";
  });
  showSaveMessage("studentSaveMessage", "Custom signal added.");
  refreshProfileSignalUi();
}

function addCredentialRecordFromForm() {
  const label = $("#otherCredentialText")?.value.trim();
  const issuer = $("#otherCredentialIssuer")?.value.trim();
  if (!label || !issuer) {
    showSaveMessage("studentSaveMessage", "Add the certification title and issuing organisation first.");
    return;
  }
  if (isProfileSignalSelected("credentials", label)) {
    showSaveMessage("studentSaveMessage", "That certification or licence is already selected.");
    return;
  }
  markStudentProfileEdited();
  const credential = createCredentialRecord(label, "", {
    issuer,
    issueYear: $("#otherCredentialYear")?.value.trim() || "",
    expiryYear: $("#otherCredentialExpiryYear")?.value.trim() || "",
    credentialId: $("#otherCredentialId")?.value.trim() || "",
    evidenceLink: $("#otherCredentialEvidence")?.value.trim() || "",
    isCustom: true
  });
  state.studentProfile = normalizeStudentProfile({
    ...state.studentProfile,
    credentials: [...normalizeSignalRecords(state.studentProfile.credentials || [], "credential"), credential],
    otherCredentialText: "",
    otherCredentialIssuer: ""
  });
  ["otherCredentialText", "otherCredentialIssuer", "otherCredentialYear", "otherCredentialExpiryYear", "otherCredentialId", "otherCredentialEvidence"].forEach((id) => {
    const element = $(`#${id}`);
    if (element) element.value = "";
  });
  showSaveMessage("studentSaveMessage", "Certification or licence added.");
  refreshProfileSignalUi();
}

function requiresSpecificAchievementName(label) {
  const normalized = normalizeText(label);
  return /add exact (event|award) name/.test(normalized)
    || /^(hackathon|competition|award|case competition|business case competition|finance case competition|coding competition|robotics competition|innovation award|academic award|scholarship|dean'?s list|hackathon participation|hackathon finalist|hackathon winner)$/.test(normalized);
}

function addAchievementRecordFromForm() {
  const label = $("#achievementName")?.value.trim();
  if (!label || requiresSpecificAchievementName(label)) {
    showSaveMessage("studentSaveMessage", "Enter the exact competition or award name, not a generic category.");
    return;
  }
  markStudentProfileEdited();
  const achievement = createAchievementRecord(label, {
    organiser: $("#achievementOrganiser")?.value.trim() || "",
    level: $("#achievementLevel")?.value || "",
    result: $("#achievementResult")?.value || "",
    year: $("#achievementYear")?.value.trim() || "",
    evidenceLink: $("#achievementEvidence")?.value.trim() || "",
    description: $("#achievementDescription")?.value.trim() || "",
    isCustom: true
  });
  state.studentProfile = normalizeStudentProfile({
    ...state.studentProfile,
    achievements: [...normalizeSignalRecords(state.studentProfile.achievements || [], "achievement"), achievement]
  });
  ["achievementName", "achievementOrganiser", "achievementYear", "achievementEvidence", "achievementDescription"].forEach((id) => {
    const element = $(`#${id}`);
    if (element) element.value = "";
  });
  refreshProfileSignalUi();
}

function bindStudentForm() {
  bindProfileStageControls();

  const educationLevel = $("#studentEducationLevel");
  if (educationLevel) {
    educationLevel.addEventListener("change", () => {
      markStudentProfileEdited("studentEducationLevel");
      state.studentProfile = normalizeStudentProfile({
        ...state.studentProfile,
        educationLevel: educationLevel.value,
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
      syncStudentProfileFromForm({ renderControls: true });
    });
  }

  const degreeSelect = $("#studentDegree");
  if (degreeSelect) {
    degreeSelect.addEventListener("change", () => {
      markStudentProfileEdited("studentDegree");
      const degree = getDegreeById(degreeSelect.value);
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
      syncStudentProfileFromForm({ renderControls: true });
    });
  }

  const sectorSelect = $("#studentSector");
  if (sectorSelect) {
    sectorSelect.addEventListener("change", () => {
      markStudentProfileEdited("studentSector");
      syncStudentProfileFromForm({ renderControls: true });
      hydrateTargetIndustryControls();
    });
  }

  [
    "studentName",
    "studentEmail",
    "studentCareerStage",
    "studentWorkEligibility",
    "studentPhone",
    "studentLinkedinUrl",
    "studentGithubUrl",
    "studentPortfolioUrl",
    "studentUniversity",
    "studentYear",
    "studentLocation",
    "studentPreferredLocation",
    "studentTargetRole",
    "studentWorkMode",
    "studentExperience",
    "customEducationMajor",
    "customTargetIndustry",
    "otherCredentialText",
    "otherCredentialIssuer",
    "customCareerAreaText",
    "otherCareerInterestText",
    "studentEvidence"
  ].forEach((id) => {
    const element = $(`#${id}`);
    if (!element) return;
    const eventName = element.tagName === "SELECT" ? "change" : "input";
    element.addEventListener(eventName, () => {
      markStudentProfileEdited(id);
      syncStudentProfileFromForm({ renderControls: id === "customTargetIndustry" || id === "customEducationMajor" || id === "otherCredentialText" });
    });
    element.addEventListener("focus", () => markStudentProfileEdited(id));
  });

  const targetDomainSearch = $("#targetDomainSearch");
  if (targetDomainSearch) {
    targetDomainSearch.addEventListener("focus", () => openTargetDomainCombobox());
    targetDomainSearch.addEventListener("input", () => {
      profileUi.domainSearchQuery = targetDomainSearch.value;
      profileUi.domainActiveIndex = 0;
      profileUi.domainComboboxOpen = true;
      renderTargetDomainSelector();
    });
    targetDomainSearch.addEventListener("keydown", handleTargetDomainSearchKeydown);
  }

  $("#targetDomainSuggestions")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-target-domain]");
    if (!button) return;
    toggleTargetDomain(button.dataset.targetDomain);
  });

  $("#targetCareerAreaOptions")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-target-domain]");
    if (!button) return;
    toggleTargetDomain(button.dataset.targetDomain);
  });

  $("#targetDomainChips")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-target-domain]");
    if (!button) return;
    removeTargetDomain(button.dataset.removeTargetDomain);
  });

  const globalSearch = $("#profileGlobalSearch");
  if (globalSearch) {
    globalSearch.addEventListener("input", () => {
      const nextVersion = profileUi.searchVersion + 1;
      profileUi.searchVersion = nextVersion;
      window.clearTimeout(profileUi.searchDebounceId);
      profileUi.searchDebounceId = window.setTimeout(() => {
        if (nextVersion !== profileUi.searchVersion) return;
        profileUi.searchQuery = globalSearch.value;
        profileUi.searchVisibleLimit = 36;
        renderProfileSignalSelector();
      }, 170);
    });
    globalSearch.addEventListener("keydown", handleProfileGlobalSearchKeydown);
  }

  $("#clearProfileSearch")?.addEventListener("click", () => {
    profileUi.searchQuery = "";
    profileUi.searchVisibleLimit = 36;
    profileUi.showAllSignals = false;
    window.clearTimeout(profileUi.searchDebounceId);
    if ($("#profileGlobalSearch")) $("#profileGlobalSearch").value = "";
    renderProfileSignalSelector();
  });

  $("#profileChangeDirectionButton")?.addEventListener("click", () => {
    setProfileStage("direction");
  });

  $("#profileSignalTabs")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-profile-signal-tab]");
    if (!button) return;
    profileUi.activeSignalType = button.dataset.profileSignalTab;
    profileUi.recommendationVisibleLimit = 12;
    renderProfileSignalSelector();
  });

  $("#profileFieldList")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-profile-browser-view]");
    if (!button) return;
    setProfileFieldBrowserView(button.dataset.profileBrowserView);
  });
  $("#profileFieldSelect")?.addEventListener("change", (event) => {
    setProfileFieldBrowserView(event.target.value);
  });

  $("#profileSuggestionsList")?.addEventListener("click", (event) => {
    if (event.target.tagName === "SELECT") return;
    const clickable = event.target.closest(".language-card-clickable");
    if (clickable) {
      const card = clickable.closest("[data-profile-signal]");
      toggleProfileSignal(card.dataset.signalType, card.dataset.profileSignal, card.dataset.signalDomain || "");
      return;
    }
    const button = event.target.closest("[data-profile-signal]");
    if (!button) return;
    toggleProfileSignal(button.dataset.signalType, button.dataset.profileSignal, button.dataset.signalDomain || "");
  });
  $("#profileSuggestionsList")?.addEventListener("change", (event) => {
    const select = event.target.closest(".language-proficiency-inline-select");
    if (select) {
      updateProfileLanguageProficiency(select.dataset.inlineLanguage, select.value);
    }
  });
  $("#addAllProfileSuggestions")?.addEventListener("click", () => {
    getRecommendedProfileSignals().slice(0, 8).forEach((signal) => {
      if (!isProfileSignalSelected(signal.type, signal.label)) toggleProfileSignal(signal.type, signal.label, signal.domainId || "");
    });
  });
  $("#hideProfileSuggestions")?.addEventListener("click", () => {
    profileUi.suggestionsHidden = !profileUi.suggestionsHidden;
    renderProfileSuggestions();
  });

  $("#profileSignalShowMore")?.addEventListener("click", () => {
    if (profileUi.searchQuery) profileUi.searchVisibleLimit += 24;
    else profileUi.recommendationVisibleLimit += 12;
    renderProfileSignalSelector();
  });

  $("#profileBrowseAllButton")?.addEventListener("click", () => {
    openBrowseSignalsModal($("#profileBrowseAllButton"));
  });

  $("#profileSignalResults")?.addEventListener("click", (event) => {
    if (event.target.tagName === "SELECT") return;
    const clickable = event.target.closest(".language-card-clickable");
    if (clickable) {
      const card = clickable.closest("[data-profile-signal]");
      toggleProfileSignal(card.dataset.signalType, card.dataset.profileSignal, card.dataset.signalDomain || "");
      return;
    }
    const button = event.target.closest("[data-profile-signal]");
    if (!button) return;
    toggleProfileSignal(button.dataset.signalType, button.dataset.profileSignal, button.dataset.signalDomain || "");
  });
  $("#profileSignalResults")?.addEventListener("change", (event) => {
    const select = event.target.closest(".language-proficiency-inline-select");
    if (select) {
      updateProfileLanguageProficiency(select.dataset.inlineLanguage, select.value);
    }
  });

  $("#profileSelectedTray")?.addEventListener("click", (event) => {
    if (event.target.closest("[data-open-selected-review]")) {
      openSelectedSignalsSheet($("#profileSelectedTray"));
      return;
    }
    const button = event.target.closest("[data-remove-profile-signal]");
    if (!button) return;
    removeProfileSignal(button.dataset.signalType, button.dataset.removeProfileSignal);
  });

  $("#profileSelectedSheetTray")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-profile-signal]");
    if (!button) return;
    removeProfileSignal(button.dataset.signalType, button.dataset.removeProfileSignal);
  });
  $("#profileSelectedSheetTray")?.addEventListener("change", (event) => {
    const select = event.target.closest("[data-language-proficiency]");
    if (select) {
      updateProfileLanguageProficiency(select.dataset.languageProficiency, select.value);
      return;
    }
    const field = event.target.closest("[data-profile-record-field]");
    const editor = field?.closest("[data-profile-record-id]");
    if (!field || !editor) return;
    updateSelectedProfileRecord(editor.dataset.profileRecordType, editor.dataset.profileRecordId, field.dataset.profileRecordField, field.value);
  });

  $("#selectedSignalsMobileBar")?.addEventListener("click", () => openSelectedSignalsSheet($("#selectedSignalsMobileBar")));
  $("#closeSelectedSignalsSheet")?.addEventListener("click", closeSelectedSignalsSheet);
  $("#selectedSignalsSheet")?.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-selected-sheet]")) closeSelectedSignalsSheet();
  });

  $("#browseSignalsModal")?.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-browse-signals]")) {
      closeBrowseSignalsModal();
      return;
    }
    if (event.target.tagName === "SELECT") return;
    const clickable = event.target.closest(".language-card-clickable");
    if (clickable) {
      const card = clickable.closest("[data-browse-signal]");
      toggleProfileSignal(card.dataset.signalType, card.dataset.browseSignal, card.dataset.signalDomain || "");
      return;
    }
    const signalButton = event.target.closest("[data-browse-signal]");
    if (signalButton) {
      toggleProfileSignal(signalButton.dataset.signalType, signalButton.dataset.browseSignal, signalButton.dataset.signalDomain || "");
    }
  });
  $("#browseSignalsModal")?.addEventListener("change", (event) => {
    const select = event.target.closest(".language-proficiency-inline-select");
    if (select) {
      updateProfileLanguageProficiency(select.dataset.inlineLanguage, select.value);
    }
  });
  $("#closeBrowseSignals")?.addEventListener("click", closeBrowseSignalsModal);
  $("#browseSignalsDone")?.addEventListener("click", closeBrowseSignalsModal);
  $("#browseSignalsMore")?.addEventListener("click", () => {
    profileUi.browseVisibleLimit += 48;
    renderBrowseSignalsModal();
  });
  $("#browseSignalsSearch")?.addEventListener("input", (event) => {
    profileUi.browseSearchQuery = event.target.value;
    profileUi.browseVisibleLimit = 48;
    renderBrowseSignalsModal();
  });
  $("#browseSignalsDomain")?.addEventListener("change", (event) => {
    profileUi.browseDomainIds = Array.from(event.target.selectedOptions).map((option) => option.value).filter(Boolean);
    profileUi.browseDomainId = profileUi.browseDomainIds[0] || "";
    profileUi.browseVisibleLimit = 48;
    renderBrowseSignalsModal();
  });
  $("#browseSignalsType")?.addEventListener("change", (event) => {
    profileUi.browseSignalType = event.target.value;
    profileUi.browseVisibleLimit = 48;
    renderBrowseSignalsModal();
  });
  $("#browseAddCustomSignal")?.addEventListener("click", addBrowseCustomSignal);
  $("#browseCustomSignalLabel")?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    addBrowseCustomSignal();
  });

  document.addEventListener("click", (event) => {
    if (!profileUi.domainComboboxOpen) return;
    if (event.target.closest(".profile-combobox-block")) return;
    closeTargetDomainCombobox();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (profileUi.sampleModalOpen) {
      event.preventDefault();
      closeSampleProfileModal();
      return;
    }
    if (profileUi.browseModalOpen) {
      event.preventDefault();
      closeBrowseSignalsModal();
      return;
    }
    if (profileUi.selectedSheetOpen) {
      event.preventDefault();
      closeSelectedSignalsSheet();
      return;
    }
    if (profileUi.domainComboboxOpen) {
      event.preventDefault();
      closeTargetDomainCombobox();
    }
  });

  $("#addProfileLanguage")?.addEventListener("click", addProfileLanguageFromForm);
  $("#addCustomProfileSignal")?.addEventListener("click", addCustomProfileSignalFromForm);
  $("#addCredentialRecord")?.addEventListener("click", addCredentialRecordFromForm);
  $("#addAchievementRecord")?.addEventListener("click", addAchievementRecordFromForm);
  $("#profileReturnToBasics")?.addEventListener("click", () => setProfileStage("basics"));

  $("#startBlankProfile")?.addEventListener("click", () => startBlankCandidateProfile());
  $("#openSampleProfiles")?.addEventListener("click", () => openSampleProfileModal($("#openSampleProfiles")));
  $("#continueSavedProfile")?.addEventListener("click", () => {
    const saved = readJsonFromStorage(storageKeys.studentProfile);
    if (!saved) return;
    if (hasMeaningfulStudentProfile() && !window.confirm("Replace the current unsaved form with your saved profile?")) return;
    applyCandidateProfile({ ...saved, profileMeta: saved.profileMeta || { mode: "user" } }, "Saved profile restored.");
  });
  $("#resetSavedProfile")?.addEventListener("click", () => startBlankCandidateProfile({ removeSaved: true }));
  $("#clearSampleProfile")?.addEventListener("click", () => startBlankCandidateProfile());
  $("#closeSampleProfiles")?.addEventListener("click", closeSampleProfileModal);
  $("#sampleProfileModal")?.addEventListener("click", (event) => {
    if (event.target.closest("[data-close-sample-profiles]")) closeSampleProfileModal();
    const button = event.target.closest("[data-load-sample-profile]");
    if (button) loadCandidateSample(button.dataset.loadSampleProfile);
  });
  $("#cvPrintButton")?.addEventListener("click", () => {
    window.print();
  });
  $("#cvDocxButton")?.addEventListener("click", () => {
    exportDocxViaLib();
  });
}

function syncStudentProfileFromForm(options = {}) {
  state.studentProfile = readStudentProfile();
  clearGeneratedLivingCv();
  if (options.renderControls) renderStudentProfileControls();
  if (options.renderOutputs) {
    renderStudentPortal();
    renderOpportunityMarketplace();
    renderEmployerProofView();
  } else {
    updateSkillCounts();
  }
  renderLandingStats();
}

function bindPersistenceActions() {
  $("#saveStudentProfile").addEventListener("click", () => {
    markStudentProfileEdited();
    state.studentProfile = readStudentProfile();
    localStorage.setItem(storageKeys.studentProfile, JSON.stringify(getPersistableStudentProfile(state.studentProfile)));
    state.hasSavedStudentProfile = true;
    renderStudentProfileControls();
    renderStudentPortal();
    renderOpportunityMarketplace();
    renderEmployerProofView();
    renderLandingStats();
    showSaveMessage("studentSaveMessage", "Career view generated. You can now review directions, outlook, records, and sample opportunities.");
    scrollToTarget("careerPathNavigator");
  });

  $("#resetStudentProfile").addEventListener("click", () => {
    openSampleProfileModal($("#resetStudentProfile"));
  });

  $("#useNavigatorExample").addEventListener("click", () => {
    openSampleProfileModal($("#useNavigatorExample"));
  });

  $("#saveNavigatorProfile").addEventListener("click", () => {
    markStudentProfileEdited();
    state.studentProfile = readStudentProfile();
    localStorage.setItem(storageKeys.studentProfile, JSON.stringify(getPersistableStudentProfile(state.studentProfile)));
    state.hasSavedStudentProfile = true;
    renderStudentProfileControls();
    renderStudentPortal();
    renderOpportunityMarketplace();
    renderEmployerProofView();
    renderLandingStats();
    showSaveMessage("navigatorSaveMessage", "Career view generated. You can now review directions, outlook, records, and sample opportunities.");
    scrollToTarget("careerPathNavigator");
  });

  $("#resetNavigatorDemo").addEventListener("click", () => {
    openSampleProfileModal($("#resetNavigatorDemo"));
  });
}

function bindLivingPortfolio() {
  $("#livingEvidenceForm").addEventListener("submit", (event) => event.preventDefault());
  $("#lpAddEvidence").addEventListener("click", saveAllLivingPortfolioChanges);
  $("#lpAddAnotherExperience").addEventListener("click", addAnotherExperienceRecord);
  $("#lpCancelEdit").addEventListener("click", () => {
    state.selectedLivingEvidenceId = null;
    resetLivingEvidenceForm();
    renderLivingPortfolio();
  });
  $("#lpLoadDemo").addEventListener("click", () => {
    if (!window.confirm("Load example records? This will replace saved experience records with sample data.")) {
      return;
    }
    state.livingPortfolioEvidence = getDemoLivingPortfolioEvidence();
    state.selectedLivingEvidenceId = null;
    clearGeneratedLivingCv();
    hydrateStudentForm();
    renderStudentProfileControls();
    state.livingPortfolioProfile = readLivingPortfolioProfile();
    resetLivingEvidenceForm();
    saveLivingPortfolio();
    renderLivingPortfolio();
    showSaveMessage("lpSaveMessage", "Example records loaded. You can edit, delete, or add your own records.");
  });
  $("#lpClearPortfolio").addEventListener("click", clearLivingPortfolio);
}

function hydrateLivingPortfolioForm() {
  hydrateLivingPortfolioProfileForm();
  resetLivingEvidenceForm();
}

function hydrateLivingPortfolioProfileForm() {
  state.livingPortfolioProfile = readLivingPortfolioProfile();
}

function readLivingPortfolioProfile() {
  const profile = state.studentProfile || {};
  return {
    fullName: profile.name || "",
    email: profile.email || "",
    phone: profile.phone || "",
    linkedinUrl: profile.linkedinUrl || "",
    githubUrl: profile.githubUrl || "",
    portfolioUrl: profile.portfolioUrl || "",
    university: profile.university || "",
    degree: profile.degree || profile.customEducationMajor || "",
    year: profile.year || "",
    location: profile.location || "",
    summary: profile.summary || profile.evidence || "",
    targetRole: profile.targetRole || ""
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
  $("#lpAddEvidence").textContent = "Save this record";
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
  state.studentProfile.experience = state.livingPortfolioEvidence;
  localStorage.setItem(storageKeys.studentProfile, JSON.stringify(getPersistableStudentProfile(state.studentProfile)));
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
    showSaveMessage("lpSaveMessage", "Please fill in the current experience record first.");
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
  showSaveMessage("lpSaveMessage", "Record saved. You can add another record, update your resume draft, or explore sample opportunities.");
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
  showSaveMessage("lpSaveMessage", "Record saved. You can add another record, update your resume draft, or explore sample opportunities.");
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
  if (!window.confirm("Clear all saved experience records? Your Basic information will be kept.")) {
    return;
  }
  state.livingPortfolioEvidence = [];
  state.selectedLivingEvidenceId = null;
  clearGeneratedLivingCv();
  resetLivingEvidenceForm();
  saveLivingPortfolio();
  renderLivingPortfolio();
  showSaveMessage("lpSaveMessage", "Saved records cleared. Basic information kept.");
}

function clearGeneratedLivingCv() {
  state.generatedCvText = "";
  localStorage.removeItem(storageKeys.livingPortfolioGeneratedCv);
}

function renderLivingPortfolio() {
  const panel = $("#livingPortfolioPanel");
  if (!panel) return;
  state.livingPortfolioProfile = readLivingPortfolioProfile();
  panel.classList.remove("is-hidden");
  $("#lpCancelEdit").classList.toggle("is-hidden", !state.selectedLivingEvidenceId);
  $("#lpAddEvidence").textContent = "Save this record";
  $("#lpEvidenceCount").textContent = `${state.livingPortfolioEvidence.length} saved record${state.livingPortfolioEvidence.length === 1 ? "" : "s"}`;
  renderLivingEvidenceTimeline();
  renderCvPreviewStage();
  renderCareerTrajectoryCoach();
}

function renderLivingEvidenceTimeline() {
  const container = $("#lpEvidenceTimeline");
  if (!state.livingPortfolioEvidence.length) {
    container.innerHTML = `
      <div class="empty-state">
        No records yet. Add your first project, internship, coursework, certificate, award, or volunteer activity.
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
              <h3>${escapeHtml(entry.title || "Untitled experience record")}</h3>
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
    container.innerHTML = `<div class="empty-state">Skills and tools will appear here after experience records are added.</div>`;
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
        <p><span class="muted">Example record:</span> ${escapeHtml(item.strongestEvidence?.title || "Untitled experience record")}</p>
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
    showSaveMessage("lpCvMessage", "You have an unsaved experience record. Please save it before updating the resume draft.");
    return;
  }
  if (!validateLivingPortfolioProfileForCv()) return;

  state.generatedCvText = buildLivingPortfolioCvText();
  saveLivingPortfolio();
  renderLivingPortfolio();
  showSaveMessage("lpCvMessage", "Resume draft updated. You can copy or download it, or explore sample opportunities using this profile.");
}

function validateLivingPortfolioProfileForCv() {
  if (!hasBasicInformationForPreview()) {
    showSaveMessage("lpCvMessage", "Add basic information first, then generate your career view.");
    return false;
  }
  return true;
}

function hasBasicInformationForPreview() {
  const profile = state.livingPortfolioProfile || readLivingPortfolioProfile();
  const student = state.studentProfile || {};
  const hasName = profile.fullName && profile.fullName !== "Unnamed student";
  const hasUniversity = profile.university && profile.university !== "University not set";
  const hasLocation = profile.location && profile.location !== "Malaysia";
  const hasSkills = Boolean((student.selectedSkills || student.skills || []).length);
  const hasCredentials = Boolean((student.selectedCredentials || student.certificates || []).length);
  const hasInterests = Boolean((student.selectedCareerInterests || student.careerInterests || []).length || student.otherCareerInterestText);
  return Boolean(
    hasName ||
    profile.email ||
    profile.phone ||
    profile.linkedinUrl ||
    profile.githubUrl ||
    profile.portfolioUrl ||
    hasUniversity ||
    profile.degree ||
    profile.year ||
    hasLocation ||
    profile.summary ||
    hasSkills ||
    hasCredentials ||
    hasInterests
  );
}

function buildLivingPortfolioCvText() {
  return buildResumePreview(readLivingPortfolioProfile(), state.livingPortfolioEvidence);
}

function buildResumePreview(profile, records) {
  const student = state.studentProfile || {};
  const entries = sortResumeRecordsByRelevance(records.map(normalizeLivingEvidenceItem), student, profile);
  const profileSkills = student.selectedSkills || student.skills || [];
  const recordSkills = [
    ...new Set(
      entries
        .flatMap((entry) => [...parseDelimitedList(entry.skills), ...parseDelimitedList(entry.tools)])
        .map((skill) => skill.trim())
        .filter(Boolean)
    )
  ];
  const topSkills = [...new Set([...profileSkills, ...recordSkills])].slice(0, 16);
  const credentials = student.selectedCredentials || student.certificates || [];
  const interests = [...(student.selectedCareerInterests || student.careerInterests || []), student.otherCareerInterestText].filter(Boolean);
  const links = [profile.linkedinUrl, profile.githubUrl, profile.portfolioUrl].filter(Boolean);
  const contactLine = [profile.location, profile.email, profile.phone, ...links].filter(Boolean).join(" | ");
  const sections = [];

  sections.push(profile.fullName || "Student Resume Draft");
  sections.push(`Target: ${profile.targetRole || getResolvedIndustry(student) || "Early-career role"}`);
  if (contactLine) sections.push(contactLine);

  sections.push("");
  sections.push("Professional Summary");
  sections.push(profile.summary || buildAutoResumeSummary(profile, student, topSkills, interests));

  sections.push("");
  sections.push("Education");
  sections.push(profile.university || "University / school not added yet");
  sections.push([profile.degree, profile.year].filter(Boolean).join(" | ") || "Degree / year not added yet");
  const educationLevelLabel = getEducationLevelLabel(student.educationLevel);
  if (educationLevelLabel) sections.push(`Education level: ${educationLevelLabel}`);
  if (credentials.length) sections.push(`Certificates: ${credentials.join(", ")}`);

  sections.push("");
  sections.push("Skills");
  sections.push(topSkills.length ? `Technical / role skills: ${topSkills.join(", ")}` : "Technical / role skills can be added in Basic information or experience records.");

  sections.push("");
  sections.push("Experience, projects, and achievements");
  if (!entries.length) {
    sections.push("No experience records added yet. Add projects, internships, coursework, certificates, awards, research, or volunteer work to make this resume more evidence-backed.");
  } else {
    entries.forEach((item) => {
      sections.push("");
      sections.push(formatResumeEntryHeading(item));
      buildResumeEntryBullets(item).forEach((bullet) => sections.push(`- ${bullet}`));
    });
  }

  sections.push("");
  sections.push("Evidence and proof links");
  const proofItems = entries.filter((entry) => entry.proof);
  if (proofItems.length) {
    proofItems.forEach((entry) => sections.push(`- ${entry.title || "Experience record"} - ${entry.proof}`));
  } else {
    sections.push("Proof links can be added later to make the profile easier for employers to review.");
  }

  return sections.filter((line, index, arr) => line !== "" || arr[index - 1] !== "").join("\n");
}

function buildAutoResumeSummary(profile, student, topSkills, interests) {
  const year = profile.year || "Student";
  const degree = profile.degree || "career-focused";
  const university = profile.university && profile.university !== "University not set" ? ` at ${profile.university}` : "";
  const target = profile.targetRole || getResolvedIndustry(student) || "early-career opportunities";
  const interestText = interests.length ? ` Interested in ${interests.slice(0, 4).join(", ")} work.` : "";
  const skillText = topSkills.length ? ` Key skills include ${topSkills.slice(0, 5).join(", ")}.` : "";
  return `${year} ${degree} student${university}, targeting ${target} roles.${interestText}${skillText}`.trim();
}

function sortResumeRecordsByRelevance(records, student, profile) {
  return records
    .map((entry, index) => ({ entry, index, score: scoreResumeRecord(entry, student, profile) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((item) => item.entry);
}

function scoreResumeRecord(entry, student, profile) {
  const targetTerms = [profile.targetRole, student.targetIndustry, student.targetSector, getResolvedIndustry(student)]
    .map(normalizeText)
    .filter(Boolean);
  const recordText = normalizeText([entry.industry, entry.role, entry.title, entry.description, entry.skills, entry.tools].join(" "));
  const profileSkills = (student.selectedSkills || student.skills || []).map(normalizeSkillName);
  const recordSkills = [...parseDelimitedList(entry.skills), ...parseDelimitedList(entry.tools)].map(normalizeSkillName);
  const overlapCount = recordSkills.filter((skill) => profileSkills.some((profileSkill) => skill.includes(profileSkill) || profileSkill.includes(skill))).length;
  const typeText = normalizeText(entry.type);
  const isHighSignalType = ["internship", "research", "hackathon", "competition", "certificate"].some((term) => typeText.includes(term));
  const isRecent = /present|current|2026/i.test([entry.start, entry.end].join(" "));
  let score = 0;
  if (targetTerms.some((term) => recordText.includes(term))) score += 3;
  score += overlapCount * 2;
  if (entry.outcome) score += 2;
  if (entry.proof) score += 1;
  if (isHighSignalType) score += 1;
  if (isRecent) score += 0.5;
  return score;
}

function formatResumeEntryHeading(entry) {
  const meta = [entry.type, entry.organisation, [entry.start, entry.end].filter(Boolean).join(" - "), entry.role].filter(Boolean).join(" | ");
  return `${entry.title || "Experience record"}${meta ? `\n${meta}` : ""}`;
}

function buildResumeEntryBullets(entry) {
  return [
    entry.description ? `Completed ${cleanCvSentence(entry.description)}` : "",
    entry.responsibilities ? `Responsible for ${cleanCvSentence(entry.responsibilities)}` : "",
    entry.decisions ? `Made key decisions around ${cleanCvSentence(entry.decisions)}` : "",
    entry.tools || entry.skills ? `Used ${[entry.tools, entry.skills].filter(Boolean).join(" to demonstrate ")}.` : "",
    entry.outcome ? `Outcome: ${cleanCvSentence(entry.outcome)}` : "",
    entry.proof ? `Proof: ${entry.proof}` : ""
  ]
    .filter(Boolean)
    .slice(0, 6);
}

function buildCvSummary(profile, topSkills, entries) {
  const role = profile.targetRole || "graduate role";
  const degree = profile.degree || "student";
  if (!entries.length) {
    return `${degree} student targeting ${role}. Add projects, coursework, research, internships, or certificates to make this profile stronger.`;
  }
  const skills = topSkills.length ? topSkills.slice(0, 5).join(", ") : "documented project work";
  const entryTitles = entries.slice(0, 2).map((item) => item.title).filter(Boolean).join(" and ");
  return `${degree} student targeting ${role} with experience records in ${skills}. Saved records include ${entryTitles || "documented work"} with student-provided responsibilities, tools, outcomes, and optional proof links.`;
}

function formatCvEvidenceHeading(item) {
  const period = [item.start, item.end].filter(Boolean).join(" - ");
  const org = item.organisation ? ` - ${item.organisation}` : "";
  const date = period ? ` (${period})` : "";
  const role = item.role ? ` | ${item.role}` : "";
  return `${item.title || "Untitled experience record"}${org}${role}${date}`;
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
  const title = evidence.title || "experience record";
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
    preview.innerHTML = `<p class="empty-state">Add your basic information to generate a basic resume draft. Add experience records to make it stronger.</p>`;
    return;
  }
  preview.innerHTML = `<pre class="cv-text">${escapeHtml(state.generatedCvText)}</pre>`;
}

function loadScript(url) {
  return new Promise((resolve, reject) => {
    if (window.docx) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = url;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load script: ${url}`));
    document.head.appendChild(script);
  });
}

function getCvLanguageEntries(student) {
  return normalizeLanguageRecords(student?.capabilities?.languages || student?.languages || []);
}

function renderCvPreviewStage() {
  const container = $("#cvPreviewContainer");
  if (!container) return;

  const profile = readLivingPortfolioProfile();
  const records = state.livingPortfolioEvidence;
  const student = state.studentProfile || {};

  const entries = sortResumeRecordsByRelevance(records.map(normalizeLivingEvidenceItem), student, profile);
  const profileSkills = student.selectedSkills || student.skills || [];
  const recordSkills = [
    ...new Set(
      entries
        .flatMap((entry) => [...parseDelimitedList(entry.skills), ...parseDelimitedList(entry.tools)])
        .map((skill) => skill.trim())
        .filter(Boolean)
    )
  ];
  const topSkills = [...new Set([...profileSkills, ...recordSkills])].slice(0, 16);
  const credentials = student.selectedCredentials || student.certificates || [];
  const interests = [...(student.selectedCareerInterests || student.careerInterests || []), student.otherCareerInterestText].filter(Boolean);
  const languages = getCvLanguageEntries(student);
  const links = [
    profile.linkedinUrl ? `<a href="${escapeHtml(profile.linkedinUrl)}" target="_blank">LinkedIn</a>` : "",
    profile.githubUrl ? `<a href="${escapeHtml(profile.githubUrl)}" target="_blank">GitHub</a>` : "",
    profile.portfolioUrl ? `<a href="${escapeHtml(profile.portfolioUrl)}" target="_blank">Portfolio</a>` : ""
  ].filter(Boolean);

  const contactLine = [
    profile.location ? `<span>${escapeHtml(profile.location)}</span>` : "",
    profile.email ? `<a href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a>` : "",
    profile.phone ? `<span>${escapeHtml(profile.phone)}</span>` : "",
    ...links
  ].filter(Boolean).join(" &bull; ");

  const groupedSections = getCvEntrySections(entries);

  let html = `
    <header class="cv-header" style="text-align: center; border-bottom: 2px solid #334155; padding-bottom: 16px; margin-bottom: 20px;">
      <h1 style="margin: 0 0 8px 0; font-size: 28px; color: #0f172a; font-weight: 700;">${escapeHtml(profile.fullName || "Unnamed Student")}</h1>
      <p style="margin: 0 0 8px 0; font-size: 16px; color: #475569; font-weight: 600;">Target: ${escapeHtml(profile.targetRole || getResolvedIndustry(student) || "Early-career Role")}</p>
      <div style="font-size: 13px; color: #64748b;">${contactLine}</div>
    </header>

    <section class="cv-section" style="margin-bottom: 20px;">
      <h2 style="font-size: 16px; color: #1e293b; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin: 0 0 8px 0; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">Professional Summary</h2>
      <p style="margin: 0; text-align: justify; line-height: 1.6; color: #334155;">${escapeHtml(profile.summary || buildAutoResumeSummary(profile, student, topSkills, interests))}</p>
    </section>

    <section class="cv-section" style="margin-bottom: 20px;">
      <h2 style="font-size: 16px; color: #1e293b; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin: 0 0 8px 0; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">Education</h2>
      <div style="margin-bottom: 6px;">
        <strong style="color: #0f172a;">${escapeHtml(profile.university || "University not set")}</strong>
        <span style="float: right; color: #475569; font-weight: 500;">${escapeHtml(profile.year || "")}</span>
      </div>
      <div style="margin-bottom: 4px; color: #334155;">${escapeHtml(profile.degree || "Degree path not added")}</div>
      ${student.educationLevel ? `<div style="font-size: 13px; color: #64748b; margin-bottom: 4px;">Education level: ${escapeHtml(getEducationLevelLabel(student.educationLevel))}</div>` : ""}
      ${credentials.length ? `<div style="font-size: 13px; color: #334155; margin-top: 4px;"><strong>Certifications:</strong> ${escapeHtml(credentials.join(", "))}</div>` : ""}
    </section>

    <section class="cv-section" style="margin-bottom: 20px;">
      <h2 style="font-size: 16px; color: #1e293b; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin: 0 0 8px 0; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">Skills &amp; Interests</h2>
      <p style="margin: 0 0 6px 0; color: #334155;"><strong>Role Skills:</strong> ${escapeHtml(topSkills.join(", ") || "None selected")}</p>
      ${interests.length ? `<p style="margin: 0; color: #334155;"><strong>Interests:</strong> ${escapeHtml(interests.join(", "))}</p>` : ""}
      ${languages.length ? `<p style="margin: ${interests.length ? "6px" : "0"} 0 0; color: #334155;"><strong>Languages:</strong> ${escapeHtml(languages.map((item) => `${item.label} (${item.proficiency})`).join(", "))}</p>` : ""}
    </section>
  `;

  let hasExperience = false;
  groupedSections.forEach((section) => {
    if (!section.items.length) return;
    hasExperience = true;
    html += `
      <section class="cv-section" style="margin-bottom: 20px;">
        <h2 style="font-size: 16px; color: #1e293b; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin: 0 0 12px 0; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">${escapeHtml(section.heading)}</h2>
    `;

    section.items.forEach((item) => {
      const heading = formatCvEvidenceHeading(item);
      const bullets = buildResumeEntryBullets(item);
      html += `
        <div class="cv-experience-item" style="margin-bottom: 12px;">
          <div style="font-weight: 700; color: #0f172a; margin-bottom: 4px;">${escapeHtml(heading)}</div>
          <ul style="margin: 0; padding-left: 20px; color: #334155; line-height: 1.5;">
            ${bullets.map((bullet) => `<li style="margin-bottom: 3px;">${escapeHtml(bullet)}</li>`).join("")}
          </ul>
        </div>
      `;
    });

    html += `</section>`;
  });

  if (!hasExperience) {
    html += `
      <section class="cv-section" style="margin-bottom: 20px;">
        <h2 style="font-size: 16px; color: #1e293b; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin: 0 0 8px 0; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">Experience &amp; Projects</h2>
        <p style="margin: 0; color: #64748b; font-style: italic;">No experience records added yet. Add records in Stage 04 to show evidence of your skills.</p>
      </section>
    `;
  }

  container.innerHTML = html;
}

async function exportDocxViaLib() {
  const messageEl = $("#cvStageMessage");
  if (messageEl) {
    messageEl.textContent = "Generating DOCX file...";
    messageEl.dataset.tone = "neutral";
  }

  try {
    await loadScript("https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.iife.js");

    const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = window.docx;

    const profile = readLivingPortfolioProfile();
    const records = state.livingPortfolioEvidence;
    const student = state.studentProfile || {};

    const entries = sortResumeRecordsByRelevance(records.map(normalizeLivingEvidenceItem), student, profile);
    const profileSkills = student.selectedSkills || student.skills || [];
    const recordSkills = [
      ...new Set(
        entries
          .flatMap((entry) => [...parseDelimitedList(entry.skills), ...parseDelimitedList(entry.tools)])
          .map((skill) => skill.trim())
          .filter(Boolean)
      )
    ];
    const topSkills = [...new Set([...profileSkills, ...recordSkills])].slice(0, 16);
    const credentials = student.selectedCredentials || student.certificates || [];
    const interests = [...(student.selectedCareerInterests || student.careerInterests || []), student.otherCareerInterestText].filter(Boolean);
    const languages = getCvLanguageEntries(student);

    const docChildren = [];

    docChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: profile.fullName || "Unnamed Student",
            bold: true,
            size: 32,
            font: "Arial"
          })
        ]
      })
    );

    docChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: `Target: ${profile.targetRole || getResolvedIndustry(student) || "Early-career Role"}`,
            size: 24,
            bold: true,
            color: "555555",
            font: "Arial"
          })
        ]
      })
    );

    const links = [profile.linkedinUrl, profile.githubUrl, profile.portfolioUrl].filter(Boolean);
    const contactText = [profile.location, profile.email, profile.phone, ...links].filter(Boolean).join(" | ");
    docChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [
          new TextRun({
            text: contactText,
            size: 18,
            color: "777777",
            font: "Arial"
          })
        ]
      })
    );

    const addSectionHeader = (title) => {
      docChildren.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 240, after: 120 },
          children: [
            new TextRun({
              text: title.toUpperCase(),
              bold: true,
              size: 22,
              color: "1E293B",
              font: "Arial"
            })
          ]
        })
      );
    };

    addSectionHeader("Professional Summary");
    docChildren.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: profile.summary || buildAutoResumeSummary(profile, student, topSkills, interests),
            size: 20,
            font: "Arial"
          })
        ]
      })
    );

    addSectionHeader("Education");
    docChildren.push(
      new Paragraph({
        children: [
          new TextRun({
            text: profile.university || "University not set",
            bold: true,
            size: 20,
            font: "Arial"
          }),
          new TextRun({
            text: `\t${profile.year || ""}`,
            bold: true,
            size: 20,
            font: "Arial"
          })
        ],
        tabStops: [
          {
            type: "right",
            position: 9000
          }
        ]
      })
    );
    docChildren.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: profile.degree || "Degree path not added",
            size: 20,
            font: "Arial"
          }),
          ...(student.educationLevel ? [
            new TextRun({
              text: ` (Level: ${getEducationLevelLabel(student.educationLevel)})`,
              size: 20,
              font: "Arial",
              color: "666666"
            })
          ] : []),
          ...(credentials.length ? [
            new TextRun({
              text: `\nCertifications: ${credentials.join(", ")}`,
              size: 20,
              bold: true,
              font: "Arial"
            })
          ] : [])
        ]
      })
    );

    addSectionHeader("Skills & Interests");
    docChildren.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: `Role Skills: ${topSkills.join(", ") || "None selected"}\n`,
            size: 20,
            font: "Arial"
          }),
          ...(interests.length ? [
            new TextRun({
              text: `Interests: ${interests.join(", ")}`,
              size: 20,
              font: "Arial"
            })
          ] : []),
          ...(languages.length ? [
            new TextRun({
              text: `${interests.length ? "\n" : ""}Languages: ${languages.map((item) => `${item.label} (${item.proficiency})`).join(", ")}`,
              size: 20,
              font: "Arial"
            })
          ] : [])
        ]
      })
    );

    const groupedSections = getCvEntrySections(entries);
    let hasExperience = false;

    groupedSections.forEach((section) => {
      if (!section.items.length) return;
      hasExperience = true;
      addSectionHeader(section.heading);

      section.items.forEach((item) => {
        const heading = formatCvEvidenceHeading(item);
        const bullets = buildResumeEntryBullets(item);

        docChildren.push(
          new Paragraph({
            spacing: { before: 120, after: 60 },
            children: [
              new TextRun({
                text: heading,
                bold: true,
                size: 20,
                font: "Arial"
              })
            ]
          })
        );

        bullets.forEach((bullet) => {
          docChildren.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 40 },
              children: [
                new TextRun({
                  text: bullet,
                  size: 20,
                  font: "Arial"
                })
              ]
            })
          );
        });
      });
    });

    if (!hasExperience) {
      addSectionHeader("Experience & Projects");
      docChildren.push(
        new Paragraph({
          children: [
            new TextRun({
              text: "No experience records added yet. Add records in Stage 04 to show evidence of your skills.",
              italics: true,
              size: 20,
              font: "Arial",
              color: "666666"
            })
          ]
        })
      );
    }

    const doc = new Document({
      sections: [
        {
          properties: {},
          children: docChildren
        }
      ]
    });

    const blob = await Packer.toBlob(doc);
    downloadBlob("careeros-portfolio-resume.docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", blob);

    if (messageEl) {
      messageEl.textContent = "DOCX exported successfully!";
      messageEl.dataset.tone = "success";
    }
  } catch (error) {
    console.error(error);
    if (messageEl) {
      messageEl.textContent = `Export failed: ${error.message}`;
      messageEl.dataset.tone = "error";
    }
  }
}

async function copyCvText() {
  if (!ensureGeneratedCvText()) return;
  try {
    await navigator.clipboard.writeText(state.generatedCvText);
    showSaveMessage("lpCvMessage", "Resume text copied.");
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = state.generatedCvText;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    showSaveMessage("lpCvMessage", "Resume text copied.");
  }
}

function printCv() {
  if (!ensureGeneratedCvText()) return;
  renderLivingPortfolio();
  window.print();
}

function downloadCvAsDoc() {
  if (!ensureGeneratedCvText()) return;
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>CareerOS Compass Resume</title></head><body><pre style="font-family:Arial,sans-serif;white-space:pre-wrap;line-height:1.45;">${escapeHtml(state.generatedCvText)}</pre></body></html>`;
  downloadBlob("careeros-compass-resume.doc", "application/msword", html);
  showSaveMessage("lpCvMessage", "Resume .doc downloaded.");
}

function downloadCvAsTxt() {
  if (!ensureGeneratedCvText()) return;
  downloadBlob("careeros-compass-resume.txt", "text/plain;charset=utf-8", state.generatedCvText);
  showSaveMessage("lpCvMessage", "Resume .txt downloaded.");
}

function ensureGeneratedCvText() {
  if (!state.generatedCvText) {
    state.livingPortfolioProfile = readLivingPortfolioProfile();
    if (!isLivingDraftEmpty() && validateLivingDraft().valid) {
      showSaveMessage("lpCvMessage", "You have an unsaved experience record. Please save it before updating the resume draft.");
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
  populateCareerStageOptions();
  populateProfileDatalists();
  populateProfileLanguageOptions();
  populateEducationLevelOptions();
  populateDegreeOptions();
  populateTargetIndustryOptions();
  $("#studentName").value = state.studentProfile.name;
  $("#studentEmail").value = state.studentProfile.email;
  $("#studentCareerStage").value = state.studentProfile.careerStage;
  $("#studentWorkEligibility").value = state.studentProfile.workEligibility;
  $("#studentPhone").value = state.studentProfile.phone;
  $("#studentLinkedinUrl").value = state.studentProfile.linkedinUrl;
  $("#studentGithubUrl").value = state.studentProfile.githubUrl;
  $("#studentPortfolioUrl").value = state.studentProfile.portfolioUrl;
  $("#studentUniversity").value = state.studentProfile.university;
  $("#studentEducationLevel").value = state.studentProfile.educationLevel;
  $("#studentDegree").value = state.studentProfile.degreeId;
  $("#customEducationMajor").value = state.studentProfile.customEducationMajor;
  $("#studentYear").value = state.studentProfile.year;
  $("#studentLocation").value = state.studentProfile.location;
  $("#studentSector").value = state.studentProfile.targetIndustry;
  $("#studentTargetRole").value = state.studentProfile.targetRole;
  $("#customTargetIndustry").value = state.studentProfile.customTargetIndustry;
  $("#studentPreferredLocation").value = state.studentProfile.preferredLocation || state.studentProfile.location;
  $("#studentWorkMode").value = state.studentProfile.workMode;
  $("#studentExperience").value = state.studentProfile.experienceLength;
  $("#otherCredentialText").value = state.studentProfile.otherCredentialText;
  $("#otherCredentialIssuer").value = state.studentProfile.otherCredentialIssuer;
  $("#customCareerAreaText").value = state.studentProfile.careerPreferences?.customBroadArea || "";
  $("#otherCareerInterestText").value = state.studentProfile.otherCareerInterestText;
  $("#studentEvidence").value = state.studentProfile.evidence;
  hydrateTargetIndustryControls();
  updateDemoValueStyles();
}

function readStudentProfile() {
  const degree = getDegreeById($("#studentDegree").value);
  const educationLevel = $("#studentEducationLevel").value;
  const targetIndustry = $("#studentSector").value;
  const capabilities = state.studentProfile.capabilities || normalizeProfileCapabilities(state.studentProfile);
  const credentials = state.studentProfile.credentials || [];
  const achievements = state.studentProfile.achievements || [];
  const portfolioEvidence = state.studentProfile.portfolioEvidence || [];
  const customProfileSignals = state.studentProfile.customProfileSignals || [];
  const careerStage = $("#studentCareerStage").value;
  const workEligibility = $("#studentWorkEligibility").value || "Not specified";
  const preferredLocation = $("#studentPreferredLocation").value.trim() || $("#studentLocation").value.trim();
  const targetRole = $("#studentTargetRole").value.trim();
  const targetBroadAreas = getSelectedTargetBroadAreas(state.studentProfile);
  const careerPreferences = {
    ...(state.studentProfile.careerPreferences || {}),
    careerStages: careerStage ? [careerStage] : [],
    targetBroadAreas,
    targetDomains: getInternalDomainsForBroadAreas(targetBroadAreas),
    customBroadArea: $("#customCareerAreaText").value.trim(),
    targetIndustries: targetIndustry ? [targetIndustry] : [],
    targetRoles: targetRole ? [targetRole] : [],
    preferredLocations: preferredLocation ? [preferredLocation] : [],
    workPreferences: $("#studentWorkMode").value ? [$("#studentWorkMode").value] : []
  };
  const selectedSkills = getFlatSelectedSkills(capabilities);
  const selectedCredentials = getFlatCredentials(credentials);
  const selectedCareerInterests = getFlatCareerInterests(state.studentProfile, careerPreferences);

  return normalizeStudentProfile({
    ...state.studentProfile,
    name: $("#studentName").value.trim(),
    email: $("#studentEmail").value.trim(),
    careerStage,
    workEligibility,
    phone: $("#studentPhone").value.trim(),
    linkedinUrl: $("#studentLinkedinUrl").value.trim(),
    githubUrl: $("#studentGithubUrl").value.trim(),
    portfolioUrl: $("#studentPortfolioUrl").value.trim(),
    university: $("#studentUniversity").value.trim(),
    educationLevel,
    degreeId: degree?.id || "",
    degree: degree?.label || "",
    customEducationMajor: $("#customEducationMajor").value.trim(),
    year: $("#studentYear").value,
    targetIndustry,
    targetSector: targetIndustry,
    customTargetIndustry: $("#customTargetIndustry").value.trim(),
    workMode: $("#studentWorkMode").value,
    location: $("#studentLocation").value.trim(),
    preferredLocation,
    targetRole,
    careerPreferences,
    capabilities,
    credentials,
    achievements,
    portfolioEvidence,
    customProfileSignals,
    selectedSkills,
    skills: selectedSkills,
    selectedCredentials,
    certificates: selectedCredentials,
    otherCredentialText: $("#otherCredentialText").value.trim(),
    otherCredentialIssuer: $("#otherCredentialIssuer").value.trim(),
    experienceLength: $("#studentExperience").value,
    selectedCareerInterests,
    careerInterests: selectedCareerInterests,
    otherCareerInterestText: $("#otherCareerInterestText").value.trim(),
    evidence: $("#studentEvidence").value.trim(),
    summary: $("#studentEvidence").value.trim()
  });
}

function bindCareerTrajectoryCoach() {
  ["trajectoryTrack", "trajectoryStartingPoint", "trajectoryLifeChapter", "trajectoryRisk"].forEach((id) => {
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
  const location = "Malaysia";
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
      ? `Evidence to add: ${missingProof.join(", ")}.`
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
  renderProfileSetupControls();
  renderTargetDomainSelector();
  renderProfileSignalSelector();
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
  if (!options.length) {
    select.disabled = true;
    select.innerHTML = `<option value="">No sector options available</option>`;
    return;
  }

  select.disabled = false;
  select.innerHTML = `
    <option value="">Select or keep exploratory</option>
    ${options.map((industry) => `<option value="${escapeHtml(industry)}">${escapeHtml(industry)}</option>`).join("")}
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
  }
  const meta = state.studentProfile.profileMeta || { mode: "user" };
  state.studentProfile.profileMeta = meta.mode === "sample"
    ? { ...meta, editedFromSample: true }
    : { ...meta, mode: "user" };
  state.isStudentDemoSample = state.studentProfile.profileMeta.mode === "sample";
  updateDemoValueStyles();
  renderProfileSetupControls();
}

function updateDemoValueStyles() {
  const fields = ["studentName", "studentEmail", "studentCareerStage", "studentWorkEligibility", "studentPhone", "studentLinkedinUrl", "studentGithubUrl", "studentPortfolioUrl", "studentUniversity", "studentEducationLevel", "studentDegree", "customEducationMajor", "studentYear", "studentLocation", "studentPreferredLocation", "studentSector", "studentTargetRole", "customTargetIndustry", "studentWorkMode", "studentExperience", "otherCredentialText", "otherCredentialIssuer", "otherCareerInterestText", "studentEvidence"];
  fields.forEach((id) => {
    const element = $(`#${id}`);
    if (element) element.classList.toggle("is-demo-value", state.studentProfile.profileMeta?.mode === "sample" && !state.editedDemoFields.has(id));
  });
  $("#studentDemoBadge")?.classList.toggle("is-hidden", state.studentProfile.profileMeta?.mode !== "sample");
}

function updateSkillCounts() {
  const profile = state.studentProfile;
  const capabilityCount = [
    ...getProfileSignalLabels(profile, "professionalSkills"),
    ...getProfileSignalLabels(profile, "toolsAndPlatforms"),
    ...getProfileSignalLabels(profile, "coreSkills"),
    ...getProfileSignalLabels(profile, "languages")
  ].length;
  const credentialCount = getProfileSignalLabels(profile, "credentials").length;
  const achievementCount = getProfileSignalLabels(profile, "achievements").length;
  const portfolioCount = getProfileSignalLabels(profile, "portfolioEvidence").length;
  const selectedAreas = getSelectedTargetBroadAreas(profile);
  const concreteAreaCount = selectedAreas.filter((areaId) => broadCareerGroups.some((group) => group.id === areaId)).length;
  const skillCount = $("#studentSkillCount");
  const credentialCounter = $("#studentCredentialCount");
  const interestCount = $("#studentInterestCount");
  if (skillCount) skillCount.textContent = `${capabilityCount + credentialCount + achievementCount + portfolioCount} profile signals selected`;
  if (credentialCounter) credentialCounter.textContent = `${credentialCount} credential${credentialCount === 1 ? "" : "s"} / ${achievementCount} achievement${achievementCount === 1 ? "" : "s"}`;
  if (interestCount) {
    interestCount.textContent = selectedAreas.includes("explore-multiple-areas")
      ? "Exploring multiple areas"
      : concreteAreaCount
        ? `${concreteAreaCount} area${concreteAreaCount === 1 ? "" : "s"} selected`
        : "Optional";
  }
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
  if (score >= 75) return "High fit";
  if (score >= 55) return "Good fit";
  if (score >= 35) return "Medium fit";
  return "Low fit";
}

function getFitScoreClass(score) {
  if (score >= 75) return "is-fit-high";
  if (score >= 55) return "is-fit-good";
  if (score >= 35) return "is-fit-medium";
  return "is-fit-low";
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
    ["Credentials", formatList(getProfileSignalLabels(profile, "credentials"), "None")],
    ["Achievements", formatList(getProfileSignalLabels(profile, "achievements"), "None")],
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
            <span class="score-pill ${getFitScoreClass(path.fit.score)}">${getFitBandFromScore(path.fit.score)}</span>
          </div>
          <p><strong>Why this may fit:</strong> ${path.fit.why}</p>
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
            <span>Credentials matched</span>
            <div class="tag-row">${renderTags(credentialTags, "Credential")}</div>
          </div>
          <div class="path-section">
            <span>Achievements and competitions</span>
            <div class="tag-row">${renderTags(getProfileSignalLabels(profile, "achievements").slice(0, 4), "Achievement")}</div>
          </div>
          <div class="path-section">
            <span>Skills or evidence to build next</span>
            <div class="tag-row">${renderTags([...path.fit.missingSkills, ...missingEvidence].slice(0, 5), "Gap")}</div>
          </div>
          ${path.fit.isPivot ? `<p class="pivot-warning">This is a pivot path. The profile needs stronger bridging evidence such as relevant credentials, projects, or experience.</p>` : ""}
          <p><strong>Things to keep in mind:</strong> ${path.tradeOffs}</p>
          <div class="path-section">
            <span>What to build next</span>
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

function toArrayValue(value) {
  if (Array.isArray(value)) return value.map((item) => String(item || "").trim()).filter(Boolean);
  return parseDelimitedList(value);
}

function getBuiltInMarketJobs() {
  const demoApplyUrls = {
    "role-1": "https://example.com/careeros-compass/demo/frontend-product-intern",
    "role-2": "https://example.com/careeros-compass/demo/data-analyst-intern",
    "role-3": "https://example.com/careeros-compass/demo/ai-product-intern",
    "role-4": "https://example.com/careeros-compass/demo/platform-api-intern"
  };

  return internships.map((item) => normalizeMarketJob({
    id: `careeros-seed-${item.id}`,
    source: "CareerOS Seed",
    externalId: item.id,
    title: item.role,
    company: item.company,
    location: item.location === "Remote" ? "Remote within Malaysia" : item.location,
    country: "Malaysia",
    remoteEligibility: item.location === "Remote" ? "Malaysia-based remote applicants" : "",
    workMode: item.workMode === "Remote" ? "Remote within Malaysia" : item.workMode,
    employmentType: "Internship",
    experienceLevel: "Internship",
    careerFamily: item.sector === "FinTech / Banking" ? "Finance / Banking" : item.role.includes("Data") ? "Data Analytics" : item.role.includes("API") ? "Backend Development" : item.role.includes("AI") ? "AI / Machine Learning" : "Frontend Development",
    industry: item.sector,
    descriptionSummary: item.description,
    requiredSkills: item.requiredSkills,
    niceSkills: item.niceSkills,
    applyUrl: demoApplyUrls[item.id],
    fetchedAt: "2026-06-14T00:00:00.000Z",
    preferredEvidence: item.preferredEvidence,
    growthValue: item.growthValue,
    employerNeeds: item.employerNeeds
  }));
}

function isValidClientApplyUrl(value) {
  try {
    const url = new URL(String(value || ""), window.location.href);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function derivePreferredEvidence(job) {
  const family = normalizeText(`${job.careerFamily || ""} ${job.industry || ""} ${job.title || ""}`);
  if (family.includes("frontend") || family.includes("design") || family.includes("ux")) {
    return ["Frontend project", "GitHub link", "UI prototype"];
  }
  if (family.includes("data") || family.includes("analytics") || family.includes("finance")) {
    return ["Dashboard project", "coursework report", "data cleaning notes"];
  }
  if (family.includes("ai") || family.includes("machine learning") || family.includes("product")) {
    return ["Hackathon", "AI workflow prototype", "product memo"];
  }
  if (family.includes("backend") || family.includes("software") || family.includes("cloud")) {
    return ["API project", "documentation", "deployment note"];
  }
  return ["coursework report", "documentation", "portfolio evidence"];
}

function normalizeMarketJob(job) {
  const title = job.title || job.role || "Untitled role";
  const source = job.source || "Unknown source";
  const requiredSkills = toArrayValue(job.requiredSkills || job.skills);
  const niceSkills = toArrayValue(job.niceSkills || job.preferredSkills).filter((skill) => !requiredSkills.includes(skill));
  const careerFamily = job.careerFamily || job.sector || job.industry || "General";
  const applyUrl = job.applyUrl || job.originalUrl || job.url || "";
  const sourceDomain = job.sourceDomain || getUrlHost(applyUrl);
  const seniority = job.seniority || job.experienceLevel || "Not specified";
  const verificationStatus = job.verificationStatus || (job.jobConfidenceScore >= 85 ? "verified" : job.jobConfidenceScore >= 70 ? "likely valid" : "unverified");

  return {
    id: job.id || job.externalId || `${source}-${title}-${job.company || ""}`,
    source,
    sourceDomain,
    externalId: job.externalId || job.jobId || "",
    title,
    role: title,
    company: job.company || job.employer || "Company not listed",
    location: job.location || "Malaysia",
    state: job.state || "",
    country: job.country || "Malaysia",
    remoteEligibility: job.remoteEligibility || "",
    workMode: job.workMode || "Not specified",
    employmentType: job.employmentType || "Not specified",
    seniority,
    experienceLevel: seniority,
    careerFamily,
    sector: careerFamily,
    industry: job.industry || job.sector || careerFamily,
    descriptionSummary: job.descriptionSummary || job.description || "",
    description: job.descriptionSummary || job.description || "",
    requiredSkills,
    niceSkills,
    preferredSkills: toArrayValue(job.preferredSkills || job.niceSkills),
    requiredCredentials: toArrayValue(job.requiredCredentials || job.mandatoryCredentials),
    preferredCredentials: toArrayValue(job.preferredCredentials || job.certifications),
    languageRequirements: toArrayValue(job.languageRequirements || job.languages),
    preferredEvidence: toArrayValue(job.preferredEvidence).length ? toArrayValue(job.preferredEvidence) : derivePreferredEvidence(job),
    postedAt: job.postedAt || job.datePosted || "",
    datePosted: job.datePosted || job.postedAt || "",
    expiresAt: job.expiresAt || "",
    applyUrl,
    originalUrl: job.originalUrl || applyUrl,
    discoveredFrom: job.discoveredFrom || job.originalUrl || applyUrl,
    fetchedAt: job.fetchedAt || job.lastVerifiedAt || job.lastSeenAt || "",
    firstSeenAt: job.firstSeenAt || "",
    lastSeenAt: job.lastSeenAt || "",
    lastVerifiedAt: job.lastVerifiedAt || "",
    activeStatus: job.activeStatus || "active",
    verificationStatus,
    jobConfidenceScore: Number.isFinite(Number(job.jobConfidenceScore)) ? Number(job.jobConfidenceScore) : null,
    confidenceReasons: toArrayValue(job.confidenceReasons),
    growthValue: job.growthValue || "Good for students building early evidence in this career direction.",
    employerNeeds: job.employerNeeds || "A student who can connect relevant skills with clear portfolio or coursework evidence."
  };
}

function getUrlHost(value) {
  try {
    return new URL(String(value || "")).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function isUsableMarketJob(job) {
  return Boolean(job.title && job.company && isValidClientApplyUrl(job.applyUrl) && job.activeStatus !== "inactive");
}

function getLatestJobTimestamp(jobs) {
  const timestamps = jobs
    .map((job) => job.snapshotCollectedAt || job.lastVerifiedAt || job.lastSeenAt || job.fetchedAt || job.postedAt || job.datePosted)
    .filter(Boolean)
    .map((value) => Date.parse(value))
    .filter((value) => !Number.isNaN(value))
    .sort((a, b) => b - a);
  return timestamps.length ? new Date(timestamps[0]).toISOString() : "";
}

function getMarketplaceSnapshotStats(jobs) {
  return {
    industries: new Set(jobs.map((job) => job.careerFamily || job.industry).filter(Boolean)).size,
    locations: new Set(jobs.map((job) => job.state || job.location).filter(Boolean)).size,
    verified: jobs.filter((job) => job.verificationStatus === "verified").length,
    likelyValid: jobs.filter((job) => job.verificationStatus === "likely valid").length
  };
}

async function fetchMarketDataFile(source) {
  const response = await fetch(`${source.url}?v=${Date.now()}`, {
    cache: "no-store",
    headers: { Accept: "application/json" }
  });
  if (!response.ok) return null;
  const payload = await response.json();
  const rawJobs = Array.isArray(payload) ? payload : payload.jobs;
  if (!Array.isArray(rawJobs) || !rawJobs.length) return null;
  const jobs = rawJobs.map(normalizeMarketJob).filter(isUsableMarketJob);
  if (!jobs.length) return null;
  return jobs;
}

function ensureMarketJobsLoaded() {
  if (state.marketJobsLoadStarted) return;
  state.marketJobsLoadStarted = true;
  loadMarketJobs();
}

async function loadMarketJobs() {
  const previousJobs = state.marketJobs.length ? state.marketJobs : getBuiltInMarketJobs();

  for (const source of marketDataFiles) {
    try {
      const jobs = await fetchMarketDataFile(source);
      if (!jobs) continue;
      state.marketJobs = jobs;
      state.marketDataStatus = {
        status: source.status,
        source: source.source,
        statusClass: source.statusClass,
        lastUpdated: getLatestJobTimestamp(jobs),
        message: "Loaded the local Malaysia snapshot."
      };
      if (state.currentView === "marketplace") renderOpportunityMarketplace();
      if (state.currentView === "employer") renderEmployerProofView();
      return;
    } catch {
      // Keep the previous displayed data and continue through the fallback chain.
    }
  }

  state.marketJobs = previousJobs;
  state.marketDataStatus = {
    status: "Built-in demonstration data",
    source: "existing hardcoded jobs",
    statusClass: "is-seed",
    lastUpdated: getLatestJobTimestamp(previousJobs),
    message: "Using built-in demonstration roles because the market dataset could not be loaded."
  };
  if (state.currentView === "marketplace") renderOpportunityMarketplace();
  if (state.currentView === "employer") renderEmployerProofView();
}

function getMarketplaceOpportunities() {
  return state.marketJobs.length ? state.marketJobs : getBuiltInMarketJobs();
}

function findMarketplaceOpportunityById(opportunityId) {
  const opportunities = getMarketplaceOpportunities();
  return opportunities.find((item) => item.id === opportunityId || item.externalId === opportunityId) || opportunities[0];
}

function formatMarketDate(value, fallback = "Not listed") {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return date.toLocaleDateString("en-MY", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function updateMarketplaceStatus(jobs) {
  const panel = $("#marketStatusPanel");
  if (!panel) return;
  const stats = getMarketplaceSnapshotStats(jobs);
  panel.classList.remove("is-current", "is-cached", "is-seed");
  panel.classList.add(state.marketDataStatus.statusClass || "is-seed");
  $("#marketCurrentStatus").textContent = state.marketDataStatus.status || "Built-in demonstration data";
  $("#marketLastUpdated").textContent = formatMarketDate(state.marketDataStatus.lastUpdated, "Not available");
  $("#marketJobCount").textContent = String(jobs.length);
  $("#marketIndustryCount").textContent = String(stats.industries);
  $("#marketLocationCount").textContent = String(stats.locations);
  $("#marketVerifiedCount").textContent = String(stats.verified);
  $("#marketLikelyCount").textContent = String(stats.likelyValid);
  $("#marketDataSource").textContent = state.marketDataStatus.source || "existing hardcoded jobs";
}

function setSelectOptions(select, values, defaultLabel, currentValue) {
  if (!select) return currentValue || "";
  const uniqueValues = [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
  select.innerHTML = [
    `<option value="">${escapeHtml(defaultLabel)}</option>`,
    ...uniqueValues.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`)
  ].join("");
  select.value = uniqueValues.includes(currentValue) ? currentValue : "";
  return select.value;
}

function populateMarketplaceFilters(jobs) {
  state.marketFilters.careerFamily = setSelectOptions($("#marketCareerFamilyFilter"), jobs.map((job) => job.careerFamily), "All career families", state.marketFilters.careerFamily);
  state.marketFilters.industry = setSelectOptions($("#marketIndustryFilter"), jobs.map((job) => job.industry), "All industries", state.marketFilters.industry);
  state.marketFilters.location = setSelectOptions($("#marketLocationFilter"), jobs.map((job) => job.location), "All locations", state.marketFilters.location);
  state.marketFilters.state = setSelectOptions($("#marketStateFilter"), jobs.map((job) => job.state), "All states", state.marketFilters.state);
  state.marketFilters.workMode = setSelectOptions($("#marketWorkModeFilter"), jobs.map((job) => job.workMode), "All work modes", state.marketFilters.workMode);
  state.marketFilters.employmentType = setSelectOptions($("#marketEmploymentTypeFilter"), jobs.map((job) => job.employmentType), "All employment types", state.marketFilters.employmentType);
  state.marketFilters.level = setSelectOptions($("#marketLevelFilter"), jobs.map((job) => job.seniority || job.experienceLevel), "All seniority levels", state.marketFilters.level);
  state.marketFilters.source = setSelectOptions($("#marketSourceFilter"), jobs.map((job) => job.sourceDomain || job.source), "All sources", state.marketFilters.source);
  const sortFilter = $("#marketSortFilter");
  if (sortFilter) sortFilter.value = state.marketFilters.sort || "fit";
  const stageFilter = $("#marketStageFilter");
  if (stageFilter) stageFilter.value = state.marketFilters.stage || "";
  const datePostedFilter = $("#marketDatePostedFilter");
  if (datePostedFilter) datePostedFilter.value = state.marketFilters.datePosted || "";
  const verificationFilter = $("#marketVerificationFilter");
  if (verificationFilter) verificationFilter.value = state.marketFilters.verificationStatus || "";
}

function getOpportunitySearchText(opportunity) {
  return normalizeText([
    opportunity.title,
    opportunity.company,
    opportunity.source,
    opportunity.sourceDomain,
    opportunity.location,
    opportunity.state,
    opportunity.workMode,
    opportunity.employmentType,
    opportunity.seniority,
    opportunity.experienceLevel,
    opportunity.careerFamily,
    opportunity.industry,
    opportunity.verificationStatus,
    opportunity.descriptionSummary,
    ...(opportunity.requiredSkills || []),
    ...(opportunity.niceSkills || []),
    ...(opportunity.requiredCredentials || []),
    ...(opportunity.preferredCredentials || []),
    ...(opportunity.languageRequirements || [])
  ].join(" "));
}

function matchesMarketStage(opportunity, stage) {
  if (!stage) return true;
  const text = normalizeText([
    opportunity.title,
    opportunity.employmentType,
    opportunity.seniority,
    opportunity.experienceLevel,
    opportunity.workMode
  ].join(" "));
  if (stage === "mid-level") return text.includes("mid");
  if (stage === "part-time") return text.includes("part time") || text.includes("part-time");
  if (stage === "full-time") return text.includes("full time") || text.includes("full-time");
  return text.includes(normalizeText(stage));
}

function matchesPostedDate(opportunity, filterValue) {
  if (!filterValue) return true;
  const postedAt = Date.parse(opportunity.postedAt || opportunity.datePosted || "");
  if (filterValue === "has-date") return !Number.isNaN(postedAt);
  if (Number.isNaN(postedAt)) return false;
  const days = Number(filterValue.replace("d", ""));
  if (!Number.isFinite(days)) return true;
  return Date.now() - postedAt <= days * 24 * 60 * 60 * 1000;
}

function getFilteredMarketplaceEntries(signal, opportunities) {
  const filters = state.marketFilters;
  const keyword = normalizeText(filters.keyword);
  const company = normalizeText(filters.company);
  const entries = opportunities
    .filter((opportunity) => !keyword || getOpportunitySearchText(opportunity).includes(keyword))
    .filter((opportunity) => !company || normalizeText(opportunity.company).includes(company))
    .filter((opportunity) => !filters.careerFamily || opportunity.careerFamily === filters.careerFamily)
    .filter((opportunity) => !filters.industry || opportunity.industry === filters.industry)
    .filter((opportunity) => !filters.location || opportunity.location === filters.location)
    .filter((opportunity) => !filters.state || opportunity.state === filters.state)
    .filter((opportunity) => !filters.workMode || opportunity.workMode === filters.workMode)
    .filter((opportunity) => !filters.employmentType || opportunity.employmentType === filters.employmentType)
    .filter((opportunity) => !filters.level || opportunity.seniority === filters.level || opportunity.experienceLevel === filters.level)
    .filter((opportunity) => matchesMarketStage(opportunity, filters.stage))
    .filter((opportunity) => !filters.source || opportunity.source === filters.source || opportunity.sourceDomain === filters.source)
    .filter((opportunity) => matchesPostedDate(opportunity, filters.datePosted))
    .filter((opportunity) => !filters.verificationStatus || opportunity.verificationStatus === filters.verificationStatus)
    .map((opportunity) => ({
      opportunity,
      fit: calculateOpportunityFit(signal, opportunity)
    }));

  return entries.sort((a, b) => {
    if (filters.sort === "newest") {
      return (Date.parse(b.opportunity.postedAt || b.opportunity.fetchedAt) || 0) - (Date.parse(a.opportunity.postedAt || a.opportunity.fetchedAt) || 0);
    }
    return b.fit.fitScore - a.fit.fitScore;
  });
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
  const portfolioProfile = readLivingPortfolioProfile();
  const professionalSkills = getProfileSignalLabels(profile, "professionalSkills");
  const toolsAndPlatforms = getProfileSignalLabels(profile, "toolsAndPlatforms");
  const coreSkills = getProfileSignalLabels(profile, "coreSkills");
  const languages = normalizeLanguageRecords(profile.capabilities?.languages || []);
  const credentials = normalizeSignalRecords(profile.credentials || [], "credential");
  const achievements = normalizeSignalRecords(profile.achievements || [], "achievement");
  const portfolioEvidence = normalizeSignalRecords(profile.portfolioEvidence || [], "portfolioEvidence");
  const profileSkills = uniqueStrings([...professionalSkills, ...toolsAndPlatforms, ...coreSkills]);
  const careerInterests = [
    ...toArrayValue(profile.selectedCareerInterests || profile.careerInterests),
    ...parseDelimitedList(profile.otherCareerInterestText)
  ];
  const portfolioSkills = getLivingPortfolioSkills();
  const careerDirections = getCareerPathRecommendations(profile).map((path) => path.fit.score < 35 ? `${path.title} (low fit)` : path.title);
  const records = getPortfolioRecords();
  const proofCount = getProofLinkCount(records);
  const topSkills = uniqueStrings([...professionalSkills, ...toolsAndPlatforms, ...coreSkills, ...portfolioSkills]).slice(0, 10);
  const cvReadinessNote = records.length
    ? `${records.length} saved record${records.length === 1 ? "" : "s"} available for your profile preview.`
    : "Add at least one experience record to strengthen your profile preview.";

  return {
    name: portfolioProfile.fullName || profile.name || "Student candidate",
    degree: portfolioProfile.degree || profile.degree || "Degree not set",
    targetRole: portfolioProfile.targetRole || getResolvedIndustry(profile) || "Target role not set",
    targetIndustry: getResolvedIndustry(profile),
    workMode: profile.workMode || "Work mode not set",
    location: portfolioProfile.location || profile.location || "Location not set",
    experienceLength: profile.experienceLength || "Experience not set",
    careerInterests,
    professionalSkills,
    toolsAndPlatforms,
    coreSkills,
    languages,
    credentials,
    achievements,
    portfolioEvidence,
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
    missing.push("Add a saved experience record");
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

function normalizeSkillSignal(value) {
  return normalizeText(value)
    .replace(/visualisation/g, "visualization")
    .replace(/cloud fundamentals/g, "cloud")
    .replace(/networking basics/g, "networking")
    .replace(/linux basics/g, "linux")
    .replace(/machine learning basics/g, "machine learning")
    .replace(/dashboard design/g, "data visualization")
    .replace(/ai prompting/g, "machine learning");
}

function hasSkillSignal(skills, targetSkill) {
  const normalizedTarget = normalizeSkillSignal(targetSkill);
  return skills.some((skill) => {
    const normalizedSkill = normalizeSkillSignal(skill);
    const skillTerms = normalizedSkill.split(/\s+/).filter((term) => term.length > 3);
    const targetTerms = normalizedTarget.split(/\s+/).filter((term) => term.length > 3);
    const hasSharedMeaningfulTerm = skillTerms.some((term) => targetTerms.includes(term));
    return normalizedSkill === normalizedTarget || normalizedSkill.includes(normalizedTarget) || normalizedTarget.includes(normalizedSkill) || hasSharedMeaningfulTerm;
  });
}

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function getSkillOverlapScore(matches, total, maxScore) {
  if (!total) return 0;
  const effectiveTotal = Math.max(1, Math.min(total, 6));
  return (Math.min(matches, effectiveTotal) / effectiveTotal) * maxScore;
}

function calculateEvidenceScore(matchedEvidence, studentSignal, maxScore = opportunityFitWeights.portfolioEvidence) {
  if (matchedEvidence.length >= 2) return maxScore;
  if (matchedEvidence.length === 1) return studentSignal.proofCount ? maxScore * 0.82 : maxScore * 0.65;
  return studentSignal.recordCount ? maxScore * 0.2 : 0;
}

function getOpportunityFullText(opportunity) {
  return normalizeSkillSignal([
    opportunity.title,
    opportunity.company,
    opportunity.location,
    opportunity.state,
    opportunity.workMode,
    opportunity.employmentType,
    opportunity.seniority,
    opportunity.experienceLevel,
    opportunity.careerFamily,
    opportunity.industry,
    opportunity.sector,
    opportunity.descriptionSummary,
    ...(opportunity.requiredSkills || []),
    ...(opportunity.niceSkills || [])
  ].join(" "));
}

function calculateCareerAlignmentScore(studentSignal, opportunity, maxScore = opportunityFitWeights.careerAlignment) {
  const targetText = normalizeSkillSignal([
    studentSignal.targetRole,
    studentSignal.targetIndustry,
    studentSignal.degree,
    ...(studentSignal.careerDirections || [])
  ].join(" "));
  const opportunityText = normalizeSkillSignal([
    opportunity.title,
    opportunity.careerFamily,
    opportunity.industry,
    opportunity.sector
  ].join(" "));

  if (!targetText || !opportunityText) return 0;
  const opportunityFamily = normalizeSkillSignal(opportunity.careerFamily);
  const targetIndustry = normalizeSkillSignal(studentSignal.targetIndustry);
  if ((opportunityFamily && targetText.includes(opportunityFamily)) || (targetIndustry && opportunityText.includes(targetIndustry))) return maxScore;
  const sharedTerms = ["software", "frontend", "backend", "data", "analytics", "ai", "machine learning", "cybersecurity", "cloud", "product", "business", "consulting", "finance", "banking", "accounting", "audit", "marketing", "design", "legal", "compliance", "engineering"];
  return sharedTerms.some((term) => targetText.includes(term) && opportunityText.includes(term)) ? maxScore * 0.67 : 0;
}

function calculateWorkModeScore(studentSignal, opportunity, maxScore = opportunityFitWeights.workMode) {
  const preference = normalizeText(studentSignal.workMode);
  const workMode = normalizeText(opportunity.workMode);
  if (!preference || preference.includes("not set") || !workMode || workMode.includes("not specified")) return maxScore * 0.55;
  if (workMode.includes(preference) || preference.includes(workMode)) return maxScore;
  if (preference.includes("hybrid") && (workMode.includes("remote") || workMode.includes("site"))) return maxScore * 0.82;
  if (preference.includes("remote") && workMode.includes("hybrid")) return maxScore * 0.76;
  if (preference.includes("on-site") && workMode.includes("hybrid")) return maxScore * 0.64;
  return maxScore * 0.2;
}

function calculateEducationExperienceScore(studentSignal, opportunity, maxScore = opportunityFitWeights.seniorityExperience) {
  const level = normalizeText(opportunity.experienceLevel);
  const targetRole = normalizeText(studentSignal.targetRole);
  const experience = normalizeText(studentSignal.experienceLength);
  if (level.includes("intern") && targetRole.includes("intern")) return maxScore;
  if ((level.includes("graduate") || level.includes("entry") || level.includes("junior")) && !experience.includes("2+")) return maxScore;
  if ((level.includes("senior") || level.includes("manager") || level.includes("director")) && (experience.includes("2+") || experience.includes("1-2"))) return maxScore * 0.72;
  if (level.includes("not specified")) return maxScore * 0.52;
  return maxScore * 0.42;
}

function calculateCareerInterestScore(studentSignal, opportunity, maxScore = opportunityFitWeights.careerInterests) {
  const interests = (studentSignal.careerInterests || []).map(normalizeSkillSignal).filter(Boolean);
  if (!interests.length) return maxScore * 0.35;
  const opportunityText = getOpportunityFullText(opportunity);
  const matched = interests.filter((interest) => opportunityText.includes(interest) || interest.split(/\s+/).some((term) => term.length > 3 && opportunityText.includes(term)));
  return getSkillOverlapScore(matched.length, interests.length, maxScore);
}

function calculateLocationScore(studentSignal, opportunity, maxScore = opportunityFitWeights.location) {
  const preferredLocation = normalizeText(studentSignal.location);
  const opportunityLocation = normalizeText([opportunity.location, opportunity.state, opportunity.remoteEligibility].join(" "));
  if (!preferredLocation || preferredLocation.includes("not set") || !opportunityLocation) return maxScore * 0.55;
  if (opportunityLocation.includes("remote")) return maxScore * 0.82;
  const locationTerms = preferredLocation.split(/[\s,/-]+/).filter((term) => term.length > 3);
  return locationTerms.some((term) => opportunityLocation.includes(term)) ? maxScore : maxScore * 0.45;
}

function splitOpportunitySkills(skills = []) {
  return skills.reduce((groups, skill) => {
    const type = findSignalCategory(skill);
    if (type === "toolsAndPlatforms") groups.toolsAndPlatforms.push(skill);
    else if (type === "coreSkills") groups.coreSkills.push(skill);
    else groups.professionalSkills.push(skill);
    return groups;
  }, { professionalSkills: [], toolsAndPlatforms: [], coreSkills: [] });
}

function calculateProfileSignalOverlap(studentItems, opportunityItems, maxScore, fallbackRatio = 0.25) {
  const items = uniqueStrings(opportunityItems || []);
  if (!items.length) return maxScore * fallbackRatio;
  const matches = items.filter((item) => hasSkillSignal(studentItems, item));
  return getSkillOverlapScore(matches.length, items.length, maxScore);
}

function getOpportunityCredentialRequirements(opportunity) {
  const requiredCredentials = toArrayValue(opportunity.requiredCredentials || opportunity.mandatoryCredentials || []);
  const preferredCredentials = toArrayValue(opportunity.preferredCredentials || opportunity.certifications || []);
  const text = normalizeText([
    opportunity.title,
    opportunity.descriptionSummary,
    opportunity.employerNeeds,
    ...(opportunity.requiredSkills || []),
    ...(opportunity.niceSkills || [])
  ].join(" "));
  const inferred = getCredentialSignalLabels()
    .filter((credential) => {
      const normalized = normalizeText(credential);
      const shortTokens = normalized.split(/\s+/).filter((token) => token.length >= 3);
      return text.includes(normalized) || shortTokens.some((token) => /acca|cpa|cfa|aws|azure|ccna|pmp|scrum|six|ifrs|cpr/.test(token) && text.includes(token));
    })
    .slice(0, 4);
  return {
    requiredCredentials: uniqueStrings(requiredCredentials),
    preferredCredentials: uniqueStrings([...preferredCredentials, ...inferred])
  };
}

function calculateCredentialFit(studentSignal, requiredCredentials, preferredCredentials) {
  const studentCredentials = (studentSignal.credentials || []).map((item) => item.label || item);
  const requiredMatches = requiredCredentials.filter((credential) => hasSkillSignal(studentCredentials, credential));
  const preferredMatches = preferredCredentials.filter((credential) => hasSkillSignal(studentCredentials, credential));
  return {
    requiredMatches,
    preferredMatches,
    requiredScore: requiredCredentials.length
      ? getSkillOverlapScore(requiredMatches.length, requiredCredentials.length, opportunityFitWeights.requiredCredentials)
      : opportunityFitWeights.requiredCredentials * 0.35,
    preferredScore: preferredCredentials.length
      ? getSkillOverlapScore(preferredMatches.length, preferredCredentials.length, opportunityFitWeights.preferredCredentials)
      : opportunityFitWeights.preferredCredentials * 0.28
  };
}

function calculateAchievementFit(studentSignal, opportunity, maxScore = opportunityFitWeights.achievements) {
  const achievementLabels = (studentSignal.achievements || []).map((item) => item.label || item);
  if (!achievementLabels.length) return 0;
  const opportunityText = getOpportunityFullText(opportunity);
  const relevant = achievementLabels.filter((achievement) => {
    const normalized = normalizeSkillSignal(achievement);
    if (opportunityText.includes(normalized)) return true;
    if (/hackathon|datathon|case|innovation|competition|published|research|moot|debate/.test(normalized)) {
      return /intern|graduate|analyst|product|research|software|data|consulting|legal|marketing/.test(opportunityText);
    }
    return false;
  });
  return relevant.length ? Math.min(maxScore, relevant.length * 1.6 + 1.2) : maxScore * 0.12;
}

function calculateLanguageFit(studentSignal, opportunity, maxScore = opportunityFitWeights.languageRequirements) {
  const opportunityText = getOpportunityFullText(opportunity);
  const studentLanguages = (studentSignal.languages || []).map((item) => item.label || item);
  const mentionedLanguages = profileLanguageOptions.filter((language) => opportunityText.includes(normalizeSkillSignal(language)));
  if (!mentionedLanguages.length) return maxScore * 0.45;
  const matches = mentionedLanguages.filter((language) => hasSkillSignal(studentLanguages, language));
  return getSkillOverlapScore(matches.length, mentionedLanguages.length, maxScore);
}

function calculateOpportunityFit(studentSignal, opportunity) {
  const requiredSkills = opportunity.requiredSkills || [];
  const niceSkills = opportunity.niceSkills || [];
  const requiredGroups = splitOpportunitySkills(requiredSkills);
  const niceGroups = splitOpportunitySkills(niceSkills);
  const professionalTargets = uniqueStrings([...requiredGroups.professionalSkills, ...niceGroups.professionalSkills]);
  const toolTargets = uniqueStrings([...requiredGroups.toolsAndPlatforms, ...niceGroups.toolsAndPlatforms]);
  const coreTargets = uniqueStrings([...requiredGroups.coreSkills, ...niceGroups.coreSkills]);
  const professionalMatches = professionalTargets.filter((skill) => hasSkillSignal(studentSignal.professionalSkills || [], skill));
  const toolMatches = toolTargets.filter((skill) => hasSkillSignal(studentSignal.toolsAndPlatforms || [], skill));
  const coreMatches = coreTargets.filter((skill) => hasSkillSignal(studentSignal.coreSkills || [], skill));
  const requiredMatches = [
    ...requiredGroups.professionalSkills.filter((skill) => hasSkillSignal(studentSignal.professionalSkills || [], skill)),
    ...requiredGroups.toolsAndPlatforms.filter((skill) => hasSkillSignal(studentSignal.toolsAndPlatforms || [], skill)),
    ...requiredGroups.coreSkills.filter((skill) => hasSkillSignal(studentSignal.coreSkills || [], skill))
  ];
  const niceMatches = [
    ...niceGroups.professionalSkills.filter((skill) => hasSkillSignal(studentSignal.professionalSkills || [], skill)),
    ...niceGroups.toolsAndPlatforms.filter((skill) => hasSkillSignal(studentSignal.toolsAndPlatforms || [], skill)),
    ...niceGroups.coreSkills.filter((skill) => hasSkillSignal(studentSignal.coreSkills || [], skill))
  ];
  const allStudentCapabilitySignals = uniqueStrings([
    ...(studentSignal.professionalSkills || []),
    ...(studentSignal.toolsAndPlatforms || []),
    ...(studentSignal.coreSkills || []),
    ...(studentSignal.profileSkills || []),
    ...(studentSignal.portfolioSkills || [])
  ]);
  const missingSkills = requiredSkills.filter((skill) => !hasSkillSignal(allStudentCapabilitySignals, skill));
  const matchedEvidence = getMatchedEvidence(opportunity);
  const missingProof = getMissingProof(opportunity);
  const credentialRequirements = getOpportunityCredentialRequirements(opportunity);
  const credentialFit = calculateCredentialFit(studentSignal, credentialRequirements.requiredCredentials, credentialRequirements.preferredCredentials);
  const scoreBreakdown = {
    professionalSkills: calculateProfileSignalOverlap(studentSignal.professionalSkills || [], professionalTargets, opportunityFitWeights.professionalSkills, 0.28),
    toolsAndPlatforms: calculateProfileSignalOverlap(studentSignal.toolsAndPlatforms || [], toolTargets, opportunityFitWeights.toolsAndPlatforms, 0.28),
    portfolioEvidence: calculateEvidenceScore(matchedEvidence, studentSignal, opportunityFitWeights.portfolioEvidence),
    requiredCredentials: credentialFit.requiredScore,
    preferredCredentials: credentialFit.preferredScore,
    coreSkills: calculateProfileSignalOverlap(studentSignal.coreSkills || [], coreTargets, opportunityFitWeights.coreSkills, 0.35),
    achievements: calculateAchievementFit(studentSignal, opportunity, opportunityFitWeights.achievements),
    languageRequirements: calculateLanguageFit(studentSignal, opportunity, opportunityFitWeights.languageRequirements),
    careerAlignment: calculateCareerAlignmentScore(studentSignal, opportunity, opportunityFitWeights.careerAlignment),
    workMode: calculateWorkModeScore(studentSignal, opportunity, opportunityFitWeights.workMode),
    seniorityExperience: calculateEducationExperienceScore(studentSignal, opportunity, opportunityFitWeights.seniorityExperience),
    location: calculateLocationScore(studentSignal, opportunity, opportunityFitWeights.location)
  };
  const fitScore = clampScore(Object.values(scoreBreakdown).reduce((sum, score) => sum + score, 0));
  const fitBand = getFitBandFromScore(fitScore);
  const matchedEvidenceLabels = matchedEvidence
    .slice(0, 3)
    .map((match) => `${match.entry.title || "Untitled record"} (${match.reasons.slice(0, 2).join(", ")})`);

  return {
    fitScore,
    fitBand,
    fitSignal: `${fitScore}/100 ${fitBand}`,
    scoreBreakdown,
    scoreWeights: opportunityFitWeights,
    matchedSkills: uniqueStrings([...requiredMatches, ...niceMatches, ...professionalMatches, ...toolMatches, ...coreMatches]),
    requiredMatches,
    niceMatches,
    professionalMatches,
    toolMatches,
    coreMatches,
    credentialMatches: uniqueStrings([...credentialFit.requiredMatches, ...credentialFit.preferredMatches]),
    missingSkills,
    matchedEvidence,
    matchedEvidenceLabels,
    missingProof,
    why: buildOpportunityFitReason(opportunity, requiredMatches, matchedEvidence, missingSkills, credentialFit),
    growth: opportunity.growthValue
  };
}

function buildOpportunityFitReason(opportunity, requiredMatches, matchedEvidence, missingSkills, credentialFit = { requiredMatches: [], preferredMatches: [] }) {
  const parts = [];
  if (requiredMatches.length) {
    parts.push(`${requiredMatches.join(", ")} already connect to required skills`);
  }
  const credentialMatches = uniqueStrings([...(credentialFit.requiredMatches || []), ...(credentialFit.preferredMatches || [])]);
  if (credentialMatches.length) {
    parts.push(`${credentialMatches.join(", ")} adds credential support`);
  }
  if (matchedEvidence.length) {
    parts.push(`${matchedEvidence.length} portfolio record${matchedEvidence.length === 1 ? "" : "s"} provide relevant evidence`);
  }
  if (missingSkills.length) {
    parts.push(`evidence to add remains for ${missingSkills.join(", ")}`);
  }
  return parts.length
    ? `${opportunity.company} is surfaced because ${parts.join("; ")}.`
    : `${opportunity.company} is adjacent to the current profile, but important skills and proof are still missing.`;
}

function updateMarketplaceModeControls(entries, totalJobs, pageInfo) {
  $all("[data-market-mode]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.marketMode === state.marketMode);
  });

  const summary = $("#marketModeSummary");
  if (!summary) return;
  const highMatches = entries.filter((entry) => entry.fit.fitScore >= 75).length;
  const goodMatches = entries.filter((entry) => entry.fit.fitScore >= 55 && entry.fit.fitScore < 75).length;
  const mediumMatches = entries.filter((entry) => entry.fit.fitScore >= 35 && entry.fit.fitScore < 55).length;
  const filteredText = entries.length === totalJobs
    ? `${entries.length} active roles`
    : `${entries.length} filtered roles from ${totalJobs} active roles`;
  const renderedText = entries.length
    ? ` Page ${pageInfo.currentPage} shows roles ${pageInfo.start + 1}-${pageInfo.end} (${marketJobsPerPage} per page).`
    : "";

  summary.innerHTML = state.marketMode === "match"
    ? `<strong>Automatic matching:</strong> CareerOS scores every filtered role with a 100-point model: professional skills 26, tools 14, portfolio evidence 16, credentials 13, core skills 8, achievements 4, language 3, career alignment 8, work mode 4, seniority 3, location 1. Ranking ${escapeHtml(filteredText)} with ${escapeHtml(String(highMatches))} high, ${escapeHtml(String(goodMatches))} good, and ${escapeHtml(String(mediumMatches))} medium matches.${escapeHtml(renderedText)}`
    : `<strong>All jobs:</strong> Browse the full fixed Malaysia market snapshot. Filtering covers ${escapeHtml(filteredText)}.${escapeHtml(renderedText)} Use filters for company, industry, state, seniority, work mode, source, date, or verification status.`;
}

function getMarketplacePageInfo(entriesLength) {
  const totalPages = Math.max(1, Math.ceil(entriesLength / marketJobsPerPage));
  const currentPage = Math.max(1, Math.min(state.marketCurrentPage || 1, totalPages));
  state.marketCurrentPage = currentPage;
  const start = (currentPage - 1) * marketJobsPerPage;
  const end = Math.min(start + marketJobsPerPage, entriesLength);
  return { currentPage, totalPages, start, end };
}

function getMarketplacePageNumbers(currentPage, totalPages) {
  const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  if (currentPage <= 4) {
    [2, 3, 4, 5].forEach((page) => pages.add(page));
  }
  if (currentPage >= totalPages - 3) {
    [totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1].forEach((page) => pages.add(page));
  }
  return [...pages].filter((page) => page >= 1 && page <= totalPages).sort((a, b) => a - b);
}

function renderPageButton(label, page, pageInfo, extraLabel = "") {
  const disabled = page < 1 || page > pageInfo.totalPages;
  const isActive = page === pageInfo.currentPage && !extraLabel;
  return `<button class="${isActive ? "is-active" : ""}" data-market-page="${escapeHtml(String(page))}" type="button" ${disabled ? "disabled" : ""} aria-label="${escapeHtml(extraLabel || `Page ${page}`)}">${escapeHtml(label)}</button>`;
}

function updateMarketplacePagination(entriesLength, pageInfo) {
  const pagination = $("#marketPagination");
  if (!pagination) return;
  if (entriesLength <= marketJobsPerPage) {
    pagination.classList.add("is-hidden");
    pagination.innerHTML = "";
    return;
  }

  pagination.classList.remove("is-hidden");
  const pageNumbers = getMarketplacePageNumbers(pageInfo.currentPage, pageInfo.totalPages);
  const controls = [
    renderPageButton("Prev", pageInfo.currentPage - 1, pageInfo, "Previous page")
  ];

  pageNumbers.forEach((page, index) => {
    if (index > 0 && page - pageNumbers[index - 1] > 1) {
      controls.push("<span>...</span>");
    }
    controls.push(renderPageButton(String(page), page, pageInfo));
  });

  controls.push(renderPageButton("Next", pageInfo.currentPage + 1, pageInfo, "Next page"));
  pagination.innerHTML = controls.join("");
}

function renderFitScoreBreakdown(fit) {
  const rows = [
    ["Professional skills", "professionalSkills"],
    ["Tools", "toolsAndPlatforms"],
    ["Portfolio", "portfolioEvidence"],
    ["Required credentials", "requiredCredentials"],
    ["Preferred credentials", "preferredCredentials"],
    ["Core skills", "coreSkills"],
    ["Achievements", "achievements"],
    ["Language", "languageRequirements"],
    ["Career", "careerAlignment"],
    ["Work mode", "workMode"],
    ["Seniority", "seniorityExperience"],
    ["Location", "location"]
  ];

  return rows
    .map(([label, key]) => `${label} ${Math.round(fit.scoreBreakdown[key] || 0)}/${fit.scoreWeights[key]}`)
    .join(", ");
}

function renderOpportunityMarketplace() {
  const signalContainer = $("#marketplaceCareerSignal");
  const cardContainer = $("#opportunityCards");
  if (!signalContainer || !cardContainer) return;

  const signal = getStudentCareerSignal();
  const opportunities = getMarketplaceOpportunities();
  populateMarketplaceFilters(opportunities);
  updateMarketplaceStatus(opportunities);
  const entries = getFilteredMarketplaceEntries(signal, opportunities);
  const pageInfo = getMarketplacePageInfo(entries.length);
  const visibleEntries = entries.slice(pageInfo.start, pageInfo.end);
  updateMarketplaceModeControls(entries, opportunities.length, pageInfo);
  updateMarketplacePagination(entries.length, pageInfo);

  signalContainer.innerHTML = `
    ${renderSignalItem("Target role", signal.targetRole)}
    ${renderSignalItem("Degree / major", signal.degree)}
    ${renderSignalItem("Top skills", signal.topSkills.length ? signal.topSkills.slice(0, 8).join(", ") : "Add skills in the Student Career OS")}
    ${renderSignalItem("Career interests", signal.careerInterests.length ? signal.careerInterests.slice(0, 6).join(", ") : "Add interests in the Student Career OS")}
    ${renderSignalItem("Career directions", signal.careerDirections.join(", ") || "Add basic information first, then generate your career view")}
    ${renderSignalItem("Saved experience records", String(signal.recordCount))}
    ${renderSignalItem("Proof links / proof notes", String(signal.proofCount))}
    ${renderSignalItem("Profile preview", signal.cvReadinessNote)}
  `;

  if (!entries.length) {
    cardContainer.innerHTML = `<div class="empty-state">No Malaysia roles match the current filters. Adjust the filters to explore the fixed snapshot.</div>`;
    return;
  }

  cardContainer.innerHTML = visibleEntries
    .map(({ opportunity, fit }) => `
        <article class="opportunity-card">
          <div class="card-head">
            <div>
              <span class="muted">${escapeHtml(opportunity.company)} - ${escapeHtml(opportunity.sourceDomain || opportunity.source)}</span>
              <h3>${escapeHtml(opportunity.title)}</h3>
            </div>
            <span class="score-pill ${getFitScoreClass(fit.fitScore)}">Match ${escapeHtml(String(fit.fitScore))}/100 - ${escapeHtml(fit.fitBand)}</span>
          </div>
          <p>${escapeHtml(opportunity.descriptionSummary)}</p>
          <div class="opportunity-meta">
            <span>${escapeHtml(opportunity.location)}</span>
            ${opportunity.state ? `<span>${escapeHtml(opportunity.state)}</span>` : ""}
            <span>${escapeHtml(opportunity.workMode)}</span>
            <span>${escapeHtml(opportunity.employmentType)}</span>
            <span>${escapeHtml(opportunity.seniority || opportunity.experienceLevel)}</span>
            <span>Source: ${escapeHtml(opportunity.sourceDomain || opportunity.source)}</span>
            <span>Posted: ${escapeHtml(formatMarketDate(opportunity.postedAt, "Not listed"))}</span>
            <span>${escapeHtml(opportunity.verificationStatus || "unverified")}</span>
            ${opportunity.jobConfidenceScore === null ? "" : `<span>Confidence: ${escapeHtml(String(opportunity.jobConfidenceScore))}/100</span>`}
          </div>
          <div class="path-section">
            <span>Skills matched</span>
            <div class="tag-row">${renderSafeTags(fit.matchedSkills, "Matched", "is-match")}</div>
          </div>
          <div class="path-section">
            <span>Matched Living Portfolio evidence</span>
            <div class="tag-row">${renderSafeTags(fit.matchedEvidenceLabels, "Evidence", "is-evidence")}</div>
          </div>
          <div class="path-section">
            <span>Credential signals matched</span>
            <div class="tag-row">${renderSafeTags(fit.credentialMatches, "Credential", "is-evidence")}</div>
          </div>
          <div class="path-section">
            <span>Missing or developing skills</span>
            <div class="tag-row">${renderSafeTags([...fit.missingSkills, ...fit.missingProof].slice(0, 5), "Gap", "is-gap")}</div>
          </div>
          <p><strong>CareerOS fit signal:</strong> ${escapeHtml(fit.fitSignal)}. ${escapeHtml(renderFitScoreBreakdown(fit))}.</p>
          <p><strong>Short matching explanation:</strong> ${escapeHtml(fit.why)}</p>
          <div class="opportunity-actions">
            <a class="primary-action" href="${escapeHtml(opportunity.applyUrl)}" target="_blank" rel="noopener noreferrer">View original job</a>
            <a class="secondary-action" href="${escapeHtml(opportunity.applyUrl)}" target="_blank" rel="noopener noreferrer">Apply</a>
            <button class="secondary-action" data-opportunity-preview="${escapeHtml(opportunity.id)}" type="button">Preview proof view</button>
          </div>
        </article>
      `)
    .join("");

  cardContainer.querySelectorAll("[data-opportunity-preview]").forEach((button) => {
    button.addEventListener("click", () => selectOpportunityAndPreviewEmployerView(button.dataset.opportunityPreview));
  });
}

function renderUniversityDemo() {
  renderUniversityCatalogControls();
  renderUniversityDbSummary();
  renderUniversityPlannerViews();
}

function renderUniversityPlannerViews() {
  renderCurriculumGapMap();
  renderCoursePlanner();
  renderInternshipPartnershipPlanner();
}

function getSelectedUniversityCatalog() {
  const selectedId = $("#universityDataset")?.value || universityCourseCatalogs[0]?.id;
  return universityCourseCatalogs.find((catalog) => catalog.id === selectedId) || universityCourseCatalogs[0];
}

function getUniversitySearchText(catalog) {
  return [
    catalog.university,
    catalog.shortName,
    catalog.campusLocation,
    catalog.campusType,
    ...(catalog.aliases || []),
    ...(catalog.programmeFamilies || []),
    ...(catalog.coopFocus || [])
  ].join(" ").toLowerCase();
}

function getUniversityOptionLabel(catalog) {
  if (!catalog) return "";
  return `${catalog.shortName} - ${catalog.campusLocation}`;
}

function getUniversitySearchQuery() {
  const input = $("#universitySearch");
  const selectedLabel = getUniversityOptionLabel(getSelectedUniversityCatalog());
  const value = input?.value.trim() || "";
  return value && value !== selectedLabel ? value : "";
}

function syncUniversityComboboxValue(force = false) {
  const input = $("#universitySearch");
  if (!input) return;
  const combo = $("#universityCombobox");
  if (!force && combo?.classList.contains("is-open") && document.activeElement === input) return;
  input.value = getUniversityOptionLabel(getSelectedUniversityCatalog());
}

function openUniversityCombobox() {
  const combo = $("#universityCombobox");
  const input = $("#universitySearch");
  if (combo) combo.classList.add("is-open");
  if (input) input.setAttribute("aria-expanded", "true");
  renderUniversitySearchResults();
}

function closeUniversityCombobox(restoreSelection = false) {
  const combo = $("#universityCombobox");
  const input = $("#universitySearch");
  const results = $("#universitySearchResults");
  if (combo) combo.classList.remove("is-open");
  if (input) {
    input.setAttribute("aria-expanded", "false");
    if (restoreSelection) syncUniversityComboboxValue(true);
  }
  if (results) {
    results.innerHTML = "";
    results.classList.remove("is-active");
  }
}

function highlightSearchMatch(text, query) {
  const rawText = String(text || "");
  const rawQuery = String(query || "").trim();
  if (!rawQuery) return escapeHtml(rawText);
  const index = rawText.toLowerCase().indexOf(rawQuery.toLowerCase());
  if (index < 0) return escapeHtml(rawText);
  return `${escapeHtml(rawText.slice(0, index))}<mark>${escapeHtml(rawText.slice(index, index + rawQuery.length))}</mark>${escapeHtml(rawText.slice(index + rawQuery.length))}`;
}

function moveUniversityResultFocus(step) {
  const buttons = $all("#universitySearchResults [data-university-select]");
  if (!buttons.length) return;
  const currentIndex = buttons.indexOf(document.activeElement);
  const nextIndex = currentIndex < 0 ? 0 : (currentIndex + step + buttons.length) % buttons.length;
  buttons[nextIndex].focus();
}

function handleUniversitySearchKeydown(event) {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    openUniversityCombobox();
    moveUniversityResultFocus(1);
  }
  if (event.key === "Enter") {
    const firstResult = $("#universitySearchResults [data-university-select]");
    if (firstResult && $("#universityCombobox")?.classList.contains("is-open")) {
      event.preventDefault();
      firstResult.click();
    }
  }
  if (event.key === "Escape") {
    event.preventDefault();
    closeUniversityCombobox(true);
  }
}

function handleUniversityResultsKeydown(event) {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    moveUniversityResultFocus(1);
  }
  if (event.key === "ArrowUp") {
    event.preventDefault();
    moveUniversityResultFocus(-1);
  }
  if (event.key === "Escape") {
    event.preventDefault();
    closeUniversityCombobox(true);
    $("#universitySearch")?.focus();
  }
}

function renderUniversitySearchResults() {
  const input = $("#universitySearch");
  const container = $("#universitySearchResults");
  if (!input || !container) return;
  const combo = $("#universityCombobox");
  const query = getUniversitySearchQuery();
  if (!combo?.classList.contains("is-open")) {
    container.innerHTML = "";
    container.classList.remove("is-active");
    return;
  }

  const selectedCatalog = getSelectedUniversityCatalog();
  const queryLower = query.toLowerCase();
  const matches = universityCourseCatalogs
    .filter((catalog) => !queryLower || getUniversitySearchText(catalog).includes(queryLower))
    .sort((a, b) => {
      if (a.id === selectedCatalog.id) return -1;
      if (b.id === selectedCatalog.id) return 1;
      return a.shortName.localeCompare(b.shortName);
    })
    .slice(0, query ? 12 : universityCourseCatalogs.length);

  container.classList.add("is-active");
  container.innerHTML = matches.length
    ? matches.map((catalog) => `
      <button data-university-select="${escapeHtml(catalog.id)}" role="option" aria-selected="${catalog.id === selectedCatalog.id ? "true" : "false"}" type="button">
        <strong>${highlightSearchMatch(catalog.university, query)}</strong>
        <span>${highlightSearchMatch(`${catalog.campusLocation} - ${catalog.campusType}`, query)}</span>
        ${catalog.id === selectedCatalog.id ? `<em>Selected</em>` : ""}
      </button>
    `).join("")
    : `<div class="university-search-empty">No matching Malaysia university found in this prototype database.</div>`;
}

function selectUniversityCatalog(catalogId) {
  const universitySelect = $("#universityDataset");
  if (universitySelect) universitySelect.value = catalogId;
  const programmeSelect = $("#universityProgramme");
  if (programmeSelect) programmeSelect.value = "";
  syncUniversityComboboxValue(true);
  closeUniversityCombobox();
  renderUniversityDemo();
}

function getSelectedUniversityYear() {
  return Number($("#universityStudentYear")?.value || 2);
}

function getSelectedUniversityProgramme() {
  return $("#universityProgramme")?.value || "";
}

function getSelectedUniversityCareerField() {
  const selectedId = $("#universityCareerField")?.value || "";
  return universityCareerFields.find((field) => field.id === selectedId) || null;
}

function getUniversityCareerTrack(fieldId, trackId) {
  const field = universityCareerFields.find((item) => item.id === fieldId);
  return field?.tracks.find((track) => track.id === trackId) || null;
}

function getSelectedUniversityCareerTrack() {
  const field = getSelectedUniversityCareerField();
  if (!field) return null;
  const selectedId = $("#universityCareerTrack")?.value || "";
  const track = getUniversityCareerTrack(field.id, selectedId);
  if (!track) return null;
  if (track?.isCustom) {
    const customLabel = $("#universityCustomCareerTrack")?.value.trim();
    return customLabel ? { ...track, label: customLabel, aliases: [customLabel, ...track.aliases] } : track;
  }
  return track;
}

function getSelectedLearningGoal() {
  return $("#universityLearningGoal")?.value || "career-proof";
}

function getSelectedUniversityInterests() {
  const signal = getStudentCareerSignal();
  return signal.careerInterests.length ? signal.careerInterests.slice(0, 3) : [];
}

function getAvailableUniversityProgrammes(catalog, year) {
  const programmes = (catalog?.courses || [])
    .filter((course) => !year || course.years?.includes(year))
    .flatMap((course) => course.programmes || []);
  return [...new Set(programmes)].filter(Boolean).sort((a, b) => a.localeCompare(b));
}

function findUniversityCareerTrack(trackId) {
  return universityCareerFields
    .flatMap((field) => field.tracks)
    .find((track) => track.id === trackId) || null;
}

function getProgrammeCareerSuggestions(programme) {
  if (!programme) return null;
  return universityProgrammeCareerSuggestions.find((suggestion) => suggestion.pattern.test(programme)) || null;
}

function handleUniversityProgrammeChange() {
  if (!getSelectedUniversityProgramme()) universityTrackWarning = "";
  renderUniversityDemo();
}

function renderUniversityCareerControls({ preserveTrackId = "", requireNewTrack = false } = {}) {
  const fieldSelect = $("#universityCareerField");
  const trackSelect = $("#universityCareerTrack");
  if (!fieldSelect || !trackSelect) return;

  const hasProgramme = Boolean(getSelectedUniversityProgramme());
  const previousFieldId = fieldSelect.value;
  if (!fieldSelect.options.length || fieldSelect.options[0]?.value !== "") {
    fieldSelect.innerHTML = `
      <option value="" disabled hidden>Select a career field</option>
      ${universityCareerFields
      .map((field) => `<option value="${escapeHtml(field.id)}">${escapeHtml(field.label)}</option>`)
      .join("")}
    `;
  }
  fieldSelect.disabled = !hasProgramme;
  fieldSelect.value = hasProgramme
    ? (universityCareerFields.some((field) => field.id === previousFieldId) ? previousFieldId : "")
    : "";

  if (!hasProgramme) {
    trackSelect.innerHTML = `<option value="" disabled hidden>Select a career track</option>`;
    trackSelect.value = "";
    trackSelect.disabled = true;
    universityTrackWarning = "";

    const customField = $("#universityCustomTrackField");
    if (customField) customField.classList.add("is-hidden");
    const customTrack = $("#universityCustomCareerTrack");
    if (customTrack) customTrack.value = "";

    const guidance = $("#universityTrackGuidance");
    if (guidance) guidance.textContent = "Select a programme / major before choosing a career field.";
    const suggestionContainer = $("#universityProgrammeSuggestions");
    if (suggestionContainer) suggestionContainer.innerHTML = "";
    return;
  }

  const field = getSelectedUniversityCareerField();
  if (!field) {
    trackSelect.innerHTML = `<option value="" disabled hidden>Select a career track</option>`;
    trackSelect.value = "";
    trackSelect.disabled = true;
    universityTrackWarning = "";

    const customField = $("#universityCustomTrackField");
    if (customField) customField.classList.add("is-hidden");
    const customTrack = $("#universityCustomCareerTrack");
    if (customTrack) customTrack.value = "";

    const guidance = $("#universityTrackGuidance");
    if (guidance) guidance.textContent = "Select a career field before choosing a career track.";
    return;
  }
  const priorTrackId = preserveTrackId || trackSelect.value;
  const isTrackInField = field.tracks.some((track) => track.id === priorTrackId);
  trackSelect.innerHTML = `
    <option value="" disabled hidden>Select a career track</option>
    ${field.tracks.map((track) => `<option value="${escapeHtml(track.id)}">${escapeHtml(track.label)}</option>`).join("")}
  `;
  trackSelect.disabled = false;
  trackSelect.value = isTrackInField ? priorTrackId : "";

  const selectedTrack = getSelectedUniversityCareerTrack();
  const customField = $("#universityCustomTrackField");
  if (customField) customField.classList.toggle("is-hidden", !selectedTrack?.isCustom);

  const guidance = $("#universityTrackGuidance");
  if (guidance) {
    guidance.textContent = universityTrackWarning || (selectedTrack
      ? `${field.label} field. ${selectedTrack.label} is the track used most heavily in the course-fit estimate.`
      : `${field.label} field selected. Choose a career track to generate a track-specific plan.`);
  }

  const suggestionContainer = $("#universityProgrammeSuggestions");
  const suggestion = getProgrammeCareerSuggestions(getSelectedUniversityProgramme());
  if (suggestionContainer) {
    if (!suggestion) {
      suggestionContainer.innerHTML = "";
    } else {
      const fields = suggestion.fields
        .map((fieldId) => universityCareerFields.find((item) => item.id === fieldId)?.label)
        .filter(Boolean);
      const tracks = suggestion.tracks
        .map(findUniversityCareerTrack)
        .filter(Boolean)
        .map((track) => track.label);
      suggestionContainer.innerHTML = `
        <strong>Programme-aware suggestions</strong>
        <span>Consider ${escapeHtml(fields.join(", "))}.</span>
        <div class="tag-row">${renderSafeTags(tracks, "Track")}</div>
      `;
    }
  }
}

function handleUniversityCareerFieldChange() {
  const field = getSelectedUniversityCareerField();
  const previousTrack = findUniversityCareerTrack($("#universityCareerTrack")?.value || "");
  const needsNewTrack = previousTrack && field && !field.tracks.some((track) => track.id === previousTrack.id);
  universityTrackWarning = needsNewTrack
    ? `${previousTrack.label} belongs to a different career field. Choose a career track within ${field.label}; your field was changed without replacing the track automatically.`
    : "";
  renderUniversityCareerControls({ preserveTrackId: previousTrack?.id || "", requireNewTrack: Boolean(needsNewTrack) });
  renderUniversityPlannerViews();
}

function getCleanCourseCreditInfo(course) {
  const creditInfo = String(course?.creditInfo || "").trim();
  if (!creditInfo) return "";
  if (/all rights reserved|privacy policy|site credits|disclaimer|sitemap/i.test(creditInfo)) return "";
  if (!/credit|module|semester|year|course|curriculum|programme/i.test(creditInfo)) return "";
  return creditInfo;
}

function renderCourseSourceNote(course) {
  const isOfficial = course.scrapeStatus === "official-page-extracted";
  const sourceLabel = isOfficial ? "Official page extracted" : "Local template fallback after official scan";
  return `
    <div class="path-section">
      <span>Source status</span>
      <p>${escapeHtml(sourceLabel)}</p>
      ${course.sourceUrl ? `<a class="subtle-inline-link" href="${escapeHtml(course.sourceUrl)}" target="_blank" rel="noopener">Open official source</a>` : ""}
    </div>
  `;
}

function renderUniversityCatalogControls() {
  const universitySelect = $("#universityDataset");
  if (universitySelect && !universitySelect.options.length) {
    universitySelect.innerHTML = universityCourseCatalogs
      .map((catalog) => `<option value="${escapeHtml(catalog.id)}">${escapeHtml(catalog.shortName)} - ${escapeHtml(catalog.campusLocation)}</option>`)
      .join("");
  }
  syncUniversityComboboxValue();

  const programmeSelect = $("#universityProgramme");
  if (programmeSelect) {
    const catalog = getSelectedUniversityCatalog();
    const selectedYear = getSelectedUniversityYear();
    const programmes = getAvailableUniversityProgrammes(catalog, selectedYear);
    const previousProgramme = programmeSelect.value;
    programmeSelect.innerHTML = `
      <option value="" disabled hidden>Select a programme / major</option>
      ${programmes.map((programme) => `<option value="${escapeHtml(programme)}">${escapeHtml(programme)}</option>`).join("")}
    `;
    programmeSelect.value = programmes.includes(previousProgramme) ? previousProgramme : "";
  }

  renderUniversityCareerControls();
  renderUniversitySearchResults();
}

function renderUniversityDbSummary() {
  const container = $("#universityDbSummary");
  if (!container) return;

  const catalog = getSelectedUniversityCatalog();
  const courseCount = universityCourseCatalogs.reduce((total, item) => total + item.courses.length, 0);
  const officialRecords = universityCourseCatalogs.reduce((total, item) => total + item.courses.filter((course) => course.scrapeStatus === "official-page-extracted").length, 0);
  const fallbackRecords = universityCourseCatalogs.reduce((total, item) => total + item.courses.filter((course) => course.scrapeStatus !== "official-page-extracted").length, 0);
  const programmeFamilies = new Set(universityCourseCatalogs.flatMap((item) => item.programmeFamilies)).size;
  const selectedProgrammes = getAvailableUniversityProgrammes(catalog, getSelectedUniversityYear()).length;

  container.innerHTML = `
    <article class="university-stat-card">
      <span>Malaysia universities</span>
      <strong>${escapeHtml(String(universityCourseCatalogs.length))}</strong>
      <p>Malaysia universities and local international branch campuses loaded into this offline planner.</p>
    </article>
    <article class="university-stat-card">
      <span>Official records</span>
      <strong>${escapeHtml(String(officialRecords))}</strong>
      <p>Records extracted from accessible public university pages and kept with source links.</p>
    </article>
    <article class="university-stat-card">
      <span>Local course records</span>
      <strong>${escapeHtml(String(courseCount))}</strong>
      <p>${escapeHtml(String(fallbackRecords))} fallback records keep the demo complete when official pages are blocked, dynamic, or too sparse.</p>
    </article>
    <article class="university-stat-card">
      <span>Programme families</span>
      <strong>${escapeHtml(String(programmeFamilies))}</strong>
      <p>${escapeHtml(String(selectedProgrammes))} selectable programmes are available for the chosen school and year.</p>
    </article>
    <article class="university-stat-card">
      <span>Selected school</span>
      <strong>${escapeHtml(catalog.shortName)}</strong>
      <p>${escapeHtml(catalog.campusLocation)}. ${escapeHtml(catalog.coopStatus)} co-op / internship pathway.</p>
    </article>
  `;
}

function getLearningGoalBoost(course, learningGoal) {
  if (learningGoal === "foundation") return course.years.includes(1) || course.skills.some((skill) => /programming|statistics|problem/i.test(skill)) ? 10 : 0;
  if (learningGoal === "coop-ready") return /internship|team|dashboard|feature|capstone|proof/i.test(course.evidence) ? 10 : 0;
  if (learningGoal === "industry-specialist") return course.years.some((year) => year >= 3) || course.skills.some((skill) => /security|machine|model|architecture/i.test(skill)) ? 10 : 0;
  return /publish|ship|write|create|build|document/i.test(course.evidence) ? 10 : 0;
}

const universityCareerFieldTerms = {
  "computing-information-technology": ["software", "web", "mobile", "cloud", "cyber", "security", "network", "systems", "programming"],
  "data-ai-mathematics": ["data", "analytics", "statistics", "mathematics", "machine learning", "artificial intelligence", "business intelligence"],
  "finance-economics": ["finance", "bank", "investment", "economics", "accounting", "financial"],
  "accounting-professional-services": ["accounting", "audit", "tax", "assurance", "compliance", "actuarial"],
  "management-marketing-entrepreneurship": ["business", "management", "marketing", "consult", "strategy", "operations", "entrepreneur"],
  "engineering-manufacturing": ["engineering", "manufacturing", "mechanical", "electrical", "civil", "chemical", "robotics"],
  "biology-chemistry-life-sciences": ["biology", "biotech", "biochemistry", "laboratory", "genetics", "microbiology"],
  "healthcare-medicine": ["medicine", "health", "clinical", "nursing", "pharmacy", "public health"],
  "psychology-behavioural-sciences": ["psychology", "behaviour", "cognitive", "people analytics"],
  "law-government-social-sciences": ["law", "policy", "government", "social", "political", "sociology"],
  "education-research": ["education", "teaching", "curriculum", "learning", "research"],
  "design-media-communications": ["design", "media", "communication", "journalism", "content", "film"],
  "environment-energy-sustainability": ["environment", "energy", "sustainability", "climate", "conservation", "esg"],
  "other-interdisciplinary": ["interdisciplinary", "social impact", "public interest", "communication"]
};

function getUniversityCourseText(course) {
  return [
    course.title,
    course.sourceFamily,
    ...(course.directions || []),
    ...(course.interests || []),
    ...(course.skills || []),
    course.evidence
  ].join(" ").toLowerCase();
}

function getUniversityTrackMatch(course, track) {
  const courseText = getUniversityCourseText(course);
  const direct = (course.directions || []).some((direction) => track.aliases.some((alias) => normalizeText(alias) === normalizeText(direction)));
  const capabilityHits = track.capabilityFocus.filter((capability) => courseText.includes(normalizeText(capability)));
  const areaHits = track.recommendedCourseAreas.filter((area) => courseText.includes(normalizeText(area)));
  return { direct, capabilityHits, areaHits, strength: (direct ? 34 : 0) + Math.min(28, capabilityHits.length * 8 + areaHits.length * 4) };
}

function getUniversityFieldMatch(course, field) {
  const courseText = getUniversityCourseText(course);
  const hits = (universityCareerFieldTerms[field.id] || []).filter((term) => courseText.includes(term));
  return { hits, strength: Math.min(14, hits.length * 5) };
}

function scoreUniversityCourse(course, field, track, year, interests, learningGoal, profileSkills) {
  const normalizedInterests = interests.map((item) => item.toLowerCase());
  const normalizedProfileSkills = profileSkills.map((item) => item.toLowerCase());
  const interestHits = course.interests.filter((interest) => normalizedInterests.some((item) => interest.toLowerCase().includes(item) || item.includes(interest.toLowerCase()))).length;
  const skillHits = course.skills.filter((skill) => normalizedProfileSkills.some((item) => skill.toLowerCase().includes(item) || item.includes(skill.toLowerCase()))).length;
  const trackMatch = getUniversityTrackMatch(course, track);
  const fieldMatch = getUniversityFieldMatch(course, field);
  let score = 12;
  if (course.years.includes(year)) score += 26;
  score += trackMatch.strength;
  score += fieldMatch.strength;
  score += Math.min(10, interestHits * 5);
  score += Math.min(8, skillHits * 4);
  score += getLearningGoalBoost(course, learningGoal);
  if (year >= 3 && course.years.some((item) => item >= 3)) score += 6;
  return { score: Math.min(100, score), trackMatch, fieldMatch };
}

function getRecommendedUniversityCourses() {
  const catalog = getSelectedUniversityCatalog();
  const field = getSelectedUniversityCareerField();
  const track = getSelectedUniversityCareerTrack();
  const year = getSelectedUniversityYear();
  const programme = getSelectedUniversityProgramme();
  const interests = getSelectedUniversityInterests();
  const learningGoal = getSelectedLearningGoal();
  const signal = getStudentCareerSignal();
  const profileSkills = signal.topSkills;
  if (!programme || !track) return [];

  const programmeCourses = catalog.courses.filter((course) => (course.programmes || []).includes(programme));
  const exactCourseCodes = new Set(programmeCourses.map((course) => course.code));
  const relatedFamilies = new Set(programmeCourses.map((course) => course.sourceFamily).filter(Boolean));
  const relatedDirections = new Set(programmeCourses.flatMap((course) => course.directions || []));
  const relatedCourses = catalog.courses.filter((course) => {
    if (exactCourseCodes.has(course.code)) return false;
    const familyHit = course.sourceFamily && relatedFamilies.has(course.sourceFamily);
    const directionHit = (course.directions || []).some((item) => relatedDirections.has(item));
    return familyHit || directionHit;
  });
  const targetCourses = [...programmeCourses, ...relatedCourses];

  return targetCourses
    .map((course) => {
      const result = scoreUniversityCourse(course, field, track, year, interests, learningGoal, profileSkills);
      return {
        course,
        score: Math.min(100, result.score + (exactCourseCodes.has(course.code) ? 8 : 0)),
        trackMatch: result.trackMatch,
        fieldMatch: result.fieldMatch
      };
    })
    .sort((a, b) => b.score - a.score);
}

function renderCurriculumGapMap() {
  const container = $("#curriculumGapMap");
  if (!container) return;
  const catalog = getSelectedUniversityCatalog();
  const field = getSelectedUniversityCareerField();
  const track = getSelectedUniversityCareerTrack();
  const programme = getSelectedUniversityProgramme();

  if (!programme || !track) {
    container.innerHTML = `<div class="empty-state">Choose a school, year, programme, and career track first. CareerOS will then show course gaps for that specific pathway.</div>`;
    return;
  }

  const coursesToReview = getRecommendedUniversityCourses()
    .filter((entry) => entry.trackMatch.direct || entry.fieldMatch.hits.length || entry.course.gapLevel !== "Low")
    .slice(0, 4);

  if (!coursesToReview.length) {
    container.innerHTML = `<div class="empty-state">No course gap records were found for ${escapeHtml(programme)} in this year. Try another year or direction.</div>`;
    return;
  }

  container.innerHTML = coursesToReview
    .map((course) => {
      const item = course.course || course;
      const gapClass = item.gapLevel.toLowerCase();
      return `
        <article class="university-mini-card">
          <div class="card-head">
            <div>
              <span class="muted">${escapeHtml(catalog.shortName)} - ${escapeHtml(item.code)}</span>
              <h3>${escapeHtml(item.title)}</h3>
            </div>
            <span class="gap-badge is-${escapeHtml(gapClass)}">Refresh need: ${escapeHtml(item.gapLevel)}</span>
          </div>
          <p class="panel-note">Review this course against ${escapeHtml(track.label)} capability needs within ${escapeHtml(field.label)} and student portfolio evidence.</p>
          <div class="path-section">
            <span>Where the course is strong</span>
            <div class="tag-row">${renderSafeTags(item.skills, "Skill")}</div>
          </div>
          <div class="path-section">
            <span>Career directions supported</span>
            <div class="tag-row">${renderSafeTags(item.directions, "Direction")}</div>
          </div>
          <div class="path-section">
            <span>Suggested course update</span>
            <p>${escapeHtml(item.evidence)}</p>
          </div>
          ${renderCourseSourceNote(item)}
        </article>
      `;
    })
    .join("");
}

function renderCoursePlanner() {
  const container = $("#coursePlannerOutput");
  if (!container) return;
  const summary = $("#coursePlannerSummary");
  const roadmap = $("#courseRoadmapOutput");

  const catalog = getSelectedUniversityCatalog();
  const selectedField = getSelectedUniversityCareerField();
  const selectedTrack = getSelectedUniversityCareerTrack();
  const selectedYear = getSelectedUniversityYear();
  const selectedProgramme = getSelectedUniversityProgramme();
  const selectedInterests = getSelectedUniversityInterests();
  const learningGoal = getSelectedLearningGoal();
  const recommended = getRecommendedUniversityCourses().slice(0, 4);

  if (!selectedProgramme) {
    if (summary) {
      summary.innerHTML = `
        <article class="university-planner-brief">
          <div>
            <span class="muted">${escapeHtml(catalog.university)} - Year ${escapeHtml(String(selectedYear))}</span>
            <h3>Select a programme to start course planning</h3>
            <p>Students first choose their school and year, then pick a programme so recommendations stay relevant to their degree path.</p>
          </div>
          <span class="score-pill">Waiting for programme</span>
        </article>
      `;
    }
    container.innerHTML = `<div class="empty-state">Choose a programme / major after selecting the school and year. Course matches, gap review, and co-op planning will update automatically.</div>`;
    if (roadmap) roadmap.innerHTML = "";
    return;
  }

  if (!selectedField) {
    if (summary) {
      summary.innerHTML = `
        <article class="university-planner-brief">
          <div>
            <span class="muted">${escapeHtml(catalog.university)} - ${escapeHtml(selectedProgramme)}</span>
            <h3>Choose a career field to refine this plan</h3>
            <p>Pick a broad field before choosing a specific career track.</p>
          </div>
          <span class="score-pill">Field needed</span>
        </article>
      `;
    }
    container.innerHTML = `<div class="empty-state">Choose a career field before selecting a career track. CareerOS will not choose one automatically.</div>`;
    if (roadmap) roadmap.innerHTML = "";
    return;
  }

  if (!selectedTrack) {
    if (summary) {
      summary.innerHTML = `
        <article class="university-planner-brief">
          <div>
            <span class="muted">${escapeHtml(catalog.university)} - ${escapeHtml(selectedProgramme)}</span>
            <h3>Choose a career track to refine this plan</h3>
            <p>${escapeHtml(selectedField.label)} is selected. Pick a specific track so course fit and capability guidance can be tailored.</p>
          </div>
          <span class="score-pill">Track needed</span>
        </article>
      `;
    }
    container.innerHTML = `<div class="empty-state">Choose a career track within ${escapeHtml(selectedField.label)}. CareerOS will not silently replace a previous track from another field.</div>`;
    if (roadmap) roadmap.innerHTML = "";
    return;
  }

  if (summary) {
    const topScore = recommended[0]?.score || 0;
    summary.innerHTML = `
      <article class="university-planner-brief">
        <div>
          <span class="muted">${escapeHtml(catalog.university)} - Year ${escapeHtml(String(selectedYear))} - ${escapeHtml(selectedProgramme)}</span>
          <h3>${escapeHtml(selectedTrack.label)} course plan</h3>
          <p>${escapeHtml(selectedTrack.reason)}</p>
          <div class="tag-row">${renderSafeTags(selectedTrack.recommendedCourseAreas, "Recommended area")}</div>
        </div>
        <span class="score-pill ${getFitScoreClass(topScore)}">Estimated course fit ${escapeHtml(String(topScore))}/100</span>
      </article>
    `;
  }

  if (!recommended.length) {
    container.innerHTML = `<div class="empty-state">No course records were found for ${escapeHtml(selectedProgramme)} in Year ${escapeHtml(String(selectedYear))}. Try another year or direction.</div>`;
    if (roadmap) roadmap.innerHTML = "";
    return;
  }

  container.innerHTML = `
    ${recommended.map(({ course, score, trackMatch }) => `
      <article class="university-mini-card">
        <div class="card-head">
          <div>
            <span class="muted">${escapeHtml(course.code)} - Year ${escapeHtml(course.years.join("/"))}</span>
            <h3>${escapeHtml(course.title)}</h3>
          </div>
          <span class="score-pill ${getFitScoreClass(score)}">${escapeHtml(String(score))}/100</span>
        </div>
        <div class="path-section">
          <span>Why this fits</span>
          <p>${escapeHtml(trackMatch.direct ? `Directly supports ${selectedTrack.label}.` : `Useful adjacent course for ${selectedTrack.label}.`)} ${trackMatch.capabilityHits.length || trackMatch.areaHits.length ? `Relevant areas: ${[...trackMatch.capabilityHits, ...trackMatch.areaHits].slice(0, 3).join(", ")}.` : "Availability of a dedicated track module is not confirmed; treat this as supporting capability development."} Interests matched: ${escapeHtml(course.interests.filter((interest) => selectedInterests.includes(interest)).join(", ") || "general readiness")}.</p>
        </div>
        <div class="path-section">
          <span>Skills and proof to build</span>
          <div class="tag-row">${renderSafeTags(course.skills, "Skill")}</div>
          <p>${escapeHtml(course.evidence)}</p>
        </div>
        ${getCleanCourseCreditInfo(course) ? `
          <div class="path-section">
            <span>Credit / structure note</span>
            <p>${escapeHtml(getCleanCourseCreditInfo(course))}</p>
          </div>
        ` : ""}
        ${course.courseStructure?.length ? `
          <div class="path-section">
            <span>Official course notes</span>
            <div class="tag-row">${renderSafeTags(course.courseStructure.slice(0, 3), "Note")}</div>
          </div>
        ` : ""}
        ${renderCourseSourceNote(course)}
      </article>
    `).join("")}
  `;

  if (roadmap) {
    const stages = [
      { label: "This semester", text: `Use ${recommended[0]?.course.title || "an available related course"} to build one proof artifact.` },
      { label: "Next semester", text: `Pair it with ${recommended[1]?.course.title || "another relevant course area"} to strengthen ${selectedTrack.label} readiness.` },
      { label: "Before co-op", text: selectedTrack.suggestedActivities.slice(0, 2).join(" Then ") + "." },
      { label: "Portfolio proof", text: `Turn coursework into a short evidence card: problem, tools, output, reflection, and link.` }
    ];
    roadmap.innerHTML = stages.map((stage, index) => `
      <article class="university-roadmap-step">
        <span>${escapeHtml(String(index + 1).padStart(2, "0"))}</span>
        <div>
          <strong>${escapeHtml(stage.label)}</strong>
          <p>${escapeHtml(stage.text)}</p>
        </div>
      </article>
    `).join("");
  }
}

function renderInternshipPartnershipPlanner() {
  const container = $("#internshipPartnershipPlanner");
  if (!container) return;
  const catalog = getSelectedUniversityCatalog();
  const track = getSelectedUniversityCareerTrack();
  const interests = getSelectedUniversityInterests();
  const year = getSelectedUniversityYear();
  const programme = getSelectedUniversityProgramme();

  if (!programme || !track) {
    container.innerHTML = `<div class="empty-state">Choose a programme and career track first. If this school or programme does not publish a co-op pathway, CareerOS will show a pending school-partnership status instead of inventing one.</div>`;
    return;
  }

  const partnerCards = universityInternshipPartners
    .map((partner) => {
      const partnerText = [partner.track, ...partner.interestSignals, ...partner.courseSignals].join(" ").toLowerCase();
      const directionHit = track.aliases.some((alias) => partnerText.includes(normalizeText(alias)));
      const interestHits = partner.interestSignals.filter((signal) => interests.some((interest) => signal.toLowerCase().includes(interest.toLowerCase()) || interest.toLowerCase().includes(signal.toLowerCase()))).length;
      return { partner, score: 45 + (directionHit ? 25 : 0) + Math.min(20, interestHits * 10) + (year >= 2 ? 10 : 0) };
    })
    .sort((a, b) => b.score - a.score);

  container.innerHTML = partnerCards
    .map(({ partner, score }) => {
      const readinessClass = partner.placementReadiness.toLowerCase();
      return `
        <article class="university-mini-card">
          <div class="card-head">
            <div>
              <span class="muted">${escapeHtml(catalog.shortName)} - ${escapeHtml(programme)} - ${escapeHtml(partner.seats)}</span>
              <h3>${escapeHtml(partner.track)}</h3>
            </div>
            <span class="readiness-badge is-${escapeHtml(readinessClass)}">Co-op fit ${escapeHtml(String(Math.min(100, score)))}/100</span>
          </div>
          <p class="panel-note">${escapeHtml(catalog.coopModel)} could point students toward ${escapeHtml(catalog.coopFocus.join(", "))}. Example partner set: ${escapeHtml(catalog.partnerExamples.slice(0, 4).join(", "))}.</p>
          <div class="path-section">
            <span>Courses that support this match</span>
            <div class="tag-row">${renderSafeTags(partner.courseSignals, "Course")}</div>
          </div>
          <div class="path-section">
            <span>Student interests that fit</span>
            <div class="tag-row">${renderSafeTags(partner.interestSignals, "Interest")}</div>
          </div>
          <div class="path-section">
            <span>Sample students to consider</span>
            <div class="tag-row">
              ${partner.suggestedStudents.map((student) => `<span class="tag">${escapeHtml(student.name)}: ${escapeHtml(student.year)}</span>`).join("")}
            </div>
          </div>
          <div class="path-section">
            <span>Why these students may fit</span>
            ${partner.suggestedStudents.map((student) => `
              <p>${escapeHtml(student.name)} has taken ${escapeHtml(student.courses.join(", "))} and is interested in ${escapeHtml(student.interests.join(", "))}.</p>
            `).join("")}
          </div>
          <div class="path-section">
            <span>School partnership status</span>
            <p>${escapeHtml(catalog.coopStatus === "Developing" ? `Waiting for ${catalog.shortName} to publish or confirm programme-specific co-op partners for ${programme}.` : `${catalog.coopStatus} pathway: ${catalog.coopModel}`)}</p>
          </div>
          <div class="path-section">
            <span>Suggested university action</span>
            <p>${escapeHtml(partner.suggestedAction)}</p>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderSignalItem(label, value) {
  return `
    <div>
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value || "Not set")}</strong>
    </div>
  `;
}

function renderSafeTags(items, label, className = "") {
  if (!items.length) {
    return `<span class="tag is-muted">${escapeHtml(label)}: none yet</span>`;
  }
  const extraClass = className ? ` ${escapeHtml(className)}` : "";
  return items.map((item) => `<span class="tag${extraClass}">${escapeHtml(label)}: ${escapeHtml(item)}</span>`).join("");
}

function selectOpportunityAndPreviewEmployerView(opportunityId) {
  state.selectedOpportunityId = opportunityId;
  renderEmployerProofView();
  setView("employer");
}

function renderEmployerProofView() {
  const container = $("#employerProofView");
  if (!container) return;

  const opportunity = findMarketplaceOpportunityById(state.selectedOpportunityId);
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
        ${renderSignalItem(`CareerOS fit signal for ${opportunity.title}`, fit.fitSignal)}
      </div>
    </section>

    <section class="panel">
      <div class="panel-heading">
        <p class="eyebrow">Why this candidate was surfaced</p>
        <h2>${escapeHtml(opportunity.title)} at ${escapeHtml(opportunity.company)}</h2>
      </div>
      <div class="path-section">
        <span>Matched skills</span>
        <div class="tag-row">${renderSafeTags(fit.matchedSkills, "Matched", "is-match")}</div>
      </div>
      <div class="path-section">
        <span>Relevant experience records</span>
        <div class="tag-row">${renderSafeTags(fit.matchedEvidenceLabels, "Evidence", "is-evidence")}</div>
      </div>
      <div class="path-section">
        <span>Credential signals</span>
        <div class="tag-row">${renderSafeTags(fit.credentialMatches, "Credential", "is-evidence")}</div>
      </div>
      <div class="path-section">
        <span>Evidence to add / development areas</span>
        <div class="tag-row">${renderSafeTags([...fit.missingSkills, ...fit.missingProof].slice(0, 5), "Gap", "is-gap")}</div>
      </div>
      <p class="panel-note">${escapeHtml(opportunity.employerNeeds)}</p>
      <p class="panel-note">${escapeHtml(fit.growth)}</p>
    </section>

    <section class="panel candidate-potential-panel full-span" id="candidatePotentialSnapshot"></section>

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
          <p class="eyebrow">Employer Review</p>
          <h2>Before contacting this student</h2>
          <p class="panel-note">Use this checklist to confirm the student's evidence is clear enough before starting a conversation.</p>
        </div>
      </div>
      <div class="review-checklist">
        <label><input type="checkbox"> Open and review the proof links</label>
        <label><input type="checkbox"> Check whether the projects match this role</label>
        <label><input type="checkbox"> Review how clearly the student explains their work</label>
        <label><input type="checkbox"> Decide whether to contact this student</label>
        <label class="wide-field">Employer note<textarea id="employerReviewNote" placeholder="Write a short note, e.g. ask for a GitHub link, clarify project scope, or note why the student looks suitable."></textarea></label>
      </div>
      <div class="form-actions">
        <button class="primary-action" data-proof-action="ready" type="button">Ready to contact student</button>
        <button class="secondary-action" data-proof-action="request-proof" type="button">Ask student for more proof</button>
      </div>
      <p class="save-message" id="employerProofMessage" role="status"></p>
    </section>
  `;

  renderCandidatePotentialSnapshot();

  container.querySelectorAll("[data-proof-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const message = button.dataset.proofAction === "ready"
        ? "Marked as ready to contact. In a real system, the employer could now start a conversation with the student."
        : "Proof request prepared. In a real system, the student would be asked to add stronger evidence or links.";
      showSaveMessage("employerProofMessage", message);
    });
  });
}

function renderCandidatePotentialSnapshot() {
  const container = $("#candidatePotentialSnapshot");
  if (!container) return;

  container.innerHTML = `
    <div class="panel-heading">
      <p class="eyebrow">Candidate Signals</p>
      <h2>Candidate Potential Snapshot</h2>
      <p class="panel-note">A simple recruiter-facing view of the student's likely growth direction based on academic performance, experience signals, awards, interests, and working style.</p>
      <p class="demo-note">This is a simple demo using sample signals. A real version would need authorised academic records, verified awards, internship feedback, behavioural data, employer outcomes, and AI-assisted analysis. It does not predict a candidate's future performance.</p>
    </div>
    ${renderPotentialSignalSummary()}
    ${renderPotentialTrendChart()}
    ${renderGrowthDrivers()}
    ${renderRecruiterInterpretation()}
  `;
}

function renderPotentialSignalSummary() {
  const profile = candidatePotentialSignals.profile;
  const academicStart = candidatePotentialSignals.academicTrend[0];
  const academicCurrent = candidatePotentialSignals.academicTrend[candidatePotentialSignals.academicTrend.length - 1];
  return `
    <div class="potential-summary-grid">
      <article class="potential-summary-card">
        <span>Academic standing</span>
        <h3>${escapeHtml(profile.academicStanding)}</h3>
        <p>${escapeHtml(profile.degree)} - ${escapeHtml(profile.year)}</p>
        <p>Academic trend: ${escapeHtml(academicStart.label)} ${escapeHtml(academicStart.value)} to ${escapeHtml(academicCurrent.label)} ${escapeHtml(academicCurrent.value)}.</p>
      </article>
      <article class="potential-summary-card">
        <span>Target direction</span>
        <h3>${escapeHtml(profile.targetDirection)}</h3>
        <p>Experience signal points toward early product-facing technical work.</p>
      </article>
      <article class="potential-summary-card">
        <span>Personality / working style</span>
        <h3>Working style signal</h3>
        <p>${escapeHtml(profile.personalityStyle)}</p>
      </article>
      <article class="potential-summary-card">
        <span>Interests and motivation</span>
        <h3>Interest pattern</h3>
        <div class="signal-tag-list">${renderSafeTags(profile.interests, "Interest")}</div>
      </article>
    </div>
  `;
}

function renderPotentialTrendChart() {
  const trend = candidatePotentialSignals.potentialTrend;
  const chartWidth = 640;
  const chartHeight = 260;
  const paddingX = 56;
  const paddingTop = 32;
  const paddingBottom = 62;
  const minValue = 50;
  const maxValue = 92;
  const usableWidth = chartWidth - paddingX * 2;
  const usableHeight = chartHeight - paddingTop - paddingBottom;
  const getX = (index) => paddingX + (usableWidth / (trend.length - 1)) * index;
  const getY = (value) => paddingTop + usableHeight - ((value - minValue) / (maxValue - minValue)) * usableHeight;
  const points = trend
    .map((item, index) => `${getX(index).toFixed(1)},${getY(item.value).toFixed(1)}`)
    .join(" ");
  const markers = trend
    .map((item, index) => {
      const x = getX(index);
      const y = getY(item.value);
      return `
        <g>
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" class="potential-trend-dot"></circle>
          <text x="${x.toFixed(1)}" y="${(chartHeight - 34).toFixed(1)}" class="potential-trend-stage">${escapeHtml(item.stage)}</text>
          <text x="${x.toFixed(1)}" y="${(y - 12).toFixed(1)}" class="potential-trend-label">${escapeHtml(item.label)}</text>
        </g>
      `;
    })
    .join("");

  return `
    <article class="potential-trend-card">
      <div class="panel-heading">
        <h3>Potential growth trend</h3>
        <p class="panel-note">Sample trend based on academic momentum, experience signals, awards, interests, and learning behaviour.</p>
      </div>
      <div class="potential-line-chart" aria-label="Potential growth trend chart">
        <svg viewBox="0 0 ${chartWidth} ${chartHeight}" role="img" aria-label="Upward line chart showing sample potential trend">
          <line x1="${paddingX}" y1="${paddingTop}" x2="${paddingX}" y2="${chartHeight - paddingBottom}" class="potential-chart-axis"></line>
          <line x1="${paddingX}" y1="${chartHeight - paddingBottom}" x2="${chartWidth - paddingX}" y2="${chartHeight - paddingBottom}" class="potential-chart-axis"></line>
          <text x="18" y="${paddingTop + 4}" class="potential-y-label">Strong potential signal</text>
          <text x="18" y="${chartHeight - paddingBottom + 4}" class="potential-y-label">Low potential signal</text>
          <polyline points="${points}" class="potential-trend-line"></polyline>
          ${markers}
        </svg>
      </div>
    </article>
  `;
}

function renderGrowthDrivers() {
  return `
    <div>
      <div class="panel-heading">
        <h3>Why the trend may improve</h3>
      </div>
      <div class="growth-driver-grid">
        ${candidatePotentialSignals.growthDrivers
          .map((driver) => `
            <article class="growth-driver-card">
              <h3>${escapeHtml(driver.title)}</h3>
              <p>${escapeHtml(driver.text)}</p>
            </article>
          `)
          .join("")}
      </div>
    </div>
  `;
}

function renderRecruiterInterpretation() {
  return `
    <article class="recruiter-interpretation-card">
      <h3>Recruiter interpretation</h3>
      <p>${escapeHtml(candidatePotentialSignals.recruiterInterpretation)}</p>
      <div class="development-outlook-list">
        ${candidatePotentialSignals.developmentOutlook
          .map((item) => `
            <div>
              <span>${escapeHtml(item.stage)}</span>
              <p>${escapeHtml(item.text)}</p>
            </div>
          `)
          .join("")}
      </div>
    </article>
  `;
}

function renderProofCvPreview(signal, records) {
  if (state.generatedCvText) {
    return `<article class="cv-preview"><pre class="cv-text">${escapeHtml(state.generatedCvText)}</pre></article>`;
  }

  const topRecords = records.slice(0, 3).map((entry) => entry.title).filter(Boolean);
  const summary = records.length
    ? `${signal.degree} candidate targeting ${signal.targetRole}. Saved experience records include ${topRecords.join(", ") || "documented work"} with student-submitted responsibilities, tools, outcomes, and optional proof notes.`
    : `${signal.degree} candidate targeting ${signal.targetRole}. Add experience records to make this profile stronger.`;

  return `<article class="cv-preview"><p class="cv-text">${escapeHtml(summary)}</p></article>`;
}

function renderEmployerEvidenceList(records) {
  if (!records.length) {
    return `<div class="empty-state">No experience records yet. Ask the student to add project, coursework, internship, research, certificate, or leadership evidence.</div>`;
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
            <h3>${escapeHtml(entry.title || "Untitled experience record")}</h3>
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
