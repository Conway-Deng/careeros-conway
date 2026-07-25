"use strict";

const CANDIDATE_GROWTH_CAREERS = [
  {
    careerId:"software-engineer",
    title:"Software Engineer",
    category:"Software Engineering",
    roleAliases:["software engineer","software engineering"],
    skillSignals:["JavaScript","TypeScript","Node.js","Git","REST APIs","Testing"]
  },
  {
    careerId:"full-stack-developer",
    title:"Full-Stack Developer",
    category:"Software Engineering",
    roleAliases:["full-stack developer","full stack developer","web developer"],
    skillSignals:["JavaScript","TypeScript","Node.js","React","PostgreSQL","REST APIs"]
  },
  {
    careerId:"data-analyst",
    title:"Data Analyst",
    category:"Data / Analytics",
    roleAliases:["data analyst","data analytics"],
    skillSignals:["SQL","PostgreSQL","Python","Data Visualisation","Statistics","Excel"]
  },
  {
    careerId:"cloud-engineer",
    title:"Cloud Engineer",
    category:"Information Technology",
    roleAliases:["cloud engineer","cloud engineering","devops engineer"],
    skillSignals:["AWS","Docker","Linux","Cloud Architecture","CI/CD","Networking"]
  },
  {
    careerId:"solutions-consultant",
    title:"Solutions Consultant",
    category:"Professional Services",
    roleAliases:["solutions consultant","technology consultant"],
    skillSignals:["REST APIs","Cloud Architecture","Communication","Requirements Analysis","Presentation","Problem Solving"]
  },
  {
    careerId:"product-analyst",
    title:"Product Analyst",
    category:"Data / Analytics",
    roleAliases:["product analyst","business intelligence analyst"],
    skillSignals:["SQL","Data Visualisation","Product Analytics","Communication","Research","Statistics"]
  }
];

