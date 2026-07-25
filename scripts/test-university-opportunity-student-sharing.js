"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createInMemoryRepository } = require("../server/in-memory-careeros-repository");
const { VERIFIED_INTERNSHIP_OPPORTUNITIES } = require("../data/university-partner-opportunities");

const rootDir = path.resolve(__dirname, "..");
const opportunitySource = fs.readFileSync(path.join(rootDir, "partner-opportunity-workspace.js"), "utf8");
const supportSource = fs.readFileSync(path.join(rootDir, "support-ticket-workspace.js"), "utf8");
const apiSource = fs.readFileSync(path.join(rootDir, "server", "three-portal-api.js"), "utf8");

assert.match(opportunitySource, /Contact employer<\/button>\s*<button[^>]+data-share-opportunity-student=/);
assert.match(opportunitySource, /Share with student/);
assert.match(opportunitySource, /Send recommendation/);
assert.match(opportunitySource, /Recommendation sent to Aisha Rahman\./);
assert.match(opportunitySource, /CareerOSSupportTickets\.createUniversityMessage/);
assert.match(supportSource, /\/api\/guidance\/requests/);
assert.match(supportSource, /partner_opportunity_recommendation/);
assert.match(supportSource, /View opportunity/);
assert.match(supportSource, /const displayTitle = context\(thread\)\.type === "partner_opportunity_recommendation"/);
assert.match(supportSource, /\.sort\(\(left, right\) => new Date\(right\.updatedAt/);
assert.match(apiSource, /input\.type === "partner_opportunity_recommendation"/);
assert.match(apiSource, /row\.id, "Advisor responded"/);

const repo = createInMemoryRepository();
repo.ensureGuidanceDemoFixtures();
const candidate = {id:"demo-ucsi-aisha-rahman", role:"candidate", studentId:"demo-ucsi-aisha-rahman"};
const university = {id:"apu-career-advisor", role:"university", universityId:"ucsi", aggregateWorkspace:true};
const opportunity = VERIFIED_INTERNSHIP_OPPORTUNITIES[0];
const threadId = `recommendation-${opportunity.id}`;
const context = {
  type:"partner_opportunity_recommendation",
  studentId:candidate.studentId,
  opportunityId:opportunity.id,
  senderRole:"Placement Coordinator",
  senderName:"Placement Coordinator",
  subject:`${opportunity.university} partner opportunity recommendation`,
  title:opportunity.title,
  employer:opportunity.company,
  companyName:opportunity.company,
  university:opportunity.university,
  message:`Please review ${opportunity.title}.`,
  location:opportunity.location,
  workMode:opportunity.workMode,
  applicationTiming:opportunity.applicationTiming,
  sourceUrl:opportunity.sourceUrl,
  createdAt:new Date().toISOString(),
  status:"Staff replied",
  supportTicket:{
    origin:"university_initiated",
    category:"Company or opportunity recommendation",
    department:"Internship and Placement Team",
    assignedStaffName:"Placement Coordinator",
    messageType:"Partner opportunity",
  },
};

repo.createGuidanceThread(university, {
  id:threadId,
  studentId:candidate.studentId,
  type:"Company or opportunity recommendation",
  title:context.subject,
  question:context.message,
  opportunityContext:context,
});
repo.updateThreadStatus(university, threadId, "Under review");
repo.updateThreadStatus(university, threadId, "Advisor responded");

const firstRead = repo.listThreads(candidate).filter((thread) => thread.id === threadId);
const reloadRead = repo.listThreads(candidate).filter((thread) => thread.id === threadId);
assert.equal(firstRead.length, 1, "one shared recommendation should be created");
assert.equal(reloadRead.length, 1, "the shared repository should retain the recommendation");
assert.equal(reloadRead[0].status, "Advisor responded");
assert.equal(reloadRead[0].opportunityContext.opportunityId, opportunity.id);
assert.equal(reloadRead[0].opportunityContext.title, opportunity.title);
assert.equal(reloadRead[0].opportunityContext.employer, opportunity.company);
assert.equal(reloadRead[0].opportunityContext.senderName, "Placement Coordinator");
assert.equal(reloadRead[0].opportunityContext.message, context.message);
assert.equal(reloadRead[0].opportunityContext.sourceUrl, opportunity.sourceUrl);

console.log("University opportunity student-sharing test passed");
