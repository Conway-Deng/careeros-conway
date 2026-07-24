const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const loader = require("../careeros-data-loader");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((ok, fail) => { resolve = ok; reject = fail; });
  return { promise, reject, resolve };
};
function container() {
  return {
    innerHTML:"",
    dataset:{},
    attributes:{},
    setAttribute(key, value) { this.attributes[key] = value; },
    querySelector() { return null; },
    insertAdjacentHTML(position, value) { this.innerHTML = `${value}${this.innerHTML}`; },
  };
}

async function run() {
  loader.reset();

  let fetches = 0;
  const pending = deferred();
  const first = loader.load("candidate:profile", () => { fetches += 1; return pending.promise; });
  const second = loader.load("candidate:profile", () => { fetches += 1; return Promise.resolve({wrong:true}); });
  assert.equal(fetches, 0, "request functions start in a microtask");
  await Promise.resolve();
  assert.equal(fetches, 1, "simultaneous reads must deduplicate");
  pending.resolve({name:"Aisha"});
  assert.deepEqual(await first, {name:"Aisha"});
  assert.deepEqual(await second, {name:"Aisha"});

  assert.deepEqual(await loader.load("candidate:profile", () => { fetches += 1; }), {name:"Aisha"});
  assert.equal(fetches, 1, "a fresh cached response must avoid a second fetch");
  loader.invalidate("candidate:profile");
  assert.deepEqual(await loader.load("candidate:profile", () => { fetches += 1; return {name:"Aisha refreshed"}; }), {name:"Aisha refreshed"});
  assert.equal(fetches, 2, "invalidation must make the next read run");

  const routeScope = "candidate:marketplace";
  const staleToken = loader.begin(routeScope);
  const currentToken = loader.begin(routeScope);
  let rendered = "";
  assert.equal(loader.commit(routeScope, staleToken, () => { rendered = "stale"; }), false);
  assert.equal(loader.commit(routeScope, currentToken, () => { rendered = "current"; }), true);
  assert.equal(rendered, "current", "a stale route result must not overwrite the active module");

  const failed = container();
  loader.renderState(failed, "error", {retryKey:"profile", errorText:"We couldn't load this data."});
  assert.match(failed.innerHTML, /We couldn't load this data\./);
  assert.match(failed.innerHTML, /Retry/);
  assert.doesNotMatch(failed.innerHTML, /AbortError|SQL|\/api\//i);

  const waiting = container();
  loader.renderState(waiting, "loading", {loadingText:"Loading data...", retryKey:"waiting"});
  assert.match(waiting.innerHTML, /Loading data/);
  assert.doesNotMatch(waiting.innerHTML, /No data available yet/);
  loader.renderState(waiting, "ready");

  loader.reset();
  let partnerFetches = 0;
  const partnerRows = {relationships:[{id:"ucsi-cimb", companyId:"cimb", sourceUrl:"https://example.test/ucsi-cimb"}]};
  const candidatePartners = loader.load("reference:university-partners:ucsi", () => { partnerFetches += 1; return partnerRows; }, {ttl:Infinity});
  const universityPartners = loader.load("reference:university-partners:ucsi", () => { partnerFetches += 1; return {relationships:[]}; }, {ttl:Infinity});
  assert.strictEqual(await candidatePartners, await universityPartners);
  assert.equal(partnerFetches, 1, "Candidate and University UCSI partner views must share one cached read");

  loader.reset();
  let marketLoads = 0;
  const jobs = await loader.load("static:market-jobs:/data/market-jobs.json", () => { marketLoads += 1; return [{id:1},{id:2},{id:3}]; }, {ttl:Infinity});
  jobs.filter((job) => job.id > 1).slice(0, 1);
  await loader.load("static:market-jobs:/data/market-jobs.json", () => { marketLoads += 1; return []; }, {ttl:Infinity});
  assert.equal(marketLoads, 1, "filtering and pagination must reuse the loaded marketplace snapshot");
  assert.doesNotMatch(read("app.js"), /market-jobs[^\\n]+Date\.now/);

  const supportSource = read("support-ticket-workspace.js");
  const fallbackGuidanceSource = read("candidate-university-workflow.js");
  assert.doesNotMatch(supportSource, /function hydrate|Promise\.all\(\(rows \|\| \[\]\)\.map/);
  assert.doesNotMatch(fallbackGuidanceSource, /Promise\.all\(\(candidateList\.requests|Promise\.all\(\(universityList\.requests/);
  assert.match(supportSource, /loadThread\("candidate"/);
  assert.match(supportSource, /loadThread\("university"/);

  loader.reset();
  await loader.load("candidate:/api/candidate/profile", () => ({profile:true}));
  await loader.load("candidate:/api/guidance/requests", () => ({requests:[]}));
  await loader.load("reference:university-partners:ucsi", () => partnerRows, {ttl:Infinity});
  loader.invalidate("candidate:/api/guidance");
  assert.deepEqual(loader.peek("candidate:/api/candidate/profile"), {profile:true});
  assert.deepEqual(loader.peek("reference:university-partners:ucsi", Infinity), partnerRows);
  assert.equal(loader.peek("candidate:/api/guidance/requests"), undefined, "mutations must invalidate only related cache prefixes");

  const moduleSources = [
    "candidate-profile-workspace.js",
    "career-workflows.js",
    "support-ticket-workspace.js",
    "partner-opportunity-workspace.js",
    "talent-discovery-workspace.js",
  ].map(read).join("\n");
  for (const state of ["loading", "refreshing", "ready", "empty", "error"]) assert.match(moduleSources, new RegExp(`"${state}"`));
  const aiSource = read("career-ai-workflows.js");
  assert.match(aiSource, /Analysing|Analyse my course plan/);
  assert.match(aiSource, /temporarily unavailable|Retry/);
  assert.doesNotMatch(read("careeros-data-loader.js"), /localStorage/);
  assert.match(read("careeros-data-loader.js"), /This is taking longer than expected/);

  console.log("three-portal loading performance and states passed");
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
