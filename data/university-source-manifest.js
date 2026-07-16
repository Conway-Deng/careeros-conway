// Official-source audit completed before replacing the legacy University OS data.
// Only programme and module facts visible in the cited university sources are recorded.
(function () {
  const verifiedAt = "2026-07-15";

  const sourceOnly = ({
    universityId,
    university,
    campusLocation,
    legacyExposedProgrammeCount,
    sourceTitle,
    sourceUrl,
    curriculumVersion = "Current page reviewed 2026-07-15",
    sourceVerifiedAt = verifiedAt,
    confirms,
    moduleCoverage = "",
    programmes = [],
    researchStats = null,
  }) => ({
    universityId,
    university,
    campusLocation,
    legacyExposedProgrammeCount,
    legacyAuditStatus: "Removed: generated labels were not treated as official programme names.",
    sourceTitle,
    sourceUrl,
    curriculumVersion,
    confirms,
    moduleCoverage: moduleCoverage || (programmes.some((programme) => programme.years?.some((year) => year.modules?.length))
      ? "complete-for-recorded-programme"
      : "unavailable"),
    verifiedAt: sourceVerifiedAt,
    programmes,
    ...(researchStats ? { researchStats } : {}),
  });

  const programme = (programmeId, officialName, aliases = [], extra = {}) => ({
    programmeId,
    officialName,
    aliases,
    sourceStatus: "Verified official programme source",
    curriculumVersion: "Current page reviewed 2026-07-15",
    years: [],
    ...extra,
  });

  const nottinghamProgrammes = Array.isArray(window.CAREEROS_NOTTINGHAM_MALAYSIA_PROGRAMMES)
    ? window.CAREEROS_NOTTINGHAM_MALAYSIA_PROGRAMMES
    : [];
  const monashProgrammes = Array.isArray(window.CAREEROS_MONASH_MALAYSIA_PROGRAMMES)
    ? window.CAREEROS_MONASH_MALAYSIA_PROGRAMMES
    : [];
  const umProgrammes = Array.isArray(window.CAREEROS_UNIVERSITI_MALAYA_PROGRAMMES)
    ? window.CAREEROS_UNIVERSITI_MALAYA_PROGRAMMES
    : [];
  const ucsiProgrammes = Array.isArray(window.CAREEROS_UCSI_PROGRAMMES)
    ? window.CAREEROS_UCSI_PROGRAMMES
    : [];
  const utpProgrammes = Array.isArray(window.CAREEROS_UTP_PROGRAMMES)
    ? window.CAREEROS_UTP_PROGRAMMES
    : [];
  const apuProgrammes = Array.isArray(window.CAREEROS_APU_PROGRAMMES)
    ? window.CAREEROS_APU_PROGRAMMES
    : [];
  const readingMalaysiaProgrammes = Array.isArray(window.CAREEROS_READING_MALAYSIA_PROGRAMMES)
    ? window.CAREEROS_READING_MALAYSIA_PROGRAMMES
    : [];
  const southamptonMalaysiaProgrammes = Array.isArray(window.CAREEROS_SOUTHAMPTON_MALAYSIA_PROGRAMMES)
    ? window.CAREEROS_SOUTHAMPTON_MALAYSIA_PROGRAMMES
    : [];
  const taylorsProgrammes = Array.isArray(window.CAREEROS_TAYLORS_PROGRAMMES)
    ? window.CAREEROS_TAYLORS_PROGRAMMES
    : [];
  const sunwayProgrammes = Array.isArray(window.CAREEROS_SUNWAY_PROGRAMMES)
    ? window.CAREEROS_SUNWAY_PROGRAMMES
    : [];
  const usmProgrammes = Array.isArray(window.CAREEROS_USM_PROGRAMMES)
    ? window.CAREEROS_USM_PROGRAMMES
    : [];
  const utmProgrammes = Array.isArray(window.CAREEROS_UTM_PROGRAMMES)
    ? window.CAREEROS_UTM_PROGRAMMES
    : [];
  const ukmProgrammes = Array.isArray(window.CAREEROS_UKM_PROGRAMMES)
    ? window.CAREEROS_UKM_PROGRAMMES
    : [];
  const upmProgrammes = Array.isArray(window.CAREEROS_UPM_PROGRAMMES)
    ? window.CAREEROS_UPM_PROGRAMMES
    : [];
  const intiProgrammes = Array.isArray(window.CAREEROS_INTI_PROGRAMMES)
    ? window.CAREEROS_INTI_PROGRAMMES
    : [];

  window.CAREEROS_UNIVERSITY_SOURCE_MANIFEST = [
    sourceOnly({
      universityId: "um", university: "Universiti Malaya", campusLocation: "Kuala Lumpur", legacyExposedProgrammeCount: 74,
      sourceTitle: "Study@UM current undergraduate programme directory and programme structures",
      sourceUrl: "https://study.um.edu.my/programmes",
      curriculumVersion: "2026/2027 offered programme list; current programme structures reviewed 2026-07-16",
      sourceVerifiedAt: "2026-07-16",
      confirms: "Official Study@UM sources list 80 undergraduate programmes. One programme explicitly unavailable for 2026/2027 was excluded; 79 current programmes retain 85 pathway-aware partial curriculum records with named modules from their official programme structures.",
      moduleCoverage: "partial",
      programmes: umProgrammes,
    }),
    sourceOnly({
      universityId: "ukm", university: "Universiti Kebangsaan Malaysia", campusLocation: "Bangi / Kuala Lumpur", legacyExposedProgrammeCount: 72,
      sourceTitle: "FKAB Undergraduate Handbook 2025/2026",
      sourceUrl: "https://www.ukm.my/fkab/wp-content/Buku-Panduan-Prsiswazah/20252026_V1.pdf",
      curriculumVersion: "2025/2026 FKAB Undergraduate Handbook",
      sourceVerifiedAt: "2026-07-16",
      confirms: "The current official FKAB handbook supplies year- and semester-assigned structures for five engineering and architecture programmes. This is verified faculty coverage, not a complete UKM catalogue.",
      moduleCoverage: "partial",
      programmes: ukmProgrammes,
      researchStats: { programmesInspected: 5, programmesRetained: 5, programmeOnlyRecords: 0 },
    }),
    sourceOnly({
      universityId: "upm", university: "Universiti Putra Malaysia", campusLocation: "Serdang", legacyExposedProgrammeCount: 44,
      sourceTitle: "Faculty of Agriculture Bachelor Study Programme Handbook 2025/2026",
      sourceUrl: "https://akademik.upm.edu.my/upload/dokumen/20251006161830Fakulti_Pertanian_2025-2026.pdf",
      curriculumVersion: "2025/2026 Faculty of Agriculture handbook",
      sourceVerifiedAt: "2026-07-16",
      confirms: "The current official Faculty of Agriculture handbook supplies year- and semester-assigned study schemes for seven programmes. Only clean, explicitly published handbook rows are retained; this is not complete university-wide coverage.",
      moduleCoverage: "partial",
      programmes: upmProgrammes,
      researchStats: { programmesInspected: 7, programmesRetained: 7, programmeOnlyRecords: 0 },
    }),
    sourceOnly({
      universityId: "usm", university: "Universiti Sains Malaysia", campusLocation: "Penang / Kelantan / Nibong Tebal", legacyExposedProgrammeCount: 51,
      sourceTitle: "Current School of Mechanical Engineering and School of Aerospace Engineering curriculum pages",
      sourceUrl: "https://mechanical.eng.usm.my/index.php/en/menu1/mechanical-engineering/curriculum-overview",
      curriculumVersion: "Current curriculum pages reviewed 2026-07-16",
      sourceVerifiedAt: "2026-07-16",
      confirms: "Three current official engineering curriculum pages publish year, semester, course code, title and unit evidence. Coverage is limited to those three programmes.",
      moduleCoverage: "partial",
      programmes: usmProgrammes,
      researchStats: { programmesInspected: 3, programmesRetained: 3, programmeOnlyRecords: 0 },
    }),
    sourceOnly({
      universityId: "utm", university: "Universiti Teknologi Malaysia", campusLocation: "Johor Bahru / Kuala Lumpur", legacyExposedProgrammeCount: 38,
      sourceTitle: "Faculty of Science Undergraduate Academic Handbook 2025/2026",
      sourceUrl: "https://science.utm.my/undergraduate/wp-content/uploads/sites/584/2025/09/UGFS-Academic-Handbook-20252026-v2.pdf",
      curriculumVersion: "2025/2026 Faculty of Science handbook",
      sourceVerifiedAt: "2026-07-16",
      confirms: "The current official Faculty of Science handbook confirms eight programme structures. The imported records retain only explicitly parsed first-year module rows and are marked partial.",
      moduleCoverage: "partial",
      programmes: utmProgrammes,
      researchStats: { programmesInspected: 8, programmesRetained: 8, programmeOnlyRecords: 0 },
    }),
    sourceOnly({
      universityId: "utp", university: "Universiti Teknologi PETRONAS", campusLocation: "Seri Iskandar", legacyExposedProgrammeCount: 38,
      sourceTitle: "Current undergraduate programme curriculum structures and 2024 Undergraduate Student Handbook Part B",
      sourceUrl: "https://www.utp.edu.my/Pages/Admission/Home/Undergraduate.aspx",
      curriculumVersion: "Current programme structures reviewed 2026-07-16; 2024 Undergraduate Student Handbook Part B",
      sourceVerifiedAt: "2026-07-16",
      confirms: "The current directory lists 15 programmes. Fourteen publish semester curriculum tables with codes, credits and categories; Integrated Engineering remains programme-only.",
      moduleCoverage: "mixed",
      programmes: utpProgrammes,
    }),
    sourceOnly({
      universityId: "taylors", university: "Taylor's University", campusLocation: "Subang Jaya", legacyExposedProgrammeCount: 74,
      sourceTitle: "Bachelor of Computer Science Programme Structure",
      sourceUrl: "https://university.taylors.edu.my/en/study/explore-all-programmes/computer-science/undergraduate/bachelor-of-computer-science.html",
      curriculumVersion: "Current programme page reviewed 2026-07-16",
      sourceVerifiedAt: "2026-07-16",
      confirms: "Fifty-one current undergraduate pages were inspected. One module-bearing Computer Science programme is retained as twelve distinct specialisation and study-mode pathways; pages without verified year-assigned modules remain hidden.",
      moduleCoverage: "partial",
      programmes: taylorsProgrammes,
      researchStats: { programmePagesInspected: 51, moduleBearingProgrammePages: 1, pathwayRecordsRetained: 12, programmeOnlyPages: 50 },
    }),
    sourceOnly({
      universityId: "ucsi", university: "UCSI University", campusLocation: "Kuala Lumpur / Kuching / Springhill", legacyExposedProgrammeCount: 59,
      sourceTitle: "Current UCSI Malaysian-campus programme pages and Courses Offered sections",
      sourceUrl: "https://www.ucsiuniversity.edu.my/programmes",
      confirms: "Sixty-two current Malaysian-campus undergraduate and professional programme pages were inspected. Sixty publish year-assigned module lists usable by University OS; two music programmes retain unassigned module evidence and remain hidden.",
      curriculumVersion: "Current programme pages reviewed 2026-07-16",
      sourceVerifiedAt: "2026-07-16",
      moduleCoverage: "partial",
      programmes: ucsiProgrammes,
    }),
    sourceOnly({
      universityId: "apu", university: "Asia Pacific University of Technology & Innovation", campusLocation: "Kuala Lumpur", legacyExposedProgrammeCount: 0,
      sourceTitle: "Current APU undergraduate course directory and Degree Level programme pages",
      sourceUrl: "https://www.apu.edu.my/our-courses",
      confirms: "All 54 current undergraduate degree and specialism pages publish module lists across Degree Levels 1-3 or 1-4. Common and specialised groups remain distinct.",
      curriculumVersion: "Current programme pages reviewed 2026-07-16",
      sourceVerifiedAt: "2026-07-16",
      moduleCoverage: "partial",
      programmes: apuProgrammes,
    }),
    sourceOnly({
      universityId: "sunway", university: "Sunway University", campusLocation: "Bandar Sunway", legacyExposedProgrammeCount: 79,
      sourceTitle: "Current undergraduate programme pages and Programme Structure panels",
      sourceUrl: "https://sunwayuniversity.edu.my/courses/undergraduate",
      curriculumVersion: "Current programme pages reviewed 2026-07-16",
      sourceVerifiedAt: "2026-07-16",
      confirms: "Forty-four current undergraduate programme pages were inspected. Their visible year and elective panels provide module-bearing partial records; partnership information is retained as metadata and optional groups remain optional.",
      moduleCoverage: "partial",
      programmes: sunwayProgrammes,
      researchStats: { programmesInspected: 44, programmesRetained: 44, programmeOnlyRecords: 0 },
    }),
    sourceOnly({
      universityId: "uum", university: "Universiti Utara Malaysia", campusLocation: "Sintok / Kuala Lumpur", legacyExposedProgrammeCount: 44,
      sourceTitle: "Undergraduate - Local",
      sourceUrl: "https://www.uum.edu.my/admissions/application-guidelines/undergraduate-local",
      confirms: "Official programmes offered list; module structure was not published on the reviewed page.",
      programmes: [programme("uum-bcs-hons", "Bachelor of Computer Science with Honours", ["Computer Science"])],
    }),
    sourceOnly({
      universityId: "uitm", university: "Universiti Teknologi MARA", campusLocation: "Shah Alam / multiple campuses", legacyExposedProgrammeCount: 72,
      sourceTitle: "Faculty of Business and Management Programmes",
      sourceUrl: "https://fbm.uitm.edu.my/index.php/programmes",
      confirms: "Official programme code and name; campus-wide current module structure was not verified.",
      programmes: [programme("uitm-ba272-finance", "Bachelor of Business in Finance (Honours)", ["Finance"])],
    }),
    sourceOnly({
      universityId: "iium", university: "International Islamic University Malaysia", campusLocation: "Gombak / Kuantan / Pagoh", legacyExposedProgrammeCount: 59,
      sourceTitle: "Kulliyyah of Science Undergraduate Programmes",
      sourceUrl: "https://kulliyyah.iium.edu.my/kos/undergraduate-programmes/",
      confirms: "Official programme name and study-plan availability; the linked current module plan was not imported.",
      programmes: [programme("iium-bsc-applied-plant-sciences-hons", "Bachelor of Science in Applied Plant Sciences (Honours)", [])],
    }),
    sourceOnly({
      universityId: "uniten", university: "Universiti Tenaga Nasional", campusLocation: "Putrajaya / Muadzam Shah", legacyExposedProgrammeCount: 44,
      sourceTitle: "Undergraduate Programmes",
      sourceUrl: "https://www.uniten.edu.my/programme/undergraduate/",
      confirms: "Official current programme list and campus information; module structure was not shown.",
      programmes: [programme("uniten-bse-hons", "Bachelor in Software Engineering (Honours)", ["Software Engineering"])],
    }),
    sourceOnly({
      universityId: "mmu", university: "Multimedia University", campusLocation: "Cyberjaya / Melaka", legacyExposedProgrammeCount: 43,
      sourceTitle: "Full List of Programmes Offered",
      sourceUrl: "https://www.mmu.edu.my/full-list-of-programmes-offered/",
      confirms: "Official active programme, campus and accreditation list; module curriculum was not provided.",
      programmes: [programme("mmu-communication-strategic-hons", "Bachelor in Communication (Honours) (Strategic Communication)", ["Strategic Communication"])],
    }),
    sourceOnly({
      universityId: "utar", university: "Universiti Tunku Abdul Rahman", campusLocation: "Kampar / Sungai Long", legacyExposedProgrammeCount: 68,
      sourceTitle: "UTAR Programmes",
      sourceUrl: "https://study.utar.edu.my/programmes.php",
      confirms: "Official programme catalogue; current year-by-year module structure was not verified.",
      programmes: [programme("utar-bcs-hons", "Bachelor of Computer Science (Honours)", ["Computer Science"])],
    }),
    sourceOnly({
      universityId: "msu", university: "Management and Science University", campusLocation: "Shah Alam", legacyExposedProgrammeCount: 48,
      sourceTitle: "MSU Programmes",
      sourceUrl: "https://www.msu.edu.my/programmes",
      confirms: "Official programme catalogue identified, but no programme/module record was retained without a directly verifiable current curriculum.",
    }),
    sourceOnly({
      universityId: "inti", university: "INTI International University", campusLocation: "Nilai / Subang / Penang / Sabah", legacyExposedProgrammeCount: 66,
      sourceTitle: "Bachelor of Business (Honours) in International Business and Logistics & Supply Chain Management",
      sourceUrl: "https://newinti.edu.my/programme/bachelor-of-business-honours-in-international-business-and-logistics-supply-chain-management/",
      curriculumVersion: "Current programme page reviewed 2026-07-16",
      sourceVerifiedAt: "2026-07-16",
      confirms: "The official INTI-awarded and INTI International University-delivered programme page publishes modules by Years 1-3. Partner-university and other-campus curricula are not mixed into this record.",
      moduleCoverage: "partial",
      programmes: intiProgrammes,
      researchStats: { programmesInspected: 1, programmesRetained: 1, programmeOnlyRecords: 0 },
    }),
    sourceOnly({
      universityId: "segi", university: "SEGi University", campusLocation: "Kota Damansara", legacyExposedProgrammeCount: 68,
      sourceTitle: "Bachelor Degree",
      sourceUrl: "https://university.segi.edu.my/level-of-study/bachelor-degree/",
      confirms: "Official current bachelor programme listing; module structure was not verified.",
      programmes: [programme("segi-bmusic-hons", "Bachelor of Music (Honours)", [])],
    }),
    sourceOnly({
      universityId: "umpsa", university: "Universiti Malaysia Pahang Al-Sultan Abdullah", campusLocation: "Pahang", legacyExposedProgrammeCount: 39,
      sourceTitle: "Undergraduate Programme",
      sourceUrl: "https://admission.umpsa.edu.my/ug-programme",
      confirms: "Official programme codes and names; module structure was not published on the reviewed page.",
      programmes: [programme("umpsa-bcs-se-hons", "Bachelor of Computer Science (Software Engineering) with Honours", ["Software Engineering"])],
    }),
    sourceOnly({
      universityId: "unimap", university: "Universiti Malaysia Perlis", campusLocation: "Perlis", legacyExposedProgrammeCount: 31,
      sourceTitle: "List of Programmes 2024",
      sourceUrl: "https://www.unimap.edu.my/images/admission/List%20of%20Programmes_2024.pdf",
      curriculumVersion: "2024 programme list",
      confirms: "Official programme-list PDF identified; no current module-level curriculum was verified.",
    }),
    sourceOnly({
      universityId: "upsi", university: "Universiti Pendidikan Sultan Idris", campusLocation: "Tanjong Malim", legacyExposedProgrammeCount: 44,
      sourceTitle: "UPSI Faculties: Academic Programs",
      sourceUrl: "https://www.upsi.edu.my/faculty/",
      confirms: "Official current faculty programme list; module structure was not verified.",
      programmes: [programme("upsi-bse-educational-software-hons", "Bachelor Of Software Engineering (Educational Software) With Honours", ["Software Engineering"])],
    }),
    sourceOnly({
      universityId: "monash-malaysia", university: "Monash University Malaysia", campusLocation: "Bandar Sunway", legacyExposedProgrammeCount: 49,
      sourceTitle: "Undergraduate Courses in Malaysia, 2026 Malaysia Course Maps, and 2026 Monash Handbook",
      sourceUrl: "https://www.monash.edu.my/study/undergraduate",
      curriculumVersion: "2026 Malaysia programme list and published course maps",
      sourceVerifiedAt: "2026-07-16",
      confirms: "Official Malaysia sources confirm 36 current taught undergraduate programmes. Published 2026 course maps support 27 partial pathway records; 26 records remain programme-only where a reliable module map was unavailable.",
      moduleCoverage: "mixed",
      programmes: monashProgrammes,
    }),
    sourceOnly({
      universityId: "nottingham-malaysia", university: "University of Nottingham Malaysia", campusLocation: "Semenyih", legacyExposedProgrammeCount: 56,
      sourceTitle: "Find Undergraduate Degree Courses 2026 and Malaysia Curriculum Catalogue",
      sourceUrl: "https://www.nottingham.edu.my/Study/Undergraduate-courses/Find-an-undergraduate-course/Find-a-course.aspx",
      curriculumVersion: "2026 Academic Year",
      sourceVerifiedAt: "2026-07-16",
      confirms: "Official finder confirms 36 current undergraduate degrees. The Foundation Programme is retained separately. Programme structures use the public 2026 Malaysia Curriculum Catalogue, with current UNM course pages used only for explicitly labelled partial module evidence where catalogue years were unavailable.",
      moduleCoverage: "mixed",
      programmes: nottinghamProgrammes,
    }),
    sourceOnly({
      universityId: "reading-malaysia", university: "University of Reading Malaysia", campusLocation: "Iskandar Puteri", legacyExposedProgrammeCount: 46,
      sourceTitle: "Malaysia campus Courses & Programmes pages",
      sourceUrl: "https://www.reading.edu.my/for-future-students/courses-programmes",
      curriculumVersion: "Current Malaysia programme pages reviewed 2026-07-16",
      sourceVerifiedAt: "2026-07-16",
      confirms: "Eight current Malaysia-campus bachelor pages were inspected. All eight now publish year-assigned module structures and are retained; optional and placement components remain explicitly labelled.",
      moduleCoverage: "partial",
      programmes: readingMalaysiaProgrammes,
      researchStats: { programmesInspected: 8, programmesRetained: 8, programmeOnlyRecords: 0 },
    }),
    sourceOnly({
      universityId: "heriot-watt-malaysia", university: "Heriot-Watt University Malaysia", campusLocation: "Putrajaya", legacyExposedProgrammeCount: 42,
      sourceTitle: "Malaysia Tuition Fees 2026/2027",
      sourceUrl: "https://www.hw.ac.uk/malaysia/study/fees-and-funding/tuition-fees",
      curriculumVersion: "2026/2027 programme list",
      confirms: "Official Malaysia-campus programme name; year-by-year modules were not verified.",
      programmes: [programme("hwum-bsc-computing-science-hons", "BSc (Hons) Computing Science", ["Computer Science"])],
    }),
    sourceOnly({
      universityId: "southampton-malaysia", university: "University of Southampton Malaysia", campusLocation: "Iskandar Puteri", legacyExposedProgrammeCount: 42,
      sourceTitle: "University of Southampton Malaysia undergraduate course pages and Modules sections",
      sourceUrl: "https://www.southampton.ac.uk/my/undergraduate/courses.page",
      curriculumVersion: "Current Malaysia course pages reviewed 2026-07-16",
      sourceVerifiedAt: "2026-07-16",
      confirms: "Thirteen current Malaysia course pages were inspected. Eight publish year-assigned module structures and are retained; five pages without assigned module evidence remain programme-only and hidden. Split-campus engineering delivery is recorded explicitly.",
      moduleCoverage: "mixed",
      programmes: southamptonMalaysiaProgrammes,
      researchStats: { programmesInspected: 13, programmesRetained: 8, programmeOnlyRecords: 5 },
    }),
    sourceOnly({
      universityId: "newcastle-malaysia", university: "Newcastle University Medicine Malaysia", campusLocation: "Iskandar Puteri", legacyExposedProgrammeCount: 20,
      sourceTitle: "Undergraduate and Foundation Study",
      sourceUrl: "https://www.ncl.ac.uk/numed/study-with-us/undergraduate-and-foundation-study/",
      confirms: "Official Malaysia-campus undergraduate list; the integrated medical curriculum does not publish a conventional complete module list on this page.",
      programmes: [programme("numed-mbbs", "Bachelor of Medicine, Bachelor of Surgery (MBBS)", ["Medicine"])],
    }),
    sourceOnly({
      universityId: "curtin-malaysia", university: "Curtin University Malaysia", campusLocation: "Miri", legacyExposedProgrammeCount: 48,
      sourceTitle: "Undergraduate Studies",
      sourceUrl: "https://curtin.edu.my/study/undergraduate/",
      confirms: "Official Malaysia-campus undergraduate catalogue; course structures are managed through Curtin systems and no complete year list was imported.",
      programmes: [programme("curtin-bachelor-computing", "Bachelor of Computing", ["Computer Science", "Information Technology"])],
    }),
    sourceOnly({
      universityId: "swinburne-sarawak", university: "Swinburne University of Technology Sarawak", campusLocation: "Kuching", legacyExposedProgrammeCount: 44,
      sourceTitle: "Bachelor of Computer Science",
      sourceUrl: "https://www.swinburne.edu.my/courses/bachelor-of-computer-science/",
      confirms: "Official programme, core/major units, codes and credits. The page does not assign units to study years, so no year-specific modules are rendered.",
      programmes: [programme("swinburne-bcs", "Bachelor of Computer Science", ["Computer Science"], {
        curriculumVersion: "Current programme page reviewed 2026-07-15",
        unassignedModuleEvidence: [
          { code: "COS10009", title: "Introduction to Programming", type: "Core", credits: "12.5" },
          { code: "COS10026", title: "Web Technology Project", type: "Core", credits: "12.5" },
          { code: "TNE10006", title: "Networks and Switching", type: "Core", credits: "12.5" },
          { code: "COS10004", title: "Computer Systems", type: "Core", credits: "12.5" },
          { code: "COS20007", title: "Object Oriented Programming", type: "Core", credits: "12.5" },
          { code: "COS10025", title: "Technology in an Indigenous Context Project", type: "Core", credits: "12.5" },
          { code: "COS40005", title: "Computing Technology Project A", type: "Core", credits: "12.5" },
          { code: "COS40006", title: "Computing Technology Project B", type: "Core", credits: "12.5" },
        ],
      })],
    }),
    sourceOnly({
      universityId: "xiamen-malaysia", university: "Xiamen University Malaysia", campusLocation: "Sepang", legacyExposedProgrammeCount: 50,
      sourceTitle: "Foundation in Arts and Social Science 2025",
      sourceUrl: "https://www.xmu.edu.my/sites/default/files/2025-10/Foundation%20in%20Arts%20and%20Social%20Science_0.pdf",
      curriculumVersion: "2025 publication",
      confirms: "Official PDF confirms progression programme names; it does not publish their year-by-year undergraduate modules.",
      programmes: [programme("xmum-management-ecommerce-hons", "Bachelor of Management in E-Commerce (Honours)", ["Business", "E-Commerce"])],
    }),
  ];

  const runtimeUniversityIds = [
    "nottingham-malaysia", "monash-malaysia", "um", "ucsi", "utp", "apu",
    "reading-malaysia", "southampton-malaysia", "taylors", "sunway", "usm", "utm", "ukm", "upm", "inti",
  ];
  const runtimeManifest = runtimeUniversityIds
    .map((universityId) => window.CAREEROS_UNIVERSITY_SOURCE_MANIFEST
      .find((entry) => entry.universityId === universityId))
    .filter(Boolean);
  const activeProgrammes = runtimeManifest.flatMap((entry) => entry.programmes);
  const selectableProgrammes = activeProgrammes.filter((entry) => entry.curriculumCoverage !== "programme-only"
    && entry.years?.some((year) => year.modules?.length));
  const verifiedModules = activeProgrammes.flatMap((entry) => entry.years?.flatMap((year) => year.modules || []) || []);

  window.CAREEROS_UNIVERSITY_SOURCE_MANIFEST_META = {
    verifiedAt: "2026-07-16",
    universitiesInspected: 30,
    selectableUniversities: runtimeManifest.length,
    runtimeUniversityIds,
    legacyProgrammeStringsAudited: 1552,
    activeVerifiedProgrammes: selectableProgrammes.length,
    fullyVerifiedProgrammes: selectableProgrammes.filter((entry) => entry.curriculumCoverage === "complete"
      || (!entry.curriculumCoverage && entry.years?.some((year) => year.modules?.length))).length,
    partialVerifiedProgrammes: selectableProgrammes.filter((entry) => entry.curriculumCoverage === "partial").length,
    programmeOnlyRecords: activeProgrammes.filter((entry) => entry.curriculumCoverage === "programme-only").length,
    hiddenUnassignedProgrammeRecords: activeProgrammes.filter((entry) => entry.curriculumCoverage !== "programme-only"
      && !entry.years?.some((year) => year.modules?.length)).length,
    verifiedModules: verifiedModules.length,
    methodology: "Official university domains only; unavailable fields remain empty and unverified legacy labels are excluded.",
  };
}());
