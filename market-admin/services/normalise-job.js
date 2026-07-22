"use strict";

const CAREER_FAMILIES = [
  "Software Engineering", "IT / Cloud", "Data / Analytics", "AI / Machine Learning", "Cybersecurity",
  "Accounting / Audit", "Finance", "Sales", "Marketing", "Product Management", "Design / UX",
  "Media / Creative", "Human Resources", "Customer Service", "Logistics / Supply Chain", "Operations",
  "Administration", "Hospitality / Tourism", "Food and Beverage", "Engineering", "Education",
  "Legal / Compliance", "Healthcare", "Other"
];

const INDUSTRIES = [
  "Technology", "Financial Services", "Professional Services", "Retail / E-commerce", "Manufacturing",
  "Logistics", "Hospitality", "Education", "Healthcare", "Property / Construction", "Media / Advertising",
  "Government / Public Sector", "Other"
];

const text = (value) => Array.isArray(value) ? value.join(" ").toLowerCase() : String(value || "").toLowerCase();
const accountingSignal = /\b(accounting|accountant|accounts? payable|accounts? receivable|bookkeep|audit|taxation?|tax filing|reconciliation|general ledger|financial report|financial statement|double-entry|payroll|invoic|acca|ifrs)\b/i;
const salesSignal = /\b(sales|selling|business development|client acquisition|lead generation|revenue target|sales target|close deals?|prospecting|key accounts?|commercial target)\b/i;

