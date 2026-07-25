const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const navFile = path.join(root, "modular-navigation.js");
const supportFile = path.join(root, "support-ticket-workspace.js");
const workflowFile = path.join(root, "candidate-university-workflow.js");

const navContent = fs.readFileSync(navFile, "utf8");
const supportContent = fs.readFileSync(supportFile, "utf8");
const workflowContent = fs.readFileSync(workflowFile, "utf8");

// 1. Check sidebar & navigation renaming
assert.match(navContent, /"Student Support Inbox"/, "Sidebar navigation must display 'Student Support Inbox'");

// 2. Check heading renaming
assert.match(supportContent, /<h2>Student Support Inbox<\/h2>/, "Page heading must display 'Student Support Inbox'");
assert.match(workflowContent, /<h2>Student Support Inbox<\/h2>/, "Workflow page heading must display 'Student Support Inbox'");

// 3. Check new subtitle
const newSubtitle = "Manage student guidance requests, appointments, course advice and internship support in one place.";
assert.ok(supportContent.includes(newSubtitle), "Subtitle must be updated in support-ticket-workspace.js");
assert.ok(workflowContent.includes(newSubtitle), "Subtitle must be updated in candidate-university-workflow.js");

// 4. Check 'Demo university contexts' removed from subtitle
assert.doesNotMatch(supportContent, /across Demo university contexts/i, "Must not contain 'Demo university contexts'");
assert.doesNotMatch(workflowContent, /across Demo university contexts/i, "Must not contain 'Demo university contexts'");

// 5. Check removal of separate detail containers
assert.doesNotMatch(supportContent, /<div class="connected-detail">${universityDetail\(selected\)}<\/div>/, "Old separate university detail panel must be removed");
assert.doesNotMatch(supportContent, /<div class="connected-detail">${candidateDetail\(selected, kind\)}<\/div>/, "Old separate candidate detail panel must be removed");

// 6. Check inline detail container & aria attributes
assert.match(supportContent, /id="support-detail-\$\{safe\(thread\.id\)\}" class="support-inline-detail"/, "Inline detail container must be rendered inside card");
assert.match(supportContent, /aria-expanded="\$\{isExpanded \? "true" : "false"\}"/, "Card header button must set aria-expanded dynamically");
assert.match(supportContent, /aria-controls="support-detail-\$\{safe\(thread\.id\)\}"/, "Card header button must set aria-controls");

// 7. Check chevron indicator
assert.match(supportContent, /class="accordion-chevron"/, "Accordion card must contain a chevron indicator");

console.log("✓ All Student Support Inbox naming and inline accordion tests passed successfully.");
