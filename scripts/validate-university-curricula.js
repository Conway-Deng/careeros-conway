const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const context = vm.createContext({ window: {} });
const sources = {
  "nottingham-malaysia": { file: "nottingham-malaysia-curricula.js", global: "CAREEROS_NOTTINGHAM_MALAYSIA_PROGRAMMES", domains: ["nottingham.edu.my", "nottingham.ac.uk"] },
  "monash-malaysia": { file: "monash-malaysia-curricula.js", global: "CAREEROS_MONASH_MALAYSIA_PROGRAMMES", domains: ["monash.edu", "monash.edu.my"] },
  um: { file: "universiti-malaya-curricula.js", global: "CAREEROS_UNIVERSITI_MALAYA_PROGRAMMES", domains: ["um.edu.my"] },
  ucsi: { file: "ucsi-curricula.js", global: "CAREEROS_UCSI_PROGRAMMES", domains: ["ucsiuniversity.edu.my"] },
  utp: { file: "utp-curricula.js", global: "CAREEROS_UTP_PROGRAMMES", domains: ["utp.edu.my"] },
  apu: { file: "apu-curricula.js", global: "CAREEROS_APU_PROGRAMMES", domains: ["apu.edu.my"] },
  "reading-malaysia": { file: "reading-malaysia-curricula.js", global: "CAREEROS_READING_MALAYSIA_PROGRAMMES", domains: ["reading.edu.my"] },
  "southampton-malaysia": { file: "southampton-malaysia-curricula.js", global: "CAREEROS_SOUTHAMPTON_MALAYSIA_PROGRAMMES", domains: ["southampton.ac.uk", "southamptonmalaysia.edu.my"] },
  taylors: { file: "taylors-curricula.js", global: "CAREEROS_TAYLORS_PROGRAMMES", domains: ["taylors.edu.my"], programmesInspected: 51, programmeOnlyRecords: 50 },
  sunway: { file: "sunway-curricula.js", global: "CAREEROS_SUNWAY_PROGRAMMES", domains: ["sunwayuniversity.edu.my"] },
  usm: { file: "usm-curricula.js", global: "CAREEROS_USM_PROGRAMMES", domains: ["usm.my"] },
  utm: { file: "utm-curricula.js", global: "CAREEROS_UTM_PROGRAMMES", domains: ["utm.my"] },
  ukm: { file: "ukm-curricula.js", global: "CAREEROS_UKM_PROGRAMMES", domains: ["ukm.my"] },
  upm: { file: "upm-curricula.js", global: "CAREEROS_UPM_PROGRAMMES", domains: ["upm.edu.my"] },
  inti: { file: "inti-curricula.js", global: "CAREEROS_INTI_PROGRAMMES", domains: ["inti.edu.my", "newinti.edu.my"] },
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
        if (module.year != null && module.year !== year.year) issues.invalidYearsOrLevels += 1;
        if (module.semester != null && module.semester !== ""
          && !/(?:semester|year|autumn|spring|summer)/i.test(module.semester)) {
          issues.invalidSemesters += 1;
        }
        validateUrl(module.sourceUrl);
      });
    });
  });

  const report = {
    universityId,
    programmesInspected: source.programmesInspected ?? programmes.length,
    programmesRetained: programmes.filter((programme) => programme.curriculumCoverage !== "programme-only"
      && programme.years?.some((year) => year.modules?.length)).length,
    completeCurricula: programmes.filter((programme) => programme.curriculumCoverage === "complete").length,
    partialCurricula: programmes.filter((programme) => programme.curriculumCoverage === "partial").length,
    programmeOnlyRecords: source.programmeOnlyRecords
      ?? programmes.filter((programme) => programme.curriculumCoverage === "programme-only").length,
    totalVerifiedModules: moduleIds.size,
    ...issues,
  };
  console.log(JSON.stringify(report));
  if (Object.values(issues).some((value) => value !== 0)) failed = true;
}

if (failed) process.exitCode = 1;
