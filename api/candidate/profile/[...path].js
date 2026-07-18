const { handleCandidateProfileApi } = require("../../../server/candidate-profile-api");
module.exports = async function profilePath(req,res){const suffix=Array.isArray(req.query?.path)?req.query.path.join("/"):String(req.query?.path||"");await handleCandidateProfileApi(req,res,`/api/candidate/profile/${suffix}`);};
