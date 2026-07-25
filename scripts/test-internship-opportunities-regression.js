const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const partnerFile = path.join(root, "partner-opportunity-workspace.js");
const jsContent = fs.readFileSync(partnerFile, "utf8");

// 1. Verify JS file syntax
assert.doesNotThrow(() => {
  new Function(jsContent);
}, "partner-opportunity-workspace.js must be syntactically valid JavaScript");

// 2. Mock environment to test execution
const mockWindow = {
  CareerOSPartnerOpportunities: undefined,
  CareerOSDataLoader: { begin: () => "token", renderState: () => {}, isCurrent: () => true },
  VERIFIED_INTERNSHIP_OPPORTUNITIES: [{ id: "test-opp-1", title: "Test Internship", company: "Test Co" }]
};
const mockDocument = {
  addEventListener: () => {}
};

assert.doesNotThrow(() => {
  const runner = new Function("window", "document", jsContent);
  runner(mockWindow, mockDocument);
}, "Executing partner-opportunity-workspace.js should not throw runtime errors");

// 3. Verify window.CareerOSPartnerOpportunities is correctly exported
assert.ok(mockWindow.CareerOSPartnerOpportunities?.initialized, "CareerOSPartnerOpportunities.initialized must be true");
assert.equal(typeof mockWindow.CareerOSPartnerOpportunities.renderUniversity, "function", "renderUniversity must be exported as a function");

// 4. Verify Contact employer flow features
assert.match(jsContent, /data-contact-opportunity-employer="/, "Must contain Contact employer button trigger");
assert.match(jsContent, /renderOpportunityContactComposer/, "Must contain renderOpportunityContactComposer helper");
assert.match(jsContent, /renderOpportunityContactSuccess/, "Must contain renderOpportunityContactSuccess helper");

console.log("✓ All Internship Opportunities regression and execution tests passed successfully.");
