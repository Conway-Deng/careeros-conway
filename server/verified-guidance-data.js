const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const curriculumFiles = [
  "data/nottingham-malaysia-curricula.js",
  "data/monash-malaysia-curricula.js",
  "data/universiti-malaya-curricula.js",
  "data/ucsi-curricula.js",
  "data/utp-curricula.js",
  "data/apu-curricula.js",
  "data/reading-malaysia-curricula.js",
  "data/southampton-malaysia-curricula.js",
  "data/taylors-curricula.js",
  "data/sunway-curricula.js",
  "data/usm-curricula.js",
  "data/utm-curricula.js",
  "data/ukm-curricula.js",
  "data/upm-curricula.js",
  "data/inti-curricula.js",
  "data/university-employer-network.js",
];

let cachedData;

function getVerifiedGuidanceData() {
  if (cachedData) return cachedData;

  const root = path.resolve(__dirname, "..");
  const context = vm.createContext({ window: {} });
  curriculumFiles.forEach((file) => {
    const source = fs.readFileSync(path.join(root, file), "utf8");
    vm.runInContext(source, context, { filename: file });
  });

  const programmes = Object.entries(context.window)
    .filter(([key, value]) => /^CAREEROS_.+_PROGRAMMES$/.test(key) && Array.isArray(value))
    .flatMap(([, value]) => value);
  const programmeById = new Map(programmes.map((programme) => [programme.programmeId, programme]));
  const moduleById = new Map();
  programmes.forEach((programme) => {
    (programme.years || []).forEach((year) => {
      (year.modules || []).forEach((module) => {
        if (module.moduleId) {
          moduleById.set(module.moduleId, {
            moduleId: module.moduleId,
            code: module.code || "",
            title: module.title || "",
            programmeId: programme.programmeId,
            universityId: programme.universityId,
            years: [year.year],
            semester: module.semester || "",
            sourceUrl: module.sourceUrl || programme.sourceUrl || "",
            sourceStatus: module.sourceStatus || programme.sourceStatus || "Verified official module",
          });
        }
      });
    });
  });

  const employers = context.window.CAREEROS_UNIVERSITY_EMPLOYER_NETWORK || [];
  const employerById = new Map(employers.map((employer) => [employer.id, employer]));
  cachedData = { programmeById, moduleById, employerById };
  return cachedData;
}

module.exports = { getVerifiedGuidanceData };
