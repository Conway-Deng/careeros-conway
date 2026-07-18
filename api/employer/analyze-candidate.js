const { getSiliconFlowConfig } = require("../../server/ai-provider");
const { handleEmployerCandidateAnalysis } = require("../../server/employer-candidate-analysis-endpoint");
module.exports = async function analyzeCandidate(req,res){await handleEmployerCandidateAnalysis(req,res,getSiliconFlowConfig());};
