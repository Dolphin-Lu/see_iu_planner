-- Dem nguyen tu (khong race) cho so lan dang nhap sai va han muc trich AI.
-- Chi service_role goi duoc.

create or replace function public.register_login_failure(p_student_id text, p_window_seconds integer)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  v_count integer;
begin
  insert into public.login_attempts as la (student_id, fail_count, window_expires_at)
  values (p_student_id, 1, now() + make_interval(secs => p_window_seconds))
  on conflict (student_id) do update
    set fail_count = case when la.window_expires_at <= now() then 1 else la.fail_count + 1 end,
        window_expires_at = case when la.window_expires_at <= now()
          then now() + make_interval(secs => p_window_seconds) else la.window_expires_at end
  returning la.fail_count into v_count;
  return v_count;
end;
$$;

create or replace function public.consume_extract_quota(p_student_id text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v_used integer;
begin
  insert into public.extract_quota as q (student_id, used_count, window_expires_at)
  values (p_student_id, 1, now() + make_interval(secs => p_window_seconds))
  on conflict (student_id) do update
    set used_count = case when q.window_expires_at <= now() then 1 else q.used_count + 1 end,
        window_expires_at = case when q.window_expires_at <= now()
          then now() + make_interval(secs => p_window_seconds) else q.window_expires_at end
  returning q.used_count into v_used;
  if v_used > p_limit then
    update public.extract_quota set used_count = used_count - 1 where student_id = p_student_id;
    return false;
  end if;
  return true;
end;
$$;

revoke all on function public.register_login_failure(text, integer) from public, anon, authenticated;
revoke all on function public.consume_extract_quota(text, integer, integer) from public, anon, authenticated;
grant execute on function public.register_login_failure(text, integer) to service_role;
grant execute on function public.consume_extract_quota(text, integer, integer) to service_role;
