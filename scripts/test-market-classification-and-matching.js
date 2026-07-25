"use strict";

const assert = require("assert");
const { execFileSync } = require("child_process");
const jobs = require("../data/market-jobs.json");
const { CAREER_FAMILIES, INDUSTRIES, classifyJob } = require("../market-admin/services/normalise-job");
const { calculateJobMatch } = require("../marketplace-matching");

assert.strictEqual(jobs.length, 688, "snapshot must retain all 688 jobs");
assert.strictEqual(new Set(jobs.map((job) => job.id)).size, 688, "job IDs must remain unique");
jobs.forEach((job) => {
  assert(CAREER_FAMILIES.includes(job.careerFamily), `${job.id} has invalid careerFamily`);
  assert(INDUSTRIES.includes(job.industry), `${job.id} has invalid industry`);
  assert.deepStrictEqual({ careerFamily: job.careerFamily, industry: job.industry }, classifyJob(job), `${job.id} is not deterministically classified`);
});

const accountingExecutives = jobs.filter((job) => /account executive/i.test(job.title) && /accounting|bookkeep|reconciliation|financial report|tax/i.test(JSON.stringify(job)));
assert(accountingExecutives.length, "expected accounting Account Executive fixtures");
assert(accountingExecutives.every((job) => job.careerFamily === "Accounting / Audit"), "accounting Account Executive must not be Software Engineering");
assert(jobs.filter((job) => /senior account executive/i.test(job.title)).every((job) => job.careerFamily !== "Design / UX"), "Senior Account Executive must not be Design / UX");
assert(jobs.filter((job) => /^cloud consultant$/i.test(job.title)).every((job) => job.careerFamily === "IT / Cloud"), "Cloud Consultant must be IT / Cloud");
assert(jobs.filter((job) => /software engineer/i.test(job.title)).every((job) => job.careerFamily === "Software Engineering"), "Software Engineer roles must remain Software Engineering");
assert(jobs.some((job) => job.careerFamily !== job.industry), "careerFamily and industry must be separate concepts");
assert(new Set(jobs.map((job) => job.careerFamily)).size !== new Set(jobs.map((job) => job.industry)).size, "filter fields must expose different category sets");

const baseline = JSON.parse(execFileSync("git", ["show", "HEAD:data/market-jobs.json"], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 }));
const identity = (job) => `${job.id}\n${job.originalUrl}\n${job.applyUrl}`;
assert.deepStrictEqual(jobs.map(identity), baseline.map(identity), "jobs, IDs, or URLs changed or were lost");

const student = {
  targetRole: "Software Engineering Intern",
  studentStatus: "Student",
  year: "Year 3",
  degree: "Bachelor of Computer Science",
  experienceLength: "Less than 1 year",
  workMode: "Hybrid",
  location: "Kuala Lumpur",
  professionalSkills: [], toolsAndPlatforms: [], coreSkills: [], profileSkills: [], portfolioSkills: [], recordCount: 0
};
const baseSoftwareJob = {
  careerFamily: "Software Engineering", workMode: "Hybrid", location: "Kuala Lumpur",
  requiredSkills: ["JavaScript", "Git"], niceSkills: ["Node.js"]
};
const internship = calculateJobMatch(student, { ...baseSoftwareJob, title: "Software Engineering Intern", seniority: "Internship", employmentType: "Internship" });
const senior = calculateJobMatch(student, { ...baseSoftwareJob, title: "Senior Software Engineer", seniority: "Senior" });
const unrelated = calculateJobMatch(student, { title: "Accounting Executive", careerFamily: "Accounting / Audit", seniority: "Entry level", requiredSkills: ["Bookkeeping", "Tax"], niceSkills: ["Reconciliation"], workMode: "On-site", location: "Johor" });
assert(internship.score >= 55, `aligned internship should score reasonably, received ${internship.score}`);
assert(senior.score <= 30, `senior role hard cap failed: ${senior.score}`);
assert(unrelated.score < 35, `unrelated role should be a low match: ${unrelated.score}`);
const withFilters = calculateJobMatch({ ...student, marketFilters: { careerFamily: "Software Engineering", industry: "Technology" } }, { ...baseSoftwareJob, title: "Software Engineering Intern", seniority: "Internship", employmentType: "Internship", selectedByFilter: true });
assert.strictEqual(withFilters.score, internship.score, "marketplace filters must not affect matching points");
const incomplete = calculateJobMatch(undefined, { title:"Role with optional fields omitted", requiredSkills:null });
assert.strictEqual(incomplete.score, 0, "incomplete optional profile/job fields must return the safe default score");
assert.strictEqual(incomplete.label, "Low match");

const counts = (field) => Object.fromEntries([...jobs.reduce((map, job) => map.set(job[field], (map.get(job[field]) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]));
console.log(JSON.stringify({ jobs: jobs.length, careerFamilies: counts("careerFamily"), industries: counts("industry"), scores: { internship: internship.score, senior: senior.score, unrelated: unrelated.score } }, null, 2));
console.log("market classification and matching checks passed");
