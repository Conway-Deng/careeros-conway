// Role-specific module navigation. It only changes view visibility; guidance data remains shared.
(function () {
  const key = "careeros.module-navigation.v1";
  const modules = {
    candidate: [["dashboard", "DB", "Dashboard"], ["services", "CS", "Career Services"], ["requests", "RQ", "My Guidance Requests"], ["planner", "CP", "Course Planner"], ["recommendations", "AR", "Advisor Recommendations"], ["pathways", "PX", "Pathway Examples"], ["profile", "PE", "Profile & Evidence"]],
    university: [["overview", "OV", "Overview"], ["inbox", "GI", "Guidance Inbox"], ["profiles", "SP", "Student Profiles"], ["recommendations", "SR", "Student Recommendations"], ["outcomes", "DO", "Development & Outcomes"], ["pathways", "GP", "Graduate Pathway Library"], ["analysis", "AI", "AI Analysis"], ["settings", "ST", "University Settings"]],
  };
  const defaults = { candidate: "dashboard", university: "overview" };
  let currentPortal = "";
  function read() { try { return { ...defaults, ...JSON.parse(sessionStorage.getItem(key) || "{}")} } catch { return { ...defaults }; } }
  function write(value) { sessionStorage.setItem(key, JSON.stringify(value)); }
  function active(portal) { return read()[portal] || defaults[portal]; }
  function select(portal, module) { const state = read(); state[portal] = modules[portal].some(([id]) => id === module) ? module : defaults[portal]; write(state); apply(portal); sync(); history.replaceState(null, "", `#${portal}/${state[portal]}`); }
  function setHidden(selector, hidden) { document.querySelectorAll(selector).forEach((node) => node.classList.toggle("module-hidden", hidden)); }
  function applyCandidate(module) {
    const map = {
      dashboard: ["#careerPathNavigator", "#careerTrajectoryCoach"], services: ["#candidateCareerServices"], requests: ["#candidateCareerServices"], planner: ["#candidateCourseCareerPlanner"], recommendations: ["#candidateUniversityRecommendations"], pathways: ["#candidateCareerServices"], profile: ["#careerNavigatorProfilePanel", "#livingPortfolioPanel"],
    };
    ["#careerPathNavigator", "#careerTrajectoryCoach", "#candidateCareerServices", "#candidateCourseCareerPlanner", "#candidateUniversityRecommendations", "#careerNavigatorProfilePanel", "#livingPortfolioPanel"].forEach((selector) => setHidden(selector, !(map[module] || []).includes(selector)));
    const tab = { services: "new", requests: "requests", recommendations: "recommendations", planner: "analysis", pathways: "recommendations" }[module];
    const button = tab && document.querySelector(`[data-guidance-tab="${tab}"]`); if (button) button.click();
  }
  function applyUniversity(module) {
    const root = document.querySelector("#universityGuidanceApp"); if (!root) return;
    const groups = {
      overview: ".impact-flow-panel, .university-overview-panel", inbox: "#guidanceInboxPanel", profiles: ".university-student-browser", recommendations: ".university-student-browser", outcomes: "#guidanceInboxPanel", pathways: "#guidanceInboxPanel", analysis: ".university-student-browser", settings: ".university-settings-panel",
    };
    root.querySelectorAll(":scope > section").forEach((section) => section.classList.add("module-hidden"));
    root.querySelectorAll(groups[module] || groups.overview).forEach((section) => section.classList.remove("module-hidden"));
  }
  function apply(portal) { if (portal === "candidate") applyCandidate(active(portal)); if (portal === "university") applyUniversity(active(portal)); }
  function sync(portal = currentPortal) {
    if (!portal) portal = document.body.classList.contains("portal-candidate") ? "candidate" : document.body.classList.contains("portal-university") ? "university" : "";
    currentPortal = portal || currentPortal; const stack = document.querySelector(".nav-stack");
    if (!stack || !modules[portal]) return;
    stack.innerHTML = modules[portal].map(([id, icon, label]) => `<button class="nav-item${active(portal) === id ? " is-active" : ""}" data-module-nav="${id}" type="button" aria-current="${active(portal) === id ? "page" : "false"}"><span>${icon}</span><strong>${label}</strong>${id === "inbox" ? '<em class="module-badge" id="guidanceInboxBadge"></em>' : ""}</button>`).join("");
    const guidance = window.CareerOSGuidance?.getState?.(); const badge = document.querySelector("#guidanceInboxBadge"); if (badge && guidance) badge.textContent = String((guidance.consultations || []).filter((item) => ["Submitted", "Candidate action required"].includes(item.status)).length || "");
    apply(portal);
  }
  document.addEventListener("click", (event) => { const button = event.target.closest("[data-module-nav]"); if (!button) return; if (modules[currentPortal]) select(currentPortal, button.dataset.moduleNav); });
  window.addEventListener("hashchange", () => { const match = location.hash.match(/^#(candidate|university)\/([a-z-]+)$/); if (match) select(match[1], match[2]); });
  window.CareerOSModuleNavigation = { sync, select };
  document.addEventListener("DOMContentLoaded", () => { const match = location.hash.match(/^#(candidate|university)\/([a-z-]+)$/); if (match) select(match[1], match[2]); else sync(); });
}());
