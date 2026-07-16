// University OS runtime catalogue derived exclusively from the official-source manifest.
(function () {
  const manifest = Array.isArray(window.CAREEROS_UNIVERSITY_SOURCE_MANIFEST)
    ? window.CAREEROS_UNIVERSITY_SOURCE_MANIFEST
    : [];
  const runtimeUniversityIds = [
    "nottingham-malaysia", "monash-malaysia", "um", "ucsi", "utp", "apu",
    "reading-malaysia", "southampton-malaysia", "taylors", "sunway", "usm", "utm", "ukm", "upm", "inti",
  ];
  const runtimeManifest = runtimeUniversityIds
    .map((universityId) => manifest.find((source) => source.universityId === universityId))
    .filter(Boolean);

  const universityAliases = {
    um: ["UM", "University of Malaya"],
    ukm: ["UKM", "National University of Malaysia"],
    upm: ["UPM"],
    usm: ["USM"],
    utm: ["UTM"],
    utp: ["UTP"],
    taylors: ["Taylor's"],
    ucsi: ["UCSI"],
    apu: ["APU", "Asia Pacific University"],
    sunway: ["Sunway"],
    uum: ["UUM"],
    uitm: ["UiTM"],
    iium: ["IIUM"],
    uniten: ["UNITEN"],
    mmu: ["MMU"],
    utar: ["UTAR"],
    msu: ["MSU"],
    inti: ["INTI"],
    segi: ["SEGi"],
    umpsa: ["UMPSA"],
    unimap: ["UniMAP"],
    upsi: ["UPSI"],
    "monash-malaysia": ["Monash Malaysia"],
    "nottingham-malaysia": ["Nottingham Malaysia", "UNM"],
    "reading-malaysia": ["Reading Malaysia", "UoRM"],
    "heriot-watt-malaysia": ["Heriot-Watt Malaysia", "HWUM"],
    "southampton-malaysia": ["Southampton Malaysia", "UoSM"],
    "newcastle-malaysia": ["NUMed Malaysia", "Newcastle Malaysia"],
    "curtin-malaysia": ["Curtin Malaysia"],
    "swinburne-sarawak": ["Swinburne Malaysia", "Swinburne Sarawak"],
    "xiamen-malaysia": ["XMUM", "Xiamen Malaysia"],
  };

  function buildCourse(source, programme, yearRecord, module) {
    return {
      id: module.moduleId,
      moduleId: module.moduleId,
      universityId: source.universityId,
      programmeId: programme.programmeId,
      pathwayId: programme.pathwayId || "",
      specialisationId: programme.specialisationId || "",
      officialName: programme.officialName,
      code: module.code || "",
      title: module.title,
      years: [yearRecord.year],
      semester: module.semester || "",
      moduleType: module.type || "",
      credits: module.credits ?? "",
      level: module.level ?? "",
      programmes: [programme.selectionLabel || programme.officialName],
      curriculumCoverage: programme.curriculumCoverage || "",
      sourceStatus: module.sourceStatus || programme.sourceStatus || source.moduleCoverage,
      sourceUrl: module.sourceUrl || programme.sourceUrl || source.sourceUrl || "",
      courseMapUrl: module.courseMapUrl || programme.courseMapUrl || "",
      handbookUrl: module.handbookUrl || "",
      sourceTitle: module.sourceTitle || programme.sourceTitle || source.sourceTitle || "",
      curriculumVersion: programme.curriculumVersion || source.curriculumVersion || "",
      verifiedAt: module.verifiedAt || source.verifiedAt,
    };
  }

  window.CAREEROS_UNIVERSITY_CATALOGS = runtimeManifest.map((source) => {
    const programmes = (source.programmes || []).map((item) => ({
      ...item,
      selectionLabel: item.selectionLabel || item.officialName,
      sourceUrl: item.sourceUrl || source.sourceUrl || "",
      sourceTitle: item.sourceTitle || source.sourceTitle || "",
      curriculumVersion: item.curriculumVersion || source.curriculumVersion || "",
      verifiedAt: item.verifiedAt || source.verifiedAt,
    }));
    const courses = programmes.flatMap((item) => (item.years || []).flatMap((yearRecord) =>
      (yearRecord.modules || []).map((module) => buildCourse(source, item, yearRecord, module))
    ));

    return {
      id: source.universityId,
      university: source.university,
      shortName: source.university,
      aliases: universityAliases[source.universityId] || [],
      campusLocation: source.campusLocation,
      campusType: "Malaysia university / campus",
      country: "Malaysia",
      programmeFamilies: programmes.map((item) => item.officialName),
      officialProgrammeCount: Number(source.officialProgrammeCount)
        || new Set(programmes.map((item) => item.officialName)).size,
      programmes,
      courses,
      officialUrls: source.sourceUrl ? [source.sourceUrl] : [],
      sourceTitle: source.sourceTitle,
      sourceUrl: source.sourceUrl,
      sourceStatus: source.moduleCoverage === "complete-for-recorded-programme"
        ? "Verified official module catalogue"
        : source.moduleCoverage === "mixed"
          ? "Complete, partial, and programme-only official records"
          : source.moduleCoverage === "partial"
            ? "Official curriculum information is partially available for this programme."
            : "Verified official programme source",
      curriculumVersion: source.curriculumVersion,
      verifiedAt: source.verifiedAt,
      moduleCoverage: source.moduleCoverage,
      legacyExposedProgrammeCount: source.legacyExposedProgrammeCount,
    };
  });

  window.CAREEROS_UNIVERSITY_CATALOGS_META = {
    generatedAt: "2026-07-16",
    source: "data/university-source-manifest.js",
    universities: window.CAREEROS_UNIVERSITY_CATALOGS.length,
    programmes: window.CAREEROS_UNIVERSITY_CATALOGS.reduce((count, item) => count + item.programmes.length, 0),
    modules: window.CAREEROS_UNIVERSITY_CATALOGS.reduce((count, item) => count + item.courses.length, 0),
    policy: "Official university sources only; no generated fallback modules.",
  };
}());
