"use strict";

const fs = require("fs");
const path = require("path");
const { classifyJob } = require("../market-admin/services/normalise-job");

const snapshotPath = path.join(__dirname, "..", "data", "market-jobs.json");
const jobs = JSON.parse(fs.readFileSync(snapshotPath, "utf8"));
if (jobs.length !== 688) throw new Error(`Expected 688 jobs, found ${jobs.length}.`);

const identities = jobs.map((job) => ({ id: job.id, originalUrl: job.originalUrl, applyUrl: job.applyUrl }));
let changed = 0;
const classified = jobs.map((job) => {
  const categories = classifyJob(job);
  if (job.careerFamily !== categories.careerFamily || job.industry !== categories.industry) changed += 1;
  return { ...job, ...categories };
});

classified.forEach((job, index) => {
  const before = identities[index];
  if (job.id !== before.id || job.originalUrl !== before.originalUrl || job.applyUrl !== before.applyUrl) {
    throw new Error(`Identity or URL changed for record ${index}.`);
  }
});

fs.writeFileSync(snapshotPath, `${JSON.stringify(classified, null, 2)}\n`, "utf8");

function counts(field) {
  return Object.fromEntries([...classified.reduce((map, job) => map.set(job[field], (map.get(job[field]) || 0) + 1), new Map())]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
}

console.log(JSON.stringify({ total: classified.length, changed, careerFamilies: counts("careerFamily"), industries: counts("industry") }, null, 2));
