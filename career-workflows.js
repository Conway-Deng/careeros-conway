(() => {
  "use strict";

  const candidateHeaders = { "x-careeros-demo-role":"candidate", "x-careeros-demo-id":"demo-ucsi-aisha-rahman" };
  const employerHeaders = { "x-careeros-demo-role":"employer", "x-careeros-demo-id":"demo-employer-operations" };
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "\"":"&quot;", "'":"&#39;" }[char]));
  const slug = (value) => String(value || "company").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const formatTime = (value) => value ? new Date(value).toLocaleString("en-MY", { dateStyle:"medium", timeStyle:"short" }) : "Not recorded";

  let marketplaceTab = "public";
  let selectedJobId = "";
  let jobs = [];
  let applications = [];
  let selectedCandidateApplicationId = "";
  let conversations = [];
  let selectedCandidateConversationId = "";
  let employerApplications = [];
  let selectedEmployerApplicationId = "";
  let employerEnquiries = [];
  let selectedEmployerEnquiryId = "";
  let employerCompanies = [];
  let employerCompanyFilter = "";
  let publicCandidates = [];
  let pending = false;
  let searchTimer;
  let candidateMarketplaceRenderVersion = 0;
  let candidateRecordsPromise = null;

  async function api(headers, path, options = {}) {
    const request = async () => {
      const response = await fetch(path, { ...options, headers:{ "Content-Type":"application/json", ...headers, ...(options.headers || {}) } });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw Error(payload.message || "The connected workflow is unavailable.");
      return payload;
    };
    if ((options.method || "GET").toUpperCase() !== "GET") {
      const payload = await request();
      window.CareerOSDataLoader.invalidate(`${headers["x-careeros-demo-role"] || "shared"}:/api/workflows`);
      return payload;
    }
    const role = headers["x-careeros-demo-role"] || "shared";
    return window.CareerOSDataLoader.load(`${role}:${path}`, request, { ttl:15000, force:options.force === true });
  }

  async function loadJobs() {
    try {
      jobs = await window.CareerOSDataLoader.load("static:market-jobs:/data/market-jobs.json", async () => {
        const response = await fetch("/data/market-jobs.json");
        if (!response.ok) throw Error("Market snapshot is unavailable.");
        return response.json();
      }, { ttl:Infinity });
    } catch {
      jobs = jobs.length ? jobs : [];
    }
    return jobs;
  }

  async function cvSnapshot() {
    if (window.CareerOSCandidateProfile?.getCvSnapshot) return window.CareerOSCandidateProfile.getCvSnapshot();
    return {
      name:document.querySelector("#studentName")?.value || "Candidate",
      university:document.querySelector("#studentUniversity")?.value || "University not selected",
      programme:document.querySelector("#studentDegree")?.selectedOptions?.[0]?.textContent || "Programme not selected",
      studyStage:document.querySelector("#studentYear")?.value || "",
      careerSummary:document.querySelector("#studentEvidence")?.value || "",
      submittedAt:new Date().toISOString(),
    };
  }

  function marketplaceRoot() {
    const view = document.querySelector("#view-marketplace");
    if (!view) return null;
    let root = view.querySelector("#connectedMarketplaceWorkspace");
    if (!root) {
      root = document.createElement("section");
      root.id = "connectedMarketplaceWorkspace";
      root.className = "panel connected-marketplace";
      const header = view.querySelector(".page-header");
      if (header?.after) header.after(root);
      else if (view.prepend) view.prepend(root);
      else view.append?.(root);
    }
    return root;
  }

  function setStatus(message, tone = "") {
    const target = document.querySelector("[data-workflow-status]");
    if (!target) return;
    target.textContent = message;
    target.dataset.tone = tone;
  }

  function marketTabs() {
    return `<div class="compact-actions-row connected-tabs">${[
      ["public", "Public Jobs"],
      ["partners", "University Partner Opportunities"],
      ["applications", "My Applications & Messages"],
    ].map(([id, label]) => `<button class="${marketplaceTab === id ? "primary-action" : "secondary-action"}" data-market-workflow-tab="${id}" type="button">${label}</button>`).join("")}</div>`;
  }

  async function refreshCandidateRecords() {
    if (candidateRecordsPromise) return candidateRecordsPromise;
    const pendingRecords = Promise.all([
      api(candidateHeaders, "/api/workflows/applications"),
      api(candidateHeaders, "/api/workflows/outreach"),
      loadJobs(),
    ]).then(([apps, outreach]) => {
      applications = apps.applications || [];
      conversations = outreach.threads || [];
    });
    candidateRecordsPromise = pendingRecords;
    try {
      await pendingRecords;
    } finally {
      if (candidateRecordsPromise === pendingRecords) candidateRecordsPromise = null;
    }
  }

  function finishCandidateMarketplaceLoad(content) {
    try {
      window.CareerOSDataLoader?.renderState?.(content, "ready");
    } catch {
      content?.setAttribute?.("aria-busy", "false");
    }
  }

  function messageTimeline(messages = []) {
    return `<ol class="guidance-timeline">${messages.map((message) => `<li><strong>${safe(message.senderRole)}</strong><p>${safe(message.body)}</p></li>`).join("")}</ol>`;
  }

  function candidateApplicationCard(item) {
    const isExpanded = item.id === selectedCandidateApplicationId && Array.isArray(item.messages);
    const latest = item.messages?.at(-1);
    const timeText = formatTime(item.updatedAt || latest?.createdAt || item.createdAt);
    const summary = latest?.body || item.coverNote || "Application submitted.";

    return `<article class="market-record-card${isExpanded ? " is-expanded is-selected" : ""}" data-record-id="${safe(item.id)}">
      <button class="market-record-card-header${isExpanded ? " is-selected" : ""}" data-open-candidate-application="${safe(item.id)}" type="button" aria-expanded="${isExpanded ? "true" : "false"}" aria-controls="market-app-detail-${safe(item.id)}">
        <div class="card-head-row">
          <div class="card-head-main">
            <span class="badge secondary-badge">Application · ${safe(item.companyName || item.companyId)}</span>
            <h3 class="card-title">${safe(item.roleTitle)}</h3>
          </div>
          <div class="card-head-meta">
            <strong class="status-badge">${safe(item.status)}${item.unread ? " · Unread" : ""}</strong>
            <svg class="accordion-chevron" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" aria-hidden="true" style="transition: transform 0.2s ease; transform: ${isExpanded ? "rotate(180deg)" : "rotate(0deg)"}; color: var(--muted, #6e7280);"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
          </div>
        </div>
        <p class="card-summary-text">${safe(summary)}</p>
        <p class="card-tags-text">Updated ${safe(timeText)}</p>
      </button>
      ${isExpanded ? `
        <div id="market-app-detail-${safe(item.id)}" class="market-record-card-body">
          <div class="card-detail-divider"></div>
          <p class="panel-note">Submitted CV version ${safe(item.cvSnapshot?.version || item.cvSnapshot?.data?.version || "recorded")}</p>
          ${messageTimeline(item.messages)}
          <label class="reply-label">Reply<textarea data-candidate-application-reply="${safe(item.id)}" placeholder="Write a message..."></textarea></label>
          <div class="compact-actions-row">
            <button class="primary-action" data-send-candidate-application-reply="${safe(item.id)}" type="button">Send message</button>
            <button class="secondary-action" data-open-candidate-application="${safe(item.id)}" type="button">Close</button>
          </div>
        </div>
      ` : ""}
    </article>`;
  }

  function candidateConversationCard(item) {
    const job = jobs.find((record) => record.id === item.jobId || record.externalId === item.jobId);
    const isEnquiry = item.sourceType !== "employer_outreach";
    const isExpanded = item.id === selectedCandidateConversationId;
    const latest = item.latestMessage || item.messages?.at(-1);
    const typeLabel = item.sourceType === "cv_expression_of_interest" ? "CV expression of interest" : item.sourceType === "university_opportunity" ? "University opportunity enquiry" : item.sourceType === "university_referral" ? "University referral conversation" : item.sourceType === "public_job" ? "Employer enquiry" : item.recordType || "Employer outreach";
    const timeText = formatTime(item.updatedAt || latest?.createdAt || item.createdAt);
    const summary = latest?.body || "Conversation started.";

    return `<article class="market-record-card${isExpanded ? " is-expanded is-selected" : ""}" data-record-id="${safe(item.id)}">
      <button class="market-record-card-header${isExpanded ? " is-selected" : ""}" data-open-candidate-conversation="${safe(item.id)}" type="button" aria-expanded="${isExpanded ? "true" : "false"}" aria-controls="market-conv-detail-${safe(item.id)}">
        <div class="card-head-row">
          <div class="card-head-main">
            <span class="badge secondary-badge">${safe(typeLabel)} · ${safe(item.companyName || item.companyId)}</span>
            <h3 class="card-title">${safe(item.roleTitle || item.subject)}</h3>
          </div>
          <div class="card-head-meta">
            <strong class="status-badge">${safe(item.status)}${item.unread ? " · Unread" : ""}</strong>
            <svg class="accordion-chevron" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" aria-hidden="true" style="transition: transform 0.2s ease; transform: ${isExpanded ? "rotate(180deg)" : "rotate(0deg)"}; color: var(--muted, #6e7280);"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
          </div>
        </div>
        <p class="card-summary-text">${safe(summary)}</p>
        <p class="card-tags-text">Updated ${safe(timeText)}</p>
      </button>
      ${isExpanded ? `
        <div id="market-conv-detail-${safe(item.id)}" class="market-record-card-body">
          <div class="card-detail-divider"></div>
          ${job ? `<p class="job-context-note"><strong>${isEnquiry ? "Job context" : "Proposed job"}:</strong> ${safe(job.title)} | ${safe(job.company)}</p>` : ""}
          ${messageTimeline(item.messages)}
          ${item.status !== "Dismissed" ? `
            <label class="reply-label">Reply<textarea data-conversation-reply="${safe(item.id)}" placeholder="Write a reply..."></textarea></label>
            <div class="compact-actions-row">
              <button class="primary-action" data-send-conversation-reply="${safe(item.id)}" data-conversation-type="${isEnquiry ? "enquiry" : "outreach"}" type="button">Reply</button>
              ${!isEnquiry && job ? `<button class="secondary-action" data-view-outreach-job="${safe(item.jobId)}" type="button">View job</button><button class="secondary-action" data-save-outreach-job="${safe(item.id)}" type="button">${item.savedJob ? "Job saved" : "Save job"}</button><button class="primary-action" data-apply-outreach-job="${safe(item.jobId)}" type="button">Apply</button>` : ""}
              ${!isEnquiry ? `<button class="subtle-link" data-dismiss-outreach="${safe(item.id)}" type="button">Dismiss</button>` : ""}
              <button class="secondary-action" data-open-candidate-conversation="${safe(item.id)}" type="button">Close</button>
            </div>
          ` : `<p class="panel-note">This outreach has been dismissed.</p>`}
        </div>
      ` : ""}
    </article>`;
  }

  function renderCandidateRecords(root) {
    const rows = [...applications.map((item) => ({ ...item, kind:"application" })), ...conversations.map((item) => ({ ...item, kind:"conversation" }))]
      .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
    root.querySelector("[data-market-content]").innerHTML = rows.length
      ? `<div class="market-record-accordion-list">${rows.map((item) => item.kind === "application" ? candidateApplicationCard(item) : candidateConversationCard(item)).join("")}</div>`
      : '<div class="empty-state">No applications, enquiries, or Employer messages yet.</div>';
  }

  async function renderPartners(root) {
    return window.CareerOSPartnerOpportunities?.renderCandidate?.(root);
  }

  async function renderCandidateModule(module) {
    if (module !== "marketplace") {
      candidateMarketplaceRenderVersion += 1;
      const existing = document.querySelector("#view-marketplace")?.querySelector("#connectedMarketplaceWorkspace");
      finishCandidateMarketplaceLoad(existing?.querySelector("[data-market-content]"));
      return;
    }
    const renderVersion = ++candidateMarketplaceRenderVersion;
    const root = marketplaceRoot();
    if (!root) return;
    const previousContent = root.dataset.marketplaceTab === marketplaceTab ? root.querySelector("[data-market-content]")?.innerHTML || "" : "";
    root.innerHTML = `<div class="section-title"><div><p class="eyebrow">Candidate Career Marketplace</p><h2>Jobs, partner opportunities, applications and messages</h2></div></div>${marketTabs()}<p class="save-message" data-workflow-status role="status"></p><div data-market-content></div>`;
    root.dataset.marketplaceTab = marketplaceTab;
    if (previousContent) root.querySelector("[data-market-content]").innerHTML = previousContent;
    document.querySelector(".marketplace-layout")?.classList.toggle("module-hidden", marketplaceTab !== "public");
    if (marketplaceTab === "partners") await renderPartners(root);
    if (marketplaceTab === "applications") {
      const content = root.querySelector("[data-market-content]");
      window.CareerOSDataLoader.renderState(content, applications.length || conversations.length ? "refreshing" : "loading", {preserveContent:applications.length + conversations.length > 0, loadingText:"Loading applications...", retryKey:"candidate-applications"});
      try {
        await refreshCandidateRecords();
        if (renderVersion !== candidateMarketplaceRenderVersion) return;
        const currentRoot = marketplaceRoot();
        const currentContent = currentRoot?.querySelector("[data-market-content]");
        if (!currentRoot || !currentContent) return;
        renderCandidateRecords(currentRoot);
        window.CareerOSDataLoader.renderState(currentContent, applications.length || conversations.length ? "ready" : "empty");
      } catch {
        if (renderVersion !== candidateMarketplaceRenderVersion) return;
        const currentContent = marketplaceRoot()?.querySelector("[data-market-content]");
        if (currentContent) window.CareerOSDataLoader.renderState(currentContent, "error", {retryKey:"candidate-applications"});
      }
    }
  }

  async function applyJob(job, sourceType = "public-job", roleTitle = "") {
    if (pending) return;
    pending = true;
    setStatus("Submitting application...");
    try {
      const note = document.querySelector("[data-cover-note]")?.value || "";
      await api(candidateHeaders, "/api/workflows/applications", {
        method:"POST",
        body:JSON.stringify({
          sourceType,
          jobId:job.id || job.externalId,
          companyId:job.companyId || slug(job.company),
          companyName:job.company,
          roleTitle:roleTitle || job.title,
          coverNote:note,
          cvSnapshot:await cvSnapshot(),
        }),
      });
      marketplaceTab = "applications";
      await renderCandidateModule("marketplace");
      setStatus("Application submitted.", "success");
    } finally {
      pending = false;
    }
  }

  async function contactEmployer(job, message = "Hello, I am interested in discussing this opportunity with your team.", context = {}) {
    if (pending) return;
    pending = true;
    setStatus("Sending enquiry...");
    try {
      await api(candidateHeaders, "/api/workflows/enquiries", {
        method:"POST",
        body:JSON.stringify({
          companyId:job.companyId || slug(job.company),
          companyName:job.company || job.companyName || "",
          jobId:context.jobId === undefined ? job.id || job.externalId || "" : context.jobId,
          opportunityId:context.opportunityId || "",
          roleTitle:context.roleTitle || job.title || "Opportunity enquiry",
          subject:context.subject || `Enquiry about ${context.roleTitle || job.title || "an opportunity"}`,
          body:message,
          sourceType:context.sourceType || (context.opportunityId ? "university_opportunity" : "public_job"),
        }),
      });
      marketplaceTab = "applications";
      await renderCandidateModule("marketplace");
      setStatus("Employer enquiry sent. No application was created.", "success");
    } finally {
      pending = false;
    }
  }

  function employerCompanyOptions() {
    const ids = new Map(employerCompanies.map((company) => [company.id, company.name || company.id]));
    [...employerApplications, ...employerEnquiries].forEach((item) => ids.set(item.companyId, item.companyName || ids.get(item.companyId) || item.companyId));
    return [...ids.entries()].sort((a, b) => a[1].localeCompare(b[1])).map(([id, name]) => `<option value="${safe(id)}"${id === employerCompanyFilter ? " selected" : ""}>${safe(name)}</option>`).join("");
  }

  function employerApplicationCard(item) {
    const isExpanded = item.id === selectedEmployerApplicationId && Array.isArray(item.messages);
    const canReview = ["Submitted","Under review","Applied","University review","Referred"].includes(item.status);
    const canInterview = item.status === "Employer reviewing";
    const latest = item.messages?.at(-1);
    const candidateName = item.candidateName || item.cvSnapshot?.data?.name || item.candidateId;
    const universityName = item.universityName || item.universityId || "University not selected";
    const timeText = formatTime(item.updatedAt || latest?.createdAt || item.createdAt);
    const summary = item.coverNote || latest?.body || "No Candidate note";

    return `<article class="employer-record-card${isExpanded ? " is-expanded is-selected" : ""}" data-record-id="${safe(item.id)}">
      <button class="employer-record-card-header${isExpanded ? " is-selected" : ""}" data-open-employer-application="${safe(item.id)}" type="button" aria-expanded="${isExpanded ? "true" : "false"}" aria-controls="emp-app-detail-${safe(item.id)}">
        <div class="card-head-row">
          <div class="card-head-main">
            <span class="badge secondary-badge">Application · ${safe(item.companyName || item.companyId)}</span>
            <h3 class="card-title">${safe(item.roleTitle)}</h3>
            <p class="card-subtitle-text"><strong>Candidate:</strong> ${safe(candidateName)} · <strong>University:</strong> ${safe(universityName)}</p>
          </div>
          <div class="card-head-meta">
            <strong class="status-badge">${safe(item.status)}${item.unread ? " · Unread" : ""}</strong>
            <svg class="accordion-chevron" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" aria-hidden="true" style="transition: transform 0.2s ease; transform: ${isExpanded ? "rotate(180deg)" : "rotate(0deg)"}; color: var(--muted, #6e7280);"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
          </div>
        </div>
        <p class="card-summary-text">${safe(summary)}</p>
        <p class="card-tags-text">Updated ${safe(timeText)}</p>
      </button>
      ${isExpanded ? `
        <div id="emp-app-detail-${safe(item.id)}" class="employer-record-card-body">
          <div class="card-detail-divider"></div>
          <p class="panel-note"><strong>Submitted CV snapshot:</strong> ${safe(item.cvSnapshot?.data?.name || "Candidate")} | ${safe(item.cvSnapshot?.data?.programme || "Programme not selected")}</p>
          ${messageTimeline(item.messages)}
          <label class="reply-label">Reply<textarea data-employer-application-reply="${safe(item.id)}" placeholder="Write a reply..."></textarea></label>
          <div class="compact-actions-row">
            <button class="primary-action" data-send-employer-application-reply="${safe(item.id)}" type="button">Reply</button>
            ${canReview ? `<button class="secondary-action" data-employer-reviewing="${safe(item.id)}" type="button">Mark Employer reviewing</button>` : ""}
            ${canInterview ? `<button class="secondary-action" data-employer-interview="${safe(item.id)}" type="button">Request interview</button>` : ""}
            <button class="secondary-action" data-open-employer-application="${safe(item.id)}" type="button">Close</button>
          </div>
          <div data-employer-insight="${safe(item.id)}"></div>
        </div>
      ` : ""}
    </article>`;
  }

  function employerEnquiryCard(item) {
    const isExpanded = item.id === selectedEmployerEnquiryId;
    const latest = item.latestMessage || item.messages?.at(-1);
    const typeLabel = item.sourceType === "cv_expression_of_interest" ? "CV expression of interest" : item.sourceType === "university_opportunity" ? "University opportunity enquiry" : item.sourceType === "university_referral" ? "University referral conversation" : item.sourceType === "public_job" ? "Employer enquiry" : "Employer outreach";
    const candidateName = item.candidateName || item.candidateId;
    const timeText = formatTime(item.updatedAt || latest?.createdAt || item.createdAt);
    const summary = latest?.body || "Conversation started.";

    return `<article class="employer-record-card${isExpanded ? " is-expanded is-selected" : ""}" data-record-id="${safe(item.id)}">
      <button class="employer-record-card-header${isExpanded ? " is-selected" : ""}" data-open-employer-enquiry="${safe(item.id)}" type="button" aria-expanded="${isExpanded ? "true" : "false"}" aria-controls="emp-enq-detail-${safe(item.id)}">
        <div class="card-head-row">
          <div class="card-head-main">
            <span class="badge secondary-badge">${safe(typeLabel)} · ${safe(item.companyName || item.companyId)}</span>
            <h3 class="card-title">${safe(item.roleTitle || item.subject)}</h3>
            <p class="card-subtitle-text"><strong>Candidate:</strong> ${safe(candidateName)}</p>
          </div>
          <div class="card-head-meta">
            <strong class="status-badge">${safe(item.status)}${item.unread ? " · Unread" : ""}</strong>
            <svg class="accordion-chevron" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" aria-hidden="true" style="transition: transform 0.2s ease; transform: ${isExpanded ? "rotate(180deg)" : "rotate(0deg)"}; color: var(--muted, #6e7280);"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
          </div>
        </div>
        <p class="card-summary-text">${safe(summary)}</p>
        <p class="card-tags-text">Updated ${safe(timeText)}</p>
      </button>
      ${isExpanded ? `
        <div id="emp-enq-detail-${safe(item.id)}" class="employer-record-card-body">
          <div class="card-detail-divider"></div>
          ${messageTimeline(item.messages)}
          <label class="reply-label">Reply<textarea data-employer-enquiry-reply="${safe(item.id)}" placeholder="Write a reply..."></textarea></label>
          <div class="compact-actions-row">
            <button class="primary-action" data-send-employer-enquiry-reply="${safe(item.id)}" type="button">Reply</button>
            <button class="secondary-action" data-open-employer-enquiry="${safe(item.id)}" type="button">Close</button>
          </div>
        </div>
      ` : ""}
    </article>`;
  }

  function renderEmployerInbox(target) {
    const visibleApplications = employerApplications.filter((item) => !employerCompanyFilter || item.companyId === employerCompanyFilter);
    const visibleEnquiries = employerEnquiries.filter((item) => !employerCompanyFilter || item.companyId === employerCompanyFilter);
    const rows = [...visibleApplications.map((item) => ({ ...item, kind:"application" })), ...visibleEnquiries.map((item) => ({ ...item, kind:"enquiry" }))]
      .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
    target.innerHTML = `<div class="aggregate-filter-row"><label>Company<select data-employer-company-filter><option value="">All companies</option>${employerCompanyOptions()}</select></label><span>${rows.length} visible record${rows.length === 1 ? "" : "s"}</span></div>${rows.length ? `<div class="employer-record-accordion-list">${rows.map((item) => item.kind === "application" ? employerApplicationCard(item) : employerEnquiryCard(item)).join("")}</div>` : '<div class="empty-state">No Candidate applications or enquiries match this company filter.</div>'}`;
  }

  async function renderEmployerModule(module, target) {
    if (!target) return;
    if (module === "university-partnerships") {
      try { await window.CareerOSPartnerOpportunities?.renderEmployer?.(target); }
      catch { window.CareerOSDataLoader.renderState(target, "error", {retryKey:"employer-partners"}); }
      return;
    }
    const hasContent = Boolean(target.innerHTML.trim());
    window.CareerOSDataLoader.renderState(target, hasContent ? "refreshing" : "loading", {preserveContent:hasContent, loadingText:module === "applications" ? "Loading applications..." : "Loading data...", retryKey:`employer-${module}`});
    if (module === "applications") {
      try {
        const [applicationResult, enquiryResult, companyResult] = await Promise.all([
          api(employerHeaders, "/api/workflows/applications"),
          api(employerHeaders, "/api/workflows/enquiries"),
          api(employerHeaders, "/api/workflows/company-contexts"),
        ]);
        employerApplications = applicationResult.applications || [];
        employerEnquiries = enquiryResult.enquiries || [];
        employerCompanies = companyResult.companies || [];
        renderEmployerInbox(target);
        window.CareerOSDataLoader.renderState(target, "ready");
      } catch { window.CareerOSDataLoader.renderState(target, "error", {retryKey:"employer-applications"}); }
    }
  }

  async function findJob(jobId) {
    const allJobs = await loadJobs();
    return allJobs.find((item) => item.id === jobId || item.externalId === jobId)
      || window.CareerOSWorkflows?.getMarketJobs?.().find((item) => item.id === jobId || item.externalId === jobId);
  }

  async function handleClick(event) {
    const tab = event.target.closest("[data-market-workflow-tab]");
    if (tab) { marketplaceTab = tab.dataset.marketWorkflowTab; await renderCandidateModule("marketplace"); return; }
    const retry = event.target.closest("[data-loader-retry]");
    if (retry?.dataset.loaderRetry === "candidate-applications") { window.CareerOSDataLoader.invalidate("candidate:/api/workflows"); await renderCandidateModule("marketplace"); return; }
    if (retry?.dataset.loaderRetry === "employer-applications") { window.CareerOSDataLoader.invalidate("employer:/api/workflows"); window.CareerOSConnectedPortals?.renderEmployer?.("applications"); return; }
    const openCandidateApplication = event.target.closest("[data-open-candidate-application]");
    if (openCandidateApplication) {
      const id = openCandidateApplication.dataset.openCandidateApplication;
      if (selectedCandidateApplicationId === id) { selectedCandidateApplicationId = ""; renderCandidateRecords(marketplaceRoot()); return; }
      selectedCandidateApplicationId = id;
      const detail = (await api(candidateHeaders, `/api/workflows/applications/${encodeURIComponent(selectedCandidateApplicationId)}`)).application;
      applications = applications.map((item) => item.id === detail.id ? detail : item);
      renderCandidateRecords(marketplaceRoot());
      return;
    }
    const openEmployerApplication = event.target.closest("[data-open-employer-application]");
    if (openEmployerApplication) {
      const id = openEmployerApplication.dataset.openEmployerApplication;
      const target = openEmployerApplication.closest("[data-employer-module]");
      if (selectedEmployerApplicationId === id) { selectedEmployerApplicationId = ""; if (target) renderEmployerInbox(target); return; }
      selectedEmployerApplicationId = id;
      selectedEmployerEnquiryId = "";
      const detail = (await api(employerHeaders, `/api/workflows/applications/${encodeURIComponent(selectedEmployerApplicationId)}`)).application;
      employerApplications = employerApplications.map((item) => item.id === detail.id ? detail : item);
      if (target) renderEmployerInbox(target);
      return;
    }
    const openCandidateConversation = event.target.closest("[data-open-candidate-conversation]");
    if (openCandidateConversation) { const id=openCandidateConversation.dataset.openCandidateConversation;selectedCandidateConversationId=selectedCandidateConversationId===id?"":id;renderCandidateRecords(marketplaceRoot());return; }
    const openEmployerEnquiry = event.target.closest("[data-open-employer-enquiry]");
    if (openEmployerEnquiry) {
      const id = openEmployerEnquiry.dataset.openEmployerEnquiry;
      selectedEmployerEnquiryId = selectedEmployerEnquiryId === id ? "" : id;
      selectedEmployerApplicationId = "";
      const target = openEmployerEnquiry.closest("[data-employer-module]");
      if (target) renderEmployerInbox(target);
      return;
    }
    const apply = event.target.closest("[data-apply-job]");
    if (apply) { const job = await findJob(apply.dataset.applyJob); if (job) await applyJob(job); return; }
    const contact = event.target.closest("[data-contact-job]");
    if (contact) { const job = await findJob(contact.dataset.contactJob); if (job) await contactEmployer(job); return; }
    const candidateReply = event.target.closest("[data-send-candidate-application-reply]");
    if (candidateReply) { const input = document.querySelector(`[data-candidate-application-reply="${CSS.escape(candidateReply.dataset.sendCandidateApplicationReply)}"]`); if (input?.value.trim()) await api(candidateHeaders, `/api/workflows/applications/${candidateReply.dataset.sendCandidateApplicationReply}/messages`, { method:"POST", body:JSON.stringify({ body:input.value.trim(), clientMessageId:`candidate-${Date.now()}` }) }); await renderCandidateModule("marketplace"); return; }
    const conversationReply = event.target.closest("[data-send-conversation-reply]");
    if (conversationReply) { const input = document.querySelector(`[data-conversation-reply="${CSS.escape(conversationReply.dataset.sendConversationReply)}"]`); if (input?.value.trim()) { const surface = conversationReply.dataset.conversationType === "enquiry" ? "enquiries" : "outreach"; await api(candidateHeaders, `/api/workflows/${surface}/${conversationReply.dataset.sendConversationReply}/messages`, { method:"POST", body:JSON.stringify({ body:input.value.trim(), clientMessageId:`candidate-${Date.now()}` }) }); } await renderCandidateModule("marketplace"); return; }
    const employerApplicationReply = event.target.closest("[data-send-employer-application-reply]");
    if (employerApplicationReply) { const input = document.querySelector(`[data-employer-application-reply="${CSS.escape(employerApplicationReply.dataset.sendEmployerApplicationReply)}"]`); if (input?.value.trim()) await api(employerHeaders, `/api/workflows/applications/${employerApplicationReply.dataset.sendEmployerApplicationReply}/messages`, { method:"POST", body:JSON.stringify({ body:input.value.trim(), clientMessageId:`employer-${Date.now()}` }) }); window.CareerOSConnectedPortals?.renderEmployer?.("applications"); return; }
    const employerEnquiryReply = event.target.closest("[data-send-employer-enquiry-reply]");
    if (employerEnquiryReply) { const input = document.querySelector(`[data-employer-enquiry-reply="${CSS.escape(employerEnquiryReply.dataset.sendEmployerEnquiryReply)}"]`); if (input?.value.trim()) await api(employerHeaders, `/api/workflows/enquiries/${employerEnquiryReply.dataset.sendEmployerEnquiryReply}/messages`, { method:"POST", body:JSON.stringify({ body:input.value.trim(), clientMessageId:`employer-${Date.now()}` }) }); window.CareerOSConnectedPortals?.renderEmployer?.("applications"); return; }
    const reviewing = event.target.closest("[data-employer-reviewing]");
    if (reviewing) { await api(employerHeaders, `/api/workflows/applications/${reviewing.dataset.employerReviewing}`, { method:"PATCH", body:JSON.stringify({ status:"Employer reviewing" }) }); window.CareerOSConnectedPortals?.renderEmployer?.("applications"); return; }
    const interview = event.target.closest("[data-employer-interview]");
    if (interview) { await api(employerHeaders, `/api/workflows/applications/${interview.dataset.employerInterview}`, { method:"PATCH", body:JSON.stringify({ status:"Interview requested" }) }); window.CareerOSConnectedPortals?.renderEmployer?.("applications"); return; }
    const contactCandidate = event.target.closest("[data-contact-public-candidate]");
    if (contactCandidate) { const card = contactCandidate.closest("article"); await api(employerHeaders, "/api/workflows/outreach", { method:"POST", body:JSON.stringify({ candidateId:contactCandidate.dataset.contactPublicCandidate, companyId:card.querySelector("[data-outreach-company]").value, body:card.querySelector("[data-outreach-body]").value }) }); contactCandidate.textContent = "Outreach sent"; contactCandidate.disabled = true; }
  }

  document.addEventListener("click", (event) => {
    handleClick(event).catch((error) => setStatus(error.message, "error"));
  });
  document.addEventListener("change", (event) => {
    if (!event.target.matches("[data-employer-company-filter]")) return;
    employerCompanyFilter = event.target.value;
    const target = event.target.closest("[data-employer-module]");
    if (target) renderEmployerInbox(target);
  });
  document.addEventListener("input", (event) => {
    if (!event.target.matches("[data-job-search]")) return;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => renderCandidateModule("marketplace"), 250);
  });

  window.CareerOSWorkflows = {
    renderCandidateModule,
    renderEmployerModule,
    applyJob,
    contactEmployer,
    loadJobs,
    getJobs:() => jobs,
    getMarketJobs:() => jobs,
    openJob:(id) => { selectedJobId = id; marketplaceTab = "public"; return renderCandidateModule("marketplace"); },
  };
})();
