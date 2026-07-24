(() => {
  "use strict";
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", "\"":"&quot;", "'":"&#39;" }[char]));
  const employerLabels = {
    applications:["Candidate Applications & Messages", "Review applications and enquiries, continue conversations, and record human decisions."],
    "talent-discovery":["Talent Discovery", "Explore only fictional Candidates who enabled a public employer profile."],
    "university-partnerships":["University Partnerships & Co-op", "Coordinate internship needs, student referrals and university-employer conversations."],
  };

  function employerRoot() {
    const view = document.querySelector("#view-employer");
    if (!view) return null;
    let root = view.querySelector("#connectedEmployerWorkspace");
    if (!root) {
      root = document.createElement("div");
      root.id = "connectedEmployerWorkspace";
      view.append(root);
    }
    return root;
  }

  function renderEmployer(module = "applications") {
    const root = employerRoot();
    if (!root) return;
    const previousContent = root.dataset.employerModule === module ? root.querySelector("#connectedEmployerModuleContent")?.innerHTML || "" : "";
    const proof = document.querySelector("#employerProofView");
    if (proof) proof.classList.toggle("module-hidden", module !== "talent-discovery");
    const [title, note] = employerLabels[module] || employerLabels.applications;
    const aggregateNote = module === "university-partnerships" ? "" : '<p class="panel-note">Demo employer workspace - applications and enquiries from multiple companies are combined here.</p>';
    root.innerHTML = `<section class="panel connected-module"><div class="section-title"><div><p class="eyebrow">Demo Employer Operations Workspace</p><h2>${safe(title)}</h2><p class="panel-note">${safe(note)}</p></div></div>${aggregateNote}<div id="connectedEmployerModuleContent" data-employer-module="${safe(module)}"></div></section>`;
    root.dataset.employerModule = module;
    const content = root.querySelector("#connectedEmployerModuleContent");
    if (previousContent) content.innerHTML = previousContent;
    window.CareerOSWorkflows?.renderEmployerModule?.(module, content);
  }

  function renderCandidate(module) {
    document.body.dataset.candidateModule = module || "profile-cv";
    window.CareerOSWorkflows?.renderCandidateModule?.(module);
  }

  window.CareerOSConnectedPortals = { renderCandidate, renderEmployer };
})();
