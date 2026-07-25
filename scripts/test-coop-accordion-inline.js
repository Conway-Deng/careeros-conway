const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const workspaceFile = path.join(root, "partner-opportunity-workspace.js");
const content = fs.readFileSync(workspaceFile, "utf8");

// 1. Check removal of separate bottom detail container from coopMailbox
assert.doesNotMatch(content, /<div class="connected-detail">${coopDetail\(selected, role\)}<\/div>/, "Old bottom detail section must be removed from coopMailbox");

// 2. Check inline detail container rendered inside coopThreadCard
assert.match(content, /id="coop-detail-\$\{safe\(item\.id\)\}" class="coop-inline-detail"/, "Inline detail container must be rendered inside coopThreadCard");
assert.match(content, /aria-expanded="\$\{isExpanded \? "true" : "false"\}"/, "coopThreadCard header must set aria-expanded dynamically");
assert.match(content, /aria-controls="coop-detail-\$\{safe\(item\.id\)\}"/, "coopThreadCard header must set aria-controls");

// 3. Check chevron indicator present
assert.match(content, /class="accordion-chevron"/, "Accordion card must contain a chevron indicator");

// 4. Check single open state handling (state.universityCoopThreadId / state.employerCoopThreadId)
assert.match(content, /state\.universityCoopThreadId===id\?"":id/, "Toggle behavior must set selected ID or clear to empty string when clicked again");

// 5. Check 'New general partnership message' form toggle is preserved
assert.match(content, /data-new-general-coop/, "New general partnership message button must be preserved");

console.log("✓ All inline accordion UI and state checks passed successfully.");
