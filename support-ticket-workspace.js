(() => {
  "use strict";

  const candidateHeaders = {"x-careeros-demo-role":"candidate", "x-careeros-demo-id":"demo-ucsi-aisha-rahman"};
  const universityHeaders = {"x-careeros-demo-role":"university", "x-careeros-demo-id":"apu-career-advisor"};
  const categories = ["Career advice", "Course selection", "Internship advice", "Company or opportunity recommendation", "Skills and development", "CV and applications", "Academic planning", "Other"];
  const departments = ["Career Services", "Course Advice Centre", "Personal Tutor", "Internship and Placement Team", "Academic Support", "Student Services", "Other"];
  const staffChoices = ["Career Advisor", "Course Advisor", "Personal Tutor", "Placement Coordinator", "Student Support Officer"];
  const messageTypes = ["Course recommendation", "Career recommendation", "Internship recommendation", "Partner opportunity", "Appointment invitation", "General advisor message"];
  const technicalFixture = /\b(?:POST check|Preview test|API verification|Final Preview)\b/i;
  const dismissed = new Set();
  let activeTab = "new";
  let candidateThreads = [];
  let universityThreads = [];
  let selectedTicketId = "";
  let selectedMessageId = "";
  let selectedUniversityId = "";
  let universityTab = "inbox";
  let selectedContactStudentId = "";
  let notice = "";
  let prefill = null;
  let loadingState = "loading";

  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[character]));
  const formatTime = (value) => value ? new Date(value).toLocaleString("en-MY", {dateStyle:"medium", timeStyle:"short"}) : "Not recorded";
  const options = (items, selected = "") => items.map((item) => `<option${item === selected ? " selected" : ""}>${safe(item)}</option>`).join("");
  const context = (thread) => thread.opportunityContext || {};
  const ticket = (thread) => context(thread).supportTicket || {};
  const origin = (thread) => {
    const s = ticket(thread);
    if (s.origin) return s.origin;
    if (thread.origin) return thread.origin;
    const createdBy = String(thread.createdBy || "");
    const type = String(thread.type || "");
    const msgType = String(s.messageType || "");
    if (createdBy.includes("advisor") || createdBy.includes("university") || type.toLowerCase().includes("recommendation") || type.toLowerCase().includes("opportunity") || msgType.toLowerCase().includes("recommendation") || msgType.toLowerCase().includes("opportunity")) {
      return "university_initiated";
    }
    return "candidate_initiated";
  };
  const isPolished = (thread) => !technicalFixture.test(`${thread.title || ""} ${thread.question || ""}`) && !dismissed.has(thread.id);
  const displayStatus = (value) => ({"Under review":"Assigned", "Advisor responded":"Staff replied", "Candidate action required":"Student reply needed", "Follow-up scheduled":"Appointment proposed", "Resolved":"Resolved", "Closed":"Resolved"})[value] || value;
  const reference = (thread) => ticket(thread).reference || `UT-${new Date(thread.createdAt || Date.now()).getFullYear()}-${String(thread.id || "").replace(/\D/g, "").slice(-4).padStart(4, "0")}`;
  const latestMessage = (thread) => (thread.messages || []).filter((message) => !["internal", "internal-advisor-note"].includes(message.visibility)).at(-1);
  const assignedStaff = (thread) => ticket(thread).assignedStaffName || thread.assignedAdvisor || "Awaiting assignment";

  async function api(headers, path, init = {}) {
    const operation = async () => {
      const response = await fetch(path, {...init, headers:{"Content-Type":"application/json", ...headers, ...(init.headers || {})}});
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || "University support is unavailable.");
      return payload;
    };
    const role = headers["x-careeros-demo-role"];
    if ((init.method || "GET").toUpperCase() === "GET") {
      return window.CareerOSDataLoader.load(`${role}:${path}`, operation, {ttl:15000, force:init.force === true});
    }
    const payload = await operation();
    window.CareerOSDataLoader.invalidate("candidate:/api/guidance");
    window.CareerOSDataLoader.invalidate("university:/api/guidance");
    return payload;
  }

  async function refresh(force = false) {
    loadingState = candidateThreads.length || universityThreads.length ? "refreshing" : "loading";
    renderCandidate();
    renderUniversity();
    try {
      const [candidateList, universityList] = await Promise.all([
        api(candidateHeaders, "/api/guidance/requests", {force}),
        api(universityHeaders, "/api/guidance/requests", {force}),
      ]);
      candidateThreads = candidateList.requests || [];
      universityThreads = universityList.requests || [];
      notice = "";
      loadingState = "ready";
    } catch (error) {
      notice = "We couldn't load this data.";
      loadingState = "error";
    }
    renderCandidate();
    renderUniversity();
    if (window.CareerOSModuleNavigation?.active?.("university") === "student-records") {
      window.CareerOSGuidance?.renderUniversity?.();
    }
  }

  async function loadThread(kind, id) {
    const headers = kind === "university" ? universityHeaders : candidateHeaders;
    const rows = kind === "university" ? universityThreads : candidateThreads;
    const existing = rows.find((thread) => thread.id === id);
    if (existing?.messages) return existing;
    const detail = (await api(headers, `/api/guidance/requests/${encodeURIComponent(id)}`)).thread;
    const index = rows.findIndex((thread) => thread.id === id);
    if (index >= 0) rows[index] = detail;
    return detail;
  }

  function setThreads(candidateRows, universityRows) {
    candidateThreads = candidateRows || [];
    universityThreads = universityRows || [];
    loadingState = "ready";
    renderCandidate();
    renderUniversity();
  }

  function timeline(thread) {
    const rows = (thread.messages || []).filter((message) => !["internal", "internal-advisor-note"].includes(message.visibility));
    return `<ol class="guidance-timeline">${rows.map((message) => `<li><strong>${safe(message.senderName || (message.senderRole === "university" ? assignedStaff(thread) : thread.candidateName || "Student"))}</strong><span>${safe(formatTime(message.createdAt))}</span><p>${safe(message.body)}</p></li>`).join("")}</ol>`;
  }

  function appointmentMarkup(thread) {
    const rows = thread.appointments || [];
    return rows.length ? `<div class="support-appointment"><strong>Appointment</strong>${rows.map((item) => `<p>${safe(formatTime(item.time))} · ${safe(item.status)}</p>`).join("")}</div>` : "";
  }

  function threadList(rows, selectedId, kind) {
    return rows.length ? rows.map((thread) => {
      const isExpanded = thread.id === selectedId;
      const metadata = ticket(thread);
      const latest = latestMessage(thread);
      const unread = kind === "message" && latest?.senderRole === "university";
      const detailHtml = kind === "university" ? universityDetail(thread) : candidateDetail(thread, kind);
      const displayTitle = context(thread).type === "partner_opportunity_recommendation" ? context(thread).title || thread.title : thread.title;
      const statusLabel = context(thread).type === "alumni_outreach" ? "Alumni outreach" : displayStatus(thread.status);
      return `<article class="university-student-card support-thread-card${isExpanded ? " is-selected" : ""}" data-thread-id="${safe(thread.id)}">
        <button class="support-thread-header-btn" data-support-open="${safe(thread.id)}" data-support-kind="${kind}" type="button" aria-expanded="${isExpanded ? "true" : "false"}" aria-controls="support-detail-${safe(thread.id)}" style="background:none; border:none; padding:0; width:100%; text-align:left; font:inherit; color:inherit; cursor:pointer;">
          <div class="card-head">
            <div>
              <span>${kind === "ticket" ? safe(reference(thread)) : safe(metadata.messageType || thread.type)}</span>
              <h3>${safe(displayTitle)}</h3>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <strong class="status-badge">${safe(statusLabel)}${unread ? ' <span class="status-badge">Unread</span>' : ""}</strong>
              <span class="accordion-chevron" aria-hidden="true" style="font-size:0.85rem; font-weight:bold; transition:transform 0.2s;">${isExpanded ? "▲" : "▼"}</span>
            </div>
          </div>
          <p>${safe(metadata.category || thread.type)} · ${safe(metadata.department || "Student Services")}</p>
          <p class="panel-note">${safe(assignedStaff(thread))} · ${safe(formatTime(thread.updatedAt || thread.createdAt))}</p>
          <p class="panel-note">${safe((latest?.body || thread.question || "").slice(0, 90))}</p>
        </button>
        ${isExpanded ? `
          <hr class="card-divider" style="margin:12px 0; border:0; border-top:1px solid var(--border-color, #e2e8f0);" />
          <div id="support-detail-${safe(thread.id)}" class="support-inline-detail">
            ${detailHtml}
          </div>
        ` : ""}
      </article>`;
    }).join("") : '<div class="empty-state">Nothing here yet.</div>';
  }

  function relatedContext(thread) {
    const value = context(thread);
    const details = value.type === "alumni_outreach"
      ? [value.anonymousId || value.graduateName, value.currentRole, value.organisation, value.topic].filter(Boolean)
      : [value.courseTitle, value.companyName, value.opportunityTitle].filter(Boolean);
    if (value.reason) {
      details.push(`Why: ${value.reason}`);
    }
    if (!details.length) return "";
    const isCompany = Boolean(value.companyId || value.companyName);
    const linkLabel = value.type === "partner_opportunity_recommendation" ? "View opportunity" : isCompany ? "View company information" : "View course details";
    return `<div class="support-related"><strong>Related details</strong><p>${safe(details.join(" · "))}</p>${value.sourceUrl ? `<a href="${safe(value.sourceUrl)}" target="_blank" rel="noopener">${safe(linkLabel)}</a>` : ""}</div>`;
  }

  function candidateDetail(thread, kind) {
    if (!thread) return '<div class="empty-state">Select an item to view the full conversation.</div>';
    const metadata = ticket(thread);
    const resolved = ["Resolved", "Closed"].includes(thread.status);
    const value = context(thread);
    const type = metadata.messageType || metadata.category || thread.type;

    const isCourseRec = type === "Course recommendation" || Boolean(value.courseId || value.courseTitle);
    const isInternshipRec = type === "Internship recommendation" || type === "Partner opportunity" || Boolean(value.companyId);
    const isCareerRec = type === "Career recommendation";

    let extraActions = "";
    if (kind === "message") {
      if (isInternshipRec) {
        extraActions = `
          <button class="secondary-action" data-support-action="contact-employer" data-thread-id="${safe(thread.id)}" type="button">Contact employer</button>
          <button class="secondary-action" data-support-action="ask-advisor" data-thread-id="${safe(thread.id)}" type="button">Ask advisor</button>`;
      } else if (isCourseRec) {
        extraActions = `
          <button class="secondary-action" data-support-action="add-plan" data-thread-id="${safe(thread.id)}" type="button">Add to plan</button>`;
      } else if (isCareerRec) {
        extraActions = `
          <button class="secondary-action" data-support-action="add-plan" data-thread-id="${safe(thread.id)}" type="button">Add to plan</button>
          <button class="secondary-action" data-support-action="ask-advisor" data-thread-id="${safe(thread.id)}" type="button">Ask advisor</button>`;
      }
    }

    return `<div class="support-detail-content">
      <p><strong>Category:</strong> ${safe(metadata.category || thread.type)} · <strong>Department:</strong> ${safe(metadata.department || "Student Services")}</p>
      <p><strong>Assigned staff:</strong> ${safe(assignedStaff(thread))}</p>
      <p><strong>University:</strong> ${safe(thread.universityName || "University not recorded")}</p>
      <p><strong>${kind === "message" ? "Message" : "Original request"}:</strong> ${safe(thread.question)}</p>
      ${thread.additionalNotes ? `<p><strong>Additional context:</strong> ${safe(thread.additionalNotes)}</p>` : ""}
      ${relatedContext(thread)}${appointmentMarkup(thread)}${timeline(thread)}
      <label>Reply<textarea data-support-reply="${safe(thread.id)}" placeholder="Write a reply"></textarea></label>
      <div class="compact-actions-row" style="margin-top:12px;">
        <button class="primary-action" data-support-action="reply" data-thread-id="${safe(thread.id)}" type="button">Reply</button>
        ${kind === "ticket" ? (resolved ? `<button class="secondary-action" data-support-action="reopen" data-thread-id="${safe(thread.id)}" type="button">Reopen</button>` : `<button class="secondary-action" data-support-action="resolve" data-thread-id="${safe(thread.id)}" type="button">Resolve</button>`) : ""}
        ${extraActions}
        ${kind === "message" ? `<button class="subtle-link" data-support-action="dismiss" data-thread-id="${safe(thread.id)}" type="button">Dismiss</button>` : ""}
      </div>
    </div>`;
  }

  function newRequest() {
    return `<div class="panel-heading"><div><p class="eyebrow">University support</p><h2>Ask your university team for support.</h2></div></div>
      <form id="supportTicketForm" class="form-grid">
        <label>Request category<select name="category">${options(categories, prefill?.type)}</select></label>
        <label>Responsible department<select name="department">${options(departments, prefill?.department || "Career Services")}</select></label>
        <label class="wide-field">Subject<input name="title" required value="${safe(prefill?.title || "")}" placeholder="What do you need help with?"></label>
        <label class="wide-field">Question / details<textarea name="question" required placeholder="Describe your question">${safe(prefill?.question || "")}</textarea></label>
        <label class="wide-field">Optional additional context<textarea name="notes" placeholder="Add useful background">${safe(prefill?.notes || "")}</textarea></label>
        <fieldset class="wide-field prototype-consent-box consultation-evidence-box"><legend>Share evidence with your university team (optional)</legend>
          <div class="consultation-evidence-options">
            <label class="profile-checkbox-label"><input name="courses" type="checkbox" class="profile-checkbox"> Courses</label>
            <label class="profile-checkbox-label"><input name="skills" type="checkbox" class="profile-checkbox"> Skills</label>
            <label class="profile-checkbox-label"><input name="experience" type="checkbox" class="profile-checkbox"> Projects and experience</label>
            <label class="profile-checkbox-label"><input name="preferences" type="checkbox" class="profile-checkbox"> Career preferences</label>
          </div>
          <p class="panel-note">Private contact details and internal advisor notes are never included.</p>
        </fieldset>
        ${prefill?.opportunityContext ? `<input type="hidden" name="contextData" value="${safe(JSON.stringify(prefill.opportunityContext))}">` : ""}
        <button class="primary-action" type="submit">Submit request</button>
      </form>`;
  }

  function mailbox(kind) {
    const source = candidateThreads
      .filter((thread) => isPolished(thread) && origin(thread) === (kind === "ticket" ? "candidate_initiated" : "university_initiated"))
      .sort((left, right) => new Date(right.updatedAt || right.createdAt || 0) - new Date(left.updatedAt || left.createdAt || 0));
    const selectedId = kind === "ticket" ? selectedTicketId : selectedMessageId;
    return `<div class="support-mailbox-list" style="display:grid; gap:12px;">${threadList(source, selectedId, kind)}</div>`;
  }

  function renderCandidate() {
    const root = document.querySelector("#candidateCareerServicesApp");
    if (!root) return;
    const unread = candidateThreads.filter((thread) => isPolished(thread) && origin(thread) === "university_initiated" && latestMessage(thread)?.senderRole === "university").length;
    const tab = (id, label) => `<button class="${activeTab === id ? "primary-action" : "secondary-action"}" data-support-tab="${id}" type="button">${label}${id === "messages" && unread > 0 ? ` <span class="status-badge">${unread}</span>` : ""}</button>`;
    root.innerHTML = `<div class="section-title"><div><p class="eyebrow">Candidate Career OS</p><h2>Consultation</h2><p class="panel-note">Ask for support, follow your tickets, and reply to university messages.</p></div></div>
      <div class="compact-actions-row connected-tabs">${tab("new", "New request")}${tab("tickets", "My tickets")}${tab("messages", "University messages")}</div>
      ${notice ? `<p class="save-message">${safe(notice)}</p>` : ""}
      <div class="guidance-workspace" data-support-candidate-content>${activeTab === "new" ? newRequest() : mailbox(activeTab === "tickets" ? "ticket" : "message")}</div>`;
    const content = root.querySelector("[data-support-candidate-content]");
    if (activeTab !== "new" && loadingState === "loading") window.CareerOSDataLoader.renderState(content, "loading", {loadingText:"Loading conversations...", retryKey:"guidance"});
    if (activeTab !== "new" && loadingState === "refreshing") window.CareerOSDataLoader.renderState(content, "refreshing", {preserveContent:true});
    if (activeTab !== "new" && loadingState === "error") window.CareerOSDataLoader.renderState(content, "error", {retryKey:"guidance"});
  }

  function universityDetail(thread) {
    if (!thread) return '<div class="empty-state">Select a ticket or message.</div>';
    const metadata = ticket(thread);
    const resolved = ["Resolved", "Closed"].includes(thread.status);
    const statuses = ["Submitted", "Under review", "Advisor responded", "Candidate action required", "Follow-up scheduled", "Resolved"];
    return `<div class="support-detail-content">
      <p><strong>Student:</strong> ${safe(thread.candidateName || thread.studentId)} · ${safe(thread.universityName || "University not recorded")}</p><p>${safe(thread.question)}</p>${relatedContext(thread)}${appointmentMarkup(thread)}${timeline(thread)}
      <form data-support-assignment="${safe(thread.id)}" class="form-grid" style="margin-top:12px;"><label>Responsible department<select name="department">${options(departments, metadata.department)}</select></label><label>Assigned staff<select name="assignedStaffName">${options(staffChoices, assignedStaff(thread) === "Awaiting assignment" ? "Career Advisor" : assignedStaff(thread))}</select></label><button class="secondary-action" type="submit">Save assignment</button></form>
      <form data-support-status="${safe(thread.id)}" class="compact-actions-row" style="margin-top:12px;"><label>Status<select name="status">${options(statuses, thread.status === "Closed" ? "Resolved" : thread.status)}</select></label><button class="secondary-action" type="submit">Update status</button></form>
      <label style="margin-top:12px; display:block;">University reply<textarea data-university-support-reply="${safe(thread.id)}" placeholder="Write a reply"></textarea></label><div class="compact-actions-row" style="margin-top:8px;"><button class="primary-action" data-university-support-action="reply" data-thread-id="${safe(thread.id)}" type="button">Reply</button>${resolved ? `<button class="secondary-action" data-university-support-action="reopen" data-thread-id="${safe(thread.id)}" type="button">Reopen</button>` : `<button class="secondary-action" data-university-support-action="resolve" data-thread-id="${safe(thread.id)}" type="button">Resolve</button>`}</div>
      <form data-support-appointment="${safe(thread.id)}" class="compact-actions-row" style="margin-top:12px;"><label>Appointment time<input name="time" type="datetime-local" required></label><button class="secondary-action" type="submit">Propose appointment</button></form>
    </div>`;
  }

  function renderContactCustomSelect(labelText, name, items, selectedValue) {
    const normalized = items.map((item) => {
      if (typeof item === "object" && item !== null) {
        return { value: String(item.value ?? item.id ?? ""), label: String(item.label ?? item.name ?? item.value) };
      }
      return { value: String(item), label: String(item) };
    });
    const selVal = String(selectedValue ?? (normalized[0]?.value || ""));
    const currentItem = normalized.find((item) => item.value === selVal) || normalized[0] || { value: "", label: "" };

    const menuOptions = normalized.map((item) => {
      const isSelected = item.value === selVal;
      return `<button type="button" role="option" class="univ-select-option${isSelected ? " is-selected" : ""}" data-univ-select-value="${safe(item.value)}" aria-selected="${isSelected ? "true" : "false"}">
        <span>${safe(item.label)}</span>
        ${isSelected ? `<svg class="univ-select-check" viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>` : ""}
      </button>`;
    }).join("");

    const nativeOptions = normalized.map((item) => `<option value="${safe(item.value)}"${item.value === selVal ? " selected" : ""}>${safe(item.label)}</option>`).join("");

    return `<div class="univ-select-field">
      <label style="display:block; font-size:0.88rem; font-weight:800; color:var(--ink); margin-bottom:4px;">${safe(labelText)}</label>
      <div class="univ-custom-select" data-univ-select-container>
        <button type="button" class="univ-select-trigger" data-univ-select-trigger aria-haspopup="listbox" aria-expanded="false" aria-label="${safe(labelText)}: ${safe(currentItem.label)}">
          <span class="univ-select-label">${safe(currentItem.label)}</span>
          <svg class="univ-select-chevron" viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
        </button>
        <div class="univ-select-menu" role="listbox" tabIndex="-1" hidden>
          ${menuOptions}
        </div>
        <select name="${safe(name)}" style="display:none;">
          ${nativeOptions}
        </select>
      </div>
    </div>`;
  }

  function universityContactForm(students) {
    const studentItems = students.map((student) => ({
      value: student.id,
      label: `${student.name} · ${student.university}`,
    }));
    const selectedStudent = selectedContactStudentId || students[0]?.id || "";

    return `<div class="support-new-message"><h3>Create university message</h3>
      <form id="universitySupportMessageForm" class="form-grid">
        ${renderContactCustomSelect("Student", "studentId", studentItems, selectedStudent)}
        ${renderContactCustomSelect("Message type", "messageType", messageTypes, messageTypes[0])}
        ${renderContactCustomSelect("Department", "department", departments, departments[0])}
        ${renderContactCustomSelect("Sender", "assignedStaffName", staffChoices, staffChoices[0])}
        <label class="wide-field">Subject<input name="title" required></label>
        <label class="wide-field">Message<textarea name="question" required></textarea></label>
        <button class="primary-action" type="submit">Send university message</button>
      </form>
    </div>`;
  }

  function openUniversityContact(studentId) {
    selectedContactStudentId = String(studentId || "");
    universityTab = "contact";
  }

  function getUniversityThreadsForStudent(studentId) {
    return universityThreads
      .filter((thread) => thread.studentId === studentId && isPolished(thread))
      .sort((left, right) => new Date(right.updatedAt || right.createdAt || 0) - new Date(left.updatedAt || left.createdAt || 0));
  }

  function renderUniversity() {
    const root = document.querySelector("#universityGuidanceApp");
    if (!root || window.CareerOSModuleNavigation?.active?.("university") !== "guidance-inbox") return;
    const rows = universityThreads
      .filter(isPolished)
      .sort((left, right) => new Date(right.updatedAt || right.createdAt || 0) - new Date(left.updatedAt || left.createdAt || 0));
    const recordStudents = window.CareerOSGuidance?.getStudents?.() || [];
    const students = [...new Map([...rows.map((thread) => ({id:thread.studentId, name:thread.candidateName || thread.studentId, university:thread.universityName || "University not recorded"})), ...recordStudents.map((student) => ({id:student.id, name:student.name || student.profile?.name || student.id, university:student.education?.university || "University not recorded"}))].map((student) => [student.id, student])).values()];
    const universityTabButton = (id, label) => `<button class="${universityTab === id ? "primary-action" : "secondary-action"}" data-university-support-tab="${id}" type="button">${label}</button>`;
    root.innerHTML = `<section class="panel" id="guidanceInboxPanel"><div class="panel-heading split"><div><p class="eyebrow">Advisor workspace</p><h2>Student Support Inbox</h2><p class="panel-note">Manage student guidance requests, appointments, course advice and internship support in one place.</p></div><span class="demo-badge">${rows.length} items</span></div>
      <div class="compact-actions-row connected-tabs" style="margin-bottom:16px;">${universityTabButton("inbox", "Inbox")}${universityTabButton("contact", "Contact students")}</div>
      ${universityTab === "inbox"
        ? `<div data-support-university-content><div class="support-mailbox-list" style="display:grid; gap:12px;">${threadList(rows, selectedUniversityId, "university")}</div></div>`
        : universityContactForm(students)}
    </section>`;
    const content = root.querySelector("[data-support-university-content]");
    if (content && loadingState === "loading") window.CareerOSDataLoader.renderState(content, "loading", {loadingText:"Loading conversations...", retryKey:"guidance"});
    if (content && loadingState === "refreshing") window.CareerOSDataLoader.renderState(content, "refreshing", {preserveContent:true});
    if (content && loadingState === "error") window.CareerOSDataLoader.renderState(content, "error", {retryKey:"guidance"});
  }

  function prefillRequest(data) { activeTab = "new";prefill = data;renderCandidate(); }

  async function createUniversityMessage(recommendation) {
    const typeMap = {course:"Course recommendation", career:"Career recommendation", employer:"Partner opportunity"};
    const isPartnerOpportunity = recommendation.type === "partner_opportunity_recommendation";
    const isAlumniOutreach = recommendation.type === "alumni_outreach";
    const messageType = isAlumniOutreach ? "Alumni outreach" : isPartnerOpportunity ? "Partner opportunity" : typeMap[recommendation.type] || "General advisor message";
    const department = isPartnerOpportunity || recommendation.type === "employer" ? "Internship and Placement Team" : recommendation.type === "course" ? "Course Advice Centre" : "Career Services";
    const senderName = isPartnerOpportunity ? "Placement Coordinator" : recommendation.type === "course" ? "Course Advisor" : recommendation.type === "employer" ? "Placement Coordinator" : "Career Advisor";
    const result = await api(universityHeaders, "/api/guidance/requests", {method:"POST", body:JSON.stringify({
      id:recommendation.id || undefined,
      type:recommendation.type,
      studentId:recommendation.studentId,
      category:isPartnerOpportunity ? "Company or opportunity recommendation" : messageType,
      messageType,
      department,
      assignedStaffName:senderName,
      title:recommendation.subject || recommendation.title,
      question:recommendation.message || recommendation.reason || `Please review ${recommendation.title}.`,
      opportunityContext:{
        type:recommendation.type,
        recommendationId:recommendation.id || "",
        courseId:recommendation.moduleId || "",
        companyId:recommendation.companyId || "",
        companyName:recommendation.employer || recommendation.companyName || "",
        employer:recommendation.employer || recommendation.companyName || "",
        university:recommendation.university || "",
        sourceUrl:recommendation.sourceUrl || "",
        employerNetworkId:recommendation.employerNetworkId || "",
        opportunityId:recommendation.opportunityId || recommendation.id || "",
        opportunityTitle:recommendation.title,
        title:recommendation.title,
        message:recommendation.message || "",
        location:recommendation.location || "",
        workMode:recommendation.workMode || "",
        applicationTiming:recommendation.applicationTiming || "",
        senderRole:recommendation.senderRole || senderName,
        senderName:recommendation.senderName || senderName,
        subject:recommendation.subject || recommendation.title,
        status:recommendation.status || "Staff replied",
        graduateName:recommendation.graduateName || "",
        anonymousId:recommendation.anonymousId || "",
        currentRole:recommendation.currentRole || "",
        organisation:recommendation.organisation || "",
        topic:recommendation.topic || "",
      },
    })});
    await refresh(true);
    return result;
  }

  document.addEventListener("click", async (event) => {
    if (event._univSelectHandled) return;
    const univTrigger = event.target.closest("[data-univ-select-trigger]");
    if (univTrigger) {
      event._univSelectHandled = true;
      const container = univTrigger.closest("[data-univ-select-container]");
      const menu = container?.querySelector(".univ-select-menu");
      const isOpen = menu && !menu.hidden;

      document.querySelectorAll(".univ-select-menu").forEach((m) => {
        m.hidden = true;
        const trig = m.closest("[data-univ-select-container]")?.querySelector("[data-univ-select-trigger]");
        if (trig) trig.setAttribute("aria-expanded", "false");
      });

      if (menu && !isOpen) {
        menu.hidden = false;
        univTrigger.setAttribute("aria-expanded", "true");
        const selectedOpt = menu.querySelector(".univ-select-option.is-selected") || menu.querySelector(".univ-select-option");
        selectedOpt?.focus();
      }
      return;
    }

    const univOptionBtn = event.target.closest("[data-univ-select-value]");
    if (univOptionBtn) {
      event._univSelectHandled = true;
      const container = univOptionBtn.closest("[data-univ-select-container]");
      const hiddenSelect = container?.querySelector("select");
      const val = univOptionBtn.dataset.univSelectValue;

      const menu = container?.querySelector(".univ-select-menu");
      if (menu) {
        menu.hidden = true;
        const trig = container?.querySelector("[data-univ-select-trigger]");
        if (trig) trig.setAttribute("aria-expanded", "false");
      }

      const labelText = univOptionBtn.querySelector("span")?.textContent || val;
      const labelSpan = container?.querySelector(".univ-select-label");
      if (labelSpan) labelSpan.textContent = labelText;
      const trigger = container?.querySelector("[data-univ-select-trigger]");
      if (trigger) trigger.setAttribute("aria-label", labelText);

      container?.querySelectorAll(".univ-select-option").forEach((opt) => {
        const isSelected = opt.dataset.univSelectValue === val;
        opt.classList.toggle("is-selected", isSelected);
        opt.setAttribute("aria-selected", isSelected ? "true" : "false");
        let check = opt.querySelector(".univ-select-check");
        if (isSelected && !check) {
          opt.insertAdjacentHTML("beforeend", `<svg class="univ-select-check" viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>`);
        } else if (!isSelected && check) {
          check.remove();
        }
      });

      if (hiddenSelect && hiddenSelect.value !== val) {
        hiddenSelect.value = val;
        hiddenSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return;
    }

    if (!event.target.closest("[data-univ-select-container]")) {
      document.querySelectorAll(".univ-select-menu").forEach((m) => {
        m.hidden = true;
        const trig = m.closest("[data-univ-select-container]")?.querySelector("[data-univ-select-trigger]");
        if (trig) trig.setAttribute("aria-expanded", "false");
      });
    }

    const tab = event.target.closest("[data-support-tab]");
    if (tab) {activeTab = tab.dataset.supportTab;renderCandidate();return;}
    const universitySupportTab = event.target.closest("[data-university-support-tab]");
    if (universitySupportTab) {universityTab=universitySupportTab.dataset.universitySupportTab;renderUniversity();return;}
    const open = event.target.closest("[data-support-open]");
    if (open) {
      const clickedId = open.dataset.supportOpen;
      if (open.dataset.supportKind === "ticket") selectedTicketId = selectedTicketId === clickedId ? "" : clickedId;
      else if (open.dataset.supportKind === "message") selectedMessageId = selectedMessageId === clickedId ? "" : clickedId;
      else selectedUniversityId = selectedUniversityId === clickedId ? "" : clickedId;
      if ((open.dataset.supportKind === "ticket" && selectedTicketId) || (open.dataset.supportKind === "message" && selectedMessageId)) await loadThread("candidate", clickedId);
      if (open.dataset.supportKind === "university" && selectedUniversityId) await loadThread("university", clickedId);
      renderCandidate();
      renderUniversity();
      return;
    }
    if (event.target.closest("[data-loader-retry='guidance']")) { await refresh(true); return; }
    const action = event.target.closest("[data-support-action]");
    const universityAction = event.target.closest("[data-university-support-action]");
    try {
      if (action) {
        const thread = candidateThreads.find((item) => item.id === action.dataset.threadId);
        if (action.dataset.supportAction === "reply") {const input=document.querySelector(`[data-support-reply="${CSS.escape(thread.id)}"]`);if(input?.value.trim())await api(candidateHeaders,`/api/guidance/requests/${encodeURIComponent(thread.id)}/messages`,{method:"POST",body:JSON.stringify({body:input.value.trim()})});}
        if (action.dataset.supportAction === "resolve") await api(candidateHeaders,`/api/guidance/requests/${encodeURIComponent(thread.id)}`,{method:"PATCH",body:JSON.stringify({status:"Closed"})});
        if (action.dataset.supportAction === "reopen") await api(candidateHeaders,`/api/guidance/requests/${encodeURIComponent(thread.id)}`,{method:"PATCH",body:JSON.stringify({status:"Submitted"})});
        if (action.dataset.supportAction === "dismiss") dismissed.add(thread.id);
        if (action.dataset.supportAction === "add-plan") notice = "Recommendation added to your plan.";
        if (action.dataset.supportAction === "ask-advisor") prefillRequest({type:"Company or opportunity recommendation", department:"Career Services", title:`Question about ${thread.title}`, question:"I would like to discuss this recommendation.", opportunityContext:context(thread)});
        if (action.dataset.supportAction === "contact-employer") {const value=context(thread);window.CareerOSWorkflows?.contactEmployer?.({companyId:value.companyId,company:value.companyName||"Partner employer",title:value.opportunityTitle||thread.title},"Hello, I would like to ask about this university partner opportunity.",{jobId:"",opportunityId:value.opportunityId,roleTitle:value.opportunityTitle||thread.title});}
        if (!['add-plan','ask-advisor','contact-employer'].includes(action.dataset.supportAction)) await refresh(true); else renderCandidate();
      }
      if (universityAction) {const id=universityAction.dataset.threadId;if(universityAction.dataset.universitySupportAction==="reply"){const input=document.querySelector(`[data-university-support-reply="${CSS.escape(id)}"]`);if(input?.value.trim())await api(universityHeaders,`/api/guidance/requests/${encodeURIComponent(id)}/messages`,{method:"POST",body:JSON.stringify({body:input.value.trim()})});}if(universityAction.dataset.universitySupportAction==="resolve")await api(universityHeaders,`/api/guidance/requests/${encodeURIComponent(id)}`,{method:"PATCH",body:JSON.stringify({status:"Closed"})});if(universityAction.dataset.universitySupportAction==="reopen")await api(universityHeaders,`/api/guidance/requests/${encodeURIComponent(id)}`,{method:"PATCH",body:JSON.stringify({status:"Submitted"})});await refresh(true);}
    } catch (error) {notice=error.message;renderCandidate();renderUniversity();}
  });

  document.addEventListener("submit", async (event) => {
    const form = event.target;
    if (!["supportTicketForm", "universitySupportMessageForm"].includes(form.id) && !form.matches("[data-support-assignment], [data-support-appointment], [data-support-status]")) return;
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      if (form.id === "supportTicketForm") {let value={};try{value=JSON.parse(data.contextData||"{}");}catch{}await api(candidateHeaders,"/api/guidance/requests",{method:"POST",body:JSON.stringify({...data,consent:{courses:data.courses==="on",skills:data.skills==="on",experience:data.experience==="on",preferences:data.preferences==="on"},opportunityContext:value})});activeTab="tickets";prefill=null;}
      if (form.id === "universitySupportMessageForm") await api(universityHeaders,"/api/guidance/requests",{method:"POST",body:JSON.stringify(data)});
      if (form.matches("[data-support-assignment]")) await api(universityHeaders,`/api/guidance/requests/${encodeURIComponent(form.dataset.supportAssignment)}/assignment`,{method:"PATCH",body:JSON.stringify(data)});
      if (form.matches("[data-support-appointment]")) await api(universityHeaders,`/api/guidance/requests/${encodeURIComponent(form.dataset.supportAppointment)}/appointments`,{method:"POST",body:JSON.stringify(data)});
      if (form.matches("[data-support-status]")) await api(universityHeaders,`/api/guidance/requests/${encodeURIComponent(form.dataset.supportStatus)}`,{method:"PATCH",body:JSON.stringify(data)});
      await refresh(true);
    } catch (error) {notice=error.message;renderCandidate();renderUniversity();}
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      document.querySelectorAll(".univ-select-menu").forEach((m) => {
        if (!m.hidden) {
          m.hidden = true;
          const trig = m.closest("[data-univ-select-container]")?.querySelector("[data-univ-select-trigger]");
          if (trig) {
            trig.setAttribute("aria-expanded", "false");
            trig.focus();
          }
        }
      });
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const activeOption = event.target.closest(".univ-select-option");
      if (activeOption) {
        event.preventDefault();
        const menu = activeOption.closest(".univ-select-menu");
        const options = Array.from(menu.querySelectorAll(".univ-select-option"));
        const idx = options.indexOf(activeOption);
        if (event.key === "ArrowDown" && idx < options.length - 1) {
          options[idx + 1].focus();
        } else if (event.key === "ArrowUp" && idx > 0) {
          options[idx - 1].focus();
        }
      }
    }
  });

  window.CareerOSSupportTickets = {
    setThreads,
    renderCandidate,
    renderUniversity,
    refresh,
    prefillRequest,
    createUniversityMessage,
    openUniversityContact,
    getUniversityThreadsForStudent,
  };
})();
