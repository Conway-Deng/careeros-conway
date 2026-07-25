// Role-specific module navigation. It only changes view visibility; guidance data remains shared.
(function () {
  const key = "careeros.module-navigation.v1";
  const modules = {
    candidate: [["profile-cv", "PC", "Profile & CV"], ["marketplace", "CM", "Career Marketplace"], ["career-coach", "AI", "AI Life & Career Coach"], ["career-services", "CS", "Consultation"], ["course-planner", "CP", "Course Planner"]],
    employer: [["applications", "AM", "Candidate Applications & Messages"], ["talent-discovery", "TD", "Talent Discovery"], ["university-partnerships", "UP", "University Partnerships & Co-op"]],
    university: [["guidance-inbox", "SS", "Student Support Inbox"], ["student-records", "SR", "Student Records"], ["internship-opportunities", "IO", "Internship Opportunities"], ["pathway-insights", "PI", "Pathway Insights"]],
  };
  const defaults = { candidate: "profile-cv", employer: "applications", university: "guidance-inbox" };
  const candidateAliases = { dashboard: "profile-cv", profile: "profile-cv", services: "career-services", requests: "career-services", consultation: "career-services", recommendations: "career-services", pathways: "career-coach", planner: "course-planner" };
  const universityAliases = { overview: "guidance-inbox", inbox: "guidance-inbox", profiles: "student-records", recommendations: "student-records", outcomes: "pathway-insights", pathways: "pathway-insights", analysis: "pathway-insights", intelligence: "pathway-insights", settings: "student-records" };
  let currentPortal = "";
  function read() { try { return { ...defaults, ...JSON.parse(sessionStorage.getItem(key) || "{}")} } catch { return { ...defaults }; } }
  function write(value) { sessionStorage.setItem(key, JSON.stringify(value)); }
  function normalize(portal, module) { const value = portal === "university" ? universityAliases[module] || module : portal === "candidate" ? candidateAliases[module] || module : module; return modules[portal]?.some(([id]) => id === value) ? value : defaults[portal]; }
  function active(portal) { return normalize(portal, read()[portal]); }
  function select(portal, module, historyMode = "replace") { window.CareerOSActivatePortalRoute?.(portal);currentPortal=portal;const state = read(); state[portal] = normalize(portal, module); write(state); apply(portal); sync(); const nextHash=`#${portal}/${state[portal]}`;if(location.hash!==nextHash){if(historyMode==="push")history.pushState(null,"",nextHash);else history.replaceState(null,"",nextHash);} }
  function setHidden(selector, hidden) { document.querySelectorAll(selector).forEach((node) => node.classList.toggle("module-hidden", hidden)); }
  function applyCandidate(module) {
    const map = {
      "profile-cv": ["#candidateProfileWorkspace"], "career-coach": ["#careerTrajectoryCoach"], "career-services": ["#candidateCareerServices"], "course-planner": ["#candidateCourseCareerPlanner"],
    };
    const requestedView = module === "marketplace" ? "marketplace" : "student";
    const requestedPanel = document.querySelector(`#view-${requestedView}`);
    if (requestedPanel && !requestedPanel.classList.contains("is-active")) window.CareerOSSetView?.(requestedView);
    ["#careerTrajectoryCoach", "#candidateCareerServices", "#candidateCourseCareerPlanner", "#candidateUniversityRecommendations", "#careerNavigatorProfilePanel", "#livingPortfolioPanel", "#candidateProfileWorkspace"].forEach((selector) => setHidden(selector, !(map[module] || []).includes(selector)));
    window.CareerOSConnectedPortals?.renderCandidate?.(module);
    void window.CareerOSCandidateProfile?.activateRoute?.(module);
    void window.CareerOSCandidateAiCoach?.activateRoute?.(module);
  }
  function applyEmployer(module) { window.CareerOSConnectedPortals?.renderEmployer?.(module); }
  function applyUniversity() { window.CareerOSGuidance?.renderUniversity?.(); }
  function apply(portal) { if (portal === "candidate") applyCandidate(active(portal)); if (portal === "employer") applyEmployer(active(portal)); if (portal === "university") applyUniversity(active(portal)); }
  function sync(portal = currentPortal) {
    if (!portal) portal = document.body.classList.contains("portal-candidate") ? "candidate" : document.body.classList.contains("portal-university") ? "university" : "";
    currentPortal = portal || currentPortal; const stack = document.querySelector(".nav-stack");
    if (!stack || !modules[portal]) return;
    const routePattern = { candidate: /^#candidate\/(profile-cv|marketplace|career-coach|career-services|course-planner)$/, employer: /^#employer\/(applications|talent-discovery|university-partnerships)$/, university: /^#university\/(guidance-inbox|student-records|internship-opportunities|pathway-insights)$/ }[portal];
    if (routePattern && !routePattern.test(location.hash)) history.replaceState(null, "", `#${portal}/${active(portal)}`);
    stack.innerHTML = `${portal ? `<button class="university-module-menu-toggle" data-university-module-menu type="button" aria-expanded="false">${active(portal).replace(/-/g, " ")}</button>` : ""}${modules[portal].map(([id, icon, label]) => `<button class="nav-item${active(portal) === id ? " is-active" : ""}" data-module-nav="${id}" type="button" aria-current="${active(portal) === id ? "page" : "false"}"><span>${icon}</span><strong>${label}</strong>${id === "guidance-inbox" ? '<em class="module-badge is-hidden" id="guidanceInboxBadge"></em>' : ""}</button>`).join("")}`;
    const guidance = window.CareerOSGuidance?.getState?.();
    const badge = document.querySelector("#guidanceInboxBadge");
    if (badge) {
      const unreadCount = (guidance?.consultations || []).filter((item) => ["Submitted", "Candidate action required"].includes(item.status)).length;
      if (unreadCount > 0) {
        badge.textContent = String(unreadCount);
        badge.setAttribute("aria-label", `${unreadCount} unread request${unreadCount === 1 ? "" : "s"}`);
        badge.classList.remove("is-hidden");
      } else {
        badge.textContent = "";
        badge.removeAttribute("aria-label");
        badge.classList.add("is-hidden");
      }
    }
    apply(portal);
  }
  document.addEventListener("click", (event) => { const menu = event.target.closest("[data-university-module-menu]"); if (menu) { const open = document.body.classList.toggle("university-module-menu-open"); menu.setAttribute("aria-expanded", String(open)); return; } const button = event.target.closest("[data-module-nav]"); if (!button) return; document.body.classList.remove("university-module-menu-open"); if (modules[currentPortal]) select(currentPortal, button.dataset.moduleNav, "push"); });
  window.addEventListener("hashchange", () => { const match = location.hash.match(/^#(candidate|employer|university)\/([a-z-]+)$/); if (match) select(match[1], match[2]); });
  window.CareerOSModuleNavigation = { sync, select, active };
  function initNav() { const match = location.hash.match(/^#(candidate|employer|university)\/([a-z-]+)$/); if (match) select(match[1], match[2]); else sync(); }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", initNav); } else { initNav(); }
}());
