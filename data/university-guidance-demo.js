// Fictional, clearly labelled demo students for the connected University guidance flow.
// Every module ID references an existing verified curriculum record.
(function () {
  const shareableFields = [
    "education", "coursePlanning", "careerPreferences", "capabilities", "credentials",
    "experience", "portfolioEvidence", "studentReflections", "universityRecommendations",
  ];

  const student = (record) => ({
    demoLabel: "Demo student",
    profileMeta: { mode: "demo", isDemonstration: true },
    credentials: [],
    achievements: [],
    portfolioEvidence: [],
    experience: [],
    studentSharingPreferences: {
      shareWithUniversity: true,
      shareableFields,
      aiAnalysisConsent: true,
      openToCourseGuidance: true,
      openToCareerGuidance: true,
      openToInternshipRecommendations: true,
    },
    ...record,
  });

  window.CAREEROS_DEMO_STUDENTS = [
    student({
      id: "demo-ucsi-aisha-rahman",
      name: "Aisha Rahman",
      education: {
        universityId: "ucsi", university: "UCSI University",
        programmeId: "ucsi-kuala-lumpur-bachelor-of-computer-science-honours",
        programme: "Bachelor of Computer Science (Honours) - Kuala Lumpur Campus", year: 2,
      },
      careerPreferences: {
        careerFieldId: "data-ai-mathematics", careerTrackId: "data-engineering",
        preferredIndustries: ["Technology", "Financial services"], preferredWorkTypes: ["Backend projects", "Hybrid internship"],
        guidanceNeeds: ["course", "career", "internship"],
      },
      capabilities: { professionalSkills: ["Python", "SQL", "Database design"], toolsAndPlatforms: ["Git", "PostgreSQL"], coreSkills: ["Problem solving", "Communication"], languages: [] },
      coursePlanning: { moduleSelections: [
        { moduleId: "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y1-introduction-to-programming-1", status: "Completed", note: "Built a command-line data cleaner." },
        { moduleId: "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y1-database-management-systems-4", status: "Completed", note: "Enjoyed relational modelling." },
        { moduleId: "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-data-structures-and-algorithms-1", status: "Current", note: "Working on complexity analysis." },
        { moduleId: "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-database-design-5", status: "Interested", note: "Strongest elective interest." },
        { moduleId: "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-cloud-computing-11", status: "Planned", note: "For data-platform foundations." },
      ] },
      studentReflections: {
        interestText: "I enjoy databases and backend systems, but I am unsure whether I prefer software engineering or data engineering.",
        favouriteModules: ["Database Management Systems"], dislikedModules: [], topicsToLearn: ["Cloud data pipelines"],
        careerUncertainty: "Choosing between two tracks", personalReflection: "I want practical data infrastructure work rather than dashboard-only projects.",
      },
      experience: [{ id: "exp-aisha-1", type: "Academic project", title: "Campus data pipeline", organisation: "UCSI coursework", role: "Student developer", description: "Cleaned and loaded event data into a relational model.", tools: "Python, SQL, PostgreSQL", skills: "Data modelling, debugging", outcome: "Produced a repeatable import workflow.", proof: "Demo portfolio evidence" }],
      portfolioEvidence: [{ id: "portfolio-aisha-1", label: "Campus data pipeline repository", type: "portfolioEvidence" }],
      advisorSummary: "Discuss data engineering versus backend software pathways and identify a verified cloud module.",
    }),
    student({
      id: "demo-ucsi-daniel-lim",
      name: "Daniel Lim",
      education: {
        universityId: "ucsi", university: "UCSI University",
        programmeId: "ucsi-kuala-lumpur-bachelor-of-arts-hons-accounting-and-finance",
        programme: "Bachelor of Arts (Hons) Accounting and Finance - Kuala Lumpur Campus", year: 2,
      },
      careerPreferences: {
        careerFieldId: "finance-economics", careerTrackId: "risk-management",
        preferredIndustries: ["Banking", "Professional services"], preferredWorkTypes: ["Analytical project", "On-site internship"],
        guidanceNeeds: ["career", "internship"],
      },
      capabilities: { professionalSkills: ["Financial accounting", "Excel", "Financial analysis"], toolsAndPlatforms: ["Microsoft Excel"], coreSkills: ["Attention to detail"], languages: [] },
      credentials: [{ id: "credential-daniel-1", label: "Bloomberg Market Concepts example", type: "credential", issuer: "Demo record" }],
      coursePlanning: { moduleSelections: [
        { moduleId: "ucsi-kuala-lumpur-bachelor-of-arts-hons-accounting-and-finance-y1-introductory-accounting-2", status: "Completed", note: "Confident with core statements." },
        { moduleId: "ucsi-kuala-lumpur-bachelor-of-arts-hons-accounting-and-finance-y1-statistic-and-its-application-3", status: "Completed", note: "Interested in quantitative work." },
        { moduleId: "ucsi-kuala-lumpur-bachelor-of-arts-hons-accounting-and-finance-y2-corporate-account-3", status: "Current", note: "Enjoying group reporting topics." },
        { moduleId: "ucsi-kuala-lumpur-bachelor-of-arts-hons-accounting-and-finance-y3-investment-analysis-2", status: "Interested", note: "Considering this future direction." },
      ] },
      studentReflections: {
        interestText: "I like financial analysis but am still deciding between audit, banking, and risk.",
        favouriteModules: ["Introductory Accounting"], dislikedModules: [], topicsToLearn: ["Risk modelling"],
        careerUncertainty: "Exploring several directions", personalReflection: "I need examples of how each path uses accounting evidence differently.",
      },
      experience: [{ id: "exp-daniel-1", type: "Coursework", title: "Financial statement comparison", organisation: "UCSI coursework", role: "Team analyst", description: "Compared financial ratios for two fictional companies.", tools: "Excel", skills: "Financial analysis, presentation", outcome: "Presented a recommendation with limitations.", proof: "Demo coursework summary" }],
      advisorSummary: "Needs career-direction guidance before choosing a third-year focus.",
    }),
    student({
      id: "demo-utp-nur-iman",
      name: "Nur Iman Salleh",
      education: {
        universityId: "utp", university: "Universiti Teknologi PETRONAS",
        programmeId: "utp-computer-science", programme: "Bachelor of Computer Science (Hons)", year: 2,
      },
      careerPreferences: {
        careerFieldId: "computing-information-technology", careerTrackId: "software-engineering",
        preferredIndustries: ["Technology", "Energy"], preferredWorkTypes: ["Software project", "Industry internship"],
        guidanceNeeds: ["course", "internship"],
      },
      capabilities: { professionalSkills: ["Java", "SQL", "Object-oriented programming"], toolsAndPlatforms: ["Git", "Docker"], coreSkills: ["Teamwork", "Technical writing"], languages: [] },
      coursePlanning: { moduleSelections: [
        { moduleId: "utp-computer-science-s1-t1-dbb1013-3", status: "Completed", note: "Designed a small relational schema." },
        { moduleId: "utp-computer-science-s1-t1-dbb1023-4", status: "Completed", note: "Built programming fundamentals." },
        { moduleId: "utp-computer-science-s3-t3-dbb1093-5", status: "Current", note: "Enjoying class design." },
        { moduleId: "utp-computer-science-s7-t7-igb3037-1", status: "Planned", note: "Preparing evidence for industrial training." },
      ] },
      studentReflections: {
        interestText: "I want to build reliable software and understand how teams ship it.", favouriteModules: ["Object-Oriented Programming"],
        dislikedModules: [], topicsToLearn: ["Testing", "DevOps"], careerUncertainty: "Direction is fairly clear", personalReflection: "I need stronger production and team evidence before SIIP.",
      },
      experience: [{ id: "exp-iman-1", type: "Academic project", title: "Team booking service", organisation: "UTP coursework", role: "Backend developer", description: "Implemented service logic and tests for a booking prototype.", tools: "Java, Git", skills: "Software design, testing", outcome: "Delivered a working team demonstration.", proof: "Demo repository" }],
      advisorSummary: "Build deployment and testing evidence ahead of industrial training.",
    }),
    student({
      id: "demo-utp-arjun-nair",
      name: "Arjun Nair",
      education: {
        universityId: "utp", university: "Universiti Teknologi PETRONAS",
        programmeId: "utp-petroleum-engineering", programme: "Bachelor of Petroleum Engineering with Honours", year: 2,
      },
      careerPreferences: {
        careerFieldId: "environment-energy-sustainability", careerTrackId: "energy-systems",
        preferredIndustries: ["Energy", "Engineering services"], preferredWorkTypes: ["Field project", "On-site internship"], guidanceNeeds: ["career", "internship"],
      },
      capabilities: { professionalSkills: ["Engineering analysis", "Well logging", "Data interpretation"], toolsAndPlatforms: ["Microsoft Excel"], coreSkills: ["Safety awareness", "Problem solving"], languages: [] },
      coursePlanning: { moduleSelections: [
        { moduleId: "utp-petroleum-engineering-s1-t1-pfb1012-2", status: "Completed", note: "Interested in the energy transition context." },
        { moduleId: "utp-petroleum-engineering-s4-t4-pfb2013-2", status: "Current", note: "Developing engineering fundamentals." },
        { moduleId: "utp-petroleum-engineering-s4-t4-pfb2024-3", status: "Current", note: "Enjoy data interpretation." },
        { moduleId: "utp-petroleum-engineering-s6-t6-pfb2063-4", status: "Planned", note: "Important for production pathways." },
      ] },
      studentReflections: {
        interestText: "I am interested in production systems and how energy companies improve efficiency and safety.", favouriteModules: ["Well Logging and Formation Evaluation"],
        dislikedModules: [], topicsToLearn: ["Production analytics", "Decarbonisation"], careerUncertainty: "Choosing between two tracks", personalReflection: "I want a technical role with measurable operational impact.",
      },
      experience: [{ id: "exp-arjun-1", type: "Competition project", title: "Energy efficiency case", organisation: "UTP student challenge", role: "Analysis lead", description: "Modelled a fictional process-efficiency scenario.", tools: "Excel", skills: "Engineering analysis, teamwork", outcome: "Presented assumptions and safety trade-offs.", proof: "Demo presentation" }],
      advisorSummary: "Connect production coursework to evidence from UTP's documented employer-engagement channels.",
    }),
    student({
      id: "demo-apu-mei-lin",
      name: "Mei Lin Tan",
      education: {
        universityId: "apu", university: "Asia Pacific University",
        programmeId: "apu-bachelor-of-science-honours-in-computer-science-cyber-security",
        programme: "Bachelor of Science (Honours) in Computer Science (Cyber Security)", year: 2,
      },
      careerPreferences: {
        careerFieldId: "computing-information-technology", careerTrackId: "cybersecurity",
        preferredIndustries: ["Cybersecurity", "Professional services"], preferredWorkTypes: ["Security lab", "Hybrid internship"], guidanceNeeds: ["course", "internship"],
      },
      capabilities: { professionalSkills: ["Python", "Networking", "Security fundamentals"], toolsAndPlatforms: ["Linux", "Wireshark"], coreSkills: ["Critical thinking", "Documentation"], languages: [] },
      coursePlanning: { moduleSelections: [
        { moduleId: "apu-bachelor-of-science-honours-in-computer-science-cyber-security-l1-introduction-to-networking-2", status: "Completed", note: "Enjoyed packet analysis." },
        { moduleId: "apu-bachelor-of-science-honours-in-computer-science-cyber-security-l1-python-programming-4", status: "Completed", note: "Automated log parsing." },
        { moduleId: "apu-bachelor-of-science-honours-in-computer-science-cyber-security-l2-system-and-network-administration-3", status: "Current", note: "Building Linux administration evidence." },
        { moduleId: "apu-bachelor-of-science-honours-in-computer-science-cyber-security-l2-implementation-of-secure-systems-2", status: "Interested", note: "Strong course interest." },
        { moduleId: "apu-bachelor-of-science-honours-in-computer-science-cyber-security-l3-advanced-software-security-5", status: "Planned", note: "Future application-security focus." },
      ] },
      studentReflections: {
        interestText: "I enjoy defensive security and want to understand whether consulting or security operations fits me better.", favouriteModules: ["Introduction to Networking"],
        dislikedModules: [], topicsToLearn: ["Threat detection", "Secure systems"], careerUncertainty: "Choosing between two tracks", personalReflection: "Hands-on labs help me learn faster than purely theoretical work.",
      },
      experience: [{ id: "exp-mei-1", type: "Personal project", title: "Security log triage", organisation: "Personal lab", role: "Student analyst", description: "Parsed fictional authentication logs and documented suspicious patterns.", tools: "Python, Linux", skills: "Log analysis, documentation", outcome: "Created a repeatable triage checklist.", proof: "Demo lab notes" }],
      advisorSummary: "Recommend verified secure-systems study and an accurately labelled industry collaborator.",
    }),
    student({
      id: "demo-apu-faris-hakim",
      name: "Faris Hakim",
      education: {
        universityId: "apu", university: "Asia Pacific University",
        programmeId: "apu-bachelor-of-science-honours-in-computer-science-with-a-specialism-in-data-analytics",
        programme: "Bachelor of Science (Honours) in Computer Science with a specialism in Data Analytics", year: 2,
      },
      careerPreferences: {
        careerFieldId: "data-ai-mathematics", careerTrackId: "data-analytics",
        preferredIndustries: ["Digital services", "Banking"], preferredWorkTypes: ["Analytics project", "Remote-friendly internship"], guidanceNeeds: ["course", "career", "internship"],
      },
      capabilities: { professionalSkills: ["Python", "SQL", "Data visualisation"], toolsAndPlatforms: ["Power BI", "Git"], coreSkills: ["Insight storytelling", "Teamwork"], languages: [] },
      coursePlanning: { moduleSelections: [
        { moduleId: "apu-bachelor-of-science-honours-in-computer-science-with-a-specialism-in-data-analytics-l1-introduction-to-databases-3", status: "Completed", note: "Strong interest in data modelling." },
        { moduleId: "apu-bachelor-of-science-honours-in-computer-science-with-a-specialism-in-data-analytics-l1-python-programming-5", status: "Completed", note: "Used for project cleaning scripts." },
        { moduleId: "apu-bachelor-of-science-honours-in-computer-science-with-a-specialism-in-data-analytics-l2-data-management-9", status: "Current", note: "Enjoying practical data quality work." },
        { moduleId: "apu-bachelor-of-science-honours-in-computer-science-with-a-specialism-in-data-analytics-l2-data-mining-and-predictive-modelling-10", status: "Planned", note: "Want stronger modelling foundations." },
        { moduleId: "apu-bachelor-of-science-honours-in-computer-science-with-a-specialism-in-data-analytics-l3-advanced-database-systems-4", status: "Interested", note: "Possible data-engineering bridge." },
      ] },
      studentReflections: {
        interestText: "I like analytics but also enjoy the systems behind reliable datasets.", favouriteModules: ["Introduction to Databases"],
        dislikedModules: [], topicsToLearn: ["Data quality", "Predictive modelling"], careerUncertainty: "Choosing between two tracks", personalReflection: "I want to compare analytics and data engineering through real projects.",
      },
      experience: [{ id: "exp-faris-1", type: "Academic project", title: "Student retention dashboard", organisation: "APU coursework", role: "Data analyst", description: "Prepared a fictional retention dashboard with documented assumptions.", tools: "Python, SQL, Power BI", skills: "Data cleaning, visualisation", outcome: "Explained three actionable patterns and limitations.", proof: "Demo dashboard" }],
      advisorSummary: "Use verified data modules to test analytics versus data-engineering direction.",
    }),
    student({
      id: "demo-apu-kavya-menon",
      name: "Kavya Menon",
      education: {
        universityId: "apu", university: "Asia Pacific University",
        programmeId: "apu-bachelor-of-science-hons-in-software-engineering",
        programme: "Bachelor of Science (Hons) in Software Engineering", year: 2,
      },
      careerPreferences: {
        careerFieldId: "computing-information-technology", careerTrackId: "product-management",
        preferredIndustries: ["Technology", "Digital services"], preferredWorkTypes: ["Product team", "Hybrid internship"], guidanceNeeds: ["career", "internship"],
      },
      capabilities: { professionalSkills: ["Java", "Requirements engineering", "User research"], toolsAndPlatforms: ["Git", "Figma"], coreSkills: ["Communication", "Product thinking"], languages: [] },
      coursePlanning: { moduleSelections: [
        { moduleId: "apu-bachelor-of-science-hons-in-software-engineering-l1-introduction-to-databases-3", status: "Completed", note: "Useful for product data discussions." },
        { moduleId: "apu-bachelor-of-science-hons-in-software-engineering-l1-python-programming-4", status: "Completed", note: "Built a small prototype." },
        { moduleId: "apu-bachelor-of-science-hons-in-software-engineering-l2-system-development-methods-2", status: "Current", note: "Enjoy process and stakeholder work." },
        { moduleId: "apu-bachelor-of-science-hons-in-software-engineering-l2-requirements-engineering-4", status: "Current", note: "Favourite current module." },
        { moduleId: "apu-bachelor-of-science-hons-in-software-engineering-l3-development-and-operations-2", status: "Planned", note: "Want delivery lifecycle context." },
      ] },
      studentReflections: {
        interestText: "I enjoy translating user needs into software decisions and may prefer product work to full-time coding.", favouriteModules: ["Requirements Engineering"],
        dislikedModules: [], topicsToLearn: ["Product discovery", "Delivery metrics"], careerUncertainty: "Choosing between two tracks", personalReflection: "I still want enough technical depth to work credibly with engineers.",
      },
      experience: [{ id: "exp-kavya-1", type: "Academic project", title: "Student services prototype", organisation: "APU coursework", role: "Product and requirements lead", description: "Interviewed fictional users and translated needs into a backlog.", tools: "Figma, Git", skills: "Requirements, user research", outcome: "Delivered a tested prototype and prioritised backlog.", proof: "Demo case study" }],
      advisorSummary: "Connect product interests to technical course evidence and documented technology networks.",
    }),
  ];

  window.CAREEROS_UNIVERSITY_GUIDANCE_SEED = {
    advisorNotes: [
      { id: "note-aisha-shared", studentId: "demo-ucsi-aisha-rahman", date: "2026-07-17", advisorName: "Demo career advisor", text: "Compare data engineering with backend software through one cloud-data project.", visibility: "shared-with-student", aiAnalysisConsent: true },
      { id: "note-aisha-internal", studentId: "demo-ucsi-aisha-rahman", date: "2026-07-17", advisorName: "Demo programme advisor", text: "Internal prototype note: review elective availability before the next advising meeting.", visibility: "internal-advisor-note", aiAnalysisConsent: true },
      { id: "note-daniel-shared", studentId: "demo-ucsi-daniel-lim", date: "2026-07-17", advisorName: "Demo career advisor", text: "Use a short risk-analysis case to compare banking, audit, and risk work.", visibility: "shared-with-student", aiAnalysisConsent: true },
    ],
    recommendations: [
      { id: "rec-seed-aisha-course", studentId: "demo-ucsi-aisha-rahman", type: "course", moduleId: "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-cloud-computing-11", title: "Consider Cloud Computing", reason: "Supports the infrastructure side of the student's data-engineering interest.", priority: "High", advisorNote: "Discuss sequencing with the programme advisor.", status: "Recommended", universityId: "ucsi", sender: "UCSI demo advisor", date: "2026-07-17" },
      { id: "rec-seed-arjun-employer", studentId: "demo-utp-arjun-nair", type: "employer", employerNetworkId: "utp-petronas-tec24", title: "Explore PETRONAS through UTP career channels", reason: "Energy interest and petroleum-engineering coursework align with a documented TEC24 participant.", priority: "Medium", advisorNote: "Career-fair employer evidence only; no current vacancy is claimed.", status: "Viewed by student", universityId: "utp", sender: "UTP demo advisor", date: "2026-07-17" },
      { id: "rec-seed-mei-career", studentId: "demo-apu-mei-lin", type: "career", careerFieldId: "computing-information-technology", careerTrackId: "cybersecurity", title: "Explore defensive cybersecurity", reason: "Networking, Linux, and security-lab evidence support deeper defensive-security exploration.", capabilities: ["Threat detection", "Secure systems", "Technical documentation"], courseAreas: ["Network administration", "Secure systems"], evidence: ["Security log triage project", "Networking module"], priority: "High", advisorNote: "Guidance only, not an employment determination.", status: "Interested", universityId: "apu", sender: "APU demo advisor", date: "2026-07-17" },
    ],
  };
}());
