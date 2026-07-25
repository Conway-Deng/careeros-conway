const { ensureCareerRepositoryFixtures, getCareerRepository, getSharedRepository } = require("./career-repository-provider");
const { demoActorFromRequest } = require("./access-scope");
const CATEGORIES = new Set(["Career advice", "Course selection", "Internship advice", "Company or opportunity recommendation", "Skills and development", "CV and applications", "Academic planning", "Alumni outreach", "Other"]);
const DEPARTMENTS = new Set(["Career Services", "Course Advice Centre", "Personal Tutor", "Internship and Placement Team", "Academic Support", "Student Services", "Other"]);
const STAFF = new Set(["Career Advisor", "Course Advisor", "Personal Tutor", "Placement Coordinator", "Student Support Officer"]);

function ticketReference(id, department) {
  const prefix = ({"Career Services":"CS", "Course Advice Centre":"CA", "Personal Tutor":"PT", "Internship and Placement Team":"IP", "Academic Support":"AS", "Student Services":"SS"})[department] || "UT";
  return `${prefix}-${new Date().getFullYear()}-${String(id).replace(/\D/g, "").slice(-4).padStart(4, "0")}`;
}

function ticketContext(input, id, origin) {
  const category = CATEGORIES.has(input.category || input.type) ? input.category || input.type : "Other";
  const department = DEPARTMENTS.has(input.department) ? input.department : "Student Services";
  return {...(input.opportunityContext || {}), supportTicket:{...(input.opportunityContext?.supportTicket || {}), origin, category, department, assignedStaffId:input.assignedStaffId || "", assignedStaffName:STAFF.has(input.assignedStaffName) ? input.assignedStaffName : "", messageType:input.messageType || category, reference:input.reference || ticketReference(id, department)}};
}

