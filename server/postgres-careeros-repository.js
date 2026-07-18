const postgres = require("postgres");
const { defaultCandidateProfile, publicProfile, sanitizeBasicProfile, sanitizeCredential, sanitizeExperience } = require("./candidate-profile-schema");

function createPostgresCareerOSRepository(environment = process.env) {
  if (!environment.DATABASE_URL) return null;
  const sql = postgres(environment.DATABASE_URL, { prepare:true, max:1 });
  const own = (actor) => { if (actor?.role !== "candidate" || !actor.studentId) throw Object.assign(Error("Not permitted."), { code:"FORBIDDEN" }); return actor.studentId; };
  async function profile(candidateId) {
    const [row] = await sql`select profile_data from candidate_profiles where candidate_id=${candidateId}`;
    return row ? row.profile_data : null;
  }
  async function save(value) {
    const [row] = await sql`insert into candidate_profiles (candidate_id, profile_data, public_employer_profile, version) values (${value.candidateId}, ${sql.json(value)}, ${value.publicEmployerProfile}, ${value.version}) on conflict (candidate_id) do update set profile_data=excluded.profile_data, public_employer_profile=excluded.public_employer_profile, version=excluded.version, updated_at=now() returning profile_data`;
    return row.profile_data;
  }
  async function mutate(actor, operation) { const candidateId=own(actor);const current=await profile(candidateId)||defaultCandidateProfile({candidateId});const next=operation(current);next.version=(current.version||0)+1;next.updatedAt=new Date().toISOString();return save(next); }
  return {
    async getCandidateProfile(actor) { const candidateId=own(actor);return (await profile(candidateId)) || save(defaultCandidateProfile({candidateId})); },
    async updateCandidateProfile(actor,input) { return mutate(actor,(current)=>({...current,...sanitizeBasicProfile(input,true)})); },
    async addCandidateExperience(actor,input) { return mutate(actor,(current)=>{const item=sanitizeExperience(input);item.id=`experience-${Date.now()}`;if(current.experiences.some((x)=>`${x.type}|${x.title}|${x.organisation}|${x.startDate}`.toLowerCase()===`${item.type}|${item.title}|${item.organisation}|${item.startDate}`.toLowerCase()))throw Object.assign(Error("Duplicate experience."),{code:"DUPLICATE"});current.experiences.push(item);return current;}); },
    async updateCandidateExperience(actor,itemId,input) { return mutate(actor,(current)=>{const index=current.experiences.findIndex((x)=>x.id===itemId);if(index<0)throw Object.assign(Error("Experience not found."),{code:"NOT_FOUND"});current.experiences[index]=sanitizeExperience(input,current.experiences[index]);return current;}); },
    async deleteCandidateExperience(actor,itemId) { return mutate(actor,(current)=>{const before=current.experiences.length;current.experiences=current.experiences.filter((x)=>x.id!==itemId);if(before===current.experiences.length)throw Object.assign(Error("Experience not found."),{code:"NOT_FOUND"});return current;}); },
    async addCandidateCredential(actor,input) { return mutate(actor,(current)=>{const item=sanitizeCredential(input);item.id=`credential-${Date.now()}`;if(current.credentials.some((x)=>`${x.category}|${x.title}|${x.issuer}`.toLowerCase()===`${item.category}|${item.title}|${item.issuer}`.toLowerCase()))throw Object.assign(Error("Duplicate credential."),{code:"DUPLICATE"});current.credentials.push(item);return current;}); },
    async updateCandidateCredential(actor,itemId,input) { return mutate(actor,(current)=>{const index=current.credentials.findIndex((x)=>x.id===itemId);if(index<0)throw Object.assign(Error("Credential not found."),{code:"NOT_FOUND"});current.credentials[index]=sanitizeCredential(input,current.credentials[index]);return current;}); },
    async deleteCandidateCredential(actor,itemId) { return mutate(actor,(current)=>{const before=current.credentials.length;current.credentials=current.credentials.filter((x)=>x.id!==itemId);if(before===current.credentials.length)throw Object.assign(Error("Credential not found."),{code:"NOT_FOUND"});return current;}); },
    async setCandidateVisibility(actor,value) { return mutate(actor,(current)=>({...current,publicEmployerProfile:value===true})); },
    async listPublicProfiles(actor) { if(actor?.role!=="employer")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const rows=await sql`select profile_data from candidate_profiles where public_employer_profile=true order by updated_at desc limit 100`;return rows.map((row)=>publicProfile(row.profile_data)).filter(Boolean); },
    async getPublicProfile(actor,candidateId) { if(actor?.role!=="employer")throw Object.assign(Error("Not permitted."),{code:"FORBIDDEN"});const value=publicProfile(await profile(candidateId));if(!value)throw Object.assign(Error("Profile unavailable."),{code:"NOT_FOUND"});return value; },
    async close() { await sql.end({timeout:1}); },
  };
}

module.exports = { createPostgresCareerOSRepository };