const titleRules = [
  ["Healthcare", /\b(nurse|nursing|doctor|medical officer|medical science|health representative|pharmacist|pharmacy|dentist|dental|therapist|clinical|healthcare|radiograph|optometr|dietitian|nutritionist|clinic assistant|animal caretaker|provider information specialist)\b/i],
  ["Legal / Compliance", /\b(lawyer|legal|paralegal|compliance|company secretary|corporate secretar\w*|risk governance|agency governance|secretarial assistant)\b/i],
  ["Education", /\b(teacher|lecturer|professor|tutor|educator|academic|trainer|learning facilitator|curriculum|student counsellor|interventionist)\b/i],
  ["Human Resources", /\b(human resources?|hr executive|hr intern|talent acquisition|recruiter|recruitment|people operations|payroll specialist)\b/i],
  ["Accounting / Audit", /\b(accountant|accounting|audit(?:or)?|bookkeep|tax associate|tax consultant|accounts? payable|accounts? receivable|finance account)\b/i],
  ["Finance", /\b(financial analyst|financial planning|finance executive|finance intern|investment|wealth|treasury|credit analyst|banking|actuar\w*|claims|pricing|equity research|withholding tax)\b/i],
  ["Sales", /\b(sales|salesperson|business development|key account manager|relationship manager|telesales|retail associate|retail assistant|commercial executive|cashier|client advisor)\b/i],
  ["Marketing", /\b(marketing|brand executive|brand manager|growth executive|seo|sem specialist|social media|public relations|communications executive|campaign)\b/i],
  ["Product Management", /\b(product manager|product owner|product management|product intern|product executive)\b/i],
  ["Media / Creative", /\b(videograph|video editor|photograph|content creator|content moderator|copywriter|writer|journalist|editor|animator|motion graphic|producer|creative director|art director)\b/i],
  ["Design / UX", /\b(interior design|ui\s*\/\s*ux|ux|user experience|user interface|graphic design(?:er)?|web design|product design|industrial design|visual designer|design intern|architect(?:ure)?|drafter)\b/i],
  ["Logistics / Supply Chain", /\b(supply chain|logistics|warehouse|procurement|purchasing|inventory|freight|shipping|transport coordinator|demand planner|material planner|driver)\b/i],
  ["Food and Beverage", /\b(chef|cook|tukang masak|commis|barista|bartender|waiter|waitress|kitchen|restaurant crew|restaurant staff|food and beverage|f&b|fats and oils|milktea|baker|pastry|culinary)\b/i],
  ["Hospitality / Tourism", /\b(hotel|hospitality|tourism|travel consultant|tour guide|front office|front desk|guest (?:relations|service|experience)|reservations?|housekeep\w*|concierge|events? executive|event coordinator|steward|room controller|laundry attendant|uniform attendant|public area attendant|banquet coordinator|outlet manager|restaurant manager|restaurant & bar manager|glamping resort)\b/i],
  ["Customer Service", /\b(customer service|customer support|customer experience|contact cent(?:er|re)|call cent(?:er|re)|client service|service desk representative|telephone operator)\b/i],
  ["Administration", /\b(administrative|administration|administrator|business administrator|admin assistant|office assistant|secretary|personal assistant|receptionist|data entry clerk)\b/i],
  ["Operations", /\b(operations? executive|operations? manager|operations? intern|internship operation|management trainee - operation|business operations|project coordinator|project executive|project manager|management consulting|facility management|release management|production (?:executive|manager|supervisor|assistant supervisor)|plantation|safety & health|safety,? health|health & safety|hseq|hygiene|loss prevention|quality intern)\b/i],
  ["Cybersecurity", /\b(cyber ?security|information security|security analyst|security consultant|penetration test|soc analyst|security engineer)\b/i],
  ["AI / Machine Learning", /\b(machine learning|artificial intelligence|ai engineer|ai intern|aiot|nlp engineer|computer vision|data scientist|data science)\b/i],
  ["Data / Analytics", /\b(data analyst|business intelligence|bi analyst|analytics|data engineer|database analyst|reporting analyst|hadoop engineer)\b/i],
  ["IT / Cloud", /\b(cloud|devops|site reliability|sre|network engineer|network administrator|systems? administrator|it intern|it support|it manager|assistant it manager|technical support|endpoint support|application (?:maintenance|support)|production support|helpdesk|infrastructure|enterprise architect|solutions? architect|erp consultant|sap consultant|oracle .+ consultant|murex|as400|risk system analyst|mis executive)\b/i],
  ["Software Engineering", /\b(software engineer|software developer|developer|development team lead|programmer|front[ -]?end|back[ -]?end|full[ -]?stack|web developer|mobile developer|android developer|android test engineer|ios developer|application developer|qa engineer|quality assurance engineer|test automation|tester)\b/i],
  ["Engineering", /\b(civil engineer|mechanical engineer|electrical engineer|electronic engineer|chemical engineer|process engineer|manufacturing engineer|industrial engineer|project engineer|site engineer|duty engineer|maintenance talent|site manager|site safety supervisor|site supervisor|construction|quantity surveyor|technician|chemist|machine operator|quality control|quality services|qc inspector|qaqc|test development engineering|test management trainee|crane operator|mould supervisor|concrete supervisor|finishing supervisor|environmental officer|engineer)\b/i],
  ["Administration", /\b(document control|document controller)\b/i]
];

