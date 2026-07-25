(() => {
  "use strict";
  if (window.CareerOSPartnerOpportunities?.initialized) return;

  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", "\"":"&quot;", "'":"&#39;",
  }[char]));
  const universityLabels = { apu:"APU", ucsi:"UCSI", utp:"UTP" };
  const universityNames = {
    apu:"Asia Pacific University (APU)",
    ucsi:"UCSI University",
    utp:"Universiti Teknologi PETRONAS (UTP)",
  };
  const state = {
    candidateOpportunityId:"",
    candidateRelationshipId:"",
    candidateOpportunities:[],
    candidateRelationships:[],
    candidateFilters:{ search:"", company:"", careerField:"", location:"", workMode:"", status:"Open" },
    savedOpportunityIds:new Set(),
    universityId:"ucsi",
    universityView:"opportunities",
    universityRelationshipId:"",
    universityOpportunityId:"",
    universityCoopThreadId:"",
    universityCoopFormOpen:false,
    employerCompanyId:"",
    employerRelationshipId:"",
    employerOpportunityId:"",
    employerEditing:false,
    employerCoopThreadId:"",
    employerCoopFormOpen:false,
    employerCoopTab:"inbox",
    employerRecipientUniversityIds:new Set(["ucsi"]),
    employerCoopDetail:null,
    universityCoopDetail:null,
    activeOpportunityContactId:"",
    contactDraft:null,
    selectedContactAttachments:new Set(),
    contactSubmitState:"idle",
    contactError:"",
    universityOpportunityContactSentId:"",
    universityOpportunityContactThreadId:"",
    activeOpportunityShareId:"",
    opportunityShareDraft:"",
    opportunityShareSubmitState:"idle",
    opportunityShareError:"",
    opportunityShareSentId:"",
  };
  const pending = new Set();
  let searchTimer;

  async function api(headers, path, options = {}) {
    const operation = async () => {
      const response = await fetch(path, {
        ...options,
        headers:{ "Content-Type":"application/json", ...headers, ...(options.headers || {}) },
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw Error(payload.message || "Partner opportunity records are unavailable.");
      return payload;
    };
    const method = (options.method || "GET").toUpperCase();
    const role = headers["x-careeros-demo-role"] || "shared";
    const universityId = role === "candidate" ? "ucsi" : headers["x-careeros-university-id"] || state.universityId;
    const key = path === "/api/workflows/university-partners" && role !== "employer"
      ? `reference:university-partners:${universityId}`
      : `${role}:${headers["x-careeros-company-id"] || universityId || "all"}:${path}`;
    if (method === "GET") return window.CareerOSDataLoader.load(key, operation, {ttl:path === "/api/workflows/university-partners" ? Infinity : 15000, force:options.force === true});
    const payload = await operation();
    window.CareerOSDataLoader.invalidate(`${role}:`);
    window.CareerOSDataLoader.invalidate("candidate:");
    window.CareerOSDataLoader.invalidate("university:");
    return payload;
  }
  const candidateHeaders = () => ({ "x-careeros-demo-role":"candidate", "x-careeros-demo-id":"demo-ucsi-aisha-rahman" });
  const universityHeaders = () => ({ "x-careeros-demo-role":"university", "x-careeros-demo-id":"apu-career-advisor", "x-careeros-university-id":state.universityId });
  const employerHeaders = () => ({ "x-careeros-demo-role":"employer", "x-careeros-demo-id":"demo-employer-operations", "x-careeros-company-id":state.employerCompanyId });
  const post = (headers, path, input) => api(headers, path, {method:"POST",body:JSON.stringify(input || {})});
  const patch = (headers, path, input) => api(headers, path, {method:"PATCH",body:JSON.stringify(input || {})});

  function setStatus(root, message, tone = "success") {
    const target = root?.querySelector("[data-partner-status]") || document.querySelector("[data-workflow-status]");
    if (target) { target.textContent = message; target.dataset.tone = tone; }
  }
  async function once(key, button, operation) {
    if (pending.has(key)) return;
    pending.add(key);
    if (button) button.disabled = true;
    try { return await operation(); }
    finally { pending.delete(key); if (button?.isConnected) button.disabled = false; }
  }
  function relationshipCard(relationship, selectedId, attribute) {
    return `<button class="university-student-card${relationship.id === selectedId ? " is-selected" : ""}" ${attribute}="${safe(relationship.id)}" type="button">
      <div class="card-head"><div><span>${safe(relationship.sourceType || "University opportunity")}</span><h3>${safe(relationship.companyName)}</h3></div></div>
      <p>${safe(relationship.pathwaySummary || relationship.evidenceSummary)}</p>
      <p>${safe((relationship.relevantCareerTracks || []).join(", "))}${(relationship.locations || []).length ? ` | ${safe(relationship.locations.join(", "))}` : ""}</p>
      <p class="panel-note">Company opportunity${relationship.verifiedAt ? ` | Verified ${safe(relationship.verifiedAt)}` : ""}</p>
    </button>`;
  }
  function relationshipDetail(relationship) {
    if (!relationship) return '<div class="empty-state">Select an opportunity to view its details.</div>';
    return `<section class="panel">
      <h3>${safe(relationship.companyName)}</h3>
      <p>${safe(relationship.companyOverview || relationship.evidenceSummary)}</p>
      <p><strong>Internship pathway</strong></p>
      <p>${safe(relationship.pathwaySummary || relationship.evidenceSummary)}</p>
      <p><strong>Relevant career areas:</strong> ${safe((relationship.relevantCareerTracks || []).join(", ") || "Not listed")}</p>
      ${(relationship.locations || []).length ? `<p><strong>Location:</strong> ${safe(relationship.locations.join(", "))}</p>` : ""}
      ${relationship.eligibilitySummary ? `<p><strong>Eligibility:</strong> ${safe(relationship.eligibilitySummary)}</p>` : ""}
      <p><strong>Information checked:</strong> ${safe(relationship.verifiedAt || "Date not recorded")}</p>
      <p class="panel-note">This is a company channel, not a current vacancy.</p>
    </section>`;
  }
  function demoLabel() {
    return '<p class="panel-note">Fictional role published for the Demo workflow.</p>';
  }
  function opportunityCard(opportunity, selectedId, attribute) {
    return `<button class="university-student-card${opportunity.id === selectedId ? " is-selected" : ""}" ${attribute}="${safe(opportunity.id)}" type="button">
      <div class="card-head"><div><span>Live role | ${safe(opportunity.companyName)}</span><h3>${safe(opportunity.title)}</h3></div><strong>${safe(opportunity.status)}</strong></div>
      <p>${safe(opportunity.description)}</p>
      <p>${safe(opportunity.location)} | ${safe(opportunity.workMode)} | ${safe(opportunity.careerField)}</p>
    </button>`;
  }
  function opportunityFacts(opportunity) {
    return `<p><strong>Location:</strong> ${safe(opportunity.location)} | <strong>Work mode:</strong> ${safe(opportunity.workMode)}</p>
      <p><strong>Internship period:</strong> ${safe(opportunity.internshipDuration)} | ${safe(opportunity.startPeriod)}</p>
      <p><strong>Application deadline:</strong> ${safe(opportunity.applicationDeadline)} | <strong>Status:</strong> ${safe(opportunity.status)}</p>
      <p><strong>Source:</strong> University-introduced company</p>
      <div class="tag-row">${(opportunity.requiredSkills || []).map((skill) => `<span class="tag">${safe(skill)}</span>`).join("")}</div>`;
  }


  function candidateOpportunityDetail(opportunity, records) {
    if (!opportunity) return '<div class="empty-state">No current Demo opportunities have been published for this university.</div>';
    const recommendation = records.recommendations.find((row) => row.opportunityId === opportunity.id);
    const application = records.applications.find((row) => row.opportunityId === opportunity.id);
    return `<section class="panel"><h3>${safe(opportunity.title)}</h3><p><strong>${safe(opportunity.companyName)}</strong> | Live role</p>
      ${demoLabel()}<p>${safe(opportunity.description)}</p>${opportunityFacts(opportunity)}
      ${recommendation ? `<section class="recommendation-card"><strong>Recommended by ${safe(universityLabels[recommendation.universityId] || "University")}</strong><p>${safe(recommendation.reason)}</p><p><strong>Preparation:</strong> ${safe(recommendation.preparationNote || "No preparation note")}</p><p><strong>Follow-up:</strong> ${safe(recommendation.followUpDate || "Not set")}</p></section>` : ""}
      <label>Cover note<textarea data-partner-cover-note placeholder="Why this Demo opportunity interests you"></textarea></label>
      <div class="compact-actions-row">
        <button class="primary-action" data-apply-partner-opportunity="${safe(opportunity.id)}" data-recommendation-id="${safe(recommendation?.id || "")}" type="button"${application ? " disabled" : ""}>${application ? "Submitted" : "Apply with current CV"}</button>
        <button class="text-action" data-contact-partner-employer="${safe(opportunity.id)}" type="button">Contact employer</button>
        <button class="text-action" data-view-opportunity-details="${safe(opportunity.id)}" type="button">View opportunity details</button>
        <a class="text-action" href="${safe(opportunity.originalUrl || opportunity.applyUrl || opportunity.relationship?.companyCareerUrl || opportunity.relationship?.sourceUrl)}" target="_blank" rel="noopener">View original posting</a>
        <button class="text-action" data-ask-partner-advisor="${safe(opportunity.id)}" type="button">Ask university advisor</button>
      </div></section>`;
  }
  function relationshipActions(relationship) {
    return `<div class="compact-actions-row">
      <button class="primary-action" data-share-cv-partner-relationship="${safe(relationship.id)}" type="button">Share CV with employer</button>
      <button class="secondary-action" data-contact-partner-relationship="${safe(relationship.id)}" type="button">Contact employer</button>
      <a class="text-action" href="${safe(relationship.companyCareerUrl || relationship.applicationUrl || relationship.sourceUrl)}" target="_blank" rel="noopener">View company information</a>
      <a class="text-action" href="${safe(relationship.sourceUrl)}" target="_blank" rel="noopener">View information source</a>
      <button class="text-action" data-ask-relationship-advisor="${safe(relationship.id)}" type="button">Ask university advisor</button>
    </div>`;
  }
  function candidateRelationshipCard(relationship, selectedId) {
    const isExpanded = relationship.id === selectedId;
    const locations = (relationship.locations || []).length ? relationship.locations.join(", ") : "";
    const careerTracks = (relationship.relevantCareerTracks || []).join(", ");

    return `<article class="candidate-partner-card${isExpanded ? " is-expanded is-selected" : ""}">
      <button class="candidate-partner-card-header${isExpanded ? " is-selected" : ""}" data-candidate-relationship="${safe(relationship.id)}" type="button" aria-expanded="${isExpanded ? "true" : "false"}" aria-controls="candidate-rel-detail-${safe(relationship.id)}">
        <div class="card-head-row">
          <div class="card-head-main">
            <span class="badge secondary-badge">${safe(relationship.sourceType || "University partner")}</span>
            <h3 class="card-title">${safe(relationship.companyName)}</h3>
          </div>
          <div class="card-head-meta">
            <span class="partner-verified-tag">${relationship.verifiedAt ? `Verified ${safe(relationship.verifiedAt)}` : "Verified partner"}</span>
            <svg class="accordion-chevron" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" aria-hidden="true" style="transition: transform 0.2s ease; transform: ${isExpanded ? "rotate(180deg)" : "rotate(0deg)"}; color: var(--muted, #6e7280);"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
          </div>
        </div>
        <p class="card-summary-text">${safe(relationship.pathwaySummary || relationship.evidenceSummary)}</p>
        <p class="card-tags-text">${safe(careerTracks)}${locations ? ` · ${safe(locations)}` : ""}</p>
      </button>
      ${isExpanded ? `
        <div id="candidate-rel-detail-${safe(relationship.id)}" class="candidate-partner-card-body">
          <div class="card-detail-divider"></div>
          ${relationshipDetail(relationship)}
          ${relationshipActions(relationship)}
        </div>
      ` : ""}
    </article>`;
  }

  function candidateOpportunityCardInline(opportunity, selectedId, records) {
    const isExpanded = opportunity.id === selectedId;
    const locationInfo = [opportunity.location, opportunity.workMode, opportunity.careerField].filter(Boolean).join(" · ");

    return `<article class="candidate-partner-card${isExpanded ? " is-expanded is-selected" : ""}">
      <button class="candidate-partner-card-header${isExpanded ? " is-selected" : ""}" data-candidate-opportunity="${safe(opportunity.id)}" type="button" aria-expanded="${isExpanded ? "true" : "false"}" aria-controls="candidate-opp-detail-${safe(opportunity.id)}">
        <div class="card-head-row">
          <div class="card-head-main">
            <span class="badge secondary-badge">Live role · ${safe(opportunity.companyName)}</span>
            <h3 class="card-title">${safe(opportunity.title)}</h3>
          </div>
          <div class="card-head-meta">
            <strong class="status-badge">${safe(opportunity.status)}</strong>
            <svg class="accordion-chevron" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" aria-hidden="true" style="transition: transform 0.2s ease; transform: ${isExpanded ? "rotate(180deg)" : "rotate(0deg)"}; color: var(--muted, #6e7280);"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
          </div>
        </div>
        <p class="card-summary-text">${safe(opportunity.description)}</p>
        <p class="card-tags-text">${safe(locationInfo)}</p>
      </button>
      ${isExpanded ? `
        <div id="candidate-opp-detail-${safe(opportunity.id)}" class="candidate-partner-card-body">
          <div class="card-detail-divider"></div>
          ${candidateOpportunityDetail(opportunity, records)}
        </div>
      ` : ""}
    </article>`;
  }

  function candidateWorkspaceMarkup(relationships, opportunities, records = {recommendations:[],applications:[]}) {
    const relCards = relationships.map((row) => candidateRelationshipCard(row, state.candidateRelationshipId));
    const oppCards = opportunities.map((row) => candidateOpportunityCardInline(row, state.candidateOpportunityId, records));
    const allCards = [...relCards, ...oppCards].join("");
    return `<div class="candidate-partner-accordion-list">${allCards || '<div class="empty-state">No data available yet.</div>'}</div>`;
  }
  async function renderCandidate(root) {
    const content = root.querySelector("[data-market-content]");
    if (!content) return;
    const scope = "partner:candidate";
    const token = window.CareerOSDataLoader.begin(scope);
    window.CareerOSDataLoader.renderState(content, state.candidateRelationships.length ? "refreshing" : "loading", {preserveContent:state.candidateRelationships.length > 0, loadingText:"Loading opportunities...", retryKey:"candidate-partners"});
    try {
      const partners = await api(candidateHeaders(), "/api/workflows/university-partners");
      if (!window.CareerOSDataLoader.isCurrent(scope, token)) return;
      if (!partners.supportedUniversity) {
        window.CareerOSDataLoader.renderState(content, "empty", {emptyText:"No verified university-partner data is available yet."});
        return;
      }
      const relationships = partners.relationships || [];
      state.candidateRelationships = relationships;
      if (state.candidateRelationshipId && !relationships.some((row) => row.id === state.candidateRelationshipId)) state.candidateRelationshipId = "";
      content.innerHTML = `<div class="section-title"><div><p class="eyebrow">${safe(universityNames[partners.universityId])}</p><h3>University Partner Opportunities</h3><p class="panel-note">These opportunities come from UCSI's employer and internship network. Availability may vary.</p></div><span>${safe(relationships.length)} company channel${relationships.length === 1 ? "" : "s"}</span></div>
        <p class="save-message" data-partner-status role="status"></p>
        <div data-candidate-partner-opportunities></div>`;
      const opportunityContent = content.querySelector("[data-candidate-partner-opportunities]");
      opportunityContent.innerHTML = candidateWorkspaceMarkup(relationships, []);
      window.CareerOSDataLoader.renderState(opportunityContent, "refreshing", {preserveContent:true, refreshingText:"Refreshing..."});
      const [opportunities, recommendations, interests, applications] = await Promise.all([
        api(candidateHeaders(), "/api/workflows/partner-opportunities?limit=20"),
        api(candidateHeaders(), "/api/workflows/partner-recommendations"),
        api(candidateHeaders(), "/api/workflows/partner-interests"),
        api(candidateHeaders(), "/api/workflows/school-channel/applications"),
      ]);
      if (!window.CareerOSDataLoader.isCurrent(scope, token)) return;
      const rows = opportunities.opportunities || [];
      state.candidateOpportunities = rows;
      if (state.candidateOpportunityId && !rows.some((row) => row.id === state.candidateOpportunityId)) state.candidateOpportunityId = "";
      opportunityContent.innerHTML = candidateWorkspaceMarkup(relationships, rows, {recommendations:recommendations.recommendations||[],applications:applications.applications||[]});
      window.CareerOSDataLoader.renderState(opportunityContent, "ready");
      window.CareerOSDataLoader.renderState(content, "ready");
    } catch (error) {
      if (window.CareerOSDataLoader.isCurrent(scope, token)) window.CareerOSDataLoader.renderState(content, "error", {retryKey:"candidate-partners"});
    }
  }

  const formatDate = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value || "") : date.toLocaleString([], {dateStyle:"medium",timeStyle:"short"});
  };
  const coopTypeLabel = (value) => ({
    coop_intake_announcement:"Co-op intake announcement",
    internship_vacancies:"Internship vacancies",
    graduate_programme:"Graduate programme",
    new_university_project:"New university project",
    industry_collaboration:"Industry collaboration",
    career_event_workshop:"Career event or workshop",
    general_enquiry:"General enquiry",
    internship_intake_request:"Internship intake request",
    student_referral:"Student referral",
    general_partnership:"General partnership",
  }[value] || value);
  function coopThreadCard(thread, selectedId, role, selectedThread) {
    const isExpanded = thread.id === selectedId;
    const item = isExpanded && selectedThread ? selectedThread : thread;
    const latest = item.latestMessage || item.messages?.at(-1);
    const latestSchool = [...(item.messages || [])].reverse().find((message) => message.senderRole === "university") || latest;
    const recipients = item.recipientUniversityNames?.length ? item.recipientUniversityNames : [item.universityName];
    return `<article class="university-student-card coop-thread-card${isExpanded ? " is-selected" : ""}" data-thread-id="${safe(item.id)}">
      <button class="coop-thread-header-btn" data-open-coop-thread="${safe(item.id)}" data-coop-role="${role}" type="button" aria-expanded="${isExpanded ? "true" : "false"}" aria-controls="coop-detail-${safe(item.id)}">
        <div class="card-head" style="display:flex; justify-content:space-between; align-items:flex-start; width:100%;">
          <div>
            <span class="badge secondary-badge">${safe(item.reference)}</span> · <span style="font-size:0.78rem; font-weight:700; color:var(--muted); text-transform:uppercase;">${safe(item.category || coopTypeLabel(item.threadType))}</span>
            <h3 style="margin-top:4px; font-size:1.05rem; font-weight:700;">${safe(item.companyName)}</h3>
          </div>
          <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
            <strong class="status-badge">${safe(item.status)}</strong>
            <svg class="accordion-chevron" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" aria-hidden="true" style="transition: transform 0.2s ease; transform: ${isExpanded ? "rotate(180deg)" : "rotate(0deg)"}; color: var(--muted, #6e7280);"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
          </div>
        </div>
        <p style="margin-top:6px; font-weight:600; font-size:0.92rem;">Subject: ${safe(item.subject)}</p>
        <p style="font-size:0.85rem; color:var(--muted, #6e7280); margin-top:4px; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">${safe((role === "employer" ? latestSchool : latest)?.body || "Conversation started.")}</p>
        <p style="font-size:0.78rem; color:var(--muted, #6e7280); margin-top:6px;">Updated ${safe(formatDate(item.updatedAt))}${item.unread ? ' · <strong style="color:var(--blue);">Unread</strong>' : ""}</p>
      </button>
      ${isExpanded ? `
        <div id="coop-detail-${safe(item.id)}" class="coop-inline-detail">
          ${coopDetail(item, role)}
        </div>
      ` : ""}
    </article>`;
  }
  function candidateReferralCard(thread, role) {
    const referral = thread.candidateReferral;
    if (!referral) return role === "university" ? '<div class="coop-referral-panel panel" style="background:#f8fafc; border:1px solid var(--border-color, #e2e8f0);"><p class="empty-state" style="margin:0; font-size:0.85rem; color:var(--muted);">No Candidate has been referred in this conversation yet.</p></div>' : "";
    return `<div class="coop-referral-panel panel">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <span class="badge secondary-badge" style="margin-bottom:4px;">Referred Student</span>
          <h4 style="margin:2px 0 4px 0; font-size:1rem; font-weight:700; color:var(--ink);">Aisha Rahman</h4>
          <p style="margin:0; font-size:0.85rem; color:var(--muted);">${safe(referral.programme)} · ${safe(referral.university)} (${safe(referral.year)})</p>
        </div>
        <button class="secondary-action" data-open-candidate-card="${safe(thread.id)}" data-candidate-card-role="${role}" type="button">View candidate card</button>
      </div>
    </div>`;
  }
  function closeCandidateModal() {
    document.querySelector("[data-coop-candidate-modal]")?.remove();
  }
  function openCandidateModal(thread, role) {
    const referral = thread?.candidateReferral;
    if (!referral) return;
    closeCandidateModal();
    const projects=(referral.fictionalProjects||[]).map((project)=>`<li><strong>${safe(project.title)}</strong><p>${safe(project.summary)}</p><p>${safe((project.skills||[]).join(", "))}</p></li>`).join("");
    const credentials=(referral.fictionalCredentials||[]).map((credential)=>`<li><strong>${safe(credential.title)}</strong><p>${safe(credential.issuer)}${credential.date?` | ${safe(credential.date)}`:""}</p></li>`).join("");
    const skills=(referral.skillsWithProficiency||[]).map((skill)=>`<span class="tag">${safe(skill.name)} | ${safe(skill.proficiency)}</span>`).join("");
    const cv=thread.cvSnapshot?.data;
    const modal=document.createElement("div");
    modal.className="role-modal is-open";
    modal.dataset.coopCandidateModal="";
    modal.innerHTML=`<div class="role-modal-backdrop" data-close-candidate-modal></div><section class="role-dialog" role="dialog" aria-modal="true" aria-labelledby="coopCandidateModalTitle">
      <div class="role-dialog-heading"><div><p class="eyebrow">Fictional Demo Candidate</p><h2 id="coopCandidateModalTitle">Aisha Rahman</h2></div><button class="role-close" data-close-candidate-modal type="button" aria-label="Close candidate card">&times;</button></div>
      <p>${safe(referral.university)} | ${safe(referral.programme)} | ${safe(referral.year)} | Expected graduation ${safe(referral.expectedGraduation||"Not specified")}</p>
      <p><strong>Target roles:</strong> ${safe((referral.targetRoles||[]).join(", "))}</p>
      <div class="tag-row">${skills}</div>
      <h3>Selected fictional projects</h3><ul>${projects}</ul>
      <h3>Fictional credentials</h3><ul>${credentials}</ul>
      <p><strong>Preferred location:</strong> ${safe((referral.preferredLocations||[]).join(", "))} | <strong>Work mode:</strong> ${safe(referral.workMode||"Not specified")}</p>
      <p><strong>Availability:</strong> ${safe(referral.availabilitySummary)}</p><p><strong>CV readiness:</strong> ${safe(referral.cvReadiness)}</p>
      ${cv?`<details><summary>View shared CV</summary><p>${safe(cv.careerSummary||"")}</p><p><strong>Skills:</strong> ${safe((cv.skills||[]).join(", "))}</p><p><strong>Projects:</strong> ${safe((cv.projects||[]).map((item)=>item.title).join(", "))}</p></details>`:""}
      ${role==="employer"?`<form data-coop-message-candidate="${safe(thread.id)}"><label>Private message to Aisha<textarea name="body" required>Thank you for the introduction. We would like to ask about your availability and relevant fictional project experience.</textarea></label><div class="compact-actions-row"><button class="primary-action" type="submit">Message candidate</button><button class="secondary-action" data-modal-reply-ucsi type="button">Reply to UCSI</button></div></form>`:""}
    </section>`;
    document.body.append(modal);
    modal.querySelector("[data-close-candidate-modal]")?.focus();
  }
  function renderCoopStatusControl(thread) {
    const options = ["New","Awaiting university reply","University replied","Candidate referred","Employer follow-up","Closed"];
    const selectOptions = options.map((status) => `<option value="${safe(status)}"${status === thread.status ? " selected" : ""}>${safe(status)}</option>`).join("");
    const menuOptions = options.map((status) => `
      <button type="button" role="option" class="coop-status-option${status === thread.status ? " is-selected" : ""}" data-coop-status-value="${safe(status)}" aria-selected="${status === thread.status ? "true" : "false"}">
        <span>${safe(status)}</span>
        ${status === thread.status ? `<svg class="coop-status-check" viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>` : ""}
      </button>
    `).join("");

    return `<div class="coop-status-field">
      <label style="display:block; margin-bottom:6px; font-weight:800; color:var(--ink);">Status</label>
      <div class="coop-status-custom-select" data-coop-status-custom="${safe(thread.id)}">
        <button type="button" class="coop-status-trigger" data-coop-status-trigger aria-haspopup="listbox" aria-expanded="false" aria-label="Status: ${safe(thread.status)}">
          <span class="coop-status-current-label">${safe(thread.status)}</span>
          <svg class="coop-status-chevron" viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
        </button>
        <div class="coop-status-menu" role="listbox" tabIndex="-1" hidden>
          ${menuOptions}
        </div>
        <select data-coop-status="${safe(thread.id)}" style="display:none;">
          ${selectOptions}
        </select>
      </div>
    </div>`;
  }
  function coopDetail(thread, role) {
    if (!thread) return '<div class="empty-state">Select a conversation to view full history.</div>';
    const messages = (thread.messages || []).map((message) => `<li style="padding:10px 14px; border:1px solid var(--border-color, #e2e8f0); border-radius:6px; background:#ffffff; margin-bottom:8px;"><div style="display:flex; justify-content:space-between; margin-bottom:4px;"><strong style="color:var(--blue,#10264f);">${safe(message.senderName)} (${safe(message.organisation || message.senderRole)})</strong><span style="font-size:0.78rem; color:var(--muted);">${safe(formatDate(message.createdAt))}</span></div><p style="margin:0; font-size:0.88rem; line-height:1.45;">${safe(message.body)}</p></li>`).join("");
    const recipients = thread.recipientUniversityNames?.length ? thread.recipientUniversityNames : [thread.universityName];
    const canRefer = role === "university" && (thread.recipientUniversityIds || [thread.universityId]).includes("ucsi");
    return `<div class="coop-detail-content">
      <div class="coop-summary-box panel">
        <div class="structured-metadata-grid" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:8px 16px; font-size:0.86rem;">
          <p style="margin:0;"><strong>Company:</strong> ${safe(thread.companyName)}</p>
          <p style="margin:0;"><strong>University recipients:</strong> ${safe(recipients.join(", "))}</p>
          <p style="margin:0;"><strong>Category:</strong> ${safe(thread.category || coopTypeLabel(thread.threadType))}</p>
          <p style="margin:0;"><strong>Role or programme:</strong> ${safe(thread.roleTitle || "General partnership")}</p>
          ${thread.requestedStudentCount ? `<p style="margin:0;"><strong>Students requested:</strong> ${safe(thread.requestedStudentCount)}</p>` : ""}
          <p style="margin:0;"><strong>Intake:</strong> ${safe(thread.intakePeriod || "To be agreed")}</p>
          <p style="margin:0;"><strong>Location:</strong> ${safe(thread.location || "To be agreed")}</p>
          <p style="margin:0;"><strong>Work mode:</strong> ${safe(thread.workMode || "To be agreed")}</p>
          <p style="margin:0; grid-column: 1 / -1;"><strong>Preferred skills:</strong> ${safe((thread.requestedSkills || []).join(", ") || "Not specified")}</p>
        </div>
        <div style="margin-top:10px; padding-top:10px; border-top:1px solid rgba(0,0,0,0.06); font-size:0.86rem;">
          <strong>Original message:</strong>
          <p style="margin:4px 0 0 0; color:var(--ink); line-height:1.45;">${safe(thread.originalMessage || thread.description)}</p>
        </div>
      </div>
      
      ${messages ? `<div><h4 style="font-size:0.92rem; font-weight:700; margin-bottom:8px; color:var(--ink);">Conversation history</h4><ul style="list-style:none; padding:0; margin:0;">${messages}</ul></div>` : ""}
      
      ${candidateReferralCard(thread, role)}
      
      <form data-coop-reply="${safe(thread.id)}" data-coop-role="${role}" class="coop-reply-form">
        <label style="display:block; font-weight:800; font-size:0.88rem; color:var(--ink); margin-bottom:6px;">${role === "employer" ? "Reply to UCSI" : "Reply to employer"}</label>
        <textarea name="body" required placeholder="Write your reply..."></textarea>
        <button class="primary-action" type="submit" style="margin-top:8px;">${role === "employer" ? "Reply to UCSI" : "Send reply"}</button>
      </form>
      
      ${role === "university" ? `
        <div style="display:flex; flex-direction:column; gap:12px;">
          <div class="compact-actions-row" style="display:flex; flex-wrap:wrap; gap:8px;">
            <button class="secondary-action" data-coop-ask-info="${safe(thread.id)}" type="button">Ask for more information</button>
            ${canRefer ? `<button class="secondary-action" data-coop-refer="${safe(thread.id)}" type="button">Share student profile</button><button class="secondary-action" data-coop-share-cv="${safe(thread.id)}" type="button">Share student CV</button>` : ""}
          </div>
          ${renderCoopStatusControl(thread)}
        </div>
      ` : ""}
    </div>`;
  }
  function coopMailbox(threads, selected, role) {
    const selectedId = role === "employer" ? state.employerCoopThreadId : state.universityCoopThreadId;
    const empty = role === "employer" ? "No university conversations yet." : "No employer conversations yet.";
    return `<div class="coop-mailbox-list" style="display:grid; gap:12px;">${threads.length ? threads.map((thread) => coopThreadCard(thread, selectedId, role, selected)).join("") : `<div class="empty-state">${empty}</div>`}</div>`;
  }
  function companyOptions(relationships) {
    return [...new Map(relationships.map((row) => [row.companyId,row.companyName])).entries()].sort((a,b) => a[1].localeCompare(b[1])).map(([id,name]) => `<option value="${safe(id)}">${safe(name)}</option>`).join("");
  }
  function canonicalUcsiCompanies() {
    return (window.CAREEROS_UNIVERSITY_EMPLOYER_NETWORK || []).filter((row) => row.universityId === "ucsi");
  }
  function catalogUniversities() {
    return (window.CAREEROS_UNIVERSITY_CATALOGS || []).map((university) => ({id:university.id,name:university.university}));
  }
  function employerCoopTabs() {
    return `<div class="compact-actions-row connected-tabs">${[["message","New message"],["inbox","University inbox"]].map(([id,label])=>`<button class="${state.employerCoopTab===id?"primary-action":"secondary-action"}" data-employer-coop-tab="${id}" type="button">${label}</button>`).join("")}</div>`;
  }
  function universityRecipientPicker() {
    const universities=catalogUniversities();
    const selected=universities.filter((university)=>state.employerRecipientUniversityIds.has(university.id));
    return `<div class="panel"><strong>Recipient universities</strong><details data-university-recipient-picker><summary>${safe(selected.length?selected.map((item)=>item.name).join(", "):"Select universities")}</summary>
      <div class="compact-actions-row"><button class="text-action" data-select-all-universities type="button">Select all</button><button class="text-action" data-clear-universities type="button">Clear selection</button></div>
      ${universities.map((university)=>`<label><input data-recipient-university type="checkbox" value="${safe(university.id)}"${state.employerRecipientUniversityIds.has(university.id)?" checked":""}> ${safe(university.name)}</label>`).join("")}
    </details><div class="tag-row" data-selected-university-chips>${selected.map((university)=>`<span class="tag">${safe(university.name)}</span>`).join("")}</div></div>`;
  }
  function employerNewMessageForm() {
    const categories=[["coop_intake_announcement","Co-op intake announcement"],["internship_vacancies","Internship vacancies"],["graduate_programme","Graduate programme"],["new_university_project","New university project"],["industry_collaboration","Industry collaboration"],["career_event_workshop","Career event or workshop"],["general_enquiry","General enquiry"]];
    return `<form class="panel" data-coop-request-form><label>Message category<select name="threadType">${categories.map(([value,label])=>`<option value="${value}">${label}</option>`).join("")}</select></label>
      <label>Company<select name="companyId" required><option value="">Select company</option>${companyOptions(canonicalUcsiCompanies())}</select></label>
      ${universityRecipientPicker()}
      <label>Subject<input name="subject" required></label><label>Role, programme or project title<input name="roleTitle" required></label>
      <div class="form-grid"><label>Number of students required<input name="requestedStudentCount" type="number" min="0" value="1"></label><label>Intake period<input name="intakePeriod"></label><label>Location<input name="location"></label><label>Work mode<select name="workMode"><option>On-site</option><option>Hybrid</option><option>Remote</option><option>To be agreed</option></select></label></div>
      <label>Preferred skills<input name="requestedSkills" placeholder="SQL, Excel, communication"></label><label>Message<textarea name="description" required></textarea></label>
      <button class="primary-action" type="submit">Send message</button>
    </form>`;
  }
  function refreshRecipientPicker(form) {
    const selected=catalogUniversities().filter((university)=>state.employerRecipientUniversityIds.has(university.id));
    const summary=form?.querySelector("[data-university-recipient-picker] summary");
    const chips=form?.querySelector("[data-selected-university-chips]");
    if(summary)summary.textContent=selected.length?selected.map((item)=>item.name).join(", "):"Select universities";
    if(chips)chips.innerHTML=selected.map((item)=>`<span class="tag">${safe(item.name)}</span>`).join("");
  }
  const VERIFIED_INTERNSHIP_OPPORTUNITIES = [
    {
      id: "ucsi-oppstar-premier-coop",
      title: "Technology and Engineering Premier Co-Op Pathway",
      company: "Oppstar",
      university: "UCSI University",
      universityShortName: "UCSI",
      opportunityType: "Premier Co-Op Industry Leadership Programme",
      verificationType: "Verified university partner",
      statusLabel: "Applications typically Jan–Jul",
      industry: "Technology and engineering services",
      relevantStudyAreas: "Information Technology, Engineering, Business and related programmes",
      location: "Malaysia",
      workMode: "Depends on employer placement",
      duration: "Determined through the UCSI Co-Op placement process",
      applicationTiming: "UCSI states that Industry Leadership Programme applications run from January to July.",
      summary: "Oppstar is listed by UCSI as a Premier Co-Op Industry Leadership Programme partner. The programme connects selected students with industry mentorship, training and potential employment pathways.",
      evidence: "UCSI lists Oppstar among its Premier Co-Op Industry Leadership Programme partners. Undergraduate students from Business, IT, Engineering, Mass Communication and related courses are encouraged to apply, with a stated minimum CGPA of 3.0.",
      availabilityNote: "This is a verified partner pathway, not confirmation of a currently open Oppstar vacancy. Students should confirm availability with UCSI’s Co-Op Placement Centre.",
      sourceLabel: "UCSI Premier Co-Op — Industry Leadership Programme",
      sourceUrl: "https://apps.ucsiuniversity.edu.my/coop/industry-leadership-programme.html"
    },
    {
      id: "ucsi-maersk-premier-coop",
      title: "Supply Chain and Digital Operations Premier Co-Op Pathway",
      company: "Maersk",
      university: "UCSI University",
      universityShortName: "UCSI",
      opportunityType: "Premier Co-Op Industry Leadership Programme",
      verificationType: "Verified university partner",
      statusLabel: "Applications typically Jan–Jul",
      industry: "Logistics and supply chain",
      relevantStudyAreas: "Business, Supply Chain, Information Technology, Engineering and related programmes",
      location: "Depends on employer placement",
      workMode: "Depends on employer placement",
      duration: "Determined through the UCSI Co-Op placement process",
      applicationTiming: "UCSI states that Industry Leadership Programme applications run from January to July.",
      summary: "Maersk is listed as a UCSI Premier Co-Op Industry Leadership Programme partner. The pathway is designed to expose selected students to industry training, mentorship and possible early-career opportunities.",
      evidence: "Maersk appears on UCSI’s official list of Premier Co-Op Industry Leadership Programme partners.",
      availabilityNote: "The official source confirms the partnership, not a currently open Maersk role.",
      sourceLabel: "UCSI Premier Co-Op — Industry Leadership Programme",
      sourceUrl: "https://apps.ucsiuniversity.edu.my/coop/industry-leadership-programme.html"
    },
    {
      id: "ucsi-accenture-coop-network",
      title: "Technology Consulting Co-Op Placement Network",
      company: "Accenture",
      university: "UCSI University",
      universityShortName: "UCSI",
      opportunityType: "Co-Operative Placement partner network",
      verificationType: "Verified Co-Op network company",
      statusLabel: "Check UCSI myCo-Op",
      industry: "Technology and consulting",
      relevantStudyAreas: "Computer Science, Information Technology, Business, Data and related programmes",
      location: "Depends on available placement",
      workMode: "Depends on available placement",
      duration: "UCSI states that students undertake at least two months of internship each academic year.",
      applicationTiming: "Vacancies are advertised through UCSI’s myCo-Op portal.",
      summary: "Accenture is named by UCSI as one of the global companies in its Co-Operative Placement network.",
      evidence: "UCSI states that its Co-Op programme works with thousands of companies and provides students with at least two months of internship exposure each academic year.",
      availabilityNote: "The official page confirms Accenture’s inclusion in the Co-Op network but does not confirm a currently open vacancy.",
      sourceLabel: "UCSI Industrial Training — Co-Op network",
      sourceUrl: "https://www.ucsiuniversity.edu.my/industrial-training"
    },
    {
      id: "ucsi-deloitte-coop-network",
      title: "Technology and Business Advisory Co-Op Placement Network",
      company: "Deloitte",
      university: "UCSI University",
      universityShortName: "UCSI",
      opportunityType: "Co-Operative Placement partner network",
      verificationType: "Verified Co-Op network company",
      statusLabel: "Check UCSI myCo-Op",
      industry: "Professional services and consulting",
      relevantStudyAreas: "Business, Accounting, Finance, Information Technology, Data and related programmes",
      location: "Depends on available placement",
      workMode: "Depends on available placement",
      duration: "UCSI states that students undertake at least two months of internship each academic year.",
      applicationTiming: "Vacancies are advertised through UCSI’s myCo-Op portal.",
      summary: "Deloitte is named by UCSI as one of the global companies in its Co-Operative Placement network.",
      evidence: "The UCSI official industrial-training page identifies Deloitte as part of its wider university–industry network.",
      availabilityNote: "This record represents a verified company relationship, not a live Deloitte vacancy.",
      sourceLabel: "UCSI Industrial Training — Co-Op network",
      sourceUrl: "https://www.ucsiuniversity.edu.my/industrial-training"
    },
    {
      id: "apu-finterra-internship-partner",
      title: "Blockchain and FinTech Industrial Training Pathway",
      company: "Finterra Technologies",
      university: "Asia Pacific University of Technology & Innovation",
      universityShortName: "APU",
      opportunityType: "Industrial training and internship placement partnership",
      verificationType: "Verified internship partner",
      statusLabel: "Check APU Career Centre",
      industry: "Blockchain, financial technology and software",
      relevantStudyAreas: "Computer Science, Software Engineering, Information Technology, FinTech and related programmes",
      location: "Malaysia",
      workMode: "Depends on available placement",
      duration: "Depends on the placement approved through APU",
      applicationTiming: "Confirm through the APU Career Centre.",
      summary: "APU and Finterra Technologies collaborate on blockchain capability development, industrial training and internship placements.",
      evidence: "The official APU industrial-partners page explicitly states that the partnership includes industrial training and internship placements, programme development, project supervision and research and development.",
      availabilityNote: "The relationship is verified, but the source does not confirm that a vacancy is currently open.",
      sourceLabel: "APU Collaborative Industrial Partners",
      sourceUrl: "https://apu.edu.my/index.php/collaborative-industrial-partners"
    },
    {
      id: "apu-experian-gbs-internship-2026",
      title: "GBS Data and Digital Internship Opportunities",
      company: "Experian Malaysia",
      university: "Asia Pacific University of Technology & Innovation",
      universityShortName: "APU",
      opportunityType: "GBS Internship Fair recruitment pathway",
      verificationType: "2026 internship fair participant",
      statusLabel: "2026 fair participant",
      industry: "Data, technology and global business services",
      relevantStudyAreas: "Data Analytics, Information Technology, Finance, Business and Process Improvement",
      location: "Malaysia",
      workMode: "Depends on employer opportunity",
      duration: "Depends on employer opportunity",
      applicationTiming: "The official event took place on 25 June 2026.",
      summary: "Experian Malaysia participated in the TalentCorp-led GBS Internship Fair 2026 hosted at APU.",
      evidence: "The fair brought together more than 40 GBS employers offering over 500 internships in areas including finance and accounting, IT and digital, data analytics, process improvement and AI-enabled services.",
      availabilityNote: "This confirms participation in the 2026 internship fair. It does not mean an Experian internship is still open today.",
      sourceLabel: "APU GBS Internship Fair 2026",
      sourceUrl: "https://new.apu.edu.my/news/talentcorp-spurs-malaysias-future-talent-pipeline-through-gbs-internship-fair-2026-apu"
    },
    {
      id: "apu-standard-chartered-gbs-2026",
      title: "Banking and Global Business Services Internship Opportunities",
      company: "Standard Chartered Bank",
      university: "Asia Pacific University of Technology & Innovation",
      universityShortName: "APU",
      opportunityType: "GBS Internship Fair recruitment pathway",
      verificationType: "2026 internship fair participant",
      statusLabel: "2026 fair participant",
      industry: "Banking and global business services",
      relevantStudyAreas: "Finance, Accounting, Data Analytics, Information Technology and Business",
      location: "Malaysia",
      workMode: "Depends on employer opportunity",
      duration: "Depends on employer opportunity",
      applicationTiming: "The official event took place on 25 June 2026.",
      summary: "Standard Chartered Bank participated in the TalentCorp-led GBS Internship Fair 2026 hosted at APU.",
      evidence: "The event offered over 500 internship opportunities across finance, accounting, IT, digital operations, analytics and AI-enabled services.",
      availabilityNote: "This confirms recruitment-fair participation, not a currently open Standard Chartered vacancy.",
      sourceLabel: "APU GBS Internship Fair 2026",
      sourceUrl: "https://new.apu.edu.my/news/talentcorp-spurs-malaysias-future-talent-pipeline-through-gbs-internship-fair-2026-apu"
    },
    {
      id: "apu-huawei-career-fair-2026",
      title: "Technology Internship and Graduate Opportunities",
      company: "Huawei",
      university: "Asia Pacific University of Technology & Innovation",
      universityShortName: "APU",
      opportunityType: "Mega Career Fair recruitment pathway",
      verificationType: "2026 career fair participant",
      statusLabel: "2026 fair participant",
      industry: "Telecommunications and digital technology",
      relevantStudyAreas: "Computer Science, Information Technology, Networking, Cybersecurity, Cloud and Engineering",
      location: "Malaysia",
      workMode: "Depends on employer opportunity",
      duration: "Depends on employer opportunity",
      applicationTiming: "Huawei participated in the APU Mega Career Fair held on 7 May 2026.",
      summary: "Huawei was one of the major employers participating in APU’s 2026 Mega Career Fair.",
      evidence: "APU reported more than 120 participating companies and 5,090 internship placements across sectors including telecommunications, AI, cybersecurity, digital technology and engineering.",
      availabilityNote: "The official source confirms Huawei’s participation in the fair, not an individual vacancy that remains open today.",
      sourceLabel: "APU Mega Career Fair 2026",
      sourceUrl: "https://www.apu.edu.my/news/apu-mega-career-fair-2026-connects-future-talent-over-11000-career-internship-opportunities"
    },
    {
      id: "utp-top-glove-eight-month-internship",
      title: "Eight-Month Structured Industrial Internship",
      company: "Top Glove",
      university: "Universiti Teknologi PETRONAS",
      universityShortName: "UTP",
      opportunityType: "Student Industrial Internship Programme",
      verificationType: "Verified structured internship partner",
      statusLabel: "Structured internship",
      industry: "Manufacturing, technology and business operations",
      relevantStudyAreas: "Engineering, Computer Science, Information Technology and Information Systems",
      location: "Malaysia",
      workMode: "Primarily on-site, subject to the confirmed placement",
      duration: "Eight months, according to the UTP–Top Glove partnership announcement",
      applicationTiming: "Confirm through UTP’s Career Development Office or UCareer portal.",
      summary: "Top Glove hosts UTP students through a structured internship programme designed to provide comprehensive industry training.",
      evidence: "UTP states that Top Glove has welcomed its students for eight months of training, including students from Engineering, Computer Science, Information Technology and Information Systems.",
      availabilityNote: "This is a verified internship programme. Current intake availability must be confirmed through UTP.",
      sourceLabel: "UTP–Top Glove partnership announcement",
      sourceUrl: "https://www.utp.edu.my/Pages/Media/Press-Release/2023/UTP-and-Top-Glove-Forge-Partnership-to-Empower-Talent-and-Drive-Research-Advancements-.aspx"
    },
    {
      id: "utp-shell-industry-pathway",
      title: "Shell Ambassador and Pre-Employment Pathway",
      company: "Shell",
      university: "Universiti Teknologi PETRONAS",
      universityShortName: "UTP",
      opportunityType: "Industry collaboration and pre-employment programme",
      verificationType: "Verified industry pathway",
      statusLabel: "Partner pathway",
      industry: "Energy and technology",
      relevantStudyAreas: "Engineering, Computing, Science and Business",
      location: "Depends on programme activity",
      workMode: "Depends on programme activity",
      duration: "Not specified by the official source",
      applicationTiming: "Confirm with UTP Career Development.",
      summary: "UTP lists the Shell Ambassador Programme as an industry collaboration supporting pre-employment programmes and job placement.",
      evidence: "Shell is named in UTP’s official list of university–industry collaboration and partnership programmes.",
      availabilityNote: "This is an industry talent pathway, not confirmation of a currently open Shell internship.",
      sourceLabel: "UTP Career Services — Programmes and Initiatives",
      sourceUrl: "https://www.utp.edu.my/Pages/Students/Student%20Development%20and%20Services/Career%20Services/Programmes-and-Initiatives-Carried-Out.aspx"
    },
    {
      id: "utp-schlumberger-industry-pathway",
      title: "Technical Exposure and Talent Placement Pathway",
      company: "Schlumberger",
      university: "Universiti Teknologi PETRONAS",
      universityShortName: "UTP",
      opportunityType: "Technical exposure and job-placement programme",
      verificationType: "Verified industry pathway",
      statusLabel: "Partner pathway",
      industry: "Energy technology and engineering services",
      relevantStudyAreas: "Engineering, Geoscience, Computer Science and Technology",
      location: "Depends on programme activity",
      workMode: "Depends on programme activity",
      duration: "Not specified by the official source",
      applicationTiming: "Confirm with UTP Career Development.",
      summary: "UTP identifies Schlumberger as an industry collaborator supporting technical exposure programmes and job placement.",
      evidence: "Schlumberger appears on UTP’s official university–industry collaboration list.",
      availabilityNote: "This is a verified collaboration pathway, not a live Schlumberger job advertisement.",
      sourceLabel: "UTP Career Services — Programmes and Initiatives",
      sourceUrl: "https://www.utp.edu.my/Pages/Students/Student%20Development%20and%20Services/Career%20Services/Programmes-and-Initiatives-Carried-Out.aspx"
    },
    {
      id: "utp-huawei-technical-pathway",
      title: "Huawei Technical and Industry Talent Pathway",
      company: "Huawei",
      university: "Universiti Teknologi PETRONAS",
      universityShortName: "UTP",
      opportunityType: "Technical development partnership",
      verificationType: "Verified industry pathway",
      statusLabel: "Partner pathway",
      industry: "Telecommunications and digital technology",
      relevantStudyAreas: "Computer Science, Information Technology, Networking, Cybersecurity and Engineering",
      location: "Depends on programme activity",
      workMode: "Depends on programme activity",
      duration: "Not specified by the official source",
      applicationTiming: "Confirm with UTP Career Development.",
      summary: "UTP lists a Huawei Technical Course as part of its industry collaboration and student career-development initiatives.",
      evidence: "Huawei is named in UTP’s official university–industry partnership programme list.",
      availabilityNote: "This record represents a verified technical and talent-development pathway, not a currently open Huawei vacancy.",
      sourceLabel: "UTP Career Services — Programmes and Initiatives",
      sourceUrl: "https://www.utp.edu.my/Pages/Students/Student%20Development%20and%20Services/Career%20Services/Programmes-and-Initiatives-Carried-Out.aspx"
    }
  ];

  function universityCoopActions(relationships) {
    return `<button class="secondary-action" data-new-general-coop type="button">New general partnership message</button>
      ${state.universityCoopFormOpen ? `<form class="panel" data-general-coop-form><h3>General partnership message</h3><label>Company<select name="companyId" required><option value="">Select company</option>${companyOptions(relationships)}</select></label><label>Subject<input name="subject" required></label><label>Message<textarea name="description" required></textarea></label><button class="primary-action" type="submit">Send message</button></form>` : ""}`;
  }

  function universityTabs() {
    return `<div class="compact-actions-row connected-tabs">${[["opportunities","Partner opportunities"],["conversations","Employer conversations"]].map(([id, label]) => `<button class="${state.universityView === id ? "primary-action" : "secondary-action"}" data-university-partner-view="${id}" type="button">${label}</button>`).join("")}</div>`;
  }
  function universityOpportunityCard(item, selectedId) {
    try {
      if (!item || typeof item !== "object") return "";
      const isExpanded = item.id === selectedId;
      const typeLabel = item.opportunityType || item.verificationType || "Verified partner";
      const statusText = item.statusLabel || item.status || "Check official portal";
      return `<div class="university-opportunity-accordion-card${isExpanded ? " is-expanded is-selected" : ""}" data-university-opportunity-card="${safe(item.id || "")}">
        <button class="university-student-card opportunity-accordion-header${isExpanded ? " is-selected" : ""}" data-university-opportunity="${safe(item.id || "")}" type="button" aria-expanded="${isExpanded ? "true" : "false"}" aria-controls="opportunity-detail-${safe(item.id || "")}">
          <div class="card-head" style="display:flex; justify-content:space-between; align-items:flex-start; width:100%;">
            <div>
              <span class="badge secondary-badge">${safe(item.universityShortName || "Partner")}</span> · <span style="font-size:0.78rem; font-weight:700; color:var(--muted); text-transform:uppercase;">${safe(typeLabel)}</span>
              <h3 style="margin-top:4px; font-size:1.05rem; font-weight:700;">${safe(item.title || "Untitled Opportunity")}</h3>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <strong class="status-badge">${safe(statusText)}</strong>
              <svg class="accordion-chevron" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" aria-hidden="true" style="transition: transform 0.2s ease; transform: ${isExpanded ? "rotate(180deg)" : "rotate(0deg)"}; color: var(--muted, #6e7280);"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
            </div>
          </div>
          <p style="margin-top:6px; font-size:0.92rem;"><strong>${safe(item.company || item.companyName || "")}</strong></p>
          <p style="font-size:0.85rem; color:var(--muted, #6e7280); margin-top:2px;">
            ${safe(item.industry || item.careerField || "Industry")}${item.duration ? ` · ${safe(item.duration)}` : ""}${item.location ? ` · ${safe(item.location)}` : ""}
          </p>
        </button>
        ${isExpanded ? `<div id="opportunity-detail-${safe(item.id || "")}" class="opportunity-accordion-body">${universityOpportunityDetail(item)}</div>` : ""}
      </div>`;
    } catch {
      return "";
    }
  }
  function renderOpportunityContactComposer(item) {
    if (!item) return "";
    const draft = state.contactDraft || {};
    const attachments = state.selectedContactAttachments instanceof Set ? state.selectedContactAttachments : new Set();
    const hasCard = attachments.has("card");
    const hasCv = attachments.has("cv");
    const isSubmitting = state.contactSubmitState === "submitting";
    const companyName = item.company || item.companyName || "Partner Company";
    const title = item.title || "Pathway";

    const defaultSubject = `Student referral enquiry — ${title}`;
    const defaultMessage = `Hello ${companyName} team,\n\nWe would like to discuss a potential student referral for the ${title} pathway. Please let us know the current availability, expected internship dates and candidate requirements.\n\nKind regards,\nUniversity Career Services`;

    const subjectValue = draft.subject !== undefined ? draft.subject : defaultSubject;
    const messageValue = draft.message !== undefined ? draft.message : defaultMessage;

    const attachmentSummary = [];
    if (hasCard) attachmentSummary.push("student profile");
    if (hasCv) attachmentSummary.push("student CV");

    return `<hr class="card-divider" style="margin:16px 0; border:0; border-top:1px solid var(--border-color, #e2e8f0);" />
      <form class="panel opportunity-contact-composer" data-submit-contact-employer="${safe(item.id || "")}">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">Contact Employer</p>
            <h3>Enquire with ${safe(companyName)}</h3>
            <p class="panel-note">Send a direct referral enquiry regarding ${safe(title)}.</p>
          </div>
        </div>
        <label>Subject<input name="subject" value="${safe(subjectValue)}" required></label>
        <label>Message<textarea name="message" rows="5" required>${safe(messageValue)}</textarea></label>
        <div class="attachment-toggle-group" style="margin:12px 0;">
          <p class="panel-note" style="margin-bottom:6px;">Attach student credentials (optional):</p>
          <div class="compact-actions-row">
            <button class="${hasCard ? "primary-action" : "secondary-action"}" data-contact-toggle-attachment="card" type="button">${hasCard ? "✓ student profile attached" : "+ Attach student profile"}</button>
            <button class="${hasCv ? "primary-action" : "secondary-action"}" data-contact-toggle-attachment="cv" type="button">${hasCv ? "✓ student CV attached" : "+ Attach student CV"}</button>
          </div>
          ${attachmentSummary.length ? `<p class="save-message" style="margin-top:6px;">Attached: ${safe(attachmentSummary.join(" and "))}</p>` : ""}
        </div>
        ${state.contactError ? `<p class="save-message" data-tone="error" role="alert">${safe(state.contactError)}</p>` : ""}
        <div class="compact-actions-row">
          <button class="primary-action" type="submit"${isSubmitting ? " disabled" : ""}>${isSubmitting ? "Sending..." : "Send enquiry to employer"}</button>
          <button class="secondary-action" data-contact-cancel type="button"${isSubmitting ? " disabled" : ""}>Cancel</button>
        </div>
      </form>`;
  }

  function renderOpportunityContactSuccess() {
    const threadId = state.universityOpportunityContactThreadId;
    return `<div class="save-message panel" style="margin-top:16px; background:var(--surface-color-subtle, #f8fafc); padding:12px 16px; border-radius:6px;" role="status">
      <p><strong>Enquiry sent successfully.</strong> A new Employer conversation thread has been created.</p>
      ${threadId ? `<button class="primary-action" data-university-view-created-thread="${safe(threadId)}" type="button" style="margin-top:8px;">View conversation in Employer conversations tab</button>` : ""}
    </div>`;
  }

  function opportunityRecommendationNote(item) {
    return `I recommend reviewing ${item.title} with ${item.company || item.companyName}. ${item.applicationTiming || "Confirm current availability through the official source."}`;
  }

  function renderOpportunityShareComposer(item) {
    const isSubmitting = state.opportunityShareSubmitState === "submitting";
    const note = state.opportunityShareDraft || opportunityRecommendationNote(item);
    return `<form class="panel opportunity-share-composer" data-share-opportunity-form="${safe(item.id || "")}" style="margin-top:12px;">
      <h4>Share with student</h4>
      <label>Student<select name="studentId" required><option value="demo-ucsi-aisha-rahman">Aisha Rahman</option></select></label>
      <label>Optional note<textarea name="note">${safe(note)}</textarea></label>
      ${state.opportunityShareError ? `<p class="save-message" data-tone="error" role="alert">${safe(state.opportunityShareError)}</p>` : ""}
      <div class="compact-actions-row">
        <button class="primary-action" type="submit"${isSubmitting ? " disabled" : ""}>${isSubmitting ? "Sending..." : "Send recommendation"}</button>
        <button class="secondary-action" data-share-opportunity-cancel type="button"${isSubmitting ? " disabled" : ""}>Cancel</button>
      </div>
    </form>`;
  }

  function universityOpportunityDetail(item) {
    try {
      if (!item || typeof item !== "object") return '<div class="empty-state">Select an opportunity to view full details.</div>';
      const sourceLabelText = item.sourceLabel || "Official Portal";
      const isComposerOpen = state.activeOpportunityContactId === item.id;
      const isSentSuccess = state.universityOpportunityContactSentId === item.id;
      const isShareOpen = state.activeOpportunityShareId === item.id;
      const isShareSent = state.opportunityShareSentId === item.id;

      return `<section class="panel opportunity-detail-panel">
        <div class="card-head">
          <div>
            <span class="badge secondary-badge">${safe(item.universityShortName || "Partner")} · ${safe(item.university || item.universityName || "University")}</span>
            <h3>${safe(item.title || "Untitled Opportunity")}</h3>
          </div>
          <strong class="status-badge">${safe(item.statusLabel || item.status || "Partner pathway")}</strong>
        </div>
        <p class="company-heading"><strong>${safe(item.company || item.companyName || "")}</strong></p>
        <p class="opportunity-summary">${safe(item.summary || item.description || "")}</p>
        <div class="structured-metadata-grid" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px; margin: 12px 0;">
          ${item.opportunityType ? `<p><strong>Opportunity type:</strong> ${safe(item.opportunityType)}</p>` : ""}
          ${item.industry ? `<p><strong>Industry:</strong> ${safe(item.industry)}</p>` : ""}
          ${item.relevantStudyAreas ? `<p><strong>Relevant study areas:</strong> ${safe(item.relevantStudyAreas)}</p>` : ""}
          ${item.location ? `<p><strong>Location:</strong> ${safe(item.location)}</p>` : ""}
          ${item.workMode ? `<p><strong>Work mode:</strong> ${safe(item.workMode)}</p>` : ""}
          ${item.duration ? `<p><strong>Duration:</strong> ${safe(item.duration)}</p>` : ""}
          ${item.applicationTiming ? `<p><strong>Application timing:</strong> ${safe(item.applicationTiming)}</p>` : ""}
        </div>
        <div class="compact-actions-row" style="margin-top:16px;">
          ${item.sourceUrl ? `<a class="secondary-action" href="${safe(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">View official source (${safe(sourceLabelText)})</a>` : ""}
          <button class="primary-action" data-contact-opportunity-employer="${safe(item.id || "")}" type="button">Contact employer</button>
          <button class="secondary-action" data-share-opportunity-student="${safe(item.id || "")}" type="button">Share with student</button>
        </div>
        ${isComposerOpen ? renderOpportunityContactComposer(item) : ""}
        ${isSentSuccess ? renderOpportunityContactSuccess() : ""}
        ${isShareOpen ? renderOpportunityShareComposer(item) : ""}
        ${isShareSent ? '<p class="save-message" role="status">Recommendation sent to Aisha Rahman.</p>' : ""}
      </section>`;
    } catch {
      return '<div class="empty-state">Select an opportunity to view full details.</div>';
    }
  }
  async function renderUniversity(root) {
    root.innerHTML = `<section class="university-opportunity-workspace">
      <div class="panel-heading">
        <div>
          <h2>Internship Opportunities</h2>
          <p class="panel-note">Review verified university–industry partners, structured internship programmes and recent recruitment pathways.</p>
          <p class="panel-note subtle-note" style="font-size:0.85rem; opacity:0.85; margin-top:2px;">Availability may change. Confirm current vacancies through the official university or employer portal.</p>
        </div>
      </div>
      ${universityTabs()}
      <p class="save-message" data-partner-status role="status"></p>
      <div data-university-partner-content></div>
    </section>`;
    const content = root.querySelector("[data-university-partner-content]");
    const scope = "partner:university";
    const token = window.CareerOSDataLoader.begin(scope);
    window.CareerOSDataLoader.renderState(content, "loading", {loadingText:state.universityView === "conversations" ? "Loading employer conversations..." : "Loading opportunities...", retryKey:"university-partners"});
    try {
      if (state.universityView === "conversations") {
        const [threadsResult, partnersResult] = await Promise.all([
          api(universityHeaders(), "/api/workflows/university-coop"),
          api(universityHeaders(), "/api/workflows/university-partners"),
        ]);
        if (!window.CareerOSDataLoader.isCurrent(scope, token)) return;
        const threads = threadsResult.threads || [];
        if (state.universityCoopThreadId && !threads.some((row) => row.id === state.universityCoopThreadId)) state.universityCoopThreadId = "";
        const selected = state.universityCoopThreadId ? (await api(universityHeaders(), `/api/workflows/university-coop/${encodeURIComponent(state.universityCoopThreadId)}`, {force:true})).thread : null;
        state.universityCoopDetail=selected;
        content.innerHTML = `${universityCoopActions((partnersResult.relationships || []).filter((row) => row.universityId === "ucsi"))}${coopMailbox(threads, selected, "university")}`;
        window.CareerOSDataLoader.renderState(content, "ready");
        return;
      }
      const opportunityRows = (typeof window !== "undefined" && Array.isArray(window.VERIFIED_INTERNSHIP_OPPORTUNITIES) && window.VERIFIED_INTERNSHIP_OPPORTUNITIES.length > 0)
        ? window.VERIFIED_INTERNSHIP_OPPORTUNITIES
        : (VERIFIED_INTERNSHIP_OPPORTUNITIES || []);
      if (!window.CareerOSDataLoader.isCurrent(scope, token)) return;
      if (state.universityOpportunityId === undefined) {
        state.universityOpportunityId = opportunityRows[0]?.id || null;
      } else if (state.universityOpportunityId && !opportunityRows.some((row) => row.id === state.universityOpportunityId)) {
        state.universityOpportunityId = null;
      }
      content.innerHTML = `<div class="university-opportunity-accordion-list">${opportunityRows.map((row) => universityOpportunityCard(row, state.universityOpportunityId)).join("") || '<div class="empty-state">No data available yet.</div>'}</div>`;
      window.CareerOSDataLoader.renderState(content, opportunityRows.length ? "ready" : "empty");
    } catch (error) {
      if (window.CareerOSDataLoader.isCurrent(scope, token)) window.CareerOSDataLoader.renderState(content, "error", {retryKey:"university-partners"});
    }
  }

  function verifiedCompanyOptions() {
    const rows = window.CAREEROS_UNIVERSITY_EMPLOYER_NETWORK || [];
    return [...new Map(rows.map((row) => [String(row.companyName || "").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),row.companyName])).entries()].sort((a,b) => a[1].localeCompare(b[1]));
  }
  function opportunityForm(relationship, opportunity) {
    const value = (key, fallback = "") => opportunity?.[key] ?? fallback;
    return `<form class="panel" data-partner-opportunity-form><h3>${opportunity ? "Edit Demo opportunity" : "Create fictional Demo opportunity"}</h3><p>${relationship ? `Linked to verified ${safe(relationship.universityName)} relationship.` : "Select a verified relationship."}</p>${demoLabel()}
      <label>Title<input name="title" value="${safe(value("title","Software Engineering Co-op Intern"))}" required></label>
      <label>Description<textarea name="description" required>${safe(value("description","Build and test a fictional student-facing product feature."))}</textarea></label>
      <div class="form-grid"><label>Career field<input name="careerField" value="${safe(value("careerField","Software Engineering"))}" required></label><label>Location<input name="location" value="${safe(value("location","Kuala Lumpur"))}" required></label><label>Work mode<select name="workMode">${["Hybrid","On-site","Remote"].map((mode) => `<option${value("workMode","Hybrid") === mode ? " selected" : ""}>${mode}</option>`).join("")}</select></label><label>Duration<input name="internshipDuration" value="${safe(value("internshipDuration","12 weeks"))}" required></label><label>Start period<input name="startPeriod" value="${safe(value("startPeriod","June 2027"))}" required></label><label>Application deadline<input name="applicationDeadline" type="date" value="${safe(value("applicationDeadline","2027-03-31"))}" required></label><label>Capacity<input name="capacity" type="number" min="1" value="${safe(value("capacity",2))}"></label></div>
      <label>Required skills<input name="requiredSkills" value="${safe((value("requiredSkills",["JavaScript","SQL"]) || []).join(", "))}" required></label><label>Preferred courses or preparation<input name="preferredCourses" value="${safe((value("preferredCourses",["Software Engineering","Database Systems"]) || []).join(", "))}"></label>
      <button class="primary-action" type="submit"${relationship ? "" : " disabled"}>${opportunity ? "Save changes" : "Save Draft"}</button>${opportunity ? '<button class="text-action" data-cancel-opportunity-edit type="button">Cancel edit</button>' : ""}</form>`;
  }
  function statusActions(opportunity) {
    if (!opportunity) return "";
    const actions = opportunity.status === "Draft" ? [["Open","Publish"]] : opportunity.status === "Open" ? [["Paused","Pause"],["Closed","Close"]] : opportunity.status === "Paused" ? [["Open","Reopen"],["Closed","Close"]] : [];
    return `<div class="compact-actions-row">${actions.map(([status,label]) => `<button class="secondary-action" data-employer-opportunity-status="${safe(status)}" data-opportunity-id="${safe(opportunity.id)}" type="button">${label}</button>`).join("")}${opportunity.status === "Open" ? `<button class="text-action" data-share-partner-opportunity="${safe(opportunity.id)}" type="button">Share with linked university</button>` : ""}<button class="text-action" data-edit-partner-opportunity="${safe(opportunity.id)}" type="button">Edit</button></div>`;
  }
  async function renderEmployer(root) {
    root.innerHTML = `${employerCoopTabs()}<p class="save-message" data-partner-status role="status"></p><div data-employer-partner-content></div>`;
    const content = root.querySelector("[data-employer-partner-content]");
    if(state.employerCoopTab==="message"){content.innerHTML=employerNewMessageForm();window.CareerOSDataLoader.renderState(content,"ready");return;}
    const scope="partner:employer";
    const token=window.CareerOSDataLoader.begin(scope);
    window.CareerOSDataLoader.renderState(content, "loading", {loadingText:"Loading university conversations...", retryKey:"employer-partners"});
    const threadResult = await api(employerHeaders(), "/api/workflows/university-coop");
    if(!window.CareerOSDataLoader.isCurrent(scope,token))return;
    const threads = threadResult.threads || [];
    if (state.employerCoopThreadId && !threads.some((row) => row.id === state.employerCoopThreadId)) state.employerCoopThreadId = "";
    const selected = state.employerCoopThreadId ? (await api(employerHeaders(), `/api/workflows/university-coop/${encodeURIComponent(state.employerCoopThreadId)}`, {force:true})).thread : null;
    if(!window.CareerOSDataLoader.isCurrent(scope,token))return;
    state.employerCoopDetail=selected;
    content.innerHTML = coopMailbox(threads, selected, "employer");
    window.CareerOSDataLoader.renderState(content, "ready");
  }

  function formData(form) {
    const data = new FormData(form);
    return Object.fromEntries(data.entries());
  }
  const split = (value) => [...new Set(String(value || "").split(/[,\n]/).map((item) => item.trim()).filter(Boolean))];
  function rerenderFor(element) {
    const candidate = element.closest("#connectedMarketplaceWorkspace"); if (candidate) return renderCandidate(candidate);
    const university = element.closest("#universityGuidanceApp"); if (university) return renderUniversity(university);
    const employer = element.closest("[data-employer-module]"); if (employer) return renderEmployer(employer);
    return Promise.resolve();
  }
  function openAdvisorRequest(item, isLiveRole = false) {
    const companyName = item.companyName || "Company";
    const title = item.title || `${companyName} student opportunities`;
    window.CareerOSModuleNavigation?.select?.("candidate", "career-services", "push");
    window.CareerOSGuidanceExtensions?.prefillConsultation?.({
      type:"Company or opportunity recommendation",
      title:`Question about ${title}`,
      question:`Could you advise me on preparing to contact ${companyName} about this ${isLiveRole ? "opportunity" : "internship pathway"}?`,
      notes:"",
      opportunityContext:{opportunityId:item.id,opportunityTitle:title,companyId:item.companyId,companyName,sourceUrl:item.sourceUrl || item.originalUrl || ""},
    });
  }

  document.addEventListener("submit", (event) => {
    const shareOpportunityForm = event.target.closest("[data-share-opportunity-form]");
    if (shareOpportunityForm) {
      event.preventDefault();
      const opportunityId = shareOpportunityForm.dataset.shareOpportunityForm;
      const opportunityCatalog = (typeof window !== "undefined" && Array.isArray(window.VERIFIED_INTERNSHIP_OPPORTUNITIES) && window.VERIFIED_INTERNSHIP_OPPORTUNITIES.length > 0) ? window.VERIFIED_INTERNSHIP_OPPORTUNITIES : (VERIFIED_INTERNSHIP_OPPORTUNITIES || []);
      const item = opportunityCatalog.find((row) => row.id === opportunityId);
      const note = shareOpportunityForm.elements.note.value.trim();
      if (!item || typeof window.CareerOSSupportTickets?.createUniversityMessage !== "function") {
        state.opportunityShareError = "We couldn't send this recommendation. Try again.";
        renderUniversity(shareOpportunityForm.closest("#universityGuidanceApp"));
        return;
      }
      state.opportunityShareDraft = note;
      state.opportunityShareSubmitState = "submitting";
      state.opportunityShareError = "";
      renderUniversity(shareOpportunityForm.closest("#universityGuidanceApp"));
      const university = item.university || item.universityName || "UCSI University";
      const employer = item.company || item.companyName || "Partner employer";
      const companyId = item.companyId || employer.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      once(`share-opportunity-${opportunityId}`,shareOpportunityForm.querySelector('[type="submit"]'),async()=>{
        await window.CareerOSSupportTickets.createUniversityMessage({
          type:"partner_opportunity_recommendation",
          studentId:shareOpportunityForm.elements.studentId.value,
          opportunityId:item.id,
          senderRole:"Placement Coordinator",
          senderName:"Placement Coordinator",
          subject:`${university} partner opportunity recommendation`,
          title:item.title,
          employer,
          companyId,
          university,
          message:note,
          location:item.location || "",
          workMode:item.workMode || "",
          applicationTiming:item.applicationTiming || "",
          sourceUrl:item.sourceUrl || "",
          status:"Staff replied",
        });
        state.opportunityShareSubmitState = "idle";
        state.activeOpportunityShareId = "";
        state.opportunityShareDraft = "";
        state.opportunityShareSentId = opportunityId;
        await renderUniversity(shareOpportunityForm.closest("#universityGuidanceApp"));
      }).catch((error)=>{
        state.opportunityShareSubmitState = "idle";
        state.opportunityShareError = "We couldn't send this recommendation. Try again.";
        renderUniversity(shareOpportunityForm.closest("#universityGuidanceApp"));
      });
      return;
    }
    const submitContactEmployerForm = event.target.closest("[data-submit-contact-employer]");
    if (submitContactEmployerForm) {
      event.preventDefault();
      const oppId = submitContactEmployerForm.dataset.submitContactEmployer;
      const opportunityCatalog = (typeof window !== "undefined" && Array.isArray(window.VERIFIED_INTERNSHIP_OPPORTUNITIES) && window.VERIFIED_INTERNSHIP_OPPORTUNITIES.length > 0) ? window.VERIFIED_INTERNSHIP_OPPORTUNITIES : (VERIFIED_INTERNSHIP_OPPORTUNITIES || []);
      const item = opportunityCatalog.find((row) => row.id === oppId);
      const subject = submitContactEmployerForm.elements.subject.value.trim();
      const message = submitContactEmployerForm.elements.message.value.trim();

      if (!subject || !message) {
        state.contactError = "Subject and message are required.";
        renderUniversity(submitContactEmployerForm.closest("#universityGuidanceApp"));
        return;
      }

      state.contactError = "";
      state.contactSubmitState = "submitting";
      renderUniversity(submitContactEmployerForm.closest("#universityGuidanceApp"));

      const companyId = item?.companyId || (item?.company || "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const companyName = item?.company || item?.companyName || "Partner Company";
      const university = catalogUniversities().find((item) => item.id === state.universityId) || { id: "ucsi", name: "UCSI University" };

      const input = {
        companyId: companyId,
        companyName: companyName,
        recipientUniversityIds: [university.id],
        recipientUniversityNames: [university.name],
        threadType: "industry_collaboration",
        category: "Industry collaboration",
        subject: subject,
        roleTitle: item?.title || "Internship Pathway",
        requestedStudentCount: 1,
        intakePeriod: "",
        location: item?.location || "",
        workMode: item?.workMode || "",
        requestedSkills: [],
        message: message,
        description: message,
        shareCandidateCard: state.selectedContactAttachments.has("card"),
        shareCv: state.selectedContactAttachments.has("cv")
      };

      once(`contact-submit-${oppId}`, submitContactEmployerForm.querySelector('[type="submit"]'), async () => {
        const result = await post(universityHeaders(), "/api/workflows/university-coop", input);
        state.contactSubmitState = "idle";
        state.activeOpportunityContactId = "";
        state.contactDraft = null;
        state.selectedContactAttachments.clear();
        state.universityOpportunityContactSentId = oppId;
        state.universityOpportunityContactThreadId = result.thread?.id || "";
        await renderUniversity(submitContactEmployerForm.closest("#universityGuidanceApp"));
      }).catch((error) => {
        state.contactSubmitState = "idle";
        state.contactError = error.message || "Failed to send message.";
        renderUniversity(submitContactEmployerForm.closest("#universityGuidanceApp"));
      });
      return;
    }
    const coopRequestForm = event.target.closest("[data-coop-request-form]");
    if (coopRequestForm) {
      event.preventDefault();
      once("coop-request",coopRequestForm.querySelector('[type="submit"]'),async()=>{const input=formData(coopRequestForm);const universities=catalogUniversities().filter((university)=>state.employerRecipientUniversityIds.has(university.id));if(!universities.length)throw Error("Select at least one recipient university.");input.recipientUniversityIds=universities.map((university)=>university.id);input.recipientUniversityNames=universities.map((university)=>university.name);input.category=coopRequestForm.elements.threadType.selectedOptions[0]?.textContent||coopTypeLabel(input.threadType);input.requestedSkills=split(input.requestedSkills);input.message=input.description;const result=await post(employerHeaders(),"/api/workflows/university-coop",input);state.employerCoopTab="inbox";state.employerCoopThreadId=result.thread?.id||"";await renderEmployer(coopRequestForm.closest("[data-employer-module]"));}).catch((error)=>setStatus(coopRequestForm.closest("[data-employer-module]"),error.message,"error"));
      return;
    }
    const generalCoopForm = event.target.closest("[data-general-coop-form]");
    if (generalCoopForm) {
      event.preventDefault();
      once("general-coop",generalCoopForm.querySelector('[type="submit"]'),async()=>{const input=formData(generalCoopForm);const university=catalogUniversities().find((item)=>item.id===state.universityId)||{id:"ucsi",name:"UCSI University"};Object.assign(input,{recipientUniversityIds:[university.id],recipientUniversityNames:[university.name],threadType:"general_enquiry",category:"General enquiry",roleTitle:"General partnership",requestedStudentCount:0,intakePeriod:"",location:"",workMode:"",requestedSkills:[],message:input.description});await post(universityHeaders(),"/api/workflows/university-coop",input);state.universityCoopFormOpen=false;await renderUniversity(generalCoopForm.closest("#universityGuidanceApp"));}).catch((error)=>setStatus(generalCoopForm.closest("#universityGuidanceApp"),error.message,"error"));
      return;
    }
    const coopReplyForm = event.target.closest("[data-coop-reply]");
    if (coopReplyForm) {
      event.preventDefault();
      const headers=coopReplyForm.dataset.coopRole==="employer"?employerHeaders():universityHeaders();
      once(`coop-reply-${coopReplyForm.dataset.coopReply}`,coopReplyForm.querySelector('[type="submit"]'),async()=>{await post(headers,`/api/workflows/university-coop/${encodeURIComponent(coopReplyForm.dataset.coopReply)}/messages`,{body:formData(coopReplyForm).body});await rerenderFor(coopReplyForm);}).catch((error)=>setStatus(coopReplyForm.closest("[data-employer-module], #universityGuidanceApp"),error.message,"error"));
      return;
    }
    const messageCandidateForm = event.target.closest("[data-coop-message-candidate]");
    if (messageCandidateForm) {
      event.preventDefault();
      once(`coop-message-candidate-${messageCandidateForm.dataset.coopMessageCandidate}`,messageCandidateForm.querySelector('[type="submit"]'),async()=>{await post(employerHeaders(),`/api/workflows/university-coop/${encodeURIComponent(messageCandidateForm.dataset.coopMessageCandidate)}/message-candidate`,{body:formData(messageCandidateForm).body});closeCandidateModal();setStatus(document.querySelector('[data-employer-module="university-partnerships"]'),"Private Candidate conversation created. No application was created.");}).catch((error)=>setStatus(document.querySelector('[data-employer-module="university-partnerships"]'),error.message,"error"));
      return;
    }
    const opportunityFormElement = event.target.closest("[data-partner-opportunity-form]");
    if (opportunityFormElement) {
      event.preventDefault();
      once("employer-opportunity",opportunityFormElement.querySelector('[type="submit"]'),async()=>{const input=formData(opportunityFormElement);input.requiredSkills=split(input.requiredSkills);input.preferredCourses=split(input.preferredCourses);input.capacity=input.capacity?Number(input.capacity):null;if(state.employerEditing&&state.employerOpportunityId)await patch(employerHeaders(),`/api/workflows/partner-opportunities/${encodeURIComponent(state.employerOpportunityId)}`,input);else await post(employerHeaders(),"/api/workflows/partner-opportunities",{...input,verifiedRelationshipId:state.employerRelationshipId,status:"Draft"});state.employerEditing=false;await rerenderFor(opportunityFormElement);}).catch((error)=>setStatus(opportunityFormElement.closest("[data-employer-module]"),error.message,"error"));
      return;
    }
    const recommendationForm = event.target.closest("[data-partner-recommendation-form]");
    if (recommendationForm) {
      event.preventDefault();
      once("university-recommendation",recommendationForm.querySelector('[type="submit"]'),async()=>{const input=formData(recommendationForm);input.inviteToApply=recommendationForm.elements.inviteToApply.checked;await post(universityHeaders(),`/api/workflows/partner-opportunities/${encodeURIComponent(state.universityOpportunityId)}/recommendations`,input);await rerenderFor(recommendationForm);}).catch((error)=>setStatus(recommendationForm.closest("#universityGuidanceApp"),error.message,"error"));
    }
  });
  document.addEventListener("change", (event) => {
    if(event.target.matches("[data-recipient-university]")){event.target.checked?state.employerRecipientUniversityIds.add(event.target.value):state.employerRecipientUniversityIds.delete(event.target.value);refreshRecipientPicker(event.target.closest("[data-coop-request-form]"));return;}
    if (event.target.matches("[data-university-partner-context]")) { state.universityId=event.target.value;state.universityRelationshipId="";state.universityOpportunityId="";renderUniversity(event.target.closest("#universityGuidanceApp")); }
    if (event.target.matches("[data-employer-partner-company]")) { state.employerCompanyId=event.target.value;state.employerRelationshipId="";state.employerOpportunityId="";state.employerEditing=false;renderEmployer(event.target.closest("[data-employer-module]")); }
    if (event.target.matches("[data-coop-status]")) { const root=event.target.closest("#universityGuidanceApp");once(`coop-status-${event.target.dataset.coopStatus}`,event.target,async()=>{await patch(universityHeaders(),`/api/workflows/university-coop/${encodeURIComponent(event.target.dataset.coopStatus)}`,{status:event.target.value});await renderUniversity(root);}).catch((error)=>setStatus(root,error.message,"error")); }
  });
  document.addEventListener("click", (event) => {
    const statusTrigger = event.target.closest("[data-coop-status-trigger]");
    if (statusTrigger) {
      const container = statusTrigger.closest("[data-coop-status-custom]");
      const menu = container?.querySelector(".coop-status-menu");
      const isOpen = menu && !menu.hidden;

      document.querySelectorAll(".coop-status-menu").forEach((m) => {
        m.hidden = true;
        const trig = m.closest("[data-coop-status-custom]")?.querySelector("[data-coop-status-trigger]");
        if (trig) trig.setAttribute("aria-expanded", "false");
      });

      if (menu && !isOpen) {
        menu.hidden = false;
        statusTrigger.setAttribute("aria-expanded", "true");
        const selectedOpt = menu.querySelector(".coop-status-option.is-selected") || menu.querySelector(".coop-status-option");
        selectedOpt?.focus();
      }
      return;
    }

    const statusOptionBtn = event.target.closest("[data-coop-status-value]");
    if (statusOptionBtn) {
      const container = statusOptionBtn.closest("[data-coop-status-custom]");
      const hiddenSelect = container?.querySelector("[data-coop-status]");
      const val = statusOptionBtn.dataset.coopStatusValue;

      const menu = container?.querySelector(".coop-status-menu");
      if (menu) {
        menu.hidden = true;
        const trig = container?.querySelector("[data-coop-status-trigger]");
        if (trig) trig.setAttribute("aria-expanded", "false");
      }

      if (hiddenSelect && hiddenSelect.value !== val) {
        hiddenSelect.value = val;
        hiddenSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return;
    }

    if (!event.target.closest("[data-coop-status-custom]")) {
      document.querySelectorAll(".coop-status-menu").forEach((m) => {
        m.hidden = true;
        const trig = m.closest("[data-coop-status-custom]")?.querySelector("[data-coop-status-trigger]");
        if (trig) trig.setAttribute("aria-expanded", "false");
      });
    }

    if(event.target.matches("[data-close-candidate-modal]")){closeCandidateModal();return;}
    const button = event.target.closest("button"); if (!button) return;
    const retry = button.dataset.loaderRetry;
    if (retry === "candidate-partners") { renderCandidate(button.closest("#connectedMarketplaceWorkspace")); return; }
    if (retry === "university-partners") { renderUniversity(button.closest("#universityGuidanceApp")); return; }
    if (retry === "employer-partners") { renderEmployer(button.closest("[data-employer-module]")); return; }
    if (button.matches("[data-contact-opportunity-employer]")) {
      state.activeOpportunityContactId = button.dataset.contactOpportunityEmployer;
      state.activeOpportunityShareId = "";
      state.contactError = "";
      state.universityOpportunityContactSentId = "";
      state.universityOpportunityContactThreadId = "";
      state.contactDraft = null;
      state.selectedContactAttachments = new Set();
      renderUniversity(button.closest("#universityGuidanceApp"));
      return;
    }
    if (button.matches("[data-share-opportunity-student]")) {
      const opportunityId = button.dataset.shareOpportunityStudent;
      const opportunityCatalog = (typeof window !== "undefined" && Array.isArray(window.VERIFIED_INTERNSHIP_OPPORTUNITIES) && window.VERIFIED_INTERNSHIP_OPPORTUNITIES.length > 0) ? window.VERIFIED_INTERNSHIP_OPPORTUNITIES : (VERIFIED_INTERNSHIP_OPPORTUNITIES || []);
      const item = opportunityCatalog.find((row) => row.id === opportunityId);
      state.activeOpportunityShareId = opportunityId;
      state.activeOpportunityContactId = "";
      state.opportunityShareDraft = item ? opportunityRecommendationNote(item) : "";
      state.opportunityShareError = "";
      state.opportunityShareSentId = "";
      renderUniversity(button.closest("#universityGuidanceApp"));
      return;
    }
    if (button.matches("[data-share-opportunity-cancel]")) {
      state.activeOpportunityShareId = "";
      state.opportunityShareDraft = "";
      state.opportunityShareError = "";
      renderUniversity(button.closest("#universityGuidanceApp"));
      return;
    }
    if (button.matches("[data-contact-toggle-attachment]")) {
      const key = button.dataset.contactToggleAttachment;
      const form = button.closest("form");
      if (form) {
        state.contactDraft = { subject: form.elements.subject.value, message: form.elements.message.value };
      }
      if (state.selectedContactAttachments.has(key)) {
        state.selectedContactAttachments.delete(key);
      } else {
        state.selectedContactAttachments.add(key);
      }
      renderUniversity(button.closest("#universityGuidanceApp"));
      return;
    }
    if (button.matches("[data-contact-cancel]")) {
      state.activeOpportunityContactId = "";
      state.contactDraft = null;
      state.selectedContactAttachments.clear();
      state.contactError = "";
      renderUniversity(button.closest("#universityGuidanceApp"));
      return;
    }
    if (button.matches("[data-university-view-created-thread]")) {
      const threadId = button.dataset.universityViewCreatedThread;
      state.universityView = "conversations";
      state.universityCoopThreadId = threadId;
      state.universityOpportunityContactSentId = "";
      state.universityOpportunityContactThreadId = "";
      renderUniversity(button.closest("#universityGuidanceApp"));
      return;
    }
    if(button.matches("[data-employer-coop-tab]")){state.employerCoopTab=button.dataset.employerCoopTab;renderEmployer(button.closest("[data-employer-module]"));return;}
    if(button.matches("[data-select-all-universities]")){const form=button.closest("[data-coop-request-form]");state.employerRecipientUniversityIds=new Set(catalogUniversities().map((university)=>university.id));form.querySelectorAll("[data-recipient-university]").forEach((checkbox)=>{checkbox.checked=true;});refreshRecipientPicker(form);return;}
    if(button.matches("[data-clear-universities]")){const form=button.closest("[data-coop-request-form]");state.employerRecipientUniversityIds.clear();form.querySelectorAll("[data-recipient-university]").forEach((checkbox)=>{checkbox.checked=false;});refreshRecipientPicker(form);return;}
    if(button.matches("[data-open-candidate-card]")){const role=button.dataset.candidateCardRole;openCandidateModal(role==="employer"?state.employerCoopDetail:state.universityCoopDetail,role);return;}
    if(button.matches("[data-modal-reply-ucsi]")){closeCandidateModal();document.querySelector('[data-employer-module="university-partnerships"] [data-coop-reply] textarea')?.focus();return;}
    if(button.matches("[data-new-coop-request]")){state.employerCoopFormOpen=!state.employerCoopFormOpen;renderEmployer(button.closest("[data-employer-module]"));return;}
    if(button.matches("[data-new-general-coop]")){state.universityCoopFormOpen=!state.universityCoopFormOpen;renderUniversity(button.closest("#universityGuidanceApp"));return;}
    const coopThreadButton=button.closest("[data-open-coop-thread]");if(coopThreadButton){const id=coopThreadButton.dataset.openCoopThread;if(coopThreadButton.dataset.coopRole==="employer"){state.employerCoopThreadId=state.employerCoopThreadId===id?"":id;renderEmployer(coopThreadButton.closest("[data-employer-module]"));}else{state.universityCoopThreadId=state.universityCoopThreadId===id?"":id;renderUniversity(coopThreadButton.closest("#universityGuidanceApp"));}return;}
    if(button.matches("[data-coop-ask-info]"))once(`coop-info-${button.dataset.coopAskInfo}`,button,async()=>{await post(universityHeaders(),`/api/workflows/university-coop/${encodeURIComponent(button.dataset.coopAskInfo)}/messages`,{body:"Could you share any additional intake, timing or student-preparation information that would help UCSI Career Services respond?"});await renderUniversity(button.closest("#universityGuidanceApp"));}).catch((error)=>setStatus(button.closest("#universityGuidanceApp"),error.message,"error"));
    if(button.matches("[data-coop-refer]"))once(`coop-refer-${button.dataset.coopRefer}`,button,async()=>{await post(universityHeaders(),`/api/workflows/university-coop/${encodeURIComponent(button.dataset.coopRefer)}/referral`,{shareCv:false});await renderUniversity(button.closest("#universityGuidanceApp"));}).catch((error)=>setStatus(button.closest("#universityGuidanceApp"),error.message,"error"));
    if(button.matches("[data-coop-share-cv]"))once(`coop-cv-${button.dataset.coopShareCv}`,button,async()=>{await post(universityHeaders(),`/api/workflows/university-coop/${encodeURIComponent(button.dataset.coopShareCv)}/referral`,{shareCv:true});await renderUniversity(button.closest("#universityGuidanceApp"));}).catch((error)=>setStatus(button.closest("#universityGuidanceApp"),error.message,"error"));
    const candidateOpportunity=button.closest("[data-candidate-opportunity]");if(candidateOpportunity){const id=candidateOpportunity.dataset.candidateOpportunity;state.candidateOpportunityId=state.candidateOpportunityId===id?"":id;state.candidateRelationshipId="";renderCandidate(candidateOpportunity.closest("#connectedMarketplaceWorkspace"));return;}
    const candidateRelationship=button.closest("[data-candidate-relationship]");if(candidateRelationship){const id=candidateRelationship.dataset.candidateRelationship;state.candidateRelationshipId=state.candidateRelationshipId===id?"":id;state.candidateOpportunityId="";renderCandidate(candidateRelationship.closest("#connectedMarketplaceWorkspace"));return;}
    const universityRelationship=button.closest("[data-university-relationship]");if(universityRelationship){state.universityRelationshipId=universityRelationship.dataset.universityRelationship;renderUniversity(universityRelationship.closest("#universityGuidanceApp"));return;}
    const universityOpportunity=button.closest("[data-university-opportunity]");if(universityOpportunity){const id=universityOpportunity.dataset.universityOpportunity;state.universityOpportunityId=state.universityOpportunityId===id?null:id;renderUniversity(universityOpportunity.closest("#universityGuidanceApp"));return;}
    const view=button.closest("[data-university-partner-view]");if(view){state.universityView=view.dataset.universityPartnerView;renderUniversity(view.closest("#universityGuidanceApp"));return;}
    const employerRelationship=button.closest("[data-employer-relationship]");if(employerRelationship){state.employerRelationshipId=employerRelationship.dataset.employerRelationship;state.employerEditing=false;renderEmployer(employerRelationship.closest("[data-employer-module]"));return;}
    const employerOpportunity=button.closest("[data-employer-opportunity]");if(employerOpportunity){state.employerOpportunityId=employerOpportunity.dataset.employerOpportunity;state.employerEditing=false;renderEmployer(employerOpportunity.closest("[data-employer-module]"));return;}
    if(button.matches("[data-save-partner-opportunity]")){const id=button.dataset.savePartnerOpportunity;state.savedOpportunityIds.has(id)?state.savedOpportunityIds.delete(id):state.savedOpportunityIds.add(id);renderCandidate(button.closest("#connectedMarketplaceWorkspace"));return;}
    if(button.matches("[data-interest-partner-opportunity]"))once(`interest-${button.dataset.interestPartnerOpportunity}`,button,async()=>{await post(candidateHeaders(),`/api/workflows/partner-opportunities/${encodeURIComponent(button.dataset.interestPartnerOpportunity)}/interest`);await rerenderFor(button);}).catch((error)=>setStatus(button.closest("#connectedMarketplaceWorkspace"),error.message,"error"));
    if(button.matches("[data-apply-partner-opportunity]"))once(`apply-${button.dataset.applyPartnerOpportunity}`,button,async()=>{const root=button.closest("#connectedMarketplaceWorkspace");await post(candidateHeaders(),`/api/workflows/partner-opportunities/${encodeURIComponent(button.dataset.applyPartnerOpportunity)}/apply`,{coverNote:root.querySelector("[data-partner-cover-note]")?.value||"",recommendationId:button.dataset.recommendationId||""});await rerenderFor(button);}).catch((error)=>setStatus(button.closest("#connectedMarketplaceWorkspace"),error.message,"error"));
    if(button.matches("[data-view-opportunity-details]")){button.closest(".connected-detail")?.scrollIntoView({behavior:"smooth",block:"nearest"});return;}
    if(button.matches("[data-ask-partner-advisor]")){const opportunity=state.candidateOpportunities.find((item)=>item.id===button.dataset.askPartnerAdvisor);if(opportunity)openAdvisorRequest(opportunity,true);return;}
    if(button.matches("[data-ask-relationship-advisor]")){const relationship=state.candidateRelationships.find((item)=>item.id===button.dataset.askRelationshipAdvisor);if(relationship)openAdvisorRequest(relationship,false);return;}
    if(button.matches("[data-contact-partner-employer]")){const root=button.closest("#connectedMarketplaceWorkspace");const opportunity=state.candidateOpportunities.find((item)=>item.id===button.dataset.contactPartnerEmployer);if(!opportunity){setStatus(root,"This opportunity is no longer available.","error");return;}once(`contact-${opportunity.id}`,button,async()=>{await post(candidateHeaders(),"/api/workflows/enquiries",{companyId:opportunity.companyId,companyName:opportunity.companyName,jobId:"",opportunityId:opportunity.id,roleTitle:opportunity.title,subject:`Enquiry about ${opportunity.title}`,body:"Hello, I found this role through UCSI University. Could you share any additional information that would help me prepare?",sourceType:"university_opportunity"});setStatus(root,"Employer enquiry sent. No application was created.");}).catch((error)=>setStatus(root,error.message,"error"));}
    if(button.matches("[data-contact-partner-relationship]")){const root=button.closest("#connectedMarketplaceWorkspace");const relationship=state.candidateRelationships.find((item)=>item.id===button.dataset.contactPartnerRelationship);if(!relationship){setStatus(root,"This company opportunity is no longer available.","error");return;}once(`contact-relationship-${relationship.id}`,button,async()=>{await post(candidateHeaders(),"/api/workflows/enquiries",{companyId:relationship.companyId,companyName:relationship.companyName,jobId:"",opportunityId:relationship.id,roleTitle:`${relationship.companyName} student opportunities`,subject:`Question about ${relationship.companyName} student opportunities`,body:"Hello, I found your company through UCSI's employer network. May I ask whether you offer internship or student engagement opportunities related to data, technology or business systems?",sourceType:"university_opportunity"});setStatus(root,"Employer enquiry sent. No application or CV snapshot was created.");}).catch((error)=>setStatus(root,error.message,"error"));}
    if(button.matches("[data-share-cv-partner-relationship]")){const root=button.closest("#connectedMarketplaceWorkspace");const relationship=state.candidateRelationships.find((item)=>item.id===button.dataset.shareCvPartnerRelationship);if(!relationship){setStatus(root,"This company opportunity is no longer available.","error");return;}once(`share-cv-${relationship.id}`,button,async()=>{await post(candidateHeaders(),"/api/workflows/enquiries",{companyId:relationship.companyId,companyName:relationship.companyName,jobId:"",opportunityId:relationship.id,roleTitle:`${relationship.companyName} future student opportunities`,subject:"CV expression of interest",body:"Hello, I would like to share my CV for consideration for future student or internship opportunities in data analytics, software quality or business systems.",sourceType:"cv_expression_of_interest",attachCurrentCv:true});setStatus(root,"CV shared as an expression of interest. No application was created.");}).catch((error)=>setStatus(root,error.message,"error"));}
    if(button.matches("[data-employer-opportunity-status]"))once(`opportunity-status-${button.dataset.opportunityId}`,button,async()=>{await patch(employerHeaders(),`/api/workflows/partner-opportunities/${encodeURIComponent(button.dataset.opportunityId)}`,{status:button.dataset.employerOpportunityStatus});await rerenderFor(button);}).catch((error)=>setStatus(button.closest("[data-employer-module]"),error.message,"error"));
    if(button.matches("[data-share-partner-opportunity]")){setStatus(button.closest("[data-employer-module]"),"Open Demo opportunity shared with the linked University workspace.");}
    if(button.matches("[data-edit-partner-opportunity]")){state.employerOpportunityId=button.dataset.editPartnerOpportunity;state.employerEditing=true;renderEmployer(button.closest("[data-employer-module]"));}
    if(button.matches("[data-cancel-opportunity-edit]")){state.employerEditing=false;renderEmployer(button.closest("[data-employer-module]"));}
    if(button.matches("[data-school-application-status]"))once(`application-status-${button.dataset.applicationId}`,button,async()=>{await patch(employerHeaders(),`/api/workflows/school-channel/applications/${encodeURIComponent(button.dataset.applicationId)}`,{status:button.dataset.schoolApplicationStatus});if(button.dataset.schoolApplicationStatus==="Interview requested")await post(employerHeaders(),`/api/workflows/applications/${encodeURIComponent(button.dataset.applicationId)}/messages`,{body:"We would like to invite you to an interview for this Demo opportunity."});await rerenderFor(button);}).catch((error)=>setStatus(button.closest("[data-employer-module]"),error.message,"error"));
  });
  document.addEventListener("keydown",(event)=>{
    if(event.key==="Escape"){
      let closed=false;
      document.querySelectorAll(".coop-status-menu").forEach((m)=>{
        if(!m.hidden){
          m.hidden=true;
          closed=true;
          const trig=m.closest("[data-coop-status-custom]")?.querySelector("[data-coop-status-trigger]");
          if(trig){trig.setAttribute("aria-expanded","false");trig.focus();}
        }
      });
      if(closed)return;
      closeCandidateModal();
      return;
    }
    if(event.key==="ArrowDown"||event.key==="ArrowUp"){
      const activeOption=event.target.closest(".coop-status-option");
      if(activeOption){
        event.preventDefault();
        const menu=activeOption.closest(".coop-status-menu");
        const options=Array.from(menu.querySelectorAll(".coop-status-option"));
        const idx=options.indexOf(activeOption);
        if(event.key==="ArrowDown"&&idx<options.length-1){options[idx+1].focus();}
        else if(event.key==="ArrowUp"&&idx>0){options[idx-1].focus();}
      }
    }
  });

  window.CareerOSPartnerOpportunities = { initialized:true, renderCandidate, renderEmployer, renderUniversity };
})();
