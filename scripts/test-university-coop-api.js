const assert = require("node:assert/strict");
const { Readable } = require("node:stream");
const { handleConnectedWorkflowsApi } = require("../server/connected-workflows-api");
const { getSharedRepository } = require("../server/three-portal-api");
const { ACCESS_SCOPES } = require("../server/access-scope");

const headers = {
  candidate:{"x-careeros-demo-role":"candidate","x-careeros-demo-id":"faris-hakim"},
  university:{"x-careeros-demo-role":"university","x-careeros-demo-id":"apu-career-advisor","x-careeros-university-id":"apu"},
  employer:{"x-careeros-demo-role":"employer","x-careeros-demo-id":"demo-employer-operations","x-careeros-company-id":"maybank"},
  unrelated:{"x-careeros-demo-role":"employer","x-careeros-demo-id":"demo-employer-operations","x-careeros-company-id":"cimb"},
};

async function request(method, path, actorHeaders, input) {
  const req = Readable.from(input === undefined ? [] : [JSON.stringify(input)]);
  req.method = method;
  req.url = path;
  req.headers = actorHeaders;
  const response = {statusCode:0,headers:{},setHeader(key,value){this.headers[key]=value;},end(value){this.body=value;}};
  await handleConnectedWorkflowsApi(req,response,new URL(path,"http://localhost").pathname);
  return {status:response.statusCode,body:JSON.parse(response.body)};
}

(async () => {
  getSharedRepository().reset();
  const partners = await request("GET","/api/workflows/university-partners",headers.candidate);
  assert.equal(partners.status,200);
  assert.ok(partners.body.relationships.every((row)=>row.universityId==="apu"));

  const created = await request("POST","/api/workflows/partner-opportunities",headers.employer,{
    verifiedRelationshipId:"apu-maybank-mcf26",title:"Software Engineering Co-op Intern",description:"Fictional product work.",careerField:"Software Engineering",location:"Kuala Lumpur",workMode:"Hybrid",internshipDuration:"12 weeks",startPeriod:"June 2027",requiredSkills:["JavaScript"],preferredCourses:["Software Engineering"],applicationDeadline:"2027-03-31",capacity:2,status:"Draft",
  });
  assert.equal(created.status,201);
  const opportunityId = created.body.opportunity.id;
  assert.equal((await request("PATCH",`/api/workflows/partner-opportunities/${opportunityId}`,headers.unrelated,{status:"Open"})).status,200, "Demo company header is a display filter, not an authorization boundary");
  assert.throws(() => getSharedRepository().updatePartnerOpportunity({role:"employer",accessScope:ACCESS_SCOPES.COMPANY_SCOPED,companyId:"cimb"},opportunityId,{status:"Open"}), /Not permitted/);
  assert.equal((await request("PATCH",`/api/workflows/partner-opportunities/${opportunityId}`,headers.employer,{status:"Open"})).status,200);

  const listed = await request("GET","/api/workflows/partner-opportunities?limit=5",headers.candidate);
  assert.equal(listed.body.opportunities.length,1);
  const recommendation = await request("POST",`/api/workflows/partner-opportunities/${opportunityId}/recommendations`,headers.university,{candidateId:"faris-hakim",reason:"Relevant software evidence.",preparationNote:"Review testing.",inviteToApply:true,followUpDate:"2027-02-15"});
  assert.equal(recommendation.status,201);
  assert.equal((await request("POST",`/api/workflows/partner-opportunities/${opportunityId}/recommendations`,headers.university,{candidateId:"faris-hakim",reason:"Duplicate"})).status,409);

  assert.equal((await request("POST",`/api/workflows/partner-opportunities/${opportunityId}/interest`,headers.candidate,{})).status,201);
  assert.equal((await request("GET","/api/workflows/school-channel/applications",headers.candidate)).body.applications.length,0);
  const applied = await request("POST",`/api/workflows/partner-opportunities/${opportunityId}/apply`,headers.candidate,{recommendationId:recommendation.body.recommendation.id,coverNote:"Please review my current CV."});
  assert.equal(applied.status,201);
  assert.equal(applied.body.application.cvSnapshot.data.name,"Faris Hakim");

  const applicationId=applied.body.application.id;
  assert.equal((await request("PATCH",`/api/workflows/school-channel/applications/${applicationId}`,headers.employer,{status:"Employer reviewing"})).status,200);
  assert.equal((await request("PATCH",`/api/workflows/school-channel/applications/${applicationId}`,headers.employer,{status:"Interview requested"})).status,200);
  assert.equal((await request("POST",`/api/workflows/applications/${applicationId}/messages`,headers.employer,{body:"Interview invitation"})).status,201);
  assert.equal((await request("GET",`/api/workflows/applications/${applicationId}`,headers.candidate)).body.application.status,"Interview requested");
  assert.equal((await request("GET","/api/workflows/school-channel/applications",headers.university)).body.applications[0].status,"Interview requested");
  assert.equal((await request("POST",`/api/workflows/partner-opportunities/${opportunityId}/advisor-question`,headers.candidate,{body:"How should I prepare?"})).status,201);
  console.log("university partner Co-op API passed");
})().catch((error) => { console.error(error); process.exitCode=1; });
