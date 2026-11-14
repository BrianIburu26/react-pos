begin;

create or replace function public.list_shift_closeouts_with_review(
  p_business_id uuid, p_from date, p_to date, p_needs_review boolean default false
)
returns table (
  "businessDate" date, "closedAt" timestamptz, "closedBy" text,
  "cashDifference" numeric, "mpesaDifference" numeric, "reviewStatus" text, "verifiedAt" timestamptz
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not exists (
    select 1 from public.businesses b
    where b.id = p_business_id and b.verification_status = 'approved'
      and (b.created_by = auth.uid() or exists (
        select 1 from public.business_members m where m.business_id = b.id
          and m.user_id = auth.uid() and m.role in ('owner', 'admin')
      ))
  ) then
    raise exception 'Owner or administrator access is required' using errcode = '42501';
  end if;
  if p_from is null or p_to is null or p_from > p_to or p_to - p_from > 365 then
    raise exception 'Choose a date range of up to 366 days';
  end if;
  return query
    select c.business_date, c.closed_at,
      coalesce(nullif(u.raw_user_meta_data->>'full_name', ''), u.email, c.closed_by::text),
      (c.statement->>'cashDifference')::numeric,
      (c.statement->>'mpesaDifference')::numeric,
      case when c.verified_at is not null then 'Verified'
        when c.closed_by = b.created_by or exists (
          select 1 from public.business_members owner_member
          where owner_member.business_id = c.business_id and owner_member.user_id = c.closed_by
            and owner_member.role = 'owner'
        ) then 'Owner closeout'
        else 'Awaiting verification' end,
      c.verified_at
    from public.shift_closeouts c
    join public.businesses b on b.id = c.business_id
    left join auth.users u on u.id = c.closed_by
    where c.business_id = p_business_id and c.business_date between p_from and p_to
      and (p_needs_review is not true or (c.statement->>'cashDifference')::numeric <> 0
        or (c.statement->>'mpesaDifference')::numeric <> 0)
    order by c.business_date desc;
end;
$$;

revoke all on function public.list_shift_closeouts_with_review(uuid,date,date,boolean) from public, anon, authenticated;
grant execute on function public.list_shift_closeouts_with_review(uuid,date,date,boolean) to authenticated;
notify pgrst, 'reload schema';
commit;

