begin;

-- Grant the basic Sales workspace permission only when a cashier has no
-- permission record. Preserve any explicit permissions already configured.
insert into public.business_member_access (business_id, user_id, permissions)
select m.business_id, m.user_id, '{"sales": true}'::jsonb
from public.business_members m
join public.businesses b on b.id = m.business_id
where m.role = 'cashier' and b.verification_status = 'approved'
on conflict (business_id, user_id) do nothing;

create or replace function public.initialize_cashier_sales_access()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role = 'cashier' and exists (
    select 1 from public.businesses b
    where b.id = new.business_id and b.verification_status = 'approved'
  ) then
    insert into public.business_member_access (business_id, user_id, permissions)
    values (new.business_id, new.user_id, '{"sales": true}'::jsonb)
    on conflict (business_id, user_id) do nothing;
  end if;
  return new;
end;
$$;

revoke all on function public.initialize_cashier_sales_access() from public, anon, authenticated;

drop trigger if exists initialize_cashier_sales_access on public.business_members;
create trigger initialize_cashier_sales_access
after insert or update of role on public.business_members
for each row execute function public.initialize_cashier_sales_access();

commit;
