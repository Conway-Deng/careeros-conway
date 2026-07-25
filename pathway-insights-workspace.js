// Pathway Insights Workspace Module for University Portal
(function () {
  "use strict";

  if (window.CareerOSPathwayInsights?.initialized) return;

  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));

  const state = {
    activeTab: "build", // "build" | "outcomes"
    selectedStudentId: "std-001",
    selectedScopes: new Set(["course", "skill", "career", "internship"]),
    isGenerating: false,
    staffNote: "",
    isReviewed: false,
    currentReport: null,
    isFallbackReport: false,
    fallbackMessage: "",
    reportError: "",
    staleWarning: "",
    sharedReports: [],
    sharedSuccessMessage: "",
    createdMessageId: "",
    evidenceFilterTrack: "All",
    activeAlumniOutreachKey: "",
    alumniOutreachDraft: null,
    alumniOutreachError: "",
    alumniOutreachSentId: ""
  };

  const pending = new Set();

  function once(key, element, fn) {
    if (pending.has(key)) return Promise.resolve();
    pending.add(key);
    if (element) element.disabled = true;
    return Promise.resolve()
      .then(fn)
      .finally(() => {
        pending.delete(key);
        if (element) element.disabled = false;
      });
  }

  function getConsentedStudents() {
    if (typeof window !== "undefined" && window.CareerOSGuidance?.getStudents) {
      return window.CareerOSGuidance.getStudents();
    }
    return [
      {
        id: "std-001",
        name: "Aisha Rahman",
        education: { university: "UCSI University", programme: "BSc (Hons) Computing & Software Engineering", stage: "Year 3" },
        profileVersion: 1,
        lastUpdated: "2026-07-20"
      }
    ];
  }

  function getStudentProfile(studentId) {
    if (typeof window !== "undefined" && window.CareerOSPathwayInsightsEndpoint?.getDemoStudentProfile) {
      return window.CareerOSPathwayInsightsEndpoint.getDemoStudentProfile(studentId);
    }
    return {
      studentId: studentId || "std-001",
      fullName: "Aisha Rahman",
      programme: "BSc (Hons) Computing & Software Engineering",
      academicStage: "Year 3",
      university: "UCSI University",
      profileVersion: 1,
      lastUpdated: "2026-07-20",
      modules: ["Data Structures & Algorithms", "Database Systems", "Software Engineering", "Web Application Development"],
      skills: ["JavaScript", "TypeScript", "Node.js", "React", "PostgreSQL", "Git", "REST APIs"],
      certifications: ["AWS Certified Cloud Practitioner"],
      projects: ["Campus CareerOS Prototype", "Microservices API Portal"],
      experiences: [
        { title: "Software Engineering Intern", organisation: "Tech Solutions Asia", duration: "3 months" }
      ],
      careerPreferences: {
        preferredIndustries: ["Technology & Software", "FinTech", "Data Analytics"],
        targetRoles: ["Software Engineer", "Full-Stack Developer", "Data Analyst"]
      },
      missingEvidenceAreas: ["Cloud Infrastructure deployment experience", "Large-scale system design"]
    };
  }

  function getEvidenceEngine() {
    if (typeof window !== "undefined" && window.CareerOSPathwayEvidenceEngine) {
      return window.CareerOSPathwayEvidenceEngine;
    }
    return {
      buildPathwayEvidence: () => ({
        studentProfileVersion: 1,
        alumniDatasetVersion: "1.0",
        comparableOutcomes: [],
        courseCandidates: [],
        careerCandidates: [],
        skillGaps: ["Cloud Infrastructure", "System Design"],
        evidenceCoverage: { score: 75, summary: "Analyzed student skills against 18 alumni records." },
        evidenceStrength: "Medium",
        limitations: ["Anonymised Demo alumni outcome sample v1.0."]
      })
    };
  }

  function getAlumniDataset() {
    return (typeof window !== "undefined" && window.ALUMNI_OUTCOME_RECORDS) || [];
  }

  function pathwayTabs() {
    const tabs = [
      ["build", "Build report"],
      ["outcomes", "Graduate outcomes"]
    ];
    return `<div class="compact-actions-row connected-tabs" style="margin-bottom:16px;">
      ${tabs.map(([id, label]) => `<button class="${state.activeTab === id ? "primary-action" : "secondary-action"}" data-pathway-tab="${id}" type="button">${label}</button>`).join("")}
    </div>`;
  }

  function renderStudentProfileSnapshot(student) {
    return `<div class="panel student-profile-snapshot-card" style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:12px; margin-top:12px;">
      <h3 style="font-size:1rem; margin-bottom:8px;">Student Profile Snapshot</h3>
      <p style="margin:2px 0;"><strong>Programme:</strong> ${safe(student.programme)} (${safe(student.academicStage)})</p>
      <p style="margin:2px 0;"><strong>Completed / Selected Modules:</strong> ${safe((student.modules || []).join(", "))}</p>
      <p style="margin:2px 0;"><strong>Technical Skills:</strong> ${safe((student.skills || []).join(", "))}</p>
      <p style="margin:2px 0;"><strong>Certifications:</strong> ${safe((student.certifications || []).join(", ") || "None recorded")}</p>
      <p style="margin:2px 0;"><strong>Projects & Experience:</strong> ${safe((student.projects || []).concat((student.experiences || []).map(x => `${x.title} at ${x.organisation}`)).join("; "))}</p>
      <p style="margin:2px 0;"><strong>Stated Target Roles:</strong> ${safe((student.careerPreferences?.targetRoles || []).join(", "))}</p>
      ${student.missingEvidenceAreas?.length ? `
        <div style="margin-top:6px; padding:6px 8px; background:#fff7ed; border:1px solid #ffedd5; border-radius:4px; font-size:0.85rem; color:#9a3412;">
          <strong>Missing evidence areas:</strong> ${safe(student.missingEvidenceAreas.join("; "))}
        </div>
      ` : ""}
    </div>`;
  }

  function renderReportDetails(report) {
    if (!report) return '<div class="empty-state">No analysis generated yet. Select analysis scope and click "Generate pathway analysis".</div>';

    const overview = report.overview || {};
    const courses = (report.courseRecommendations || []).slice(0, 3);
    const careers = (report.careerOptions || []).slice(0, 3);
    const steps = (report.nextSteps || []).slice(0, 4);
    const limitations = report.limitations || [];

    return `<div class="pathway-report-content" style="display:flex; flex-direction:column; gap:16px;">
      ${state.isFallbackReport ? `
        <div class="panel warning-box" style="background:#fffbe6; border:1px solid #ffe58f; padding:10px 12px; border-radius:6px;" role="status">
          <p style="color:#d48806; margin:0; font-size:0.9rem;">
            <strong>${safe(state.fallbackMessage || "AI narrative is temporarily unavailable. Showing the evidence-based baseline report.")}</strong>
          </p>
        </div>
      ` : ""}

      <div class="panel report-section-overview" style="padding:14px; background:#ffffff; border:1px solid #e2e8f0; border-radius:6px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <h3 style="margin:0;">Overview</h3>
          <span class="badge secondary-badge" style="font-weight:600;">Confidence: ${safe(overview.confidence || "Medium")}</span>
        </div>
        <p style="margin-top:8px; line-height:1.5;">${safe(overview.summary)}</p>
        ${report.overallAdvice ? `<p class="panel-note" style="margin-top:6px;"><strong>Overall advice:</strong> ${safe(report.overallAdvice)}</p>` : ""}
        <p class="panel-note" style="margin-top:4px;">Academic stage: ${safe(overview.currentStage || "Year 3")}</p>
      </div>

      <div class="panel report-section-courses" style="padding:14px; background:#ffffff; border:1px solid #e2e8f0; border-radius:6px;">
        <h3 style="margin-bottom:10px;">Top 3 Course Directions</h3>
        <div style="display:grid; gap:10px;">
          ${courses.map(c => `
            <div style="padding:10px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:6px;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong>${safe(c.title)}</strong>
                <span class="status-badge">${safe(c.confidence)} Confidence</span>
              </div>
              <p style="margin:4px 0; font-size:0.9rem;">${safe(c.reason)}</p>
              <p class="panel-note" style="margin:2px 0;"><strong>Supporting evidence:</strong> ${safe(Array.isArray(c.evidence) ? c.evidence.join("; ") : c.evidence)}</p>
            </div>
          `).join("") || '<p class="panel-note">No specific course candidates recommended.</p>'}
        </div>
      </div>

      <div class="panel report-section-careers" style="padding:14px; background:#ffffff; border:1px solid #e2e8f0; border-radius:6px;">
        <h3 style="margin-bottom:10px;">Top 3 Career Pathways</h3>
        <div style="display:grid; gap:10px;">
          ${careers.map(c => `
            <div style="padding:10px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:6px;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong>${safe(c.title)}</strong>
                <span class="status-badge">${safe(c.confidence)} Fit</span>
              </div>
              <p style="margin:4px 0; font-size:0.9rem;">${safe(c.fitReason)}</p>
              <p class="panel-note" style="margin:2px 0;"><strong>Supporting evidence:</strong> ${safe(Array.isArray(c.evidence) ? c.evidence.join("; ") : c.evidence)}</p>
              ${c.gaps?.length ? `<p class="panel-note" style="color:#9a3412; margin:2px 0;"><strong>Development areas:</strong> ${safe(c.gaps.join(", "))}</p>` : ""}
            </div>
          `).join("") || '<p class="panel-note">No specific career options evaluated.</p>'}
        </div>
      </div>

      <div class="panel report-section-nextsteps" style="padding:14px; background:#ffffff; border:1px solid #e2e8f0; border-radius:6px;">
        <h3 style="margin-bottom:10px;">4 Recommended Next Steps</h3>
        <ol style="margin:0; padding-left:20px; display:grid; gap:6px;">
          ${steps.map(s => `
            <li style="font-size:0.9rem;">
              <strong>${safe(s.action)}</strong> <span class="panel-note">(${safe(s.timeframe)})</span>
            </li>
          `).join("")}
        </ol>
      </div>

      <div class="panel report-section-limitations" style="padding:12px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; font-size:0.85rem; color:#64748b;">
        <strong>Confidence and Limitations:</strong>
        <ul style="margin:4px 0 0 16px; padding:0;">
          ${limitations.map(l => `<li>${safe(l)}</li>`).join("")}
          <li>This report supports staff and student decision-making. It does not guarantee course outcomes, employment or admission.</li>
        </ul>
      </div>
    </div>`;
  }

  function renderPathwayStudentSelect(student) {
    const students = getConsentedStudents();
    const currentStudent = students.find((s) => s.id === student.id) || students[0];
    const currentLabel = currentStudent ? `${currentStudent.name} · ${currentStudent.education?.programme || currentStudent.id}` : "";

    const menuOptions = students.map((s) => {
      const isSelected = s.id === student.id;
      const label = `${s.name} · ${s.education?.programme || s.id}`;
      return `<button type="button" role="option" class="univ-select-option${isSelected ? " is-selected" : ""}" data-univ-select-value="${safe(s.id)}" aria-selected="${isSelected ? "true" : "false"}">
        <span>${safe(label)}</span>
        ${isSelected ? `<svg class="univ-select-check" viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>` : ""}
      </button>`;
    }).join("");

    const nativeOptions = students.map((s) => `<option value="${safe(s.id)}"${s.id === student.id ? " selected" : ""}>${safe(s.name)} · ${safe(s.education?.programme || s.id)}</option>`).join("");

    return `<div class="univ-select-field">
      <label style="display:block; font-size:0.88rem; font-weight:800; color:var(--ink); margin-bottom:6px;">Select Student</label>
      <div class="univ-custom-select" data-univ-select-container>
        <button type="button" class="univ-select-trigger" data-univ-select-trigger aria-haspopup="listbox" aria-expanded="false" aria-label="Select Student: ${safe(currentLabel)}">
          <span class="univ-select-label">${safe(currentLabel)}</span>
          <svg class="univ-select-chevron" viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
        </button>
        <div class="univ-select-menu" role="listbox" tabIndex="-1" hidden>
          ${menuOptions}
        </div>
        <select data-pathway-student-select style="display:none;">
          ${nativeOptions}
        </select>
      </div>
    </div>`;
  }

  function renderBuildTab(student) {
    const isGenerating = state.isGenerating;
    const scopes = state.selectedScopes;

    return `<div class="pathway-build-layout" style="display:grid; grid-template-columns: minmax(280px, 1fr) minmax(360px, 1.8fr); gap:16px; align-items:start;">
      <div class="pathway-left-column" style="display:flex; flex-direction:column; gap:14px;">
        <div class="panel" style="padding:14px;">
          ${renderPathwayStudentSelect(student)}
          ${renderStudentProfileSnapshot(student)}
        </div>

        <div class="panel" style="padding:14px;">
          <h3 style="font-size:1rem; margin-bottom:10px;">Select Analysis Scope</h3>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <label class="pathway-checkbox-label" style="font-size:0.9rem; cursor:pointer;"><input type="checkbox" data-pathway-scope="course"${scopes.has("course") ? " checked" : ""}> Course and module direction</label>
            <label class="pathway-checkbox-label" style="font-size:0.9rem; cursor:pointer;"><input type="checkbox" data-pathway-scope="skill"${scopes.has("skill") ? " checked" : ""}> Skill-development priorities</label>
            <label class="pathway-checkbox-label" style="font-size:0.9rem; cursor:pointer;"><input type="checkbox" data-pathway-scope="career"${scopes.has("career") ? " checked" : ""}> Career pathway options</label>
            <label class="pathway-checkbox-label" style="font-size:0.9rem; cursor:pointer;"><input type="checkbox" data-pathway-scope="internship"${scopes.has("internship") ? " checked" : ""}> Internship and project direction</label>
          </div>
          <button class="primary-action" data-pathway-generate type="button" style="margin-top:14px; width:100%;"${isGenerating ? " disabled" : ""}>
            ${isGenerating ? "Generating analysis…" : "Generate pathway analysis"}
          </button>
        </div>
      </div>

      <div class="pathway-right-column" style="display:flex; flex-direction:column; gap:14px;">
        ${state.reportError ? `<p class="status-banner error" role="alert" style="color:#b91c1c; background:#fef2f2; padding:10px; border-radius:6px; margin:0;">${safe(state.reportError)}</p>` : ""}
        ${state.sharedSuccessMessage ? `
          <div class="panel success-box" style="background:#f0fdf4; border:1px solid #bbf7d0; padding:12px; border-radius:6px;">
            <p style="color:#166534; margin:0 0 8px 0;" role="status"><strong>${safe(state.sharedSuccessMessage)}</strong></p>
            <button class="secondary-action" data-pathway-view-created-message="${safe(state.createdMessageId)}" type="button">View support message</button>
          </div>
        ` : ""}

        <div class="panel" style="padding:16px;">
          ${renderReportDetails(state.currentReport)}

          ${state.currentReport ? `
            <hr class="card-divider" style="margin:20px 0; border:0; border-top:1px solid #e2e8f0;" />
            <div class="staff-note-section">
              <label style="display:block; font-weight:bold; margin-bottom:6px;">University staff note (private commentary)
                <textarea data-pathway-staff-note placeholder="Add your own context, concerns or recommendations before sharing this report with the student." rows="4" style="width:100%; margin-top:4px; font:inherit;">${safe(state.staffNote)}</textarea>
              </label>
              <p class="panel-note" style="margin-top:2px;">Staff notes are saved with report drafts and private student support messages.</p>
            </div>

            <div style="margin-top:14px;">
              <label class="pathway-checkbox-label" style="font-size:0.9rem; font-weight:600; cursor:pointer;">
                <input type="checkbox" data-pathway-review-checkbox${state.isReviewed ? " checked" : ""}> I have reviewed this report before sharing it with the student.
              </label>
            </div>

            <div class="compact-actions-row" style="margin-top:16px;">
              <button class="secondary-action" data-pathway-save-draft type="button">Save draft</button>
              <button class="primary-action" data-pathway-share type="button"${!state.isReviewed ? " disabled" : ""}>Share with student</button>
              <button class="secondary-action" data-pathway-generate type="button"${isGenerating ? " disabled" : ""}>Run analysis again</button>
            </div>
          ` : ""}
        </div>
      </div>
    </div>`;
  }

  const alumniInvitationMessage = "We would like to invite you to share your study and early-career experience with current students and help them understand possible course and career paths.";

  function alumniOutreachTopic(record) {
    return `Study choices and the pathway to ${record.firstRole || "an early-career role"}`;
  }

  function renderAlumniOutreach(record, surface) {
    const key = `${surface}:${record.id}`;
    const isOpen = state.activeAlumniOutreachKey === key;
    const isSent = state.alumniOutreachSentId === record.id;
    if (!isOpen && !isSent) {
      return `<button class="secondary-action" data-invite-alumni="${safe(record.id)}" data-alumni-surface="${safe(surface)}" type="button">Contact student</button>`;
    }
    if (isSent && !isOpen) return '<p class="save-message" role="status">Conversation created.</p>';
    const draft = state.alumniOutreachDraft || {topic:alumniOutreachTopic(record), message:alumniInvitationMessage};
    const isSending = pending.has(`alumni-outreach-${record.id}`);
    return `<form class="panel alumni-outreach-composer" data-alumni-outreach-form="${safe(record.id)}" data-alumni-surface="${safe(surface)}" style="margin-top:10px;">
      <h4>Contact student</h4>
      <p><strong>Selected graduate:</strong> ${safe(record.id)}</p>
      <label>Suggested topic<input name="topic" value="${safe(draft.topic)}" required></label>
      <label>Optional message<textarea name="message">${safe(draft.message)}</textarea></label>
      ${state.alumniOutreachError ? `<p class="save-message" data-tone="error" role="alert">${safe(state.alumniOutreachError)}</p>` : ""}
      <div class="compact-actions-row">
        <button class="primary-action" type="submit"${isSending ? " disabled" : ""}>${isSending ? "Sending..." : "Send invitation"}</button>
        <button class="secondary-action" data-cancel-alumni-outreach type="button"${isSending ? " disabled" : ""}>Cancel</button>
      </div>
    </form>`;
  }

  function renderGraduateOutcomesTab(studentProfile) {
    const records = getAlumniDataset();
    const engine = getEvidenceEngine();
    const evidence = engine.buildPathwayEvidence(studentProfile, records);
    const topOutcomes = evidence.comparableOutcomes || [];

    const tracks = ["All", ...new Set(records.map(r => r.studyTrack))];
    const filteredRecords = state.evidenceFilterTrack === "All"
      ? records
      : records.filter(r => r.studyTrack === state.evidenceFilterTrack);

    return `<div class="pathway-evidence-tab" style="display:flex; flex-direction:column; gap:16px;">
      <div class="panel" style="padding:16px;">
        <h2 style="margin:0 0 8px;">Graduate Outcomes and Career Pathways</h2>
        <p>Explore where previous graduates progressed after university. Their course choices, early-career roles and development paths can help current students plan their own studies and careers. Course and job recommendations in this demo are informed by anonymised alumni outcomes. Because the current records are simulated and the sample is small, the results are illustrative and may not always be fully accurate.</p>
      </div>

      <div class="panel" style="padding:16px;">
        <h3 style="margin-bottom:12px;">Top 5 Comparable Graduate Outcomes for ${safe(studentProfile.fullName)}</h3>
        <div style="display:grid; gap:10px;">
          ${topOutcomes.map(a => {
            const record = records.find((item) => item.id === a.alumniId) || {...a, id:a.alumniId};
            return `
            <div style="padding:12px; background:#ffffff; border:1px solid #e2e8f0; border-radius:6px; border-left:4px solid var(--teal, #0d9488);">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div>
                  <span class="badge secondary-badge">${safe(a.alumniId)}</span>
                  <strong style="margin-left:6px;">${safe(a.firstRole)}</strong> (${safe(a.employerSector)})
                </div>
                <strong class="status-badge" style="background:#e0f2fe; color:#0369a1;">${safe(a.similarityScore)}% Similarity Match</strong>
              </div>
              <p style="margin:6px 0; font-size:0.9rem;"><strong>Matched factors:</strong> ${safe(a.matchedFactors.join(" · "))}</p>
              ${a.missingFactors?.length ? `<p style="margin:2px 0; font-size:0.85rem; color:#9a3412;"><strong>Missing factors:</strong> ${safe(a.missingFactors.join(" · "))}</p>` : ""}
              <p class="panel-note" style="margin-top:4px;">${safe(a.outcomeSummary)}</p>
              ${renderAlumniOutreach(record, "comparable")}
            </div>
          `;}).join("")}
        </div>
      </div>

      <div class="panel" style="padding:16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:12px;">
          <h3 style="margin:0;">Graduate Outcome Library (${filteredRecords.length})</h3>
          <div style="display:flex; align-items:center; gap:8px;">
            <label style="font-size:0.9rem;">Filter Track:</label>
            <select data-pathway-filter-track style="font:inherit;">
              ${tracks.map(t => `<option value="${safe(t)}"${t === state.evidenceFilterTrack ? " selected" : ""}>${safe(t)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:10px;">
          ${filteredRecords.map(r => `
            <div style="padding:10px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; font-size:0.85rem;">
              <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                <strong>${safe(r.id)}</strong>
                <span class="panel-note">${safe(r.graduationYear)}</span>
              </div>
              <p style="margin:2px 0;"><strong>Track:</strong> ${safe(r.studyTrack)}</p>
              <p style="margin:2px 0;"><strong>Destination:</strong> ${safe(r.firstRole)} (${safe(r.employerSector)})</p>
              <p style="margin:2px 0;"><strong>Key Skills:</strong> ${safe((r.skills || []).slice(0, 4).join(", "))}</p>
              ${renderAlumniOutreach(r, "library")}
            </div>
          `).join("")}
        </div>
      </div>
    </div>`;
  }

  function renderUniversity(root) {
    if (!root) root = document.querySelector("#universityGuidanceApp");
    if (!root || window.CareerOSModuleNavigation?.active?.("university") !== "pathway-insights") return;

    const students = getConsentedStudents();
    const student = students.find(s => s.id === state.selectedStudentId) || students[0];
    const studentProfile = getStudentProfile(student.id);

    // Initialize default report if none exists
    if (!state.currentReport) {
      const engine = getEvidenceEngine();
      const evidence = engine.buildPathwayEvidence(studentProfile);
      state.currentReport = {
        overview: {
          summary: `Evidence-based pathway intelligence report for ${studentProfile.fullName}.`,
          currentStage: studentProfile.academicStage,
          confidence: evidence.evidenceStrength
        },
        courseRecommendations: evidence.courseCandidates.slice(0, 3),
        skillPriorities: evidence.skillGaps.map(s => ({ skill: s, reason: "Identified in alumni outcomes.", recommendedAction: `Study ${s}`, confidence: "High" })),
        careerOptions: evidence.careerCandidates.slice(0, 3),
        internshipProjectDirections: [
          { direction: "Full-Stack Portfolio Project", reason: "Aligns with software engineering alumni.", nextAction: "Deploy cloud microservice application." }
        ],
        comparableAlumni: evidence.comparableOutcomes,
        nextSteps: [
          { priority: 1, action: "Review course options with advisor.", timeframe: "Next 2 weeks" },
          { priority: 2, action: "Address top skill gaps.", timeframe: "Next 1 month" },
          { priority: 3, action: "Prepare CV snapshot.", timeframe: "Next 6 weeks" },
          { priority: 4, action: "Schedule a follow-up career consultation.", timeframe: "Next 2 months" }
        ],
        limitations: evidence.limitations
      };
    }

    root.innerHTML = `<section class="panel" id="pathwayInsightsPanel">
      <div class="panel-heading split">
        <div>
          <p class="eyebrow">Advisor workspace</p>
          <h2>Student Pathway Intelligence</h2>
          <p class="panel-note">Use anonymised alumni outcomes and student evidence to support course, development and career-pathway decisions.</p>
        </div>
        <span class="demo-badge">Pathway Insights</span>
      </div>
      ${pathwayTabs()}
      <div data-pathway-insights-content>
        ${state.activeTab === "build" ? renderBuildTab(studentProfile) : renderGraduateOutcomesTab(studentProfile)}
      </div>
    </section>`;
  }

  // Handle Generate Analysis API Request safely with single response.text() parse
  async function generateAnalysis(root) {
    state.isGenerating = true;
    state.reportError = "";
    renderUniversity(root);

    let result = null;
    let isFetchRejected = false;
    let statusCode = 0;

    try {
      const response = await fetch("/api/university/pathway-insights/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: state.selectedStudentId,
          selectedScopes: Array.from(state.selectedScopes),
          expectedStudentProfileVersion: 1,
          expectedAlumniDatasetVersion: "1.0"
        })
      });

      statusCode = response.status;
      const rawText = await response.text();
      try {
        result = JSON.parse(rawText || "{}");
      } catch (parseErr) {
        result = { ok: false, resultType: "invalid_json_response", error: "Malformed server response." };
      }
    } catch (networkErr) {
      isFetchRejected = true;
    }

    state.isGenerating = false;

    if (isFetchRejected) {
      state.reportError = "We couldn't reach the analysis service. The previous report is preserved below.";
      renderUniversity(root);
      return;
    }

    if (statusCode === 200 && result && result.ok && result.report) {
      state.currentReport = result.report;
      state.isFallbackReport = Boolean(result.fallbackUsed || result.resultType === "deterministic_fallback");
      state.fallbackMessage = result.warning || (state.isFallbackReport ? "AI narrative is temporarily unavailable. Showing the evidence-based baseline report." : "");
      state.reportError = ""; // Clear all error warnings on valid response
      state.isReviewed = false; // Reset review checkbox on new report
    } else if (statusCode === 409) {
      state.reportError = result?.error || "Stale student profile or dataset version. Please refresh the student record.";
    } else {
      state.reportError = result?.error || "We couldn't refresh the analysis. The previous report is preserved below.";
    }

    renderUniversity(root);
  }

  // Handle Share Report with Student
  async function shareReportWithStudent(root) {
    if (!state.currentReport || !state.isReviewed) return;

    const students = getConsentedStudents();
    const student = students.find(s => s.id === state.selectedStudentId) || students[0];
    const studentProfile = getStudentProfile(student.id);

    const snapshot = {
      id: `pathway-report-${Date.now()}`,
      studentId: student.id,
      studentName: student.name || studentProfile.fullName,
      reportVersion: (state.sharedReports.filter(r => r.studentId === student.id).length || 0) + 1,
      alumniDatasetVersion: "1.0",
      studentProfileVersion: studentProfile.profileVersion || 1,
      reportData: state.currentReport,
      staffNote: state.staffNote,
      sharedAt: new Date().toISOString(),
      sharedBy: "UCSI Career Services Advisor",
      status: "Shared"
    };

    state.sharedReports.unshift(snapshot);

    // Save Student Support message via window.CareerOSSupportTickets if available
    try {
      if (window.CareerOSSupportTickets?.createUniversityMessage) {
        const msg = await window.CareerOSSupportTickets.createUniversityMessage({
          studentId: student.id,
          messageType: "Pathway insight report",
          title: "Your personalised course and career pathway report",
          question: `Hello ${studentProfile.fullName},\n\nUCSI Career Services has prepared your personalised Student Pathway Intelligence report based on anonymised alumni outcomes.\n\n${state.staffNote ? `Advisor Note: ${state.staffNote}\n\n` : ""}Report Summary: ${state.currentReport.overview?.summary || "Personalised pathway analysis."}`,
          department: "Career Services",
          assignedStaffName: "UCSI Career Services Advisor"
        });
        state.createdMessageId = msg?.id || "";
      }
    } catch (e) {
      console.warn("[PathwayInsights] Guidance message creation failed fallback:", e.message);
    }

    state.sharedSuccessMessage = "Report shared with the student.";
    renderUniversity(root);
  }

  // Event Listeners
  document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    const root = button.closest("#universityGuidanceApp");

    if (button.matches("[data-pathway-tab]")) {
      state.activeTab = button.dataset.pathwayTab;
      renderUniversity(root);
      return;
    }

    if (button.matches("[data-invite-alumni]")) {
      const record = getAlumniDataset().find((item) => item.id === button.dataset.inviteAlumni);
      if (!record) return;
      state.activeAlumniOutreachKey = `${button.dataset.alumniSurface}:${record.id}`;
      state.alumniOutreachDraft = {topic:alumniOutreachTopic(record), message:alumniInvitationMessage};
      state.alumniOutreachError = "";
      state.alumniOutreachSentId = "";
      renderUniversity(root);
      return;
    }

    if (button.matches("[data-cancel-alumni-outreach]")) {
      state.activeAlumniOutreachKey = "";
      state.alumniOutreachDraft = null;
      state.alumniOutreachError = "";
      renderUniversity(root);
      return;
    }

    if (button.matches("[data-pathway-generate]")) {
      generateAnalysis(root);
      return;
    }

    if (button.matches("[data-pathway-save-draft]")) {
      state.sharedSuccessMessage = "Draft saved successfully.";
      renderUniversity(root);
      return;
    }

    if (button.matches("[data-pathway-share]")) {
      shareReportWithStudent(root);
      return;
    }

    if (button.matches("[data-pathway-view-created-message]")) {
      window.CareerOSModuleNavigation?.select?.("university", "guidance-inbox", "push");
      return;
    }

  });

  document.addEventListener("submit", (event) => {
    const form = event.target.closest("[data-alumni-outreach-form]");
    if (!form) return;
    event.preventDefault();
    const record = getAlumniDataset().find((item) => item.id === form.dataset.alumniOutreachForm);
    if (!record || typeof window.CareerOSSupportTickets?.createUniversityMessage !== "function") {
      state.alumniOutreachError = "We couldn't create this conversation. Try again.";
      renderUniversity(form.closest("#universityGuidanceApp"));
      return;
    }
    const topic = form.elements.topic.value.trim();
    const message = form.elements.message.value.trim();
    const students = getConsentedStudents();
    const selectedStudent = students.find((student) => student.id === state.selectedStudentId) || students[0];
    state.alumniOutreachDraft = {topic, message};
    state.alumniOutreachError = "";
    const root = form.closest("#universityGuidanceApp");
    once(`alumni-outreach-${record.id}`,form.querySelector('[type="submit"]'),async()=>{
      renderUniversity(root);
      await window.CareerOSSupportTickets.createUniversityMessage({
        id:`alumni-outreach-${record.id.toLowerCase()}`,
        type:"alumni_outreach",
        studentId:selectedStudent.id,
        title:`Alumni outreach: ${record.id}`,
        graduateName:record.id,
        anonymousId:record.id,
        currentRole:record.firstRole || "",
        organisation:record.employerSector || "",
        topic,
        message,
        status:"Alumni outreach",
      });
      state.activeAlumniOutreachKey = "";
      state.alumniOutreachDraft = null;
      state.alumniOutreachSentId = record.id;
      renderUniversity(root);
    }).catch(()=>{
      state.alumniOutreachError = "We couldn't create this conversation. It may already exist.";
      renderUniversity(root);
    });
  });

  document.addEventListener("change", (event) => {
    const root = event.target.closest("#universityGuidanceApp");

    if (event.target.matches("[data-pathway-student-select]")) {
      state.selectedStudentId = event.target.value;
      state.currentReport = null; // Reset report for new student
      state.staffNote = "";
      state.isReviewed = false;
      state.sharedSuccessMessage = "";
      renderUniversity(root);
      return;
    }

    if (event.target.matches("[data-pathway-scope]")) {
      const scope = event.target.dataset.pathwayScope;
      if (event.target.checked) state.selectedScopes.add(scope);
      else state.selectedScopes.delete(scope);
      return;
    }

    if (event.target.matches("[data-pathway-review-checkbox]")) {
      state.isReviewed = event.target.checked;
      renderUniversity(root);
      return;
    }

    if (event.target.matches("[data-pathway-filter-track]")) {
      state.evidenceFilterTrack = event.target.value;
      renderUniversity(root);
      return;
    }
  });

  document.addEventListener("click", (event) => {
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
      event._univSelectHandled = true;
      document.querySelectorAll(".univ-select-menu").forEach((m) => {
        m.hidden = true;
        const trig = m.closest("[data-univ-select-container]")?.querySelector("[data-univ-select-trigger]");
        if (trig) trig.setAttribute("aria-expanded", "false");
      });
    }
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

  document.addEventListener("input", (event) => {
    if (event.target.matches("[data-pathway-staff-note]")) {
      state.staffNote = event.target.value;
    }
  });

  window.CareerOSPathwayInsights = {
    initialized: true,
    renderUniversity,
    getState: () => ({ ...state })
  };
})();
