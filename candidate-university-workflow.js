(() => {
  "use strict";
  const requestTypes = [
    "Course selection",
    "Career direction",
    "Skills and development",
    "CV and applications",
    "Internship opportunities",
    "University partner opportunities",
    "Other"
  ];
  const candidateHeaders = { "x-careeros-demo-role": "candidate", "x-careeros-demo-id": "demo-ucsi-aisha-rahman" };
  const advisorHeaders = { "x-careeros-demo-role": "university", "x-careeros-demo-id": "apu-career-advisor" };
  let activeTab = "new";
  let requests = [];
  let universityRequests = [];
  let selectedRequestId = "";
  let selectedUniversityRequestId = "";
  let universityFilters = { universityId:"", status:"", type:"" };
  let requestError = "";
  let prefilledData = null;

  const safe = (value) => String(value ?? "").replace(/[&<>\"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[char]));
  function api(headers, path, options = {}) {
    return fetch(path, { ...options, headers: { "Content-Type": "application/json", ...headers, ...(options.headers || {}) } })
      .then(async (response) => { const payload = await response.json().catch(() => ({})); if (!response.ok) throw new Error(payload.message || `Guidance service is unavailable (${response.status}).`); return payload; });
  }

  async function refreshRequests() {
    try {
      const [candidateList, universityList] = await Promise.all([
        api(candidateHeaders, "/api/guidance/requests"),
        api(advisorHeaders, "/api/guidance/requests"),
      ]);
      requests = await Promise.all((candidateList.requests || []).map(async (request) => (await api(candidateHeaders, `/api/guidance/requests/${encodeURIComponent(request.id)}`)).thread));
      universityRequests = await Promise.all((universityList.requests || []).map(async (request) => (await api(advisorHeaders, `/api/guidance/requests/${encodeURIComponent(request.id)}`)).thread));
      if (!requests.some((request) => request.id === selectedRequestId)) selectedRequestId = requests[0]?.id || "";
      if (!universityRequests.some((request) => request.id === selectedUniversityRequestId)) selectedUniversityRequestId = universityRequests[0]?.id || "";
      requestError = "";
      window.CareerOSSupportTickets?.setThreads?.(requests, universityRequests);
    } catch (error) {
      requestError = error.message;
    }
    renderCandidate();
    renderUniversity();
  }

  function timeline(request) {
    const rows = (request.messages || []).filter((message) => message.visibility !== "internal-advisor-note" && message.visibility !== "internal").map((message) => {
      const sender = message.senderName || (message.senderRole === "university" ? `${request.universityName || "University"} career advisor` : request.candidateName || "Candidate");
      return `<li><strong>${safe(sender)}</strong><p>${safe(message.body)}</p></li>`;
    });
    return `<ol class="guidance-timeline">${rows.join("")}</ol>`;
  }

  const formatTime = (value) => value ? new Date(value).toLocaleString("en-MY", { dateStyle:"medium", timeStyle:"short" }) : "Not recorded";
  const uniqueOptions = (values) => [...new Map(values.filter((item) => item?.value).map((item) => [item.value, item])).values()];
  const filterOptions = (items, selected, placeholder) => `<option value="">${safe(placeholder)}</option>${items.map((item) => `<option value="${safe(item.value)}"${item.value === selected ? " selected" : ""}>${safe(item.label)}</option>`).join("")}`;

  function opportunityContext(request) {
    const context = request.opportunityContext;
    if (!context?.opportunityTitle && !context?.companyName) return "";
    return `<p class="panel-note"><strong>Context:</strong> ${safe(context.opportunityTitle || context.courseTitle || "Item")} | ${safe(context.companyName || "University partner")}</p>`;
  }

  function prefillConsultation(data) {
    if (window.CareerOSSupportTickets?.prefillRequest) return window.CareerOSSupportTickets.prefillRequest(data);
    activeTab = "new";
    prefilledData = data;
    renderCandidate();
    const container = document.querySelector("#candidateCareerServicesApp");
    if (container) container.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderCandidate() {
    if (window.CareerOSSupportTickets?.renderCandidate) return window.CareerOSSupportTickets.renderCandidate();
    const root = document.querySelector("#candidateCareerServicesApp");
    if (!root) return;

    const tab = (id, label) => `<button class="${activeTab === id ? "primary-action" : "secondary-action"}" data-guidance-tab="${id}" type="button">${label}</button>`;

    const selectedType = prefilledData?.type || "Course selection";
    const titleVal = prefilledData?.title || "";
    const questionVal = prefilledData?.question || "";
    const notesVal = prefilledData?.notes || "";

    const form = `
      <div class="panel-heading">
        <div>
          <p class="eyebrow">Advisor advice</p>
          <h2>Ask your university career team for advice</h2>
        </div>
      </div>
      <form id="candidateConsultationForm" class="form-grid">
        <label>Consultation type
          <select name="type">
            ${requestTypes.map((value) => `<option${value === selectedType ? " selected" : ""}>${safe(value)}</option>`).join("")}
          </select>
        </label>
        <label>Urgency
          <select name="urgency">
            <option>Normal</option>
            <option>Soon</option>
            <option>Time-sensitive</option>
          </select>
        </label>
        <label class="wide-field">Request title
          <input name="title" required value="${safe(titleVal)}" placeholder="What would you like guidance on?">
        </label>
        <label class="wide-field">Main question
          <textarea name="question" required placeholder="Describe your question for the advisor">${safe(questionVal)}</textarea>
        </label>
        <label class="wide-field">Additional context
          <textarea name="notes" placeholder="Optional background notes">${safe(notesVal)}</textarea>
        </label>
        <fieldset class="wide-field prototype-consent-box">
          <legend>Choose what you would like to share with your advisor.</legend>
          <label><input name="courses" type="checkbox" checked> Courses</label>
          <label><input name="skills" type="checkbox" checked> Skills</label>
          <label><input name="experience" type="checkbox" checked> Projects and experience</label>
          <label><input name="preferences" type="checkbox" checked> Career preferences</label>
          <p class="panel-note">Private contact details are never included.</p>
        </fieldset>
        ${prefilledData?.opportunityContext ? `<input type="hidden" name="contextData" value="${safe(JSON.stringify(prefilledData.opportunityContext))}">` : ""}
        <button class="primary-action" type="submit">Submit consultation</button>
      </form>`;

    const selectedRequest = requests.find((r) => r.id === selectedRequestId) || requests[0] || null;

    const listAndDetail = `
      <div class="connected-split">
        <div class="connected-list">
          ${requests.length ? requests.map((request) => {
            const isUnread = ["Advisor responded", "Candidate reply needed"].includes(request.status);
            return `
              <button class="university-student-card${request.id === selectedRequest?.id ? " is-selected" : ""}" data-open-candidate-request="${safe(request.id)}" type="button">
                <div class="card-head">
                  <div>
                    <span>${safe(request.type)} - ${safe(request.universityName || "University not selected")}</span>
                    <h3>${safe(request.title)}</h3>
                  </div>
                  <strong>${safe(request.status)} ${isUnread ? '<span class="status-badge">Unread</span>' : ""}</strong>
                </div>
                <p class="panel-note">Last response: ${safe((request.messages || []).filter((msg) => msg.senderRole === "university").at(-1)?.body?.slice(0, 70) || "Awaiting review")}</p>
              </button>`;
          }).join("") : '<div class="empty-state">No consultation requests yet.</div>'}
        </div>
        <div class="connected-detail">
          ${selectedRequest ? `
            <article class="recommendation-card">
              <div class="card-head">
                <div>
                  <span>${safe(selectedRequest.type)} - ${safe(selectedRequest.universityName || "University not selected")}</span>
                  <h3>${safe(selectedRequest.title)}</h3>
                </div>
                <strong>${safe(selectedRequest.status)}</strong>
              </div>
              <p><strong>Question:</strong> ${safe(selectedRequest.question)}</p>
              ${opportunityContext(selectedRequest)}
              ${timeline(selectedRequest)}
              ${selectedRequest.status !== "Closed" ? `
                <label>Follow-up message
                  <textarea data-request-message="${safe(selectedRequest.id)}" placeholder="Write a follow-up response..."></textarea>
                </label>
                <div class="compact-actions-row">
                  <button class="primary-action" data-request-action="follow-up" data-request-id="${safe(selectedRequest.id)}" type="button">Send follow-up</button>
                  <button class="secondary-action" data-request-action="close" data-request-id="${safe(selectedRequest.id)}" type="button">Mark resolved</button>
                </div>
              ` : `
                <div class="compact-actions-row">
                  <button class="secondary-action" data-request-action="reopen" data-request-id="${safe(selectedRequest.id)}" type="button">Reopen discussion</button>
                </div>
              `}
            </article>
          ` : '<div class="empty-state">Select a conversation.</div>'}
        </div>
      </div>`;

    const recommendationsTab = `
      <div id="candidateConsultationRecommendationsTab">
        <div id="candidateSharedAdvisorNotes"></div>
        <div id="candidateRecommendationInbox"></div>
      </div>`;

    root.innerHTML = `
      <div class="section-title">
        <div>
          <p class="eyebrow">Candidate Career OS</p>
          <h2>Consultation</h2>
          <p class="panel-note">Ask your university career team for advice, review conversations, and explore recommendations.</p>
        </div>
      </div>
      <div class="compact-actions-row connected-tabs" style="margin-bottom: 20px;">
        ${tab("new", "New consultation")}
        ${tab("requests", "Conversations")}
        ${tab("recommendations", "University recommendations")}
      </div>
      ${requestError ? `<p class="form-error">${safe(requestError)}</p>` : ""}
      <div class="guidance-workspace">
        ${activeTab === "new" ? form : activeTab === "requests" ? listAndDetail : recommendationsTab}
      </div>`;

    if (activeTab === "recommendations") {
      window.CareerOSGuidance?.renderCandidateInbox?.();
    }
  }

  function renderUniversity() {
    if (window.CareerOSSupportTickets?.renderUniversity) return window.CareerOSSupportTickets.renderUniversity();
    const root = document.querySelector("#universityGuidanceApp");
    if (!root) return;
    root.querySelector("#guidanceInboxPanel")?.remove();
    if (window.CareerOSModuleNavigation?.active?.("university") !== "guidance-inbox") return;
    const universityOptions = uniqueOptions(universityRequests.map((request) => ({ value:request.universityId, label:request.universityName || request.universityId })));
    const statusOptions = uniqueOptions(universityRequests.map((request) => ({ value:request.status, label:request.status })));
    const typeOptions = uniqueOptions(universityRequests.map((request) => ({ value:request.type, label:request.type })));
    const visible = universityRequests.filter((request) => (
      (!universityFilters.universityId || request.universityId === universityFilters.universityId)
      && (!universityFilters.status || request.status === universityFilters.status)
      && (!universityFilters.type || request.type === universityFilters.type)
    ));
    const selected = visible.find((request) => request.id === selectedUniversityRequestId) || visible[0] || null;
    if (selected) selectedUniversityRequestId = selected.id;
    const panel = document.createElement("section");
    panel.className = "panel";
    panel.id = "guidanceInboxPanel";
    panel.innerHTML = `
      <div class="panel-heading split">
        <div>
          <p class="eyebrow">Advisor workspace</p>
          <h2>Student Guidance Inbox</h2>
          <p class="panel-note">Respond to fictional students across university contexts. Filters change this view, not access.</p>
        </div>
        <span class="demo-badge">${visible.length} visible</span>
      </div>
      ${requestError ? `<p class="status-banner error">${safe(requestError)}</p>` : ""}
      <div class="aggregate-filter-row">
        <label>University<select data-university-inbox-filter="universityId">${filterOptions(universityOptions, universityFilters.universityId, "All universities")}</select></label>
        <label>Status<select data-university-inbox-filter="status">${filterOptions(statusOptions, universityFilters.status, "All statuses")}</select></label>
        <label>Consultation type<select data-university-inbox-filter="type">${filterOptions(typeOptions, universityFilters.type, "All consultation types")}</select></label>
      </div>
      <div class="university-student-layout">
        <div class="guidance-inbox-list">
          ${visible.length ? visible.map((request) => {
            const latest = (request.messages || []).filter((message) => message.visibility !== "internal" && message.visibility !== "internal-advisor-note").at(-1);
            return `
            <button class="university-student-card${request.id === selected?.id ? " is-selected" : ""}" data-open-guidance-request="${safe(request.id)}" type="button">
              <div class="card-head">
                <div>
                  <span>${safe(request.candidateName || request.studentId)} | ${safe(request.universityName || "University not selected")}</span>
                  <h3>${safe(request.title)}</h3>
                </div>
                <strong>${safe(request.status)}</strong>
              </div>
              <p>${safe(request.type)} | ${safe(request.urgency || "Normal")}</p>
              <p class="panel-note">${safe(latest?.body || request.question).slice(0, 100)} | ${safe(formatTime(request.updatedAt || latest?.createdAt || request.createdAt))}</p>
            </button>`;
          }).join("") : '<div class="empty-state">No consultations match these filters.</div>'}
        </div>
        <div class="university-student-detail">
          ${selected ? `
            <article class="recommendation-card">
              <div class="card-head">
                <div>
                  <span>${safe(selected.candidateName || selected.studentId)} | ${safe(selected.universityName || "University not selected")}</span>
                  <h3>${safe(selected.title)}</h3>
                </div>
                <strong>${safe(selected.status)}</strong>
              </div>
              <p>${safe(selected.type)} | ${safe(selected.urgency || "Normal")} | Updated ${safe(formatTime(selected.updatedAt || selected.createdAt))}</p>
              <p><strong>Question:</strong> ${safe(selected.question)}</p>
              ${opportunityContext(selected)}
              <p class="muted">Shared consent: ${safe(Object.keys(selected.consent || {}).filter((key) => selected.consent[key]).join(", "))}</p>
              ${timeline(selected)}
              <form data-advisor-form="${safe(selected.id)}" data-thread-university="${safe(selected.universityId)}">
                <label>Advisor response
                  <textarea name="body" placeholder="Summary, next steps, or follow-up question" required></textarea>
                </label>
                <div class="compact-actions-row">
                  <button class="primary-action" type="submit">Send to candidate</button>
                </div>
              </form>
            </article>` : '<div class="empty-state">Select a guidance request.</div>'}
        </div>
      </div>`;
    root.prepend(panel);
  }

  function payload(form) {
    const data = new FormData(form);
    const contextRaw = data.get("contextData");
    let opportunityContextData = null;
    if (contextRaw) {
      try { opportunityContextData = JSON.parse(contextRaw); } catch {}
    }
    return {
      type: data.get("type"),
      urgency: data.get("urgency"),
      title: data.get("title"),
      question: data.get("question"),
      notes: data.get("notes"),
      consent: {
        courses: data.get("courses") === "on",
        skills: data.get("skills") === "on",
        experience: data.get("experience") === "on",
        preferences: data.get("preferences") === "on"
      },
      opportunityContext: opportunityContextData
    };
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderCandidate();
    renderUniversity();
    refreshRequests();

    document.addEventListener("click", async (event) => {
      const tab = event.target.closest("[data-guidance-tab]");
      if (tab) {
        activeTab = tab.dataset.guidanceTab;
        renderCandidate();
        return;
      }

      const openCandReq = event.target.closest("[data-open-candidate-request]");
      if (openCandReq) {
        selectedRequestId = openCandReq.dataset.openCandidateRequest;
        renderCandidate();
        return;
      }

      const action = event.target.closest("[data-request-action]");
      const openRequest = event.target.closest("[data-open-guidance-request]");
      if (openRequest) {
        selectedUniversityRequestId = openRequest.dataset.openGuidanceRequest;
        renderUniversity();
        return;
      }

      try {
        if (action?.dataset.requestAction === "close") {
          await api(candidateHeaders, `/api/guidance/requests/${encodeURIComponent(action.dataset.requestId)}`, { method: "PATCH", body: JSON.stringify({ status: "Closed" }) });
        }
        if (action?.dataset.requestAction === "reopen") {
          await api(candidateHeaders, `/api/guidance/requests/${encodeURIComponent(action.dataset.requestId)}`, { method: "PATCH", body: JSON.stringify({ status: "Submitted" }) });
        }
        if (action?.dataset.requestAction === "follow-up") {
          const body = document.querySelector(`[data-request-message="${CSS.escape(action.dataset.requestId)}"]`)?.value.trim();
          if (body) {
            await api(candidateHeaders, `/api/guidance/requests/${encodeURIComponent(action.dataset.requestId)}/messages`, { method: "POST", body: JSON.stringify({ body }) });
          }
        }
        if (action) await refreshRequests();
      } catch (error) {
        requestError = error.message;
        renderCandidate();
        renderUniversity();
      }
    });

    document.addEventListener("change", (event) => {
      const filter = event.target.closest("[data-university-inbox-filter]");
      if (!filter) return;
      universityFilters[filter.dataset.universityInboxFilter] = filter.value;
      selectedUniversityRequestId = "";
      renderUniversity();
    });

    document.addEventListener("submit", async (event) => {
      const advisorForm = event.target.closest("[data-advisor-form]");
      if (advisorForm) {
        event.preventDefault();
        try {
          const body = new FormData(advisorForm).get("body")?.trim();
          if (body) {
            await api(advisorHeaders, `/api/guidance/requests/${encodeURIComponent(advisorForm.dataset.advisorForm)}/messages`, { method: "POST", body: JSON.stringify({ body }) });
          }
          requestError = "";
          await refreshRequests();
        } catch (error) {
          requestError = error.message;
          renderUniversity();
        }
        return;
      }

      if (event.target.id !== "candidateConsultationForm") return;
      event.preventDefault();
      try {
        await api(candidateHeaders, "/api/guidance/requests", { method: "POST", body: JSON.stringify(payload(event.target)) });
        requestError = "";
        prefilledData = null;
        activeTab = "requests";
        await refreshRequests();
      } catch (error) {
        requestError = error.message;
        renderCandidate();
      }
    });
  });

  window.CareerOSGuidanceExtensions = { renderCandidate, renderUniversity, refreshRequests, prefillConsultation };
})();
