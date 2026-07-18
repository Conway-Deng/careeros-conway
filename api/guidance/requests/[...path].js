const { handleThreePortalApi } = require("../../../server/three-portal-api");
module.exports = async function guidanceRequestPath(req,res){const pathname=new URL(req.url,"http://localhost").pathname;await handleThreePortalApi(req,res,pathname);};
