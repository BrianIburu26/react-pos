begin;

alter table public.sales
  add column if not exists invoice_due_date date,
  add column if not exists invoice_notes text;

create or replace function public.update_invoice_terms(
  p_business_id uuid, p_sale_id uuid, p_due_date date, p_notes text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if auth.uid() is null or public.has_business_permission(p_business_id, 'sales') is not true then
    raise exception 'Sales permission is required' using errcode = '42501';
  end if;
  if length(coalesce(p_notes, '')) > 1000 then
    raise exception 'Payment notes must be 1000 characters or fewer';
  end if;
  update public.sales
    set invoice_due_date = p_due_date, invoice_notes = nullif(btrim(p_notes), '')
    where business_id = p_business_id and id = p_sale_id and customer_id is not null;
  if not found then
    raise exception 'Invoice was not found';
  end if;
  return jsonb_build_object('invoiceDueDate', p_due_date, 'invoiceNotes', nullif(btrim(p_notes), ''));
end;
$function$;

revoke all on function public.update_invoice_terms(uuid, uuid, date, text) from public, anon, authenticated;
grant execute on function public.update_invoice_terms(uuid, uuid, date, text) to authenticated;
notify pgrst, 'reload schema';
commit;

