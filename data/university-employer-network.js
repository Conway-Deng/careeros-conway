// Official university employer-network evidence for guidance demonstrations.
// Entries describe documented relationships or events, not current vacancies or guaranteed placements.
(function (root) {
  const verifiedAt = "2026-07-17";
  const ucsiSource = {
    sourceTitle: "UCSI Industrial Training - Feeling the Industry's Pulse",
    sourceUrl: "https://www.ucsiuniversity.edu.my/industrial-training",
    sourceDate: "",
  };
  const utpSource = {
    sourceTitle: "Over 60 Leading Industries Gathered at UTP's Career Fair",
    sourceUrl: "https://utp.edu.my/Pages/Media/Press-Release/2024/Over-60-Leading-Industries-Gathered-at-UTPs-Career-Fair.aspx",
    sourceDate: "2024-10-02",
  };
  const apuPartnerSource = {
    sourceTitle: "APU Collaborative Industrial Partners - Computing & Technology",
    sourceUrl: "https://www.apu.edu.my/industrial-partners-computing",
    sourceDate: "",
  };
  const apuCareerFairSource = {
    sourceTitle: "APU Mega Career Fair 2026",
    sourceUrl: "https://www.apu.edu.my/news/apu-mega-career-fair-2026-connects-future-talent-over-11000-career-internship-opportunities",
    sourceDate: "2026-05-07",
  };

  const entry = (id, universityId, companyName, relationshipType, opportunityTypes, industries,
    relevantCareerTracks, evidenceSummary, source) => ({
    id,
    universityId,
    companyName,
    relationshipType,
    opportunityTypes,
    industries,
    relevantCareerTracks,
    evidenceSummary,
    ...source,
    verifiedAt,
  });

  const network = [
    entry("ucsi-accenture", "ucsi", "Accenture", "internship-placement-network",
      ["Co-Op work-term placement", "Employer network recommendation"],
      ["Consulting", "Technology"], ["software-engineering", "data-engineering", "management-consulting"],
      "Named by UCSI as a company in its Co-Operative Placement industry network.", ucsiSource),
    entry("ucsi-cimb", "ucsi", "CIMB", "internship-placement-network",
      ["Co-Op work-term placement", "Employer network recommendation"],
      ["Banking", "Financial services"], ["commercial-banking", "fintech", "data-analytics"],
      "Named by UCSI as a company in its Co-Operative Placement industry network.", ucsiSource),
    entry("ucsi-deloitte", "ucsi", "Deloitte", "internship-placement-network",
      ["Co-Op work-term placement", "Employer network recommendation"],
      ["Professional services", "Consulting"], ["audit-assurance", "management-consulting", "cybersecurity"],
      "Named by UCSI as a company in its Co-Operative Placement industry network.", ucsiSource),
    entry("ucsi-dhl", "ucsi", "DHL", "internship-placement-network",
      ["Co-Op work-term placement", "Employer network recommendation"],
      ["Logistics", "Supply chain"], ["supply-chain-logistics", "data-analytics", "operations-management"],
      "Named by UCSI as a company in its Co-Operative Placement industry network.", ucsiSource),
    entry("ucsi-petronas", "ucsi", "PETRONAS", "internship-placement-network",
      ["Co-Op work-term placement", "Employer network recommendation"],
      ["Energy", "Engineering"], ["chemical-engineering", "mechanical-engineering", "data-engineering"],
      "Named by UCSI as a company in its Co-Operative Placement industry network.", ucsiSource),
    entry("ucsi-pwc", "ucsi", "PwC", "internship-placement-network",
      ["Co-Op work-term placement", "Employer network recommendation"],
      ["Professional services", "Accounting"], ["audit-assurance", "taxation", "data-analytics"],
      "Named by UCSI as a company in its Co-Operative Placement industry network.", ucsiSource),

    entry("utp-petronas-tec24", "utp", "PETRONAS", "career-fair-employer",
      ["Career fair employer", "Internship pathway"],
      ["Energy", "Engineering"], ["chemical-engineering", "mechanical-engineering", "data-engineering"],
      "Named as a prominent industry participant at UTP's TEC 2024 career fair.", utpSource),
    entry("utp-exxonmobil-tec24", "utp", "ExxonMobil", "career-fair-employer",
      ["Career fair employer", "Internship pathway"],
      ["Energy", "Engineering"], ["chemical-engineering", "mechanical-engineering", "operations-management"],
      "Named as a prominent industry participant at UTP's TEC 2024 career fair.", utpSource),
    entry("utp-slb-tec24", "utp", "SLB", "career-fair-employer",
      ["Career fair employer", "Internship pathway"],
      ["Energy services", "Engineering"], ["mechanical-engineering", "data-engineering", "cloud-engineering-devops"],
      "Named as a prominent industry participant at UTP's TEC 2024 career fair.", utpSource),
    entry("utp-deloitte-tec24", "utp", "Deloitte", "career-fair-employer",
      ["Career fair employer", "Career conversation"],
      ["Professional services", "Consulting"], ["management-consulting", "cybersecurity", "data-analytics"],
      "Named as a prominent industry participant at UTP's TEC 2024 career fair.", utpSource),
    entry("utp-huawei-tec24", "utp", "Huawei", "career-fair-employer",
      ["Career fair employer", "Technology career pathway"],
      ["Telecommunications", "Technology"], ["cloud-engineering-devops", "cybersecurity", "data-engineering"],
      "Named as a prominent industry participant at UTP's TEC 2024 career fair.", utpSource),

    entry("apu-finterra", "apu", "Finterra Technologies", "formal-industry-partner",
      ["Industrial training", "Internship pathway", "Student projects"],
      ["FinTech", "Blockchain"], ["fintech", "software-engineering", "data-engineering"],
      "APU documents collaboration on industrial training, internship placements, programme input, student projects, lectures, and R&D.", apuPartnerSource),
    entry("apu-sap", "apu", "SAP", "curriculum-collaborator",
      ["Curriculum access", "Industry learning"],
      ["Enterprise software", "Technology"], ["software-engineering", "business-intelligence", "data-engineering"],
      "APU documents its SAP University Alliances participation and student access to SAP curricula and learning resources.", apuPartnerSource),
    entry("apu-wizlynx", "apu", "Wizlynx", "research-collaborator",
      ["Research collaboration", "Industry learning"],
      ["Cybersecurity", "Technology"], ["cybersecurity", "cloud-engineering-devops"],
      "APU documents an industrial relationship for R&D and collaborative IT security activities.", apuPartnerSource),
    entry("apu-red-hat", "apu", "Red Hat", "industry-training-partner",
      ["Industry training", "Practical technology learning"],
      ["Enterprise software", "Cloud"], ["cloud-engineering-devops", "software-engineering", "it-infrastructure-systems"],
      "APU documents Red Hat Academy practical skills learning based on enterprise use cases.", apuPartnerSource),
    entry("apu-kpmg", "apu", "KPMG", "curriculum-collaborator",
      ["Curriculum review", "Cybersecurity capability building"],
      ["Professional services", "Cybersecurity"], ["cybersecurity", "audit-assurance", "data-analytics"],
      "APU documents KPMG involvement in cybersecurity capability building and industry review of Cyber Security programmes.", apuPartnerSource),
    entry("apu-maybank-mcf26", "apu", "Maybank", "career-fair-employer",
      ["Career fair employer", "Internship pathway"],
      ["Banking", "Financial services"], ["commercial-banking", "fintech", "data-analytics"],
      "Named as a participating organisation at APU Mega Career Fair 2026.", apuCareerFairSource),
    entry("apu-grab-mcf26", "apu", "Grab", "career-fair-employer",
      ["Career fair employer", "Technology career pathway"],
      ["Technology", "Digital services"], ["software-engineering", "data-engineering", "product-management"],
      "Named as a participating organisation at APU Mega Career Fair 2026.", apuCareerFairSource),
    entry("apu-aia-mcf26", "apu", "AIA", "career-fair-employer",
      ["Career fair employer", "Internship pathway"],
      ["Insurance", "Financial services"], ["risk-management", "data-analytics", "actuarial-services"],
      "Named as a participating organisation at APU Mega Career Fair 2026.", apuCareerFairSource),
  ];

  if (root) root.CAREEROS_UNIVERSITY_EMPLOYER_NETWORK = network;
  if (typeof module !== "undefined" && module.exports) module.exports = network;
}(typeof window !== "undefined" ? window : null));
