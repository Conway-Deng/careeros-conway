const postgres = require("postgres");
const { listVerifiedRelationships } = require("../server/verified-university-partners");
const {
  CANDIDATE_ID,
  DISPLAY_NAME,
  PROGRAMME_ID,
  UNIVERSITY_ID,
  buildCanonicalProfile,
} = require("../server/single-ucsi-demo-scenario");

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not available.");
  const sql = postgres(process.env.DATABASE_URL, { prepare:false, max:1 });
  let inserted = 0;
  try {
    const users = [
      [CANDIDATE_ID, "candidate", `${DISPLAY_NAME} (Fictional Demo)`],
      ["apu-career-advisor", "university", "APU Demo Career Advisor"],
      ["ucsi-career-advisor", "university", "UCSI Demo Career Advisor"],
      ["utp-career-advisor", "university", "UTP Demo Career Advisor"],
      ["demo-employer-operations", "employer", "Demo Employer Operations"],
    ];
    for (const [id, role, displayName] of users) {
      inserted += (await sql`insert into demo_users (id,role,display_name) values (${id},${role},${displayName}) on conflict (id) do update set role=excluded.role,display_name=excluded.display_name,updated_at=now() returning id`).length;
    }
    inserted += (await sql`insert into student_profiles (id,university_id,programme_id,education_level,stage) values (${CANDIDATE_ID},${UNIVERSITY_ID},${PROGRAMME_ID},'Bachelor Degree','Year 2') on conflict (id) do update set university_id=excluded.university_id,programme_id=excluded.programme_id,education_level=excluded.education_level,stage=excluded.stage,updated_at=now() returning id`).length;
    inserted += (await sql`insert into student_consents (student_id,consent_scope) values (${CANDIDATE_ID},${sql.json({courses:true,skills:true,experience:true,cv:true,preferences:true,sharedNotes:true,applicationEvidence:true})}) on conflict (student_id) do update set consent_scope=excluded.consent_scope,updated_at=now() returning student_id`).length;
    const profile = buildCanonicalProfile();
    inserted += (await sql`insert into candidate_profiles (candidate_id,profile_data,public_employer_profile,version) values (${CANDIDATE_ID},${sql.json(profile)},true,${profile.version||1}) on conflict (candidate_id) do update set profile_data=excluded.profile_data,public_employer_profile=true,version=excluded.version,updated_at=now() returning candidate_id`).length;
    for (const relationship of listVerifiedRelationships()) {
      inserted += (await sql`insert into partner_companies (id,university_id,relationship_type,source_url,company_id,company_name,evidence_summary,verification_status) values (${relationship.id},${relationship.universityId},${relationship.relationshipType},${relationship.sourceUrl},${relationship.companyId},${relationship.companyName},${relationship.evidenceSummary},'Verified') on conflict (id) do update set university_id=excluded.university_id,relationship_type=excluded.relationship_type,source_url=excluded.source_url,company_id=excluded.company_id,company_name=excluded.company_name,evidence_summary=excluded.evidence_summary,verification_status='Verified' returning id`).length;
    }
    const counts = await sql`select
      (select count(*)::int from demo_users where id=${CANDIDATE_ID} and role='candidate') as demo_candidates,
      (select count(*)::int from candidate_profiles where candidate_id=${CANDIDATE_ID}) as candidate_profiles,
      (select count(*)::int from partner_companies where university_id=${UNIVERSITY_ID} and verification_status='Verified') as verified_ucsi_relationships`;
    console.log(JSON.stringify({ command:"npm run db:seed", inserted, counts:counts[0] }));
  } finally {
    await sql.end({ timeout:1 });
  }
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
