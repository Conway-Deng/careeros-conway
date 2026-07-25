"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const rootDir = path.resolve(__dirname, "..");
const aiSource = fs.readFileSync(path.join(rootDir, "career-ai-workflows.js"), "utf8");
const profileSource = fs.readFileSync(path.join(rootDir, "candidate-profile-workspace.js"), "utf8");
const navigationSource = fs.readFileSync(path.join(rootDir, "modular-navigation.js"), "utf8");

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
    this.innerHTML = "";
    this.isConnected = true;
  }
  append(node) { view.coach = node; }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  classes = new Set();
  classList = {
    contains: (name) => this.classes.has(name),
    add: (name) => this.classes.add(name),
    toggle: (name, force) => force ? this.classes.add(name) : this.classes.delete(name),
  };
}

const view = {
  coach:null,
  querySelector(selector) {
    if (selector === "#careerTrajectoryCoach") return this.coach;
    return null;
  },
  append(node) { this.coach = node; },
};

function createHarness(baseRenderDelay = null) {
  view.coach = null;
  const pending = [];
  const listeners = {};
  const workflowRegistry = {
    profileRouteRegistration() {},
    renderCandidateModule:baseRenderDelay ? () => baseRenderDelay.promise : async () => {},
  };
  const profileRoot = { innerHTML:"Candidate Profile", isConnected:true };
  let fetchCount = 0;
  const document = {
    querySelector(selector) {
      if (selector === "#view-student") return view;
      return null;
    },
    createElement() { return new MockElement(); },
    addEventListener(type, listener) { listeners[type] = listener; },
  };
  const sandbox = {
    window:null,
    document,
    localStorage:{ getItem() { return null; }, setItem() {} },
    console:{ warn() {}, error() {}, log() {} },
    CareerOSWorkflows:workflowRegistry,
    CareerOSDataLoader:{ load(_key, operation) { return operation(); } },
    CareerOSUniversityPlanner:{ getCurrentVerifiedModules() { return []; } },
    CareerOSGuidance:{},
    CSS:{ escape:(value) => value },
    state:{ studentProfile:{ coursePlanning:{}, studentReflections:{} } },
    fetch(url, options = {}) {
      fetchCount += 1;
      const task = deferred();
      pending.push({ options, task, url });
      return task.promise.then(({ body, ok = true }) => ({ ok, json:async () => body }));
    },
    AbortController,
    Date,
    Error,
    JSON,
    Promise,
    setTimeout,
    clearTimeout,
  };
  sandbox.window = sandbox;
  sandbox.addEventListener = (type, listener) => { listeners[type] = listener; };
  vm.runInNewContext(aiSource, sandbox, { filename:"career-ai-workflows.js" });
  return {
    listeners,
    pending,
    profileRoot,
    registry:workflowRegistry,
    sandbox,
    get fetchCount() { return fetchCount; },
    activate:(module) => sandbox.CareerOSCandidateAiCoach.activateRoute(module),
    render:(module) => workflowRegistry.renderCandidateModule(module),
    remountCoach() {
      if (view.coach) view.coach.isConnected = false;
      view.coach = null;
    },
  };
}

async function tick() {
  await Promise.resolve();
  await new Promise((resolve) => setTimeout(resolve, 0));
}

(async () => {
  assert.match(aiSource, /Object\.assign\(workflowRegistry,\{renderCandidateModule,renderEmployerModule\}\)/);
  assert.match(profileSource, /Object\.assign\(workflowRegistry,\{renderCandidateModule\}\)/);
  assert.match(navigationSource, /CareerOSCandidateAiCoach\?\.activateRoute\?\.\(module\)/);

  const harness = createHarness();
  const registryIdentity = harness.sandbox.CareerOSWorkflows;
  harness.activate("career-coach");
  assert.equal(harness.sandbox.CareerOSWorkflows, registryIdentity, "AI registration must preserve the shared workflow object");
  assert.equal(typeof harness.registry.profileRouteRegistration, "function");
  assert.equal(typeof harness.registry.renderCandidateModule, "function");
  assert.equal(typeof harness.sandbox.CareerOSCandidateAiCoach.activateRoute, "function");
  assert.match(view.coach.innerHTML, /Career growth plan/);
  assert.match(view.coach.innerHTML, /Loading your saved career plan/);
  assert.equal(harness.fetchCount, 1, "route activation must start only the saved-report request");
  assert.equal(harness.pending[0].options.method, undefined, "entering AI Coach must not call the provider POST");

  harness.activate("profile-cv");
  harness.profileRoot.innerHTML = "Candidate Profile";
  harness.pending[0].task.resolve({ body:{ report:{ resultType:"provider_success", analysisJson:{ summary:"Saved analysis" }, updatedAt:"2026-07-26T00:00:00.000Z" } } });
  await tick();
  assert.equal(harness.profileRoot.innerHTML, "Candidate Profile", "delayed AI data must not overwrite Profile");

  for (let index = 0; index < 10; index += 1) {
    harness.remountCoach();
    harness.activate("career-coach");
    assert.match(view.coach.innerHTML, /Saved analysis/);
    harness.activate("profile-cv");
    assert.equal(harness.profileRoot.innerHTML, "Candidate Profile");
  }
  assert.equal(harness.fetchCount, 1, "cached AI analysis must not refetch during repeated navigation");

  for (let index = 0; index < 10; index += 1) {
    harness.activate("profile-cv");
    harness.activate("career-coach");
    assert.match(view.coach.innerHTML, /Career growth plan/);
  }
  assert.equal(harness.fetchCount, 1, "overlapping route activation must reuse the saved-report request/cache");

  const staleBase = deferred();
  const stale = createHarness(staleBase);
  const staleSharedRender = stale.render("career-coach");
  stale.activate("career-coach");
  view.coach.classList.toggle("module-hidden",true);
  stale.activate("profile-cv");
  staleBase.resolve();
  await staleSharedRender;
  assert.equal(view.coach.classList.contains("module-hidden"),true,"a stale shared render must not remount AI Coach on Profile");
  stale.pending[0].task.resolve({ body:{ report:null } });
  await tick();

  const failed = createHarness();
  failed.activate("career-coach");
  failed.pending[0].task.reject(new TypeError("private network detail"));
  await tick();
  assert.match(view.coach.innerHTML, /Retry/);
  assert.doesNotMatch(view.coach.innerHTML, /private network detail/);

  console.log("Candidate AI Coach/Profile navigation tests passed");
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
