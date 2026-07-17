const { getSiliconFlowConfig } = require("../../server/ai-provider");
const { handleCandidateCourseAnalysis } = require("../../server/candidate-course-analysis-endpoint");
module.exports = async function analyzeCoursePlan(req, res) { await handleCandidateCourseAnalysis(req, res, getSiliconFlowConfig()); };
