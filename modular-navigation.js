// Role-specific module navigation. It only changes view visibility; guidance data remains shared.
(function () {
  const key = "careeros.module-navigation.v1";
  const modules = {
    candidate: [["dashboard", "DB", "Dashboard"], ["services", "CS", "Career Services"], ["requests", "RQ", "My Guidance Requests"], ["planner", "CP", "Course Planner"], ["recommendations", "AR", "Advisor Recommendations"], ["pathways", "PX", "Pathway Examples"], ["profile", "PE", "Profile & Evidence"]],
    university: [["guidance-inbox", "GI", "Guidance Inbox"], ["student-records", "SR", "Student Records"], ["internship-opportunities", "IO", "Internship Opportunities"]],
  };
  const defaults = { candidate: "dashboard", university: "guidance-inbox" };
  const universityAliases = { overview: "guidance-inbox", inbox: "guidance-inbox", profiles: "student-records", recommendations: "student-records", outcomes: "student-records", pathways: "student-records", analysis: "student-records", settings: "student-records" };
  let currentPortal = "";
  function read() { try { return { ...defaults, ...JSON.parse(sessionStorage.getItem(key) || "{}")} } catch { return { ...defaults }; } }
  function write(value) { sessionStorage.setItem(key, JSON.stringify(value)); }
  function normalize(portal, module) { const value = portal === "university" ? universityAliases[module] || module : module; return modules[portal]?.some(([id]) => id === value) ? value : defaults[portal]; }
  function active(portal) { return normalize(portal, read()[portal]); }
  function select(portal, module) { const state = read(); state[portal] = normalize(portal, module); write(state); apply(portal); sync(); history.replaceState(null, "", `#${portal}/${state[portal]}`); }
  function setHidden(selector, hidden) { document.querySelectorAll(selector).forEach((node) => node.classList.toggle("module-hidden", hidden)); }
  function applyCandidate(module) {
    const map = {
      dashboard: ["#careerPathNavigator", "#careerTrajectoryCoach"], services: ["#candidateCareerServices"], requests: ["#candidateCareerServices"], planner: ["#candidateCourseCareerPlanner"], recommendations: ["#candidateUniversityRecommendations"], pathways: ["#candidateCareerServices"], profile: ["#careerNavigatorProfilePanel", "#livingPortfolioPanel"],
    };
    ["#careerPathNavigator", "#careerTrajectoryCoach", "#candidateCareerServices", "#candidateCourseCareerPlanner", "#candidateUniversityRecommendations", "#careerNavigatorProfilePanel", "#livingPortfolioPanel"].forEach((selector) => setHidden(selector, !(map[module] || []).includes(selector)));
    const tab = { services: "new", requests: "requests", recommendations: "recommendations", planner: "analysis", pathways: "recommendations" }[module];
    const button = tab && document.querySelector(`[data-guidance-tab="${tab}"]`); if (button) button.click();
  }
  function applyUniversity() { window.CareerOSGuidance?.renderUniversity?.(); }
  function apply(portal) { if (portal === "candidate") applyCandidate(active(portal)); if (portal === "university") applyUniversity(active(portal)); }
  function sync(portal = currentPortal) {
    if (!portal) portal = document.body.classList.contains("portal-candidate") ? "candidate" : document.body.classList.contains("portal-university") ? "university" : "";
    currentPortal = portal || currentPortal; const stack = document.querySelector(".nav-stack");
    if (!stack || !modules[portal]) return;
    if (portal === "university" && !/^#university\/(guidance-inbox|student-records|internship-opportunities)$/.test(location.hash)) history.replaceState(null, "", `#university/${active(portal)}`);
    stack.innerHTML = `${portal === "university" ? `<button class="university-module-menu-toggle" data-university-module-menu type="button" aria-expanded="false">${active(portal).replace(/-/g, " ")}</button>` : ""}${modules[portal].map(([id, icon, label]) => `<button class="nav-item${active(portal) === id ? " is-active" : ""}" data-module-nav="${id}" type="button" aria-current="${active(portal) === id ? "page" : "false"}"><span>${icon}</span><strong>${label}</strong>${id === "guidance-inbox" ? '<em class="module-badge" id="guidanceInboxBadge"></em>' : ""}</button>`).join("")}`;
    const guidance = window.CareerOSGuidance?.getState?.(); const badge = document.querySelector("#guidanceInboxBadge"); if (badge && guidance) badge.textContent = String((guidance.consultations || []).filter((item) => ["Submitted", "Candidate action required"].includes(item.status)).length || "");
    apply(portal);
  }
  document.addEventListener("click", (event) => { const menu = event.target.closest("[data-university-module-menu]"); if (menu) { const open = document.body.classList.toggle("university-module-menu-open"); menu.setAttribute("aria-expanded", String(open)); return; } const button = event.target.closest("[data-module-nav]"); if (!button) return; document.body.classList.remove("university-module-menu-open"); if (modules[currentPortal]) select(currentPortal, button.dataset.moduleNav); });
  window.addEventListener("hashchange", () => { const match = location.hash.match(/^#(candidate|university)\/([a-z-]+)$/); if (match) select(match[1], match[2]); });
  window.CareerOSModuleNavigation = { sync, select, active };
  document.addEventListener("DOMContentLoaded", () => { const match = location.hash.match(/^#(candidate|university)\/([a-z-]+)$/); if (match) select(match[1], match[2]); else sync(); });
}());
