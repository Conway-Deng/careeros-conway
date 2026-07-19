const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

// Define Mocking structures
let docListeners = {};
let winListeners = {};
const sessionStorageData = {};
let pendingFetches = [];

class MockElement {
  constructor(tag, id = "") {
    this.tagName = tag.toUpperCase();
    this.id = id;
    this.className = "";
    this.children = [];
    this.dataset = {};
    this.attributes = {};
    this._innerHTML = "";
    this._textContent = "";
  }
  
  get textContent() {
    return this._textContent || this._innerHTML.replace(/<[^>]*>/g, "");
  }
  set textContent(val) {
    this._textContent = val;
    this._innerHTML = val;
  }
  
  get innerHTML() {
    return this._innerHTML;
  }
  set innerHTML(val) {
    this._innerHTML = val;
  }
  
  setAttribute(name, val) {
    this.attributes[name] = val;
  }
  
  classList = {
    add: (cls) => {
      const s = new Set(this.className.split(" ").filter(Boolean));
      s.add(cls);
      this.className = Array.from(s).join(" ");
    },
    remove: (cls) => {
      const s = new Set(this.className.split(" ").filter(Boolean));
      s.delete(cls);
      this.className = Array.from(s).join(" ");
    },
    toggle: (cls, force) => {
      const s = new Set(this.className.split(" ").filter(Boolean));
      if (force === undefined) force = !s.has(cls);
      if (force) s.add(cls);
      else s.delete(cls);
      this.className = Array.from(s).join(" ");
    }
  };
  
  after(node) {}
  
  querySelector(selector) {
    if (selector === "[data-profile-status]") {
      if (!this._statusNode) this._statusNode = new MockElement("p");
      return this._statusNode;
    }
    if (selector === "[data-profile-tab-content]") {
      if (!this._tabContentNode) this._tabContentNode = new MockElement("div");
      return this._tabContentNode;
    }
    if (selector === "[data-export-docx]") {
      if (!this._exportDocxNode) this._exportDocxNode = new MockElement("button");
      return this._exportDocxNode;
    }
    if (selector === "#candidateProfileWorkspace") {
      return global.candidateProfileWorkspace;
    }
    return null;
  }
}

global.document = {
  querySelector: (selector) => {
    if (selector === "#view-student") return global.viewStudent;
    if (selector === "#candidateProfileWorkspace") return global.candidateProfileWorkspace;
    if (selector === ".page-header") return new MockElement("div");
    return null;
  },
  createElement: (tag) => {
    if (tag === "section") return global.candidateProfileWorkspace;
    return new MockElement(tag);
  },
  addEventListener: (event, cb) => {
    docListeners[event] = docListeners[event] || [];
    docListeners[event].push(cb);
  }
};

global.window = global;
global.confirm = () => true;
global.sessionStorage = {
  getItem: (key) => sessionStorageData[key] || null,
  setItem: (key, val) => { sessionStorageData[key] = val; }
};

global.addEventListener = (event, cb) => {
  winListeners[event] = winListeners[event] || [];
  winListeners[event].push(cb);
};

// Mock fetch to track pending requests and support abort signalling
global.fetch = (path, options = {}) => {
  const signal = options.signal;
  return new Promise((resolve, reject) => {
    const task = {
      path,
      options,
      signal,
      resolve: (data) => {
        if (signal?.aborted) {
          const err = new DOMException("The user aborted a request.", "AbortError");
          reject(err);
        } else {
          resolve({
            ok: true,
            json: async () => data,
          });
        }
      },
      reject: (err) => {
        reject(err);
      }
    };
    if (signal) {
      signal.addEventListener("abort", () => {
        const err = new DOMException("The user aborted a request.", "AbortError");
        reject(err);
      });
    }
    pendingFetches.push(task);
  });
};

global.DOMException = global.DOMException || class extends Error {
  constructor(message, name) {
    super(message);
    this.name = name;
  }
};

