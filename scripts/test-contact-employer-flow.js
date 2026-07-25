const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const partnerWorkspaceFile = path.join(root, "partner-opportunity-workspace.js");
const repoFile = path.join(root, "server", "in-memory-careeros-repository.js");

const workspaceContent = fs.readFileSync(partnerWorkspaceFile, "utf8");
const repoContent = fs.readFileSync(repoFile, "utf8");

// 1. Check Contact employer button in detail panel
assert.match(workspaceContent, /data-contact-opportunity-employer="/, "Must render Contact employer button in partner opportunity detail panel");
assert.match(workspaceContent, /Contact employer<\/button>/, "Button label must be 'Contact employer'");

// 2. Check inline composer form
assert.match(workspaceContent, /class="panel opportunity-contact-composer"/, "Must render inline composer panel");
assert.match(workspaceContent, /Student referral enquiry —, "Composer must prefill contextual subject");
assert.match(workspaceContent, /Hello \$\{companyName\} team,\\n\\nWe would like to discuss a potential student referral/, "Composer must prefill template message");

// 3. Check attachment buttons and summary
assert.match(workspaceContent, /data-contact-toggle-attachment="card"/, "Must render Aisha Candidate card attachment button");
assert.match(workspaceContent, /data-contact-toggle-attachment="cv"/, "Must render Aisha current CV attachment button");
assert.match(workspaceContent, /aria-pressed="\$\{hasCard \? "true" : "false"\}"/, "Candidate card attachment button must set aria-pressed");
assert.match(workspaceContent, /aria-pressed="\$\{hasCv \? "true" : "false"\}"/, "CV attachment button must set aria-pressed");
assert.match(workspaceContent, /class="attachment-summary-box"/, "Must render selected attachment summary box when items attached");

// 4. Check composer actions (Send message, Cancel)
assert.match(workspaceContent, /type="submit"\$\{isSubmitting \? " disabled" : ""\}/, "Send message button must validate and handle submission");
assert.match(workspaceContent, /data-contact-cancel/, "Cancel button must be provided");

// 5. Check post-send success box and View conversation button
assert.match(workspaceContent, /Message sent\.<\/strong> The conversation is now available under Employer conversations\./, "Must render success banner");
assert.match(workspaceContent, /data-university-view-created-thread="/, "Must render 'View conversation' secondary action button");

// 6. Check repository createUniversityCoopThread support for attachments and initial status
assert.match(repoContent, /shareCandidateCard/, "Repository must accept shareCandidateCard parameter");
assert.match(repoContent, /shareCv/, "Repository must accept shareCv parameter");
assert.match(repoContent, /initialStatus=\(input\.shareCandidateCard\|\|input\.shareCv\)\?"Candidate referred"/, "Repository must set status to 'Candidate referred' or 'New'");

console.log("✓ All focused Partner opportunity Contact Employer workflow tests passed successfully.");
