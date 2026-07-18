(() => {
  "use strict";
  const safe = (value) => String(value ?? "").replace(/[&<>\"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "\"":"&quot;", "'":"&#39;" }[char]));
  const employerLabels = {
    applications: ["Candidate Applications & Messages", "Review submitted CV snapshots, continue company-specific conversations, and record human decisions."],
    "talent-discovery": ["Talent Discovery", "Explore only fictional Candidates who enabled a public employer profile."],
    "university-partnerships": ["University Partnerships & Co-op", "Inspect verified UCSI, APU, and UTP relationship evidence without inventing partnerships."],
  };
  function employerRoot() {
    const view = document.querySelector("#view-employer");
    if (!view) return null;
    let root = view.querySelector("#connectedEmployerWorkspace");
    if (!root) { root = document.createElement("div"); root.id = "connectedEmployerWorkspace"; view.append(root); }
    return root;
  }
  function renderEmployer(module = "applications") {
    const root = employerRoot(); if (!root) return;
    const proof = document.querySelector("#employerProofView");
    if (proof) proof.classList.toggle("module-hidden", module !== "talent-discovery");
    const [title, note] = employerLabels[module] || employerLabels.applications;
    root.innerHTML = `<section class="panel connected-module"><div class="section-title"><div><p class="eyebrow">Demo Employer Operations Workspace</p><h2>${safe(title)}</h2><p class="panel-note">${safe(note)}</p></div></div><p class="prototype-disclaimer">For product demonstration, applications and messages for multiple companies are shown in one Employer workspace. A production version would isolate each company in its own authenticated account.</p><div id="connectedEmployerModuleContent" data-employer-module="${safe(module)}"></div></section>`;
    window.CareerOSWorkflows?.renderEmployerModule?.(module, root.querySelector("#connectedEmployerModuleContent"));
  }
  function renderCandidate(module) {
    document.body.dataset.candidateModule = module || "profile-cv";
    window.CareerOSWorkflows?.renderCandidateModule?.(module);
  }
  window.CareerOSConnectedPortals = { renderCandidate, renderEmployer };
})();
