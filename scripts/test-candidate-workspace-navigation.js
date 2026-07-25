"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const rootDir = path.resolve(__dirname, "..");
const marketplaceSource = fs.readFileSync(path.join(rootDir, "career-workflows.js"), "utf8");
const profileSource = fs.readFileSync(path.join(rootDir, "candidate-profile-workspace.js"), "utf8");
const aiSource = fs.readFileSync(path.join(rootDir, "career-ai-workflows.js"), "utf8");
const supportSource = fs.readFileSync(path.join(rootDir, "support-ticket-workspace.js"), "utf8");
const guidanceSource = fs.readFileSync(path.join(rootDir, "university-guidance.js"), "utf8");

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((ok, fail) => { resolve = ok; reject = fail; });
  return { promise, reject, resolve };
}

class MockElement {
  constructor(id = "") {
    this.id = id;
    this.dataset = {};
    this.attributes = {};
    this._innerHTML = "";
    this.content = null;
  }
  get innerHTML() { return this._innerHTML; }
  set innerHTML(value) {
    this._innerHTML = String(value);
    if (this.id === "connectedMarketplaceWorkspace" && this._innerHTML.includes("data-market-content")) {
      this.content = new MockElement("market-content");
    }
  }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  querySelector(selector) {
    if (selector === "[data-market-content]") return this.content;
    return null;
  }
  classList = { toggle() {} };
}

function createHarness() {
  const listeners = {};
  const pending = [];
  const cache = new Map();
  const inflight = new Map();
  const view = {
    workspace:null,
    querySelector(selector) {
      if (selector === "#connectedMarketplaceWorkspace") return this.workspace;
      if (selector === ".page-header") return { after:(node) => { this.workspace = node; } };
      return null;
    },
    prepend(node) { this.workspace = node; },
  };
  const layout = { classList:{ toggle() {} } };
  const loader = {
    load(key, operation) {
      if (cache.has(key)) return Promise.resolve(cache.get(key));
      if (inflight.has(key)) return inflight.get(key);
      const promise = Promise.resolve().then(operation).then((value) => { cache.set(key, value);return value; }).finally(() => inflight.delete(key));
      inflight.set(key, promise);
      return promise;
    },
    invalidate(prefix) {
      for (const key of [...cache.keys()]) if (key.startsWith(prefix)) cache.delete(key);
    },
    renderState(node, state, options = {}) {
      if (!node) return;
      node.dataset.loadingState = state;
      node.setAttribute("aria-busy", state === "loading" || state === "refreshing");
      if (state === "loading") node.innerHTML = `<div>${options.loadingText || "Loading data..."}</div>`;
      if (state === "error") node.innerHTML = `<div><p>We couldn't load this data.</p><button data-loader-retry="${options.retryKey}">Retry</button></div>`;
    },
  };
  const document = {
    querySelector(selector) {
      if (selector === "#view-marketplace") return view;
      if (selector === ".marketplace-layout") return layout;
      return null;
    },
    createElement() { return new MockElement(); },
    addEventListener(type, listener) { listeners[type] = listener; },
  };
  const sandbox = {
    window:null,
    document,
    console:{ log() {}, warn() {}, error() {} },
    fetch(url) {
      const task = deferred();
      pending.push({ url, task });
      return task.promise.then(({ body, ok = true }) => ({ ok, json:async () => body }));
    },
    CareerOSDataLoader:loader,
    CareerOSWorkflows:{},
    CSS:{ escape:(value) => value },
    FormData:class FormData { entries() { return []; } },
    Date,
    JSON,
    Promise,
    Error,
    setTimeout,
    clearTimeout,
  };
  sandbox.window = sandbox;
  vm.runInNewContext(marketplaceSource, sandbox, { filename:"career-workflows.js" });

  return {
    pending,
    view,
    render:(module) => sandbox.CareerOSWorkflows.renderCandidateModule(module),
    selectApplications() {
      return listeners.click({ target:{ closest:(selector) => selector === "[data-market-workflow-tab]" ? { dataset:{ marketplaceWorkflowTab:"applications", marketWorkflowTab:"applications" } } : null } });
    },
  };
}

async function tick() {
  await Promise.resolve();
  await new Promise((resolve) => setTimeout(resolve, 0));
}

(async () => {
  assert.match(profileSource, /ensureCandidateProfileRendered/);
  assert.match(aiSource, /renderCoachShell\(\).*module!=="career-coach"/s);
  assert.match(aiSource, /renderCourseAnalysisShell\(\).*module!=="course-planner"/s);
  assert.match(aiSource, /growthState\.loadPromise/);
  assert.match(aiSource, /requestId!==growthState\.activeRequestId/);
  assert.match(supportSource, /function renderCandidate\(\).*root\.innerHTML/s);
  assert.match(guidanceSource, /function renderCandidate\(\).*hydrateCandidateFields\(\).*renderCandidateModules\(\)/s);

  const direct = createHarness();
  await direct.render("marketplace");
  assert.match(direct.view.workspace.innerHTML, /Candidate Career Marketplace/);
  for (let index = 0; index < 5; index += 1) {
    await direct.render("profile-cv");
    await direct.render("marketplace");
    assert.match(direct.view.workspace.innerHTML, /Candidate Career Marketplace/);
  }

  const delayed = createHarness();
  await delayed.render("marketplace");
  const firstLoad = delayed.selectApplications();
  await tick();
  assert.equal(delayed.pending.length, 3);
  await delayed.render("profile-cv");
  delayed.view.workspace = null;
  const returnLoad = delayed.render("marketplace");
  await tick();
  assert.equal(delayed.pending.length, 3, "overlapping Marketplace renders must share one records request");
  for (const request of delayed.pending) {
    if (request.url === "/api/workflows/applications") request.task.resolve({ body:{ applications:[{ id:"application-1", roleTitle:"Software Engineering Intern", status:"Submitted" }] } });
    else if (request.url === "/api/workflows/outreach") request.task.resolve({ body:{ threads:[] } });
    else request.task.resolve({ body:[] });
  }
  await Promise.all([firstLoad, returnLoad]);
  assert.match(delayed.view.workspace.content.innerHTML, /Software Engineering Intern/);
  assert.equal(delayed.view.workspace.content.dataset.loadingState, "ready");

  const failed = createHarness();
  await failed.render("marketplace");
  const failedLoad = failed.selectApplications();
  await tick();
  failed.pending.find((request) => request.url === "/api/workflows/applications").task.reject(new TypeError("private network detail"));
  for (const request of failed.pending.filter((item) => item.url !== "/api/workflows/applications")) request.task.resolve({ body:request.url.includes("market-jobs") ? [] : { threads:[] } });
  await failedLoad;
  await tick();
  assert.match(failed.view.workspace.content.innerHTML, /Retry/);
  assert.doesNotMatch(failed.view.workspace.content.innerHTML, /private network detail/);

  console.log("Candidate workspace navigation tests passed");
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
