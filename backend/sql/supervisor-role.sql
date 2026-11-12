begin;

alter table public.business_members drop constraint if exists business_members_role_check;
alter table public.business_members add constraint business_members_role_check
  check (role in ('owner', 'admin', 'cashier', 'supervisor'));

create or replace function public.has_business_permission(target_business_id uuid, permission_key text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.business_members m
    where m.business_id = target_business_id and m.user_id = (select auth.uid())
      and case m.role
        when 'owner' then true
        when 'supervisor' then permission_key = 'sales'
        else coalesce((select (a.permissions ->> permission_key)::boolean
          from public.business_member_access a
          where a.business_id = m.business_id and a.user_id = m.user_id), false)
      end
  );
$$;

create or replace function public.can_pos_action(p_business_id uuid, p_action text)
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and exists (
    select 1 from public.businesses b
    where b.id = p_business_id and b.verification_status = 'approved'
      and (b.created_by = auth.uid() or exists (
        select 1 from public.business_members m
        where m.business_id = b.id and m.user_id = auth.uid()
          and (m.role in ('owner', 'admin')
            or (m.role = 'supervisor' and p_action = 'refund')
            or (m.role = 'cashier' and exists (
              select 1 from public.cashier_action_permissions c
              where c.business_id = b.id and c.user_id = m.user_id and p_action = any(c.actions)
            )))
      ))
  );
$$;

notify pgrst, 'reload schema';
commit;

