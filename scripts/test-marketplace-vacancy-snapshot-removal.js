"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const rootDir = path.resolve(__dirname, "..");
const appSource = fs.readFileSync(path.join(rootDir, "app.js"), "utf8");
const indexSource = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
const jobs = JSON.parse(fs.readFileSync(path.join(rootDir, "data", "market-jobs.json"), "utf8"));

assert.doesNotMatch(indexSource, /id="marketStatusPanel"/);
assert.doesNotMatch(indexSource, /Fixed Malaysia vacancy snapshot/);
assert.doesNotMatch(appSource, /updateMarketplaceStatus/);
assert.match(indexSource, /id="opportunityCards"/);
assert.match(indexSource, /id="marketCareerFamilyFilter"/);
assert.match(indexSource, /id="marketIndustryFilter"/);
assert.ok(Array.isArray(jobs) && jobs.length > 0, "Marketplace job data must remain available");

console.log("Career Marketplace vacancy snapshot removal test passed");
