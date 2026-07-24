(() => {
  "use strict";
  const candidateHeaders = { "x-careeros-demo-role":"candidate", "x-careeros-demo-id":"demo-ucsi-aisha-rahman" };
  const employerHeaders = { "x-careeros-demo-role":"employer", "x-careeros-demo-id":"demo-employer-operations" };
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[char]));
  const base = window.CareerOSWorkflows || {};
  let candidateController = null;
  const employerControllers = new Map();
  const busyEmployers = new Set();
  let candidateBusy = false;
  let courseBusy = false;
  let careerAnalysis = null;
  let courseAnalysis = null;
  let selectedCareerPath = 0;
  let selectedCourseDirection = "";

  async function post(path, body, headers, signal) {
    const response = await fetch(path, { method:"POST", headers:{"Content-Type":"application/json",...headers}, body:JSON.stringify(body), signal });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw Error(payload.message || "Analysis is unavailable.");
    return payload;
  }

  function listHtml(items) {
    return `<ul>${(items || []).map((item) => `<li>${safe(item)}</li>`).join("") || "<li>Insufficient evidence shared.</li>"}</ul>`;
  }

  function coachRoot() {
    const view = document.querySelector("#view-student");
    if (!view) return null;
    let root = view.querySelector("#candidateLifeCareerCoach");
    if (!root) {
      root = document.createElement("section");
      root.id = "candidateLifeCareerCoach";
      root.className = "panel candidate-life-coach";
      document.querySelector("#careerTrajectoryCoach")?.after(root);
    }
    return root;
  }

  function renderCoachShell() {
    const root = coachRoot();
    if (!root) return null;
    root.dataset.ready = "true";
    root.innerHTML = `<div class="section-title"><div><p class="eyebrow">AI Life & Career Coach</p><h2>Full-profile career analysis</h2><p class="panel-note">Structured guidance based on the saved server-backed Candidate profile.</p></div><button class="primary-action" data-run-life-plan type="button" ${candidateBusy?"disabled":""}>${candidateBusy?"Analysing profile...":"Analyse my full profile"}</button></div>
      <p class="save-message" data-life-status role="status">${candidateBusy?"Building a career analysis...":"Run a new analysis after changing the saved profile."}</p>
      <div data-life-output>${careerAnalysis?renderCareerAnalysis(careerAnalysis):'<div class="empty-state">Analyse the complete profile to compare career paths, readiness scenarios, and next actions.</div>'}</div>`;
    return root;
  }

  function skillLevel(value) {
    return ({ familiar:"Familiar", proficient:"Proficient", advanced:"Advanced" })[value] || "Self-reported";
  }
  function trajectorySvg(items) {
    const points=(items||[]).map((item,index)=>`${35+index*92},${145-(Math.max(0,Math.min(100,item.readiness))/100)*110}`).join(" ");
    return `<svg class="analysis-chart" viewBox="0 0 520 180" role="img" aria-label="Career readiness scenario line chart"><line x1="35" y1="145" x2="500" y2="145" stroke="currentColor" opacity=".25"/><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="3"/>${(items||[]).map((item,index)=>{const x=35+index*92;const y=145-(item.readiness/100)*110;return `<circle cx="${x}" cy="${y}" r="5" fill="currentColor"/><text x="${x}" y="166" text-anchor="middle">${safe(item.label)}</text><text x="${x}" y="${y-10}" text-anchor="middle">${safe(item.readiness)}%</text>`;}).join("")}</svg>`;
  }

  function renderCareerAnalysis(analysis) {
    const path=analysis.careerPaths?.[selectedCareerPath]||analysis.careerPaths?.[0];
    return `<div class="recommendation-card"><h3>Career profile summary</h3><p>${safe(analysis.summary)}</p><p><strong>Current readiness stage:</strong> ${safe(analysis.readinessStage)}</p><div class="connected-list-grid"><div><h4>Current strengths</h4>${listHtml(analysis.strengths)}</div><div><h4>Skills to strengthen</h4>${listHtml(analysis.priorityGaps)}</div></div></div>
      <div class="recommendation-card"><h3>Career-path comparison</h3><div class="compact-actions-row">${(analysis.careerPaths||[]).map((item,index)=>`<button class="${index===selectedCareerPath?"primary-action":"secondary-action"}" data-career-path-index="${index}" type="button">${safe(item.name)} ${safe(item.fitScore)}/100</button>`).join("")}</div>${path?`<h4>${safe(path.name)} · ${safe(path.confidence)} confidence</h4><div class="connected-list-grid"><div><strong>Why it fits</strong>${listHtml(path.why)}</div><div><strong>Current gaps</strong>${listHtml(path.gaps)}</div></div><p><strong>Recommended focus:</strong> ${safe(path.nextAction)}</p>`:""}</div>
      <div class="recommendation-card"><h3>Career readiness scenario</h3>${trajectorySvg(path?.trajectory||[])}<p class="panel-note">Scenario projection based on the current profile and suggested actions. It is not an employment guarantee.</p></div>
      <div class="recommendation-card"><h3>Action plan</h3><div class="connected-list-grid">${(analysis.roadmap||[]).map((item)=>`<div><h4>${safe(item.period)}</h4>${listHtml(item.actions)}</div>`).join("")}</div></div>`;
  }

  async function runLifePlan() {
    const root = coachRoot();
    if (!root || candidateBusy) return;
    candidateBusy = true;
    candidateController?.abort();
    candidateController = new AbortController();
    renderCoachShell();
    try {
      const payload=await post("/api/ai/student-analysis",{candidateId:"demo-ucsi-aisha-rahman",mode:"career_coach"},candidateHeaders,candidateController.signal);
      careerAnalysis=payload.analysis;selectedCareerPath=0;candidateBusy=false;renderCoachShell();
      const status=coachRoot().querySelector("[data-life-status]");status.textContent=payload.mode==="demo-fallback"?"Profile analysis completed with the safe local fallback.":"Profile analysis completed.";status.dataset.tone=payload.mode==="demo-fallback"?"warning":"success";
    } catch(error) {
      if(error.name!=="AbortError"){candidateBusy=false;renderCoachShell();const status=coachRoot().querySelector("[data-life-status]");status.textContent="The profile analysis is temporarily unavailable. Please retry.";status.dataset.tone="error";}
    } finally {candidateBusy=false;}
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
    const courseRoot=renderCourseAnalysisShell();if(courseRoot)courseRoot.classList.toggle("module-hidden",module!=="course-planner");
    if(module!=="career-coach")candidateController?.abort();
  }
  async function renderEmployerModule(module,target) {
    await base.renderEmployerModule?.(module,target);
    if(module==="applications")decorateEmployerInsights(target);
    else employerControllers.forEach((controller)=>controller.abort());
  }
  document.addEventListener("click",(event)=>{
    if(event.target.closest("[data-run-life-plan],[data-retry-life-plan]")){runLifePlan();return;}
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
    careerAnalysis=null;
    courseAnalysis=null;
    selectedCareerPath=0;
    selectedCourseDirection=event.detail?.profile?.targetRoles?.[0]||"";
    window.CareerOSGuidance?.hydrateFromCandidateProfile?.(event.detail?.profile);
    renderCoachShell();
    renderCourseAnalysisShell();
  });
  window.CareerOSWorkflows={...base,renderCandidateModule,renderEmployerModule};
})();
