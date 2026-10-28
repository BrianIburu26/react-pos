-- Merge pending-application access into the existing policies and preserve admin gates.

drop policy business_members_owner_self_register on public.business_members;
drop policy businesses_owner_read_pending_application on public.businesses;
drop policy business_members_admin_manage on public.business_members;

alter policy businesses_member_read
  on public.businesses
  using (
    is_business_member(id)
    or (
      created_by = (select auth.uid())
      and verification_status = 'pending'
    )
  );

alter policy business_members_owner_insert_gate
  on public.business_members
  with check (
    is_business_owner(business_id)
    or (
      user_id = (select auth.uid())
      and role = 'owner'
      and exists (
        select 1
        from public.businesses as business
        where business.id = business_members.business_id
          and business.created_by = (select auth.uid())
          and business.verification_status = 'pending'
      )
    )
  );

create policy business_members_admin_insert
  on public.business_members
  for insert
  to authenticated
  with check (is_business_admin(business_id));

create policy business_members_admin_update
  on public.business_members
  for update
  to authenticated
  using (is_business_admin(business_id))
  with check (is_business_admin(business_id));

create policy business_members_admin_delete
  on public.business_members
  for delete
  to authenticated
  using (is_business_admin(business_id));