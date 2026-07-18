const postgres = require("postgres");
const { defaultCandidateProfile } = require("../server/candidate-profile-schema");
const { listVerifiedRelationships } = require("../server/verified-university-partners");

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not available.");
  const sql = postgres(process.env.DATABASE_URL, { prepare:false, max:1 });
  let inserted = 0;
  try {
    const users = [
      ["faris-hakim", "candidate", "Faris Hakim (Fictional Demo)"],
      ["apu-career-advisor", "university", "APU Demo Career Advisor"],
      ["ucsi-career-advisor", "university", "UCSI Demo Career Advisor"],
      ["utp-career-advisor", "university", "UTP Demo Career Advisor"],
      ["demo-employer-operations", "employer", "Demo Employer Operations"],
    ];
    for (const [id, role, displayName] of users) {
      inserted += (await sql`insert into demo_users (id,role,display_name) values (${id},${role},${displayName}) on conflict (id) do nothing returning id`).length;
    }
    inserted += (await sql`insert into student_profiles (id,university_id,programme_id,education_level,stage) values ('faris-hakim','apu','computer-science','Undergraduate','Year 2') on conflict (id) do nothing returning id`).length;
    inserted += (await sql`insert into student_consents (student_id,consent_scope) values ('faris-hakim',${sql.json({courses:true,skills:true,experience:true,cv:true,preferences:true,sharedNotes:true,applicationEvidence:true})}) on conflict (student_id) do nothing returning student_id`).length;

    const profile = defaultCandidateProfile({
      candidateId:"faris-hakim",
      fullName:"Faris Hakim",
      universityId:"apu",
      university:"Asia Pacific University",
      programme:"Computer Science",
      studyLevel:"Undergraduate",
      academicStage:"Year 2",
      graduationYear:"2028",
      skills:["JavaScript","SQL","Python"],
      tools:["Git","Power BI"],
      languages:["English","Malay"],
      careerSummary:"Fictional Demo candidate building software and data evidence through university projects.",
      publicEmployerProfile:true,
      experiences:[{
        id:"experience-faris-demo-project",type:"university-project",organisation:"Asia Pacific University",title:"CareerOS Evidence Project",startDate:"2026-01",endDate:"2026-06",currentlyActive:false,summary:"Fictional Demo project demonstrating structured career evidence.",responsibilities:["Built a prototype workflow"],skills:["JavaScript","SQL"],tools:["Git"],outcomes:["Created an evidence-backed project record"],evidenceUrl:"",visibility:"public",order:0,
      }],
      credentials:[{
        id:"credential-faris-demo-award",category:"award",title:"Fictional Demo Innovation Recognition",issuer:"CareerOS Demo Lab",date:"2026-06",expiryDate:"",description:"Fictional recognition used only for the CareerOS demonstration.",evidenceUrl:"",visibility:"public",order:0,
      }],
    });
    inserted += (await sql`insert into candidate_profiles (candidate_id,profile_data,public_employer_profile,version) values ('faris-hakim',${sql.json(profile)},true,${profile.version}) on conflict (candidate_id) do nothing returning candidate_id`).length;

    for (const relationship of listVerifiedRelationships()) {
      inserted += (await sql`insert into partner_companies (id,university_id,relationship_type,source_url,company_id,company_name,evidence_summary,verification_status) values (${relationship.id},${relationship.universityId},${relationship.relationshipType},${relationship.sourceUrl},${relationship.companyId},${relationship.companyName},${relationship.evidenceSummary},'Verified') on conflict (id) do nothing returning id`).length;
    }
    inserted += (await sql`insert into internship_opportunities (id,partner_company_id,status,title,created_by,company_id,university_id,description,career_field,location,work_mode,internship_duration,start_period,required_skills,preferred_courses,application_deadline,capacity,source_channel,is_demo) values ('demo-apu-finterra-software-internship','apu-finterra','Open','Software Engineering Internship (Fictional Demo)','demo-employer-operations','finterra-technologies','apu','Fictional opportunity created for product demonstration.','Software Engineering','Kuala Lumpur','Hybrid','12 weeks','June 2027',${sql.json(["JavaScript","SQL"])},${sql.json(["Computer Science"])},'2027-04-30',2,'university-partner',true) on conflict (id) do nothing returning id`).length;

    const counts = await sql`select
      (select count(*)::int from demo_users where id in ('faris-hakim','apu-career-advisor','ucsi-career-advisor','utp-career-advisor','demo-employer-operations')) as demo_users,
      (select count(*)::int from candidate_profiles where candidate_id='faris-hakim') as candidate_profiles,
      (select count(*)::int from partner_companies where verification_status='Verified') as verified_relationships,
      (select count(*)::int from internship_opportunities where id='demo-apu-finterra-software-internship' and is_demo=true) as demo_opportunities`;
    console.log(JSON.stringify({ command:"npm run db:seed", inserted, counts:counts[0] }));
  } finally {
    await sql.end({ timeout:1 });
  }
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
