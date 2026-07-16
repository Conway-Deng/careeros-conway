const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const context = vm.createContext({ window: {} });
const sources = {
  ucsi: { file: "ucsi-curricula.js", global: "CAREEROS_UCSI_PROGRAMMES", domains: ["ucsiuniversity.edu.my"] },
  utp: { file: "utp-curricula.js", global: "CAREEROS_UTP_PROGRAMMES", domains: ["utp.edu.my"] },
  apu: { file: "apu-curricula.js", global: "CAREEROS_APU_PROGRAMMES", domains: ["apu.edu.my"] },
};

let failed = false;

for (const [universityId, source] of Object.entries(sources)) {
  const code = fs.readFileSync(path.join(root, "data", source.file), "utf8");
  vm.runInContext(code, context, { filename: source.file });
  const programmes = context.window[source.global] || [];
  const programmeIds = new Set();
  const moduleIds = new Set();
  const issues = {
    duplicateProgrammeIds: 0,
    duplicateModuleIds: 0,
    missingOfficialSourceUrls: 0,
    invalidYearsOrLevels: 0,
    invalidSemesters: 0,
    unsupportedDomains: 0,
  };

  const validateUrl = (value) => {
    if (!value) {
      issues.missingOfficialSourceUrls += 1;
      return;
    }
    try {
      if (!source.domains.some((domain) => new URL(value).hostname.endsWith(domain))) {
        issues.unsupportedDomains += 1;
      }
    } catch {
      issues.unsupportedDomains += 1;
    }
  };

  programmes.forEach((programme) => {
    if (programmeIds.has(programme.programmeId)) issues.duplicateProgrammeIds += 1;
    programmeIds.add(programme.programmeId);
    validateUrl(programme.sourceUrl);

    (programme.years || []).forEach((year) => {
      if (!Number.isInteger(year.year) || year.year < 1 || year.year > 5) issues.invalidYearsOrLevels += 1;
      (year.modules || []).forEach((module) => {
        if (moduleIds.has(module.moduleId)) issues.duplicateModuleIds += 1;
        moduleIds.add(module.moduleId);
        if (module.year !== year.year) issues.invalidYearsOrLevels += 1;
        if (module.semester != null && !/^Semester\s+(?:[1-9]|1[0-2])$/.test(module.semester)) {
          issues.invalidSemesters += 1;
        }
        validateUrl(module.sourceUrl);
      });
    });
  });

  const report = {
    universityId,
    programmesInspected: programmes.length,
    programmesRetained: programmes.filter((programme) => programme.curriculumCoverage !== "programme-only"
      && programme.years?.some((year) => year.modules?.length)).length,
    completeCurricula: programmes.filter((programme) => programme.curriculumCoverage === "complete").length,
    partialCurricula: programmes.filter((programme) => programme.curriculumCoverage === "partial").length,
    programmeOnlyRecords: programmes.filter((programme) => programme.curriculumCoverage === "programme-only").length,
    totalVerifiedModules: moduleIds.size,
    ...issues,
  };
  console.log(JSON.stringify(report));
  if (Object.values(issues).some((value) => value !== 0)) failed = true;
}

if (failed) process.exitCode = 1;
