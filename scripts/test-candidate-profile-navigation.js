"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const rootDir = path.resolve(__dirname, "..");
const profileSource = fs.readFileSync(path.join(rootDir, "candidate-profile-workspace.js"), "utf8");
const navigationSource = fs.readFileSync(path.join(rootDir, "modular-navigation.js"), "utf8");
const indexSource = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((ok, fail) => { resolve = ok; reject = fail; });
  return { promise, reject, resolve };
}

class MockElement {
  constructor(id = "") {
    this.id = id;
    this.className = "";
    this.dataset = {};
    this.attributes = {};
    this.innerHTML = "";
    this.tabContent = null;
  }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  querySelector(selector) {
    if (selector === "#candidateProfileWorkspace") return this.id === "view-student" ? this.workspace : null;
    if (selector === "[data-profile-tab-content]") {
      if (!this.tabContent) this.tabContent = new MockElement("profile-tab-content");
      return this.tabContent;
    }
    if (selector === "[data-profile-status]") return new MockElement("profile-status");
    return null;
  }
  classList = {
    toggle: (name, force) => {
      const names = new Set(this.className.split(/\s+/).filter(Boolean));
      if (force) names.add(name); else names.delete(name);
      this.className = [...names].join(" ");
    },
  };
}

function createHarness(options = {}) {
  let workspace = new MockElement("candidateProfileWorkspace");
  const view = new MockElement("view-student");
  view.workspace = workspace;
  const listeners = {};
  const pending = [];
  const cache = new Map();
  const inflight = new Map();
  let fetchCount = 0;

  const loader = {
    load(key, operation, options = {}) {
      if (!options.force && cache.has(key)) return Promise.resolve(cache.get(key));
      if (!options.force && inflight.has(key)) return inflight.get(key);
      const request = Promise.resolve().then(operation).then((value) => {
        cache.set(key, value);
        return value;
      }).finally(() => inflight.delete(key));
      inflight.set(key, request);
      return request;
    },
    invalidate(key) { cache.delete(key); inflight.delete(key); },
    renderState(node, state, options = {}) {
      node.dataset.loadingState = state;
      node.setAttribute("aria-busy", state === "loading" || state === "refreshing");
      if (state === "loading") node.innerHTML = `<div>${options.loadingText || "Loading data..."}</div>`;
      if (state === "error") node.innerHTML = `<div><p>${options.errorText}</p><button data-loader-retry="${options.retryKey}">Retry</button></div>`;
    },
  };

  const document = {
    querySelector(selector) {
      if (selector === "#view-student") return view;
      if (selector === ".university-selector-container") return null;
      return null;
    },
    createElement() { return workspace; },
    addEventListener(type, listener) {
      listeners[type] = listeners[type] || [];
      listeners[type].push(listener);
    },
    body: { classList: { add() {} }, dataset:{ candidateModule:"profile-cv" } },
  };

  const sandbox = {
    window: null,
    document,
    console: { warn() {}, log() {}, error() {} },
    sessionStorage: { getItem() { return null; }, setItem() {} },
    CareerOSDataLoader: loader,
    CareerOSWorkflows: options.baseRenderCandidateModule ? { renderCandidateModule:options.baseRenderCandidateModule } : {},
    CAREEROS_CANDIDATE_SKILL_CATEGORIES: [],
    CAREEROS_CANDIDATE_SKILLS_CATALOG: [],
    CAREEROS_SKILL_PROFICIENCIES: [],
    CAREEROS_LANGUAGE_PROFICIENCIES: [],
    CAREEROS_UNIVERSITY_CATALOGS: [],
    fetch() {
      fetchCount += 1;
      const task = deferred();
      pending.push(task);
      return task.promise.then((payload) => ({
        ok: payload.ok !== false,
        json: async () => payload.body,
      }));
    },
    structuredClone: (value) => JSON.parse(JSON.stringify(value)),
    CustomEvent: function CustomEvent(type, options) { this.type = type; this.detail = options?.detail; },
    FormData: class FormData { entries() { return []; } },
    URL,
    Blob,
    setTimeout,
    clearTimeout,
    Date,
    JSON,
    Promise,
    Error,
    TypeError,
  };
  sandbox.window = sandbox;
  sandbox.addEventListener = () => {};
  vm.runInNewContext(profileSource, sandbox, { filename:"candidate-profile-workspace.js" });

  const profilePayload = {
    profile: {
      candidateId:"demo-ucsi-aisha-rahman", version:1, savedByUser:true,
      fullName:"Aisha Rahman", university:"UCSI University", universityId:"ucsi",
      programme:"Bachelor of Computer Science (Honours)", studyLevel:"Undergraduate",
      academicStage:"Year 2", graduationYear:"2028", age:21, careerFields:[],
      preferredIndustries:[], preferredLocations:[], workMode:"", internshipAvailability:"",
      skillInventory:[], skills:[], tools:[], languages:[], careerSummary:"",
      salaryGoal:"", publicSalaryGoal:false, publicEmployerProfile:false,
      experiences:[], credentials:[], cvSections:{},
    },
  };

  return {
    listeners,
    pending,
    profilePayload,
    get workspace() { return workspace; },
    get fetchCount() { return fetchCount; },
    render: (module) => sandbox.CareerOSWorkflows.renderCandidateModule(module),
    route: (module) => sandbox.CareerOSCandidateProfile.activateRoute(module),
    setActiveModule(module) { document.body.dataset.candidateModule = module; },
    remount() {
      workspace = new MockElement("candidateProfileWorkspace");
      view.workspace = workspace;
      return workspace;
    },
    retry() {
      const event = {
        target: {
          closest(selector) {
            return selector.includes("data-loader-retry='candidate-profile'") ? { dataset:{ loaderRetry:"candidate-profile" } } : null;
          },
        },
      };
      for (const listener of listeners.click || []) listener(event);
    },
  };
}

