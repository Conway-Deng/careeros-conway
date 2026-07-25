// Controlled Course & Career Families Catalogue for Pathway Insights
(function () {
  "use strict";

  const PATHWAY_COURSE_CATALOGUE = [
    {
      id: "COURSE-DSA-01",
      title: "Data Structures and Algorithms",
      pathwayTags: ["Software Engineering", "Computer Science", "Data Science"],
      prerequisiteTags: ["Programming Fundamentals"],
      skillOutcomes: ["Algorithms", "Data Structures", "Problem Solving", "Complexity Analysis"],
      relevantCareerFamilies: ["Software Engineer", "Machine Learning Engineer", "Data Engineer"],
      demoDataLabel: "Anonymised Demo course offering"
    },
    {
      id: "COURSE-DBS-02",
      title: "Database Systems",
      pathwayTags: ["Software Engineering", "Data Analytics", "Information Systems"],
      prerequisiteTags: ["Data Fundamentals"],
      skillOutcomes: ["SQL", "Relational Database Design", "PostgreSQL", "Data Modeling"],
      relevantCareerFamilies: ["Software Engineer", "Data Analyst", "Data Engineer", "Business Intelligence Analyst"],
      demoDataLabel: "Anonymised Demo course offering"
    },
    {
      id: "COURSE-SWE-03",
      title: "Software Engineering",
      pathwayTags: ["Software Engineering", "Computer Science"],
      prerequisiteTags: ["Data Structures and Algorithms"],
      skillOutcomes: ["Software Architecture", "Agile/Scrum", "Git", "Testing & QA", "CI/CD"],
      relevantCareerFamilies: ["Software Engineer", "Cybersecurity Analyst", "Product Analyst"],
      demoDataLabel: "Anonymised Demo course offering"
    },
    {
      id: "COURSE-ART-04",
      title: "Artificial Intelligence",
      pathwayTags: ["AI / Machine Learning", "Computer Science"],
      prerequisiteTags: ["Data Structures and Algorithms", "Linear Algebra"],
      skillOutcomes: ["Artificial Intelligence", "Search Algorithms", "Knowledge Representation", "Python"],
      relevantCareerFamilies: ["Machine Learning Engineer", "Data Engineer", "Research Assistant / Postgraduate pathway"],
      demoDataLabel: "Anonymised Demo course offering"
    },
    {
      id: "COURSE-MLN-05",
      title: "Machine Learning",
      pathwayTags: ["AI / Machine Learning", "Data Science"],
      prerequisiteTags: ["Artificial Intelligence", "Probability & Statistics"],
      skillOutcomes: ["Machine Learning", "Scikit-Learn", "PyTorch", "Model Evaluation"],
      relevantCareerFamilies: ["Machine Learning Engineer", "Data Analyst", "Research Assistant / Postgraduate pathway"],
      demoDataLabel: "Anonymised Demo course offering"
    },
    {
      id: "COURSE-DAN-06",
      title: "Data Analytics",
      pathwayTags: ["Data Analytics", "Business Intelligence"],
      prerequisiteTags: ["Database Systems"],
      skillOutcomes: ["Data Analytics", "Python", "Pandas", "Statistical Analysis", "Data Wrangling"],
      relevantCareerFamilies: ["Data Analyst", "Business Intelligence Analyst", "Product Analyst"],
      demoDataLabel: "Anonymised Demo course offering"
    },
    {
      id: "COURSE-DVI-07",
      title: "Data Visualisation",
      pathwayTags: ["Data Analytics", "Business Intelligence"],
      prerequisiteTags: ["Database Systems"],
      skillOutcomes: ["Tableau", "Power BI", "Data Storytelling", "Dashboard Design"],
      relevantCareerFamilies: ["Business Intelligence Analyst", "Data Analyst", "Technology Consultant"],
      demoDataLabel: "Anonymised Demo course offering"
    },
    {
      id: "COURSE-SEC-08",
      title: "Cybersecurity",
      pathwayTags: ["Cybersecurity", "Computer Networks"],
      prerequisiteTags: ["Operating Systems & Networks"],
      skillOutcomes: ["Network Security", "Wireshark", "Linux", "Penetration Testing", "Security Controls"],
      relevantCareerFamilies: ["Cybersecurity Analyst", "Business Systems Analyst"],
      demoDataLabel: "Anonymised Demo course offering"
    },
    {
      id: "COURSE-CLD-09",
      title: "Cloud Computing",
      pathwayTags: ["Software Engineering", "Cloud Infrastructure"],
      prerequisiteTags: ["Database Systems", "Operating Systems"],
      skillOutcomes: ["Cloud Architecture", "AWS/Azure", "Docker", "Microservices", "DevOps"],
      relevantCareerFamilies: ["Software Engineer", "Data Engineer", "Business Systems Analyst"],
      demoDataLabel: "Anonymised Demo course offering"
    },
    {
      id: "COURSE-HCI-10",
      title: "Human–Computer Interaction",
      pathwayTags: ["UI/UX Engineering", "Information Systems"],
      prerequisiteTags: ["Web Fundamentals"],
      skillOutcomes: ["UI Design", "UX Research", "Figma", "Usability Testing", "Wireframing"],
      relevantCareerFamilies: ["Product Analyst", "Software Engineer"],
      demoDataLabel: "Anonymised Demo course offering"
    },
    {
      id: "COURSE-BAN-11",
      title: "Business Analytics",
      pathwayTags: ["Business & Systems Analysis", "Data Analytics"],
      prerequisiteTags: ["Business Information Systems"],
      skillOutcomes: ["Business Analytics", "Requirements Gathering", "UML Modeling", "Process Mapping"],
      relevantCareerFamilies: ["Business Systems Analyst", "Data Analyst", "Technology Consultant"],
      demoDataLabel: "Anonymised Demo course offering"
    },
    {
      id: "COURSE-FYP-12",
      title: "Research Project / Final-Year Project preparation",
      pathwayTags: ["Postgraduate & Research", "Computer Science"],
      prerequisiteTags: ["Research Methodology"],
      skillOutcomes: ["LaTeX", "Experimental Design", "Technical Writing", "Literature Review"],
      relevantCareerFamilies: ["Research Assistant / Postgraduate pathway", "Machine Learning Engineer"],
      demoDataLabel: "Anonymised Demo course offering"
    }
  ];

  const CONTROLLED_CAREER_FAMILIES = [
    { id: "career-swe", title: "Software Engineer", sector: "Software Development", description: "Design, build and maintain full-stack, frontend or backend software systems." },
    { id: "career-da", title: "Data Analyst", sector: "Data & Analytics", description: "Extract data insights, perform statistical analyses and support business decisions." },
    { id: "career-bi", title: "Business Intelligence Analyst", sector: "Business Analytics", description: "Build executive dashboards, KPI tracking pipelines and reporting systems." },
    { id: "career-de", title: "Data Engineer", sector: "Data Engineering", description: "Construct scalable data pipelines, ETL workflows and data warehouse architectures." },
    { id: "career-mle", title: "Machine Learning Engineer", sector: "Artificial Intelligence", description: "Train, evaluate and deploy machine learning and predictive models into production." },
    { id: "career-sec", title: "Cybersecurity Analyst", sector: "Security & Risk", description: "Monitor security operations, perform vulnerability assessments and enforce data protection." },
    { id: "career-bsa", title: "Business Systems Analyst", sector: "Enterprise Technology", description: "Gather system requirements, map business processes and support enterprise software adoption." },
    { id: "career-pa", title: "Product Analyst", sector: "Product & Digital", description: "Analyze user journeys, feature adoption metrics and backlog priorities in agile product teams." },
    { id: "career-tc", title: "Technology Consultant", sector: "Professional Advisory", description: "Advise enterprise clients on digital transformation, technology strategy and cloud adoption." },
    { id: "career-res", title: "Research Assistant / Postgraduate pathway", sector: "Higher Education & Research", description: "Conduct academic or industrial research, publish research findings and pursue postgraduate degrees." }
  ];

  if (typeof window !== "undefined") {
    window.PATHWAY_COURSE_CATALOGUE = PATHWAY_COURSE_CATALOGUE;
    window.CONTROLLED_CAREER_FAMILIES = CONTROLLED_CAREER_FAMILIES;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { PATHWAY_COURSE_CATALOGUE, CONTROLLED_CAREER_FAMILIES };
  }
})();