const CANDIDATE_GROWTH_PATHWAYS = {
  "software-engineer": {
    stages:[
      {stageId:"current-preparation",label:"Current preparation",role:"Software engineering student",lower:1000,typical:1500,upper:2200},
      {stageId:"entry-level",label:"Entry level",role:"Junior Software Engineer",lower:3200,typical:4000,upper:5000},
      {stageId:"early-career",label:"Early career",role:"Software Engineer",lower:5000,typical:6500,upper:8200},
      {stageId:"mid-career",label:"Mid career",role:"Senior Software Engineer",lower:8000,typical:10500,upper:13500},
      {stageId:"senior-leadership",label:"Senior / leadership",role:"Engineering Lead",lower:12000,typical:16000,upper:22000}
    ],
    transitions:[
      {transitionId:"software-to-solutions",fromCareerId:"software-engineer",toCareerId:"solutions-consultant",requiredEvidence:"Client discovery and presentation evidence"},
      {transitionId:"software-to-cloud",fromCareerId:"software-engineer",toCareerId:"cloud-engineer",requiredEvidence:"Cloud deployment and infrastructure evidence"},
      {transitionId:"software-to-product",fromCareerId:"software-engineer",toCareerId:"product-analyst",requiredEvidence:"Product metrics and stakeholder evidence"}
    ]
  },
  "full-stack-developer": {
    stages:[
      {stageId:"current-preparation",label:"Current preparation",role:"Web development student",lower:1000,typical:1500,upper:2200},
      {stageId:"entry-level",label:"Entry level",role:"Junior Full-Stack Developer",lower:3200,typical:4100,upper:5200},
      {stageId:"early-career",label:"Early career",role:"Full-Stack Developer",lower:5000,typical:6800,upper:8500},
      {stageId:"mid-career",label:"Mid career",role:"Senior Full-Stack Developer",lower:8000,typical:10800,upper:14000},
      {stageId:"senior-leadership",label:"Senior / leadership",role:"Web Engineering Lead",lower:12000,typical:15500,upper:21000}
    ],
    transitions:[
      {transitionId:"fullstack-to-software",fromCareerId:"full-stack-developer",toCareerId:"software-engineer",requiredEvidence:"Testing and system-design evidence"},
      {transitionId:"fullstack-to-cloud",fromCareerId:"full-stack-developer",toCareerId:"cloud-engineer",requiredEvidence:"Deployment automation and cloud operations evidence"},
      {transitionId:"fullstack-to-solutions",fromCareerId:"full-stack-developer",toCareerId:"solutions-consultant",requiredEvidence:"Client-facing solution explanation evidence"}
    ]
  },
  "data-analyst": {
    stages:[
      {stageId:"current-preparation",label:"Current preparation",role:"Analytics student",lower:1000,typical:1500,upper:2200},
      {stageId:"entry-level",label:"Entry level",role:"Junior Data Analyst",lower:3000,typical:3800,upper:4800},
      {stageId:"early-career",label:"Early career",role:"Data Analyst",lower:4500,typical:6000,upper:7600},
      {stageId:"mid-career",label:"Mid career",role:"Senior Data Analyst",lower:7000,typical:9500,upper:12500},
      {stageId:"senior-leadership",label:"Senior / leadership",role:"Analytics Lead",lower:10500,typical:14500,upper:19500}
    ],
    transitions:[
      {transitionId:"data-to-product",fromCareerId:"data-analyst",toCareerId:"product-analyst",requiredEvidence:"Product metrics and experimentation evidence"},
      {transitionId:"data-to-software",fromCareerId:"data-analyst",toCareerId:"software-engineer",requiredEvidence:"Production programming and testing evidence"},
      {transitionId:"data-to-solutions",fromCareerId:"data-analyst",toCareerId:"solutions-consultant",requiredEvidence:"Stakeholder presentation and requirements evidence"}
    ]
  },
  "cloud-engineer": {
    stages:[
      {stageId:"current-preparation",label:"Current preparation",role:"Cloud operations learner",lower:1000,typical:1500,upper:2200},
      {stageId:"entry-level",label:"Entry level",role:"Junior Cloud Engineer",lower:3500,typical:4500,upper:5600},
      {stageId:"early-career",label:"Early career",role:"Cloud Engineer",lower:5500,typical:7500,upper:9500},
      {stageId:"mid-career",label:"Mid career",role:"Senior Cloud Engineer",lower:9000,typical:12000,upper:15500},
      {stageId:"senior-leadership",label:"Senior / leadership",role:"Cloud Platform Lead",lower:13500,typical:18000,upper:24000}
    ],
    transitions:[]
  },
  "solutions-consultant": {
    stages:[
      {stageId:"current-preparation",label:"Current preparation",role:"Technical consulting learner",lower:1000,typical:1500,upper:2200},
      {stageId:"entry-level",label:"Entry level",role:"Associate Solutions Consultant",lower:3500,typical:4500,upper:5700},
      {stageId:"early-career",label:"Early career",role:"Solutions Consultant",lower:5500,typical:7500,upper:9800},
      {stageId:"mid-career",label:"Mid career",role:"Senior Solutions Consultant",lower:9000,typical:12000,upper:15500},
      {stageId:"senior-leadership",label:"Senior / leadership",role:"Solutions Consulting Lead",lower:13000,typical:17500,upper:23000}
    ],
    transitions:[]
  },
  "product-analyst": {
    stages:[
      {stageId:"current-preparation",label:"Current preparation",role:"Product analytics learner",lower:1000,typical:1500,upper:2200},
      {stageId:"entry-level",label:"Entry level",role:"Junior Product Analyst",lower:3200,typical:4200,upper:5200},
      {stageId:"early-career",label:"Early career",role:"Product Analyst",lower:5000,typical:6800,upper:8500},
      {stageId:"mid-career",label:"Mid career",role:"Senior Product Analyst",lower:7800,typical:10500,upper:13500},
      {stageId:"senior-leadership",label:"Senior / leadership",role:"Product Analytics Lead",lower:11500,typical:15500,upper:21000}
    ],
    transitions:[]
  }
};

module.exports = { CANDIDATE_GROWTH_CAREERS, CANDIDATE_GROWTH_PATHWAYS };
