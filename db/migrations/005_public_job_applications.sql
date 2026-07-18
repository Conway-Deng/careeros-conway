create table if not exists career_cv_snapshots (
  id text primary key,
  candidate_id text not null references candidate_profiles(candidate_id),
  profile_version integer not null,
  snapshot_data jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists career_cv_snapshots_candidate_idx on career_cv_snapshots (candidate_id, created_at desc);

create table if not exists career_job_applications (
  id text primary key,
  job_id text not null,
  company_id text not null,
  role_title text not null,
  student_id text not null references candidate_profiles(candidate_id),
  university_id text,
  status text not null default 'Applied',
  cover_note text,
  cv_snapshot_id text not null references career_cv_snapshots(id),
  source_type text not null default 'public-job',
  source_channel text not null default 'public-job',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, student_id)
);
create index if not exists career_job_applications_candidate_idx on career_job_applications (student_id, updated_at desc);
create index if not exists career_job_applications_company_idx on career_job_applications (company_id, updated_at desc);

create table if not exists career_job_application_messages (
  id text primary key,
  application_id text not null references career_job_applications(id) on delete cascade,
  sender_role text not null,
  sender_id text not null,
  body text not null,
  visibility text not null default 'shared',
  client_message_id text,
  created_at timestamptz not null default now()
);
create unique index if not exists career_job_application_client_message_unique on career_job_application_messages (application_id, client_message_id) where client_message_id is not null and client_message_id <> '';

create unique index if not exists employer_outreach_open_unique on employer_outreach_threads (candidate_id, company_id, coalesce(job_id, '')) where status = 'Open';