const fallbackSignals = [
  ["Accounting / Audit", accountingSignal], ["Finance", /\b(finance|financial planning|investment advisory|actuarial|capital management|claims management)\b/i], ["Sales", salesSignal],
  ["Marketing", /\b(digital marketing|content marketing|branding|campaign|seo|social media marketing)\b/i],
  ["Logistics / Supply Chain", /\b(supply chain|warehouse|inventory|procurement|logistics|freight)\b/i],
  ["Customer Service", /\b(customer service|customer satisfaction|complaint handling|call cent(?:er|re))\b/i],
  ["Media / Creative", /\b(video production|videography|photography|storyboarding|copywriting|creative content)\b/i],
  ["Design / UX", /\b(interior design|space planning|autocad|figma|user research|wirefram|prototyping)\b/i],
  ["Software Engineering", /\b(programming|javascript|typescript|java programming|c#|\.net|react|node\.js|software development|api development)\b/i],
  ["IT / Cloud", /\b(cloud computing|aws|azure|networking|linux|system administration|technical troubleshooting)\b/i],
  ["Data / Analytics", /\b(data analysis|sql|power bi|tableau|data visuali[sz]ation|business intelligence)\b/i],
  ["Human Resources", /\b(recruitment|employee relations|talent management|human resources)\b/i],
  ["Operations", /\b(process improvement|vendor coordination|operational planning|project coordination)\b/i]
];

function classifyCareerFamily(job) {
  const title = text(job.title);
  const responsibilityText = text([...(job.responsibilities || []), ...(job.qualifications || [])]);
  const skillText = text([...(job.requiredSkills || []), ...(job.preferredSkills || [])]);
  const summary = text(job.descriptionSummary);
  const supportingText = `${responsibilityText} ${skillText} ${summary}`;
  if (/\b(?:senior |junior )?account executive(?:\/account supervisor)?\b/i.test(title)) {
    if (salesSignal.test(title) || (salesSignal.test(supportingText) && !accountingSignal.test(supportingText))) return "Sales";
    return "Accounting / Audit";
  }
  for (const [family, pattern] of titleRules) if (pattern.test(title)) return family;
  for (const source of [responsibilityText, skillText, summary]) {
    const match = fallbackSignals.find(([, pattern]) => pattern.test(source));
    if (match) return match[0];
  }
  return "Other";
}

const industryRules = [
  ["Government / Public Sector", /\b(government|ministry|municipal|city council|public authority|statutory body|suruhanjaya|jabatan|kerajaan)\b/i],
  ["Education", /\b(university|college|school|academy|education|tuition|learning cent(?:er|re)|edutech|training provider)\b/i],
  ["Healthcare", /\b(hospital|medical|healthcare|health care|clinic|pharma|pharmaceutical|dental|wellness|diagnostic)\b/i],
  ["Financial Services", /\b(bank|banking|insurance|takaful|wealth|capital|securities|investment|fintech|financial services|credit|payment)\b/i],
  ["Logistics", /\b(logistics|shipping|freight|courier|transport|warehouse|supply chain|marine supply|delivery)\b/i],
  ["Hospitality", /\b(hotel|resort|hospitality|restaurant|cafe|coffee|food & beverage|food and beverage|travel|tourism|culinary)\b/i],
  ["Property / Construction", /\b(property|real estate|construction|builder|architecture|architects|interior furnishing|interior design|development berhad)\b/i],
  ["Media / Advertising", /\b(media|advertising|creative agency|marketing agency|production house|publisher|publishing|broadcast|communications agency)\b/i],
  ["Retail / E-commerce", /\b(retail|e-?commerce|marketplace|store|shop|mart|fashion|beauty|consumer goods|trading)\b/i],
  ["Manufacturing", /\b(manufacturing|manufacturer|factory|industrial|semiconductor|electronics|automotive|machinery|engineering industries)\b/i],
  ["Technology", /\b(software|technology|technologies|tech |digital|cloud|information technology|computer|systems|cyber|data platform|saas|solutions)\b/i],
  ["Professional Services", /\b(consulting|consultancy|advisory|accounting firm|audit firm|law firm|legal services|recruitment|staffing|outsourcing|hiredly)\b/i]
];

function classifyIndustry(job) {
  const company = text(job.company);
  const employerContext = text([job.company, job.descriptionSummary, ...(job.responsibilities || []), ...(job.qualifications || [])]);
  for (const [industry, pattern] of industryRules) if (pattern.test(company)) return industry;
  for (const [industry, pattern] of industryRules) if (pattern.test(employerContext)) return industry;
  return "Other";
}

function classifyJob(job) {
  return { careerFamily: classifyCareerFamily(job), industry: classifyIndustry(job) };
}

module.exports = { CAREER_FAMILIES, INDUSTRIES, classifyCareerFamily, classifyIndustry, classifyJob };
