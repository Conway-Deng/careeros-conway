(() => {
  "use strict";
  const candidateHeaders = { "x-careeros-demo-role":"candidate", "x-careeros-demo-id":"demo-ucsi-aisha-rahman" };
  const employerHeaders = { "x-careeros-demo-role":"employer", "x-careeros-demo-id":"demo-employer-operations" };
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[char]));
  const workflowRegistry = window.CareerOSWorkflows || (window.CareerOSWorkflows = {});
  const base = { ...workflowRegistry };
  let candidateController = null;
  let coachRouteActive = false;
  let coachRenderGeneration = 0;
  let savedPlanLoadVersion = 0;
  const employerControllers = new Map();
  const busyEmployers = new Set();
  const COURSE_ANALYSIS_STORAGE_KEY = "careeros.candidate.courseAnalysis.v1";
  const COURSE_ANALYSIS_VERSION = 2;
  function courseContextFingerprint(input) {
    return JSON.stringify({
      universityId: input.universityId || "",
      programmeId: input.programmeId || "",
      year: String(input.year || ""),
      allowedModuleIds: [...(input.allowedModuleIds || [])].sort(),
    });
  }
  function loadStoredCourseAnalysis() {
    try {
      const saved = JSON.parse(localStorage.getItem(COURSE_ANALYSIS_STORAGE_KEY) || "null");
      return saved?.resultType === "provider_success"
        && saved.fallbackUsed === false
        && saved.analysis?.recommendedCourses
        ? saved
        : null;
    } catch {
      return null;
    }
  }
  const storedCourseAnalysis = loadStoredCourseAnalysis();
  const courseState = {
    savedAnalysis: storedCourseAnalysis,
    displayedAnalysis: storedCourseAnalysis,
    status: "idle",
    error: "",
    requestId: 0,
  };
  let selectedCareerPath = 0;
  const growthState = {
    savedReport:null,
    displayedReport:null,
    refreshStatus:"idle",
    refreshError:"",
    activeRequestId:0,
    loaded:false,
    loadPromise:null
  };

  async function post(path, body, headers, signal) {
    const response = await fetch(path, { method:"POST", headers:{"Content-Type":"application/json",...headers}, body:JSON.stringify(body), signal });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw Error(payload.message || "Analysis is unavailable.");
    return payload;
  }

  async function get(path, headers, signal) {
    const response = await fetch(path, {headers,signal});
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw Error(payload.message || "Saved career plan is unavailable.");
    return payload;
  }

  function listHtml(items) {
    return `<ul>${(items || []).map((item) => `<li>${safe(item)}</li>`).join("") || "<li>Insufficient evidence shared.</li>"}</ul>`;
  }

  function coachRoot() {
    const view = document.querySelector("#view-student");
    if (!view) return null;
    let root = view.querySelector("#careerTrajectoryCoach");
    if (!root) {
      root = document.createElement("section");
      root.id = "careerTrajectoryCoach";
      root.className = "panel trajectory-coach";
      view.append(root);
    }
    root.classList.add("candidate-life-coach");
    return root;
  }

  function renderCoachShell() {
    const root = coachRoot();
    if (!root) return null;
    root.dataset.ready = "true";
    const record=growthState.displayedReport;
    const refreshing=growthState.refreshStatus==="refreshing";
    const reportData=record?.mergedReport||record?.analysisJson||record;
    const hasReport=Boolean(reportData&&(reportData.selectedCareerDirections||reportData.careerPaths||reportData.summary||reportData.profileSummary));
    const modernReport=Boolean(reportData?.selectedCareerDirections);
    const label=record?.resultType==="provider_success"?"AI-enhanced":"Evidence-based baseline";
    root.innerHTML = `<div class="section-title"><div><p class="eyebrow">Career Growth Coach</p><h2>Career growth plan</h2><p class="panel-note">Explore suitable careers, local salary pathways and practical evidence-building actions.</p></div><button class="primary-action" data-run-life-plan type="button" ${refreshing?"disabled":""}>${refreshing?"Running AI analysis…":hasReport?"Run AI analysis again":"Run AI analysis"}</button></div>
      ${record?`<p class="panel-note growth-report-meta">Last analysed ${safe(new Date(record.updatedAt||record.generatedAt).toLocaleString("en-MY"))} | Report v${safe(record.reportVersion||1)} | Profile v${safe(record.profileVersion||1)} | ${safe(label)}</p>`:""}
      <p class="save-message" data-life-status role="status">${refreshing?"Refreshing your career plan...":growthState.refreshError||(!growthState.loaded?"Loading your saved career plan...":record?.resultType==="deterministic_fallback"?"AI wording is temporarily unavailable. Your evidence-based career plan is shown below.":"Your latest saved career plan is shown below.")}</p>
      ${growthState.loaded&&growthState.refreshError&&!record?'<button class="secondary-action" data-retry-life-plan type="button">Retry</button>':""}
      ${growthState.refreshError&&record?'<p class="growth-last-success-label">Showing last successful analysis</p>':""}
      <div data-life-output>${modernReport?renderCareerAnalysis(reportData):hasReport?renderLegacyCareerAnalysis(reportData):'<div class="empty-state">Your saved career plan will appear here.</div>'}</div>`;
    return root;
  }

  function renderActiveCoachShell(generation = coachRenderGeneration) {
    if (!coachRouteActive || generation !== coachRenderGeneration) return null;
    const current = document.querySelector("#view-student")?.querySelector("#careerTrajectoryCoach");
    if (current?.isConnected === false) return null;
    return renderCoachShell();
  }

  function skillLevel(value) {
    return ({ familiar:"Familiar", proficient:"Proficient", advanced:"Advanced" })[value] || "Self-reported";
  }
  function salaryProgressionRangeBars(stages,bands) {
    const salaryBands=Array.isArray(bands)?bands:[];
    const byStageId=new Map(salaryBands.filter((band)=>band?.stageId).map((band)=>[band.stageId,band]));
    const rows=(Array.isArray(stages)?stages:[]).map((stage,index)=>({stage,band:byStageId.get(stage?.stageId)||salaryBands[index]}));
    const validNumber=(value)=>typeof value==="number"&&Number.isFinite(value)&&value>=0;
    const validBand=(band)=>band&&validNumber(band.lower)&&validNumber(band.typical)&&validNumber(band.upper)&&band.lower<=band.typical&&band.typical<=band.upper;
    const maximum=Math.max(0,...rows.filter(({band})=>validBand(band)).map(({band})=>band.upper));
    const scaleMaximum=maximum?Math.ceil(maximum/1000)*1000:0;
    const money=(value)=>Number(value).toLocaleString("en-MY");
    const scale=scaleMaximum?`<div class="growth-salary-scale" aria-label="Shared salary scale in ringgit per month"><span><b>RM 0</b><b>RM ${safe(money(scaleMaximum/2))}</b><b>RM ${safe(money(scaleMaximum))}/month</b></span></div>`:"";
    return `<section class="growth-salary-range-view" aria-labelledby="growthSalaryRangeTitle"><div class="growth-salary-range-heading"><h4 id="growthSalaryRangeTitle">Salary progression by career stage</h4><span>Shared scale: RM/month</span></div>${scale}<div class="growth-salary-range-rows">${rows.map(({stage,band})=>{
      const role=band?.role||stage?.role||"Role not specified";
      if(!validBand(band)||!scaleMaximum)return `<div class="growth-salary-range-row is-unavailable"><div class="growth-salary-stage"><strong>${safe(stage?.label||"Career stage")}</strong><span>${safe(role)}</span></div><div class="growth-salary-amount"><span>Salary data unavailable</span></div><div class="growth-salary-track" aria-hidden="true"></div></div>`;
      const start=band.lower/scaleMaximum*100;
      const width=Math.max(0,(band.upper-band.lower)/scaleMaximum*100);
      const typical=band.typical/scaleMaximum*100;
      return `<div class="growth-salary-range-row"><div class="growth-salary-stage"><strong>${safe(stage?.label||"Career stage")}</strong><span>${safe(role)}</span></div><div class="growth-salary-amount"><strong>RM ${safe(money(band.lower))}–${safe(money(band.upper))}/month</strong><span>Typical: RM ${safe(money(band.typical))}/month</span></div><div class="growth-salary-track" role="img" aria-label="${safe(stage?.label||"Career stage")}: RM ${safe(money(band.lower))} to RM ${safe(money(band.upper))} per month; typical RM ${safe(money(band.typical))}"><span class="growth-salary-range" style="--salary-start:${start.toFixed(2)}%;--salary-width:${width.toFixed(2)}%"></span><span class="growth-salary-typical" style="--salary-typical:${typical.toFixed(2)}%"></span></div></div>`;
    }).join("")}</div></section>`;
  }

  function renderCareerAnalysis(analysis) {
    const careers=(analysis.selectedCareerDirections||[]).slice(0,3);
    const selected=careers[selectedCareerPath]||careers[0];
    const stages=selected?analysis.pathwayOptions?.[selected.careerId]||[]:[];
    const bands=selected?analysis.salaryBands?.[selected.careerId]||[]:[];
    const transitions=selected?analysis.transitionOptions?.[selected.careerId]||[]:[];
    return `<div class="candidate-growth-report">
      <section class="growth-main-section" data-growth-main-section="directions"><h3>1. Career Directions</h3>${analysis.overview?.summary?`<p>${safe(analysis.overview.summary)}</p>`:""}<div class="growth-career-grid">${careers.map((career)=>`<article class="recommendation-card growth-career-card"><div class="split"><div><h4>${safe(career.title)}</h4><p class="panel-note">${safe(career.category)}</p></div><span class="status-badge">${safe(career.fitLevel)}</span></div><p><strong>Why it fits:</strong> ${safe(career.fitReason)}</p><div class="growth-card-lists"><div><strong>Current advantages</strong>${listHtml((career.advantages||[]).slice(0,3))}</div><div><strong>Main gaps</strong>${listHtml((career.gaps||[]).slice(0,3))}</div><div><strong>Evidence to build</strong>${listHtml((career.evidenceToBuild||[]).slice(0,2))}</div></div><p class="panel-note">Confidence: ${safe(career.confidence)}</p></article>`).join("")}</div></section>
      <section class="growth-main-section" data-growth-main-section="pathway"><h3>2. Career Pathway & Salary Progression</h3><div class="compact-actions-row">${careers.map((career,index)=>`<button class="${index===selectedCareerPath?"primary-action":"secondary-action"}" data-career-path-index="${index}" type="button">${safe(career.title)}</button>`).join("")}</div>${selected?`${salaryProgressionRangeBars(stages,bands)}<p class="panel-note">Illustrative Malaysia salary ranges for career-planning purposes only. Actual compensation varies by employer, location and experience.</p><div class="growth-transition-grid">${transitions.slice(0,3).map((item)=>`<article class="recommendation-card"><strong>${safe(item.fromTitle)} to ${safe(item.toTitle)}</strong><p>${safe(item.reason)}</p><p class="panel-note">Additional evidence: ${safe(item.requiredEvidence)}</p></article>`).join("")}</div>`:""}</section>
      <section class="growth-main-section" data-growth-main-section="actions"><h3>3. Growth Action Plan</h3><div class="growth-action-grid">${(analysis.actionPlan||[]).slice(0,3).map((period)=>`<article class="recommendation-card"><h4>${safe(period.period)}</h4><ol>${(period.actions||[]).slice(0,3).map((action)=>`<li><strong>${safe(action.title)}</strong><p>${safe(action.reason)}</p>${action.completionIndicator?`<small>Complete when: ${safe(action.completionIndicator)}</small>`:""}</li>`).join("")}</ol></article>`).join("")}</div><div class="growth-limitations"><strong>Confidence and limitations</strong>${listHtml(analysis.limitations)}</div></section>
    </div>`;
  }

  function renderLegacyCareerAnalysis(analysis) {
    return `<div class="recommendation-card"><h3>Saved career analysis</h3><p>${safe(analysis.summary||analysis.profileSummary||"Previous career guidance")}</p>${listHtml(analysis.strengths||[])}${listHtml(analysis.priorityGaps||analysis.gaps||[])}</div>`;
  }

  async function loadSavedLifePlan() {
    if(growthState.loaded)return;
    if(growthState.loadPromise)return growthState.loadPromise;
    const loadVersion=++savedPlanLoadVersion;
    growthState.loadPromise=(async()=>{
      try{
        const payload=await get("/api/ai/student-analysis?candidateId=demo-ucsi-aisha-rahman&mode=career_coach",candidateHeaders);
        if(loadVersion!==savedPlanLoadVersion)return;
        growthState.savedReport=payload.report;
        growthState.displayedReport=payload.report;
        growthState.refreshError="";
      }catch(error){
        if(loadVersion===savedPlanLoadVersion)growthState.refreshError="We couldn't load your saved career plan. Try again.";
      }finally{
        if(loadVersion===savedPlanLoadVersion){growthState.loaded=true;growthState.refreshStatus="idle";growthState.loadPromise=null;}
      }
    })();
    return growthState.loadPromise;
  }

  function activateCandidateAiCoachRoute(module) {
    const generation=++coachRenderGeneration;
    coachRouteActive=module==="career-coach";
    if(!coachRouteActive){
      if(growthState.refreshStatus==="refreshing"){
        candidateController?.abort();
        growthState.activeRequestId+=1;
        growthState.refreshStatus="idle";
      }
      return;
    }
    const root=renderCoachShell();
    if(root)root.classList.toggle("module-hidden",false);
    if(!growthState.loaded){
      void Promise.resolve(loadSavedLifePlan()).finally(()=>renderActiveCoachShell(generation));
    }
  }

  async function runLifePlan() {
    const root = coachRoot();
    if (!root || growthState.refreshStatus==="refreshing") return;
    growthState.refreshStatus = "refreshing";
    growthState.refreshError = "";
    const requestId=++growthState.activeRequestId;
    candidateController?.abort();
    candidateController = new AbortController();
    renderCoachShell();
    try {
      const payload=await post("/api/ai/student-analysis",{candidateId:"demo-ucsi-aisha-rahman",mode:"career_coach"},candidateHeaders,candidateController.signal);
      if(requestId!==growthState.activeRequestId)return;
      if(payload.ok&&payload.resultType==="provider_success"){
        growthState.savedReport=payload.report;
        growthState.displayedReport=payload.report;
        growthState.refreshError="";
        selectedCareerPath=0;
      }else if(!growthState.savedReport&&payload.report){
        growthState.savedReport=payload.report;
        growthState.displayedReport=payload.report;
        growthState.refreshError=payload.message||"AI wording is temporarily unavailable. Your evidence-based career plan is shown below.";
      }else{
        growthState.refreshError=payload.message||"We couldn't refresh your career plan. The report below uses your last successful analysis.";
      }
    } catch(error) {
      if(error.name!=="AbortError"&&requestId===growthState.activeRequestId)growthState.refreshError="We couldn't refresh your career plan. The report below uses your last successful analysis.";
    } finally {
      if(requestId===growthState.activeRequestId){growthState.refreshStatus="idle";renderActiveCoachShell();}
    }
  }

  function splitPlannerList(value) {
    return String(value || "").split(/[,;\n]/).map((item) => item.trim()).filter(Boolean);
  }

  function currentPlannerModules() {
    return window.CareerOSUniversityPlanner?.getCurrentVerifiedModules?.() || [];
  }

  function getCourseRecommendationCount() {
    const value = document.querySelector("[data-course-recommendation-count]")?.value || "auto";
    return value === "auto" ? 3 : Math.max(1, Math.min(3, Number(value) || 3));
  }

  function buildCourseAnalysisInput() {
    const modules = currentPlannerModules();
    const allowed = new Set(modules.map((module) => module.moduleId));
    const planning = state.studentProfile.coursePlanning || {};
    const reflections = state.studentProfile.studentReflections || {};
    return {
      candidateName: state.studentProfile.name || "",
      universityId: getSelectedUniversityCatalog()?.id || "",
      programmeId: getSelectedUniversityProgrammeRecord()?.programmeId || "",
      year: getSelectedUniversityYear(),
      recommendationCount: getCourseRecommendationCount(),
      allowedModuleIds: modules.map((module) => module.moduleId),
      markedModules: (planning.moduleSelections || []).filter((item) => allowed.has(item.moduleId)).map((item) => ({
        moduleId: item.moduleId,
        status: item.status || "",
        note: item.note || "",
      })),
      interests: splitPlannerList(document.querySelector("#candidateExploreInterests")?.value || reflections.interestText),
      preferredIndustries: (reflections.preferredIndustries || []).slice(0, 3),
      preferredWorkTypes: (reflections.preferredWorkTypes || []).slice(0, 3),
      favouriteModules: splitPlannerList(document.querySelector("#candidateFavouriteModules")?.value).concat(reflections.favouriteModules || []).slice(0, 4),
      dislikedModules: splitPlannerList(document.querySelector("#candidateDislikedModules")?.value).concat(reflections.dislikedModules || []).slice(0, 4),
      topicsToLearn: splitPlannerList(document.querySelector("#candidateTopicsToLearn")?.value).concat(reflections.topicsToLearn || []).slice(0, 4),
      careerUncertainty: document.querySelector("#candidateCareerUncertainty")?.value || reflections.careerUncertainty || "",
    };
  }

  function buildClientCourseBaseline(input) {
    const marked = new Map(input.markedModules.map((item) => [item.moduleId, item]));
    const modules = currentPlannerModules().filter((module) => !["Completed", "Current", "Not interested"].includes(marked.get(module.moduleId)?.status));
    return {
      summary: modules.length ? "These verified modules are the clearest available choices for the current selection." : "No uncompleted verified modules are available for this selection.",
      recommendedCourses: modules.slice(0, input.recommendationCount).map((module, index) => ({
        moduleId: module.moduleId,
        title: module.title,
        year: module.years?.[0] || input.year,
        sourceUrl: module.sourceUrl || "",
        sourceStatus: module.sourceStatus || "Verified official module",
        priority: index + 1,
        reason: "This module is verified for the selected programme and year.",
        careerFit: "Supports your course-fit and skill development direction.",
        evidenceToBuild: "Complete a practical assignment or portfolio artefact.",
      })),
      nextStep: "Review module sequencing and workload with your programme advisor.",
      limitations: ["Evidence-based baseline recommendations; AI wording was unavailable.", "Confirm prerequisites and scheduling with an advisor."],
      provider: "rule-based-fallback",
      model: "",
    };
  }

  function isValidCourseAnalysis(analysis, allowedIds) {
    return Boolean(
      analysis
      && typeof analysis.summary === "string"
      && Array.isArray(analysis.recommendedCourses)
      && analysis.recommendedCourses.length <= 3
      && analysis.recommendedCourses.every((item, index) => (
        allowedIds.has(item.moduleId)
        && item.priority === index + 1
        && typeof item.title === "string"
        && typeof item.reason === "string"
        && typeof item.careerFit === "string"
        && typeof item.evidenceToBuild === "string"
      ))
    );
  }

  function savedCourseAnalysisWarning(input) {
    const saved = courseState.savedAnalysis;
    if (!saved) return "";
    const sameSelection = saved.universityId === input.universityId
      && saved.programmeId === input.programmeId
      && String(saved.year) === String(input.year)
      && saved.contextFingerprint === courseContextFingerprint(input);
    return sameSelection
      ? "We couldn't refresh the course recommendations. The results below use the last successful AI analysis."
      : "The latest AI request failed. The results below are from your previous course selection.";
  }

  function renderCourseAnalysis(analysis) {
    const fallback = analysis.provider === "rule-based-fallback";
    return `<div class="course-recommendation-report">
      ${fallback ? '<p class="course-baseline-label">Evidence-based baseline recommendations</p>' : ""}
      <section><h4>Summary</h4><p>${safe(analysis.summary)}</p></section>
      <section><h4>Recommended courses</h4><div class="course-recommendation-grid">${(analysis.recommendedCourses || []).map((item) => `<article class="recommendation-card course-recommendation-card"><div class="card-head"><div><span class="muted">Year ${safe(item.year)} | ${safe(item.sourceStatus || "Verified official module")}</span><h4>${safe(item.title)}</h4></div><span class="status-badge">Priority ${safe(item.priority)}</span></div><p><strong>Why recommended:</strong> ${safe(item.reason)}</p><p><strong>Career fit:</strong> ${safe(item.careerFit)}</p><p><strong>Evidence to build:</strong> ${safe(item.evidenceToBuild)}</p>${item.sourceUrl ? `<a class="text-action" href="${safe(item.sourceUrl)}" target="_blank" rel="noopener">View verified source</a>` : ""}</article>`).join("") || '<div class="empty-state">No verified modules found for this selection.</div>'}</div></section>
      <section><h4>Next step</h4><p>${safe(analysis.nextStep)}</p></section>
      <section><h4>Limitations</h4>${listHtml((analysis.limitations || []).slice(0, 2))}</section>
    </div>`;
  }

  function renderCourseAnalysisShell() {
    const root = document.querySelector("#candidateCourseAiAnalysis");
    if (!root) return null;
    const record = courseState.displayedAnalysis;
    const analysis = record?.analysis;
    const running = courseState.status === "running";
    const hasSaved = Boolean(courseState.savedAnalysis?.analysis);
    root.dataset.resultType = record?.resultType || "";
    root.dataset.fallbackUsed = String(record?.fallbackUsed === true);
    root.dataset.providerStatus = record?.providerMeta?.upstreamStatus ?? "";
    root.dataset.providerElapsedMs = record?.providerMeta?.elapsedMs ?? "";
    root.dataset.promptBytes = record?.providerMeta?.promptBytes ?? "";
    root.innerHTML = `<div class="panel-heading split"><div><p class="eyebrow">AI course recommendations</p><h3 id="candidateCourseAiTitle">AI course recommendations</h3><p class="panel-note">Based on your selected programme, year, interests and marked modules.</p></div><div class="course-analysis-controls"><label>Recommendation count<select data-course-recommendation-count ${running ? "disabled" : ""}><option value="auto">Auto</option><option value="1">1 course</option><option value="2">2 courses</option><option value="3">3 courses</option></select></label><button class="primary-action" data-run-course-analysis type="button" ${running ? "disabled" : ""}>${running ? "Analysing course choices..." : hasSaved ? "Run AI course analysis again" : "Analyse my course choices"}</button></div></div>
      <p class="save-message" data-course-analysis-status role="status">${running ? "Analysing course choices..." : courseState.error || (record?.analysedAt ? `Last analysed ${safe(new Date(record.analysedAt).toLocaleString("en-MY"))}` : "Choose your modules and run the analysis when ready.")}</p>
      <div data-course-analysis-output>${analysis ? renderCourseAnalysis(analysis) : '<div class="empty-state">Your course recommendations will appear here.</div>'}</div>`;
    const count = root.querySelector("[data-course-recommendation-count]");
    if (count) count.value = record?.recommendationCount ? String(record.recommendationCount) : "auto";
    return root;
  }

  async function runCourseAnalysis() {
    if (courseState.status === "running") return;
    const input = buildCourseAnalysisInput();
    if (!input.allowedModuleIds.length) {
      courseState.error = "No verified modules found for this selection.";
      renderCourseAnalysisShell();
      return;
    }
    courseState.status = "running";
    courseState.error = "";
    const requestId = ++courseState.requestId;
    renderCourseAnalysisShell();
    try {
      const payload = await post("/api/candidate/analyze-course-plan", input, candidateHeaders);
      if (requestId !== courseState.requestId) return;
      const allowed = new Set(input.allowedModuleIds);
      if (!isValidCourseAnalysis(payload.analysis, allowed)) throw new Error("Course analysis validation failed.");
      const providerMeta = payload.providerMeta && typeof payload.providerMeta === "object" ? payload.providerMeta : {};
      const record = {
        analysis: payload.analysis,
        analysedAt: new Date().toISOString(),
        version: COURSE_ANALYSIS_VERSION,
        universityId: input.universityId,
        programmeId: input.programmeId,
        year: input.year,
        allowedModuleIds: [...input.allowedModuleIds],
        contextFingerprint: courseContextFingerprint(input),
        recommendationCount: input.recommendationCount,
        resultType: payload.resultType,
        fallbackUsed: payload.fallbackUsed === true,
        providerMeta,
      };
      if (payload.resultType === "provider_success") {
        localStorage.setItem(COURSE_ANALYSIS_STORAGE_KEY, JSON.stringify(record));
        courseState.savedAnalysis = record;
        courseState.displayedAnalysis = record;
      } else if (!courseState.savedAnalysis) {
        courseState.displayedAnalysis = record;
        courseState.error = "AI wording is temporarily unavailable. Evidence-based baseline recommendations are shown below.";
      } else {
        courseState.displayedAnalysis = courseState.savedAnalysis;
        courseState.error = savedCourseAnalysisWarning(input);
      }
    } catch {
      if (requestId !== courseState.requestId) return;
      if (courseState.savedAnalysis) {
        courseState.displayedAnalysis = courseState.savedAnalysis;
        courseState.error = savedCourseAnalysisWarning(input);
      } else {
        courseState.displayedAnalysis = {
          analysis: buildClientCourseBaseline(input),
          analysedAt: "",
          version: COURSE_ANALYSIS_VERSION,
          universityId: input.universityId,
          programmeId: input.programmeId,
          year: input.year,
          allowedModuleIds: [...input.allowedModuleIds],
          contextFingerprint: courseContextFingerprint(input),
          recommendationCount: input.recommendationCount,
          resultType: "deterministic_fallback",
          fallbackUsed: true,
          providerMeta: {},
        };
        courseState.error = "AI wording is temporarily unavailable. Evidence-based baseline recommendations are shown below.";
      }
    } finally {
      if (requestId === courseState.requestId) {
        courseState.status = "idle";
        renderCourseAnalysisShell();
      }
    }
  }
  function decorateEmployerInsights(target) {
    target.querySelectorAll("[data-employer-insight]").forEach((root) => {
      if (root.dataset.ready) return;
      root.dataset.ready = "true";
      root.innerHTML = `<hr><h4>Candidate Evidence & Development Insight</h4><p class="panel-note">Decision support only. No hire/reject decision, ranking, or protected-trait inference.</p><button class="secondary-action" data-run-employer-insight="${safe(root.dataset.employerInsight)}" type="button">Analyse shared evidence</button><button class="text-action" data-retry-employer-insight="${safe(root.dataset.employerInsight)}" type="button" hidden>Retry</button><p class="save-message" data-employer-insight-status role="status"></p><div data-employer-insight-output></div>`;
    });
  }

  async function runEmployerInsight(id) {
    if (busyEmployers.has(id)) return;
    const root = document.querySelector(`[data-employer-insight="${CSS.escape(id)}"]`);
    if (!root) return;
    busyEmployers.add(id); employerControllers.get(id)?.abort();
    const controller = new AbortController(); employerControllers.set(id,controller);
    const run = root.querySelector("[data-run-employer-insight]"); const retry=root.querySelector("[data-retry-employer-insight]");
    run.disabled=true;retry.hidden=true;root.querySelector("[data-employer-insight-status]").textContent="Analysing application-shared evidence...";
    try {
      const application=(await window.CareerOSDataLoader.load(`employer:/api/workflows/applications/${encodeURIComponent(id)}`,async()=>{
        const response=await fetch(`/api/workflows/applications/${encodeURIComponent(id)}`,{headers:employerHeaders,signal:controller.signal});
        if(!response.ok)throw Error("Application evidence is unavailable.");
        return response.json();
      },{ttl:15000})).application;const cv=application.cvSnapshot?.data||{};
      const body={consent:{applicationEvidence:true},sharedCvSnapshot:{programme:cv.programme,studyStage:cv.studyStage,careerSummary:cv.careerSummary,skills:(cv.skillInventory||[]).length?cv.skillInventory.map((item)=>item.name+" ("+skillLevel(item.proficiency)+")"):(cv.skills||[]),experience:cv.experience||[],projects:cv.projects||[],credentials:cv.credentials||[],careerInterests:cv.careerInterests||[],workPreferences:cv.workPreferences||[],courses:cv.courses||[]},roleRequirements:{title:application.roleTitle,requiredSkills:[],preferredSkills:[],summary:""}};
      const payload=await post("/api/employer/analyze-candidate",body,employerHeaders,controller.signal);const analysis=payload.analysis;
      root.querySelector("[data-employer-insight-output]").innerHTML=`<div class="recommendation-card"><span>${safe(analysis.label)}</span><h4>Demonstrated evidence</h4>${listHtml(analysis.strengths)}<h4>Relevant experience</h4>${listHtml(analysis.relevantExperience)}<h4>Insufficient evidence / areas to explore</h4>${listHtml([...(analysis.missingEvidence||[]),...(analysis.interviewAreas||[])])}<h4>Development and support</h4>${listHtml([...(analysis.developmentAreas||[]),...(analysis.supportSuggestions||[])])}<p><strong>Confidence:</strong> ${Math.round((analysis.confidence||0)*100)}%</p><h4>Limitations</h4>${listHtml(analysis.limitations)}<p><strong>Provider:</strong> ${safe(analysis.provider)}${analysis.model?` | ${safe(analysis.model)}`:""}</p></div>`;
      const status=root.querySelector("[data-employer-insight-status]");status.textContent=payload.mode==="siliconflow"?"SiliconFlow evidence insight completed.":"Rule-based evidence summary completed; no AI result is being claimed.";status.dataset.tone=payload.mode==="siliconflow"?"success":"warning";
    } catch(error) { if(error.name!=="AbortError"){root.querySelector("[data-employer-insight-status]").textContent=error.message;root.querySelector("[data-employer-insight-status]").dataset.tone="error";retry.hidden=false;} }
    finally{busyEmployers.delete(id);run.disabled=false;}
  }

  async function renderCandidateModule(module) {
    await base.renderCandidateModule?.(module);
    const courseRoot=renderCourseAnalysisShell();if(courseRoot)courseRoot.classList.toggle("module-hidden",module!=="course-planner");
  }
  async function renderEmployerModule(module,target) {
    await base.renderEmployerModule?.(module,target);
    if(module==="applications")decorateEmployerInsights(target);
    else employerControllers.forEach((controller)=>controller.abort());
  }
  document.addEventListener("click",(event)=>{
    if(event.target.closest("[data-run-life-plan]")){runLifePlan();return;}
    if(event.target.closest("[data-retry-life-plan]")){growthState.loaded=false;growthState.refreshError="";activateCandidateAiCoachRoute("career-coach");return;}
    const careerPath=event.target.closest("[data-career-path-index]");
    if(careerPath){selectedCareerPath=Number(careerPath.dataset.careerPathIndex)||0;renderCoachShell();return;}
    if(event.target.closest("[data-run-course-analysis]")){runCourseAnalysis();return;}
    const employer=event.target.closest("[data-run-employer-insight],[data-retry-employer-insight]");if(employer)runEmployerInsight(employer.dataset.runEmployerInsight||employer.dataset.retryEmployerInsight);
  });
  window.addEventListener("careeros:course-planner-demo-loaded",()=>{
    courseState.error="";
    renderCourseAnalysisShell();
  });
  window.addEventListener("careeros:demo-profile-loaded",(event)=>{
    candidateController?.abort();
    growthState.activeRequestId+=1;
    growthState.savedReport=null;
    growthState.displayedReport=null;
    growthState.refreshStatus="idle";
    growthState.refreshError="";
    growthState.loaded=false;
    growthState.loadPromise=null;
    savedPlanLoadVersion+=1;

    selectedCareerPath=0;

    window.CareerOSGuidance?.hydrateFromCandidateProfile?.(event.detail?.profile);
    if(coachRouteActive)activateCandidateAiCoachRoute("career-coach");
    renderCourseAnalysisShell();
  });
  window.CareerOSCandidateAiCoach=Object.assign(window.CareerOSCandidateAiCoach||{}, { activateRoute:activateCandidateAiCoachRoute });
  Object.assign(workflowRegistry,{renderCandidateModule,renderEmployerModule});
})();
