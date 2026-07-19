(() => {
  "use strict";
  const headers = { "x-careeros-demo-role":"candidate", "x-careeros-demo-id":"faris-hakim" };
  const tabs = [["basic","Basic Information"],["experience","Experience & Research"],["credentials","Awards & Credentials"],["cv","CV Preview & Export"]];
  const base = window.CareerOSWorkflows || {};
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[char]));
  const split = (value) => String(value || "").split(/[\n,]/).map((item) => item.trim()).filter(Boolean);
  let profile = null;
  let activeTab = sessionStorage.getItem("careeros.candidate.profile-tab") || "basic";
  let loadController = null;
  let saving = false;
  let exporting = false;
  let editingExperience = "";
  let editingCredential = "";

  async function request(path, options = {}) {
    const response = await fetch(path, { ...options, headers:{"Content-Type":"application/json",...headers,...(options.headers||{})} });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw Error(payload.message || "The Candidate profile is unavailable.");
    return payload;
  }
  function root() {
    const view = document.querySelector("#view-student");
    if (!view) return null;
    let node = view.querySelector("#candidateProfileWorkspace");
    if (!node) { node=document.createElement("section");node.id="candidateProfileWorkspace";node.className="panel candidate-profile-workspace";view.querySelector(".page-header")?.after(node); }
    return node;
  }
  function status(message, tone = "") { const node=root()?.querySelector("[data-profile-status]");if(node){node.textContent=message;node.dataset.tone=tone;} }
  function shell() {
    const node = root(); if (!node) return;
    node.innerHTML = `<div class="section-title"><div><p class="eyebrow">Profile & CV</p><h2>Faris Hakim</h2><p class="panel-note"><span class="demo-badge">Fictional Demo Candidate</span> Server-backed profile version ${safe(profile?.version||"")}</p></div></div>
      <div class="compact-actions-row connected-tabs" role="tablist">${tabs.map(([id,label])=>`<button class="${activeTab===id?"primary-action":"secondary-action"}" data-profile-tab="${id}" type="button" role="tab" aria-selected="${activeTab===id}">${label}</button>`).join("")}</div>
      <p class="save-message" data-profile-status role="status"></p><div data-profile-tab-content></div>`;
    renderTab();
  }
  function field(label, name, value = "", type = "text", extra = "") { return `<label>${label}<input name="${name}" type="${type}" value="${safe(value)}" ${extra}></label>`; }
  function textarea(label,name,value="",placeholder=""){return `<label>${label}<textarea name="${name}" placeholder="${safe(placeholder)}">${safe(value)}</textarea></label>`;}
  function renderBasic(target) {
    target.innerHTML = `<form data-basic-profile-form><div class="profile-form-grid">
      ${field("Full name","fullName",profile.fullName)}<label>University<select name="university">${["Asia Pacific University","UCSI University","Universiti Teknologi PETRONAS","Other university"].map((item)=>`<option${item===profile.university?" selected":""}>${item}</option>`).join("")}</select></label>
      ${field("Programme","programme",profile.programme)}${field("Study level","studyLevel",profile.studyLevel)}${field("Academic stage","academicStage",profile.academicStage)}${field("Expected graduation year","graduationYear",profile.graduationYear,"number",'min="2026" max="2100"')}
      ${field("Age (optional)","age",profile.age,"number",'min="15" max="100"')}${field("Preferred career fields","careerFields",profile.careerFields.join(", "))}${field("Preferred industries","preferredIndustries",profile.preferredIndustries.join(", "))}${field("Preferred job locations","preferredLocations",profile.preferredLocations.join(", "))}
      ${field("Preferred work mode","workMode",profile.workMode)}${field("Internship availability","internshipAvailability",profile.internshipAvailability)}${field("Skills","skills",profile.skills.join(", "))}${field("Tools and technologies","tools",profile.tools.join(", "))}${field("Languages","languages",profile.languages.join(", "))}${field("Salary goal (optional)","salaryGoal",profile.salaryGoal)}
      </div>${textarea("Personal career summary","careerSummary",profile.careerSummary)}
      <div class="profile-consent-row"><label><input name="publicEmployerProfile" type="checkbox"${profile.publicEmployerProfile?" checked":""}> Public employer profile</label><label><input name="publicSalaryGoal" type="checkbox"${profile.publicSalaryGoal?" checked":""}> Include salary goal in public profile</label></div>
      <div class="compact-actions-row"><button class="primary-action" type="submit">Save Basic Information</button></div></form>`;
  }
  function experienceForm(item = {}) {
    const options=["internship","employment","research","university-project","personal-project","volunteering","leadership"];
    return `<form data-experience-form><input name="id" type="hidden" value="${safe(item.id||"")}"><div class="profile-form-grid"><label>Entry type<select name="type">${options.map((value)=>`<option value="${value}"${value===(item.type||"internship")?" selected":""}>${value.replace(/-/g," ")}</option>`).join("")}</select></label>${field("Organisation / institution","organisation",item.organisation)}${field("Role or title","title",item.title)}${field("Start date","startDate",item.startDate,"month")}${field("End date","endDate",item.endDate,"month")}
      <label><input name="currentlyActive" type="checkbox"${item.currentlyActive?" checked":""}> Currently active</label><label>Visibility<select name="visibility"><option value="private"${item.visibility!=="public"?" selected":""}>Private</option><option value="public"${item.visibility==="public"?" selected":""}>Public</option></select></label>${field("Evidence or portfolio link","evidenceUrl",item.evidenceUrl,"url")}</div>
      ${textarea("Summary","summary",item.summary)}${textarea("Responsibilities (one per line)","responsibilities",(item.responsibilities||[]).join("\n"))}${field("Demonstrated skills","skills",(item.skills||[]).join(", "))}${field("Tools used","tools",(item.tools||[]).join(", "))}${textarea("Outcomes (one per line)","outcomes",(item.outcomes||[]).join("\n"))}
      <div class="compact-actions-row"><button class="primary-action" type="submit">${item.id?"Save changes":"Add entry"}</button>${item.id?'<button class="secondary-action" data-cancel-experience type="button">Cancel</button>':""}</div></form>`;
  }
  function renderExperience(target) {
    const item=profile.experiences.find((entry)=>entry.id===editingExperience)||{};
    target.innerHTML=`<div class="profile-workspace-split"><div><h3>Structured entries</h3>${profile.experiences.length?profile.experiences.slice().sort((a,b)=>(a.order||0)-(b.order||0)).map((entry)=>`<article class="profile-record"><div><span>${safe(entry.type.replace(/-/g," "))} | ${safe(entry.visibility)}</span><h4>${safe(entry.title)}</h4><p>${safe(entry.organisation)}${entry.startDate?` | ${safe(entry.startDate)} - ${safe(entry.currentlyActive?"Present":entry.endDate)}`:""}</p></div><div class="compact-actions-row"><button class="text-action" data-edit-experience="${safe(entry.id)}" type="button">Edit</button><button class="text-action" data-delete-experience="${safe(entry.id)}" type="button">Delete</button></div></article>`).join(""):'<div class="empty-state">No experience or research entries yet.</div>'}</div><div><h3>${item.id?"Edit entry":"Add entry"}</h3>${experienceForm(item)}</div></div>`;
  }
  function credentialForm(item={}) {
    const categories=["award","competition","scholarship","certification","online-course","academic-achievement","language-credential"];
    return `<form data-credential-form><input name="id" type="hidden" value="${safe(item.id||"")}"><div class="profile-form-grid"><label>Category<select name="category">${categories.map((value)=>`<option value="${value}"${value===(item.category||"award")?" selected":""}>${value.replace(/-/g," ")}</option>`).join("")}</select></label>${field("Title","title",item.title)}${field("Issuing organisation","issuer",item.issuer)}${field("Date","date",item.date,"month")}${field("Expiry date (optional)","expiryDate",item.expiryDate,"month")}${field("Credential or evidence link","evidenceUrl",item.evidenceUrl,"url")}<label>Visibility<select name="visibility"><option value="private"${item.visibility!=="public"?" selected":""}>Private</option><option value="public"${item.visibility==="public"?" selected":""}>Public</option></select></label></div>${textarea("Description","description",item.description)}<div class="compact-actions-row"><button class="primary-action" type="submit">${item.id?"Save changes":"Add entry"}</button>${item.id?'<button class="secondary-action" data-cancel-credential type="button">Cancel</button>':""}</div></form>`;
  }
  function renderCredentials(target) {
    const item=profile.credentials.find((entry)=>entry.id===editingCredential)||{};
    target.innerHTML=`<div class="profile-workspace-split"><div><h3>Awards and credentials</h3>${profile.credentials.length?profile.credentials.map((entry)=>`<article class="profile-record"><div><span>${safe(entry.category.replace(/-/g," "))} | ${safe(entry.visibility)}</span><h4>${safe(entry.title)}</h4><p>${safe(entry.issuer)}${entry.date?` | ${safe(entry.date)}`:""}</p></div><div class="compact-actions-row"><button class="text-action" data-edit-credential="${safe(entry.id)}" type="button">Edit</button><button class="text-action" data-delete-credential="${safe(entry.id)}" type="button">Delete</button></div></article>`).join(""):'<div class="empty-state">No awards or credentials yet.</div>'}</div><div><h3>${item.id?"Edit entry":"Add entry"}</h3>${credentialForm(item)}</div></div>`;
  }
  function cvEntries(types) { return profile.experiences.filter((item)=>types.includes(item.type)); }
  function cvSection(title, body) { return body ? `<section><h2>${safe(title)}</h2>${body}</section>` : ""; }
  function entryHtml(item) { return `<article><h3>${safe(item.title)}${item.organisation?` <span>| ${safe(item.organisation)}</span>`:""}</h3><p>${safe([item.startDate,item.currentlyActive?"Present":item.endDate].filter(Boolean).join(" - "))}</p>${item.summary?`<p>${safe(item.summary)}</p>`:""}${(item.responsibilities||[]).length?`<ul>${item.responsibilities.map((value)=>`<li>${safe(value)}</li>`).join("")}</ul>`:""}${item.evidenceUrl?`<p><a href="${safe(item.evidenceUrl)}">${safe(item.evidenceUrl)}</a></p>`:""}</article>`; }
  function credentialHtml(item) { return `<article><h3>${safe(item.title)}${item.issuer?` <span>| ${safe(item.issuer)}</span>`:""}</h3>${item.date?`<p>${safe(item.date)}</p>`:""}${item.description?`<p>${safe(item.description)}</p>`:""}${item.evidenceUrl?`<p><a href="${safe(item.evidenceUrl)}">${safe(item.evidenceUrl)}</a></p>`:""}</article>`; }
  function cvDocument() {
    const sections=profile.cvSections;
    const experience=cvEntries(["internship","employment"]),research=cvEntries(["research"]),projects=cvEntries(["university-project","personal-project"]),volunteering=cvEntries(["volunteering","leadership"]);
    const awards=profile.credentials.filter((item)=>["award","competition","scholarship","academic-achievement"].includes(item.category));const credentials=profile.credentials.filter((item)=>["certification","online-course","language-credential"].includes(item.category));
    return `<article id="candidateCvDocument" class="candidate-cv-document"><header><h1>${safe(profile.fullName)}</h1><p>${safe([profile.programme,profile.university,profile.academicStage,profile.graduationYear].filter(Boolean).join(" | "))}</p></header>${cvSection("Candidate Summary",profile.careerSummary?`<p>${safe(profile.careerSummary)}</p>`:"")}${cvSection("Skills",profile.skills.length?`<p>${safe(profile.skills.join(" | "))}</p>`:"")}${cvSection("Tools and Technologies",profile.tools.length?`<p>${safe(profile.tools.join(" | "))}</p>`:"")}${cvSection("Languages",profile.languages.length?`<p>${safe(profile.languages.join(" | "))}</p>`:"")}${cvSection("Experience",sections.experience?experience.map(entryHtml).join(""):"")}${cvSection("Research",sections.research?research.map(entryHtml).join(""):"")}${cvSection("Projects",sections.projects?projects.map(entryHtml).join(""):"")}${cvSection("Volunteering and Leadership",sections.volunteering?volunteering.map(entryHtml).join(""):"")}${cvSection("Awards and Achievements",sections.awards?awards.map(credentialHtml).join(""):"")}${cvSection("Certifications and Credentials",sections.credentials?credentials.map(credentialHtml).join(""):"")}</article>`;
  }
  function renderCv(target) {
    target.innerHTML=`<div class="cv-export-toolbar"><div><h3>CV Preview</h3><p class="panel-note">Choose optional sections for the preview and both exports.</p></div><div class="cv-section-options">${[["experience","Experience"],["research","Research"],["projects","Projects"],["volunteering","Volunteering & leadership"],["awards","Awards"],["credentials","Credentials"]].map(([key,label])=>`<label><input data-cv-section="${key}" type="checkbox"${profile.cvSections[key]!==false?" checked":""}> ${label}</label>`).join("")}</div><div class="compact-actions-row"><button class="secondary-action" data-print-cv type="button">Print / Save as PDF</button><button class="primary-action" data-export-docx type="button">Export DOCX</button></div></div>${cvDocument()}`;
  }
  function renderTab() { const target=root()?.querySelector("[data-profile-tab-content]");if(!target||!profile)return;if(activeTab==="basic")renderBasic(target);if(activeTab==="experience")renderExperience(target);if(activeTab==="credentials")renderCredentials(target);if(activeTab==="cv")renderCv(target); }
  async function loadProfile(force = false, externalSignal = null) {
    if (profile && !force) return profile;
    let signal;
    if (externalSignal) {
      signal = externalSignal;
    } else {
      loadController?.abort();
      loadController = new AbortController();
      signal = loadController.signal;
    }
    const activeController = loadController;
    const payload = await request("/api/candidate/profile", { signal });
    if (signal.aborted || (activeController && loadController !== activeController)) {
      const abortErr = new Error("signal is aborted without reason");
      abortErr.name = "AbortError";
      throw abortErr;
    }
    profile = payload.profile;
    return profile;
  }
  function formObject(form) { return Object.fromEntries(new FormData(form).entries()); }
  async function saveBasic(form) {
    if(saving)return;saving=true;status("Saving...","");const raw=formObject(form);
    const body={...raw,careerFields:split(raw.careerFields),preferredIndustries:split(raw.preferredIndustries),preferredLocations:split(raw.preferredLocations),skills:split(raw.skills),tools:split(raw.tools),languages:split(raw.languages),publicEmployerProfile:form.elements.publicEmployerProfile.checked,publicSalaryGoal:form.elements.publicSalaryGoal.checked};
    try{profile=(await request("/api/candidate/profile",{method:"PATCH",body:JSON.stringify(body)})).profile;status("Saved to the server-backed profile.","success");shell();status("Saved to the server-backed profile.","success");}catch(error){status(error.message,"error");}finally{saving=false;}
  }
  async function saveExperience(form) { if(saving)return;saving=true;status("Saving experience...","");const raw=formObject(form);const item={...raw,currentlyActive:form.elements.currentlyActive.checked,responsibilities:split(raw.responsibilities),skills:split(raw.skills),tools:split(raw.tools),outcomes:split(raw.outcomes)};delete item.id;try{const path=editingExperience?`/api/candidate/profile/experiences/${encodeURIComponent(editingExperience)}`:"/api/candidate/profile/experiences";profile=(await request(path,{method:editingExperience?"PATCH":"POST",body:JSON.stringify(item)})).profile;editingExperience="";renderTab();status("Experience saved.","success");}catch(error){status(error.message,"error");}finally{saving=false;} }
  async function saveCredential(form) { if(saving)return;saving=true;status("Saving credential...","");const item=formObject(form);delete item.id;try{const path=editingCredential?`/api/candidate/profile/credentials/${encodeURIComponent(editingCredential)}`:"/api/candidate/profile/credentials";profile=(await request(path,{method:editingCredential?"PATCH":"POST",body:JSON.stringify(item)})).profile;editingCredential="";renderTab();status("Award or credential saved.","success");}catch(error){status(error.message,"error");}finally{saving=false;} }
  async function remove(kind,id) { if(saving)return;saving=true;status("Deleting...","");try{profile=(await request(`/api/candidate/profile/${kind}/${encodeURIComponent(id)}`,{method:"DELETE"})).profile;renderTab();status("Entry deleted.","success");}catch(error){status(error.message,"error");}finally{saving=false;} }
  async function exportDocx() { if(exporting)return;exporting=true;status("Preparing editable DOCX...","");const button=root().querySelector("[data-export-docx]");button.disabled=true;try{const response=await fetch("/api/candidate/profile/docx",{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify({sections:profile.cvSections})});if(!response.ok){const payload=await response.json().catch(()=>({}));throw Error(payload.message||"DOCX export failed.");}const blob=await response.blob();const link=document.createElement("a");link.href=URL.createObjectURL(blob);link.download=`${profile.fullName.replace(/[^a-z0-9]+/gi,"-").replace(/^-|-$/g,"")}-CV.docx`;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);status("Editable DOCX export is ready.","success");}catch(error){status(error.message,"error");}finally{exporting=false;button.disabled=false;} }
  async function renderCandidateModule(module) {
    await base.renderCandidateModule?.(module);const node=root();if(!node)return;node.classList.toggle("module-hidden",module!=="profile-cv");if(module!=="profile-cv"){loadController?.abort();return;}
    if(!profile){node.innerHTML='<div class="empty-state">Loading server-backed Candidate profile...</div>';}
    loadController?.abort();const controller=new AbortController();loadController=controller;const signal=controller.signal;
    try{
      await loadProfile(true,signal);
      if(signal.aborted||loadController!==controller)return;
      shell();
    }catch(error){
      const isCancelled=signal.aborted||loadController!==controller||error?.name==="AbortError"||error?.message==="signal is aborted without reason"||(error?.message&&error.message.includes("aborted"));
      if(isCancelled)return;
      node.innerHTML=`<div class="empty-state"><p>The Candidate profile could not be loaded. Please check your connection and try again.</p><button class="secondary-action" data-retry-profile type="button">Retry</button></div>`;
    }
  }
  document.addEventListener("click",(event)=>{
    const tab=event.target.closest("[data-profile-tab]");if(tab){activeTab=tab.dataset.profileTab;sessionStorage.setItem("careeros.candidate.profile-tab",activeTab);shell();return;}
    const editExperience=event.target.closest("[data-edit-experience]");if(editExperience){editingExperience=editExperience.dataset.editExperience;renderTab();return;}
    const editCredential=event.target.closest("[data-edit-credential]");if(editCredential){editingCredential=editCredential.dataset.editCredential;renderTab();return;}
    if(event.target.closest("[data-cancel-experience]")){editingExperience="";renderTab();return;}if(event.target.closest("[data-cancel-credential]")){editingCredential="";renderTab();return;}
    const deleteExperience=event.target.closest("[data-delete-experience]");if(deleteExperience){remove("experiences",deleteExperience.dataset.deleteExperience);return;}
    const deleteCredential=event.target.closest("[data-delete-credential]");if(deleteCredential){remove("credentials",deleteCredential.dataset.deleteCredential);return;}
    if(event.target.closest("[data-print-cv]")){document.body.classList.add("printing-candidate-cv");window.print();return;}
    if(event.target.closest("[data-export-docx]")){exportDocx();return;}
    if(event.target.closest("[data-retry-profile]")){renderCandidateModule("profile-cv");}
  });
  document.addEventListener("submit",(event)=>{if(event.target.matches("[data-basic-profile-form]")){event.preventDefault();saveBasic(event.target);}if(event.target.matches("[data-experience-form]")){event.preventDefault();saveExperience(event.target);}if(event.target.matches("[data-credential-form]")){event.preventDefault();saveCredential(event.target);}});
  document.addEventListener("change",(event)=>{if(event.target.matches("[data-cv-section]")){profile.cvSections[event.target.dataset.cvSection]=event.target.checked;renderCv(root().querySelector("[data-profile-tab-content]"));}});
  window.addEventListener("afterprint",()=>document.body.classList.remove("printing-candidate-cv"));
  window.CareerOSCandidateProfile={getProfile:()=>profile,getCvSnapshot:async()=>{await loadProfile();return{candidateId:profile.candidateId,profileVersion:profile.version,name:profile.fullName,university:profile.university,programme:profile.programme,studyLevel:profile.studyLevel,studyStage:profile.academicStage,graduationYear:profile.graduationYear,careerSummary:profile.careerSummary,skills:[...profile.skills],tools:[...profile.tools],languages:[...profile.languages],careerInterests:[...profile.careerFields],workPreferences:[profile.workMode,...profile.preferredLocations].filter(Boolean),experience:structuredClone(profile.experiences.filter((item)=>["internship","employment"].includes(item.type))),projects:structuredClone(profile.experiences.filter((item)=>item.type.includes("project"))),research:structuredClone(profile.experiences.filter((item)=>item.type==="research")),volunteering:structuredClone(profile.experiences.filter((item)=>["volunteering","leadership"].includes(item.type))),credentials:structuredClone(profile.credentials),cvSections:{...profile.cvSections},submittedAt:new Date().toISOString()};}};
  window.CareerOSWorkflows={...base,renderCandidateModule};
})();
