(() => {
  "use strict";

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
    universityView:"network",
    universityRelationshipId:"",
    universityOpportunityId:"",
    employerCompanyId:"",
    employerRelationshipId:"",
    employerOpportunityId:"",
    employerEditing:false,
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

  function candidateQuery() {
    const params = new URLSearchParams({limit:"12"});
    Object.entries(state.candidateFilters).forEach(([key, value]) => value && params.set(key, value));
    return params.toString();
  }
  function candidateFilters() {
    const filters = state.candidateFilters;
    return `<div class="connected-filter-row">
      <label>Search<input data-partner-filter="search" type="search" value="${safe(filters.search)}" placeholder="Title, company, or keyword"></label>
      <label>Company<input data-partner-filter="company" value="${safe(filters.company)}" placeholder="Company"></label>
      <label>Career field<input data-partner-filter="careerField" value="${safe(filters.careerField)}" placeholder="Career field"></label>
      <label>Location<input data-partner-filter="location" value="${safe(filters.location)}" placeholder="Location"></label>
      <label>Work mode<select data-partner-filter="workMode"><option value="">All modes</option>${["On-site","Hybrid","Remote"].map((value) => `<option${filters.workMode === value ? " selected" : ""}>${value}</option>`).join("")}</select></label>
      <label>Status<select data-partner-filter="status"><option value="Open">Open</option><option value="">All available</option></select></label>
    </div>`;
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
  function candidateWorkspaceMarkup(relationships, opportunities, records = {recommendations:[],applications:[]}) {
    const selectedRelationship = relationships.find((row) => row.id === state.candidateRelationshipId) || null;
    const selectedOpportunity = opportunities.find((row) => row.id === state.candidateOpportunityId) || null;
    const detail = selectedOpportunity
      ? candidateOpportunityDetail(selectedOpportunity, records)
      : selectedRelationship
        ? `${relationshipDetail(selectedRelationship)}${relationshipActions(selectedRelationship)}`
        : '<div class="empty-state">Select an opportunity to view company details and actions.</div>';
    const cards = [
      ...relationships.map((row) => relationshipCard(row, state.candidateRelationshipId, "data-candidate-relationship")),
      ...opportunities.map((row) => opportunityCard(row, state.candidateOpportunityId, "data-candidate-opportunity")),
    ].join("");
    return `<div class="connected-split"><div class="connected-list">${cards || '<div class="empty-state">No data available yet.</div>'}</div><div class="connected-detail">${detail}</div></div>`;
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
        ${candidateFilters()}
        <div data-candidate-partner-opportunities></div>`;
      const opportunityContent = content.querySelector("[data-candidate-partner-opportunities]");
      opportunityContent.innerHTML = candidateWorkspaceMarkup(relationships, []);
      window.CareerOSDataLoader.renderState(opportunityContent, "refreshing", {preserveContent:true, refreshingText:"Refreshing..."});
      const [opportunities, recommendations, interests, applications] = await Promise.all([
        api(candidateHeaders(), `/api/workflows/partner-opportunities?${candidateQuery()}`),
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

  function universityTabs() {
    return `<div class="compact-actions-row connected-tabs">${[["network","Partner Network"],["opportunities","Opportunities"],["recommendations","Student Recommendations"],["applications","Applications & Outcomes"]].map(([id, label]) => `<button class="${state.universityView === id ? "primary-action" : "secondary-action"}" data-university-partner-view="${id}" type="button">${label}</button>`).join("")}</div>`;
  }
  function universityOpportunityDetail(opportunity) {
    if (!opportunity) return '<div class="empty-state">No Demo opportunity is available in this university context.</div>';
    return `<section class="panel"><span class="demo-badge">Demo opportunity</span><h3>${safe(opportunity.title)}</h3><p><strong>${safe(opportunity.companyName)}</strong></p>${demoLabel()}<p>${safe(opportunity.description)}</p>${opportunityFacts(opportunity)}<p><strong>Candidate interest:</strong> ${safe(opportunity.interestCount)} | <strong>Applications:</strong> ${safe(opportunity.applicationCount)}</p><a href="${safe(opportunity.relationship?.sourceUrl)}" target="_blank" rel="noopener">View information source</a></section>`;
  }
  async function renderUniversity(root) {
    root.innerHTML = `<section class="university-opportunity-workspace"><div class="panel-heading"><div><p class="eyebrow">Verified partner workflow</p><h2>Internship Opportunities</h2></div><label>Demo university context<select data-university-partner-context>${Object.entries(universityLabels).map(([id, label]) => `<option value="${id}"${id === state.universityId ? " selected" : ""}>${label}</option>`).join("")}</select></label></div>
      <p class="panel-note">Explore partner opportunities and recommend relevant options to students.</p>${universityTabs()}<p class="save-message" data-partner-status role="status"></p><div data-university-partner-content></div></section>`;
    const content = root.querySelector("[data-university-partner-content]");
    const scope = "partner:university";
    const token = window.CareerOSDataLoader.begin(scope);
    window.CareerOSDataLoader.renderState(content, "loading", {loadingText:state.universityView === "network" ? "Loading partner data..." : "Loading opportunities...", retryKey:"university-partners"});
    try {
      const partners = await api(universityHeaders(), "/api/workflows/university-partners");
      if (!window.CareerOSDataLoader.isCurrent(scope, token)) return;
      const relationships = partners.relationships || [];
      if (!state.universityRelationshipId || !relationships.some((row) => row.id === state.universityRelationshipId)) state.universityRelationshipId = relationships[0]?.id || "";
      const selectedRelationship = relationships.find((row) => row.id === state.universityRelationshipId) || null;
      if (state.universityView === "network") {
        content.innerHTML = `<div class="university-student-layout"><div class="university-student-list">${relationships.map((row) => relationshipCard(row,state.universityRelationshipId,"data-university-relationship")).join("") || '<div class="empty-state">No data available yet.</div>'}</div><div class="university-student-detail">${relationshipDetail(selectedRelationship)}</div></div>`;
        window.CareerOSDataLoader.renderState(content, relationships.length ? "ready" : "empty");
        return;
      }
      const opportunities = await api(universityHeaders(), "/api/workflows/partner-opportunities?limit=20");
      if (!window.CareerOSDataLoader.isCurrent(scope, token)) return;
      const opportunityRows = opportunities.opportunities || [];
      if (!state.universityOpportunityId || !opportunityRows.some((row) => row.id === state.universityOpportunityId)) state.universityOpportunityId = opportunityRows.find((row) => row.status === "Open")?.id || opportunityRows[0]?.id || "";
      const selectedOpportunity = opportunityRows.find((row) => row.id === state.universityOpportunityId) || null;
      if (state.universityView === "opportunities") {
        content.innerHTML = `<div class="university-student-layout"><div class="university-student-list">${opportunityRows.map((row) => opportunityCard(row,state.universityOpportunityId,"data-university-opportunity")).join("") || '<div class="empty-state">No data available yet.</div>'}</div><div class="university-student-detail">${universityOpportunityDetail(selectedOpportunity)}</div></div>`;
        window.CareerOSDataLoader.renderState(content, opportunityRows.length ? "ready" : "empty");
        return;
      }
      if (state.universityView === "recommendations") {
        const [candidates, recommendations] = await Promise.all([
          api(universityHeaders(), "/api/workflows/partner-candidates"),
          api(universityHeaders(), "/api/workflows/partner-recommendations"),
        ]);
        if (!window.CareerOSDataLoader.isCurrent(scope, token)) return;
        const eligible = selectedOpportunity?.status === "Open" && (candidates.candidates || []).length;
        content.innerHTML = `${eligible ? `<form class="panel" data-partner-recommendation-form><h3>Recommend selected opportunity</h3><p><strong>${safe(selectedOpportunity.title)}</strong> | ${safe(selectedOpportunity.companyName)}</p><label>Eligible Candidate<select name="candidateId" required>${candidates.candidates.map((candidate) => `<option value="${safe(candidate.candidateId)}">${safe(candidate.name)} | ${safe(candidate.programme)}</option>`).join("")}</select></label><label>Student-visible reason<textarea name="reason" required></textarea></label><label>Preparation note<textarea name="preparationNote"></textarea></label><label>Follow-up date<input name="followUpDate" type="date"></label><label><input name="inviteToApply" type="checkbox" checked> Invite Candidate to apply</label><button class="primary-action" type="submit">Send recommendation</button></form>` : '<div class="empty-state">No data available yet.</div>'}
          <div class="connected-list-grid">${(recommendations.recommendations || []).map((row) => `<article class="recommendation-card"><strong>${safe(row.status)}</strong><h3>${safe(opportunityRows.find((item) => item.id === row.opportunityId)?.title || "Opportunity recommendation")}</h3><p>${safe(row.reason)}</p><p>${safe(row.preparationNote)}</p><p>Follow-up: ${safe(row.followUpDate || "Not set")}</p></article>`).join("") || '<div class="empty-state">No data available yet.</div>'}</div>`;
        window.CareerOSDataLoader.renderState(content, "ready");
        return;
      }
      const [interests, applications] = await Promise.all([
        api(universityHeaders(), "/api/workflows/partner-interests"),
        api(universityHeaders(), "/api/workflows/school-channel/applications"),
      ]);
      if (!window.CareerOSDataLoader.isCurrent(scope, token)) return;
      content.innerHTML = `<div class="connected-list-grid">${(applications.applications || []).map((row) => `<article class="recommendation-card"><div class="card-head"><div><span>${safe(row.companyId)}</span><h3>${safe(row.roleTitle)}</h3></div><strong>${safe(row.status)}</strong></div><p>Candidate: ${safe(row.candidateId || row.studentId)}</p><p>Recommendation: ${safe(row.recommendationId ? "Sent" : "Direct application")} | Interest: ${safe((interests.interests || []).some((item) => item.opportunityId === row.opportunityId && item.studentId === row.studentId) ? "Recorded" : "Not recorded")}</p><p>Latest update: ${safe(row.updatedAt || row.updated_at || row.createdAt || row.created_at)}</p></article>`).join("") || '<div class="empty-state">No data available yet.</div>'}</div>`;
      window.CareerOSDataLoader.renderState(content, (applications.applications || []).length ? "ready" : "empty");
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
    root.innerHTML = `<div class="connected-filter-row"><label>Company context<select data-employer-partner-company><option value="">Select a company</option>${verifiedCompanyOptions().map(([id,name]) => `<option value="${safe(id)}"${id === state.employerCompanyId ? " selected" : ""}>${safe(name)}</option>`).join("")}</select></label></div><p class="save-message" data-partner-status role="status"></p><div data-employer-partner-content></div>`;
    const content = root.querySelector("[data-employer-partner-content]");
    if (!state.employerCompanyId) { content.innerHTML = '<div class="empty-state">Select a company context to review its verified university relationships.</div>'; return; }
    window.CareerOSDataLoader.renderState(content, "loading", {loadingText:"Loading partner data...", retryKey:"employer-partners"});
    const [partners, opportunities, applications] = await Promise.all([
      api(employerHeaders(), "/api/workflows/university-partners"),
      api(employerHeaders(), "/api/workflows/partner-opportunities?limit=20"),
      api(employerHeaders(), "/api/workflows/school-channel/applications"),
    ]);
    const relationships = partners.relationships || [];
    const rows = opportunities.opportunities || [];
    if (!state.employerRelationshipId || !relationships.some((row) => row.id === state.employerRelationshipId)) state.employerRelationshipId = relationships[0]?.id || "";
    if (!state.employerOpportunityId || !rows.some((row) => row.id === state.employerOpportunityId)) state.employerOpportunityId = rows[0]?.id || "";
    const relationship = relationships.find((row) => row.id === state.employerRelationshipId) || null;
    const selected = rows.find((row) => row.id === state.employerOpportunityId) || null;
    if (!relationships.length) { content.innerHTML = '<div class="empty-state">This company has no verified APU, UCSI, or UTP relationship in the committed source data.</div>'; return; }
    const details = applications.applications || [];
    content.innerHTML = `<div class="connected-split"><div class="connected-list"><h3>Verified relationships</h3>${relationships.map((row) => relationshipCard(row,state.employerRelationshipId,"data-employer-relationship")).join("")}<h3>Demo opportunities</h3>${rows.map((row) => opportunityCard(row,state.employerOpportunityId,"data-employer-opportunity")).join("") || '<div class="empty-state">No Demo opportunities created.</div>'}</div><div class="connected-detail">${relationshipDetail(relationship)}${opportunityForm(relationship,state.employerEditing?selected:null)}${selected ? `<section class="panel"><span class="demo-badge">Demo opportunity</span><h3>${safe(selected.title)}</h3>${demoLabel()}${opportunityFacts(selected)}${statusActions(selected)}</section>` : ""}</div></div>
      <section><h3>School recommendations and applications</h3><div class="connected-list-grid">${details.map((row) => `<article class="recommendation-card"><div class="card-head"><div><span>${safe(row.companyId)}</span><h3>${safe(row.roleTitle)}</h3></div><strong>${safe(row.status)}</strong></div><p><strong>Candidate:</strong> ${safe(row.candidateId || row.studentId)}</p><p>${safe(row.coverNote || "No Candidate note")}</p><div class="compact-actions-row">${["Submitted","Applied"].includes(row.status) ? `<button class="secondary-action" data-school-application-status="Employer reviewing" data-application-id="${safe(row.id)}" type="button">Mark Employer reviewing</button>` : ""}${row.status === "Employer reviewing" ? `<button class="primary-action" data-school-application-status="Interview requested" data-application-id="${safe(row.id)}" type="button">Request interview</button>` : ""}</div></article>`).join("") || '<div class="empty-state">No data available yet.</div>'}</div></section>`;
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
    if (event.target.matches("[data-university-partner-context]")) { state.universityId=event.target.value;state.universityRelationshipId="";state.universityOpportunityId="";renderUniversity(event.target.closest("#universityGuidanceApp")); }
    if (event.target.matches("[data-employer-partner-company]")) { state.employerCompanyId=event.target.value;state.employerRelationshipId="";state.employerOpportunityId="";state.employerEditing=false;renderEmployer(event.target.closest("[data-employer-module]")); }
    if (event.target.matches("[data-partner-filter]:not([type='search']):not([type='text'])")) { state.candidateFilters[event.target.dataset.partnerFilter]=event.target.value;renderCandidate(event.target.closest("#connectedMarketplaceWorkspace")); }
  });
  document.addEventListener("input", (event) => {
    if (!event.target.matches("[data-partner-filter]")) return;
    state.candidateFilters[event.target.dataset.partnerFilter]=event.target.value;
    clearTimeout(searchTimer);searchTimer=setTimeout(()=>renderCandidate(event.target.closest("#connectedMarketplaceWorkspace")),250);
  });
  document.addEventListener("click", (event) => {
    const button = event.target.closest("button"); if (!button) return;
    const retry = button.dataset.loaderRetry;
    if (retry === "candidate-partners") { renderCandidate(button.closest("#connectedMarketplaceWorkspace")); return; }
    if (retry === "university-partners") { renderUniversity(button.closest("#universityGuidanceApp")); return; }
    if (retry === "employer-partners") { renderEmployer(button.closest("[data-employer-module]")); return; }
    const candidateOpportunity=button.closest("[data-candidate-opportunity]");if(candidateOpportunity){const id=candidateOpportunity.dataset.candidateOpportunity;state.candidateOpportunityId=state.candidateOpportunityId===id?"":id;state.candidateRelationshipId="";renderCandidate(candidateOpportunity.closest("#connectedMarketplaceWorkspace"));return;}
    const candidateRelationship=button.closest("[data-candidate-relationship]");if(candidateRelationship){const id=candidateRelationship.dataset.candidateRelationship;state.candidateRelationshipId=state.candidateRelationshipId===id?"":id;state.candidateOpportunityId="";renderCandidate(candidateRelationship.closest("#connectedMarketplaceWorkspace"));return;}
    const universityRelationship=button.closest("[data-university-relationship]");if(universityRelationship){state.universityRelationshipId=universityRelationship.dataset.universityRelationship;renderUniversity(universityRelationship.closest("#universityGuidanceApp"));return;}
    const universityOpportunity=button.closest("[data-university-opportunity]");if(universityOpportunity){state.universityOpportunityId=universityOpportunity.dataset.universityOpportunity;renderUniversity(universityOpportunity.closest("#universityGuidanceApp"));return;}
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

  window.CareerOSPartnerOpportunities = { renderCandidate, renderEmployer, renderUniversity };
})();
