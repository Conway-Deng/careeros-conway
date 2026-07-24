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
  let filters = { search:"",university:"",programme:"",skill:"",careerField:"",graduationStage:"",availability:"",industry:"" };

  async function api(path, options = {}, company = companyId) {
    const response = await fetch(path, { ...options, headers:{"Content-Type":"application/json",...headers,...(company?{"x-careeros-company-id":company}:{}),...(options.headers||{})} });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw Error(payload.message || "Talent Discovery is unavailable.");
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
  function detailHtml() {
    const candidate=selectedCandidate;if(!candidate)return'<div class="empty-state">Select one public Candidate.</div>';
    const experience=(candidate.experiences||[]).map((item)=>`<article class="profile-record"><div><span>${safe(item.type.replace(/-/g," "))}</span><h4>${safe(item.title)}</h4><p>${safe(item.organisation)} | ${safe(item.summary)}</p></div></article>`).join("");
    const credentials=(candidate.credentials||[]).map((item)=>`<article class="profile-record"><div><span>${safe(item.category.replace(/-/g," "))}</span><h4>${safe(item.title)}</h4><p>${safe(item.issuer)}</p></div></article>`).join("");
    return `<div class="talent-public-profile"><span class="demo-badge">Fictional public employer profile</span><h3>${safe(candidate.fullName)}</h3><p>${safe(candidate.university)} | ${safe(candidate.programme)} | ${safe(candidate.academicStage)}</p><p>${safe(candidate.careerSummary)}</p><div class="tag-row">${candidate.skills.map((skill)=>`<span class="tag">${safe(skill)}</span>`).join("")}</div><dl class="talent-summary-list"><dt>Career fields</dt><dd>${safe(candidate.careerFields.join(", "))}</dd><dt>Industries</dt><dd>${safe(candidate.preferredIndustries.join(", "))}</dd><dt>Availability</dt><dd>${safe(candidate.internshipAvailability)}</dd></dl><h4>Public experience</h4>${experience||'<div class="empty-state">No public experience shared.</div>'}<h4>Public awards and credentials</h4>${credentials||'<div class="empty-state">No public credentials shared.</div>'}<h4>Employer outreach</h4><label>Subject<input data-talent-subject value="Employer outreach"></label><label>Message<textarea data-talent-message>We would like to invite you to review a relevant opportunity.</textarea></label><div class="compact-actions-row"><button class="secondary-action" data-send-talent-outreach type="button">Contact Candidate</button><button class="primary-action" data-send-talent-invite type="button">Invite to view selected job</button></div><div data-company-outreach>${messagesHtml()}</div></div>`;
  }
  function render() {
    if(!target)return;target.innerHTML=`${companyControls()}${filterControls()}<p class="save-message" data-talent-status role="status">${total} public Candidate${total===1?"":"s"} matched.</p><div class="connected-split talent-discovery-split"><div class="connected-list">${candidates.length?candidates.map((candidate)=>`<button class="university-student-card${candidate.candidateId===selectedCandidateId?" is-selected":""}" data-select-public-candidate="${safe(candidate.candidateId)}" type="button"><strong>${safe(candidate.fullName)}</strong><span>${safe(candidate.programme)} | ${safe(candidate.academicStage)}</span></button>`).join(""):filters.search||Object.values(filters).some(Boolean)?'<div class="empty-state">No public Candidates match these filters.</div>':'<div class="empty-state">No Candidates have enabled Public employer profile.</div>'}</div><div class="connected-detail">${detailHtml()}</div></div>`;
  }
  async function loadDiscovery() {
    controller?.abort();controller=new AbortController();if(target)target.innerHTML='<div class="empty-state">Loading public Candidate profiles...</div>';
    try{
      if(!companies.length){const [companyPayload,loadedJobs]=await Promise.all([api("/api/workflows/company-contexts",{signal:controller.signal},""),base.loadJobs?.()]);companies=companyPayload.companies||[];jobs=loadedJobs||base.getJobs?.()||[];companyId=companyId||companies[0]?.id||"";}
      const payload=await api(`/api/workflows/public-candidates?${params()}`,{signal:controller.signal},"");candidates=payload.candidates||[];total=payload.total||0;
      if(!candidates.some((item)=>item.candidateId===selectedCandidateId))selectedCandidateId=candidates[0]?.candidateId||"";
      selectedCandidate=selectedCandidateId?(await api(`/api/workflows/public-candidates/${encodeURIComponent(selectedCandidateId)}`,{signal:controller.signal},"")).candidate:null;
      outreach=companyId?(await api("/api/workflows/outreach",{signal:controller.signal})).threads||[]:[];render();
    }catch(error){if(error.name!=="AbortError"&&target)target.innerHTML=`<div class="empty-state"><p>${safe(error.message)}</p><button class="secondary-action" data-retry-talent type="button">Retry</button></div>`;}
  }
  async function chooseCandidate(id) { selectedCandidateId=id;status("Loading selected public profile...");try{selectedCandidate=(await api(`/api/workflows/public-candidates/${encodeURIComponent(id)}`,{},"")).candidate;render();}catch{selectedCandidate=null;render();status("This Candidate is private or unavailable.","error");} }
  async function sendOutreach(withJob) {
    if(sending||!selectedCandidate||!companyId)return;const jobId=target.querySelector("[data-talent-job]").value;if(withJob&&!jobId){status("Select an existing job before sending an invitation.","error");return;}const message=target.querySelector("[data-talent-message]").value.trim();if(!message){status("Enter a message.","error");return;}sending=true;status("Sending company-scoped outreach...");
    try{await api("/api/workflows/outreach",{method:"POST",body:JSON.stringify({candidateId:selectedCandidateId,companyId,jobId:withJob?jobId:"",subject:target.querySelector("[data-talent-subject]").value.trim()||"Employer outreach",body:message})});outreach=(await api("/api/workflows/outreach")).threads||[];render();status("Employer outreach sent.","success");}catch(error){status(error.message,"error");}finally{sending=false;}
  }
  async function renderEmployerModule(module,node) { if(module!=="talent-discovery")return base.renderEmployerModule?.(module,node);target=node;await loadDiscovery(); }
  document.addEventListener("click",(event)=>{
    const select=event.target.closest("[data-select-public-candidate]");if(select){chooseCandidate(select.dataset.selectPublicCandidate);return;}
    if(event.target.closest("[data-send-talent-outreach]")){sendOutreach(false);return;}if(event.target.closest("[data-send-talent-invite]")){sendOutreach(true);return;}if(event.target.closest("[data-retry-talent]")){loadDiscovery();return;}
    const viewJob=event.target.closest("[data-view-outreach-job]");if(viewJob){window.CareerOSModuleNavigation?.select("candidate","marketplace");Promise.resolve(base.openJob?.(viewJob.dataset.viewOutreachJob)).catch(candidateFailure);return;}
    const saveJob=event.target.closest("[data-save-outreach-job]");if(saveJob){candidateApi(`/api/workflows/outreach/${encodeURIComponent(saveJob.dataset.saveOutreachJob)}`,{method:"PATCH",body:JSON.stringify({action:"save-job"})}).then(()=>base.renderCandidateModule?.("marketplace")).catch(candidateFailure);return;}
    const dismiss=event.target.closest("[data-dismiss-outreach]");if(dismiss){candidateApi(`/api/workflows/outreach/${encodeURIComponent(dismiss.dataset.dismissOutreach)}`,{method:"PATCH",body:JSON.stringify({action:"dismiss"})}).then(()=>base.renderCandidateModule?.("marketplace")).catch(candidateFailure);return;}
    const apply=event.target.closest("[data-apply-outreach-job]");if(apply){const job=(base.getJobs?.()||[]).find((item)=>item.id===apply.dataset.applyOutreachJob);if(job)Promise.resolve(base.applyJob?.(job)).catch(candidateFailure);}
  });
  document.addEventListener("change",(event)=>{if(event.target.matches("[data-talent-company]")){companyId=event.target.value;loadDiscovery();}});
  document.addEventListener("input",(event)=>{if(!event.target.matches("[data-talent-filter]"))return;filters[event.target.dataset.talentFilter]=event.target.value;clearTimeout(timer);timer=setTimeout(loadDiscovery,250);});
  window.CareerOSWorkflows={...base,renderEmployerModule};
})();
