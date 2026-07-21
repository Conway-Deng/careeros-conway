const fs = require("fs");
const path = require("path");
const assert = require("assert");

console.log("==================================================");
console.log("Running CareerOS Marketplace and Portal Copy Cleanup Tests");
console.log("==================================================");

const rootDir = path.resolve(__dirname, "..");

// 1. Inspect files exist
const filesToCheck = [
  "career-workflows.js",
  "app.js",
  "modular-navigation.js",
  "styles.css",
  "connected-portals.js",
  "partner-opportunity-workspace.js",
  "university-guidance.js",
  "index.html",
];

filesToCheck.forEach((file) => {
  const filePath = path.join(rootDir, file);
  assert(fs.existsSync(filePath), `File missing: ${file}`);
});

const careerWorkflowsContent = fs.readFileSync(path.join(rootDir, "career-workflows.js"), "utf8");
const appContent = fs.readFileSync(path.join(rootDir, "app.js"), "utf8");
const navContent = fs.readFileSync(path.join(rootDir, "modular-navigation.js"), "utf8");
const cssContent = fs.readFileSync(path.join(rootDir, "styles.css"), "utf8");
const connectedPortalsContent = fs.readFileSync(path.join(rootDir, "connected-portals.js"), "utf8");
const partnerOpportunityContent = fs.readFileSync(path.join(rootDir, "partner-opportunity-workspace.js"), "utf8");
const guidanceContent = fs.readFileSync(path.join(rootDir, "university-guidance.js"), "utf8");
const consultationContent = fs.readFileSync(path.join(rootDir, "candidate-university-workflow.js"), "utf8");
const indexContent = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");

let passed = 0;
let total = 0;

function test(name, fn) {
  total++;
  try {
    fn();
    console.log(`[PASS] ${total}. ${name}`);
    passed++;
  } catch (err) {
    console.error(`[FAIL] ${total}. ${name}: ${err.message}`);
  }
}

// 1. Obsolete 12-job list removal tests
test("renderPublic function is completely removed from career-workflows.js", () => {
  assert(!careerWorkflowsContent.includes("function renderPublic"), "renderPublic should be removed");
});

test("No references to obsolete 12-job snapshot text remain in career-workflows.js", () => {
  assert(!careerWorkflowsContent.includes("shown from the committed Malaysia snapshot"), "Old 12-job summary text should be removed");
});

test("Marketplace mode summary displays a bounded job range in app.js", () => {
  assert(appContent.includes("Showing ${pageInfo.start + 1}–${pageInfo.end} of ${entries.length} jobs"), "Summary text must include start, end, and total");
});

test("Opportunity card rendering in app.js includes all 4 standard job actions", () => {
  assert(appContent.includes('data-apply-job="${escapeHtml(opportunity.id)}"'), "Must have Apply button");
  assert(appContent.includes('data-contact-job="${escapeHtml(opportunity.id)}"'), "Must have Contact employer button");
  assert(appContent.includes('data-opportunity-preview="${escapeHtml(opportunity.id)}"'), "Must have View job details button");
  assert(appContent.includes("View original job posting"), "Must have View original posting link");
});

test("career-workflows.js wires click handlers for data-apply-job and data-contact-job", () => {
  assert(careerWorkflowsContent.includes('[data-apply-job]'), "Must handle data-apply-job click");
  assert(careerWorkflowsContent.includes('[data-contact-job]'), "Must handle data-contact-job click");
  assert(careerWorkflowsContent.includes("/api/workflows/applications"), "Must post applications to API endpoint");
});

// 2. University sidebar blue-dot UI defect tests
test("modular-navigation.js initializes guidanceInboxBadge with is-hidden by default", () => {
  assert(navContent.includes('id="guidanceInboxBadge"'), "Badge element must exist");
  assert(navContent.includes('class="module-badge is-hidden"'), "Badge must start with is-hidden");
});

test("modular-navigation.js updates textContent, aria-label, and is-hidden based on unreadCount > 0", () => {
  assert(navContent.includes('badge.setAttribute("aria-label"'), "Must set accessible aria-label");
  assert(navContent.includes('badge.classList.remove("is-hidden")'), "Must remove is-hidden when count > 0");
  assert(navContent.includes('badge.classList.add("is-hidden")'), "Must add is-hidden when count is 0");
});

test("styles.css enforces display: none !important for empty badges and .is-hidden", () => {
  assert(cssContent.includes(".module-badge:empty"), "Must style .module-badge:empty");
  assert(cssContent.includes(".module-badge.is-hidden"), "Must style .module-badge.is-hidden");
  assert(cssContent.includes("display: none !important;"), "Must use display: none !important for hidden badges");
});

// 3. Robotic copy cleanup tests
test("connected-portals.js contains concise Demo employer workspace disclosure", () => {
  assert(connectedPortalsContent.includes("Demo employer workspace - applications and enquiries from multiple companies are combined here."), "Must use concise disclosure copy");
  assert(!connectedPortalsContent.includes("For product demonstration, applications and messages for multiple companies are shown in one Employer workspace."), "Old mechanical disclaimer should be removed");
});

test("partner-opportunity-workspace.js uses clean link labels and concise notes", () => {
  assert(partnerOpportunityContent.includes("View partner programme"), "Must use View partner programme link text");
  assert(!partnerOpportunityContent.includes("Official source evidence"), "Old link text should be removed");
  assert(!partnerOpportunityContent.includes("Official relationship evidence"), "Old relationship link text should be removed");
  assert(partnerOpportunityContent.includes("Explore available programme details."), "Must use concise note");
  assert(!partnerOpportunityContent.includes("A verified relationship does not mean there is a current vacancy or guaranteed placement."), "Old disclaimer should be removed");
});

test("university-guidance.js uses concise module header notes", () => {
  assert(consultationContent.includes("Respond to fictional students across university contexts. Filters change this view, not access."), "Must use the aggregate Guidance Inbox note");
  assert(guidanceContent.includes("Review student progress, experience, skills, and career plans"), "Must use clean Student Records note");
  assert(guidanceContent.includes("View course details"), "Must use View course details link text");
  assert(guidanceContent.includes("View company information"), "Must use View company information link text");
});

test("index.html uses natural copy and removes defensive disclaimers", () => {
  assert(indexContent.includes("Explore Malaysia job market opportunities collected across leading industries and locations."), "Must use clean market note");
  assert(indexContent.includes('<span class="demo-badge">Demo student</span>'), "Must use Demo student badge");
  assert(!indexContent.includes("Fictional demo students only. This prototype provides guidance and does not make hiring decisions."), "Old defensive text should be removed");
  assert(indexContent.includes("Employers review submitted proof links while CareerOS provides fit, gap, and readiness insights."), "Must use clean employer note");
});

console.log("--------------------------------------------------");
console.log(`Test Results: ${passed} / ${total} tests passed.`);
console.log("==================================================");

if (passed !== total) {
  process.exit(1);
}
