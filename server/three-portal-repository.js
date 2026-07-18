const postgres = require("postgres");

function getRepositoryConfig(environment = process.env) {
  return { backend: String(environment.CAREEROS_DATA_BACKEND || "").toLowerCase(), databaseUrl: String(environment.DATABASE_URL || "") };
}

function createRepository(environment = process.env) {
  const config = getRepositoryConfig(environment);
  if (config.backend !== "postgres" || !config.databaseUrl) return null;
  const sql = postgres(config.databaseUrl, { prepare: true, max: 1 });
  return {
    async createGuidanceRequest(input) {
      const [row] = await sql`insert into guidance_threads (id, student_id, university_id, status, consultation_type, title, question, consent_scope, created_by) values (${input.id}, ${input.studentId}, ${input.universityId}, 'Submitted', ${input.type}, ${input.title}, ${input.question}, ${JSON.stringify(input.consent)}, ${input.createdBy}) returning *`;
      return row;
    },
    async listGuidanceRequests(universityId) { return sql`select * from guidance_threads where university_id = ${universityId} order by updated_at desc`; },
    async addGuidanceMessage(input) { const [row] = await sql.begin(async (tx) => { const [message] = await tx`insert into guidance_messages (id, thread_id, sender_role, sender_name, body, visibility, created_by) values (${input.id}, ${input.threadId}, ${input.senderRole}, ${input.senderName}, ${input.body}, ${input.visibility}, ${input.createdBy}) returning *`; await tx`update guidance_threads set status = ${input.status}, updated_at = now() where id = ${input.threadId}`; return [message]; }); return row; },
    async close() { await sql.end({ timeout: 1 }); },
  };
}

module.exports = { createRepository, getRepositoryConfig };
