(() => {
  "use strict";
  const headers = { "x-careeros-demo-role":"candidate", "x-careeros-demo-id":"demo-ucsi-aisha-rahman" };
  const tabs = [["basic","Basic Information"],["skills","Skills & Tools"],["experience","Experience & Research"],["credentials","Awards & Credentials"],["cv","CV Preview & Export"]];
  const workflowRegistry = window.CareerOSWorkflows || (window.CareerOSWorkflows = {});
  const base = { ...workflowRegistry };
  const skillCategories = window.CAREEROS_CANDIDATE_SKILL_CATEGORIES || [];
  const skillCatalog = window.CAREEROS_CANDIDATE_SKILLS_CATALOG || [];
  const skillProficiencies = window.CAREEROS_SKILL_PROFICIENCIES || [];
  const languageProficiencies = window.CAREEROS_LANGUAGE_PROFICIENCIES || [];
  const searchSkills = window.searchCandidateSkills || (() => []);
  const findSkill = window.findCandidateSkill || (() => null);
  const categoryLabels = Object.fromEntries(skillCategories.map((item) => [item.id, item.label]));
  const skillLevelLabels = Object.fromEntries(skillProficiencies.map((item) => [item.id, item.label]));
  const languageLevelLabels = Object.fromEntries(languageProficiencies.map((item) => [item.id, item.label]));
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[char]));
  const split = (value) => String(value || "").split(/[\n,]/).map((item) => item.trim()).filter(Boolean);
  let profile = null;
  let profileLoadPromise = null;
  let profileRenderVersion = 0;
  let activeTab = sessionStorage.getItem("careeros.candidate.profile-tab") || "basic";
  let loadController = null;
  let saving = false;
  let loadingDemo = false;
  let exporting = false;
  let editingExperience = "";
  let editingCredential = "";
  let draftProfile = null;
  let draftSource = "";
  let editingSkillId = "";
  let editingLanguageId = "";
  let selectedCatalogSkillId = "";
  let customSkillEditor = false;
  let skillSearchQuery = "";
  let skillCategoryFilter = "";
  let skillSearchTimer = null;

  const MONTHS = [
    { value: "01", label: "January" },
    { value: "02", label: "February" },
    { value: "03", label: "March" },
    { value: "04", label: "April" },
    { value: "05", label: "May" },
    { value: "06", label: "June" },
    { value: "07", label: "July" },
    { value: "08", label: "August" },
    { value: "09", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" }
  ];

  function getYearOptions() {
    const currentYear = new Date().getFullYear();
    const startYear = 1990;
    const endYear = currentYear + 20; // 2046
    const years = [];
    for (let y = endYear; y >= startYear; y--) {
      years.push(y);
    }
    return years;
  }

  function blankProfile(source) {
    return {
      ...source, savedByUser:false, profileSource:"user", fictionalDemo:false,
      fullName:"", university:"", universityId:"", programme:"", studyLevel:"",
      academicStage:"", graduationYear:"", age:"", careerFields:[],
      preferredIndustries:[], preferredLocations:[], workMode:"",
      internshipAvailability:"", skillInventory:[], skills:[], tools:[], languages:[],
      careerSummary:"", salaryGoal:"", publicSalaryGoal:false,
      publicEmployerProfile:false, experiences:[], credentials:[]
    };
  }

  function getEffectiveProfile() {
    if (!profile) return null;
    if (draftProfile) return draftProfile;
    return profile.savedByUser === true ? profile : blankProfile(profile);
  }

  function profileStateLabel() {
    if (draftProfile) return "Unsaved changes";
    return profile?.savedByUser === true ? "Saved" : "Not saved";
  }

  function profileHeaderNote() {
    if (draftSource === "demo") return '<span class="demo-badge">Fictional demo data loaded</span> Review or edit the sample. It will not be saved until you choose Save Profile.';
    if (profile?.savedByUser === true && profile.profileSource === "demo") return '<span class="demo-badge">Fictional demo data loaded</span> This deliberately saved Demo Profile is stored in your server-backed profile.';
    if (profile?.savedByUser === true) return "Your server-backed Candidate Profile is ready to review or edit.";
    return "Complete your profile or load fictional demo data to explore CareerOS.";
  }

  function getUniversityList() {
    const catalog = window.CAREEROS_UNIVERSITY_CATALOGS || [];
    const pinnedIds = ["apu", "ucsi", "utp"];
    const pinned = [];
    const rest = [];
    for (const pid of pinnedIds) {
      const found = catalog.find(item => item.id === pid);
      if (found) pinned.push(found);
    }
    for (const item of catalog) {
      if (!pinnedIds.includes(item.id)) {
        rest.push(item);
      }
    }
    rest.sort((a, b) => a.university.localeCompare(b.university));
    return { pinned, rest };
  }

  function renderCustomDatePicker(name, value = "", disabled = false) {
    let selectMonth = "";
    let selectYear = "";
    if (value && value.includes("-")) {
      const parts = value.split("-");
      selectYear = parts[0];
      selectMonth = parts[1];
    }
    const years = getYearOptions();
    const monthSelect = `<select data-date-select="${name}" data-date-type="month" ${disabled ? "disabled" : ""}>
      <option value="">Month</option>
      ${MONTHS.map(m => `<option value="${m.value}" ${m.value === selectMonth ? "selected" : ""}>${m.label}</option>`).join("")}
    </select>`;
    const yearSelect = `<select data-date-select="${name}" data-date-type="year" ${disabled ? "disabled" : ""}>
      <option value="">Year</option>
      ${years.map(y => `<option value="${y}" ${String(y) === String(selectYear) ? "selected" : ""}>${y}</option>`).join("")}
    </select>`;
    return `
      <div class="custom-date-grid">
        ${monthSelect}
        ${yearSelect}
      </div>
      <input type="hidden" name="${name}" id="hidden-date-${name}" value="${safe(value)}">
    `;
  }

  async function request(path, options = {}) {
    const operation = async () => {
      const response = await fetch(path, { ...options, headers:{"Content-Type":"application/json",...headers,...(options.headers||{})} });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) { const error=Error(payload.message || "The Candidate profile is unavailable.");error.code=payload.code||"";throw error; }
      return payload;
    };
    const method = (options.method || "GET").toUpperCase();
    const loader = window.CareerOSDataLoader;
    if (method === "GET" && typeof loader?.load === "function") {
      return loader.load(`candidate:${path}`, operation, { ttl:60000, force:options.force === true });
    }
    if (method === "GET") return operation();
    const payload = await operation();
    loader?.invalidate?.("candidate:/api/candidate/profile");
    if (path.endsWith("/complete-demo")) {
      ["candidate:", "university:", "employer:"].forEach((key) => loader?.invalidate?.(key));
    }
    return payload;
  }
  
  function root() {
    const view = document.querySelector("#view-student");
    if (!view) return null;
    let node = view.querySelector("#candidateProfileWorkspace");
    if (!node) {
      node = document.createElement("section");
      node.id = "candidateProfileWorkspace";
      node.className = "panel candidate-profile-workspace";
      const header = view.querySelector(".page-header");
      if (header?.after) header.after(node);
      else if (view.prepend) view.prepend(node);
      else view.append?.(node);
    }
    return node;
  }
  
  function status(message, tone = "") { const node=root()?.querySelector("[data-profile-status]");if(node){node.textContent=message;node.dataset.tone=tone;} }
  
  function shell() {
    const node = root(); if (!node) return;
    node.innerHTML = `<div class="section-title candidate-profile-heading"><div><p class="eyebrow">Profile & CV</p><h2>Candidate Profile</h2><p class="panel-note">${profileHeaderNote()}</p></div><div class="candidate-profile-header-actions"><span class="profile-save-state" data-profile-save-state>${safe(profileStateLabel())}</span><div class="compact-actions-row"><button class="primary-action" data-load-demo-profile type="button" ${loadingDemo?"disabled":""}>${loadingDemo?"Loading complete UCSI Demo...":"Load complete UCSI Demo"}</button></div></div></div>
      <div class="compact-actions-row connected-tabs" role="tablist">${tabs.map(([id,label])=>`<button class="${activeTab===id?"primary-action":"secondary-action"}" data-profile-tab="${id}" type="button" role="tab" aria-selected="${activeTab===id}">${label}</button>`).join("")}</div>
      <p class="save-message" data-profile-status role="status"></p><div data-profile-tab-content></div>`;
    renderTab();
  }
  
  function field(label, name, value = "", placeholder = "", type = "text", extra = "") { 
    return `<label>${label}<input name="${name}" type="${type}" value="${safe(value)}" placeholder="${safe(placeholder)}" ${extra}></label>`; 
  }
  
  function textarea(label, name, value = "", placeholder = ""){
    return `<label>${label}<textarea name="${name}" placeholder="${safe(placeholder)}">${safe(value)}</textarea></label>`;
  }
  
  const STUDY_LEVEL_OPTIONS = [
    "Secondary School",
    "Foundation / Pre-University",
    "Diploma",
    "Bachelor’s Degree",
    "Master’s Degree",
    "Doctorate / PhD",
    "Other"
  ];

  const ACADEMIC_STAGE_OPTIONS = [
    "Year 1",
    "Year 2",
    "Year 3",
    "Year 4+",
    "Final year",
    "Graduated"
  ];

  const WORK_MODE_OPTIONS = [
    "On-site",
    "Hybrid",
    "Remote",
    "Flexible / No preference"
  ];

  function selectField(label, name, value = "", options = []) {
    let normalized = String(value || "").trim();
    if (name === "studyLevel") {
      if (normalized === "Undergraduate") normalized = "Bachelor’s Degree";
      else if (normalized === "Postgraduate") normalized = "Master’s Degree";
      else if (normalized.includes("Pre-U") || normalized.includes("Foundation")) normalized = "Foundation / Pre-University";
      else if (normalized.includes("High")) normalized = "Secondary School";
    } else if (name === "academicStage") {
      if (normalized === "Year 4" || normalized === "Year 5") normalized = "Year 4+";
      else if (normalized.toLowerCase() === "final year") normalized = "Final year";
      else if (normalized.toLowerCase().includes("grad")) normalized = "Graduated";
    } else if (name === "workMode") {
      if (normalized.toLowerCase() === "onsite" || normalized.toLowerCase() === "in-office") normalized = "On-site";
      else if (normalized.toLowerCase() === "flexible" || normalized.toLowerCase() === "no preference") normalized = "Flexible / No preference";
    }

    const matchedOption = options.find(opt => opt.toLowerCase() === normalized.toLowerCase()) || options[0];
    return `<label>${label}<select name="${name}" class="profile-select">${optionsHtml}</select></label>`;
  }

  function renderBasic(target) {
    const eff = getEffectiveProfile();
    const comboboxHtml = `
      <div class="university-selector-container">
        <label for="universityInput">University</label>
        <div class="combobox-wrapper">
          <input type="text" id="universityInput" class="combobox-input" placeholder="Search or select your university" autocomplete="off" aria-autocomplete="list" aria-expanded="false" aria-controls="universityDropdown" role="combobox" value="">
          <button type="button" class="combobox-clear" aria-label="Clear selection" style="display: none;">&times;</button>
          <div id="universityDropdown" class="combobox-dropdown" role="listbox" style="display: none;"></div>
        </div>
        <input type="hidden" name="university" id="universityNameHidden" value="${safe(eff.university)}">
        <input type="hidden" name="universityId" id="universityIdHidden" value="${safe(eff.universityId)}">
        
        <div id="customUniversityContainer" class="custom-university-container" style="display: none; margin-top: 10px;">
          <label for="customUniversityInput">Enter your university name</label>
          <input type="text" id="customUniversityInput" placeholder="e.g., My Custom College" value="">
        </div>
      </div>
    `;

    target.innerHTML = `<form data-basic-profile-form><div class="profile-form-grid">
      ${field("Full name","fullName",eff.fullName,"e.g., Aisha Rahman")}${comboboxHtml}
      ${field("Programme","programme",eff.programme,"e.g., Computer Science")}
      ${selectField("Study level","studyLevel",eff.studyLevel,STUDY_LEVEL_OPTIONS)}
      ${selectField("Academic stage","academicStage",eff.academicStage,ACADEMIC_STAGE_OPTIONS)}
      ${field("Expected graduation year","graduationYear",eff.graduationYear,"e.g., 2028","number",'min="2026" max="2100"')}
      ${field("Age (optional)","age",eff.age,"e.g., 21","number",'min="15" max="100"')}
      ${field("Preferred career fields","careerFields",eff.careerFields.join(", "),"e.g., Software Engineering, Data Science")}
      ${field("Preferred industries","preferredIndustries",eff.preferredIndustries.join(", "),"e.g., Technology, Financial Services")}
      ${field("Preferred job locations","preferredLocations",eff.preferredLocations.join(", "),"e.g., Kuala Lumpur, Penang")}
      ${selectField("Preferred work mode","workMode",eff.workMode,WORK_MODE_OPTIONS)}
      ${field("Internship availability","internshipAvailability",eff.internshipAvailability,"e.g., Available from June 2027")}
      ${field("Salary goal (optional)","salaryGoal",eff.salaryGoal,"e.g., RM 4,000 to RM 5,000 per month")}
      </div>${textarea("Personal career summary","careerSummary",eff.careerSummary,"e.g., Computer Science student interested in software engineering and applied AI internships.")}
      <div class="profile-consent-row"><label class="profile-checkbox-label"><input name="publicEmployerProfile" type="checkbox" class="profile-checkbox"${eff.publicEmployerProfile?" checked":""}> Public employer profile</label><label class="profile-checkbox-label"><input name="publicSalaryGoal" type="checkbox" class="profile-checkbox"${eff.publicSalaryGoal?" checked":""}> Include salary goal in public profile</label></div>
      <div class="compact-actions-row"><button class="primary-action" type="submit">Save Basic Information</button></div></form>`;

    setupUniversityCombobox();
  }

  function setupUniversityCombobox() {
    const container = document.querySelector(".university-selector-container");
    if (!container) return;
    
    const input = container.querySelector("#universityInput");
    const dropdown = container.querySelector("#universityDropdown");
    const clearBtn = container.querySelector(".combobox-clear");
    const nameHidden = container.querySelector("#universityNameHidden");
    const idHidden = container.querySelector("#universityIdHidden");
    const customContainer = container.querySelector("#customUniversityContainer");
    const customInput = container.querySelector("#customUniversityInput");
    
    const { pinned, rest } = getUniversityList();
    let selectedIndex = -1;
    let visibleOptions = [];
    
    const currentName = nameHidden.value || "";
    const currentId = idHidden.value || "";
    
    if (currentName) {
      if (currentId === "other" || currentName === "Other university" || (!currentId && currentName && !pinned.some(u => u.university === currentName) && !rest.some(u => u.university === currentName))) {
        input.value = "Other university";
        if (customContainer) customContainer.style.display = "";
        if (customInput && currentName !== "Other university") {
          customInput.value = currentName;
        }
      } else {
        input.value = currentName;
        if (customContainer) customContainer.style.display = "none";
      }
      if (clearBtn) clearBtn.style.display = "";
    } else {
      input.value = "";
      if (clearBtn) clearBtn.style.display = "none";
      if (customContainer) customContainer.style.display = "none";
    }
    
    function showDropdown(searchQuery = "") {
      renderOptions(searchQuery);
      dropdown.style.display = "";
      input.setAttribute("aria-expanded", "true");
    }
    
    function hideDropdown() {
      dropdown.style.display = "none";
      input.setAttribute("aria-expanded", "false");
      selectedIndex = -1;
    }
    
    function renderOptions(search = "") {
      dropdown.innerHTML = "";
      visibleOptions = [];
      const query = String(search || "").trim().toLowerCase();
      
      const filteredPinned = pinned.filter(item => matchUniversity(item, query));
      const filteredRest = rest.filter(item => matchUniversity(item, query));
      const showOther = query === "" || "other university".includes(query);
      
      let html = "";
      
      if (filteredPinned.length > 0) {
        html += `<div class="combobox-group">Partner universities</div>`;
        filteredPinned.forEach(item => {
          visibleOptions.push(item);
          const isSelected = item.id === idHidden.value || item.university === nameHidden.value;
          html += `<div class="combobox-option${isSelected ? " is-selected" : ""}" role="option" data-id="${item.id}" data-name="${safe(item.university)}">${safe(item.university)}</div>`;
        });
      }
      
      if (filteredRest.length > 0) {
        html += `<div class="combobox-group">All supported universities</div>`;
        filteredRest.forEach(item => {
          visibleOptions.push(item);
          const isSelected = item.id === idHidden.value || item.university === nameHidden.value;
          html += `<div class="combobox-option${isSelected ? " is-selected" : ""}" role="option" data-id="${item.id}" data-name="${safe(item.university)}">${safe(item.university)}</div>`;
        });
      }
      
      if (showOther) {
        visibleOptions.push({ id: "other", university: "Other university" });
        const isSelected = idHidden.value === "other";
        html += `<div class="combobox-group">Other</div>`;
        html += `<div class="combobox-option${isSelected ? " is-selected" : ""}" role="option" data-id="other" data-name="Other university">Other university</div>`;
      }
      
      if (visibleOptions.length === 0) {
        html = `<div class="combobox-empty">No matching universities found</div>`;
      }
      
      dropdown.innerHTML = html;
      highlightOption();
    }
    
    function matchUniversity(item, query) {
      if (!query) return true;
      if (item.university.toLowerCase().includes(query)) return true;
      if (item.shortName?.toLowerCase().includes(query)) return true;
      if (item.aliases?.some(alias => alias.toLowerCase().includes(query))) return true;
      return false;
    }
    
    function highlightOption() {
      const options = dropdown.querySelectorAll(".combobox-option");
      options.forEach((opt, idx) => {
        if (idx === selectedIndex) {
          opt.classList.add("is-focused");
          opt.scrollIntoView({ block: "nearest" });
        } else {
          opt.classList.remove("is-focused");
        }
      });
    }
    
    function selectOption(item) {
      if (item.id === "other") {
        input.value = "Other university";
        nameHidden.value = (customInput && customInput.value) ? customInput.value : "Other university";
        idHidden.value = "other";
        if (customContainer) customContainer.style.display = "";
      } else {
        input.value = item.university;
        nameHidden.value = item.university;
        idHidden.value = item.id;
        if (customContainer) customContainer.style.display = "none";
        if (customInput) customInput.value = "";
      }
      if (clearBtn) clearBtn.style.display = "";
      hideDropdown();
    }
    
    input.addEventListener("focus", () => {
      showDropdown("");
    });

    input.addEventListener("click", () => {
      if (dropdown.style.display === "none") {
        showDropdown("");
      }
    });
    
    input.addEventListener("input", () => {
      showDropdown(input.value);
      if (!input.value) {
        clearSelection(false);
      }
    });
    
    if (clearBtn) {
      clearBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        clearSelection(true);
        input.focus();
        showDropdown("");
      });
    }
    
    function clearSelection(reopen = false) {
      input.value = "";
      nameHidden.value = "";
      idHidden.value = "";
      if (customContainer) customContainer.style.display = "none";
      if (customInput) customInput.value = "";
      if (clearBtn) clearBtn.style.display = "none";
      if (!reopen) hideDropdown();
    }
    
    if (customInput) {
      customInput.addEventListener("input", () => {
        nameHidden.value = customInput.value || "Other university";
      });
    }
    
    dropdown.addEventListener("click", (e) => {
      const opt = e.target.closest(".combobox-option");
      if (opt) {
        const id = opt.dataset.id;
        const name = opt.dataset.name;
        selectOption({ id, university: name });
      }
    });
    
    input.addEventListener("keydown", (e) => {
      if (dropdown.style.display === "none") {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          showDropdown("");
          e.preventDefault();
        }
        return;
      }
      const optionsCount = visibleOptions.length;
      if (e.key === "ArrowDown") {
        selectedIndex = (selectedIndex + 1) % optionsCount;
        highlightOption();
        e.preventDefault();
      } else if (e.key === "ArrowUp") {
        selectedIndex = (selectedIndex - 1 + optionsCount) % optionsCount;
        highlightOption();
        e.preventDefault();
      } else if (e.key === "Enter") {
        if (selectedIndex >= 0 && selectedIndex < optionsCount) {
          selectOption(visibleOptions[selectedIndex]);
          e.preventDefault();
        }
      } else if (e.key === "Escape") {
        hideDropdown();
        e.preventDefault();
      }
    });
    
    if (window._universityComboboxDocClick) {
      document.removeEventListener("click", window._universityComboboxDocClick);
    }
    window._universityComboboxDocClick = (e) => {
      if (!container.contains(e.target)) {
        hideDropdown();
      }
    };
    document.addEventListener("click", window._universityComboboxDocClick);
  }

  function categoryOptions(value = "") {
    return skillCategories.map((item) => `<option value="${item.id}"${item.id===value?" selected":""}>${safe(item.label)}</option>`).join("");
  }

  function visibilityOptions(value = "private") {
    return [["public","Public"],["private","Private"]].map(([id,label]) => `<option value="${id}"${id===value?" selected":""}>${label}</option>`).join("");
  }

  function skillTypeLabel(kind) {
    return ({ skill:"Skill", "programming-language":"Programming language", "tool-platform":"Tool or platform" })[kind] || "Skill";
  }

  function currentInventory() {
    const value = getEffectiveProfile()?.skillInventory;
    return Array.isArray(value) ? value : [];
  }

  function currentLanguages() {
    const value = getEffectiveProfile()?.languages;
    return Array.isArray(value) ? value.filter((item) => item && typeof item === "object") : [];
  }

  function availableSkillResults() {
    const selected = new Set(currentInventory().map((item) => item.name.toLowerCase()));
    return searchSkills(skillSearchQuery, skillCategoryFilter, 12).filter((item) => !selected.has(item.name.toLowerCase()));
  }

  function skillResultsHtml() {
    const results = availableSkillResults();
    return results.length ? results.map((item) => `<button class="skill-search-result" data-select-catalog-skill="${safe(item.id)}" type="button" role="option"><strong>${safe(item.name)}</strong><span>${safe(item.categoryLabel)} | ${safe(skillTypeLabel(item.kind))}</span></button>`).join("") : '<div class="combobox-empty">No matching unselected skills or tools.</div>';
  }

  function updateSkillSearchResults() {
    const list = root()?.querySelector("[data-skill-search-results]");
    if (list) list.innerHTML = skillResultsHtml();
  }

  function selectedSkillEditor(item) {
    if (!item) return "";
    const custom = !findSkill(item.id);
    return `<form class="skill-inline-editor" data-edit-skill-form data-skill-id="${safe(item.id)}"><h4>Edit ${safe(item.name)}</h4><div class="skill-editor-grid"><label>Name<input name="name" value="${safe(item.name)}"${custom?"":" readonly"}></label><label>Category<select name="categoryId"${custom?"":" disabled"}>${categoryOptions(item.categoryId)}</select></label><label>Type<select name="kind"${custom?"":" disabled"}><option value="skill"${item.kind==="skill"?" selected":""}>Skill</option><option value="programming-language"${item.kind==="programming-language"?" selected":""}>Programming language</option><option value="tool-platform"${item.kind==="tool-platform"?" selected":""}>Tool or platform</option></select></label><label>Proficiency<select name="proficiency">${proficiencyOptions(item.proficiency)}</select></label><label>Visibility<select name="visibility">${visibilityOptions(item.visibility)}</select></label></div><div class="compact-actions-row"><button class="primary-action" type="submit">Save changes</button><button class="secondary-action" data-cancel-skill-editor type="button">Cancel</button></div></form>`;
  }

  function catalogSkillEditor(item) {
    if (!item) return "";
    return `<form class="skill-inline-editor" data-add-catalog-skill-form data-catalog-skill-id="${safe(item.id)}"><h4>Add ${safe(item.name)}</h4><p>${safe(item.categoryLabel)} | ${safe(skillTypeLabel(item.kind))}</p><div class="skill-editor-grid"><label>Proficiency<select name="proficiency">${proficiencyOptions("familiar")}</select></label><label>Visibility<select name="visibility">${visibilityOptions("public")}</select></label></div><div class="compact-actions-row"><button class="primary-action" type="submit">Add</button><button class="secondary-action" data-cancel-skill-editor type="button">Cancel</button></div></form>`;
  }

  function customSkillForm() {
    if (!customSkillEditor) return "";
    return `<form class="skill-inline-editor" data-add-custom-skill-form><h4>Add custom skill or tool</h4><div class="skill-editor-grid"><label>Name<input name="name" required maxlength="120" placeholder="Enter a skill, software, or platform"></label><label>Category<select name="categoryId" required><option value="" disabled selected>Select a category</option>${categoryOptions()}</select></label><label>Type<select name="kind" required><option value="skill">Skill</option><option value="programming-language">Programming language</option><option value="tool-platform">Tool or platform</option></select></label><label>Proficiency<select name="proficiency">${proficiencyOptions("familiar")}</select></label><label>Visibility<select name="visibility">${visibilityOptions("private")}</select></label></div><div class="compact-actions-row"><button class="primary-action" type="submit">Add custom item</button><button class="secondary-action" data-cancel-skill-editor type="button">Cancel</button></div></form>`;
  }

  function languageEditor(item = null) {
    const editing = Boolean(item);
    return `<form class="skill-inline-editor language-editor" data-language-form${editing?` data-language-id="${safe(item.id)}"`:""}><h4>${editing?`Edit ${safe(item.name)}`:"Add a language"}</h4><div class="skill-editor-grid"><label>Language<input name="name" required maxlength="100" value="${safe(item?.name||"")}" placeholder="e.g., English"></label><label>Proficiency<select name="proficiency">${proficiencyOptions(item?.proficiency||"working-proficiency",true)}</select></label><label>Visibility<select name="visibility">${visibilityOptions(item?.visibility||"private")}</select></label></div><div class="compact-actions-row"><button class="primary-action" type="submit">${editing?"Save changes":"Add language"}</button>${editing?'<button class="secondary-action" data-cancel-language-editor type="button">Cancel</button>':""}</div></form>`;
  }

  function renderSkills(target) {
    const inventory = currentInventory();
    const languages = currentLanguages();
    const editingSkill = inventory.find((item) => item.id === editingSkillId);
    const selectedCatalog = skillCatalog.find((item) => item.id === selectedCatalogSkillId);
    const editingLanguage = languages.find((item) => item.id === editingLanguageId);
    const rows = inventory.map((item) => `<article class="profile-record skill-inventory-row"><div><span>${safe(skillTypeLabel(item.kind))} | ${safe(item.categoryLabel)}</span><h4>${safe(item.name)}</h4><p>${safe(skillLevelLabels[item.proficiency]||item.proficiency)} | ${safe(item.visibility==="public"?"Public":"Private")}</p></div><div class="compact-actions-row"><button class="text-action" data-edit-skill="${safe(item.id)}" type="button">Edit</button><button class="text-action" data-remove-skill="${safe(item.id)}" type="button">Remove</button></div></article>`).join("");
    const languageRows = languages.map((item) => `<article class="profile-record skill-inventory-row"><div><span>Spoken language</span><h4>${safe(item.name)}</h4><p>${safe(languageLevelLabels[item.proficiency]||item.proficiency)} | ${safe(item.visibility==="public"?"Public":"Private")}</p></div><div class="compact-actions-row"><button class="text-action" data-edit-language="${safe(item.id)}" type="button">Edit</button><button class="text-action" data-remove-language="${safe(item.id)}" type="button">Remove</button></div></article>`).join("");
    target.innerHTML = `<div class="profile-workspace-split skills-workspace"><section><h3>My Skills & Tools</h3>${rows||'<div class="empty-state">Add the skills, software, platforms, and languages you can use.</div>'}${selectedSkillEditor(editingSkill)}</section><section><h3>Add a skill or tool</h3><div class="skill-search-controls"><label>Search catalog<input data-skill-search role="combobox" aria-autocomplete="list" aria-controls="candidateSkillResults" aria-expanded="true" type="search" value="${safe(skillSearchQuery)}" placeholder="Search name, alias, category, or abbreviation"></label><label>Category<select data-skill-category-filter><option value="">All categories</option>${categoryOptions(skillCategoryFilter)}</select></label></div><div id="candidateSkillResults" class="skill-search-results" data-skill-search-results role="listbox">${skillResultsHtml()}</div>${catalogSkillEditor(selectedCatalog)}<button class="secondary-action" data-add-custom-skill type="button">Add custom skill or tool</button>${customSkillForm()}</section></div><section class="profile-language-section"><div class="section-title"><div><h3>Languages</h3><p class="panel-note">Keep spoken languages separate from programming languages.</p></div></div>${languageRows||'<div class="empty-state">No spoken languages added yet.</div>'}${languageEditor(editingLanguage)}</section>`;
  }

  function duplicateCapability(items, name, ignoreId = "") {
    const key = String(name || "").trim().toLowerCase();
    return items.some((item) => item.id !== ignoreId && item.name.toLowerCase() === key);
  }

  async function persistCapabilities(skillInventory, languages, message) {
    if (draftProfile) {
      draftProfile.skillInventory = structuredClone(skillInventory);
      draftProfile.languages = structuredClone(languages);
      renderTab();
      status(message + " It remains in the unsaved Demo draft.", "success");
      return;
    }
    if (saving) return;
    saving = true;
    status("Saving Skills & Tools...", "");
    try {
      profile = (await request("/api/candidate/profile", { method:"PATCH", body:JSON.stringify({ skillInventory, languages }) })).profile;
      renderTab();
      status(message, "success");
    } catch (error) {
      status(error.message, "error");
    } finally {
      saving = false;
    }
  }

  function addCatalogSkill(form) {
    const item = findSkill(form.dataset.catalogSkillId);
    if (!item) return;
    const inventory = currentInventory();
    if (duplicateCapability(inventory, item.name)) { status("That skill or tool is already in your Profile.", "error"); return; }
    const data = formObject(form);
    const next = [...inventory, { id:item.id, name:item.name, categoryId:item.categoryId, categoryLabel:item.categoryLabel, kind:item.kind, proficiency:data.proficiency, visibility:data.visibility }];
    selectedCatalogSkillId = "";
    persistCapabilities(next, currentLanguages(), `${item.name} added.`);
  }

  function addCustomSkill(form) {
    const data = formObject(form);
    const name = String(data.name || "").trim();
    const inventory = currentInventory();
    if (!name) { status("Enter a custom skill or tool name.", "error"); return; }
    if (duplicateCapability(inventory, name)) { status("That skill or tool is already in your Profile.", "error"); return; }
    const id = `custom-${name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}-${Date.now()}`;
    const next = [...inventory, { id, name, categoryId:data.categoryId, categoryLabel:categoryLabels[data.categoryId], kind:data.kind, proficiency:data.proficiency, visibility:data.visibility }];
    customSkillEditor = false;
    persistCapabilities(next, currentLanguages(), `${name} added.`);
  }

  function editSkill(form) {
    const inventory = currentInventory();
    const existing = inventory.find((item) => item.id === form.dataset.skillId);
    if (!existing) return;
    const data = formObject(form);
    const catalog = findSkill(existing.id);
    const name = String(data.name || existing.name).trim();
    if (!name || duplicateCapability(inventory, name, existing.id)) { status("Use a non-empty, unique skill or tool name.", "error"); return; }
    const next = inventory.map((item) => item.id === existing.id ? { ...item, name:catalog?.name||name, categoryId:catalog?.categoryId||data.categoryId, categoryLabel:catalog?.categoryLabel||categoryLabels[data.categoryId], kind:catalog?.kind||data.kind, proficiency:data.proficiency, visibility:data.visibility } : item);
    editingSkillId = "";
    persistCapabilities(next, currentLanguages(), `${name} updated.`);
  }

  function saveLanguage(form) {
    const languages = currentLanguages();
    const data = formObject(form);
    const name = String(data.name || "").trim();
    const id = form.dataset.languageId || `language-${name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}-${Date.now()}`;
    if (!name || duplicateCapability(languages, name, id)) { status("Use a non-empty, unique language name.", "error"); return; }
    const record = { id, name, proficiency:data.proficiency, visibility:data.visibility };
    const exists = languages.some((item) => item.id === id);
    const next = exists ? languages.map((item) => item.id === id ? record : item) : [...languages, record];
    editingLanguageId = "";
    persistCapabilities(currentInventory(), next, `${name} ${exists?"updated":"added"}.`);
  }


  function experienceForm(item = {}) {
    const options=["internship","employment","research","university-project","personal-project","volunteering","leadership"];
    const isCurrent = item.currentlyActive === true;
    return `<form data-experience-form><input name="id" type="hidden" value="${safe(item.id||"")}"><div class="profile-form-grid"><label>Entry type<select name="type">${options.map((value)=>`<option value="${value}"${value===(item.type||"internship")?" selected":""}>${value.replace(/-/g," ")}</option>`).join("")}</select></label>${field("Organisation / institution","organisation",item.organisation, "e.g., University or Company")}${field("Role or title","title",item.title, "e.g., Student Researcher or Software Intern")}
      <label>Start date
        ${renderCustomDatePicker("startDate", item.startDate)}
      </label>
      <label id="endDateLabel" style="${isCurrent ? "display: none;" : ""}">End date
        ${renderCustomDatePicker("endDate", item.endDate, isCurrent)}
      </label>
      <label class="profile-checkbox-label"><input name="currentlyActive" type="checkbox" class="profile-checkbox"${item.currentlyActive?" checked":""} data-active-checkbox> Currently active</label><label>Visibility<select name="visibility"><option value="private"${item.visibility!=="public"?" selected":""}>Private</option><option value="public"${item.visibility==="public"?" selected":""}>Public</option></select></label>${field("Evidence or portfolio link","evidenceUrl",item.evidenceUrl, "e.g., https://github.com/project", "url")}</div>
      ${textarea("Summary","summary",item.summary, "e.g., Conducted research on AI...")}${textarea("Responsibilities (one per line)","responsibilities",(item.responsibilities||[]).join("\n"), "e.g., Analyzed student data")}${field("Demonstrated skills","skills",(item.skills||[]).join(", "), "e.g., Python, SQL, Git")}${field("Tools used","tools",(item.tools||[]).join(", "), "e.g., PyTorch, Jupyter")}${textarea("Outcomes (one per line)","outcomes",(item.outcomes||[]).join("\n"), "e.g., Presented findings at regional symposium")}
      <div class="compact-actions-row"><button class="primary-action" type="submit">${item.id?"Save changes":"Add entry"}</button>${item.id?'<button class="secondary-action" data-cancel-experience type="button">Cancel</button>':""}</div></form>`;
  }
  
  function renderExperience(target) {
    const eff = getEffectiveProfile();
    const item = eff.experiences.find((entry)=>entry.id===editingExperience)||{};
    target.innerHTML=`<div class="profile-workspace-split"><div><h3>Structured entries</h3>${eff.experiences.length?eff.experiences.slice().sort((a,b)=>(a.order||0)-(b.order||0)).map((entry)=>`<article class="profile-record"><div><span>${safe(entry.type.replace(/-/g," "))} | ${safe(entry.visibility)}</span><h4>${safe(entry.title)}</h4><p>${safe(entry.organisation)}${entry.startDate?` | ${safe(entry.startDate)} - ${safe(entry.currentlyActive?"Present":entry.endDate)}`:""}</p></div><div class="compact-actions-row"><button class="text-action" data-edit-experience="${safe(entry.id)}" type="button">Edit</button><button class="text-action" data-delete-experience="${safe(entry.id)}" type="button">Delete</button></div></article>`).join(""):'<div class="empty-state">No experience or research entries yet.</div>'}</div><div><h3>${item.id?"Edit entry":"Add entry"}</h3>${experienceForm(item)}</div></div>`;
  }
  
  function credentialForm(item={}) {
    const categories=["award","competition","scholarship","certification","online-course","academic-achievement","language-credential"];
    return `<form data-credential-form><input name="id" type="hidden" value="${safe(item.id||"")}"><div class="profile-form-grid"><label>Category<select name="category">${categories.map((value)=>`<option value="${value}"${value===(item.category||"award")?" selected":""}>${value.replace(/-/g," ")}</option>`).join("")}</select></label>${field("Title","title",item.title, "e.g., Dean's List Award")}${field("Issuing organisation","issuer",item.issuer, "e.g., Asia Pacific University")}
      <label>Date
        ${renderCustomDatePicker("date", item.date)}
      </label>
      <label>Expiry date (optional)
        ${renderCustomDatePicker("expiryDate", item.expiryDate)}
      </label>
      ${field("Credential or evidence link","evidenceUrl",item.evidenceUrl, "e.g., https://credentials.example.com", "url")}<label>Visibility<select name="visibility"><option value="private"${item.visibility!=="public"?" selected":""}>Private</option><option value="public"${item.visibility==="public"?" selected":""}>Public</option></select></label></div>${textarea("Description","description",item.description, "Description of your award or credential...")}<div class="compact-actions-row"><button class="primary-action" type="submit">${item.id?"Save changes":"Add entry"}</button>${item.id?'<button class="secondary-action" data-cancel-credential type="button">Cancel</button>':""}</div></form>`;
  }
  
  function renderCredentials(target) {
    const eff = getEffectiveProfile();
    const item = eff.credentials.find((entry)=>entry.id===editingCredential)||{};
    target.innerHTML=`<div class="profile-workspace-split"><div><h3>Awards and credentials</h3>${eff.credentials.length?eff.credentials.map((entry)=>`<article class="profile-record"><div><span>${safe(entry.category.replace(/-/g," "))} | ${safe(entry.visibility)}</span><h4>${safe(entry.title)}</h4><p>${safe(entry.issuer)}${entry.date?` | ${safe(entry.date)}`:""}</p></div><div class="compact-actions-row"><button class="text-action" data-edit-credential="${safe(entry.id)}" type="button">Edit</button><button class="text-action" data-delete-credential="${safe(entry.id)}" type="button">Delete</button></div></article>`).join(""):'<div class="empty-state">No awards or credentials yet.</div>'}</div><div><h3>${item.id?"Edit entry":"Add entry"}</h3>${credentialForm(item)}</div></div>`;
  }
  
  function cvEntries(types) { 
    const eff = getEffectiveProfile();
    return eff.experiences.filter((item)=>types.includes(item.type)); 
  }
  
  function cvSection(title, body) { return body ? `<section><h2>${safe(title)}</h2>${body}</section>` : ""; }
  
  function entryHtml(item) { return `<article><h3>${safe(item.title)}${item.organisation?` <span>| ${safe(item.organisation)}</span>`:""}</h3><p>${safe([item.startDate,item.currentlyActive?"Present":item.endDate].filter(Boolean).join(" - "))}</p>${item.summary?`<p>${safe(item.summary)}</p>`:""}${(item.responsibilities||[]).length?`<ul>${item.responsibilities.map((value)=>`<li>${safe(value)}</li>`).join("")}</ul>`:""}${item.evidenceUrl?`<p><a href="${safe(item.evidenceUrl)}">${safe(item.evidenceUrl)}</a></p>`:""}</article>`; }
  
  function credentialHtml(item) { return `<article><h3>${safe(item.title)}${item.issuer?` <span>| ${safe(item.issuer)}</span>`:""}</h3>${item.date?`<p>${safe(item.date)}</p>`:""}${item.description?`<p>${safe(item.description)}</p>`:""}${item.evidenceUrl?`<p><a href="${safe(item.evidenceUrl)}">${safe(item.evidenceUrl)}</a></p>`:""}</article>`; }
  
  function cvSkillsHtml(profileValue) {
    const publicItems = (profileValue.skillInventory || []).filter((item) => item.visibility === "public");
    const groups = new Map();
    publicItems.forEach((item) => groups.set(item.categoryLabel, [...(groups.get(item.categoryLabel) || []), item]));
    return [...groups.entries()].map(([label, items]) => `<div class="cv-skill-group"><h3>${safe(label)}</h3><p>${items.map((item) => `${safe(item.name)}${skillLevelLabels[item.proficiency]?` (${safe(skillLevelLabels[item.proficiency])})`:""}`).join(" | ")}</p></div>`).join("");
  }

  function cvLanguagesHtml(profileValue) {
    const publicItems = (profileValue.languages || []).filter((item) => item.visibility === "public");
    return publicItems.length ? `<p>${publicItems.map((item) => `${safe(item.name)}${languageLevelLabels[item.proficiency]?` (${safe(languageLevelLabels[item.proficiency])})`:""}`).join(" | ")}</p>` : "";
  }


  function cvDocument() {
    const eff = getEffectiveProfile();
    const sections = eff.cvSections;
    const experience = cvEntries(["internship","employment"]), research = cvEntries(["research"]), projects = cvEntries(["university-project","personal-project"]), volunteering = cvEntries(["volunteering","leadership"]);
    const awards = eff.credentials.filter((item)=>["award","competition","scholarship","academic-achievement"].includes(item.category));
    const credentials = eff.credentials.filter((item)=>["certification","online-course","language-credential"].includes(item.category));
    return `<article id="candidateCvDocument" class="candidate-cv-document"><header><h1>${safe(eff.fullName)}</h1><p>${safe([eff.programme,eff.university,eff.academicStage,eff.graduationYear].filter(Boolean).join(" | "))}</p></header>${cvSection("Candidate Summary",eff.careerSummary?`<p>${safe(eff.careerSummary)}</p>`:"")}${cvSection("Skills & Tools",cvSkillsHtml(eff))}${cvSection("Languages",cvLanguagesHtml(eff))}${cvSection("Experience",sections.experience?experience.map(entryHtml).join(""):"")}${cvSection("Research",sections.research?research.map(entryHtml).join(""):"")}${cvSection("Projects",sections.projects?projects.map(entryHtml).join(""):"")}${cvSection("Volunteering and Leadership",sections.volunteering?volunteering.map(entryHtml).join(""):"")}${cvSection("Awards and Achievements",sections.awards?awards.map(credentialHtml).join(""):"")}${cvSection("Certifications and Credentials",sections.credentials?credentials.map(credentialHtml).join(""):"")}</article>`;
  }
  
  function renderCv(target) {
    const eff = getEffectiveProfile();
    target.innerHTML=`<div class="cv-export-toolbar"><div><h3>CV Preview</h3><p class="panel-note">Choose optional sections for the preview and both exports.</p></div><div class="cv-section-options">${[["experience","Experience"],["research","Research"],["projects","Projects"],["volunteering","Volunteering & leadership"],["awards","Awards"],["credentials","Credentials"]].map(([key,label])=>`<label class="profile-checkbox-label"><input data-cv-section="${key}" type="checkbox" class="profile-checkbox"${eff.cvSections[key]!==false?" checked":""}> ${label}</label>`).join("")}</div><div class="compact-actions-row"><button class="secondary-action" data-print-cv type="button">Print / Save as PDF</button><button class="primary-action" data-export-docx type="button">Export DOCX</button></div></div>${cvDocument()}`;
  }
  
  function renderTab() { 
    const target = root()?.querySelector("[data-profile-tab-content]");
    if (!target || !profile) return;
    if (activeTab === "basic") renderBasic(target);
    if (activeTab === "skills") renderSkills(target);
    if (activeTab === "experience") renderExperience(target);
    if (activeTab === "credentials") renderCredentials(target);
    if (activeTab === "cv") renderCv(target); 
  }
  
  async function loadProfile(force = false) {
    if (profile && !force) return profile;
    if (profileLoadPromise && !force) return profileLoadPromise;
    const pending = request("/api/candidate/profile", { force }).then((payload) => {
      if (!payload?.profile) throw new Error("PROFILE_MISSING");
      profile = payload.profile;
      return profile;
    });
    profileLoadPromise = pending;
    try {
      return await pending;
    } finally {
      if (profileLoadPromise === pending) profileLoadPromise = null;
    }
  }
  
  function formObject(form) { return Object.fromEntries(new FormData(form).entries()); }
  
  async function loadDemoProfile() {
    if (loadingDemo) return;
    loadingDemo = true;
    shell();
    status("Loading and saving the complete Demo student...", "");
    const load = (confirmReplace) => request("/api/candidate/profile/complete-demo", {method:"POST",body:JSON.stringify({confirmReplace})});
    try {
      let payload;
      try { payload=await load(false); }
      catch(error) {
        if(error.code!=="CONFIRM_REPLACE"||!window.confirm("This Demo profile contains manual changes. Replace them with the complete Demo student?")) throw error;
        payload=await load(true);
      }
      profile=null;
      await loadProfile(true);
      draftProfile=null;draftSource="";editingExperience="";editingCredential="";
      shell();status(payload.summary,"success");
      window.dispatchEvent(new CustomEvent("careeros:demo-profile-loaded",{detail:{profile:structuredClone(profile)}}));
      window.dispatchEvent(new CustomEvent("careeros:demo-scenario-loaded",{detail:{profile:structuredClone(profile),activity:payload.activity}}));
    } catch(error) {
      status(error.message==="A non-Demo Candidate profile cannot be replaced."?error.message:"The complete Demo student could not be loaded. Please retry.","error");
    } finally {
      loadingDemo=false;
      const button=root()?.querySelector("[data-load-demo-profile]");if(button){button.disabled=false;button.textContent="Load complete UCSI Demo";}
    }
  }

  function clearDemoProfile() {
    if (draftSource !== "demo") return;
    draftProfile = null;
    draftSource = "";
    editingExperience = "";
    editingCredential = "";
    shell();
    status(profile?.savedByUser === true ? "The unsaved Demo draft was cleared. Your saved Profile is unchanged." : "Demo data cleared. Start with the blank Profile form.", "success");
  }

  async function saveDemoProfile() {
    if (saving || draftSource !== "demo" || !draftProfile) return;
    saving = true;
    status("Saving Profile...", "");
    const body = structuredClone(draftProfile);
    for (const key of ["candidateId", "savedByUser", "version", "updatedAt"]) delete body[key];
    try {
      profile = (await request("/api/candidate/profile", { method:"PATCH", body:JSON.stringify(body) })).profile;
      draftProfile = null;
      draftSource = "";
      shell();
      status("Profile saved.", "success");
    } catch (error) {
      status(error.message, "error");
    } finally {
      saving = false;
    }
  }

  async function saveBasic(form) {
    if(saving)return;saving=true;status("Saving...","");const raw=formObject(form);
    const body={...raw,careerFields:split(raw.careerFields),preferredIndustries:split(raw.preferredIndustries),preferredLocations:split(raw.preferredLocations),publicEmployerProfile:form.elements.publicEmployerProfile.checked,publicSalaryGoal:form.elements.publicSalaryGoal.checked,profileSource:draftSource==="demo"?"demo":"user",fictionalDemo:draftSource==="demo"};
    if (draftProfile) {
      Object.assign(draftProfile, body);
      saving=false;
      shell();
      status("Demo changes remain an unsaved draft.", "success");
      return;
    }
    try{profile=(await request("/api/candidate/profile",{method:"PATCH",body:JSON.stringify(body)})).profile;shell();status("Profile saved.","success");}catch(error){status(error.message,"error");}finally{saving=false;}
  }
  
  async function saveExperience(form) { 
    if(saving)return;
    const startDate = form.elements.startDate?.value;
    const endDate = form.elements.endDate?.value;
    const currentlyActive = form.elements.currentlyActive?.checked;
    if (startDate && !currentlyActive && endDate && endDate < startDate) {
      status("End date must not be before start date.", "error");
      return;
    }
    saving=true;status("Saving experience...","");
    const raw=formObject(form);
    const item={...raw,currentlyActive:form.elements.currentlyActive.checked,responsibilities:split(raw.responsibilities),skills:split(raw.skills),tools:split(raw.tools),outcomes:split(raw.outcomes)};
    delete item.id;
    if (draftProfile) {
      const id = editingExperience || `draft-experience-${Date.now()}`;
      const next = { ...item, id };
      const index = draftProfile.experiences.findIndex((entry) => entry.id === id);
      if (index >= 0) draftProfile.experiences[index] = next;
      else draftProfile.experiences.push(next);
      editingExperience="";
      saving=false;
      renderTab();
      status("Experience updated in the unsaved Demo draft.", "success");
      return;
    }
    try{
      const path=editingExperience?`/api/candidate/profile/experiences/${encodeURIComponent(editingExperience)}`:"/api/candidate/profile/experiences";
      profile=(await request(path,{method:editingExperience?"PATCH":"POST",body:JSON.stringify(item)})).profile;
      editingExperience="";
      renderTab();
      status("Experience saved.","success");
    }catch(error){
      status(error.message,"error");
    }finally{
      saving=false;
    } 
  }
  
  async function saveCredential(form) { 
    if(saving)return;
    const date = form.elements.date?.value;
    const expiryDate = form.elements.expiryDate?.value;
    if (date && expiryDate && expiryDate < date) {
      status("Expiry date must not be before issue date.", "error");
      return;
    }
    saving=true;status("Saving credential...","");
    const item=formObject(form);
    delete item.id;
    if (draftProfile) {
      const id = editingCredential || `draft-credential-${Date.now()}`;
      const next = { ...item, id };
      const index = draftProfile.credentials.findIndex((entry) => entry.id === id);
      if (index >= 0) draftProfile.credentials[index] = next;
      else draftProfile.credentials.push(next);
      editingCredential="";
      saving=false;
      renderTab();
      status("Credential updated in the unsaved Demo draft.", "success");
      return;
    }
    try{
      const path=editingCredential?`/api/candidate/profile/credentials/${encodeURIComponent(editingCredential)}`:"/api/candidate/profile/credentials";
      profile=(await request(path,{method:editingCredential?"PATCH":"POST",body:JSON.stringify(item)})).profile;
      editingCredential="";
      renderTab();
      status("Award or credential saved.","success");
    }catch(error){
      status(error.message,"error");
    }finally{
      saving=false;
    } 
  }
  
  async function remove(kind,id) { if(saving)return;if(draftProfile){const key=kind==="experiences"?"experiences":"credentials";draftProfile[key]=draftProfile[key].filter((item)=>item.id!==id);renderTab();status("Entry removed from the unsaved Demo draft.","success");return;}saving=true;status("Deleting...","");try{profile=(await request(`/api/candidate/profile/${kind}/${encodeURIComponent(id)}`,{method:"DELETE"})).profile;renderTab();status("Entry deleted.","success");}catch(error){status(error.message,"error");}finally{saving=false;} }
  
  async function exportDocx() { 
    if(exporting)return;exporting=true;status("Preparing editable DOCX...","");
    const button=root().querySelector("[data-export-docx]");button.disabled=true;
    const eff = getEffectiveProfile();
    try{
      const response=await fetch("/api/candidate/profile/docx",{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify({sections:eff.cvSections})});
      if(!response.ok){const payload=await response.json().catch(()=>({}));throw Error(payload.message||"DOCX export failed.");}
      const blob=await response.blob();const link=document.createElement("a");
      link.href=URL.createObjectURL(blob);link.download=`${eff.fullName.replace(/[^a-z0-9]+/gi,"-").replace(/^-|-$/g,"")||"Candidate"}-CV.docx`;
      link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),1000);status("Editable DOCX export is ready.","success");
    }catch(error){
      status(error.message,"error");
    }finally{
      exporting=false;button.disabled=false;
    } 
  }
  
  function renderProfileLoadState(node, state) {
    const loader = window.CareerOSDataLoader;
    if (typeof loader?.renderState === "function") {
      try {
        loader.renderState(node, state, state === "loading"
          ? { loadingText:"Loading Candidate profile...", retryKey:"candidate-profile" }
          : { errorText:"We couldn't load your profile.", retryKey:"candidate-profile" });
        return;
      } catch {
        // The workspace still renders a local state if the optional loader is unavailable.
      }
    }
    node.innerHTML = state === "loading"
      ? '<div class="data-loading-state" role="status">Loading Candidate profile...</div>'
      : '<div class="empty-state data-error-state"><p>We couldn\'t load your profile.</p><button class="secondary-action" data-retry-profile type="button">Retry</button></div>';
  }

  function finishProfileLoadState(node, state) {
    try {
      window.CareerOSDataLoader?.renderState?.(node, "ready");
    } catch {
      // The local attributes below are sufficient when the optional loader fails.
    }
    node.setAttribute("aria-busy", "false");
    if (node.dataset) node.dataset.loadingState = state;
  }

  function safeProfileErrorCategory(error) {
    if (error?.name === "AbortError") return "request_aborted";
    if (error?.code === "PROFILE_MISSING" || error?.message === "PROFILE_MISSING") return "profile_missing";
    return error instanceof TypeError ? "network_error" : "profile_load_failed";
  }

  async function ensureCandidateProfileRendered() {
    const node = root();
    if (!node) return;
    node.classList.toggle("module-hidden", false);
    const renderVersion = ++profileRenderVersion;
    if (profile) {
      shell();
      finishProfileLoadState(root() || node, "ready");
      return;
    }
    renderProfileLoadState(node, "loading");
    try {
      await loadProfile(false);
      if (renderVersion !== profileRenderVersion) return;
      const currentNode = root();
      if (!currentNode) return;
      shell();
      finishProfileLoadState(root() || currentNode, "ready");
    } catch (error) {
      if (renderVersion !== profileRenderVersion) return;
      console.warn(JSON.stringify({ event:"candidate_profile_diagnostic", category:safeProfileErrorCategory(error) }));
      renderProfileLoadState(root() || node, "error");
    } finally {
      if (renderVersion === profileRenderVersion) {
        finishProfileLoadState(root() || node, profile ? "ready" : "error");
      }
    }
  }

  async function renderCandidateModule(module) {
    try {
      await base.renderCandidateModule?.(module);
    } catch (error) {
      if (module !== "profile-cv") throw error;
      console.warn(JSON.stringify({ event:"candidate_profile_diagnostic", category:"base_render_failed" }));
    }
    if (module === "profile-cv") {
      await ensureCandidateProfileRendered();
      return;
    }
    profileRenderVersion += 1;
    const node = root();
    if (node) {
      node.classList.toggle("module-hidden", true);
      finishProfileLoadState(node, profile ? "ready" : "idle");
    }
  }

  function activateCandidateProfileRoute(module) {
    if (module === "profile-cv") return ensureCandidateProfileRendered();
    profileRenderVersion += 1;
    return Promise.resolve();
  }
  
  document.addEventListener("click",(event)=>{
    if(event.target.closest("[data-load-demo-profile]")){loadDemoProfile();return;}
    if(event.target.closest("[data-clear-demo-profile]")){clearDemoProfile();return;}
    if(event.target.closest("[data-save-demo-profile]")){saveDemoProfile();return;}
    const catalogSkill=event.target.closest("[data-select-catalog-skill]");if(catalogSkill){selectedCatalogSkillId=catalogSkill.dataset.selectCatalogSkill;customSkillEditor=false;editingSkillId="";editingLanguageId="";renderTab();return;}
    if(event.target.closest("[data-add-custom-skill]")){customSkillEditor=true;selectedCatalogSkillId="";editingSkillId="";editingLanguageId="";renderTab();return;}
    const editSkillButton=event.target.closest("[data-edit-skill]");if(editSkillButton){editingSkillId=editSkillButton.dataset.editSkill;selectedCatalogSkillId="";customSkillEditor=false;editingLanguageId="";renderTab();return;}
    const removeSkillButton=event.target.closest("[data-remove-skill]");if(removeSkillButton){const next=currentInventory().filter((item)=>item.id!==removeSkillButton.dataset.removeSkill);persistCapabilities(next,currentLanguages(),"Skill or tool removed.");return;}
    if(event.target.closest("[data-cancel-skill-editor]")){editingSkillId="";selectedCatalogSkillId="";customSkillEditor=false;renderTab();return;}
    const editLanguageButton=event.target.closest("[data-edit-language]");if(editLanguageButton){editingLanguageId=editLanguageButton.dataset.editLanguage;editingSkillId="";selectedCatalogSkillId="";customSkillEditor=false;renderTab();return;}
    const removeLanguageButton=event.target.closest("[data-remove-language]");if(removeLanguageButton){const next=currentLanguages().filter((item)=>item.id!==removeLanguageButton.dataset.removeLanguage);persistCapabilities(currentInventory(),next,"Language removed.");return;}
    if(event.target.closest("[data-cancel-language-editor]")){editingLanguageId="";renderTab();return;}
    const tab=event.target.closest("[data-profile-tab]");if(tab){activeTab=tab.dataset.profileTab;sessionStorage.setItem("careeros.candidate.profile-tab",activeTab);shell();return;}
    const editExperience=event.target.closest("[data-edit-experience]");if(editExperience){editingExperience=editExperience.dataset.editExperience;renderTab();return;}
    const editCredential=event.target.closest("[data-edit-credential]");if(editCredential){editingCredential=editCredential.dataset.editCredential;renderTab();return;}
    if(event.target.closest("[data-cancel-experience]")){editingExperience="";renderTab();return;}if(event.target.closest("[data-cancel-credential]")){editingCredential="";renderTab();return;}
    const deleteExperience=event.target.closest("[data-delete-experience]");if(deleteExperience){remove("experiences",deleteExperience.dataset.deleteExperience);return;}
    const deleteCredential=event.target.closest("[data-delete-credential]");if(deleteCredential){remove("credentials",deleteCredential.dataset.deleteCredential);return;}
    if(event.target.closest("[data-print-cv]")){document.body.classList.add("printing-candidate-cv");window.print();return;}
    if(event.target.closest("[data-export-docx]")){exportDocx();return;}
    if(event.target.closest("[data-retry-profile],[data-loader-retry='candidate-profile']")){profile=null;profileLoadPromise=null;window.CareerOSDataLoader?.invalidate?.("candidate:/api/candidate/profile");renderCandidateModule("profile-cv");}
  });
  
  document.addEventListener("submit",(event)=>{
    if(event.target.matches("[data-basic-profile-form]")){event.preventDefault();saveBasic(event.target);}
    if(event.target.matches("[data-experience-form]")){event.preventDefault();saveExperience(event.target);}
    if(event.target.matches("[data-credential-form]")){event.preventDefault();saveCredential(event.target);}
    if(event.target.matches("[data-add-catalog-skill-form]")){event.preventDefault();addCatalogSkill(event.target);}
    if(event.target.matches("[data-add-custom-skill-form]")){event.preventDefault();addCustomSkill(event.target);}
    if(event.target.matches("[data-edit-skill-form]")){event.preventDefault();editSkill(event.target);}
    if(event.target.matches("[data-language-form]")){event.preventDefault();saveLanguage(event.target);}
  });

  document.addEventListener("input",(event)=>{
    if(!event.target.matches("[data-skill-search]"))return;
    skillSearchQuery=event.target.value;
    clearTimeout(skillSearchTimer);
    skillSearchTimer=setTimeout(updateSkillSearchResults,225);
  });

  document.addEventListener("keydown",(event)=>{
    if(event.target.matches("[data-skill-search]")&&event.key==="ArrowDown"){
      const first=root()?.querySelector("[data-skill-search-results] button");
      if(first){event.preventDefault();first.focus();}
    }
  });
  
  document.addEventListener("change",(event)=>{
    if(event.target.matches("[data-skill-category-filter]")){skillCategoryFilter=event.target.value;updateSkillSearchResults();return;}
    if(event.target.matches("[data-cv-section]")){
      const eff = getEffectiveProfile();
      eff.cvSections[event.target.dataset.cvSection]=event.target.checked;
      profile.cvSections = eff.cvSections;
      renderCv(root().querySelector("[data-profile-tab-content]"));
    }
    
    if (event.target.matches("[data-active-checkbox]")) {
      const form = event.target.closest("form");
      const isChecked = event.target.checked;
      const endDateLabel = form.querySelector("#endDateLabel");
      if (endDateLabel) {
        endDateLabel.style.display = isChecked ? "none" : "";
        const selects = endDateLabel.querySelectorAll("select");
        for (const select of selects) {
          select.disabled = isChecked;
          if (isChecked) select.value = "";
        }
        const hiddenInput = endDateLabel.querySelector("#hidden-date-endDate");
        if (hiddenInput && isChecked) {
          hiddenInput.value = "";
        }
      }
    }
    
    const select = event.target.closest("[data-date-select]");
    if (select) {
      const fieldName = select.dataset.dateSelect;
      const container = select.closest(".custom-date-grid") || select.parentElement.parentElement;
      const monthSel = container.querySelector(`[data-date-select="${fieldName}"][data-date-type="month"]`);
      const yearSel = container.querySelector(`[data-date-select="${fieldName}"][data-date-type="year"]`);
      const hiddenInput = document.getElementById(`hidden-date-${fieldName}`);
      if (monthSel && yearSel && hiddenInput) {
        const mVal = monthSel.value;
        const yVal = yearSel.value;
        if (mVal && yVal) {
          hiddenInput.value = `${yVal}-${mVal}`;
        } else {
          hiddenInput.value = "";
        }
      }
    }
  });
  
  window.addEventListener("afterprint",()=>document.body.classList.remove("printing-candidate-cv"));
  
  window.CareerOSCandidateProfile={
    getProfile:()=>getEffectiveProfile(),
    activateRoute:activateCandidateProfileRoute,
    loadDemoProfile,
    clearDemoProfile,
    saveProfile:saveDemoProfile,
    getCvSnapshot:async()=>{
      await loadProfile();
      const eff = getEffectiveProfile();
      return {
        candidateId:eff.candidateId,
        profileVersion:eff.version,
        name:eff.fullName,
        university:eff.university,
        programme:eff.programme,
        studyLevel:eff.studyLevel,
        studyStage:eff.academicStage,
        graduationYear:eff.graduationYear,
        careerSummary:eff.careerSummary,
        skillInventory:structuredClone((eff.skillInventory||[]).filter((item)=>item.visibility==="public")),
        skills:(eff.skillInventory||[]).filter((item)=>item.visibility==="public").map((item)=>item.name),
        tools:(eff.skillInventory||[]).filter((item)=>item.visibility==="public"&&item.kind==="tool-platform").map((item)=>item.name),
        languages:structuredClone((eff.languages||[]).filter((item)=>item.visibility==="public")),
        languageNames:(eff.languages||[]).filter((item)=>item.visibility==="public").map((item)=>item.name),
        careerInterests:[...eff.careerFields],
        workPreferences:[eff.workMode,...eff.preferredLocations].filter(Boolean),
        experience:structuredClone(eff.experiences.filter((item)=>["internship","employment"].includes(item.type))),
        projects:structuredClone(eff.experiences.filter((item)=>item.type.includes("project"))),
        research:structuredClone(eff.experiences.filter((item)=>item.type==="research")),
        volunteering:structuredClone(eff.experiences.filter((item)=>["volunteering","leadership"].includes(item.type))),
        credentials:structuredClone(eff.credentials),
        cvSections:{...eff.cvSections},
        submittedAt:new Date().toISOString()
      };
    }
  };
  
  Object.assign(workflowRegistry,{renderCandidateModule});
})();
