const assert = require("node:assert/strict");
const fs = require("node:fs");
const {
  createCandidateLifePlanFallback,
  normalizeCandidateLifePlan,
  sanitizeCandidateLifePlanInput,
} = require("../server/candidate-life-plan-endpoint");
const {
  createEmployerInsightFallback,
  normalizeEmployerInsight,
  sanitizeEmployerCandidateInput,
} = require("../server/employer-candidate-analysis-endpoint");

const candidateInput = sanitizeCandidateLifePlanInput({
  consent:{careerCoach:true,shareAge:false,shareSalaryGoal:true},programme:"Computer Science",studyStage:"Year 2",age:"21",
  skills:["JavaScript","SQL"],experiences:["Built an internal dashboard"],projects:["Course planner"],careerInterests:["Software Engineering"],
  preferredIndustries:["Technology"],preferredLocations:["Kuala Lumpur"],workModePreferences:["Hybrid"],salaryGoal:"Candidate assumption: MYR 4,000-5,000",
  notes:"Explore software and data paths",email:"faris@example.test",phone:"secret-phone",advisorNotes:["private"],apiKey:"secret-key",databaseUrl:"secret-db",
});
assert.equal(candidateInput.consented,true);
assert.equal(candidateInput.age,"");
assert.equal(candidateInput.salaryGoal,"Candidate assumption: MYR 4,000-5,000");
assert.equal(JSON.stringify(candidateInput).includes("faris@example.test"),false);
assert.equal(JSON.stringify(candidateInput).includes("secret"),false);

const candidateModelOutput={profileSummary:"Evidence summary",strengths:["SQL evidence"],gaps:["Testing evidence"],roleFamilies:["Software Engineering"],industries:["Technology"],scenarios:{foundation:{direction:"Build foundations"},target:{direction:"Entry role"},stretch:{direction:"Adjacent stretch"}},timeline:["2026: build evidence"],learningAreas:["Testing"],projectsToBuild:["API project"],experienceToSeek:["Internship"],networkingActions:["Practitioner interview"],applicationStrategy:["Evidence mapping"],risksAndTradeoffs:["Opportunity access"],assumptions:["Candidate interest"],confidence:0.7,limitations:["Exploratory"],salaryGuidance:{rangeOrAssumption:"MYR 4,000-5,000"}};
const candidateNormalized=normalizeCandidateLifePlan(candidateModelOutput,"Qwen/Qwen3-8B");
assert.equal(candidateNormalized.scenarios.foundation.label,"Foundation scenario");
assert.equal(candidateNormalized.scenarios.target.label,"Target scenario");
assert.equal(candidateNormalized.scenarios.stretch.label,"Stretch scenario");
assert.equal(candidateNormalized.provider,"siliconflow");
assert.equal(candidateNormalized.salaryGuidance,null);
assert.equal(normalizeCandidateLifePlan(candidateModelOutput,"Qwen/Qwen3-8B",candidateInput.salaryGoal).salaryGuidance.rangeOrAssumption,"MYR 4,000-5,000");
const candidateFallback=createCandidateLifePlanFallback(candidateInput);
assert.equal(candidateFallback.label,"Rule-based career-planning fallback");
assert.equal(candidateFallback.provider,"rule-based-fallback");

const employerInput=sanitizeEmployerCandidateInput({consent:{applicationEvidence:true},sharedCvSnapshot:{programme:"Computer Science",studyStage:"Year 2",careerSummary:"Built a dashboard",skills:["JavaScript"],experience:["Dashboard project"],projects:["Course planner"],credentials:["Cloud course"],careerInterests:["Software"],workPreferences:["Hybrid"],age:"21",gender:"x",race:"x",nationality:"x",email:"private@example.test",phone:"secret-phone",advisorNotes:["private"]},roleRequirements:{title:"Software Intern",requiredSkills:["JavaScript","Testing"],preferredSkills:["SQL"]},unrelatedApplications:["private"],databaseUrl:"secret-db",apiKey:"secret-key"});
const employerSerialized=JSON.stringify(employerInput);
assert.equal(employerInput.consented,true);
for(const prohibited of ["private@example.test","secret-phone","advisorNotes","unrelatedApplications","nationality","gender","race","secret-key","secret-db"])assert.equal(employerSerialized.includes(prohibited),false);
const employerNormalized=normalizeEmployerInsight({strengths:["Demonstrated JavaScript evidence"],relevantExperience:["Dashboard"],capabilityThemes:["Software delivery"],missingEvidence:["Insufficient testing evidence"],developmentAreas:["Area to explore"],roleFamilyAlignment:["Software"],learningPotentialIndicators:["Project progression"],supportSuggestions:["Structured onboarding"],interviewAreas:["Testing example"],assumptions:["Shared evidence only"],confidence:0.6,limitations:["Decision support"]},"Qwen/Qwen3-8B");
assert.equal(employerNormalized.provider,"siliconflow");
for(const key of ["decision","hire","reject","rank","score"])assert.equal(Object.hasOwn(employerNormalized,key),false);
const employerFallback=createEmployerInsightFallback(employerInput);
assert.equal(employerFallback.label,"Rule-based evidence summary");
assert.equal(employerFallback.provider,"rule-based-fallback");
for(const key of ["decision","hire","reject","rank","score"])assert.equal(Object.hasOwn(employerFallback,key),false);
const outputs=JSON.stringify({candidateFallback,employerFallback});
assert.equal(outputs.includes("secret-key"),false);
assert.equal(outputs.includes("secret-db"),false);

const universityEndpoint=fs.readFileSync(require.resolve("../server/university-analysis-endpoint"),"utf8");
const courseEndpoint=fs.readFileSync(require.resolve("../server/candidate-course-analysis-endpoint"),"utf8");
assert.match(universityEndpoint,/SILICONFLOW_TIMEOUT_MS = 45000/);
assert.match(courseEndpoint,/handleCandidateCourseAnalysis/);
console.log("career AI privacy, schema, and fallback tests passed");
