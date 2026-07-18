const { handleConnectedWorkflowsApi } = require("../../server/connected-workflows-api");
module.exports = async function workflows(req,res){const pathname=new URL(req.url,"http://localhost").pathname;await handleConnectedWorkflowsApi(req,res,pathname);};