async function threadWithAppointments(repo, actor, threadId) {
  const thread = await repo.getThread(actor, threadId);
  const appointments = typeof repo.listAppointments === "function" ? (await repo.listAppointments(actor)).filter((item) => item.threadId === threadId) : [];
  return {...thread, appointments};
}
function send(res,status,payload){res.statusCode=status;res.setHeader("Content-Type","application/json; charset=utf-8");res.setHeader("Cache-Control","no-store");res.end(JSON.stringify(payload));return true;}
async function body(req){let raw="";for await(const chunk of req)raw+=chunk;return raw?JSON.parse(raw):{};}
async function handleThreePortalApi(req,res,pathname){if(!pathname.startsWith("/api/guidance/requests"))return false;const repo=getCareerRepository();if(!repo||typeof repo.createGuidanceThread!=="function")return send(res,503,{ok:false,code:"SERVER_SYNC_NOT_CONFIGURED",message:"Server sync is not configured."});const a=demoActorFromRequest(req);if(!a)return send(res,403,{ok:false,message:"Demo role is not permitted."});await ensureCareerRepositoryFixtures(repo);const parts=pathname.split("/").filter(Boolean);try{if(req.method==="POST"&&parts.length===3){const input=await body(req);if(a.role!=="candidate"||!input.title||!input.question||String(input.question).length>4000)return send(res,400,{ok:false,message:"Invalid guidance request."});const row=await repo.createGuidanceThread(a,{id:input.id||`thread-${Date.now()}`,studentId:a.studentId,type:input.consultationType||input.type||"Career direction",title:input.title,question:input.question,programme:input.programme,year:input.year,urgency:input.urgency,additionalNotes:input.notes,consent:input.consentScopes||input.consent||{},opportunityContext:input.opportunityContext||{}});return send(res,201,{ok:true,request:row,developmentOnly:!process.env.DATABASE_URL});}if(req.method==="GET"&&parts.length===3)return send(res,200,{ok:true,requests:await repo.listThreads(a),developmentOnly:!process.env.DATABASE_URL});const threadId=parts[3];if(req.method==="GET"&&parts.length===4)return send(res,200,{ok:true,thread:await repo.getThread(a,threadId)});if(req.method==="POST"&&parts[4]==="messages"){const input=await body(req);if(!input.body||String(input.body).length>4000)return send(res,400,{ok:false,message:"Invalid guidance message."});const message=await repo.addMessage(a,{threadId,body:input.body,visibility:"shared"});if(a.role==="university"){let thread=await repo.getThread(a,threadId);if(thread.status==="Submitted")thread=await repo.updateThreadStatus(a,threadId,"Under review");if(thread.status==="Under review")await repo.updateThreadStatus(a,threadId,"Advisor responded");}return send(res,201,{ok:true,message,thread:await repo.getThread(a,threadId)});}if(req.method==="PATCH"&&parts.length===4){const input=await body(req);return send(res,200,{ok:true,thread:await repo.updateThreadStatus(a,threadId,input.status)});}return send(res,404,{ok:false,message:"Guidance route not found."});}catch(error){return send(res,error.code==="INVALID_TRANSITION"?409:403,{ok:false,message:error.code==="INVALID_TRANSITION"?"Invalid status transition.":"Not permitted."});}}
async function handleSupportTicketApi(req, res, pathname) {
  if (!pathname.startsWith("/api/guidance/requests")) return false;
  const repo = getCareerRepository();
  if (!repo || typeof repo.createGuidanceThread !== "function") return send(res, 503, {ok:false, code:"SERVER_SYNC_NOT_CONFIGURED", message:"Server sync is not configured."});
  const actor = demoActorFromRequest(req);
  if (!actor) return send(res, 403, {ok:false, message:"Demo role is not permitted."});
  await ensureCareerRepositoryFixtures(repo);
  const parts = pathname.split("/").filter(Boolean);
  try {
    if (req.method === "POST" && parts.length === 3) {
      const input = await body(req);
      const studentId = actor.role === "candidate" ? actor.studentId : String(input.studentId || "");
      if (!studentId || !input.title || !input.question || String(input.question).length > 4000) return send(res, 400, {ok:false, message:"Invalid guidance request."});
      const id = input.id || `thread-${Date.now()}`;
      const origin = actor.role === "university" ? "university_initiated" : "candidate_initiated";
      const isPartnerRecommendation = actor.role === "university" && input.type === "partner_opportunity_recommendation";
      const isAlumniOutreach = actor.role === "university" && input.type === "alumni_outreach";
      const opportunityContext = isPartnerRecommendation
        ? {...(input.opportunityContext || {}), type:"partner_opportunity_recommendation", studentId, senderRole:"Placement Coordinator", senderName:"Placement Coordinator", createdAt:new Date().toISOString(), status:"Staff replied"}
        : isAlumniOutreach
          ? {...(input.opportunityContext || {}), type:"alumni_outreach", studentId, createdAt:new Date().toISOString(), status:"Alumni outreach"}
          : input.opportunityContext || {};
      let row = await repo.createGuidanceThread(actor, {id, studentId, type:input.category || input.consultationType || input.type || "Other", title:input.title, question:input.question, programme:input.programme, year:input.year, urgency:input.urgency, additionalNotes:input.notes, consent:input.consentScopes || input.consent || {}, opportunityContext:ticketContext({...input, opportunityContext}, id, origin)});
      if (isPartnerRecommendation || isAlumniOutreach) {
        row = await repo.updateThreadStatus(actor, row.id, "Under review");
        row = await repo.updateThreadStatus(actor, row.id, "Advisor responded");
      }
      return send(res, 201, {ok:true, request:row, developmentOnly:!process.env.DATABASE_URL});
    }
    if (req.method === "GET" && parts.length === 3) return send(res, 200, {ok:true, requests:await repo.listThreads(actor), developmentOnly:!process.env.DATABASE_URL});
    const threadId = parts[3];
    if (req.method === "GET" && parts.length === 4) return send(res, 200, {ok:true, thread:await threadWithAppointments(repo, actor, threadId)});
    if (req.method === "POST" && parts[4] === "messages") {
      const input = await body(req);
      if (!input.body || String(input.body).length > 4000) return send(res, 400, {ok:false, message:"Invalid guidance message."});
      const message = await repo.addMessage(actor, {threadId, body:input.body, visibility:"shared"});
      if (actor.role === "university") {
        let thread = await repo.getThread(actor, threadId);
        if (thread.status === "Submitted") thread = await repo.updateThreadStatus(actor, threadId, "Under review");
        if (thread.status === "Under review") await repo.updateThreadStatus(actor, threadId, "Advisor responded");
      }
      return send(res, 201, {ok:true, message, thread:await threadWithAppointments(repo, actor, threadId)});
    }
    if (req.method === "PATCH" && parts[4] === "assignment") {
      const input = await body(req);
      if (actor.role !== "university" || !DEPARTMENTS.has(input.department) || !STAFF.has(input.assignedStaffName)) return send(res, 400, {ok:false, message:"Invalid ticket assignment."});
      const thread = await repo.updateGuidanceAssignment(actor, threadId, {department:input.department, assignedStaffId:input.assignedStaffId || input.assignedStaffName.toLowerCase().replace(/[^a-z0-9]+/g, "-"), assignedStaffName:input.assignedStaffName});
      return send(res, 200, {ok:true, thread});
    }
    if (req.method === "POST" && parts[4] === "appointments") {
      const input = await body(req);
      if (actor.role !== "university" || !input.time) return send(res, 400, {ok:false, message:"Invalid appointment proposal."});
      const appointment = await repo.createAppointment(actor, {threadId, time:input.time});
      let current = await repo.getThread(actor, threadId);
      if (current.status === "Submitted") current = await repo.updateThreadStatus(actor, threadId, "Under review");
      if (["Under review", "Advisor responded", "Candidate action required"].includes(current.status)) await repo.updateThreadStatus(actor, threadId, "Follow-up scheduled");
      return send(res, 201, {ok:true, appointment, thread:await threadWithAppointments(repo, actor, threadId)});
    }
    if (req.method === "PATCH" && parts.length === 4) {
      const input = await body(req);
      return send(res, 200, {ok:true, thread:await repo.updateThreadStatus(actor, threadId, input.status)});
    }
    return send(res, 404, {ok:false, message:"Guidance route not found."});
  } catch (error) {
    return send(res, error.code === "INVALID_TRANSITION" ? 409 : 403, {ok:false, message:error.code === "INVALID_TRANSITION" ? "Invalid status transition." : "Not permitted."});
  }
}

module.exports={handleThreePortalApi:handleSupportTicketApi,getSharedRepository};
