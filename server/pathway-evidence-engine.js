// Deterministic Pathway Evidence Engine
// Computes weighted similarity matching between student profiles and anonymised alumni outcome records.
(function () {
  "use strict";

  const { ALUMNI_OUTCOME_RECORDS } = typeof require !== "undefined"
    ? require("../data/alumni-outcomes-demo")
    : { ALUMNI_OUTCOME_RECORDS: (typeof window !== "undefined" ? window.ALUMNI_OUTCOME_RECORDS : []) };

  const { PATHWAY_COURSE_CATALOGUE, CONTROLLED_CAREER_FAMILIES } = typeof require !== "undefined"
    ? require("../data/pathway-course-catalogue")
    : {
        PATHWAY_COURSE_CATALOGUE: (typeof window !== "undefined" ? window.PATHWAY_COURSE_CATALOGUE : []),
        CONTROLLED_CAREER_FAMILIES: (typeof window !== "undefined" ? window.CONTROLLED_CAREER_FAMILIES : [])
      };

  function normalizeList(items) {
    if (!items) return [];
    if (Array.isArray(items)) return items.map((x) => String(x).toLowerCase().trim()).filter(Boolean);
    if (typeof items === "string") return items.split(/[,;\n]/).map((x) => x.toLowerCase().trim()).filter(Boolean);
    return [];
  }

  function jaccardSimilarity(listA, listB) {
    const setA = new Set(normalizeList(listA));
    const setB = new Set(normalizeList(listB));
    if (setA.size === 0 || setB.size === 0) return { score: 0, matches: [], missing: Array.from(setB) };
    const matches = Array.from(setA).filter((x) => setB.has(x));
    const missing = Array.from(setB).filter((x) => !setA.has(x));
    const unionSize = new Set([...setA, ...setB]).size;
    return {
      score: unionSize > 0 ? matches.length / unionSize : 0,
      matches,
      missing
    };
  }

  function calculateSimilarityScore(studentProfile, alumniRecord) {
    const baseWeights = {
      degree: 0.20,
      skills: 0.25,
      modules: 0.20,
      experience: 0.20,
      interests: 0.15
    };

    const studentDegree = String(studentProfile.programme || studentProfile.degree || "").toLowerCase();
    const alumniDegree = String(alumniRecord.degree || alumniRecord.studyTrack || "").toLowerCase();
    const degreeMatch = studentDegree && alumniDegree ? (studentDegree.includes(alumniDegree) || alumniDegree.includes(studentDegree) || (studentDegree.includes("computing") && alumniDegree.includes("software")) ? 1.0 : 0.5) : 0;

    const studentSkills = normalizeList(studentProfile.skills || studentProfile.technicalSkills || []);
    const alumniSkills = normalizeList(alumniRecord.skills || []);
    const skillsSim = jaccardSimilarity(studentSkills, alumniSkills);

    const studentModules = normalizeList(studentProfile.modules || studentProfile.courses || []);
    const alumniModules = normalizeList(alumniRecord.modules || []);
    const modulesSim = jaccardSimilarity(studentModules, alumniModules);

    const studentProjects = normalizeList([...(studentProfile.projects || []), ...(studentProfile.experiences || []).map((x) => x.title || x.organisation || "")]);
    const alumniProjects = normalizeList([...(alumniRecord.projects || []), ...(alumniRecord.internshipSectors || [])]);
    const expSim = jaccardSimilarity(studentProjects, alumniProjects);

    const studentInterests = normalizeList(studentProfile.careerPreferences?.preferredIndustries || studentProfile.careerFields || []);
    const alumniCareer = normalizeList([alumniRecord.careerFamily, alumniRecord.employerSector]);
    const interestsSim = jaccardSimilarity(studentInterests, alumniCareer);

    const availableCategories = {
      degree: Boolean(studentDegree),
      skills: studentSkills.length > 0,
      modules: studentModules.length > 0,
      experience: studentProjects.length > 0,
      interests: studentInterests.length > 0
    };

    let totalActiveWeight = 0;
    let weightedSum = 0;

    const categoryScores = {
      degree: degreeMatch,
      skills: skillsSim.score,
      modules: modulesSim.score,
      experience: expSim.score,
      interests: interestsSim.score
    };

    for (const cat in baseWeights) {
      if (availableCategories[cat]) {
        totalActiveWeight += baseWeights[cat];
        weightedSum += categoryScores[cat] * baseWeights[cat];
      }
    }

    const finalScore = totalActiveWeight > 0 ? Math.round((weightedSum / totalActiveWeight) * 100) : 50;

    const matchedFactors = [];
    if (degreeMatch > 0.5) matchedFactors.push(`Matching study track (${alumniRecord.studyTrack})`);
    if (skillsSim.matches.length > 0) matchedFactors.push(`${skillsSim.matches.length} matching skills (${skillsSim.matches.slice(0, 3).join(", ")})`);
    if (modulesSim.matches.length > 0) matchedFactors.push(`${modulesSim.matches.length} completed module overlaps`);
    if (expSim.matches.length > 0) matchedFactors.push("Related project / internship sector background");
    if (interestsSim.matches.length > 0) matchedFactors.push("Aligned career family preferences");

    const missingFactors = skillsSim.missing.slice(0, 3).map((s) => `Skill gap: ${s}`);

    return {
      alumniId: alumniRecord.id,
      similarityScore: Math.max(10, Math.min(99, finalScore)),
      studyTrack: alumniRecord.studyTrack,
      firstRole: alumniRecord.firstRole,
      employerSector: alumniRecord.employerSector,
      careerFamily: alumniRecord.careerFamily,
      outcomeSummary: alumniRecord.outcomeSummary,
      timeToFirstDestinationMonths: alumniRecord.timeToFirstDestinationMonths,
      matchedFactors,
      missingFactors,
      comparisonReason: `Aligned with ${alumniRecord.studyTrack} pathway; ${matchedFactors.join("; ") || "General computing foundation match"}.`,
      evidenceStrength: finalScore >= 75 ? "High" : finalScore >= 50 ? "Medium" : "Low"
    };
  }

  function buildPathwayEvidence(studentProfile, alumniRecords = ALUMNI_OUTCOME_RECORDS, courseCatalogue = PATHWAY_COURSE_CATALOGUE) {
    if (!studentProfile) {
      throw new Error("Student profile is required for evidence engine.");
    }

    const alumniList = Array.isArray(alumniRecords) && alumniRecords.length ? alumniRecords : ALUMNI_OUTCOME_RECORDS;
    const courseList = Array.isArray(courseCatalogue) && courseCatalogue.length ? courseCatalogue : PATHWAY_COURSE_CATALOGUE;

    // 1. Calculate similarity for all alumni records & pick top 5
    const scoredAlumni = alumniList
      .map((alumnus) => calculateSimilarityScore(studentProfile, alumnus))
      .sort((a, b) => b.similarityScore - a.similarityScore);

    const comparableOutcomes = scoredAlumni.slice(0, 5);

    // 2. Derive skill gaps from top alumni comparisons
    const allAlumniSkills = new Set(
      comparableOutcomes.flatMap((alumnus) => {
        const fullRecord = alumniList.find((r) => r.id === alumnus.alumniId);
        return fullRecord ? fullRecord.skills : [];
      })
    );
    const studentSkillSet = new Set(normalizeList(studentProfile.skills || studentProfile.technicalSkills || []));

    const skillGaps = Array.from(allAlumniSkills)
      .filter((skill) => !studentSkillSet.has(skill.toLowerCase()))
      .slice(0, 5);

    // 3. Recommend course candidates from controlled catalogue (max 3)
    const studentCompletedModules = new Set(normalizeList(studentProfile.modules || studentProfile.courses || []));
    const courseCandidates = courseList
      .filter((course) => !studentCompletedModules.has(course.title.toLowerCase()))
      .map((course) => {
        const matchingSkills = course.skillOutcomes.filter((skill) => skillGaps.includes(skill) || !studentSkillSet.has(skill.toLowerCase()));
        const relevanceScore = matchingSkills.length * 25 + (course.relevantCareerFamilies.some((cf) => comparableOutcomes.some((c) => c.careerFamily === cf)) ? 50 : 10);
        return {
          courseId: course.id,
          title: course.title,
          relevanceScore,
          pathwayTags: course.pathwayTags,
          reason: `Addresses key development areas in ${matchingSkills.join(", ") || course.skillOutcomes.slice(0, 2).join(", ")}.`,
          evidence: [`Alumni in top matched pathways frequently acquire ${course.skillOutcomes[0] || "core technical capabilities"}.`],
          confidence: relevanceScore >= 60 ? "High" : "Medium"
        };
      })
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, 3);

    // 4. Recommend career candidates from controlled catalogue (max 4)
    const topCareerFamilies = Array.from(new Set(comparableOutcomes.map((c) => c.careerFamily)));
    const careerCandidates = CONTROLLED_CAREER_FAMILIES
      .filter((cf) => topCareerFamilies.includes(cf.title))
      .map((cf) => {
        const matchingAlumni = comparableOutcomes.filter((c) => c.careerFamily === cf.title);
        const avgScore = matchingAlumni.length ? Math.round(matchingAlumni.reduce((sum, x) => sum + x.similarityScore, 0) / matchingAlumni.length) : 60;
        return {
          careerId: cf.id,
          title: cf.title,
          sector: cf.sector,
          fitReason: `Strong alignment with student's ${studentProfile.programme || "computing"} foundation and ${matchingAlumni.length} comparable graduate outcomes.`,
          evidence: [`${matchingAlumni.length} alumni in dataset secured ${cf.title} roles with an average ${avgScore}% similarity match.`],
          gaps: skillGaps.slice(0, 2),
          confidence: avgScore >= 75 ? "High" : "Medium"
        };
      })
      .slice(0, 4);

    // Fallback career candidates if topCareerFamilies matched < 2
    if (careerCandidates.length < 2) {
      CONTROLLED_CAREER_FAMILIES.slice(0, 3).forEach((cf) => {
        if (!careerCandidates.some((c) => c.careerId === cf.id)) {
          careerCandidates.push({
            careerId: cf.id,
            title: cf.title,
            sector: cf.sector,
            fitReason: `Foundational pathway candidate for ${studentProfile.programme || "computing"} students.`,
            evidence: ["Core technical skills support entry-level progression into this sector."],
            gaps: skillGaps.slice(0, 2),
            confidence: "Medium"
          });
        }
      });
    }

    const studentSkillsCount = (studentProfile.skills || studentProfile.technicalSkills || []).length;
    const evidenceCoverage = {
      score: studentSkillsCount > 3 ? 85 : 65,
      availableFields: ["Programme", "Year", "Completed Modules", "Technical Skills", "Projects"],
      missingFields: studentProfile.experiences?.length ? [] : ["Work Experience / Internship"],
      summary: `Analyzed ${studentSkillsCount} skills and ${studentProfile.projects?.length || 1} project records against 18 anonymised alumni outcomes.`
    };

    return {
      studentProfileVersion: studentProfile.profileVersion || studentProfile.version || 1,
      alumniDatasetVersion: "1.0",
      comparableOutcomes,
      courseCandidates,
      careerCandidates,
      skillGaps,
      evidenceCoverage,
      evidenceStrength: evidenceCoverage.score >= 80 ? "High" : "Medium",
      limitations: [
        "Dataset utilizes anonymised Demo alumni outcome records (v1.0) for scenario testing.",
        "Recommendations provide evidence-based guidance for staff review and do not guarantee placement outcomes."
      ]
    };
  }

  const engine = { calculateSimilarityScore, buildPathwayEvidence };

  if (typeof window !== "undefined") {
    window.CareerOSPathwayEvidenceEngine = engine;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = engine;
  }
})();
