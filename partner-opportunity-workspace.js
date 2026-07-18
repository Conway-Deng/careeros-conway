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
    candidateRelationshipId:"",
    universityId:"apu",
    universityView:"network",
    universityRelationshipId:"",
    employerCompanyId:"",
    employerRelationshipId:"",
  };

  async function api(headers, path, options = {}) {
    const response = await fetch(path, {
      ...options,
      headers:{ "Content-Type":"application/json", ...headers, ...(options.headers || {}) },
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw Error(payload.message || "Partner opportunity records are unavailable.");
    return payload;
  }

  function candidateHeaders() {
    return { "x-careeros-demo-role":"candidate", "x-careeros-demo-id":"faris-hakim" };
  }
  function universityHeaders() {
    return { "x-careeros-demo-role":"university", "x-careeros-demo-id":"apu-career-advisor", "x-careeros-university-id":state.universityId };
  }
  function employerHeaders() {
    return { "x-careeros-demo-role":"employer", "x-careeros-demo-id":"demo-employer-operations", "x-careeros-company-id":state.employerCompanyId };
  }
  function relationshipCard(relationship, selectedId, attribute) {
    return `<button class="university-student-card${relationship.id === selectedId ? " is-selected" : ""}" ${attribute}="${safe(relationship.id)}" type="button">
      <div class="card-head"><div><span>${safe(relationship.universityName)}</span><h3>${safe(relationship.companyName)}</h3></div><strong>Verified</strong></div>
      <p>${safe(relationship.relationshipType)} | ${safe((relationship.opportunityTypes || []).join(", "))}</p>
    </button>`;
  }
  function relationshipDetail(relationship) {
    if (!relationship) return '<div class="empty-state">Select a verified relationship.</div>';
    return `<section class="panel">
      <span class="demo-badge">Verified university-company relationship</span>
      <h3>${safe(relationship.companyName)}</h3>
      <p><strong>${safe(relationship.universityName)}</strong> | ${safe(relationship.relationshipType)}</p>
      <p>${safe(relationship.evidenceSummary)}</p>
      <p><strong>Cooperation or opportunity types:</strong> ${safe((relationship.opportunityTypes || []).join(", ") || "Not listed")}</p>
      <p><strong>Relevant career tracks:</strong> ${safe((relationship.relevantCareerTracks || []).join(", ") || "Not listed")}</p>
      <p><strong>Verification:</strong> ${safe(relationship.verificationStatus)} | checked ${safe(relationship.verifiedAt)}</p>
      <a href="${safe(relationship.sourceUrl)}" target="_blank" rel="noopener">Official source evidence</a>
      <p class="prototype-disclaimer">A verified relationship does not mean there is a current vacancy or guaranteed placement.</p>
    </section>`;
  }

  async function renderCandidate(root) {
    const content = root.querySelector("[data-market-content]");
    if (!content) return;
    content.innerHTML = '<div class="empty-state">Loading verified university relationships...</div>';
    const result = await api(candidateHeaders(), "/api/workflows/university-partners");
    if (!result.supportedUniversity) {
      content.innerHTML = `<div class="empty-state"><p>No verified university-partner opportunity data is available for this university yet. Updates are pending.</p><div class="compact-actions-row"><button class="secondary-action" data-market-workflow-tab="public" type="button">Check Public Jobs</button><button class="text-action" data-view-jump="career-services" type="button">Ask Career Services</button></div></div>`;
      return;
    }
    const relationships = result.relationships || [];
    if (!state.candidateRelationshipId || !relationships.some((row) => row.id === state.candidateRelationshipId)) state.candidateRelationshipId = relationships[0]?.id || "";
    const selected = relationships.find((row) => row.id === state.candidateRelationshipId) || null;
    content.innerHTML = `<div class="section-title"><div><p class="eyebrow">${safe(universityNames[result.universityId] || result.universityId)}</p><h3>Verified partner relationships</h3><p class="panel-note">Eligible Demo opportunities will appear here when an Employer publishes one against a verified relationship.</p></div></div>
      <div class="connected-split"><div class="connected-list">${relationships.map((row) => relationshipCard(row, state.candidateRelationshipId, "data-candidate-relationship")).join("") || '<div class="empty-state">No verified relationships are available.</div>'}</div><div class="connected-detail">${relationshipDetail(selected)}<div class="empty-state">No current Demo opportunities have been published for this relationship.</div></div></div>`;
  }

  async function renderUniversity(root) {
    root.innerHTML = `<section class="university-opportunity-workspace"><div class="panel-heading"><div><p class="eyebrow">Verified partner workflow</p><h2>Internship Opportunities</h2></div><label>Demo university context<select data-university-partner-context>${Object.entries(universityLabels).map(([id, label]) => `<option value="${id}"${id === state.universityId ? " selected" : ""}>${label}</option>`).join("")}</select></label></div>
      <p class="prototype-disclaimer">For product demonstration, verified opportunity workflows for multiple universities are available in one workspace. A production version would isolate each university in its own authenticated account.</p>
      <div class="compact-actions-row connected-tabs">${[["network","Partner Network"],["opportunities","Opportunities"],["recommendations","Student Recommendations"],["applications","Applications & Outcomes"]].map(([id, label]) => `<button class="${state.universityView === id ? "primary-action" : "secondary-action"}" data-university-partner-view="${id}" type="button">${label}</button>`).join("")}</div>
      <div data-university-partner-content><div class="empty-state">Loading...</div></div></section>`;
    const result = await api(universityHeaders(), "/api/workflows/university-partners");
    const relationships = result.relationships || [];
    if (!state.universityRelationshipId || !relationships.some((row) => row.id === state.universityRelationshipId)) state.universityRelationshipId = relationships[0]?.id || "";
    const selected = relationships.find((row) => row.id === state.universityRelationshipId) || null;
    const content = root.querySelector("[data-university-partner-content]");
    if (state.universityView === "network") content.innerHTML = `<div class="university-student-layout"><div class="university-student-list">${relationships.map((row) => relationshipCard(row, state.universityRelationshipId, "data-university-relationship")).join("") || '<div class="empty-state">No verified partner data is available.</div>'}</div><div class="university-student-detail">${relationshipDetail(selected)}</div></div>`;
    if (state.universityView === "opportunities") content.innerHTML = '<div class="empty-state">No open Demo opportunities have been shared with this university yet.</div>';
    if (state.universityView === "recommendations") content.innerHTML = '<div class="empty-state">Recommendations become available after an eligible Demo opportunity is published.</div>';
    if (state.universityView === "applications") content.innerHTML = '<div class="empty-state">No school-channel applications or outcomes are available yet.</div>';
  }

  function verifiedCompanyOptions() {
    const rows = window.CAREEROS_UNIVERSITY_EMPLOYER_NETWORK || [];
    const companies = [...new Map(rows.map((row) => [String(row.companyName || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), row.companyName])).entries()];
    return companies.sort((a, b) => a[1].localeCompare(b[1]));
  }

  async function renderEmployer(root) {
    root.innerHTML = `<div class="connected-filter-row"><label>Company context<select data-employer-partner-company><option value="">Select a company</option>${verifiedCompanyOptions().map(([id, name]) => `<option value="${safe(id)}"${id === state.employerCompanyId ? " selected" : ""}>${safe(name)}</option>`).join("")}</select></label></div><div data-employer-partner-content></div>`;
    const content = root.querySelector("[data-employer-partner-content]");
    if (!state.employerCompanyId) {
      content.innerHTML = '<div class="empty-state">Select a company context to review its verified university relationships.</div>';
      return;
    }
    const result = await api(employerHeaders(), "/api/workflows/university-partners");
    const relationships = result.relationships || [];
    if (!state.employerRelationshipId || !relationships.some((row) => row.id === state.employerRelationshipId)) state.employerRelationshipId = relationships[0]?.id || "";
    const selected = relationships.find((row) => row.id === state.employerRelationshipId) || null;
    content.innerHTML = relationships.length ? `<div class="connected-split"><div class="connected-list">${relationships.map((row) => relationshipCard(row, state.employerRelationshipId, "data-employer-relationship")).join("")}</div><div class="connected-detail">${relationshipDetail(selected)}<p class="prototype-disclaimer">Fictional Demo opportunities can be created only against this verified relationship.</p></div></div>` : '<div class="empty-state">This company has no verified APU, UCSI, or UTP relationship in the committed source data.</div>';
  }

  document.addEventListener("change", (event) => {
    if (event.target.matches("[data-university-partner-context]")) { state.universityId = event.target.value; state.universityRelationshipId = ""; renderUniversity(event.target.closest("#universityGuidanceApp")); }
    if (event.target.matches("[data-employer-partner-company]")) { state.employerCompanyId = event.target.value; state.employerRelationshipId = ""; renderEmployer(event.target.closest("[data-employer-module]")); }
  });
  document.addEventListener("click", (event) => {
    const candidate = event.target.closest("[data-candidate-relationship]");
    if (candidate) { state.candidateRelationshipId = candidate.dataset.candidateRelationship; renderCandidate(candidate.closest("#connectedMarketplaceWorkspace")); return; }
    const university = event.target.closest("[data-university-relationship]");
    if (university) { state.universityRelationshipId = university.dataset.universityRelationship; renderUniversity(university.closest("#universityGuidanceApp")); return; }
    const view = event.target.closest("[data-university-partner-view]");
    if (view) { state.universityView = view.dataset.universityPartnerView; renderUniversity(view.closest("#universityGuidanceApp")); return; }
    const employer = event.target.closest("[data-employer-relationship]");
    if (employer) { state.employerRelationshipId = employer.dataset.employerRelationship; renderEmployer(employer.closest("[data-employer-module]")); }
  });

  window.CareerOSPartnerOpportunities = { renderCandidate, renderEmployer, renderUniversity };
})();
