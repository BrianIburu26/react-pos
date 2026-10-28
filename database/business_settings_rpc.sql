-- Let authenticated users update only the supported workspace settings.
-- The function runs with caller permissions so existing column privileges and
-- RLS policies continue to protect the businesses table.
create or replace function public.update_business_settings(
  p_business_id uuid,
  p_name text default null,
  p_contact_email text default null,
  p_phone text default null,
  p_receipt_width text default null,
  p_include_contact boolean default null,
  p_quick_access text[] default null
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  updated_settings jsonb;
begin
  update public.businesses as business
  set
    name = coalesce(p_name, business.name),
    contact_email = coalesce(p_contact_email, business.contact_email),
    phone = coalesce(p_phone, business.phone),
    receipt_width = coalesce(p_receipt_width, business.receipt_width),
    include_contact = coalesce(p_include_contact, business.include_contact),
    quick_access = coalesce(p_quick_access, business.quick_access)
  where business.id = p_business_id
  returning pg_catalog.jsonb_build_object(
    'name', business.name,
    'contact_email', business.contact_email,
    'phone', business.phone,
    'receipt_width', business.receipt_width,
    'include_contact', business.include_contact,
    'quick_access', business.quick_access
  ) into updated_settings;

  return updated_settings;
end;
$$;

revoke all on function public.update_business_settings(
  uuid, text, text, text, text, boolean, text[]
) from public, anon, authenticated;
grant execute on function public.update_business_settings(
  uuid, text, text, text, text, boolean, text[]
) to authenticated;
