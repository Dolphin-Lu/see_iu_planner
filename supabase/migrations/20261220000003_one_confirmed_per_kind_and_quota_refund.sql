-- Moi tai khoan chi giu MOT ban da xac nhan cho moi loai (curriculum, timetable).
-- Xac nhan ban moi la mot giao dich: xoa ban cu cung loai roi dua ban moi len 'confirmed'.
-- Neu loi giua chung thi rollback, ban cu van con.

create unique index if not exists extractions_one_confirmed_per_kind
  on public.extractions (owner_id, kind)
  where status = 'confirmed';

create or replace function public.confirm_extraction(
  p_owner_id text, p_id text, p_data jsonb, p_warnings jsonb
)
returns setof public.extractions
language plpgsql
set search_path = ''
as $$
declare
  v_kind text;
begin
  select e.kind into v_kind
  from public.extractions e
  where e.id = p_id and e.owner_id = p_owner_id and e.status = 'pending'
    and (e.expires_at is null or e.expires_at > now())
  for update;
  if not found then
    return;
  end if;
  delete from public.extractions
  where owner_id = p_owner_id and kind = v_kind and status = 'confirmed';
  return query
    update public.extractions
    set status = 'confirmed', data = p_data, warnings = p_warnings, expires_at = null
    where id = p_id and owner_id = p_owner_id
    returning *;
end;
$$;

-- Hoan lai mot luot khi loi tu phia nha cung cap (khong tinh vao han muc thang).
create or replace function public.refund_extract_quota(p_student_id text)
returns void
language sql
set search_path = ''
as $$
  update public.extract_quota
  set used_count = greatest(used_count - 1, 0)
  where student_id = p_student_id;
$$;

revoke all on function public.confirm_extraction(text, text, jsonb, jsonb) from public, anon, authenticated;
revoke all on function public.refund_extract_quota(text) from public, anon, authenticated;
grant execute on function public.confirm_extraction(text, text, jsonb, jsonb) to service_role;
grant execute on function public.refund_extract_quota(text) to service_role;
