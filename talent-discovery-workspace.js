(() => {
  "use strict";
  const base = window.CareerOSWorkflows || {};
  const headers = { "x-careeros-demo-role":"employer", "x-careeros-demo-id":"demo-employer-operations" };
  const candidateHeaders = { "x-careeros-demo-role":"candidate", "x-careeros-demo-id":"demo-ucsi-aisha-rahman" };
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[char]));
  let target = null;
  let candidates = [];
  let total = 0;
  let selectedCandidateId = "";
  let selectedCandidate = null;
  let companies = [];
  let companyId = "";
  let jobs = [];
  let outreach = [];
  let controller = null;
  let timer = null;
  let sending = false;
  const analysisFlight = window.CareerOSCreateSingleFlight();
  const candidateAnalyses = new Map();
  let filters = { search:"",university:"",programme:"",skill:"",careerField:"",graduationStage:"",availability:"",industry:"" };

  async function api(path, options = {}, company = companyId) {
    const operation = async () => {
      const response = await fetch(path, { ...options, headers:{"Content-Type":"application/json",...headers,...(company?{"x-careeros-company-id":company}:{}),...(options.headers||{})} });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw Error(payload.message || "Talent Discovery is unavailable.");
      return payload;
    };
    if ((options.method || "GET").toUpperCase() === "GET") return window.CareerOSDataLoader.load(`employer:${company || "all"}:${path}`, operation, {ttl:path.includes("company-contexts") ? Infinity : 15000, force:options.force === true});
    const payload = await operation();
    window.CareerOSDataLoader.invalidate(`employer:${company || "all"}:/api/workflows/outreach`);
    return payload;
  }
  async function candidateApi(path, options = {}) {
    const response=await fetch(path,{...options,headers:{"Content-Type":"application/json",...candidateHeaders,...(options.headers||{})}});const payload=await response.json().catch(()=>({}));if(!response.ok)throw Error(payload.message||"Candidate outreach is unavailable.");return payload;
  }
  function params() { const value=new URLSearchParams({limit:"10"});for(const[key,item]of Object.entries(filters))if(item)value.set(key,item);return value.toString(); }
  function companyJobs() { return jobs.filter((job)=>slug(job.company)===companyId); }
  function slug(value) { return String(value||"company").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); }
  function status(message,tone="") { const node=target?.querySelector("[data-talent-status]");if(node){node.textContent=message;node.dataset.tone=tone;} }
  function candidateFailure(error) { const node=document.querySelector("[data-workflow-status]");if(node){node.textContent=error.message;node.dataset.tone="error";} }
  function filterControls() {
    return `<div class="talent-filter-grid"><label>Search<input data-talent-filter="search" type="search" value="${safe(filters.search)}" placeholder="Name, skill, programme"></label><label>University<input data-talent-filter="university" value="${safe(filters.university)}"></label><label>Programme<input data-talent-filter="programme" value="${safe(filters.programme)}"></label><label>Skill<input data-talent-filter="skill" value="${safe(filters.skill)}"></label><label>Career field<input data-talent-filter="careerField" value="${safe(filters.careerField)}"></label><label>Graduation stage<input data-talent-filter="graduationStage" value="${safe(filters.graduationStage)}"></label><label>Internship availability<input data-talent-filter="availability" value="${safe(filters.availability)}"></label><label>Preferred industry<input data-talent-filter="industry" value="${safe(filters.industry)}"></label></div>`;
  }
  function companyControls() {
    const options=companies.map((company)=>`<option value="${safe(company.id)}"${company.id===companyId?" selected":""}>${safe(company.name)}</option>`).join("");
    const jobOptions=companyJobs().slice(0,100).map((job)=>`<option value="${safe(job.id)}">${safe(job.title)}</option>`).join("");
    return `<div class="talent-company-context"><label>Company context<select data-talent-company>${options}</select></label><label>Existing job invitation<select data-talent-job><option value="">No job attached</option>${jobOptions}</select></label></div>`;
  }
  function messagesHtml() {
    const threads=outreach.filter((thread)=>thread.candidateId===selectedCandidateId);
    if(!threads.length)return'<div class="empty-state">No outreach exists for this Candidate in the selected company context.</div>';
    return threads.map((thread)=>`<article class="profile-record"><div><span>${safe(thread.subject)} | ${safe(thread.status)}</span><ol class="guidance-timeline">${(thread.messages||[]).map((message)=>`<li><strong>${safe(message.senderRole)}</strong><p>${safe(message.body)}</p></li>`).join("")}</ol></div></article>`).join("");
  }
  function dateLabel(value) {
    if (!value) return "Not recorded";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? safe(value) : date.toLocaleDateString("en-MY", {year:"numeric",month:"short",day:"numeric"});
  }
  function analysisStatus(id) {
    const state=candidateAnalyses.get(id);
    if(state?.loading)return"Loading analysis status";
    if(state?.failed)return state.analysis?"Last analysis available":"Analysis failed";
    return state?.analysisState==="ready"?"Analysis ready":state?.analysisState==="profile-updated"?"Profile updated":"Not analysed";
  }
  function evidenceRecords(items, emptyText) {
    return (items||[]).map((item)=>`<article class="profile-record"><div><span>${safe(String(item.type||item.category||"record").replace(/-/g," "))}</span><h4>${safe(item.title)}</h4><p>${safe(item.organisation||item.issuer)}${item.summary?` | ${safe(item.summary)}`:""}</p>${item.evidenceUrl?`<a href="${safe(item.evidenceUrl)}" target="_blank" rel="noreferrer">View public proof</a>`:""}</div></article>`).join("")||`<div class="empty-state">${safe(emptyText)}</div>`;
  }
  function listItems(items, emptyText="Not recorded") {
    return (items||[]).length?`<ul>${items.map((item)=>`<li>${safe(item)}</li>`).join("")}</ul>`:`<p>${safe(emptyText)}</p>`;
  }
  function trajectoryChart(points) {
    if(!Array.isArray(points)||points.length!==5)return"";
    const coordinates=points.map((point,index)=>({x:35+index*145,y:170-(point.score*1.3),...point}));
    const line=coordinates.map((point)=>`${point.x},${point.y}`).join(" ");
    return `<figure class="candidate-trajectory"><svg viewBox="0 0 650 235" role="img" aria-label="Candidate development trajectory scenario projection"><line x1="35" y1="170" x2="615" y2="170" stroke="currentColor" opacity=".25"/><polyline points="${line}" fill="none" stroke="currentColor" stroke-width="4"/>${coordinates.map((point)=>`<g><circle cx="${point.x}" cy="${point.y}" r="6" fill="currentColor"/><text x="${point.x}" y="${point.y-12}" text-anchor="middle">${point.score}</text><text x="${point.x}" y="196" text-anchor="middle">${safe(point.label)}</text></g>`).join("")}</svg><figcaption>Scenario projection based on the current Profile and suggested actions.</figcaption></figure><div class="guidance-timeline">${coordinates.map((point)=>`<p><strong>${safe(point.label)}:</strong> ${safe(point.milestone)}</p>`).join("")}</div>`;
  }
  function analysisHtml(candidate) {
    const state=candidateAnalyses.get(candidate.candidateId)||{};
    const analysis=state.analysis;
    const stale=state.analysisState==="profile-updated";
    const view=window.CareerOSCandidateAnalysisViewState(state,analysisFlight.active);
    return `<section class="candidate-analysis-panel"><h3>AI Candidate-potential analysis</h3><div class="notice"><strong>Limited-data AI analysis</strong><p>This assessment uses the Candidate's current Profile and a small fictional Demo reference sample. Results may be incomplete or inaccurate and should support, not replace, human review.</p></div>${stale?`<div class="notice"><strong>Candidate Profile updated</strong><p>This analysis was created before the Candidate's latest Profile update. Run the analysis again to use the new information.</p></div>`:""}<p class="save-message" data-candidate-analysis-status data-tone="${view.tone}" role="status">${safe(view.status)}</p>${view.note?`<span class="helper-text">${safe(view.note)}</span>`:""}<button class="primary-action" data-run-candidate-analysis="${safe(candidate.candidateId)}" type="button"${analysisFlight.active?" disabled":""}>${safe(view.buttonLabel)}</button>${analysis?`<div class="candidate-analysis-result"><h4>Overview</h4><p>${safe(analysis.summary)}</p><dl class="talent-summary-list"><dt>Current stage</dt><dd>${safe(analysis.currentStage)}</dd><dt>Confidence</dt><dd>${safe(analysis.confidence)}</dd><dt>Last analysed</dt><dd>${dateLabel(state.analysedAt)}</dd><dt>Profile version</dt><dd>${dateLabel(state.currentProfileUpdatedAt||state.profileUpdatedAt)}</dd></dl><h4>Strengths</h4><div class="recommendation-grid">${(analysis.strengths||[]).map((item)=>`<article class="recommendation-card"><strong>${safe(item.title)}</strong><p>${safe(item.evidence)}</p></article>`).join("")}</div><h4>Development areas</h4><div class="recommendation-grid">${(analysis.developmentAreas||[]).map((item)=>`<article class="recommendation-card"><strong>${safe(item.title)}</strong><p>${safe(item.reason)}</p><p><strong>Next step:</strong> ${safe(item.suggestion)}</p></article>`).join("")}</div><h4>Potential role alignment</h4><div class="recommendation-grid">${(analysis.roleFit||[]).map((item)=>`<article class="recommendation-card"><strong>${safe(item.role)} | ${item.fitScore}/100</strong><p>${safe(item.reason)}</p></article>`).join("")}</div><h4>Development trajectory</h4>${trajectoryChart(analysis.trajectory)}<h4>Recruiter guidance</h4>${listItems(analysis.recruiterGuidance,"No recruiter guidance recorded.")}<h4>Assumptions</h4>${listItems(analysis.assumptions,"No assumptions recorded.")}</div>`:""}</section>`;
  }
  function detailHtml() {
    const candidate=selectedCandidate;if(!candidate)return'<div class="empty-state">Select one public Candidate.</div>';
    const skillInventory=candidate.skillInventory||[];
    const proofLinks=[...(candidate.experiences||[]),...(candidate.credentials||[])].filter((item)=>item.evidenceUrl);
    const completed=(candidate.courses||[]).filter((item)=>item.status==="Completed");
    const planned=(candidate.courses||[]).filter((item)=>item.status!=="Completed");
    return `<div class="talent-public-profile"><span class="demo-badge">Fictional public employer profile</span><h3>${safe(candidate.fullName)}</h3><p>${safe(candidate.university)} | ${safe(candidate.programme)} | ${safe(candidate.academicStage)}</p><p>${safe(candidate.careerSummary)}</p><dl class="talent-summary-list"><dt>Expected graduation</dt><dd>${safe(candidate.graduationYear)}</dd><dt>Target roles</dt><dd>${safe((candidate.targetRoles||[]).join(", "))}</dd><dt>Career interests</dt><dd>${safe((candidate.careerInterests||[]).join(", "))}</dd><dt>Preferred location</dt><dd>${safe((candidate.preferredLocations||[]).join(", "))}</dd><dt>Work mode</dt><dd>${safe(candidate.workMode)}</dd><dt>Availability</dt><dd>${safe(candidate.internshipAvailability)}</dd><dt>CV readiness</dt><dd>${candidate.careerSummary&&candidate.experiences?.length?"Profile summary and evidence records available":"More public evidence is needed"}</dd></dl><h4>Skills and proficiency</h4><div class="tag-row">${skillInventory.map((skill)=>`<span class="tag">${safe(skill.name)} | ${safe(skill.proficiency)}</span>`).join("")}</div><h4>Public projects and experience</h4>${evidenceRecords(candidate.experiences,"No public project or experience shared.")}<h4>Awards and credentials</h4>${evidenceRecords(candidate.credentials,"No public credential shared.")}<h4>Completed courses</h4>${listItems(completed.map((item)=>`${item.title}${item.code?` (${item.code})`:""}`),"No completed courses shared.")}<h4>Planned courses</h4>${listItems(planned.map((item)=>`${item.title}${item.code?` (${item.code})`:""}`),"No planned courses shared.")}<h4>Public proof links</h4>${proofLinks.length?listItems(proofLinks.map((item)=>item.title)):'<p>No public proof links shared.</p>'}${analysisHtml(candidate)}<h4>Employer outreach</h4><label>Subject<input data-talent-subject value="Employer outreach"></label><label>Message<textarea data-talent-message>We would like to invite you to review a relevant opportunity.</textarea></label><div class="compact-actions-row"><button class="secondary-action" data-send-talent-outreach type="button">Contact Candidate</button><button class="primary-action" data-send-talent-invite type="button">Invite to view selected job</button></div><div data-company-outreach>${messagesHtml()}</div></div>`;
  }
  function candidateCardInline(candidate) {
    const isExpanded = candidate.candidateId === selectedCandidateId;
    const targets = (candidate.targetRoles || []).join(", ") || "Not recorded";
    const skills = (candidate.skills || []).slice(0, 5).join(", ") || "Not recorded";
    const statusText = analysisStatus(candidate.candidateId);

    return `<article class="talent-discovery-card${isExpanded ? " is-expanded is-selected" : ""}">
      <button class="talent-discovery-card-header${isExpanded ? " is-selected" : ""}" data-select-public-candidate="${safe(candidate.candidateId)}" type="button" aria-expanded="${isExpanded ? "true" : "false"}" aria-controls="talent-detail-${safe(candidate.candidateId)}">
        <div class="card-head-row">
          <div class="card-head-main">
            <span class="badge secondary-badge">Fictional Candidate</span>
            <h3 class="card-title">${safe(candidate.fullName)}</h3>
          </div>
          <div class="card-head-meta">
            <strong class="status-badge teal-status">${safe(statusText)}</strong>
            <svg class="accordion-chevron" viewBox="0 0 20 20" fill="currentColor" width="20" height="20" aria-hidden="true" style="transition: transform 0.2s ease; transform: ${isExpanded ? "rotate(180deg)" : "rotate(0deg)"}; color: var(--muted, #6e7280);"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>
          </div>
        </div>
        <p class="card-subtitle-text">${safe(candidate.university)} | ${safe(candidate.programme)} | ${safe(candidate.academicStage)}</p>
        <p class="card-summary-text">Targets: ${safe(targets)} · Skills: ${safe(skills)}</p>
        <p class="card-tags-text">Profile updated: ${dateLabel(candidate.updatedAt)}</p>
      </button>
      ${isExpanded ? `
        <div id="talent-detail-${safe(candidate.candidateId)}" class="talent-discovery-card-body">
          <div class="card-detail-divider"></div>
          ${detailHtml()}
        </div>
      ` : ""}
    </article>`;
  }

  function render() {
    if (!target) return;
    const cards = candidates.length
      ? candidates.map((candidate) => candidateCardInline(candidate)).join("")
      : filters.search || Object.values(filters).some(Boolean)
        ? '<div class="empty-state">No visible Candidates match these filters.</div>'
        : '<div class="empty-state">No Candidates are currently shared with this Employer.</div>';

    target.innerHTML = `${companyControls()}${filterControls()}<p class="save-message" data-talent-status role="status">${total} visible Candidate${total === 1 ? "" : "s"} matched.</p><div class="talent-discovery-accordion-list">${cards}</div>`;
  }
  async function loadCandidateAnalysis(candidateId) {
    candidateAnalyses.set(candidateId,{...(candidateAnalyses.get(candidateId)||{}),loading:true});render();
    try{const payload=await api("/api/employer/analyze-candidate",{method:"POST",body:JSON.stringify({candidateId,action:"load"})},"");candidateAnalyses.set(candidateId,payload);}
    catch{candidateAnalyses.set(candidateId,{analysisState:"not-analysed",analysis:null,failed:true});}
    render();
  }
  async function loadDiscovery() {
    const scope="employer:talent-discovery";const token=window.CareerOSDataLoader.begin(scope);
    if(target)window.CareerOSDataLoader.renderState(target,candidates.length?"refreshing":"loading",{preserveContent:candidates.length>0,loadingText:"Loading student records...",retryKey:"talent-discovery"});
    try{
      const [companyPayload,loadedJobs,payload]=await Promise.all([api("/api/workflows/company-contexts",{},""),base.loadJobs?.(),api(`/api/workflows/public-candidates?${params()}`,{},"")]);
      if(!window.CareerOSDataLoader.isCurrent(scope,token))return;
      companies=companyPayload.companies||[];jobs=loadedJobs||base.getJobs?.()||[];companyId=companyId||companies[0]?.id||"";
      candidates=(payload.candidates||[]).filter((candidate)=>candidate.candidateId==="demo-ucsi-aisha-rahman");total=candidates.length;
      if(!candidates.some((item)=>item.candidateId===selectedCandidateId)){selectedCandidateId="";selectedCandidate=null;}
      render();window.CareerOSDataLoader.renderState(target,"ready");
      await Promise.all(candidates.filter((candidate)=>!candidateAnalyses.has(candidate.candidateId)).map((candidate)=>loadCandidateAnalysis(candidate.candidateId)));
      if(companyId){outreach=(await api("/api/workflows/outreach")).threads||[];if(window.CareerOSDataLoader.isCurrent(scope,token))render();}
    }catch(error){if(window.CareerOSDataLoader.isCurrent(scope,token))window.CareerOSDataLoader.renderState(target,"error",{retryKey:"talent-discovery"});}
  }
  async function chooseCandidate(id) {
    if (selectedCandidateId === id && selectedCandidate) {
      selectedCandidateId = "";
      selectedCandidate = null;
      render();
      return;
    }
    selectedCandidateId = id;
    status("Loading selected public profile...");
    try {
      selectedCandidate = (await api(`/api/workflows/public-candidates/${encodeURIComponent(id)}`, {}, "")).candidate;
      if (!candidateAnalyses.has(id)) await loadCandidateAnalysis(id);
      render();
    } catch {
      selectedCandidate = null;
      render();
      status("This Candidate is private or unavailable.", "error");
    }
  }
  async function runCandidateAnalysis(candidateId) {
    if(candidateId!==selectedCandidateId)return;
    const completed=await analysisFlight.run(async()=>{
      render();
      try{const payload=await api("/api/employer/analyze-candidate",{method:"POST",body:JSON.stringify({candidateId,action:"analyze"})},"");candidateAnalyses.set(candidateId,payload);}
      catch{candidateAnalyses.set(candidateId,{...(candidateAnalyses.get(candidateId)||{}),failed:true});}
    });
    render();
    return completed;
  }
  async function sendOutreach(withJob) {
    if(sending||!selectedCandidate||!companyId)return;const jobId=target.querySelector("[data-talent-job]").value;if(withJob&&!jobId){status("Select an existing job before sending an invitation.","error");return;}const message=target.querySelector("[data-talent-message]").value.trim();if(!message){status("Enter a message.","error");return;}sending=true;status("Sending company-scoped outreach...");
    try{await api("/api/workflows/outreach",{method:"POST",body:JSON.stringify({candidateId:selectedCandidateId,companyId,jobId:withJob?jobId:"",subject:target.querySelector("[data-talent-subject]").value.trim()||"Employer outreach",body:message})});outreach=(await api("/api/workflows/outreach")).threads||[];render();status("Employer outreach sent.","success");}catch(error){status(error.message,"error");}finally{sending=false;}
  }
  async function renderEmployerModule(module,node) { if(module!=="talent-discovery")return base.renderEmployerModule?.(module,node);target=node;await loadDiscovery(); }
  document.addEventListener("click",(event)=>{
    const select=event.target.closest("[data-select-public-candidate]");if(select){chooseCandidate(select.dataset.selectPublicCandidate);return;}
    const analysis=event.target.closest("[data-run-candidate-analysis]");if(analysis){runCandidateAnalysis(analysis.dataset.runCandidateAnalysis);return;}
    if(event.target.closest("[data-send-talent-outreach]")){sendOutreach(false);return;}if(event.target.closest("[data-send-talent-invite]")){sendOutreach(true);return;}if(event.target.closest("[data-retry-talent],[data-loader-retry='talent-discovery']")){loadDiscovery();return;}
    const viewJob=event.target.closest("[data-view-outreach-job]");if(viewJob){window.CareerOSModuleNavigation?.select("candidate","marketplace");Promise.resolve(base.openJob?.(viewJob.dataset.viewOutreachJob)).catch(candidateFailure);return;}
    const saveJob=event.target.closest("[data-save-outreach-job]");if(saveJob){candidateApi(`/api/workflows/outreach/${encodeURIComponent(saveJob.dataset.saveOutreachJob)}`,{method:"PATCH",body:JSON.stringify({action:"save-job"})}).then(()=>base.renderCandidateModule?.("marketplace")).catch(candidateFailure);return;}
    const dismiss=event.target.closest("[data-dismiss-outreach]");if(dismiss){candidateApi(`/api/workflows/outreach/${encodeURIComponent(dismiss.dataset.dismissOutreach)}`,{method:"PATCH",body:JSON.stringify({action:"dismiss"})}).then(()=>base.renderCandidateModule?.("marketplace")).catch(candidateFailure);return;}
    const apply=event.target.closest("[data-apply-outreach-job]");if(apply){const job=(base.getJobs?.()||[]).find((item)=>item.id===apply.dataset.applyOutreachJob);if(job)Promise.resolve(base.applyJob?.(job)).catch(candidateFailure);}
  });
  document.addEventListener("change",(event)=>{if(event.target.matches("[data-talent-company]")){companyId=event.target.value;loadDiscovery();}});
  document.addEventListener("input",(event)=>{if(!event.target.matches("[data-talent-filter]"))return;filters[event.target.dataset.talentFilter]=event.target.value;clearTimeout(timer);timer=setTimeout(loadDiscovery,250);});
  window.CareerOSWorkflows={...base,renderEmployerModule};
})();
