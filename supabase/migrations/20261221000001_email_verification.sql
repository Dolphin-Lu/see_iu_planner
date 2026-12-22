-- Xac nhan email truong bang OTP: cot moi cho users, lam lai bang otp_codes theo muc dich.
-- Tai khoan cu giu email_verified_at = null (se bi hoi OTP o lan dang nhap ke tiep).

alter table public.users add column email text;
alter table public.users add column email_verified_at timestamptz;

-- otp_codes chi la du lieu tam (het han 10 phut): lam lai bang, khong co FK toi users
-- vi ban dang ky cho OTP chua co dong trong users.
drop table public.otp_codes;

create table public.otp_codes (
  student_id text not null,
  purpose text not null check (purpose in ('register', 'verify', 'reset')),
  code text not null,
  email text not null,
  attempts integer not null default 0,
  sent_at timestamptz not null default now(),
  expires_at timestamptz not null,
  payload jsonb,
  primary key (student_id, purpose)
);
create index otp_codes_expires_idx on public.otp_codes (expires_at);

alter table public.otp_codes enable row level security;
revoke all on public.otp_codes from anon, authenticated;

-- Tang so lan thu sai nguyen tu. Tra ve so lan sau khi tang, hoac 0 neu khong con ma hop le.
create or replace function public.bump_otp_attempts(p_student_id text, p_purpose text)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  v_attempts integer;
begin
  update public.otp_codes
    set attempts = attempts + 1
    where student_id = p_student_id
      and purpose = p_purpose
      and expires_at > now()
    returning attempts into v_attempts;
  if v_attempts is null then
    return 0;
  end if;
  return v_attempts;
end;
$$;

revoke all on function public.bump_otp_attempts(text, text) from public, anon, authenticated;
grant execute on function public.bump_otp_attempts(text, text) to service_role;
