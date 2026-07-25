"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createInMemoryRepository } = require("../server/in-memory-careeros-repository");
const { ALUMNI_OUTCOME_RECORDS } = require("../data/alumni-outcomes-demo");

const rootDir = path.resolve(__dirname, "..");
const pathwaySource = fs.readFileSync(path.join(rootDir, "pathway-insights-workspace.js"), "utf8");
const supportSource = fs.readFileSync(path.join(rootDir, "support-ticket-workspace.js"), "utf8");
const apiSource = fs.readFileSync(path.join(rootDir, "server", "three-portal-api.js"), "utf8");

assert.doesNotMatch(pathwaySource, /Shared reports|Shared Pathway Insight Reports|renderSharedTab|data-pathway-open-shared/);
assert.doesNotMatch(pathwaySource, /Alumni evidence|Immutable record|Dataset version|Demo Sample Dataset/);
assert.match(pathwaySource, /\["outcomes", "Graduate outcomes"\]/);
assert.match(pathwaySource, /Graduate Outcomes and Career Pathways/);
assert.match(pathwaySource, /Explore where previous graduates progressed after university\./);
assert.match(pathwaySource, /data-invite-alumni=/);
assert.match(pathwaySource, /data-alumni-outreach-form=/);
assert.match(pathwaySource, />Contact student<\/button>/);
assert.doesNotMatch(pathwaySource, /Invite alumni to share experience/);
assert.match(pathwaySource, /Send invitation/);
assert.match(pathwaySource, /Conversation created\./);
assert.match(pathwaySource, /help them understand possible course and career paths\./);
assert.match(pathwaySource, /CareerOSSupportTickets\.createUniversityMessage/);
assert.match(pathwaySource, /id:`alumni-outreach-\$\{record\.id\.toLowerCase\(\)\}`/);
assert.match(pathwaySource, /studentId:selectedStudent\.id/);
assert.match(supportSource, /isAlumniOutreach = recommendation\.type === "alumni_outreach"/);
assert.match(supportSource, /const rows = universityThreads[\s\S]+\.sort\(\(left, right\)/);
assert.match(supportSource, /let universityTab = "inbox"/);
assert.match(supportSource, /universityTabButton\("inbox", "Inbox"\)/);
assert.match(supportSource, /universityTabButton\("contact", "Contact students"\)/);
assert.match(supportSource, /universityTab === "inbox"[\s\S]+universityContactForm\(students\)/);
assert.match(supportSource, /data-university-support-tab/);
assert.equal((supportSource.match(/id="universitySupportMessageForm"/g) || []).length, 1, "contact form must be rendered from one source");
assert.doesNotMatch(supportSource, /<details class="support-new-message"/);
assert.match(supportSource, /if \(form\.id === "universitySupportMessageForm"\) await api\(universityHeaders/);
assert.match(apiSource, /input\.type === "alumni_outreach"/);

const repo = createInMemoryRepository();
repo.ensureGuidanceDemoFixtures();
const candidate = {id:"demo-ucsi-aisha-rahman", role:"candidate", studentId:"demo-ucsi-aisha-rahman"};
const university = {id:"apu-career-advisor", role:"university", universityId:"ucsi", aggregateWorkspace:true};
const graduate = ALUMNI_OUTCOME_RECORDS[0];
const id = `alumni-outreach-${graduate.id.toLowerCase()}`;
const createdAt = new Date().toISOString();
const context = {
  type:"alumni_outreach",
  studentId:candidate.studentId,
  graduateName:graduate.id,
  anonymousId:graduate.id,
  currentRole:graduate.firstRole,
  organisation:graduate.employerSector,
  topic:`Study choices and the pathway to ${graduate.firstRole}`,
  message:"We would like to invite you to share your study and early-career experience with current students and help them understand possible course and career paths.",
  createdAt,
  status:"Alumni outreach",
  supportTicket:{
    origin:"university_initiated",
    category:"Alumni outreach",
    department:"Career Services",
    assignedStaffName:"Career Advisor",
    messageType:"Alumni outreach",
  },
};

repo.createGuidanceThread(university, {
  id,
  studentId:candidate.studentId,
  type:"Alumni outreach",
  title:`Alumni outreach: ${graduate.id}`,
  question:context.message,
  opportunityContext:context,
});
repo.updateThreadStatus(university, id, "Under review");
repo.updateThreadStatus(university, id, "Advisor responded");

assert.throws(() => repo.createGuidanceThread(university, {
  id,
  studentId:candidate.studentId,
  type:"Alumni outreach",
  title:`Alumni outreach: ${graduate.id}`,
  question:context.message,
  opportunityContext:context,
}), /Duplicate guidance request/);

const firstRead = repo.listThreads(university).filter((thread) => thread.id === id);
const reloadRead = repo.listThreads(university).filter((thread) => thread.id === id);
assert.equal(firstRead.length, 1);
assert.equal(reloadRead.length, 1);
assert.equal(reloadRead[0].status, "Advisor responded");
assert.equal(reloadRead[0].opportunityContext.anonymousId, graduate.id);
assert.equal(reloadRead[0].opportunityContext.currentRole, graduate.firstRole);
assert.equal(reloadRead[0].opportunityContext.organisation, graduate.employerSector);
assert.equal(reloadRead[0].opportunityContext.message, context.message);
assert.equal(reloadRead[0].opportunityContext.createdAt, createdAt);

console.log("Pathway graduate outcomes and alumni outreach test passed");
