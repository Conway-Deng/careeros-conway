const { getCareerRepository } = require("./career-repository-provider");
const { loadCompleteDemoStudent } = require("./complete-demo-student");
const { CANDIDATE_ID } = require("./single-ucsi-demo-scenario");

function send(res,status,payload){res.statusCode=status;res.setHeader("Content-Type","application/json; charset=utf-8");res.setHeader("Cache-Control","no-store");res.end(JSON.stringify(payload));return true;}
async function body(req){let raw="";for await(const chunk of req){raw+=chunk;if(raw.length>100000)throw Object.assign(Error("Payload too large."),{code:"VALIDATION"});}return raw?JSON.parse(raw):{};}
function actor(req){return req.headers["x-careeros-demo-role"]==="candidate"&&req.headers["x-careeros-demo-id"]===CANDIDATE_ID?{id:CANDIDATE_ID,role:"candidate",studentId:CANDIDATE_ID}:null;}
function failure(error){if(error?.code==="VALIDATION")return[400,error.message,error.code];if(error?.code==="DUPLICATE")return[409,error.message,error.code];if(error?.code==="NOT_FOUND")return[404,error.message,error.code];if(error?.code==="SERVER_SYNC_NOT_CONFIGURED")return[503,error.message,error.code];if(error?.code==="CONFIRM_REPLACE"||error?.code==="NON_DEMO_PROFILE")return[409,error.message,error.code];return[403,"Not permitted.","FORBIDDEN"];}
function filename(name){return `${String(name||"Candidate").normalize("NFKD").replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-|-$/g,"")||"Candidate"}-CV.docx`;}

async function handleCandidateProfileApi(req,res,pathname){
  if(!pathname.startsWith("/api/candidate/profile"))return false;
  const repo=getCareerRepository();if(!repo||typeof repo.getCandidateProfile!=="function")return send(res,503,{ok:false,code:"SERVER_SYNC_NOT_CONFIGURED",message:"Server-backed profile storage is not configured."});
  const currentActor=actor(req);if(!currentActor)return send(res,403,{ok:false,message:"Demo Candidate is not permitted."});
  const parts=pathname.split("/").filter(Boolean);const collection=parts[3]||"";const itemId=parts[4]||"";
  try{
    if(parts.length===3&&req.method==="GET")return send(res,200,{ok:true,profile:await repo.getCandidateProfile(currentActor)});
    if(parts.length===3&&req.method==="PATCH")return send(res,200,{ok:true,profile:await repo.updateCandidateProfile(currentActor,await body(req))});
    if(collection==="complete-demo"&&req.method==="POST"){const input=await body(req);return send(res,200,{ok:true,...await loadCompleteDemoStudent(repo,currentActor,input.confirmReplace===true)});}
    if(collection==="visibility"&&req.method==="PATCH"){const input=await body(req);return send(res,200,{ok:true,profile:await repo.setCandidateVisibility(currentActor,input.publicEmployerProfile===true)});}
    if(collection==="experiences"&&parts.length===4&&req.method==="GET"){const profile=await repo.getCandidateProfile(currentActor);return send(res,200,{ok:true,experiences:profile.experiences});}
    if(collection==="experiences"&&parts.length===4&&req.method==="POST")return send(res,201,{ok:true,profile:await repo.addCandidateExperience(currentActor,await body(req))});
    if(collection==="experiences"&&itemId&&req.method==="PATCH")return send(res,200,{ok:true,profile:await repo.updateCandidateExperience(currentActor,itemId,await body(req))});
    if(collection==="experiences"&&itemId&&req.method==="DELETE")return send(res,200,{ok:true,profile:await repo.deleteCandidateExperience(currentActor,itemId)});
    if(collection==="credentials"&&parts.length===4&&req.method==="GET"){const profile=await repo.getCandidateProfile(currentActor);return send(res,200,{ok:true,credentials:profile.credentials});}
    if(collection==="credentials"&&parts.length===4&&req.method==="POST")return send(res,201,{ok:true,profile:await repo.addCandidateCredential(currentActor,await body(req))});
    if(collection==="credentials"&&itemId&&req.method==="PATCH")return send(res,200,{ok:true,profile:await repo.updateCandidateCredential(currentActor,itemId,await body(req))});
    if(collection==="credentials"&&itemId&&req.method==="DELETE")return send(res,200,{ok:true,profile:await repo.deleteCandidateCredential(currentActor,itemId)});
    if(collection==="docx"&&req.method==="POST"){
      const input=await body(req);const profile=await repo.getCandidateProfile(currentActor);const {generateCandidateDocx}=require("./candidate-docx");const buffer=await generateCandidateDocx(profile,input.sections||profile.cvSections);
      res.statusCode=200;res.setHeader("Content-Type","application/vnd.openxmlformats-officedocument.wordprocessingml.document");res.setHeader("Content-Disposition",`attachment; filename="${filename(profile.fullName)}"`);res.setHeader("Cache-Control","no-store");res.end(buffer);return true;
    }
    return send(res,404,{ok:false,message:"Profile route not found."});
  }catch(error){const[status,message,code]=failure(error);return send(res,status,{ok:false,code,message});}
}

module.exports={handleCandidateProfileApi};
