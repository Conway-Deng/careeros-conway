alter table partner_companies add column if not exists company_id text;
alter table partner_companies add column if not exists company_name text;
alter table partner_companies add column if not exists evidence_summary text;
alter table partner_companies add column if not exists verification_status text not null default 'Verified';

alter table internship_opportunities add column if not exists company_id text;
alter table internship_opportunities add column if not exists university_id text;
alter table internship_opportunities add column if not exists description text;
alter table internship_opportunities add column if not exists career_field text;
alter table internship_opportunities add column if not exists location text;
alter table internship_opportunities add column if not exists work_mode text;
alter table internship_opportunities add column if not exists internship_duration text;
alter table internship_opportunities add column if not exists start_period text;
alter table internship_opportunities add column if not exists required_skills jsonb not null default '[]'::jsonb;
alter table internship_opportunities add column if not exists preferred_courses jsonb not null default '[]'::jsonb;
alter table internship_opportunities add column if not exists application_deadline text;
alter table internship_opportunities add column if not exists capacity integer;
alter table internship_opportunities add column if not exists source_channel text not null default 'university-partner';
alter table internship_opportunities add column if not exists is_demo boolean not null default true;

alter table opportunity_recommendations add column if not exists university_id text;
alter table opportunity_recommendations add column if not exists company_id text;
alter table opportunity_recommendations add column if not exists verified_relationship_id text;
alter table opportunity_recommendations add column if not exists reason text;
alter table opportunity_recommendations add column if not exists preparation_note text;
alter table opportunity_recommendations add column if not exists invite_to_apply boolean not null default false;
alter table opportunity_recommendations add column if not exists follow_up_date text;
create unique index if not exists opportunity_recommendation_unique on opportunity_recommendations (opportunity_id, student_id);

create table if not exists opportunity_interests (
  id text primary key,
  opportunity_id text not null references internship_opportunities(id),
  student_id text not null,
  university_id text not null,
  company_id text not null,
  verified_relationship_id text not null,
  status text not null default 'Interested',
  created_at timestamptz not null default now(),
  unique (opportunity_id, student_id)
);

alter table internship_applications add column if not exists university_id text;
alter table internship_applications add column if not exists company_id text;
alter table internship_applications add column if not exists verified_relationship_id text;
alter table internship_applications add column if not exists recommendation_id text;
alter table internship_applications add column if not exists source_channel text not null default 'university-partner';
alter table internship_applications add column if not exists role_title text;
alter table internship_applications add column if not exists cover_note text;
alter table internship_applications add column if not exists cv_snapshot jsonb not null default '{}'::jsonb;
create unique index if not exists internship_application_unique on internship_applications (opportunity_id, student_id);

create table if not exists school_application_messages (
  id text primary key,
  application_id text not null references internship_applications(id) on delete cascade,
  sender_role text not null,
  sender_id text not null,
  body text not null,
  visibility text not null default 'shared',
  client_message_id text,
  created_at timestamptz not null default now()
);
create unique index if not exists school_application_client_message_unique on school_application_messages (application_id, client_message_id) where client_message_id is not null and client_message_id <> '';
