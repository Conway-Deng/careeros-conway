(() => {
  "use strict";
  const requestTypes = ["Career direction", "Course selection and academic planning", "Skills and portfolio evidence"];
  const candidateHeaders = { "x-careeros-demo-role": "candidate", "x-careeros-demo-id": "faris-hakim" };
  const advisorHeaders = { "x-careeros-demo-role": "university", "x-careeros-demo-id": "apu-career-advisor" };
  let activeTab = "new";
  let requests = [];
  let selectedRequestId = "";
  let requestError = "";

  const safe = (value) => String(value ?? "").replace(/[&<>\"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[char]));
  function api(headers, path, options = {}) {
    return fetch(path, { ...options, headers: { "Content-Type": "application/json", ...headers, ...(options.headers || {}) } })
      .then(async (response) => { const payload = await response.json().catch(() => ({})); if (!response.ok) throw new Error(payload.message || `Guidance service is unavailable (${response.status}).`); return payload; });
  }
  async function refreshRequests() {
    try { const listed = (await api(candidateHeaders, "/api/guidance/requests")).requests || []; requests = await Promise.all(listed.map(async (request) => (await api(candidateHeaders, `/api/guidance/requests/${encodeURIComponent(request.id)}`)).thread)); if (!requests.some((request) => request.id === selectedRequestId)) selectedRequestId = requests[0]?.id || ""; requestError = ""; }
    catch (error) { requestError = error.message; }
    renderCandidate(); renderUniversity();
  }
  function timeline(request) { return `<ol class="guidance-timeline">${(request.messages || []).map((message) => `<li><strong>${message.senderRole === "university" ? "APU career advisor" : "Faris Hakim"}</strong><p>${safe(message.body)}</p></li>`).join("")}</ol>`; }
  function opportunityContext(request) { const context=request.opportunityContext;if(!context?.opportunityTitle)return"";return`<p class="panel-note"><strong>Partner opportunity:</strong> ${safe(context.opportunityTitle)} | ${safe(context.companyName)}</p>`; }
  function renderCandidate() {
    const root = document.querySelector("#candidateCareerServicesApp"); if (!root) return;
    const tab = (id, label) => `<button class="${activeTab === id ? "primary-action" : "secondary-action"}" data-guidance-tab="${id}" type="button">${label}</button>`;
    const form = `<form id="candidateConsultationForm" class="form-grid"><label>Consultation type<select name="type">${requestTypes.map((value) => `<option>${safe(value)}</option>`).join("")}</select></label><label>Urgency<select name="urgency"><option>Normal</option><option>Soon</option><option>Time-sensitive</option></select></label><label class="wide-field">Request title<input name="title" required placeholder="What would you like guidance on?"></label><label class="wide-field">Main question<textarea name="question" required></textarea></label><label class="wide-field">Additional context<textarea name="notes"></textarea></label><fieldset class="wide-field prototype-consent-box"><legend>Advisor evidence consent</legend><label><input name="courses" type="checkbox" checked> Selected and completed courses</label><label><input name="skills" type="checkbox" checked> Skills</label><label><input name="experience" type="checkbox" checked> Projects and experience</label><label><input name="preferences" type="checkbox" checked> Career preferences</label><p>Private contact details are never included.</p></fieldset><button class="primary-action" type="submit">Submit consultation</button></form>`;
    const list = requests.length ? requests.map((request) => `<article class="recommendation-card"><div class="card-head"><div><span>${safe(request.id)}</span><h4>${safe(request.title)}</h4></div><strong>${safe(request.status)}</strong></div><p>${safe(request.type)} - APU</p><p><strong>Latest response:</strong> ${safe((request.messages || []).filter((message) => message.senderRole === "university").at(-1)?.body || "Awaiting advisor review")}</p>${timeline(request)}<label>Follow-up message<textarea data-request-message="${safe(request.id)}"></textarea></label><div class="compact-actions-row"><button class="secondary-action" data-request-action="follow-up" data-request-id="${safe(request.id)}" type="button">Send follow-up</button><button class="text-action" data-request-action="close" data-request-id="${safe(request.id)}" type="button">Close request</button></div></article>`).join("") : '<div class="empty-state">No consultation requests yet.</div>';
    root.innerHTML = `<div class="section-title"><div><p class="eyebrow">Candidate Career OS</p><h2>Career Services &amp; Guidance</h2><p class="panel-note">Request consented university guidance and review the advisor response.</p></div></div><div class="form-actions compact-actions-row">${tab("new", "New consultation")}${tab("requests", "My requests")}</div>${requestError ? `<p class="form-error">${safe(requestError)}</p>` : ""}<div class="guidance-workspace">${activeTab === "new" ? form : list}</div>`;
  }
  function renderUniversity() {
    const root = document.querySelector("#universityGuidanceApp"); if (!root) return;
    root.querySelector("#guidanceInboxPanel")?.remove();
    if (window.CareerOSModuleNavigation?.active?.("university") !== "guidance-inbox") return;
    const open = requests.filter((request) => request.status !== "Closed");
    const selected = open.find((request) => request.id === selectedRequestId) || open[0] || null;
    const panel = document.createElement("section"); panel.className = "panel"; panel.id = "guidanceInboxPanel";
    panel.innerHTML = `<div class="panel-heading split"><div><p class="eyebrow">Advisor workspace</p><h2>Student Guidance Inbox</h2><p class="panel-note">Server-backed, consent-limited requests shared with APU.</p></div><span class="demo-badge">${open.length} open</span></div>${requestError ? `<p class="status-banner error">${safe(requestError)}</p>` : ""}<div class="university-student-layout"><div class="guidance-inbox-list">${open.length ? open.map((request) => `<button class="university-student-card${request.id === selected?.id ? " is-selected" : ""}" data-open-guidance-request="${safe(request.id)}" type="button"><div class="card-head"><div><span>${safe(request.type)} - ${safe(request.urgency || "Normal")}</span><h3>${safe(request.title)}</h3></div><strong>${safe(request.status)}</strong></div></button>`).join("") : '<div class="empty-state">No submitted consultation requests.</div>'}</div><div class="university-student-detail">${selected ? `<article class="recommendation-card"><div class="card-head"><div><span>${safe(selected.type)} - ${safe(selected.urgency || "Normal")}</span><h3>${safe(selected.title)}</h3></div><strong>${safe(selected.status)}</strong></div><p>${safe(selected.question)}</p>${opportunityContext(selected)}<p class="muted">Evidence consent: ${safe(Object.keys(selected.consent || {}).filter((key) => selected.consent[key]).join(", "))}</p>${timeline(selected)}<form data-advisor-form="${safe(selected.id)}"><label>Advisor response<textarea name="body" placeholder="Summary, next steps, or follow-up question" required></textarea></label><div class="compact-actions-row"><button class="primary-action" type="submit">Send to candidate</button></div></form></article>` : '<div class="empty-state">Select a guidance request.</div>'}</div></div>`;
    root.prepend(panel);
  }
  function payload(form) {
    const data = new FormData(form); const programme = document.querySelector("#universityProgramme");
    return { type: data.get("type"), urgency: data.get("urgency"), title: data.get("title"), question: data.get("question"), notes: data.get("notes"), programme: programme?.selectedOptions?.[0]?.textContent || "", year: document.querySelector("#universityStudentYear")?.value || "", consent: { courses: data.get("courses") === "on", skills: data.get("skills") === "on", experience: data.get("experience") === "on", preferences: data.get("preferences") === "on" } };
  }
  document.addEventListener("DOMContentLoaded", () => {
    renderCandidate(); renderUniversity(); refreshRequests();
    document.addEventListener("click", async (event) => {
      const tab = event.target.closest("[data-guidance-tab]"); if (tab) { activeTab = tab.dataset.guidanceTab; renderCandidate(); return; }
      const action = event.target.closest("[data-request-action]");
      const openRequest = event.target.closest("[data-open-guidance-request]"); if (openRequest) { selectedRequestId = openRequest.dataset.openGuidanceRequest; renderUniversity(); return; }
      try {
        if (action?.dataset.requestAction === "close") await api(candidateHeaders, `/api/guidance/requests/${encodeURIComponent(action.dataset.requestId)}`, { method: "PATCH", body: JSON.stringify({ status: "Closed" }) });
        if (action?.dataset.requestAction === "follow-up") { const body = document.querySelector(`[data-request-message="${CSS.escape(action.dataset.requestId)}"]`)?.value.trim(); if (body) await api(candidateHeaders, `/api/guidance/requests/${encodeURIComponent(action.dataset.requestId)}/messages`, { method: "POST", body: JSON.stringify({ body }) }); }
        if (action) await refreshRequests();
      } catch (error) { requestError = error.message; renderCandidate(); renderUniversity(); }
    });
    document.addEventListener("submit", async (event) => {
      const advisorForm = event.target.closest("[data-advisor-form]");
      if (advisorForm) {
        event.preventDefault();
        try { const body = new FormData(advisorForm).get("body")?.trim(); if (body) await api(advisorHeaders, `/api/guidance/requests/${encodeURIComponent(advisorForm.dataset.advisorForm)}/messages`, { method: "POST", body: JSON.stringify({ body }) }); requestError = ""; await refreshRequests(); }
        catch (error) { requestError = error.message; renderUniversity(); }
        return;
      }
      if (event.target.id !== "candidateConsultationForm") return;
      event.preventDefault();
      try { await api(candidateHeaders, "/api/guidance/requests", { method: "POST", body: JSON.stringify(payload(event.target)) }); requestError = ""; activeTab = "requests"; await refreshRequests(); }
      catch (error) { requestError = error.message; renderCandidate(); }
    });
  });
  window.CareerOSGuidanceExtensions = { renderCandidate, renderUniversity, refreshRequests };
})();
