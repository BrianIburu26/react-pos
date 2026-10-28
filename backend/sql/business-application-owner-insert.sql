-- Permit a new owner to create only their own pending business membership.
alter policy business_members_admin_insert
  on public.business_members
  with check (
    is_business_admin(business_id)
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