// Mock FormData for Node environment
global.FormData = class FormData {
  constructor(form) {
    this.form = form;
  }
  entries() {
    const data = {
      fullName: "Faris Hakim",
      university: "UCSI University",
      programme: "Computer Science",
      academicStage: "Year 3",
      graduationYear: "2027",
      careerFields: "Software Engineering",
      preferredIndustries: "Tech",
      preferredLocations: "Kuala Lumpur",
      skills: "JavaScript, SQL",
      tools: "Git",
      languages: "English",
      careerSummary: "Aspiring software engineer."
    };
    return Object.entries(data);
  }
};

// Load Candidate Profile client module
const clientPath = path.join(__dirname, "../candidate-profile-workspace.js");
const code = fs.readFileSync(clientPath, "utf8");

function setupEnvironment() {
  docListeners = {};
  winListeners = {};
  global.CareerOSWorkflows = {};
  pendingFetches = [];
  global.viewStudent = new MockElement("div", "view-student");
  global.candidateProfileWorkspace = new MockElement("section", "candidateProfileWorkspace");
  eval(code);
}

const flushMicrotasks = () => new Promise(resolve => setTimeout(resolve, 10));

// Mock Profile Data
const mockProfile = {
  profile: {
    candidateId: "faris-hakim",
    version: 1,
    savedByUser: true,
    fullName: "Faris Hakim",
    university: "UCSI University",
    programme: "Computer Science",
    academicStage: "Year 3",
    graduationYear: "2027",
    age: 21,
    careerFields: ["Software Engineering"],
    preferredIndustries: ["Tech"],
    preferredLocations: ["Kuala Lumpur"],
    workMode: "Hybrid",
    internshipAvailability: "Immediate",
    skills: ["JavaScript", "SQL"],
    tools: ["Git"],
    languages: ["English"],
    salaryGoal: "RM 4,000",
    careerSummary: "Aspiring software engineer.",
    publicEmployerProfile: true,
    publicSalaryGoal: false,
    experiences: [],
    credentials: [],
    cvSections: { experience: true }
  }
};

