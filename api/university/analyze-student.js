const { handleUniversityAnalysisRequest } = require("../../server/university-analysis-endpoint");

module.exports = async function analyzeStudent(req, res) {
  const config = {
    provider: String(process.env.CAREEROS_AI_PROVIDER || "").trim().toLowerCase(),
    apiKey: String(process.env.SILICONFLOW_API_KEY || "").trim(),
    baseUrl: String(process.env.SILICONFLOW_BASE_URL || "").trim(),
    model: String(process.env.SILICONFLOW_MODEL || "Qwen/Qwen3-8B").trim() || "Qwen/Qwen3-8B",
  };
  await handleUniversityAnalysisRequest(req, res, config);
};
