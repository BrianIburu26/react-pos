-- Schema and permissions for authenticated business workspace applications.

alter table public.businesses
  add column if not exists created_by uuid references auth.users(id) on delete set null,
  add column if not exists timezone text not null default 'Africa/Nairobi';

create index if not exists businesses_created_by_idx
  on public.businesses (created_by)
  where created_by is not null;

create policy businesses_owner_submit_pending_application
  on public.businesses
  for insert
  to authenticated
  with check (
    created_by = (select auth.uid())
    and verification_status = 'pending'
    and verified_at is null
    and verified_by is null
  );

create policy businesses_owner_read_pending_application
  on public.businesses
  for select
  to authenticated
  using (
    created_by = (select auth.uid())
    and verification_status = 'pending'
  );

create policy business_members_owner_self_register
  on public.business_members
  for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and role = 'owner'
    and exists (
      select 1
      from public.businesses as business
      where business.id = business_members.business_id
        and business.created_by = (select auth.uid())
        and business.verification_status = 'pending'
    )
  );

grant insert on public.businesses, public.business_members to authenticated;
grant select on public.businesses to authenticated;

create or replace function public.submit_business_application(
  p_name text,
  p_business_type text,
  p_registration_number text,
  p_tax_pin text,
  p_business_offering text,
  p_address text,
  p_phone text,
  p_contact_email text,
  p_currency_symbol text,
  p_timezone text
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  new_business_id uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication is required to submit a business application.'
      using errcode = '42501';
  end if;

  if length(trim(coalesce(p_name, ''))) < 2
    or length(trim(coalesce(p_name, ''))) > 120
    or coalesce(p_business_type, '') not in (
      'retail', 'wholesale', 'food-beverage', 'electronics',
      'clothing-fashion', 'beauty-personal-care', 'health-pharmacy',
      'repair-maintenance', 'professional-services', 'other'
    )
    or coalesce(p_business_offering, '') not in ('products', 'services', 'both')
    or coalesce(p_currency_symbol, '') not in ('KSh', '$', '€')
    or coalesce(p_timezone, '') not in (
      'Africa/Nairobi', 'Africa/Kampala', 'Africa/Dar_es_Salaam'
    )
    or length(trim(coalesce(p_phone, ''))) = 0
    or length(trim(coalesce(p_address, ''))) = 0
    or lower(trim(coalesce(p_contact_email, ''))) !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  then
    raise exception 'The business application details are invalid.'
      using errcode = '22023';
  end if;

  insert into public.businesses (
    name,
    business_type,
    registration_number,
    tax_pin,
    business_offering,
    address,
    phone,
    contact_email,
    currency_symbol,
    timezone,
    created_by,
    verification_status
  ) values (
    trim(p_name),
    trim(p_business_type),
    coalesce(trim(p_registration_number), ''),
    coalesce(trim(p_tax_pin), ''),
    p_business_offering,
    trim(p_address),
    trim(p_phone),
    lower(trim(p_contact_email)),
    p_currency_symbol,
    p_timezone,
    (select auth.uid()),
    'pending'
  )
  returning id into new_business_id;

  insert into public.business_members (business_id, user_id, role)
  values (new_business_id, (select auth.uid()), 'owner');

  return new_business_id;
end;
$function$;

revoke all on function public.submit_business_application(
  text, text, text, text, text, text, text, text, text, text
) from public, anon;
grant execute on function public.submit_business_application(
  text, text, text, text, text, text, text, text, text, text
) to authenticated;