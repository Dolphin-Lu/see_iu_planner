-- SEE-IU Planner: bang du lieu thay cho Redis.
-- Chi server (khoa service_role) doc/ghi. Moi bang bat RLS va KHONG mo policy nao,
-- nen khoa cong khai (anon) khong doc duoc dong nao.

create table public.users (
  student_id text primary key,
  password_hash text not null,
  hash_algo text not null default 'sha256' check (hash_algo in ('sha256', 'scrypt')),
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  reset_at timestamptz
);

create table public.progress (
  student_id text primary key references public.users (student_id) on delete cascade,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.refresh_tokens (
  token_hash text primary key,
  student_id text not null references public.users (student_id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz
);
create index refresh_tokens_student_idx on public.refresh_tokens (student_id);
create index refresh_tokens_expires_idx on public.refresh_tokens (expires_at);

create table public.otp_codes (
  student_id text primary key references public.users (student_id) on delete cascade,
  code text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table public.login_attempts (
  student_id text primary key,
  fail_count integer not null default 0,
  window_expires_at timestamptz not null,
  updated_at timestamptz not null default now()
);

create table public.extractions (
  id text primary key,
  owner_id text not null references public.users (student_id) on delete cascade,
  kind text not null check (kind in ('curriculum', 'timetable')),
  status text not null check (status in ('pending', 'confirmed')),
  data jsonb not null,
  warnings jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz
);
create index extractions_owner_idx on public.extractions (owner_id, created_at desc);

create table public.extract_quota (
  student_id text primary key references public.users (student_id) on delete cascade,
  used_count integer not null default 0,
  window_expires_at timestamptz not null,
  updated_at timestamptz not null default now()
);

-- updated_at tu cap nhat moi khi dong doi.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger users_set_updated_at before update on public.users
  for each row execute function public.set_updated_at();
create trigger progress_set_updated_at before update on public.progress
  for each row execute function public.set_updated_at();
create trigger login_attempts_set_updated_at before update on public.login_attempts
  for each row execute function public.set_updated_at();
create trigger extractions_set_updated_at before update on public.extractions
  for each row execute function public.set_updated_at();
create trigger extract_quota_set_updated_at before update on public.extract_quota
  for each row execute function public.set_updated_at();

-- Phan quyen: bat RLS, khong policy, thu hoi quyen cua anon/authenticated.
alter table public.users enable row level security;
alter table public.progress enable row level security;
alter table public.refresh_tokens enable row level security;
alter table public.otp_codes enable row level security;
alter table public.login_attempts enable row level security;
alter table public.extractions enable row level security;
alter table public.extract_quota enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;
