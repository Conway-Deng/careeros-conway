(() => {
  "use strict";
  const candidateHeaders = { "x-careeros-demo-role":"candidate", "x-careeros-demo-id":"faris-hakim" };
  const employerHeaders = { "x-careeros-demo-role":"employer", "x-careeros-demo-id":"demo-employer-operations" };
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[char]));
  const base = window.CareerOSWorkflows || {};
  let candidateController = null;
  const employerControllers = new Map();
  const busyEmployers = new Set();
  let candidateBusy = false;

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
    if (!root || root.dataset.ready) return root;
    root.dataset.ready = "true";
    root.innerHTML = `<div class="section-title"><div><p class="eyebrow">AI Life & Career Coach</p><h2>Evidence-backed career scenarios</h2><p class="panel-note">Exploratory planning only. Career progression and salary are never guaranteed.</p></div></div>
      <div class="compact-actions-row connected-tabs" role="tablist">
        <button class="primary-action" data-coach-tab="diagnosis" type="button">Career Diagnosis</button>
        <button class="secondary-action" data-coach-tab="scenarios" type="button">Pathway Scenarios</button>
        <button class="secondary-action" data-coach-tab="evidence" type="button">Skills & Evidence Plan</button>
        <button class="secondary-action" data-coach-tab="actions" type="button">Action Plan</button>
      </div>
      <div class="connected-filter-row">
        <label>Age (optional)<input data-life-age inputmode="numeric" maxlength="3" placeholder="Only shared when entered"></label>
        <label>Salary goal assumption (optional)<input data-life-salary placeholder="Example: MYR range and location"></label>
        <label>Candidate notes<textarea data-life-notes placeholder="Direction, uncertainty, or trade-offs to explore"></textarea></label>
      </div>
      <label><input data-life-consent type="checkbox" checked> Use the listed profile evidence for this analysis</label>
      <div class="compact-actions-row"><button class="primary-action" data-run-life-plan type="button">Run career analysis</button><button class="secondary-action" data-retry-life-plan type="button" hidden>Retry</button></div>
      <p class="save-message" data-life-status role="status">Ready to analyse consented profile evidence.</p>
      <div data-life-output><div class="empty-state">Run the analysis to build Foundation, Target, and Stretch scenarios.</div></div>`;
    return root;
  }

  function skillLevel(value) {
    return ({ familiar:"Familiar", proficient:"Proficient", advanced:"Advanced" })[value] || "Self-reported";
  }
  function candidatePayload(root) {
    const age = root.querySelector("[data-life-age]").value.trim();
    const salaryGoal = root.querySelector("[data-life-salary]").value.trim();
    const currentProfile = window.CareerOSCandidateProfile?.getProfile?.();
    const profileSkills = (currentProfile?.skillInventory || []).filter((item) => item.visibility === "public").map((item) => item.name + " (" + (skillLevel(item.proficiency)) + ")");
    const activeSkills = profileSkills.length ? profileSkills : [...document.querySelectorAll('[data-context="student"][data-skill].is-active')].map((node) => node.dataset.skill);
    const programme = document.querySelector("#studentDegree")?.selectedOptions?.[0]?.textContent?.trim() || "";
    return {
      consent:{careerCoach:root.querySelector("[data-life-consent]").checked,shareAge:Boolean(age),shareSalaryGoal:Boolean(salaryGoal)},
      programme,studyStage:document.querySelector("#studentCareerStage")?.value || "",graduationYear:document.querySelector("#studentYear")?.value || "",age,
      skills:activeSkills,experiences:[document.querySelector("#studentExperience")?.value || ""].filter(Boolean),projects:[],research:[],
      credentials:[document.querySelector("#otherCredentialText")?.value || ""].filter(Boolean),courses:[],
      careerInterests:[document.querySelector("#studentTargetRole")?.value || ""].filter(Boolean),
      preferredIndustries:[document.querySelector("#studentSector")?.value || ""].filter(Boolean),
      preferredLocations:[document.querySelector("#studentPreferredLocation")?.value || ""].filter(Boolean),
      workModePreferences:[document.querySelector("#studentWorkMode")?.value || ""].filter(Boolean),salaryGoal,
      notes:root.querySelector("[data-life-notes]").value.trim(),
    };
  }

  function renderLifePlan(root, payload) {
    const analysis = payload.analysis;
    const fallback = payload.mode !== "siliconflow";
    root.querySelector("[data-life-output]").innerHTML = `<div class="recommendation-card"><div class="card-head"><div><span>${safe(analysis.label)}</span><h3>Career Diagnosis</h3></div><strong>${Math.round((analysis.confidence || 0) * 100)}% confidence</strong></div><p>${safe(analysis.profileSummary)}</p><h4>Evidence-backed strengths</h4>${listHtml(analysis.strengths)}<h4>Current gaps</h4>${listHtml(analysis.gaps)}</div>
      <div class="connected-list-grid">${[analysis.scenarios?.foundation,analysis.scenarios?.target,analysis.scenarios?.stretch].filter(Boolean).map((item) => `<article class="recommendation-card"><h3>${safe(item.label)}</h3><p>${safe(item.direction)}</p>${listHtml(item.milestones)}<p><strong>Next action:</strong> ${safe(item.nextAction)}</p></article>`).join("")}</div>
      <div class="recommendation-card"><h3>Skills & Evidence Plan</h3><h4>Learning areas</h4>${listHtml(analysis.learningAreas)}<h4>Projects to build</h4>${listHtml(analysis.projectsToBuild)}<h4>Experience to seek</h4>${listHtml(analysis.experienceToSeek)}</div>
      <div class="recommendation-card"><h3>Action Plan</h3><h4>Networking</h4>${listHtml(analysis.networkingActions)}<h4>Application strategy</h4>${listHtml(analysis.applicationStrategy)}<h4>Risks and trade-offs</h4>${listHtml(analysis.risksAndTradeoffs)}${analysis.salaryGuidance?`<h4>${safe(analysis.salaryGuidance.label)}</h4><p>${safe(analysis.salaryGuidance.rangeOrAssumption)} | ${safe(analysis.salaryGuidance.location)}</p><p>${safe(analysis.salaryGuidance.uncertainty)}</p>`:"<p>Verified salary benchmark data is unavailable.</p>"}<h4>Limitations</h4>${listHtml(analysis.limitations)}<p><strong>Provider:</strong> ${safe(analysis.provider)}${analysis.model?` | ${safe(analysis.model)}`:""}</p></div>`;
    const status = root.querySelector("[data-life-status]");
    status.textContent = fallback ? "Rule-based fallback completed. No external AI result is being claimed." : "SiliconFlow analysis completed.";
    status.dataset.tone = fallback ? "warning" : "success";
  }

  async function runLifePlan() {
    const root = coachRoot();
    if (!root || candidateBusy) return;
    candidateBusy = true;
    candidateController?.abort();
    candidateController = new AbortController();
    const run = root.querySelector("[data-run-life-plan]");
    const retry = root.querySelector("[data-retry-life-plan]");
    run.disabled = true; retry.hidden = true;
    root.querySelector("[data-life-status]").textContent = "Analysing consented evidence...";
    try { renderLifePlan(root, await post("/api/candidate/life-plan", candidatePayload(root), candidateHeaders, candidateController.signal)); }
    catch (error) { if (error.name !== "AbortError") { root.querySelector("[data-life-status]").textContent = error.message; root.querySelector("[data-life-status]").dataset.tone="error"; retry.hidden=false; } }
    finally { candidateBusy=false;run.disabled=false; }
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
      const response=await fetch(`/api/workflows/applications/${encodeURIComponent(id)}`,{headers:employerHeaders,signal:controller.signal});
      if(!response.ok)throw Error("Application evidence is unavailable.");const application=(await response.json()).application;const cv=application.cvSnapshot?.data||{};
      const body={consent:{applicationEvidence:true},sharedCvSnapshot:{programme:cv.programme,studyStage:cv.studyStage,careerSummary:cv.careerSummary,skills:(cv.skillInventory||[]).length?cv.skillInventory.map((item)=>item.name+" ("+skillLevel(item.proficiency)+")"):(cv.skills||[]),experience:cv.experience||[],projects:cv.projects||[],credentials:cv.credentials||[],careerInterests:cv.careerInterests||[],workPreferences:cv.workPreferences||[],courses:cv.courses||[]},roleRequirements:{title:application.roleTitle,requiredSkills:[],preferredSkills:[],summary:""}};
      const payload=await post("/api/employer/analyze-candidate",body,employerHeaders,controller.signal);const analysis=payload.analysis;
      root.querySelector("[data-employer-insight-output]").innerHTML=`<div class="recommendation-card"><span>${safe(analysis.label)}</span><h4>Demonstrated evidence</h4>${listHtml(analysis.strengths)}<h4>Relevant experience</h4>${listHtml(analysis.relevantExperience)}<h4>Insufficient evidence / areas to explore</h4>${listHtml([...(analysis.missingEvidence||[]),...(analysis.interviewAreas||[])])}<h4>Development and support</h4>${listHtml([...(analysis.developmentAreas||[]),...(analysis.supportSuggestions||[])])}<p><strong>Confidence:</strong> ${Math.round((analysis.confidence||0)*100)}%</p><h4>Limitations</h4>${listHtml(analysis.limitations)}<p><strong>Provider:</strong> ${safe(analysis.provider)}${analysis.model?` | ${safe(analysis.model)}`:""}</p></div>`;
      const status=root.querySelector("[data-employer-insight-status]");status.textContent=payload.mode==="siliconflow"?"SiliconFlow evidence insight completed.":"Rule-based evidence summary completed; no AI result is being claimed.";status.dataset.tone=payload.mode==="siliconflow"?"success":"warning";
    } catch(error) { if(error.name!=="AbortError"){root.querySelector("[data-employer-insight-status]").textContent=error.message;root.querySelector("[data-employer-insight-status]").dataset.tone="error";retry.hidden=false;} }
    finally{busyEmployers.delete(id);run.disabled=false;}
  }

  async function renderCandidateModule(module) {
    await base.renderCandidateModule?.(module);
    const root=renderCoachShell();if(root)root.classList.toggle("module-hidden",module!=="career-coach");
    if(module!=="career-coach")candidateController?.abort();
  }
  async function renderEmployerModule(module,target) {
    await base.renderEmployerModule?.(module,target);
    if(module==="applications")decorateEmployerInsights(target);
    else employerControllers.forEach((controller)=>controller.abort());
  }
  document.addEventListener("click",(event)=>{
    if(event.target.closest("[data-run-life-plan],[data-retry-life-plan]")){runLifePlan();return;}
    const employer=event.target.closest("[data-run-employer-insight],[data-retry-employer-insight]");if(employer)runEmployerInsight(employer.dataset.runEmployerInsight||employer.dataset.retryEmployerInsight);
  });
  window.CareerOSWorkflows={...base,renderCandidateModule,renderEmployerModule};
})();
