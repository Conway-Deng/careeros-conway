(function () {
  "use strict";

  const CAREEROS_CANDIDATE_SKILL_CATEGORIES = [
    ["programming-languages", "Programming Languages"],
    ["software-engineering", "Software Engineering & Development"],
    ["data-analytics", "Data & Analytics"],
    ["databases-cloud", "Databases, Cloud & Infrastructure"],
    ["ai-automation", "AI & Automation"],
    ["design-creative", "Design & Creative"],
    ["business-productivity", "Business & Office Productivity"],
    ["finance-accounting", "Finance & Accounting"],
    ["marketing-sales", "Marketing, Sales & CRM"],
    ["project-collaboration", "Project Management & Collaboration"],
    ["engineering-technical", "Engineering & Technical"],
    ["research-academic", "Research & Academic"],
    ["cybersecurity-it", "Cybersecurity & IT"],
    ["professional-skills", "Professional Skills"]
  ].map(([id, label]) => ({ id, label }));

  const categoryLabels = Object.fromEntries(CAREEROS_CANDIDATE_SKILL_CATEGORIES.map((item) => [item.id, item.label]));
  const item = (id, name, categoryId, kind = "skill", aliases = [], categoryRefs = []) => ({
    id, name, categoryId, categoryLabel:categoryLabels[categoryId], kind, aliases, categoryRefs
  });

  const CAREEROS_CANDIDATE_SKILLS_CATALOG = [
    item("python","Python","programming-languages","programming-language",["py"]),
    item("javascript","JavaScript","programming-languages","programming-language",["js"]),
    item("typescript","TypeScript","programming-languages","programming-language",["ts"]),
    item("java","Java","programming-languages","programming-language"),
    item("c","C","programming-languages","programming-language"),
    item("cpp","C++","programming-languages","programming-language",["cpp"]),
    item("csharp","C#","programming-languages","programming-language",["c sharp","dotnet language"]),
    item("sql","SQL","programming-languages","programming-language",["structured query language"]),
    item("r","R","programming-languages","programming-language"),
    item("php","PHP","programming-languages","programming-language"),
    item("kotlin","Kotlin","programming-languages","programming-language"),
    item("swift","Swift","programming-languages","programming-language"),
    item("html","HTML","programming-languages","programming-language",["html5"]),
    item("css","CSS","programming-languages","programming-language",["css3"]),

    item("git","Git","software-engineering","tool-platform",["version control"]),
    item("github","GitHub","software-engineering","tool-platform",["gh"]),
    item("gitlab","GitLab","software-engineering","tool-platform"),
    item("visual-studio-code","Visual Studio Code","software-engineering","tool-platform",["vs code","vscode"]),
    item("react","React","software-engineering","tool-platform",["reactjs"]),
    item("nodejs","Node.js","software-engineering","tool-platform",["node","node js"]),
    item("rest-apis","REST APIs","software-engineering","skill",["rest","api development"]),
    item("postman","Postman","software-engineering","tool-platform",["api testing"]),
    item("docker","Docker","software-engineering","tool-platform",["containers"]),
    item("kubernetes","Kubernetes","software-engineering","tool-platform",["k8s"]),
    item("linux","Linux","software-engineering","tool-platform",["unix"]),
    item("agile-development","Agile development","software-engineering","skill",["agile"]),
    item("software-testing","Software testing","software-engineering","skill",["qa","quality assurance"]),

    item("microsoft-excel","Microsoft Excel","data-analytics","tool-platform",["excel","advanced excel","spreadsheets"],["Business & Office Productivity","Finance & Accounting"]),
    item("power-bi","Power BI","data-analytics","tool-platform",["powerbi","business intelligence"]),
    item("tableau","Tableau","data-analytics","tool-platform"),
    item("jupyter-notebook","Jupyter Notebook","data-analytics","tool-platform",["jupyter"]),
    item("spss","SPSS","data-analytics","tool-platform"),
    item("stata","Stata","data-analytics","tool-platform"),
    item("sas","SAS","data-analytics","tool-platform"),
    item("data-cleaning","Data cleaning","data-analytics","skill",["data preparation"]),
    item("data-visualisation","Data visualisation","data-analytics","skill",["data visualization","dataviz"]),
    item("statistical-analysis","Statistical analysis","data-analytics","skill",["statistics"]),

    item("mysql","MySQL","databases-cloud","tool-platform"),
    item("postgresql","PostgreSQL","databases-cloud","tool-platform",["postgres"]),
    item("mongodb","MongoDB","databases-cloud","tool-platform",["mongo"]),
    item("firebase","Firebase","databases-cloud","tool-platform"),
    item("aws","AWS","databases-cloud","tool-platform",["amazon web services"]),
    item("microsoft-azure","Microsoft Azure","databases-cloud","tool-platform",["azure"]),
    item("google-cloud-platform","Google Cloud Platform","databases-cloud","tool-platform",["gcp","google cloud"]),

    item("chatgpt","ChatGPT","ai-automation","tool-platform",["openai chatgpt"]),
    item("openai-codex","OpenAI Codex","ai-automation","tool-platform",["codex"]),
    item("gemini","Gemini","ai-automation","tool-platform",["google gemini"]),
    item("github-copilot","GitHub Copilot","ai-automation","tool-platform",["copilot"]),
    item("prompt-engineering","Prompt engineering","ai-automation","skill",["prompting"]),
    item("machine-learning","Machine learning","ai-automation","skill",["ml"]),
    item("workflow-automation","Workflow automation","ai-automation","skill",["automation"]),

    item("canva","Canva","design-creative","tool-platform"),
    item("figma","Figma","design-creative","tool-platform"),
    item("adobe-photoshop","Adobe Photoshop","design-creative","tool-platform",["photoshop"]),
    item("adobe-illustrator","Adobe Illustrator","design-creative","tool-platform",["illustrator"]),
    item("adobe-premiere-pro","Adobe Premiere Pro","design-creative","tool-platform",["premiere pro"]),
    item("ui-design","UI design","design-creative","skill",["user interface design"]),
    item("ux-research","UX research","design-creative","skill",["user experience research"]),
    item("video-editing","Video editing","design-creative","skill"),

    item("microsoft-word","Microsoft Word","business-productivity","tool-platform",["word"]),
    item("microsoft-powerpoint","Microsoft PowerPoint","business-productivity","tool-platform",["powerpoint","ppt"]),
    item("google-docs","Google Docs","business-productivity","tool-platform"),
    item("google-sheets","Google Sheets","business-productivity","tool-platform"),
    item("google-slides","Google Slides","business-productivity","tool-platform"),
    item("notion","Notion","business-productivity","tool-platform"),
    item("report-writing","Report writing","business-productivity","skill"),
    item("presentation-design","Presentation design","business-productivity","skill"),

    item("quickbooks","QuickBooks","finance-accounting","tool-platform"),
    item("xero","Xero","finance-accounting","tool-platform"),
    item("sap","SAP","finance-accounting","tool-platform",["systems applications and products"]),
    item("bloomberg-terminal","Bloomberg Terminal","finance-accounting","tool-platform",["bloomberg"]),
    item("financial-modelling","Financial modelling","finance-accounting","skill",["financial modeling"]),
    item("bookkeeping","Bookkeeping","finance-accounting","skill"),
    item("financial-analysis","Financial analysis","finance-accounting","skill"),

    item("google-analytics","Google Analytics","marketing-sales","tool-platform",["ga4"]),
    item("google-ads","Google Ads","marketing-sales","tool-platform",["adwords"]),
    item("meta-ads-manager","Meta Ads Manager","marketing-sales","tool-platform",["facebook ads manager"]),
    item("hubspot","HubSpot","marketing-sales","tool-platform"),
    item("salesforce","Salesforce","marketing-sales","tool-platform",["sfdc"]),
    item("seo","SEO","marketing-sales","skill",["search engine optimisation","search engine optimization"]),
    item("content-marketing","Content marketing","marketing-sales","skill"),
    item("social-media-analytics","Social media analytics","marketing-sales","skill"),

    item("jira","Jira","project-collaboration","tool-platform"),
    item("trello","Trello","project-collaboration","tool-platform"),
    item("asana","Asana","project-collaboration","tool-platform"),
    item("slack","Slack","project-collaboration","tool-platform"),
    item("microsoft-teams","Microsoft Teams","project-collaboration","tool-platform",["teams"]),
    item("scrum","Scrum","project-collaboration","skill"),
    item("project-planning","Project planning","project-collaboration","skill"),

    item("matlab","MATLAB","engineering-technical","tool-platform"),
    item("autocad","AutoCAD","engineering-technical","tool-platform"),
    item("solidworks","SolidWorks","engineering-technical","tool-platform"),
    item("arduino","Arduino","engineering-technical","tool-platform"),
    item("labview","LabVIEW","engineering-technical","tool-platform"),
    item("technical-drawing","Technical drawing","engineering-technical","skill"),
    item("cad-modelling","CAD modelling","engineering-technical","skill",["cad modeling"]),

    item("zotero","Zotero","research-academic","tool-platform"),
    item("mendeley","Mendeley","research-academic","tool-platform"),
    item("literature-review","Literature review","research-academic","skill"),
    item("survey-design","Survey design","research-academic","skill"),
    item("qualitative-analysis","Qualitative analysis","research-academic","skill"),
    item("quantitative-research","Quantitative research","research-academic","skill"),

    item("wireshark","Wireshark","cybersecurity-it","tool-platform"),
    item("nmap","Nmap","cybersecurity-it","tool-platform"),
    item("burp-suite","Burp Suite","cybersecurity-it","tool-platform"),
    item("cisco-packet-tracer","Cisco Packet Tracer","cybersecurity-it","tool-platform",["packet tracer"]),
    item("network-troubleshooting","Network troubleshooting","cybersecurity-it","skill"),
    item("information-security","Information security","cybersecurity-it","skill",["infosec","cybersecurity"]),

    item("communication","Communication","professional-skills","skill"),
    item("teamwork","Teamwork","professional-skills","skill",["team work"]),
    item("problem-solving","Problem solving","professional-skills","skill",["problem-solving"]),
    item("stakeholder-management","Stakeholder management","professional-skills","skill"),
    item("leadership","Leadership","professional-skills","skill"),
    item("public-speaking","Public speaking","professional-skills","skill"),
    item("customer-service","Customer service","professional-skills","skill")
  ];

  const CAREEROS_SKILL_PROFICIENCIES = [
    { id:"familiar", label:"Familiar", description:"Basic exposure; can complete simple tasks with guidance." },
    { id:"proficient", label:"Proficient", description:"Can use independently in coursework, projects, or work." },
    { id:"advanced", label:"Advanced", description:"Can handle complex tasks, improve workflows, or support others." }
  ];

  const CAREEROS_LANGUAGE_PROFICIENCIES = [
    { id:"basic", label:"Basic" },
    { id:"working-proficiency", label:"Working Proficiency" },
    { id:"fluent", label:"Fluent" }
  ];

  const normalize = (value) => String(value || "").trim().toLowerCase();
  function findCandidateSkill(value) {
    const query = normalize(value);
    return CAREEROS_CANDIDATE_SKILLS_CATALOG.find((entry) => entry.id === query || normalize(entry.name) === query || entry.aliases.some((alias) => normalize(alias) === query)) || null;
  }

  function searchCandidateSkills(query = "", categoryId = "", limit = 12) {
    const term = normalize(query);
    const boundedLimit = Math.max(1, Math.min(Number(limit) || 12, 12));
    return CAREEROS_CANDIDATE_SKILLS_CATALOG.filter((entry) => {
      if (categoryId && entry.categoryId !== categoryId) return false;
      if (!term) return true;
      const haystack = [entry.name, entry.categoryLabel, ...entry.aliases, ...entry.categoryRefs].map(normalize);
      return haystack.some((value) => value.includes(term));
    }).slice(0, boundedLimit);
  }

  const api = {
    CAREEROS_CANDIDATE_SKILL_CATEGORIES,
    CAREEROS_CANDIDATE_SKILLS_CATALOG,
    CAREEROS_SKILL_PROFICIENCIES,
    CAREEROS_LANGUAGE_PROFICIENCIES,
    findCandidateSkill,
    searchCandidateSkills
  };
  if (typeof window !== "undefined") Object.assign(window, api);
  if (typeof module === "object" && module.exports) module.exports = api;
})();