async function tick() {
  await Promise.resolve();
  await new Promise((resolve) => setTimeout(resolve, 0));
}

(async () => {
  assert.doesNotMatch(indexSource, /View sample opportunities/);
  assert.match(navigationSource, /\["marketplace", "CM", "Career Marketplace"\]/);
  assert.match(navigationSource, /renderCandidate\?\.\(module\)/);
  assert.match(navigationSource, /CareerOSCandidateProfile\?\.activateRoute\?\.\(module\)/);
  assert.match(profileSource, /async function ensureCandidateProfileRendered\(\)/);
  assert.match(profileSource, /finishProfileLoadState\(root\(\) \|\| node, "ready"\)/);

  const direct = createHarness();
  const firstRender = direct.route("profile-cv");
  await tick();
  assert.match(direct.workspace.innerHTML, /Loading Candidate profile/);
  assert.equal(direct.fetchCount, 1);
  direct.pending[0].resolve({ body:direct.profilePayload });
  await firstRender;
  assert.match(direct.workspace.innerHTML, /Candidate Profile/);

  for (let index = 0; index < 10; index += 1) {
    await direct.route("course-planner");
    const currentWorkspace = direct.remount();
    await direct.route("profile-cv");
    assert.match(direct.workspace.innerHTML, /Candidate Profile/);
    assert.equal(direct.workspace, currentWorkspace);
    assert.equal(direct.workspace.dataset.loadingState, "ready");
  }
  assert.equal(direct.fetchCount, 1, "cached profile navigation must not refetch");

  await direct.route("marketplace");
  direct.remount();
  await direct.route("profile-cv");
  assert.match(direct.workspace.innerHTML, /Candidate Profile/);
  for (let index = 0; index < 10; index += 1) {
    direct.setActiveModule("marketplace");
    await direct.render("marketplace");
    assert.match(direct.workspace.className, /module-hidden/);
    direct.setActiveModule("profile-cv");
    await direct.render("profile-cv");
    assert.doesNotMatch(direct.workspace.className, /module-hidden/);
    assert.match(direct.workspace.innerHTML, /Candidate Profile/);
  }
  assert.equal(direct.fetchCount, 1, "Profile and Marketplace navigation must reuse the cached profile");

  const staleMarketplaceRender = deferred();
  const stale = createHarness({
    baseRenderCandidateModule: (module) => module === "marketplace" ? staleMarketplaceRender.promise : Promise.resolve(),
  });
  const staleInitial = stale.route("profile-cv");
  await tick();
  stale.pending[0].resolve({ body:stale.profilePayload });
  await staleInitial;
  stale.setActiveModule("marketplace");
  const staleMarketplace = stale.render("marketplace");
  await tick();
  stale.setActiveModule("profile-cv");
  await stale.route("profile-cv");
  assert.match(stale.workspace.innerHTML, /Candidate Profile/);
  staleMarketplaceRender.resolve();
  await staleMarketplace;
  assert.doesNotMatch(stale.workspace.className, /module-hidden/, "a delayed Marketplace render must not hide the active Profile workspace");

  const interrupted = createHarness();
  const interruptedLoad = interrupted.route("profile-cv");
  await tick();
  await interrupted.route("marketplace");
  const currentInterruptedWorkspace = interrupted.remount();
  interrupted.pending[0].resolve({ body:interrupted.profilePayload });
  await interruptedLoad;
  assert.equal(currentInterruptedWorkspace.innerHTML, "", "a stale response must not render into a newly mounted inactive workspace");
  await interrupted.route("profile-cv");
  assert.match(interrupted.workspace.innerHTML, /Candidate Profile/);
  assert.equal(interrupted.workspace.dataset.loadingState, "ready", "returning from a stale in-flight render must clear the old loading lifecycle");
  assert.equal(interrupted.fetchCount, 1, "returning after an in-flight request resolves must reuse the loaded profile");

  const delayed = createHarness();
  const delayedFirst = delayed.route("profile-cv");
  const delayedSecond = delayed.route("profile-cv");
  await tick();
  assert.equal(delayed.fetchCount, 1, "overlapping route activation must share one request");
  assert.match(delayed.workspace.innerHTML, /Loading Candidate profile/);
  delayed.pending[0].resolve({ body:delayed.profilePayload });
  await Promise.all([delayedFirst, delayedSecond]);
  assert.match(delayed.workspace.innerHTML, /Candidate Profile/);

  const failed = createHarness();
  const failedRender = failed.render("profile-cv");
  await tick();
  failed.pending[0].reject(new TypeError("private network detail"));
  await failedRender;
  assert.match(failed.workspace.innerHTML, /We couldn't load your profile\./);
  assert.match(failed.workspace.innerHTML, /Retry/);
  assert.doesNotMatch(failed.workspace.innerHTML, /private network detail/);
  assert.equal(failed.workspace.attributes["aria-busy"], "false");

  failed.retry();
  await tick();
  assert.equal(failed.fetchCount, 2);
  failed.pending[1].resolve({ body:failed.profilePayload });
  await tick();
  await tick();
  assert.match(failed.workspace.innerHTML, /Candidate Profile/);
  assert.equal(failed.workspace.dataset.loadingState, "ready");

  console.log("Candidate profile navigation/loading tests passed");
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
