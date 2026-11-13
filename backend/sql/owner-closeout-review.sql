begin;
alter table public.shift_closeouts
  add column if not exists verified_at timestamptz,
  add column if not exists verified_by uuid;

create or replace function public.owner_closeout_review(p_business_id uuid, p_day date default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  signed_at timestamptz;
begin
  if auth.uid() is null or not exists (
    select 1 from public.businesses b
    where b.id = p_business_id
      and (
        b.created_by = auth.uid()
        or exists (
          select 1 from public.business_members m
          where m.business_id = b.id and m.user_id = auth.uid() and m.role = 'owner'
        )
      )
      and b.verification_status = 'approved'
  ) then
    raise exception 'Only the workspace owner can verify closeouts' using errcode = '42501';
  end if;

  if p_day is not null then
    update public.shift_closeouts
    set verified_at = coalesce(verified_at, now()),
        verified_by = coalesce(verified_by, auth.uid())
    where business_id = p_business_id and business_date = p_day and closed_by <> auth.uid()
    returning verified_at into signed_at;
    if not found then raise exception 'No team closeout found for this date'; end if;
    return jsonb_build_object('verifiedAt', signed_at);
  end if;

  return jsonb_build_object(
    'count', count(*) filter (where verified_at is null),
    'latest', max(business_date) filter (where verified_at is null),
    'pending', coalesce(jsonb_agg(business_date order by business_date desc)
      filter (where verified_at is null), '[]'::jsonb),
    'verified', coalesce(jsonb_object_agg(business_date, verified_at)
      filter (where verified_at is not null), '{}'::jsonb)
  ) from public.shift_closeouts
  where business_id = p_business_id and closed_by <> auth.uid();
end;
$$;
revoke all on function public.owner_closeout_review(uuid,date) from public, anon, authenticated;
grant execute on function public.owner_closeout_review(uuid,date) to authenticated;
notify pgrst, 'reload schema';
commit;

