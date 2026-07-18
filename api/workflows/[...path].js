const { handleConnectedWorkflowsApi } = require("../../server/connected-workflows-api");
module.exports = async function workflows(req,res){const suffix=Array.isArray(req.query?.path)?req.query.path.join("/"):String(req.query?.path||"");await handleConnectedWorkflowsApi(req,res,`/api/workflows/${suffix}`);};
