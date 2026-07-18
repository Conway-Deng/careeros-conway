const { getSiliconFlowConfig } = require("../../server/ai-provider");
const { handleCandidateLifePlan } = require("../../server/candidate-life-plan-endpoint");
module.exports = async function lifePlan(req,res){await handleCandidateLifePlan(req,res,getSiliconFlowConfig());};
