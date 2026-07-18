create table if not exists employer_outreach_threads (
  id text primary key,
  candidate_id text not null references candidate_profiles(candidate_id),
  company_id text not null,
  job_id text,
  subject text not null,
  status text not null default 'Open',
  saved_job boolean not null default false,
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists employer_outreach_candidate_idx on employer_outreach_threads (candidate_id, updated_at desc);
create index if not exists employer_outreach_company_idx on employer_outreach_threads (company_id, updated_at desc);
create table if not exists employer_outreach_messages (
  id text primary key,
  thread_id text not null references employer_outreach_threads(id) on delete cascade,
  sender_role text not null,
  sender_id text not null,
  body text not null,
  created_at timestamptz not null default now()
);
