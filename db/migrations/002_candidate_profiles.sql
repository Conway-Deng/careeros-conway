create table if not exists candidate_profiles (
  candidate_id text primary key,
  profile_data jsonb not null,
  public_employer_profile boolean not null default false,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists candidate_profiles_public_idx on candidate_profiles (public_employer_profile, updated_at desc);
