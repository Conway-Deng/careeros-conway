// Vercel Serverless Function entrypoint for POST /api/university/pathway-insights/analyze
const { handlePathwayInsightsAnalyze } = require("../../../server/pathway-insights-endpoint");
const { getSiliconFlowConfig } = require("../../../server/ai-provider");

module.exports = async function analyzePathwayInsights(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ ok: false, error: "Method not allowed. Use POST." });
    return;
  }

  // Ensure res.status and res.json helpers exist for Vercel environment compatibility
  if (typeof res.status !== "function") {
    res.status = function (statusCode) {
      res.statusCode = statusCode;
      return res;
    };
  }
  if (typeof res.json !== "function") {
    res.json = function (data) {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify(data));
      return res;
    };
  }

  const config = getSiliconFlowConfig();
  await handlePathwayInsightsAnalyze(req, res, config);
};
