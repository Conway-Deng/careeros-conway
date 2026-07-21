const fs = require("fs");
const path = require("path");
const assert = require("assert");

console.log("=== Testing Candidate Consultation & Paginated Job Market Changes ===");

const prototypeDir = path.join(__dirname, "..");
const navFile = fs.readFileSync(path.join(prototypeDir, "modular-navigation.js"), "utf8");
const appFile = fs.readFileSync(path.join(prototypeDir, "app.js"), "utf8");
const htmlFile = fs.readFileSync(path.join(prototypeDir, "index.html"), "utf8");
const consultationFile = fs.readFileSync(path.join(prototypeDir, "candidate-university-workflow.js"), "utf8");
const universityFile = fs.readFileSync(path.join(prototypeDir, "university-guidance.js"), "utf8");

// 1. Modular Navigation Checks
console.log("1. Checking modular-navigation.js...");
assert(navFile.includes('["career-services", "CS", "Consultation"]'), "Candidate sidebar label must be Consultation.");
assert(navFile.includes('consultation: "career-services"'), "Route alias consultation must map to career-services.");
assert(!htmlFile.includes('id="candidateUniversityRecommendations"'), "Duplicate recommendations panel should be removed from the page.");
console.log("  ✓ Modular Navigation passed.");

// 2. HTML Structure Checks
console.log("2. Checking index.html...");
assert(htmlFile.includes('value="title-asc" selected>Job title A–Z'), "Default sort in index.html must be Job title A–Z.");
assert(htmlFile.includes('value="title-desc">Job title Z–A'), "Sort option Job title Z–A must exist.");
assert(htmlFile.includes('value="company-asc">Company A–Z'), "Sort option Company A–Z must exist.");
assert(htmlFile.includes('value="oldest">Oldest'), "Sort option Oldest must exist.");
assert(!htmlFile.includes('id="candidateUniversityRecommendations"'), "Duplicate recommendations section must be removed from index.html.");
console.log("  ✓ HTML Structure passed.");

// 3. App Marketplace Checks
console.log("3. Checking app.js marketplace logic...");
assert(appFile.includes("const marketJobsPerPage = 20;"), "marketJobsPerPage must be 20.");
assert(appFile.includes('sort: "title-asc"'), "getDefaultMarketFilters must use title-asc as default sort.");
assert(appFile.includes('filters.sort === "title-asc"'), "getFilteredMarketplaceEntries must support title-asc.");
assert(appFile.includes('filters.sort === "title-desc"'), "getFilteredMarketplaceEntries must support title-desc.");
assert(appFile.includes('filters.sort === "company-asc"'), "getFilteredMarketplaceEntries must support company-asc.");
assert(appFile.includes('filters.sort === "oldest"'), "getFilteredMarketplaceEntries must support oldest.");
assert(appFile.includes("marketDebounceTimer"), "Input filters must be debounced.");
assert(appFile.includes("Page ${pageInfo.currentPage} of ${pageInfo.totalPages}"), "Pagination indicator Page X of Y must be rendered.");
assert(appFile.includes('id="clearMarketFilters"'), "Clear filters button must render when 0 jobs match.");
console.log("  ✓ App Marketplace passed.");

// 4. Consultation Workspace Checks
console.log("4. Checking candidate-university-workflow.js...");
assert(consultationFile.includes('"Course selection"'), "Consultation types must include Course selection.");
assert(consultationFile.includes('"University partner opportunities"'), "Consultation types must include University partner opportunities.");
assert(consultationFile.includes('tab("new", "New consultation")'), "Tab 1 New consultation must exist.");
assert(consultationFile.includes('tab("requests", "Conversations")'), "Tab 2 Conversations must exist.");
assert(consultationFile.includes('tab("recommendations", "University recommendations")'), "Tab 3 University recommendations must exist.");
assert(consultationFile.includes("prefillConsultation"), "prefillConsultation helper function must exist.");
assert(consultationFile.includes("Choose what you would like to share with your advisor."), "Evidence consent legend text must match.");
assert(consultationFile.includes("Private contact details are never included."), "Privacy note must match.");
console.log("  ✓ Consultation Workspace passed.");

// 5. University Guidance & Recommendation Cards Checks
console.log("5. Checking university-guidance.js...");
assert(universityFile.includes("Course recommendations"), "Group label Course recommendations must exist.");
assert(universityFile.includes("Partner opportunities"), "Group label Partner opportunities must exist.");
assert(universityFile.includes("data-ask-advisor-recommendation"), "Ask advisor action must exist on recommendation cards.");
assert(universityFile.includes("data-contact-partner-employer"), "Contact employer action must exist on partner opportunity cards.");
assert(!universityFile.includes("shared recommendation state"), "Technical jargon 'shared recommendation state' must be removed.");
console.log("  ✓ University Guidance passed.");

console.log("\n=== ALL 5 ASSERTION SUITES PASSED SUCCESSFULLY ===");
