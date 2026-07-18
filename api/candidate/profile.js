const { handleCandidateProfileApi } = require("../../server/candidate-profile-api");
module.exports = async function profile(req,res){await handleCandidateProfileApi(req,res,"/api/candidate/profile");};
