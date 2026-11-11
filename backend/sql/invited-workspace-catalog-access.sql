begin;

-- The invitation creates a business_members row for the inviting workspace.
-- Read that membership independently of row visibility on the business itself.
create or replace function public.can_read_invited_workspace(p_business_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.business_members as membership
    join public.businesses as business on business.id = membership.business_id
    where membership.business_id = p_business_id
      and membership.user_id = (select auth.uid())
      and membership.role in ('cashier', 'admin')
      and business.verification_status = 'approved'
  );
$$;

revoke all on function public.can_read_invited_workspace(uuid) from public, anon, authenticated;
grant execute on function public.can_read_invited_workspace(uuid) to authenticated;

-- These are read-only policies. Existing write rules and cashier action grants still apply.
alter table public.business_members enable row level security;
alter table public.businesses enable row level security;
alter table public.categories enable row level security;
alter table public.items enable row level security;
alter table public.customers enable row level security;

grant select on public.business_members, public.businesses, public.categories, public.items, public.customers
  to authenticated;

drop policy if exists invited_membership_self_read on public.business_members;
create policy invited_membership_self_read on public.business_members
  for select to authenticated
  using (user_id = (select auth.uid()) and role in ('cashier', 'admin'));

drop policy if exists invited_workspace_read on public.businesses;
create policy invited_workspace_read on public.businesses
  for select to authenticated
  using (public.can_read_invited_workspace(id));

drop policy if exists invited_workspace_categories_read on public.categories;
create policy invited_workspace_categories_read on public.categories
  for select to authenticated
  using (public.can_read_invited_workspace(business_id));

drop policy if exists invited_workspace_items_read on public.items;
create policy invited_workspace_items_read on public.items
  for select to authenticated
  using (is_active and item_type in ('product', 'service') and public.can_read_invited_workspace(business_id));

drop policy if exists invited_workspace_customers_read on public.customers;
create policy invited_workspace_customers_read on public.customers
  for select to authenticated
  using (public.can_read_invited_workspace(business_id));

notify pgrst, 'reload schema';
commit;

