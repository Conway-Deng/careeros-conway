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

  const ucsiSourceUrl = "https://www.ucsiuniversity.edu.my/programmes/bachelor-computer-science-honours";
  const ucsiModules = {
    1: [
      "Introduction to Programming",
      "Discrete Mathematics",
      "Computer Organisation and Architecture",
      "Database Management Systems",
      "Object-Oriented Programming",
      "Object-Oriented Analysis and Design",
      "Database Administration",
      "Introduction to Internet Technologies",
      "Co-Operative Placement 1",
    ],
    2: [
      "Data Structures and Algorithms",
      "Mobile Commerce",
      "Introduction to Human Computer Interaction",
      "Operating Systems",
      "Database Design",
      "Research Methods in Computing",
      "Networking",
      "Software Project Management",
      "Multimedia Programming",
      "Business System Development Tools",
      "Cloud Computing",
      "Database Technology",
    ],
    3: [
      "Programming for Computer Science",
      "Object-Oriented Methods",
      "Project Formulation",
      "Application Layer Programming",
      "Network Security Design",
      "Business Case Project",
      "Project Design and Implementation",
      "Intelligent Systems",
      "Web Programming",
      "Co-Operative Placement 2",
      "Co-Operative Placement 3",
    ],
  };
  const ucsiYears = Object.entries(ucsiModules).map(([year, titles]) => ({
    year: Number(year),
    modules: titles.map((title, index) => ({
      moduleId: `ucsi-bcs-y${year}-${index + 1}`,
      code: "",
      title,
      type: "",
      credits: "",
      semester: "",
      sourceUrl: ucsiSourceUrl,
      sourceTitle: "Bachelor of Computer Science (Honours)",
      sourceStatus: "Verified official module catalogue",
      verifiedAt,
    })),
  }));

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
      sourceTitle: "FTSM UKM Bachelor Programme",
      sourceUrl: "https://ftsm.ukm.my/v6/undergraduate",
      confirms: "Current official bachelor programme list; module structure was not verified for the current curriculum.",
      programmes: [programme("ukm-bcs-hons", "Bachelor in Computer Science with Honours", ["Computer Science"])],
    }),
    sourceOnly({
      universityId: "upm", university: "Universiti Putra Malaysia", campusLocation: "Serdang", legacyExposedProgrammeCount: 44,
      sourceTitle: "Programme of Study - Faculty of Computer Science and Information Technology",
      sourceUrl: "https://fsktm.upm.edu.my/academic/undergraduate/programme_of_study-382",
      confirms: "Official programme list updated 2 April 2026; current year-by-year modules were not available on the reviewed page.",
      programmes: [programme("upm-bse-hons", "Bachelor in Software Engineering with Honours", ["Software Engineering"])],
    }),
    sourceOnly({
      universityId: "usm", university: "Universiti Sains Malaysia", campusLocation: "Penang / Kelantan / Nibong Tebal", legacyExposedProgrammeCount: 51,
      sourceTitle: "Undergraduate Programme Malaysian",
      sourceUrl: "https://admission.usm.my/undergraduate/undergraduate-malaysian",
      confirms: "Official programme catalogue and selected detailed course lists; no legacy broad category was mapped to a specific USM specialisation.",
    }),
    sourceOnly({
      universityId: "utm", university: "Universiti Teknologi Malaysia", campusLocation: "Johor Bahru / Kuala Lumpur", legacyExposedProgrammeCount: 38,
      sourceTitle: "Undergraduate Programmes Offered",
      sourceUrl: "https://admission.utm.my/offered-allcourses-international/",
      confirms: "Official programme name; current programme-level module structure was not verified.",
      programmes: [programme("utm-bse-hons", "Bachelor in Software Engineering with Honours", ["Software Engineering"])],
    }),
    sourceOnly({
      universityId: "utp", university: "Universiti Teknologi PETRONAS", campusLocation: "Seri Iskandar", legacyExposedProgrammeCount: 38,
      sourceTitle: "Undergraduate Programmes",
      sourceUrl: "https://www.utp.edu.my/Pages/Admission/Home/Undergraduate.aspx",
      confirms: "Official undergraduate programme list; module-level curriculum was not verified from the public page.",
      programmes: [programme("utp-bcs-hons", "Bachelor of Computer Science (Hons)", ["Computer Science"])],
    }),
    sourceOnly({
      universityId: "taylors", university: "Taylor's University", campusLocation: "Subang Jaya", legacyExposedProgrammeCount: 74,
      sourceTitle: "Explore All Programmes",
      sourceUrl: "https://university.taylors.edu.my/en/study/explore-all-programmes.html",
      confirms: "Official programme catalogue; year-by-year modules were not verified.",
      programmes: [programme("taylors-banking-finance-hons", "Bachelor of Banking and Finance (Honours)", ["Banking", "Finance"])],
    }),
    sourceOnly({
      universityId: "ucsi", university: "UCSI University", campusLocation: "Kuala Lumpur", legacyExposedProgrammeCount: 59,
      sourceTitle: "Bachelor of Computer Science (Honours)", sourceUrl: ucsiSourceUrl,
      confirms: "Official programme page with complete Courses Offered lists for Years 1, 2 and 3. Codes, credits, semesters and core/elective status are not stated.",
      curriculumVersion: "Current programme page reviewed 2026-07-15",
      programmes: [programme("ucsi-bcs-hons", "Bachelor of Computer Science (Honours)", ["Computer Science"], {
        sourceStatus: "Verified official module catalogue",
        sourceUrl: ucsiSourceUrl,
        sourceTitle: "Bachelor of Computer Science (Honours)",
        curriculumVersion: "Current programme page reviewed 2026-07-15",
        years: ucsiYears,
      })],
    }),
    sourceOnly({
      universityId: "sunway", university: "Sunway University", campusLocation: "Bandar Sunway", legacyExposedProgrammeCount: 79,
      sourceTitle: "Bachelor of Science (Honours) in Computer Science",
      sourceUrl: "https://sunwayuniversity.edu.my/faculty-of-engineering-and-technology/courses/bachelor-of-science-honours-computer-science",
      confirms: "Official programme name and 2026 programme page; year-by-year module structure was not verified.",
      programmes: [programme("sunway-bsc-computer-science-hons", "Bachelor of Science (Honours) in Computer Science", ["Computer Science"])],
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
      sourceTitle: "Undergraduate Programmes",
      sourceUrl: "https://newinti.edu.my/academic-programmes/undergraduate/",
      confirms: "Official undergraduate programme page; module structure was not verified.",
      programmes: [programme("inti-business-hrm-hons", "Bachelor of Business (Honours) Human Resource Management", ["Human Resource Management"])],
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
      sourceTitle: "Courses & Programmes",
      sourceUrl: "https://www.reading.edu.my/programmes",
      confirms: "Official Malaysia-campus programme list; module structure was not verified.",
      programmes: [programme("reading-llb", "Bachelor of Laws (LL.B)", ["Law"])],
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
      sourceTitle: "Undergraduate Degree Courses",
      sourceUrl: "https://www.southamptonmalaysia.edu.my/study/undergraduate",
      confirms: "Official Malaysia-campus study source identified; no programme/module record was retained without a directly verifiable current page.",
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

  const runtimeUniversityIds = ["nottingham-malaysia", "monash-malaysia", "um"];
  const runtimeManifest = runtimeUniversityIds
    .map((universityId) => window.CAREEROS_UNIVERSITY_SOURCE_MANIFEST
      .find((entry) => entry.universityId === universityId))
    .filter(Boolean);
  const activeProgrammes = runtimeManifest.flatMap((entry) => entry.programmes);
  const verifiedModules = activeProgrammes.flatMap((entry) => entry.years?.flatMap((year) => year.modules || []) || []);

  window.CAREEROS_UNIVERSITY_SOURCE_MANIFEST_META = {
    verifiedAt: "2026-07-16",
    universitiesInspected: 30,
    selectableUniversities: runtimeManifest.length,
    runtimeUniversityIds,
    legacyProgrammeStringsAudited: 1552,
    activeVerifiedProgrammes: activeProgrammes.length,
    fullyVerifiedProgrammes: activeProgrammes.filter((entry) => entry.curriculumCoverage === "complete"
      || (!entry.curriculumCoverage && entry.years?.some((year) => year.modules?.length))).length,
    partialVerifiedProgrammes: activeProgrammes.filter((entry) => entry.curriculumCoverage === "partial").length,
    programmeOnlyRecords: activeProgrammes.filter((entry) => !entry.years?.some((year) => year.modules?.length)).length,
    verifiedModules: verifiedModules.length,
    methodology: "Official university domains only; unavailable fields remain empty and unverified legacy labels are excluded.",
  };
}());
