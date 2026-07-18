const { handleCandidateProfileApi } = require("../../../server/candidate-profile-api");
module.exports = async function profilePath(req,res){const pathname=new URL(req.url,"http://localhost").pathname;await handleCandidateProfileApi(req,res,pathname);};
