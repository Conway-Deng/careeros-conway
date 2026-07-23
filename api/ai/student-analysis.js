const { getSiliconFlowConfig } = require("../../server/ai-provider");
const { handleStudentAnalysis } = require("../../server/student-analysis-endpoint");

module.exports = async function studentAnalysis(req,res) {
  await handleStudentAnalysis(req,res,getSiliconFlowConfig());
};
