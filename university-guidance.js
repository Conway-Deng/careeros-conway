// Connected Candidate -> University -> employer-network guidance prototype.
(function () {
  const STORAGE_KEY = "careeros.university.guidance.v1";
  const allowedRecommendationStatuses = ["Recommended", "Viewed by student", "Interested", "Planned", "Declined"];
  const courseStatuses = ["Completed", "Current", "Interested", "Planned", "Not interested"];
  const relationshipLabels = {
    "formal-industry-partner": "Formal industry partner",
    "internship-placement-network": "Internship placement network",
    "career-fair-employer": "Career fair employer",
    "recruitment-platform-employer": "Recruitment platform employer",
    "curriculum-collaborator": "Curriculum collaborator",
    "research-collaborator": "Research collaborator",
    "industry-training-partner": "Industry training partner",
    "officially-documented-employer": "Officially documented employer",
  };

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const safe = (value) => escapeHtml(String(value ?? ""));
  const splitList = (value) => String(value || "").split(/[,;\n]/).map((item) => item.trim()).filter(Boolean);
  const unique = (values) => [...new Set((values || []).filter(Boolean))];
  const today = () => new Date().toISOString().slice(0, 10);

  function createInitialGuidanceState() {
    const seed = window.CAREEROS_UNIVERSITY_GUIDANCE_SEED || {};
    return {
      version: 2,
      demoStudents: clone(window.CAREEROS_DEMO_STUDENTS || []),
      advisorNotes: clone(seed.advisorNotes || []),
      recommendations: clone(seed.recommendations || []),
      selectedStudentId: window.CAREEROS_DEMO_STUDENTS?.[0]?.id || "",
      candidatePreviewStudentId: "",
      filters: {},
      selectedInternshipEmployerId: "",
      selectedStudentRecordTab: "profile",
      aiAnalysisState: {},
      demoScenarioActive: false,
    };
  }

  function loadGuidanceState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved || ![1, 2].includes(saved.version)) return createInitialGuidanceState();
      const currentDemoIds = new Set((window.CAREEROS_DEMO_STUDENTS || []).map((student) => student.id));
      const savedById = new Map((saved.demoStudents || []).map((student) => [student.id, student]));
      const demoStudents = (window.CAREEROS_DEMO_STUDENTS || []).map((student) => ({
        ...clone(student),
        ...(savedById.get(student.id) || {}),
      }));
      return {
        ...createInitialGuidanceState(),
        ...saved,
        version: 2,
        demoStudents,
        advisorNotes: (saved.advisorNotes || []).filter((note) => currentDemoIds.has(note.studentId) || note.studentId === "candidate-current"),
        recommendations: (saved.recommendations || []).filter((recommendation) => currentDemoIds.has(recommendation.studentId) || recommendation.studentId === "candidate-current"),
      };
    } catch {
      return createInitialGuidanceState();
    }
  }

  let guidanceState = loadGuidanceState();
  let candidateEventsBound = false;
  let universityEventsBound = false;
  let aiProviderState = { status: "Checking", connected: false, provider: "", model: "" };
  let aiAnalysisRunState = {};
  let aiStatusRequest = null;

  function persistGuidanceState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(guidanceState));
  }

  function getCatalog(universityId) {
    return (window.CAREEROS_UNIVERSITY_CATALOGS || []).find((catalog) => catalog.id === universityId) || null;
  }

  function getProgramme(universityId, programmeId) {
    return getCatalog(universityId)?.programmes.find((programme) => programme.programmeId === programmeId) || null;
  }

  function getModule(moduleId) {
    for (const catalog of window.CAREEROS_UNIVERSITY_CATALOGS || []) {
      const course = catalog.courses.find((item) => item.moduleId === moduleId);
      if (course) return course;
    }
    return null;
  }

  function getEmployer(employerId) {
    return (window.CAREEROS_UNIVERSITY_EMPLOYER_NETWORK || []).find((item) => item.id === employerId) || null;
  }

  function getCareerField(fieldId) {
    return universityCareerFields.find((field) => field.id === fieldId) || null;
  }

  function getCareerTrack(fieldId, trackId) {
    return getCareerField(fieldId)?.tracks.find((track) => track.id === trackId) || null;
  }

  function getStudentEducation(student) {
    return student.education || {};
  }

  function getStudentCourseSelections(student) {
    return student.coursePlanning?.moduleSelections || [];
  }

  function getStudentSkills(student) {
    const capabilities = student.capabilities || {};
    return unique([
      ...(capabilities.professionalSkills || []),
      ...(capabilities.toolsAndPlatforms || []),
      ...(capabilities.coreSkills || []),
      ...(student.selectedSkills || []),
    ]);
  }

  function getStudentRecord(studentId) {
    if (studentId === "candidate-current") {
      const candidate = buildCurrentCandidateRecord();
      return getCanonicalDemoStudent(candidate) || candidate;
    }
    return guidanceState.demoStudents.find((student) => student.id === studentId) || null;
  }

  function buildCurrentCandidateRecord() {
    const profile = state.studentProfile || {};
    const planning = profile.coursePlanning || {};
    const catalog = getCatalog(planning.universityId);
    const programme = getProgramme(planning.universityId, planning.programmeId);
    return {
      ...profile,
      id: "candidate-current",
      name: profile.name || "My candidate profile",
      demoLabel: "Candidate profile",
      education: {
        ...(profile.education || {}),
        universityId: planning.universityId || "",
        university: catalog?.university || profile.university || "",
        programmeId: planning.programmeId || "",
        programme: programme?.selectionLabel || programme?.officialName || profile.degree || "",
        year: Number(planning.year || String(profile.year || "").match(/\d+/)?.[0] || 0),
      },
      careerPreferences: {
        ...(profile.careerPreferences || {}),
        careerFieldId: planning.careerFieldId || "",
        careerTrackId: planning.careerTrackId || "",
        preferredIndustries: profile.studentReflections?.preferredIndustries || [],
        preferredWorkTypes: profile.studentReflections?.preferredWorkTypes || [],
        guidanceNeeds: ["course", "career", "internship"],
      },
    };
  }

  function getConsentedStudents() {
    const students = guidanceState.demoStudents.filter((student) => student.studentSharingPreferences?.shareWithUniversity);
    const candidate = buildCurrentCandidateRecord();
    const canonicalStudent = getCanonicalDemoStudent(candidate);
    if (candidate.studentSharingPreferences?.shareWithUniversity && candidate.education?.universityId && !canonicalStudent) {
      students.push(candidate);
    }
    return students;
  }

  function getCanonicalDemoStudent(student) {
    const candidateId = String(student?.candidateId || student?.studentId || "");
    const demoScenarioId = String(student?.demoScenarioId || "");
    return guidanceState.demoStudents.find((demoStudent) =>
      (candidateId && demoStudent.id === candidateId)
      || (demoScenarioId && demoStudent.demoScenarioId === demoScenarioId)
    ) || null;
  }

  function getCandidateRecipientId() {
    return guidanceState.candidatePreviewStudentId || "candidate-current";
  }

  function getProfileCompletion(student) {
    const education = getStudentEducation(student);
    const checks = [
      student.name,
      education.universityId,
      education.programmeId,
      education.year,
      getStudentSkills(student).length,
      getStudentCourseSelections(student).length,
      student.experience?.length,
      student.studentReflections?.interestText,
    ];
    return Math.round(checks.filter(Boolean).length / checks.length * 100);
  }

  function getRecommendationStatus(studentId) {
    const records = guidanceState.recommendations.filter((recommendation) => recommendation.studentId === studentId);
    return records.length ? records[records.length - 1].status : "Not started";
  }

  function setCandidateMessage(message) {
    const target = document.querySelector("#candidateGuidanceSaveMessage");
    if (target) target.textContent = message;
  }

  function hydrateCandidateFields() {
    const reflections = state.studentProfile.studentReflections || {};
    const fields = {
      candidateExploreInterests: reflections.interestText || "",
      candidatePreferredIndustries: (reflections.preferredIndustries || []).join(", "),
      candidatePreferredWorkTypes: (reflections.preferredWorkTypes || []).join(", "),
      candidateFavouriteModules: (reflections.favouriteModules || []).join(", "),
      candidateDislikedModules: (reflections.dislikedModules || []).join(", "),
      candidateTopicsToLearn: (reflections.topicsToLearn || []).join(", "),
      candidateCareerUncertainty: reflections.careerUncertainty || "",
      candidatePersonalReflection: reflections.personalReflection || "",
    };
    Object.entries(fields).forEach(([id, value]) => {
      const input = document.getElementById(id);
      if (input && document.activeElement !== input) input.value = value;
    });
    const share = document.querySelector("#candidateShareWithUniversity");
    if (share) share.checked = Boolean(state.studentProfile.studentSharingPreferences?.shareWithUniversity);
  }

  function getPlannerContext() {
    const catalog = getSelectedUniversityCatalog();
    const programme = getSelectedUniversityProgrammeRecord(catalog);
    const year = getSelectedUniversityYear();
    return { catalog, programme, year };
  }

  function updateCandidateCourseSelection(moduleId, updates) {
    const planning = state.studentProfile.coursePlanning || { moduleSelections: [] };
    const selections = [...(planning.moduleSelections || [])];
    const index = selections.findIndex((item) => item.moduleId === moduleId);
    const next = { ...(index >= 0 ? selections[index] : { moduleId }), ...updates };
    if (!next.status && !next.note) {
      if (index >= 0) selections.splice(index, 1);
    } else if (index >= 0) {
      selections[index] = next;
    } else {
      selections.push(next);
    }
    state.studentProfile.coursePlanning = { ...planning, moduleSelections: selections };
    persistStudentProfile();
  }

  function hydrateFromCandidateProfile(profile) {
    if (!profile || typeof profile !== "object") return false;
    state.studentProfile = {
      ...state.studentProfile,
      ...profile,
      coursePlanning: {
        ...(profile.coursePlanning || {}),
        moduleSelections: [...(profile.coursePlanning?.moduleSelections || [])],
      },
    };
    persistStudentProfile();
    renderCandidate();
    return true;
  }

  async function addCourseToPlan(moduleId) {
    if (!getModule(moduleId)) return false;
    const headers = {
      "Content-Type":"application/json",
      "x-careeros-demo-role":"candidate",
      "x-careeros-demo-id":"demo-ucsi-aisha-rahman",
    };
    const currentPayload = await window.CareerOSDataLoader.load("candidate:/api/candidate/profile", async () => {
      const currentResponse = await fetch("/api/candidate/profile", { headers });
      const payload = await currentResponse.json().catch(() => ({}));
      if (!currentResponse.ok || !payload.profile) throw new Error("Candidate profile is unavailable.");
      return payload;
    }, {ttl:60000});
    const currentPlanning = currentPayload.profile.coursePlanning || { moduleSelections:[] };
    const selections = [...(currentPlanning.moduleSelections || [])];
    const index = selections.findIndex((item) => item.moduleId === moduleId);
    const planned = { moduleId, status:"Planned", note:"Added from AI course analysis" };
    if (index >= 0) selections[index] = { ...selections[index], ...planned };
    else selections.push(planned);
    const updateResponse = await fetch("/api/candidate/profile", {
      method:"PATCH",
      headers,
      body:JSON.stringify({ coursePlanning:{ ...currentPlanning, moduleSelections:selections } }),
    });
    const updatePayload = await updateResponse.json().catch(() => ({}));
    if (!updateResponse.ok || !updatePayload.profile) throw new Error("Course plan could not be saved.");
    window.CareerOSDataLoader.invalidate("candidate:/api/candidate/profile");
    hydrateFromCandidateProfile(updatePayload.profile);
    updateCandidateCourseSelection(moduleId, planned);
    renderCandidateModules();
    return true;
  }

  function renderCandidateModules() {
    const container = document.querySelector("#candidateModuleStatusList");
    if (!container) return;
    const { catalog, programme, year } = getPlannerContext();
    if (!catalog || !programme) {
      container.innerHTML = '<div class="empty-state">Select a verified university and programme to mark official modules.</div>';
      document.querySelector("#candidateCoursePlanCount").textContent = "0 selected";
      return;
    }
    const modules = window.CareerOSUniversityPlanner?.getCurrentVerifiedModules?.() || [];
    if (!modules.length) {
      container.innerHTML = '<div class="empty-state">No verified modules found for this programme and year.</div>';
      document.querySelector("#candidateCoursePlanCount").textContent = "0 selected";
      return;
    }
    const selectionMap = new Map((state.studentProfile.coursePlanning?.moduleSelections || []).map((item) => [item.moduleId, item]));
    container.innerHTML = modules.map((course) => {
      const selected = selectionMap.get(course.moduleId) || {};
      return `
        <article class="candidate-module-row" data-module-id="${safe(course.moduleId)}">
          <div class="candidate-module-copy">
            <span>${safe(course.code || `Year ${year}`)}${course.semester ? ` - ${safe(course.semester)}` : ""}</span>
            <strong>${safe(course.title)}</strong>
            <a href="${safe(course.sourceUrl)}" target="_blank" rel="noopener">View course details</a>
          </div>
          <label>Status<select data-course-status><option value="">Not marked</option>${courseStatuses.map((status) => `<option${selected.status === status ? " selected" : ""}>${safe(status)}</option>`).join("")}</select></label>
          <label>Personal note<input data-course-note type="text" value="${safe(selected.note || "")}" placeholder="Optional note"></label>
        </article>`;
    }).join("");
    const selectedCount = modules.filter((course) => selectionMap.get(course.moduleId)?.status).length;
    document.querySelector("#candidateCoursePlanCount").textContent = `${selectedCount} selected`;
  }

  function loadAishaCoursePlannerDemo() {
    const demo = (window.CAREEROS_DEMO_STUDENTS || []).find((student) => student.id === "demo-ucsi-aisha-rahman");
    if (!demo) {
      setCandidateMessage("The Aisha demo profile is unavailable.");
      return;
    }
    const universitySelect = document.querySelector("#universityDataset");
    const yearSelect = document.querySelector("#universityStudentYear");
    if (universitySelect) universitySelect.value = demo.education.universityId;
    renderUniversityCatalogControls();
    const catalog = getSelectedUniversityCatalog();
    const programme = catalog?.programmes.find((item) => item.programmeId === demo.education.programmeId);
    const programmeSelect = document.querySelector("#universityProgramme");
    const programmeOptionExists = programmeSelect && [...programmeSelect.options]
      .some((option) => option.value === demo.education.programmeId);
    if (!programme || !programmeOptionExists) {
      setCandidateMessage("Aisha's verified programme is unavailable.");
      return;
    }
    programmeSelect.value = programme.programmeId;
    if (yearSelect) yearSelect.value = String(demo.education.year || 2);

    state.studentProfile = {
      ...state.studentProfile,
      name: "Aisha Rahman",
      coursePlanning: {
        ...(state.studentProfile.coursePlanning || {}),
        moduleSelections: clone(demo.coursePlanning?.moduleSelections || []),
      },
      studentReflections: {
        interestText: "I enjoy databases and backend systems, but I am unsure whether I prefer software engineering or data engineering.",
        preferredIndustries: ["Technology", "Financial services"],
        preferredWorkTypes: ["Backend projects", "Hybrid internship"],
        favouriteModules: ["Database Systems", "Programming Fundamentals"],
        dislikedModules: [],
        topicsToLearn: ["Cloud data pipelines", "Distributed systems"],
        careerUncertainty: "Unsure between software engineering and data engineering",
        personalReflection: "",
      },
      studentSharingPreferences: {
        ...(state.studentProfile.studentSharingPreferences || {}),
        shareWithUniversity: true,
      },
    };
    persistStudentProfile();
    const modules = window.CareerOSUniversityPlanner?.refreshSelection?.({ rebuildProgrammes: false }) || [];
    hydrateCandidateFields();
    setCandidateMessage(`Aisha's demo course-planning profile is ready with ${modules.length} verified modules.`);
    window.dispatchEvent(new CustomEvent("careeros:course-planner-demo-loaded"));
  }
  function saveCandidateGuidanceProfile() {
    const { catalog, programme, year } = getPlannerContext();
    const sharing = {
      ...(state.studentProfile.studentSharingPreferences || {}),
      shareWithUniversity: Boolean(document.querySelector("#candidateShareWithUniversity")?.checked),
    };
    state.studentProfile.coursePlanning = {
      ...(state.studentProfile.coursePlanning || {}),
      universityId: catalog?.id || "",
      programmeId: programme?.programmeId || "",
      year: year || "",
    };
    state.studentProfile.studentReflections = {
      interestText: document.querySelector("#candidateExploreInterests")?.value.trim() || "",
      preferredIndustries: splitList(document.querySelector("#candidatePreferredIndustries")?.value),
      preferredWorkTypes: splitList(document.querySelector("#candidatePreferredWorkTypes")?.value),
      favouriteModules: splitList(document.querySelector("#candidateFavouriteModules")?.value),
      dislikedModules: splitList(document.querySelector("#candidateDislikedModules")?.value),
      topicsToLearn: splitList(document.querySelector("#candidateTopicsToLearn")?.value),
      careerUncertainty: document.querySelector("#candidateCareerUncertainty")?.value || "",
      personalReflection: document.querySelector("#candidatePersonalReflection")?.value.trim() || "",
    };
    state.studentProfile.studentSharingPreferences = sharing;
    persistStudentProfile();
    setCandidateMessage(sharing.shareWithUniversity
      ? "Course plan, interests, and advisor sharing preferences saved."
      : "Course plan and interests saved. University advisor sharing is off.");
    renderCandidate();
    renderUniversity();
  }

  function updateRecommendationStatus(recommendationId, action) {
    const recommendation = guidanceState.recommendations.find((item) => item.id === recommendationId);
    if (!recommendation) return;
    const statusByAction = { save: "Viewed by student", interested: "Interested", plan: "Planned", dismiss: "Declined" };
    recommendation.status = statusByAction[action] || recommendation.status;
    recommendation.respondedAt = today();
    if (action === "plan" && recommendation.moduleId) {
      const student = getStudentRecord(recommendation.studentId);
      if (student?.id === "candidate-current") {
        updateCandidateCourseSelection(recommendation.moduleId, { status: "Planned", note: "Added from university recommendation" });
      } else if (student) {
        const selections = student.coursePlanning?.moduleSelections || [];
        const existing = selections.find((item) => item.moduleId === recommendation.moduleId);
        if (existing) existing.status = "Planned";
        else selections.push({ moduleId: recommendation.moduleId, status: "Planned", note: "Added from university recommendation" });
      }
    }
    persistGuidanceState();
    renderCandidate();
    renderUniversity();
  }

  function renderRecommendationCard(recommendation) {
    const module = recommendation.moduleId ? getModule(recommendation.moduleId) : null;
    const employer = recommendation.employerNetworkId ? getEmployer(recommendation.employerNetworkId) : null;
    const isPartnerOpp = recommendation.type === "employer" || Boolean(employer);

    let actionsMarkup = "";
    if (isPartnerOpp) {
      actionsMarkup = `
        <div class="form-actions compact-actions-row">
          ${employer?.sourceUrl ? `<a class="secondary-action" href="${safe(employer.sourceUrl)}" target="_blank" rel="noopener">View company information</a>` : ""}
          <button class="primary-action" data-contact-partner-employer="${safe(recommendation.id)}" type="button">Contact employer</button>
          <button class="secondary-action" data-ask-advisor-recommendation="${safe(recommendation.id)}" type="button">Ask advisor</button>
          <button class="text-action" data-recommendation-action="dismiss" data-recommendation-id="${safe(recommendation.id)}" type="button">Dismiss</button>
        </div>`;
    } else {
      actionsMarkup = `
        <div class="form-actions compact-actions-row">
          <button class="primary-action" data-recommendation-action="plan" data-recommendation-id="${safe(recommendation.id)}" type="button">Add to plan</button>
          <button class="secondary-action" data-ask-advisor-recommendation="${safe(recommendation.id)}" type="button">Ask advisor</button>
          <button class="text-action" data-recommendation-action="dismiss" data-recommendation-id="${safe(recommendation.id)}" type="button">Dismiss</button>
          ${module?.sourceUrl ? `<a class="text-action" href="${safe(module.sourceUrl)}" target="_blank" rel="noopener">View course details</a>` : ""}
        </div>`;
    }

    return `
      <article class="recommendation-card">
        <div class="card-head">
          <div>
            <span class="muted">Recommended by your university advisor</span>
            <h4>${safe(recommendation.title)}</h4>
          </div>
          <span class="recommendation-status">${safe(recommendation.status)}</span>
        </div>
        <p><strong>Why it may help:</strong> ${safe(recommendation.reason)}</p>
        ${module ? `<p><strong>Course:</strong> ${safe(module.code ? `${module.code} - ` : "")}${safe(module.title)}</p>` : ""}
        ${employer ? `<p><strong>Employer network:</strong> ${safe(employer.companyName)}</p>` : ""}
        ${recommendation.advisorNote ? `<p class="muted"><strong>Advisor note:</strong> ${safe(recommendation.advisorNote)}</p>` : ""}
        ${actionsMarkup}
      </article>`;
  }

  function renderCandidateInbox() {
    const inbox = document.querySelector("#candidateRecommendationInbox");
    if (!inbox) return;
    const studentId = getCandidateRecipientId();
    const recommendations = guidanceState.recommendations.filter((item) => item.studentId === studentId);
    const groups = [
      ["course", "Course recommendations"],
      ["career", "Career recommendations"],
      ["employer", "Partner opportunities"],
    ];
    inbox.innerHTML = groups.map(([type, label]) => {
      const items = recommendations.filter((item) => item.type === type);
      return `<section class="recommendation-group"><h3>${label}</h3>${items.length ? items.map(renderRecommendationCard).join("") : '<div class="empty-state">No recommendations in this group yet.</div>'}</section>`;
    }).join("");
    const notes = guidanceState.advisorNotes.filter((note) => note.studentId === studentId && note.visibility === "shared-with-student");
    const noteContainer = document.querySelector("#candidateSharedAdvisorNotes");
    if (noteContainer) noteContainer.innerHTML = notes.length ? `
      <section class="shared-advisor-notes"><h3>Advisor note</h3>${notes.map((note) => `<article><span>${safe(note.advisorName)} - ${safe(note.date)}</span><p>${safe(note.text)}</p></article>`).join("")}</section>` : "";
  }

  function renderCandidate() {
    if (!document.querySelector("#candidateCourseCareerPlanner")) return;
    hydrateCandidateFields();
    renderCandidateModules();
    renderCandidateInbox();
    window.CareerOSGuidanceExtensions?.renderCandidate?.();
  }

  function bindCandidateEvents() {
    if (candidateEventsBound) return;
    candidateEventsBound = true;
    document.querySelector("#saveCandidateGuidanceProfile")?.addEventListener("click", saveCandidateGuidanceProfile);
    document.querySelector("#loadAishaCoursePlannerDemo")?.addEventListener("click", loadAishaCoursePlannerDemo);
    document.querySelector("#candidateModuleStatusList")?.addEventListener("change", (event) => {
      const row = event.target.closest("[data-module-id]");
      if (!row) return;
      const moduleId = row.dataset.moduleId;
      updateCandidateCourseSelection(moduleId, {
        status: row.querySelector("[data-course-status]")?.value || "",
        note: row.querySelector("[data-course-note]")?.value.trim() || "",
      });
      if (event.target.matches("[data-course-status]")) renderCandidateModules();
    });
    document.querySelector("#candidateModuleStatusList")?.addEventListener("input", (event) => {
      if (!event.target.matches("[data-course-note]")) return;
      const row = event.target.closest("[data-module-id]");
      updateCandidateCourseSelection(row.dataset.moduleId, {
        status: row.querySelector("[data-course-status]")?.value || "",
        note: event.target.value.trim(),
      });
    });
    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-recommendation-action]");
      if (button) updateRecommendationStatus(button.dataset.recommendationId, button.dataset.recommendationAction);

      const askAdvisorBtn = event.target.closest("[data-ask-advisor-recommendation]");
      if (askAdvisorBtn) {
        const recId = askAdvisorBtn.dataset.askAdvisorRecommendation;
        const rec = guidanceState.recommendations.find((r) => r.id === recId);
        if (rec) {
          const typeMap = { course: "Course selection", career: "Career direction", employer: "University partner opportunities" };
          const module = rec.moduleId ? getModule(rec.moduleId) : null;
          const employer = rec.employerNetworkId ? getEmployer(rec.employerNetworkId) : null;
          const itemTitle = module?.title || employer?.companyName || rec.title;
          window.CareerOSGuidanceExtensions?.prefillConsultation?.({
            type: typeMap[rec.type] || "Course selection",
            title: `Question about the ${itemTitle} recommendation`,
            question: `I would like to ask my advisor about the recommendation for ${itemTitle}.`,
            notes: rec.reason ? `Advisor note: ${rec.reason}` : "",
            opportunityContext: {
              recommendationId: rec.id,
              courseId: rec.moduleId || "",
              courseTitle: module?.title || "",
              companyId: employer?.id || "",
              companyName: employer?.companyName || "",
              opportunityId: rec.id,
              opportunityTitle: rec.title,
              universityId: rec.universityId || ""
            }
          });
        }
        return;
      }

      const contactEmployerBtn = event.target.closest("[data-contact-partner-employer]");
      if (contactEmployerBtn) {
        const recId = contactEmployerBtn.dataset.contactPartnerEmployer;
        const rec = guidanceState.recommendations.find((r) => r.id === recId);
        const employer = rec?.employerNetworkId ? getEmployer(rec.employerNetworkId) : null;
        const companyName = employer?.companyName || rec?.title || "University Partner";
        const companyId = employer?.companyId || rec?.companyId || "partner-employer";

        if (window.CareerOSWorkflows?.contactEmployer) {
          window.CareerOSWorkflows.contactEmployer(
            { companyId, company: companyName, title: rec?.title || "University opportunity enquiry" },
            "Hello, I am interested in discussing this university partner opportunity with your team.",
            { jobId:"", opportunityId:employer?.id || recId, roleTitle:rec?.title || "University opportunity enquiry", sourceType:"university_opportunity" }
          );
        }
        return;
      }
    });
  }

  function getFilterOptions(students, getter) {
    return unique(students.flatMap((student) => {
      const value = getter(student);
      return Array.isArray(value) ? value : [value];
    })).sort((a, b) => String(a).localeCompare(String(b)));
  }

  function optionList(values, selected, placeholder) {
    return `<option value="">${safe(placeholder)}</option>${values.map((value) => `<option value="${safe(value)}"${String(value) === String(selected || "") ? " selected" : ""}>${safe(value)}</option>`).join("")}`;
  }

  function getFilteredStudents() {
    const filters = guidanceState.filters || {};
    return getConsentedStudents().filter((student) => {
      const education = getStudentEducation(student);
      const career = student.careerPreferences || {};
      const modules = getStudentCourseSelections(student).map((selection) => getModule(selection.moduleId)?.title || "");
      const skills = getStudentSkills(student);
      const searchable = [student.name, education.programme, career.careerTrackId, student.studentReflections?.interestText, ...skills, ...modules].join(" ").toLowerCase();
      return (!filters.search || searchable.includes(filters.search.toLowerCase()))
        && (!filters.universityId || education.universityId === filters.universityId)
        && (!filters.programmeId || education.programmeId === filters.programmeId)
        && (!filters.year || String(education.year) === String(filters.year))
        && (!filters.careerFieldId || career.careerFieldId === filters.careerFieldId)
        && (!filters.careerTrackId || career.careerTrackId === filters.careerTrackId)
        && (!filters.industry || (career.preferredIndustries || []).includes(filters.industry))
        && (!filters.module || modules.some((module) => module.toLowerCase().includes(filters.module.toLowerCase())))
        && (!filters.skill || skills.some((skill) => skill.toLowerCase().includes(filters.skill.toLowerCase())))
        && (!filters.recommendationStatus || getRecommendationStatus(student.id) === filters.recommendationStatus);
    });
  }

  function mostCommon(values) {
    const counts = new Map();
    values.filter(Boolean).forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "No data";
  }

  function renderUniversityStats(students) {
    const target = document.querySelector("#universityStudentOverview");
    if (!target) return;
    const programmes = new Set(students.map((student) => student.education?.programmeId).filter(Boolean)).size;
    const topFieldId = mostCommon(students.map((student) => student.careerPreferences?.careerFieldId));
    const topTrackId = mostCommon(students.map((student) => student.careerPreferences?.careerTrackId));
    const electives = students.flatMap((student) => getStudentCourseSelections(student).filter((item) => ["Interested", "Planned"].includes(item.status)).map((item) => getModule(item.moduleId)?.title));
    target.innerHTML = [
      ["Consented students", students.length],
      ["Programmes represented", programmes],
      ["Top career field", getCareerField(topFieldId)?.label || "Exploring"],
      ["Top career track", universityCareerFields.flatMap((field) => field.tracks).find((track) => track.id === topTrackId)?.label || "Exploring"],
      ["Most-selected elective", mostCommon(electives)],
      ["Seeking guidance", students.filter((student) => student.careerPreferences?.guidanceNeeds?.length).length],
      ["Open to internships", students.filter((student) => student.studentSharingPreferences?.openToInternshipRecommendations).length],
    ].map(([label, value]) => `<article><span>${safe(label)}</span><strong>${safe(value)}</strong></article>`).join("");
  }

  function renderStudentCards(students) {
    const target = document.querySelector("#universityStudentList");
    if (!target) return;
    target.innerHTML = students.length ? students.map((student) => {
      const education = getStudentEducation(student);
      const field = getCareerField(student.careerPreferences?.careerFieldId);
      const track = getCareerTrack(student.careerPreferences?.careerFieldId, student.careerPreferences?.careerTrackId);
      const selectedCourses = getStudentCourseSelections(student).filter((item) => item.status).slice(0, 3).map((item) => getModule(item.moduleId)?.title).filter(Boolean);
      return `
        <button class="university-student-card${student.id === guidanceState.selectedStudentId ? " is-selected" : ""}" data-open-guidance-student="${safe(student.id)}" type="button">
          <div class="card-head"><div><span>${safe(student.demoLabel || "Consented candidate")}</span><h3>${safe(student.name)}</h3></div><strong>${getProfileCompletion(student)}%</strong></div>
          <p>${safe(education.programme)} - Year ${safe(education.year || "-")}</p>
          <p><strong>${safe(track?.label || field?.label || "Exploring")}</strong></p>
          <div class="tag-row">${getStudentSkills(student).slice(0, 4).map((skill) => `<span class="tag">${safe(skill)}</span>`).join("")}</div>
          <p>${safe(selectedCourses.join(", ") || "No marked courses")}</p>
          <p class="muted">${safe(student.experience?.length || 0)} experience records - ${safe(getRecommendationStatus(student.id))}</p>
          <p>${safe(student.studentReflections?.interestText || "No interest summary yet.")}</p>
        </button>`;
    }).join("") : '<div class="empty-state">No consented students match these filters.</div>';
  }

  function renderModulesByStatus(student) {
    const groups = ["Completed", "Current", "Interested", "Planned", "Not interested"];
    return groups.map((status) => {
      const modules = getStudentCourseSelections(student).filter((item) => item.status === status);
      if (!modules.length) return "";
      return `<div class="student-360-group"><strong>${safe(status)}</strong>${modules.map((item) => {
        const module = getModule(item.moduleId);
        return `<p>${safe(module?.code ? `${module.code} - ` : "")}${safe(module?.title || item.moduleId)}${item.note ? ` <span class="muted">${safe(item.note)}</span>` : ""}</p>`;
      }).join("")}</div>`;
    }).join("");
  }

  function renderAdvisorNotes(studentId) {
    const notes = guidanceState.advisorNotes.filter((note) => note.studentId === studentId);
    return notes.length ? notes.map((note) => `<article class="advisor-note"><div><strong>${safe(note.advisorName)}</strong><span>${safe(note.date)} - ${safe(note.visibility === "shared-with-student" ? "Shared with student" : "Internal advisor note")}</span></div><p>${safe(note.text)}</p></article>`).join("") : '<div class="empty-state">No advisor notes yet.</div>';
  }

  function getEmployerMatches(student) {
    const education = getStudentEducation(student);
    const career = student.careerPreferences || {};
    const skills = getStudentSkills(student).map((item) => item.toLowerCase());
    const moduleTitles = getStudentCourseSelections(student).filter((item) => ["Completed", "Current"].includes(item.status)).map((item) => getModule(item.moduleId)?.title || "");
    const reflectionText = [student.studentReflections?.interestText, student.studentReflections?.personalReflection].join(" ").toLowerCase();
    return (window.CAREEROS_UNIVERSITY_EMPLOYER_NETWORK || [])
      .filter((employer) => employer.universityId === education.universityId)
      .map((employer) => {
        let score = 10;
        const reasons = [];
        if (employer.relevantCareerTracks.includes(career.careerTrackId)) { score += 30; reasons.push("career-track match"); }
        const industryMatch = employer.industries.some((industry) => (career.preferredIndustries || []).some((preferred) => preferred.toLowerCase().includes(industry.toLowerCase()) || industry.toLowerCase().includes(preferred.toLowerCase())));
        if (industryMatch) { score += 20; reasons.push("preferred-industry match"); }
        const text = `${employer.industries.join(" ")} ${employer.relevantCareerTracks.join(" ")}`.toLowerCase();
        const skillHits = skills.filter((skill) => text.includes(skill.split(" ")[0])).slice(0, 2);
        if (skillHits.length) { score += skillHits.length * 8; reasons.push(`${skillHits.join(" and ")} evidence`); }
        const moduleHits = moduleTitles.filter((title) => text.split(/\W+/).some((term) => term.length > 4 && title.toLowerCase().includes(term))).slice(0, 2);
        if (moduleHits.length) { score += 10; reasons.push("relevant completed modules"); }
        if (student.experience?.length) { score += 8; reasons.push("experience evidence"); }
        if (reflectionText && employer.relevantCareerTracks.some((track) => reflectionText.includes(track.split("-")[0]))) { score += 5; reasons.push("student interest text"); }
        return { employer, score: Math.min(100, score), reasons: reasons.length ? reasons : ["official university-network evidence"] };
      })
      .sort((a, b) => b.score - a.score);
  }

  function renderStudent360(student) {
    const target = document.querySelector("#universityStudent360");
    if (!target) return;
    if (!student) {
      target.innerHTML = '<div class="empty-state">Select a consented student to open Student 360.</div>';
      return;
    }
    if (!student.studentSharingPreferences?.shareWithUniversity) {
      target.innerHTML = '<div class="empty-state">This student has not enabled university advisor sharing.</div>';
      return;
    }
    const education = getStudentEducation(student);
    const recommendations = guidanceState.recommendations.filter((item) => item.studentId === student.id);
    const analysis = guidanceState.aiAnalysisState?.[student.id];
    const analysisRun = aiAnalysisRunState[student.id] || { phase: "idle" };
    const providerConfigured = aiProviderState.connected;
    const analysisStatus = getAnalysisStatusText(analysisRun);
    const providerDetail = providerConfigured
      ? `AI provider: ${safe(aiProviderState.provider)}<br>Model: ${safe(aiProviderState.model)}`
      : "AI provider unavailable \u2014 demo fallback remains available.";
    const employerMatches = getEmployerMatches(student).slice(0, 4);
    const programme = getProgramme(education.universityId, education.programmeId);
    const moduleOptions = (programme?.years || []).flatMap((year) => year.modules || []).map((module) => `<option value="${safe(module.moduleId)}">${safe(module.code ? `${module.code} - ` : "")}${safe(module.title)}</option>`).join("");
    const recordTab = guidanceState.selectedStudentRecordTab || "profile";
    const tabs = [["profile", "Profile & CV"], ["academic", "Academic & Career"], ["guidance", "Guidance & Contact"], ["timeline", "Development Timeline"], ["ai", "AI & Recommendations"]];
    target.innerHTML = `
      <div class="compact-actions-row student-record-tabs">${tabs.map(([id, label]) => `<button class="${recordTab === id ? "primary-action" : "secondary-action"}" data-student-record-tab="${id}" type="button">${label}</button>`).join("")}</div>
      <section class="panel student-360-panel" data-student-record-section="profile">
        <div class="section-title"><div><p class="eyebrow">Student 360 Profile</p><h2>${safe(student.name)}</h2><p class="panel-note">${safe(student.demoLabel || "Consented profile")} - private contact information is not shown.</p></div><span class="score-pill">${getProfileCompletion(student)}% complete</span></div>
        <div class="student-360-grid">
          <article><h3>Education and direction</h3><p>${safe(education.university)}</p><p>${safe(education.programme)} - Year ${safe(education.year)}</p><p>${safe(getCareerField(student.careerPreferences?.careerFieldId)?.label || "Exploring")} / ${safe(getCareerTrack(student.careerPreferences?.careerFieldId, student.careerPreferences?.careerTrackId)?.label || "No track selected")}</p></article>
          <article><h3>Skills, tools, credentials</h3><div class="tag-row">${getStudentSkills(student).map((skill) => `<span class="tag">${safe(skill)}</span>`).join("")}</div><p>${safe((student.credentials || []).map((item) => item.label).join(", ") || "No credentials recorded")}</p></article>
          <article class="wide"><h3>Course selections</h3>${renderModulesByStatus(student) || '<div class="empty-state">No module statuses recorded.</div>'}</article>
          <article><h3>Experience and CV summary</h3><p>${safe(student.experience?.length || 0)} experience records</p><p>${safe(student.portfolioEvidence?.length || 0)} portfolio evidence items</p><p>CV preview: ${safe(student.name)}, ${safe(education.programme)}, ${getStudentSkills(student).length} skills, ${safe(student.experience?.length || 0)} evidence records.</p></article>
          <article><h3>Student reflection</h3><p>${safe(student.studentReflections?.interestText || "No interest summary")}</p><p>${safe(student.studentReflections?.personalReflection || "No optional reflection")}</p><p class="muted">${safe(student.studentReflections?.careerUncertainty || "Uncertainty not recorded")}</p></article>
          <article class="wide"><h3>Portfolio and experience evidence</h3>${(student.experience || []).map((item) => `<p><strong>${safe(item.title)}</strong> - ${safe(item.description || item.outcome || "")}</p>`).join("") || '<p>No shared evidence.</p>'}</article>
          <article class="wide"><h3>Advisor notes</h3><div id="studentAdvisorNotes">${renderAdvisorNotes(student.id)}</div></article>
          <article class="wide"><h3>Previous recommendations</h3>${recommendations.length ? recommendations.map((item) => `<p><strong>${safe(item.title)}</strong> - ${safe(item.status)} - ${safe(item.reason)}</p>`).join("") : '<p>No recommendations sent.</p>'}</article>
        </div>
      </section>

      <section class="panel university-analysis-panel" data-student-record-section="ai">
        <div class="panel-heading split"><div><p class="eyebrow">Interest analysis</p><h2>Direction and evidence themes</h2></div><span class="analysis-status" data-analysis-status>${safe(analysisStatus)}</span></div>
        <div class="analysis-provider-summary"><strong>${safe(aiProviderState.connected ? "Configured" : aiProviderState.status)}</strong><span>${providerDetail}</span></div>
        <div class="form-actions analysis-actions">
          <button class="primary-action" data-run-ai-analysis="${safe(student.id)}" type="button"${providerConfigured && analysisRun.phase !== "analysing" ? "" : " disabled"}>Run AI analysis</button>
          <button class="secondary-action" data-use-demo-fallback="${safe(student.id)}" type="button"${analysisRun.phase === "analysing" ? " disabled" : ""}>Use demo fallback</button>
        </div>
        <div id="studentAnalysisResult">${analysisRun.phase === "analysing"
          ? '<div class="analysis-loading" role="status">Analysing student profile with SiliconFlow...</div>'
          : analysisRun.phase === "error"
            ? `<div class="analysis-error" role="status">${safe(analysisRun.message || "AI analysis could not be completed. Retry or use the demo fallback.")}</div>`
            : analysis
              ? renderAnalysis(analysis)
              : '<div class="empty-state">Run AI analysis when configured, or use the independent demo fallback. Only consented profile fields and permitted advisor notes are sent.</div>'}</div>
      </section>

      <section class="panel university-recommendation-tools" data-student-record-section="ai">
        <div class="panel-heading"><p class="eyebrow">Course Recommendations</p><h2>Recommend a verified module</h2></div>
        <div class="form-grid">
          <label class="wide-field">Verified module<select id="universityCourseRecommendationModule"><option value="">Select a module</option>${moduleOptions}</select></label>
          <label class="wide-field">Reason<textarea id="universityCourseRecommendationReason" placeholder="Connect the module to the student's evidence and direction."></textarea></label>
          <label>Related career track<input id="universityCourseRecommendationTrack" value="${safe(getCareerTrack(student.careerPreferences?.careerFieldId, student.careerPreferences?.careerTrackId)?.label || "")}"></label>
          <label>Priority<select id="universityCourseRecommendationPriority"><option>High</option><option selected>Medium</option><option>Low</option></select></label>
          <label class="wide-field">Advisor note<textarea id="universityCourseRecommendationNote" placeholder="Optional sequencing or discussion note"></textarea></label>
        </div>
        <button class="primary-action" data-send-course-recommendation="${safe(student.id)}" type="button">Send course recommendation</button>
      </section>

      <section class="panel university-recommendation-tools" data-student-record-section="ai">
        <div class="panel-heading"><p class="eyebrow">Career Direction Recommendations</p><h2>Recommend a direction to explore</h2></div>
        <div class="form-grid">
          <label>Broad career field<select id="universityCareerRecommendationField">${universityCareerFields.map((field) => `<option value="${safe(field.id)}"${field.id === student.careerPreferences?.careerFieldId ? " selected" : ""}>${safe(field.label)}</option>`).join("")}</select></label>
          <label>Career track<select id="universityCareerRecommendationTrack">${universityCareerFields.flatMap((field) => field.tracks.map((track) => `<option value="${safe(field.id)}::${safe(track.id)}"${track.id === student.careerPreferences?.careerTrackId ? " selected" : ""}>${safe(field.label)} - ${safe(track.label)}</option>`)).join("")}</select></label>
          <label class="wide-field">Explanation<textarea id="universityCareerRecommendationExplanation" placeholder="Explain why this direction is worth exploring, without treating it as a final determination."></textarea></label>
          <label>Capabilities to develop<input id="universityCareerRecommendationCapabilities" placeholder="SQL, systems thinking"></label>
          <label>Relevant course areas<input id="universityCareerRecommendationAreas" placeholder="Databases, cloud systems"></label>
          <label class="wide-field">Supporting profile evidence<input id="universityCareerRecommendationEvidence" placeholder="Completed modules, skills, project evidence"></label>
        </div>
        <button class="primary-action" data-send-career-recommendation="${safe(student.id)}" type="button">Send career recommendation</button>
      </section>

      <section class="panel university-employer-matches" data-student-record-section="academic">
        <div class="panel-heading"><p class="eyebrow">Employer Opportunity Recommendations</p><h2>${safe(education.university)} partner network</h2><p class="panel-note">Recommended based on student profile and career interests.</p></div>
        <div class="employer-match-list">${employerMatches.map(({ employer, score, reasons }) => `
          <article><div class="card-head"><div><span>${safe(relationshipLabels[employer.relationshipType])}</span><h3>${safe(employer.companyName)}</h3></div><strong>${score}/100 guidance relevance</strong></div><p>Recommended because of ${safe(reasons.join(", "))}.</p><p>${safe(employer.evidenceSummary)}</p><a href="${safe(employer.sourceUrl)}" target="_blank" rel="noopener">View information source</a><button class="secondary-action" data-send-employer-recommendation="${safe(student.id)}" data-employer-id="${safe(employer.id)}" type="button">Recommend employer</button></article>`).join("")}</div>
      </section>

      <section class="panel university-advisor-note-form" data-student-record-section="guidance">
        <div class="panel-heading"><p class="eyebrow">Advisor and student notes</p><h2>Add advisor note</h2></div>
        <div class="form-grid">
          <label>Advisor name or demo role<input id="advisorNoteName" value="Demo career advisor"></label>
          <label>Date<input id="advisorNoteDate" type="date" value="${today()}"></label>
          <label>Visibility<select id="advisorNoteVisibility"><option value="shared-with-student">Shared with student</option><option value="internal-advisor-note">Internal advisor note</option></select></label>
          <label class="toggle-label">AI-analysis consent/status<input id="advisorNoteAiConsent" type="checkbox" checked> Include only when student consent permits</label>
          <label class="wide-field">Advisor note<textarea id="advisorNoteText" placeholder="Record guidance from a tutor or career discussion."></textarea></label>
        </div>
        <button class="primary-action" data-save-advisor-note="${safe(student.id)}" type="button">Save advisor note</button>
        <p class="panel-note">Internal notes stay in University OS; shared notes appear in Candidate OS.</p>
      </section>

      <section class="panel" data-student-record-section="timeline"><div class="panel-heading"><p class="eyebrow">Development Timeline</p><h2>Guidance and development activity</h2></div><p>${safe((student.experience || []).length)} experience records, ${safe(recommendations.length)} guidance recommendation(s), and advisor notes are retained in this selected student record.</p><p class="panel-note">Pathway exploration notes.</p></section><div class="form-actions"><button class="primary-action" data-open-candidate-response="${safe(student.id)}" type="button">Open Candidate response view</button></div>`;
    target.querySelectorAll("[data-student-record-section]").forEach((section) => section.classList.toggle("module-hidden", section.dataset.studentRecordSection !== recordTab));
  }

  function getAnalysisStatusText(run) {
    if (run.phase === "analysing") return "Analysing";
    if (run.phase === "success") return "Last analysis succeeded";
    if (run.phase === "fallback") return "Last analysis used fallback";
    if (run.phase === "error") return "Error";
    return aiProviderState.connected ? "Configured" : "Unavailable";
  }

  function renderVerifiedCourseSuggestions(ids) {
    const courses = (ids || []).map((id) => getModule(id)).filter(Boolean);
    return courses.length
      ? `<ul>${courses.map((course) => `<li>${safe(course.code ? `${course.code} - ` : "")}${safe(course.title)}</li>`).join("")}</ul>`
      : "<p>No verified course suggestions.</p>";
  }

  function renderVerifiedEmployerSuggestions(ids) {
    const employers = (ids || []).map((id) => getEmployer(id)).filter(Boolean);
    return employers.length
      ? `<ul>${employers.map((employer) => `<li>${safe(employer.companyName)} - ${safe(relationshipLabels[employer.relationshipType] || employer.relationshipType)}</li>`).join("")}</ul>`
      : "<p>No employer suggestions.</p>";
  }

  function renderAnalysis(analysis) {
    const fallback = analysis.provider === "rule-based-fallback";
    const provider = fallback ? "Demo fallback analysis" : "AI analysis completed";
    const model = !fallback && analysis.model ? `<p><strong>Model:</strong> ${safe(analysis.model)}</p>` : "";
    return `<article class="analysis-result${fallback ? " is-fallback" : ""}"><div class="card-head"><div><span>${safe(provider)}</span><h3>${safe((analysis.interestThemes || []).join(" / ") || "Exploration themes")}</h3></div><strong>${Math.round(Number(analysis.confidence || 0) * 100)}% confidence</strong></div><p><strong>Provider:</strong> ${safe(fallback ? "Rule-based demo fallback" : "SiliconFlow")}</p>${model}<p><strong>Suggested tracks:</strong> ${safe((analysis.suggestedCareerTracks || []).join(", ") || "No strong track signal")}</p><div><strong>Suggested verified courses:</strong>${renderVerifiedCourseSuggestions(analysis.suggestedCourseIds)}</div><div><strong>Suggested official employer-network organisations:</strong>${renderVerifiedEmployerSuggestions(analysis.suggestedEmployerNetworkIds)}</div><p><strong>Evidence used:</strong> ${safe((analysis.evidence || []).join("; ") || "Limited evidence")}</p><p class="muted"><strong>Limitations:</strong> ${safe((analysis.limitations || []).join("; ") || "Guidance only")}</p>${fallback ? '<p class="muted">SiliconFlow was unavailable, so the local rule-based analysis was used.</p>' : ""}</article>`;
  }

  function renderInternshipOpportunities() {
    const root = document.querySelector("#universityGuidanceApp");
    if (!root) return;
    window.CareerOSPartnerOpportunities?.renderUniversity?.(root);
  }

  function renderPathwayInsights() {
    const root = document.querySelector("#universityGuidanceApp");
    if (!root) return;
    window.CareerOSPathwayInsights?.renderUniversity?.(root);
  }

  function renderCustomFilterSelect(labelText, filterKey, items, selectedValue, defaultLabel) {
    const normalized = items.map((item) => {
      if (typeof item === "object" && item !== null) {
        return { value: String(item.value ?? item.id ?? ""), label: String(item.label ?? item.name ?? item.value) };
      }
      return { value: String(item), label: String(item) };
    });
    if (defaultLabel) {
      normalized.unshift({ value: "", label: defaultLabel });
    }
    const selVal = String(selectedValue ?? "");
    const currentItem = normalized.find((item) => item.value === selVal) || normalized[0] || { value: "", label: defaultLabel || "" };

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
        <select data-guidance-filter="${safe(filterKey)}" style="display:none;">
          ${nativeOptions}
        </select>
      </div>
    </div>`;
  }

  function renderUniversity() {
    const root = document.querySelector("#universityGuidanceApp");
    if (!root) return;
    const students = getConsentedStudents();
    const selected = getStudentRecord(guidanceState.selectedStudentId) || students[0] || null;
    if (selected) guidanceState.selectedStudentId = selected.id;
    const activeModule = window.CareerOSModuleNavigation?.active?.("university") || "guidance-inbox";
    if (activeModule === "guidance-inbox") {
      root.innerHTML = "";
      bindUniversityEvents();
      window.CareerOSGuidanceExtensions?.renderUniversity?.();
      return;
    }
    if (activeModule === "internship-opportunities") {
      renderInternshipOpportunities();
      bindUniversityEvents();
      return;
    }
    if (activeModule === "pathway-insights") {
      renderPathwayInsights();
      bindUniversityEvents();
      return;
    }
    const filters = guidanceState.filters || {};
    const universities = getFilterOptions(students, (student) => student.education?.universityId);
    const programmes = getFilterOptions(students, (student) => student.education?.programmeId);
    const industries = getFilterOptions(students, (student) => student.careerPreferences?.preferredIndustries || []);
    root.innerHTML = `
      <section class="panel university-overview-panel"><div class="panel-heading"><p class="eyebrow">Student Overview</p><h2>Consented cohort signals</h2></div><div class="university-guidance-stats" id="universityStudentOverview"></div></section>
      <section class="university-student-browser">
        <div class="panel-heading"><p class="eyebrow">Student Records</p><h2>Review student progress, experience, skills, and career plans</h2></div>
        <div class="university-filter-grid">
          <label>Search<input data-guidance-filter="search" type="search" value="${safe(filters.search || "")}" placeholder="Name, programme, skill, module"></label>
          ${renderCustomFilterSelect("University", "universityId", universities, filters.universityId, "All universities")}
          ${renderCustomFilterSelect("Programme", "programmeId", programmes, filters.programmeId, "All programmes")}
          ${renderCustomFilterSelect("Year", "year", [1, 2, 3, 4], filters.year, "All years")}
          ${renderCustomFilterSelect("Career field", "careerFieldId", universityCareerFields.map((field) => ({ value: field.id, label: field.label })), filters.careerFieldId, "All fields")}
          ${renderCustomFilterSelect("Career track", "careerTrackId", universityCareerFields.flatMap((field) => field.tracks).map((track) => ({ value: track.id, label: track.label })), filters.careerTrackId, "All tracks")}
          ${renderCustomFilterSelect("Preferred industry", "industry", industries, filters.industry, "All industries")}
          <label>Selected module<input data-guidance-filter="module" value="${safe(filters.module || "")}" placeholder="Database Systems"></label>
          <label>Skill<input data-guidance-filter="skill" value="${safe(filters.skill || "")}" placeholder="Python"></label>
          ${renderCustomFilterSelect("Recommendation status", "recommendationStatus", ["Not started", ...allowedRecommendationStatuses], filters.recommendationStatus, "All statuses")}
        </div>
        <div class="university-student-layout"><div class="university-student-list" id="universityStudentList"></div><div class="university-student-detail" id="universityStudent360"></div></div>
      </section>`;
    renderUniversityStats(students);
    renderStudentCards(getFilteredStudents());
    renderStudent360(selected);
    bindUniversityEvents();
    refreshAiStatus();
    window.CareerOSGuidanceExtensions?.renderUniversity?.();
  }

  function setUniversityMessage(message) {
    const root = document.querySelector("#universityGuidanceApp");
    if (!root) return;
    let status = root.querySelector("#universityGuidanceStatus");
    if (!status) {
      status = document.createElement("p");
      status.id = "universityGuidanceStatus";
      status.className = "save-message";
      root.prepend(status);
    }
    status.textContent = message;
  }

  function createRecommendationId(type, studentId) {
    return `rec-${type}-${studentId}-${Date.now()}`;
  }

  function addRecommendation(recommendation) {
    guidanceState.recommendations.push({
      status: "Recommended",
      date: today(),
      ...recommendation,
    });
    persistGuidanceState();
    window.CareerOSSupportTickets?.createUniversityMessage?.(recommendation).catch(() => {
      setUniversityMessage("The recommendation was saved locally, but the Candidate message could not be sent.");
    });
  }

  function sendCourseRecommendation(studentId) {
    const student = getStudentRecord(studentId);
    const moduleId = document.querySelector("#universityCourseRecommendationModule")?.value || "";
    const module = getModule(moduleId);
    if (!student || !module || module.programmeId !== student.education?.programmeId) {
      setUniversityMessage("Choose a verified module from this student's programme.");
      return;
    }
    const reason = document.querySelector("#universityCourseRecommendationReason")?.value.trim() || "Verified module aligned with the student's stated direction and evidence.";
    addRecommendation({
      id: createRecommendationId("course", studentId), studentId, type: "course", moduleId,
      title: `Consider ${module.title}`, reason,
      priority: document.querySelector("#universityCourseRecommendationPriority")?.value || "Medium",
      advisorNote: document.querySelector("#universityCourseRecommendationNote")?.value.trim() || "",
      relatedCareerTrack: document.querySelector("#universityCourseRecommendationTrack")?.value.trim() || "",
      universityId: student.education.universityId, sender: `${student.education.university} demo advisor`,
    });
    setUniversityMessage("Verified course recommendation sent to Candidate OS.");
    renderUniversity();
  }

  function sendCareerRecommendation(studentId) {
    const student = getStudentRecord(studentId);
    const [fieldId, trackId] = (document.querySelector("#universityCareerRecommendationTrack")?.value || "::").split("::");
    const field = getCareerField(fieldId);
    const track = getCareerTrack(fieldId, trackId);
    if (!student || !field || !track) return;
    const reason = document.querySelector("#universityCareerRecommendationExplanation")?.value.trim()
      || `Explore ${track.label} because the student's shared modules, skills, and reflection show relevant evidence.`;
    addRecommendation({
      id: createRecommendationId("career", studentId), studentId, type: "career",
      careerFieldId: field.id, careerTrackId: track.id, title: `Explore ${track.label}`, reason,
      capabilities: splitList(document.querySelector("#universityCareerRecommendationCapabilities")?.value),
      courseAreas: splitList(document.querySelector("#universityCareerRecommendationAreas")?.value),
      evidence: splitList(document.querySelector("#universityCareerRecommendationEvidence")?.value),
      advisorNote: "Guidance only; this is not a final career or hiring determination.", priority: "Medium",
      universityId: student.education.universityId, sender: `${student.education.university} demo advisor`,
    });
    setUniversityMessage("Career-direction recommendation sent to Candidate OS.");
    renderUniversity();
  }

  function sendEmployerRecommendation(studentId, employerId) {
    const student = getStudentRecord(studentId);
    const employer = getEmployer(employerId);
    if (!student || !employer || employer.universityId !== student.education?.universityId) {
      setUniversityMessage("Employer evidence must belong to this student's university network.");
      return;
    }
    const match = getEmployerMatches(student).find((item) => item.employer.id === employerId);
    addRecommendation({
      id: createRecommendationId("employer", studentId), studentId, type: "employer", employerNetworkId: employer.id,
      companyId: employer.companyId || employer.id, companyName: employer.companyName, sourceUrl: employer.sourceUrl,
      title: `Explore ${employer.companyName} through university career channels`,
      reason: `Recommended because of ${match?.reasons.join(", ") || "official university-network evidence"}.`,
      priority: "Medium", advisorNote: `${relationshipLabels[employer.relationshipType]}; no current vacancy or guaranteed placement is claimed.`,
      universityId: student.education.universityId, sender: `${student.education.university} demo advisor`,
    });
    setUniversityMessage("Official employer-network recommendation sent to Candidate OS.");
    renderUniversity();
  }

  function saveAdvisorNote(studentId) {
    const text = document.querySelector("#advisorNoteText")?.value.trim() || "";
    if (!text) { setUniversityMessage("Enter an advisor note before saving."); return; }
    guidanceState.advisorNotes.push({
      id: `note-${studentId}-${Date.now()}`, studentId,
      date: document.querySelector("#advisorNoteDate")?.value || today(),
      advisorName: document.querySelector("#advisorNoteName")?.value.trim() || "Demo advisor",
      text, visibility: document.querySelector("#advisorNoteVisibility")?.value || "internal-advisor-note",
      aiAnalysisConsent: Boolean(document.querySelector("#advisorNoteAiConsent")?.checked),
    });
    persistGuidanceState();
    setUniversityMessage("Advisor note saved with the selected visibility.");
    renderUniversity();
  }

  function buildAnalysisInput(student) {
    const preferences = student.studentSharingPreferences || {};
    if (!preferences.shareWithUniversity) return null;
    const permittedInternalNotes = preferences.aiAnalysisConsent
      ? guidanceState.advisorNotes.filter((note) => note.studentId === student.id && note.aiAnalysisConsent)
      : guidanceState.advisorNotes.filter((note) => note.studentId === student.id && note.visibility === "shared-with-student" && note.aiAnalysisConsent);
    return {
      consent: {
        shareWithUniversity: true,
        aiAnalysisConsent: Boolean(preferences.aiAnalysisConsent),
      },
      studentId: student.id,
      universityId: student.education?.universityId || "",
      university: student.education?.university || "",
      programmeId: student.education?.programmeId || "",
      programme: student.education?.programme,
      year: student.education?.year,
      courseSelections: getStudentCourseSelections(student).map((selection) => ({ moduleId: selection.moduleId, status: selection.status })),
      skills: getStudentSkills(student),
      experience: (student.experience || []).map((item) => ({ title: item.title, description: item.description, skills: item.skills })),
      studentReflection: student.studentReflections,
      advisorNotes: permittedInternalNotes.map((note) => note.text),
      careerPreferences: student.careerPreferences,
    };
  }

  function createDemoFallbackAnalysis(student) {
    return {
      label: "Demo analysis \u2014 AI provider unavailable",
      interestThemes: unique([getCareerField(student.careerPreferences?.careerFieldId)?.label, ...(student.studentReflections?.topicsToLearn || [])]).slice(0, 3),
      suggestedCareerTracks: [getCareerTrack(student.careerPreferences?.careerFieldId, student.careerPreferences?.careerTrackId)?.label].filter(Boolean),
      suggestedCourseIds: getStudentCourseSelections(student).filter((item) => ["Interested", "Planned"].includes(item.status)).map((item) => item.moduleId),
      suggestedEmployerNetworkIds: [],
      evidence: [student.studentReflections?.interestText, `${getStudentSkills(student).length} shared skills`].filter(Boolean),
      confidence: 0.62,
      provider: "rule-based-fallback",
      model: "",
      limitations: ["SiliconFlow was unavailable, so CareerOS used the local rule-based fallback.", "Guidance is exploratory and is not a hiring or eligibility decision."],
    };
  }

  function renderSelectedStudentAnalysis(studentId) {
    const student = getStudentRecord(studentId);
    if (student) renderStudent360(student);
  }

  async function runAiAnalysis(studentId) {
    if (!aiProviderState.connected || aiAnalysisRunState[studentId]?.phase === "analysing") return;
    const student = getStudentRecord(studentId);
    const input = student && buildAnalysisInput(student);
    if (!input) { setUniversityMessage("Student sharing consent is required before analysis."); return; }
    aiAnalysisRunState[studentId] = { phase: "analysing" };
    renderSelectedStudentAnalysis(studentId);
    try {
      const response = await fetch("/api/university/analyze-student", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
      });
      if (!response.ok) throw new Error("Analysis endpoint unavailable");
      const result = await response.json();
      if (!result?.analysis) throw new Error("Analysis response was unavailable");
      guidanceState.aiAnalysisState[studentId] = result.analysis;
      const usedFallback = result.mode === "demo-fallback" || result.analysis.provider === "rule-based-fallback";
      aiAnalysisRunState[studentId] = { phase: usedFallback ? "fallback" : "success" };
      persistGuidanceState();
      renderSelectedStudentAnalysis(studentId);
      setUniversityMessage(usedFallback
        ? "Demo fallback analysis completed. SiliconFlow was unavailable, so the local rule-based analysis was used."
        : `AI analysis completed. Provider: ${result.analysis.provider === "siliconflow" ? "SiliconFlow" : "SiliconFlow"}. Model: ${result.analysis.model || "Qwen/Qwen3-8B"}.`);
    } catch {
      aiAnalysisRunState[studentId] = { phase: "error", message: "AI analysis could not be completed. Retry or use the demo fallback." };
      renderSelectedStudentAnalysis(studentId);
      setUniversityMessage("AI analysis could not be completed. Retry or use the demo fallback.");
    }
  }

  function useDemoFallback(studentId) {
    if (aiAnalysisRunState[studentId]?.phase === "analysing") return;
    const student = getStudentRecord(studentId);
    const input = student && buildAnalysisInput(student);
    if (!input) { setUniversityMessage("Student sharing consent is required before analysis."); return; }
    guidanceState.aiAnalysisState[studentId] = createDemoFallbackAnalysis(student);
    aiAnalysisRunState[studentId] = { phase: "fallback" };
    persistGuidanceState();
    renderSelectedStudentAnalysis(studentId);
    setUniversityMessage("Demo fallback analysis completed. SiliconFlow was unavailable, so the local rule-based analysis was used.");
  }

  async function refreshAiStatus() {
    if (aiStatusRequest) return aiStatusRequest;
    aiStatusRequest = (async () => {
      try {
        const response = await fetch("/api/university/ai-status", { cache: "no-store" });
        const result = response.ok ? await response.json() : null;
        const connected = Boolean(result?.connected || result?.status === "Connected");
        aiProviderState = connected
          ? { status: "Configured", connected: true, provider: result?.provider || "SiliconFlow", model: result?.model || "Qwen/Qwen3-8B" }
          : { status: "Unavailable", connected: false, provider: "", model: "" };
      } catch {
        aiProviderState = { status: "Unavailable", connected: false, provider: "", model: "" };
      }
      const status = document.querySelector("#universityAiStatus");
      const detail = document.querySelector("#universityAiProviderDetail");
      if (status) status.textContent = aiProviderState.connected ? "Configured" : aiProviderState.status;
      if (detail) detail.textContent = aiProviderState.connected
        ? `${aiProviderState.provider} - ${aiProviderState.model}`
        : "AI provider unavailable - demo fallback remains available.";
      renderSelectedStudentAnalysis(guidanceState.selectedStudentId);
    })().finally(() => { aiStatusRequest = null; });
    return aiStatusRequest;
  }

  async function showEndToEndExample() {
    const student = guidanceState.demoStudents.find((item) => item.id === "demo-ucsi-aisha-rahman") || guidanceState.demoStudents[0];
    if (!student) return;
    guidanceState.selectedStudentId = student.id;
    guidanceState.candidatePreviewStudentId = student.id;
    const courseId = "ucsi-kuala-lumpur-bachelor-of-computer-science-honours-y2-cloud-computing-11";
    if (!guidanceState.recommendations.some((item) => item.studentId === student.id && item.moduleId === courseId)) {
      addRecommendation({ id: createRecommendationId("course", student.id), studentId: student.id, type: "course", moduleId: courseId, title: "Consider Cloud Computing", reason: "Supports data-platform and backend infrastructure interests using a verified UCSI module.", priority: "High", advisorNote: "Discuss programme sequencing before adding it to the plan.", universityId: "ucsi", sender: "UCSI demo advisor" });
    }
    if (!guidanceState.recommendations.some((item) => item.studentId === student.id && item.employerNetworkId === "ucsi-accenture")) {
      addRecommendation({ id: createRecommendationId("employer", student.id), studentId: student.id, type: "employer", employerNetworkId: "ucsi-accenture", title: "Explore Accenture through UCSI Co-Op channels", reason: "Data-engineering direction, database modules, and Python/SQL project evidence align with an organisation documented in UCSI's employer network.", priority: "Medium", advisorNote: "University-introduced company; no current vacancy is claimed.", universityId: "ucsi", sender: "UCSI demo advisor" });
    }
    guidanceState.demoScenarioActive = true;
    persistGuidanceState();
    if (aiProviderState.connected) await runAiAnalysis(student.id);
    else useDemoFallback(student.id);
  }

  function openCandidateResponse(studentId) {
    guidanceState.candidatePreviewStudentId = studentId;
    persistGuidanceState();
    selectPortal("candidate");
    state.activeNavTarget = "candidateUniversityRecommendations";
    window.setTimeout(() => scrollToTarget("candidateUniversityRecommendations"), 0);
  }

  function bindUniversityEvents() {
    const root = document.querySelector("#universityGuidanceApp");
    if (!root || universityEventsBound) return;
    universityEventsBound = true;
    root.addEventListener("click", (event) => {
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

      const studentButton = event.target.closest("[data-open-guidance-student]");
      if (studentButton) { guidanceState.selectedStudentId = studentButton.dataset.openGuidanceStudent; persistGuidanceState(); renderUniversity(); return; }
      const employerButton = event.target.closest("[data-open-network-employer]");
      if (employerButton) { guidanceState.selectedInternshipEmployerId = employerButton.dataset.openNetworkEmployer; persistGuidanceState(); renderUniversity(); return; }
      const recordTab = event.target.closest("[data-student-record-tab]");
      if (recordTab) { guidanceState.selectedStudentRecordTab = recordTab.dataset.studentRecordTab; persistGuidanceState(); renderUniversity(); return; }
      if (event.target.closest("#showGuidanceExample")) { showEndToEndExample(); return; }
      const runAi = event.target.closest("[data-run-ai-analysis]");
      if (runAi) { runAiAnalysis(runAi.dataset.runAiAnalysis); return; }
      const fallback = event.target.closest("[data-use-demo-fallback]");
      if (fallback) { useDemoFallback(fallback.dataset.useDemoFallback); return; }
      const course = event.target.closest("[data-send-course-recommendation]");
      if (course) { sendCourseRecommendation(course.dataset.sendCourseRecommendation); return; }
      const career = event.target.closest("[data-send-career-recommendation]");
      if (career) { sendCareerRecommendation(career.dataset.sendCareerRecommendation); return; }
      const employer = event.target.closest("[data-send-employer-recommendation]");
      if (employer) { sendEmployerRecommendation(employer.dataset.sendEmployerRecommendation, employer.dataset.employerId); return; }
      const note = event.target.closest("[data-save-advisor-note]");
      if (note) { saveAdvisorNote(note.dataset.saveAdvisorNote); return; }
      const candidate = event.target.closest("[data-open-candidate-response]");
      if (candidate) openCandidateResponse(candidate.dataset.openCandidateResponse);
    });
    root.addEventListener("change", (event) => {
      const filter = event.target.closest("[data-guidance-filter]");
      if (!filter) return;
      guidanceState.filters[filter.dataset.guidanceFilter] = filter.value;
      persistGuidanceState();
      renderStudentCards(getFilteredStudents());
    });
    root.addEventListener("input", (event) => {
      const filter = event.target.closest('[data-guidance-filter="search"], [data-guidance-filter="module"], [data-guidance-filter="skill"]');
      if (!filter) return;
      guidanceState.filters[filter.dataset.guidanceFilter] = filter.value;
      persistGuidanceState();
      renderStudentCards(getFilteredStudents());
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
  }

  function initGuidance() {
    bindCandidateEvents();
    renderCandidate();
    renderUniversity();
  }

  window.CareerOSGuidance = {
    addCourseToPlan,
    hydrateFromCandidateProfile,
    loadAishaCoursePlannerDemo,
    renderCandidate,
    renderCandidateModules,
    renderUniversity,
    getState: () => guidanceState,
    getStudents: () => getConsentedStudents(),
  };

  document.addEventListener("DOMContentLoaded", initGuidance);
}());
