const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
const navigation = fs.readFileSync(path.join(root, "modular-navigation.js"), "utf8");
const api = fs.readFileSync(path.join(root, "server", "connected-workflows-api.js"), "utf8");
const university = fs.readFileSync(path.join(root, "university-guidance.js"), "utf8");

// 1. Get started button markup
assert.match(html, /class="primary-action public-nav-cta" data-role-modal-open type="button">Get started<\/button>/);
assert.match(html, /data-role-select="candidate"/);
assert.match(html, /data-role-select="employer"/);
assert.match(html, /data-role-select="university"/);

// 2. Event binding & delegation
assert.doesNotMatch(app, /\$all\("\[data-role-modal-open\]"\)/);
assert.match(app, /openBtn = event\.target\.closest\("\[data-role-modal-open\]"\)/);
assert.match(app, /function openRoleModal\(\)/);
assert.match(app, /function selectPortal\(portal\)/);
assert.match(app, /portalDefaultModules = \{ candidate:"profile-cv", employer:"applications", university:"guidance-inbox" \}/);

// 3. DOM readyState checks
assert.match(app, /if \(document\.readyState === "loading"\)/);
assert.match(navigation, /if \(document\.readyState === "loading"\)/);

// 4. Navigation & modal styling
assert.match(app, /window\.addEventListener\("popstate", applyBrowserRoute\)/);
assert.match(app, /window\.addEventListener\("hashchange", applyBrowserRoute\)/);
assert(navigation.includes("/^#(candidate|employer|university)\\/([a-z-]+)$/"));
assert.match(navigation, /university: \[\["guidance-inbox", "SS", "Student Support Inbox"\], \["student-records", "SR", "Student Records"\], \["internship-opportunities", "IO", "Internship Opportunities"\], \["pathway-insights", "PI", "Pathway Insights"\]\]/);
assert.doesNotMatch(university, /university-guidance-inbox-host/);
assert.match(css, /\.role-modal\.is-open/);
assert.match(html, /class="role-modal" id="roleModal" aria-hidden="true"/);
assert.match(api, /pathname==="\/api\/workflows\/enquiries"&&req\.method==="POST"/);
assert.match(api, /pathname==="\/api\/workflows\/applications"&&req\.method==="POST"/);
assert.match(api, /pathname==="\/api\/workflows\/outreach"&&req\.method==="GET"/);
assert.doesNotMatch(api, /Select a company context\./);

console.log("Start handler, portal routing, history, and critical workflow routes passed cleanly.");
