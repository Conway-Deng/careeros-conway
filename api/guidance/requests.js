const { handleThreePortalApi } = require("../../server/three-portal-api");
module.exports = async function guidanceRequests(req,res){await handleThreePortalApi(req,res,"/api/guidance/requests");};