async function runTests() {
  console.log("Running Candidate Profile Request Cancellation Tests...");

  // Test 1: Check loading state displays initially when profile is empty
  {
    setupEnvironment();
    const renderPromise = global.CareerOSWorkflows.renderCandidateModule("profile-cv");
    
    // Wait for the first await tick to set innerHTML to loading
    await flushMicrotasks();
    assert.match(global.candidateProfileWorkspace.innerHTML, /Loading server-backed Candidate profile\.\.\./);
    
    // Resolve fetch
    assert.equal(pendingFetches.length, 1);
    pendingFetches[0].resolve(mockProfile);
    await renderPromise;
    await flushMicrotasks();
    
    assert.match(global.candidateProfileWorkspace.innerHTML, /Candidate Profile/);
    console.log("✓ Initial loading state and rendering verified.");
  }

  // Test 2: Intentionally aborted request does not render error card and hides cancellation errors
  {
    setupEnvironment();
    // Navigate away from candidate profile module (which aborts loadController)
    const renderPromise = global.CareerOSWorkflows.renderCandidateModule("other-module");
    await flushMicrotasks();
    assert.equal(pendingFetches.length, 0); // No request started because module !== 'profile-cv'
    
    // Trigger render candidate profile again, then immediately abort
    const renderPromise2 = global.CareerOSWorkflows.renderCandidateModule("profile-cv");
    await flushMicrotasks();
    assert.equal(pendingFetches.length, 1);
    
    // Navigate away again to trigger cancellation
    global.CareerOSWorkflows.renderCandidateModule("other-module");
    await flushMicrotasks();
    
    // Resolve the first fetch which is now aborted
    pendingFetches[0].resolve(mockProfile);
    try {
      await renderPromise2;
    } catch (e) {
      // should handle gracefully
    }
    await flushMicrotasks();
    
    // Verify no abort error message is in the DOM
    const html = global.candidateProfileWorkspace.innerHTML;
    assert.ok(!html.includes("signal is aborted without reason"), "Raw abort message found!");
    assert.ok(!html.includes("AbortError"), "AbortError text found!");
    assert.ok(!html.includes("Retry"), "Intentionally aborted request showed error card!");
    console.log("✓ Aborted request does not render error card or raw cancellation error.");
  }

  // Test 3: Superseded request does not overwrite the latest data
  {
    setupEnvironment();
    
    // Request 1
    const p1 = global.CareerOSWorkflows.renderCandidateModule("profile-cv");
    await flushMicrotasks();
    assert.equal(pendingFetches.length, 1);
    const req1 = pendingFetches[0];
    
    // Request 2 (Superseding request)
    const p2 = global.CareerOSWorkflows.renderCandidateModule("profile-cv");
    await flushMicrotasks();
    assert.equal(pendingFetches.length, 2);
    const req2 = pendingFetches[1];
    
    // Resolve Request 1 with older data (e.g. name "Old Faris")
    const oldProfile = JSON.parse(JSON.stringify(mockProfile));
    oldProfile.profile.fullName = "Old Faris";
    req1.resolve(oldProfile);
    await p1.catch(() => {});
    await flushMicrotasks();
    
    // Confirm the DOM still doesn't show "Old Faris"
    const tabContentNode = global.candidateProfileWorkspace.querySelector("[data-profile-tab-content]");
    assert.ok(!tabContentNode?.innerHTML.includes("Old Faris"));
    
    // Resolve Request 2 with latest data (e.g. "Latest Faris")
    const newProfile = JSON.parse(JSON.stringify(mockProfile));
    newProfile.profile.fullName = "Latest Faris";
    req2.resolve(newProfile);
    await p2;
    await flushMicrotasks();
    
    assert.ok(tabContentNode?.innerHTML.includes("Latest Faris"));
    console.log("✓ Superseded request does not overwrite the latest result.");
  }

  // Test 4: Genuine server/API error renders a friendly error card
  {
    setupEnvironment();
    
    const renderPromise = global.CareerOSWorkflows.renderCandidateModule("profile-cv");
    await flushMicrotasks();
    assert.equal(pendingFetches.length, 1);
    pendingFetches[0].reject(new Error("Database connection failed"));
    
    await renderPromise.catch(() => {});
    await flushMicrotasks();
    
    const html = global.candidateProfileWorkspace.innerHTML;
    assert.match(html, /The Candidate profile could not be loaded/);
    assert.match(html, /Retry/);
    assert.ok(!html.includes("Database connection failed"));
    console.log("✓ Genuine error renders a friendly error card.");
  }

  // Test 5: Retry clears the error, creates a fresh controller, and succeeds
  {
    setupEnvironment();
    // First trigger a load that fails
    const renderPromise1 = global.CareerOSWorkflows.renderCandidateModule("profile-cv");
    await flushMicrotasks();
    assert.equal(pendingFetches.length, 1);
    const initialSignal = pendingFetches[0].signal;
    pendingFetches[0].reject(new Error("Network failed"));
    await renderPromise1.catch(() => {});
    await flushMicrotasks();
    
    // Now trigger Retry
    const renderPromise2 = global.CareerOSWorkflows.renderCandidateModule("profile-cv");
    await flushMicrotasks();
    assert.equal(pendingFetches.length, 2);
    const retrySignal = pendingFetches[1].signal;
    assert.notEqual(retrySignal, initialSignal);
    
    // Resolve the retry request
    pendingFetches[1].resolve(mockProfile);
    await renderPromise2;
    await flushMicrotasks();
    
    assert.match(global.candidateProfileWorkspace.innerHTML, /Candidate Profile/);
    console.log("✓ Retry initiates a fresh request with a new controller and succeeds.");
  }

  // Test 6: A read-only rerender does not cancel an active save request
  {
    setupEnvironment();
    // Pre-populate profile so saveBasic is available and we can trigger it
    const renderPromisePre = global.CareerOSWorkflows.renderCandidateModule("profile-cv");
    await flushMicrotasks();
    pendingFetches[0].resolve(mockProfile);
    await renderPromisePre;
    await flushMicrotasks();
    
    pendingFetches = [];
    
    // Simulate submission of basic form to trigger save
    const mockForm = {
      elements: {
        publicEmployerProfile: { checked: true },
        publicSalaryGoal: { checked: false }
      }
    };
    
    const submitHandler = docListeners["submit"].find(cb => cb.toString().includes("saveBasic"));
    assert.ok(submitHandler);
    
    const preventDefaultCalled = [];
    const event = {
      target: {
        matches: (sel) => sel === "[data-basic-profile-form]",
        elements: mockForm.elements
      },
      preventDefault: () => preventDefaultCalled.push(true)
    };
    
    // Trigger Save
    submitHandler(event);
    assert.equal(pendingFetches.length, 1);
    const saveRequest = pendingFetches[0];
    assert.equal(saveRequest.path, "/api/candidate/profile");
    assert.equal(saveRequest.options.method, "PATCH");
    
    // Trigger read-only rerender (renderCandidateModule)
    global.CareerOSWorkflows.renderCandidateModule("profile-cv");
    await flushMicrotasks();
    assert.equal(pendingFetches.length, 2);
    const readRequest = pendingFetches[1];
    
    // Verify that the save request was NOT aborted
    assert.ok(!saveRequest.signal?.aborted);
    // Verify that the read request has a signal
    assert.ok(readRequest.signal);
    
    // Resolve both
    saveRequest.resolve(mockProfile);
    readRequest.resolve(mockProfile);
    await flushMicrotasks();
    
    console.log("✓ Profile save request is not cancelled by unrelated read refetches.");
  }

  // Test 7: Untouched profile (savedByUser === false) renders empty fields with placeholders
  {
    setupEnvironment();
    
    const seedProfile = JSON.parse(JSON.stringify(mockProfile));
    seedProfile.profile.savedByUser = false;
    seedProfile.profile.fullName = "Faris Hakim";
    seedProfile.profile.university = "Asia Pacific University";
    seedProfile.profile.universityId = "apu";
    
    const renderPromise = global.CareerOSWorkflows.renderCandidateModule("profile-cv");
    await flushMicrotasks();
    pendingFetches[0].resolve(seedProfile);
    await renderPromise;
    await flushMicrotasks();
    
    const eff = global.CareerOSCandidateProfile.getProfile();
    assert.equal(eff.fullName, "");
    assert.equal(eff.university, "");
    
    const snapshot = await global.CareerOSCandidateProfile.getCvSnapshot();
    assert.equal(snapshot.name, "");
    assert.equal(snapshot.university, "");
    
    // Candidate identity and version never override the durable savedByUser marker.
    const versionProfile = JSON.parse(JSON.stringify(mockProfile));
    versionProfile.profile.candidateId = "other-candidate";
    versionProfile.profile.version = 9;
    versionProfile.profile.fullName = "Seeded Candidate";
    versionProfile.profile.savedByUser = false;
    
    setupEnvironment();
    const renderPromise2 = global.CareerOSWorkflows.renderCandidateModule("profile-cv");
    await flushMicrotasks();
    pendingFetches[0].resolve(versionProfile);
    await renderPromise2;
    await flushMicrotasks();
    
    const eff2 = global.CareerOSCandidateProfile.getProfile();
    assert.equal(eff2.fullName, "");
    assert.equal(eff2.version, 9);

    const savedProfile = JSON.parse(JSON.stringify(versionProfile));
    savedProfile.profile.savedByUser = true;
    savedProfile.profile.fullName = "Saved Candidate";
    
    setupEnvironment();
    const renderPromise3 = global.CareerOSWorkflows.renderCandidateModule("profile-cv");
    await flushMicrotasks();
    pendingFetches[0].resolve(savedProfile);
    await renderPromise3;
    await flushMicrotasks();
    
    const eff3 = global.CareerOSCandidateProfile.getProfile();
    assert.equal(eff3.fullName, "Saved Candidate");
    
    console.log("✓ Untouched profile renders empty values and filters fields.");
  }

  // Test 8: Custom date controls validate correctly
  {
    setupEnvironment();
    const renderPromise = global.CareerOSWorkflows.renderCandidateModule("profile-cv");
    await flushMicrotasks();
    pendingFetches[0].resolve(mockProfile);
    await renderPromise;
    await flushMicrotasks();
    
    const tabHandler = docListeners["click"].find(cb => cb.toString().includes("dataset.profileTab"));
    assert.ok(tabHandler);
    tabHandler({ target: { closest: (sel) => sel === "[data-profile-tab]" ? { dataset: { profileTab: "experience" } } : null } });
    await flushMicrotasks();
    
    const tabContentNode = global.candidateProfileWorkspace.querySelector("[data-profile-tab-content]");
    assert.ok(tabContentNode.innerHTML.includes('data-date-select="startDate"'));
    assert.ok(tabContentNode.innerHTML.includes('id="hidden-date-startDate"'));
    
    console.log("✓ Custom date picker markup verified.");
  }

  // Test 9: Demo Profile stays client-side until explicit save and can be cleared.
  {
    setupEnvironment();
    const seed = JSON.parse(JSON.stringify(mockProfile));
    seed.profile.savedByUser = false;
    seed.profile.version = 7;
    const renderPromise = global.CareerOSWorkflows.renderCandidateModule("profile-cv");
    await flushMicrotasks();
    pendingFetches[0].resolve(seed);
    await renderPromise;
    await flushMicrotasks();
    pendingFetches = [];

    global.CareerOSCandidateProfile.loadDemoProfile();
    let effective = global.CareerOSCandidateProfile.getProfile();
    assert.equal(effective.fullName, "Faris Hakim");
    assert.equal(effective.experiences.length, 2);
    assert.equal(effective.credentials.length, 1);
    assert.equal(pendingFetches.length, 0);
    assert.match(global.candidateProfileWorkspace.innerHTML, /Fictional demo data loaded/);

    global.CareerOSCandidateProfile.clearDemoProfile();
    effective = global.CareerOSCandidateProfile.getProfile();
    assert.equal(effective.fullName, "");

    global.CareerOSCandidateProfile.loadDemoProfile();
    const savePromise = global.CareerOSCandidateProfile.saveProfile();
    await flushMicrotasks();
    assert.equal(pendingFetches.length, 1);
    const request = pendingFetches[0];
    const body = JSON.parse(request.options.body);
    assert.equal(body.profileSource, "demo");
    assert.equal(body.experiences.length, 2);
    assert.equal(Object.hasOwn(body, "savedByUser"), false);
    request.resolve({ profile:{ ...body, candidateId:"faris-hakim", savedByUser:true, version:8 } });
    await savePromise;
    assert.equal(global.CareerOSCandidateProfile.getProfile().savedByUser, true);

    setupEnvironment();
    const saved = JSON.parse(JSON.stringify(mockProfile));
    saved.profile.savedByUser = true;
    saved.profile.fullName = "Real Saved Candidate";
    const renderSaved = global.CareerOSWorkflows.renderCandidateModule("profile-cv");
    await flushMicrotasks();
    pendingFetches[0].resolve(saved);
    await renderSaved;
    global.confirm = () => false;
    global.CareerOSCandidateProfile.loadDemoProfile();
    assert.equal(global.CareerOSCandidateProfile.getProfile().fullName, "Real Saved Candidate");
    global.confirm = () => true;
    console.log("Demo Profile load, clear, explicit save, and overwrite confirmation verified.");
  }
  console.log("All focused Candidate Profile request-cancellation tests PASSED successfully!");
}

runTests().catch(err => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
