const { getSharedRepository } = require("./three-portal-api");
function send(res,status,payload){res.statusCode=status;res.setHeader("Content-Type","application/json; charset=utf-8");res.setHeader("Cache-Control","no-store");res.end(JSON.stringify(payload));return true;}
async function body(req){let raw="";for await(const chunk of req){raw+=chunk;if(raw.length>100000)throw Error("Payload too large.");}return raw?JSON.parse(raw):{};}
function actor(req){const role=req.headers["x-careeros-demo-role"],id=req.headers["x-careeros-demo-id"];if(role==="candidate"&&id==="faris-hakim")return{id,role,studentId:id};if(role==="employer"&&id==="demo-employer-operations")return{id,role,aggregateWorkspace:true,companyId:String(req.headers["x-careeros-company-id"]||"")};if(role==="university"&&id==="apu-career-advisor")return{id,role,universityId:"apu"};return null;}
function safeError(error){if(error?.code==="INVALID_TRANSITION")return[409,"Invalid status transition."];if(String(error?.message).includes("Duplicate"))return[409,error.message];return[403,"Not permitted."];}
async function handleConnectedWorkflowsApi(req,res,pathname){
  if(!pathname.startsWith("/api/workflows/"))return false;
  const repo=getSharedRepository();const currentActor=actor(req);
  if(!repo||typeof repo.createJobApplication!=="function")return send(res,503,{ok:false,code:"SERVER_SYNC_NOT_CONFIGURED",message:"Connected workflow storage is not configured."});
  if(!currentActor)return send(res,403,{ok:false,message:"Demo role is not permitted."});
  const parts=pathname.split("/").filter(Boolean);
  try{
    if(pathname==="/api/workflows/public-candidates"&&req.method==="GET")return send(res,200,{ok:true,candidates:repo.listPublicProfiles(currentActor)});
    if(pathname==="/api/workflows/profile"&&req.method==="PATCH"){const input=await body(req);return send(res,200,{ok:true,profile:repo.savePublicProfile(currentActor,{...input,candidateId:"faris-hakim"})});}
    if(pathname==="/api/workflows/applications"&&req.method==="POST"){const input=await body(req);if(!input.jobId||!input.companyId||JSON.stringify(input.cvSnapshot||{}).length>50000)return send(res,400,{ok:false,message:"Invalid application."});return send(res,201,{ok:true,application:repo.createJobApplication(currentActor,{...input,candidateId:"faris-hakim"})});}
    if(pathname==="/api/workflows/applications"&&req.method==="GET")return send(res,200,{ok:true,applications:repo.listApplications(currentActor).filter((item)=>item.companyId)});
    if(pathname==="/api/workflows/outreach"&&req.method==="GET")return send(res,200,{ok:true,threads:repo.listOutreach(currentActor)});
    if(pathname==="/api/workflows/outreach"&&req.method==="POST"){const input=await body(req);if(!input.candidateId||!input.companyId||!input.body||String(input.body).length>4000)return send(res,400,{ok:false,message:"Invalid outreach."});return send(res,201,{ok:true,thread:repo.createOutreach(currentActor,input)});}
    const id=parts[3];
    if(parts[2]==="applications"&&id&&parts.length===4&&req.method==="GET")return send(res,200,{ok:true,application:repo.getJobApplication(currentActor,id)});
    if(parts[2]==="applications"&&id&&parts.length===4&&req.method==="PATCH"){const input=await body(req);return send(res,200,{ok:true,application:repo.updateApplication(currentActor,id,input.status)});}
    if(parts[2]==="applications"&&id&&parts[4]==="messages"&&req.method==="POST"){const input=await body(req);if(!input.body||String(input.body).length>4000)return send(res,400,{ok:false,message:"Invalid message."});return send(res,201,{ok:true,message:repo.createApplicationMessage(currentActor,{applicationId:id,body:input.body,clientMessageId:input.clientMessageId})});}
    if(parts[2]==="outreach"&&id&&parts[4]==="messages"&&req.method==="POST"){const input=await body(req);if(!input.body||String(input.body).length>4000)return send(res,400,{ok:false,message:"Invalid message."});return send(res,201,{ok:true,message:repo.addOutreachMessage(currentActor,{threadId:id,body:input.body})});}
    return send(res,404,{ok:false,message:"Workflow route not found."});
  }catch(error){const[status,message]=safeError(error);return send(res,status,{ok:false,message});}
}
module.exports={handleConnectedWorkflowsApi};
