(() => {
  "use strict";
  const candidateHeaders = { "x-careeros-demo-role":"candidate", "x-careeros-demo-id":"demo-ucsi-aisha-rahman" };
  const employerHeaders = { "x-careeros-demo-role":"employer", "x-careeros-demo-id":"demo-employer-operations" };
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[char]));
  const base = window.CareerOSWorkflows || {};
  let candidateController = null;
  const employerControllers = new Map();
  const busyEmployers = new Set();
  let courseBusy = false;
  let courseAnalysis = null;
  let selectedCareerPath = 0;
  let selectedCourseDirection = "";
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
      ${growthState.refreshError&&record?'<p class="growth-last-success-label">Showing last successful analysis</p>':""}
      <div data-life-output>${modernReport?renderCareerAnalysis(reportData):hasReport?renderLegacyCareerAnalysis(reportData):'<div class="empty-state">Your saved career plan will appear here.</div>'}</div>`;
    return root;
  }

  function skillLevel(value) {
    return ({ familiar:"Familiar", proficient:"Proficient", advanced:"Advanced" })[value] || "Self-reported";
  }
  function salaryProgressionSvg(stages,bands) {
    const maximum=Math.max(1,...(bands||[]).map((item)=>item.upper));
    const point=(value,index)=>({x:54+index*128,y:190-(value/maximum)*145});
    const typical=(bands||[]).map((item,index)=>point(item.typical,index));
    return `<svg class="growth-salary-chart" viewBox="0 0 620 245" role="img" aria-label="Illustrative Malaysia monthly salary progression">
      <line x1="54" y1="190" x2="574" y2="190" stroke="currentColor" opacity=".2"/>
      ${(bands||[]).map((item,index)=>{const x=point(item.typical,index).x;const low=point(item.lower,index).y;const high=point(item.upper,index).y;return `<line x1="${x}" y1="${low}" x2="${x}" y2="${high}" stroke="currentColor" stroke-width="9" opacity=".2"/><circle cx="${x}" cy="${point(item.typical,index).y}" r="5" fill="currentColor"/>`;}).join("")}
      <polyline points="${typical.map((item)=>`${item.x},${item.y}`).join(" ")}" fill="none" stroke="currentColor" stroke-width="3"/>
      ${(stages||[]).map((item,index)=>`<text x="${54+index*128}" y="212" text-anchor="middle">${safe(item.label)}</text>`).join("")}
    </svg>`;
  }

  function renderCareerAnalysis(analysis) {
    const careers=(analysis.selectedCareerDirections||[]).slice(0,3);
    const selected=careers[selectedCareerPath]||careers[0];
    const stages=selected?analysis.pathwayOptions?.[selected.careerId]||[]:[];
    const bands=selected?analysis.salaryBands?.[selected.careerId]||[]:[];
    const transitions=selected?analysis.transitionOptions?.[selected.careerId]||[]:[];
    return `<div class="candidate-growth-report">
      <section class="growth-main-section" data-growth-main-section="directions"><h3>1. Career Directions</h3>${analysis.overview?.summary?`<p>${safe(analysis.overview.summary)}</p>`:""}<div class="growth-career-grid">${careers.map((career)=>`<article class="recommendation-card growth-career-card"><div class="split"><div><h4>${safe(career.title)}</h4><p class="panel-note">${safe(career.category)}</p></div><span class="status-badge">${safe(career.fitLevel)}</span></div><p><strong>Why it fits:</strong> ${safe(career.fitReason)}</p><div class="growth-card-lists"><div><strong>Current advantages</strong>${listHtml((career.advantages||[]).slice(0,3))}</div><div><strong>Main gaps</strong>${listHtml((career.gaps||[]).slice(0,3))}</div><div><strong>Evidence to build</strong>${listHtml((career.evidenceToBuild||[]).slice(0,2))}</div></div><p class="panel-note">Confidence: ${safe(career.confidence)}</p></article>`).join("")}</div></section>
      <section class="growth-main-section" data-growth-main-section="pathway"><h3>2. Career Pathway & Salary Progression</h3><div class="compact-actions-row">${careers.map((career,index)=>`<button class="${index===selectedCareerPath?"primary-action":"secondary-action"}" data-career-path-index="${index}" type="button">${safe(career.title)}</button>`).join("")}</div>${selected?`<div class="growth-pathway-grid">${stages.map((stage,index)=>`<div class="growth-pathway-stage"><span>${safe(index+1)}</span><strong>${safe(stage.label)}</strong><small>${safe(stage.role)}</small></div>`).join("")}</div>${salaryProgressionSvg(stages,bands)}<div class="growth-salary-values">${bands.map((band)=>`<div><strong>${safe(band.role)}</strong><span>RM ${safe(band.lower.toLocaleString())} - ${safe(band.upper.toLocaleString())}</span><small>Typical RM ${safe(band.typical.toLocaleString())} / month</small></div>`).join("")}</div><p class="panel-note">Illustrative Malaysia salary ranges for career-planning purposes only. Actual compensation varies by employer, location and experience.</p><div class="growth-transition-grid">${transitions.slice(0,3).map((item)=>`<article class="recommendation-card"><strong>${safe(item.fromTitle)} to ${safe(item.toTitle)}</strong><p>${safe(item.reason)}</p><p class="panel-note">Additional evidence: ${safe(item.requiredEvidence)}</p></article>`).join("")}</div>`:""}</section>
      <section class="growth-main-section" data-growth-main-section="actions"><h3>3. Growth Action Plan</h3><div class="growth-action-grid">${(analysis.actionPlan||[]).slice(0,3).map((period)=>`<article class="recommendation-card"><h4>${safe(period.period)}</h4><ol>${(period.actions||[]).slice(0,3).map((action)=>`<li><strong>${safe(action.title)}</strong><p>${safe(action.reason)}</p>${action.completionIndicator?`<small>Complete when: ${safe(action.completionIndicator)}</small>`:""}</li>`).join("")}</ol></article>`).join("")}</div><div class="growth-limitations"><strong>Confidence and limitations</strong>${listHtml(analysis.limitations)}</div></section>
    </div>`;
  }

  function renderLegacyCareerAnalysis(analysis) {
    return `<div class="recommendation-card"><h3>Saved career analysis</h3><p>${safe(analysis.summary||analysis.profileSummary||"Previous career guidance")}</p>${listHtml(analysis.strengths||[])}${listHtml(analysis.priorityGaps||analysis.gaps||[])}</div>`;
  }

  async function loadSavedLifePlan() {
    if(growthState.loaded)return;
    if(growthState.loadPromise)return growthState.loadPromise;
    const requestId=++growthState.activeRequestId;
    renderCoachShell();
    growthState.loadPromise=(async()=>{
      try{
        const payload=await get("/api/ai/student-analysis?candidateId=demo-ucsi-aisha-rahman&mode=career_coach",candidateHeaders);
        if(requestId!==growthState.activeRequestId)return;
        growthState.savedReport=payload.report;
        growthState.displayedReport=payload.report;
        growthState.refreshError="";
      }catch(error){
        if(requestId===growthState.activeRequestId)growthState.refreshError=error.message;
      }finally{
        if(requestId===growthState.activeRequestId){growthState.loaded=true;growthState.refreshStatus="idle";growthState.loadPromise=null;renderCoachShell();}
      }
    })();
    return growthState.loadPromise;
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
      if(requestId===growthState.activeRequestId){growthState.refreshStatus="idle";renderCoachShell();}
    }
  }

  function coverageSvg(current,projected) {
    const projectedMap=new Map((projected||[]).map((item)=>[item.area,item.score]));
    return `<svg class="analysis-chart coverage-chart" viewBox="0 0 620 245" role="img" aria-label="Current and projected skill coverage comparison">${(current||[]).map((item,index)=>{const y=24+index*31;const after=projectedMap.get(item.area)||item.score;return `<text x="0" y="${y+10}">${safe(item.area)}</text><rect x="170" y="${y}" width="${Math.max(0,item.score)*3.6}" height="10" fill="currentColor" opacity=".35"/><rect x="170" y="${y+12}" width="${Math.max(0,after)*3.6}" height="10" fill="currentColor" opacity=".85"/><text x="540" y="${y+10}">${safe(item.score)} / ${safe(after)}</text>`;}).join("")}<text x="170" y="240">Current / after recommended courses</text></svg>`;
  }

  function renderCourseAnalysis(analysis) {
    const priorities=["Take next","Take later","Optional","Not a priority for this direction"];
    const nameById=new Map((analysis.recommendations||[]).map((item)=>[item.courseId,item.courseName]));
    return `<div class="recommendation-card"><h3>Course-plan summary</h3><p>${safe(analysis.summary)}</p><div class="connected-list-grid"><div><h4>Current coverage</h4>${listHtml(analysis.currentStrengths)}</div><div><h4>Major missing areas</h4>${listHtml(analysis.missingAreas)}</div></div></div>
      ${priorities.map((priority)=>{const rows=(analysis.recommendations||[]).filter((item)=>item.priority===priority);return rows.length?`<div class="recommendation-card"><h3>${priority}</h3>${rows.map((item)=>`<div class="course-analysis-row"><div><strong>${safe(item.courseName)}</strong><p>${safe(item.reason)}</p><p class="panel-note">${safe(item.skillsCovered.join(", "))} · ${safe(item.timing)} · ${safe(item.workloadNote)}</p></div>${priority!=="Not a priority for this direction"?`<button class="secondary-action" data-add-ai-course="${safe(item.courseId)}" type="button">Add to plan</button>`:""}</div>`).join("")}</div>`:"";}).join("")}
      <div class="recommendation-card"><h3>Skill coverage comparison</h3>${coverageSvg(analysis.currentCoverage,analysis.projectedCoverage)}<p class="panel-note">This is a planning indicator, not a grade forecast.</p></div>
      <div class="recommendation-card"><h3>Course sequence</h3><ol>${(analysis.sequence||[]).map((id)=>`<li>${safe(nameById.get(id)||id)}</li>`).join("")}</ol>${listHtml(analysis.cautions)}</div>`;
  }

  function renderCourseAnalysisShell() {
    const planner=document.querySelector("#candidateCourseCareerPlanner");if(!planner)return null;
    let root=planner.querySelector("#candidateCourseAiAnalysis");
    if(!root){root=document.createElement("section");root.id="candidateCourseAiAnalysis";root.className="guidance-subsection course-ai-analysis";planner.append(root);}
    const profile=window.CareerOSCandidateProfile?.getProfile?.();
    const directions=[...new Set([...(profile?.targetRoles||[]),...(profile?.careerFields||[]), "Software Engineering","Data Engineering","Backend Development"].filter(Boolean))];
    if(!selectedCourseDirection)selectedCourseDirection=directions[0]||"Software Engineering";
    root.innerHTML=`<div class="panel-heading split"><div><p class="eyebrow">AI course planning</p><h3>Analyse the verified course plan</h3><p class="panel-note">Recommendations are restricted to the saved university's local course catalog.</p></div><button class="primary-action" data-run-course-analysis type="button" ${courseBusy?"disabled":""}>${courseBusy?"Analysing course plan...":"Analyse my course plan"}</button></div>
      <label>Target career direction<select data-course-analysis-direction>${directions.map((item)=>`<option ${item===selectedCourseDirection?"selected":""}>${safe(item)}</option>`).join("")}</select></label>
      <p class="save-message" data-course-analysis-status role="status">${courseAnalysis?.generatedAt?`Last analysed ${safe(courseAnalysis.generatedAt)}`:"Choose a direction and run the analysis."}</p>
      <div data-course-analysis-output>${courseAnalysis?renderCourseAnalysis(courseAnalysis):'<div class="empty-state">Analyse the saved course plan to compare coverage and prioritise verified modules.</div>'}</div>`;
    return root;
  }

  async function loadSavedCourseDirection() {
    const current=window.CareerOSCandidateProfile?.getProfile?.();
    if(current?.targetRoles?.[0]){selectedCourseDirection=current.targetRoles[0];return;}
    try{
      const payload=await window.CareerOSDataLoader.load("candidate:/api/candidate/profile",async()=>{
        const response=await fetch("/api/candidate/profile",{headers:candidateHeaders});
        if(!response.ok)throw Error("Candidate profile is unavailable.");
        return response.json();
      },{ttl:60000});
      selectedCourseDirection=payload.profile?.targetRoles?.[0]||selectedCourseDirection;
    }catch{selectedCourseDirection=selectedCourseDirection||"Software Engineering";}
  }

  async function runCourseAnalysis() {
    if(courseBusy)return;courseBusy=true;const root=renderCourseAnalysisShell();
    try{
      const payload=await post("/api/ai/student-analysis",{candidateId:"demo-ucsi-aisha-rahman",mode:"course_planner",targetDirection:selectedCourseDirection},candidateHeaders);
      courseAnalysis={...payload.analysis,generatedAt:new Date().toLocaleString("en-MY")};courseBusy=false;renderCourseAnalysisShell();
      const status=document.querySelector("[data-course-analysis-status]");status.textContent=payload.mode==="demo-fallback"?"Course analysis completed with the safe local fallback.":`Last analysed ${courseAnalysis.generatedAt}`;status.dataset.tone=payload.mode==="demo-fallback"?"warning":"success";
    }catch{courseBusy=false;renderCourseAnalysisShell();const status=document.querySelector("[data-course-analysis-status]");status.textContent="The course analysis is temporarily unavailable. Please retry.";status.dataset.tone="error";}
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
    if(module==="course-planner"&&!selectedCourseDirection)await loadSavedCourseDirection();
    const root=renderCoachShell();if(root)root.classList.toggle("module-hidden",module!=="career-coach");
    if(module==="career-coach")await loadSavedLifePlan();
    const courseRoot=renderCourseAnalysisShell();if(courseRoot)courseRoot.classList.toggle("module-hidden",module!=="course-planner");
    if(module!=="career-coach"&&growthState.refreshStatus==="refreshing"){candidateController?.abort();growthState.activeRequestId+=1;growthState.refreshStatus="idle";}
  }
  async function renderEmployerModule(module,target) {
    await base.renderEmployerModule?.(module,target);
    if(module==="applications")decorateEmployerInsights(target);
    else employerControllers.forEach((controller)=>controller.abort());
  }
  document.addEventListener("click",(event)=>{
    if(event.target.closest("[data-run-life-plan]")){runLifePlan();return;}
    const careerPath=event.target.closest("[data-career-path-index]");
    if(careerPath){selectedCareerPath=Number(careerPath.dataset.careerPathIndex)||0;renderCoachShell();return;}
    if(event.target.closest("[data-run-course-analysis]")){runCourseAnalysis();return;}
    const addCourse=event.target.closest("[data-add-ai-course]");
    if(addCourse){
      const status=document.querySelector("[data-course-analysis-status]");
      Promise.resolve(window.CareerOSGuidance?.addCourseToPlan?.(addCourse.dataset.addAiCourse))
        .then((added)=>{if(status){status.textContent=added?"Course added to the existing plan.":"That verified course could not be added.";status.dataset.tone=added?"success":"error";}})
        .catch(()=>{if(status){status.textContent="The course could not be added to the plan.";status.dataset.tone="error";}});
      return;
    }
    const employer=event.target.closest("[data-run-employer-insight],[data-retry-employer-insight]");if(employer)runEmployerInsight(employer.dataset.runEmployerInsight||employer.dataset.retryEmployerInsight);
  });
  document.addEventListener("change",(event)=>{
    const direction=event.target.closest("[data-course-analysis-direction]");
    if(!direction)return;
    selectedCourseDirection=direction.value;
    courseAnalysis=null;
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
    courseAnalysis=null;
    selectedCareerPath=0;
    selectedCourseDirection=event.detail?.profile?.targetRoles?.[0]||"";
    window.CareerOSGuidance?.hydrateFromCandidateProfile?.(event.detail?.profile);
    const coach=renderCoachShell();
    if(coach&&!coach.classList.contains("module-hidden"))void loadSavedLifePlan();
    renderCourseAnalysisShell();
  });
  window.CareerOSWorkflows={...base,renderCandidateModule,renderEmployerModule};
})();
