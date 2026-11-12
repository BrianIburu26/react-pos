begin;

alter table public.sales add column if not exists invoice_payments jsonb;

create or replace function public.update_service_checkout(
  p_business_id uuid, p_sale_id uuid, p_request_id uuid,
  p_payment numeric, p_method text, p_complete boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  sale public.sales%rowtype;
  checkout jsonb;
  operation jsonb;
  previous jsonb;
  next_paid numeric;
  change_given numeric;
  payments jsonb;
  initial_paid numeric;
begin
  if auth.uid() is null or public.has_business_permission(p_business_id, 'sales') is not true then
    raise exception 'Sales permission is required' using errcode = '42501';
  end if;
  if p_request_id is null or p_complete is null or p_payment is null
    or p_payment not between 0 and 9999999999.99 or p_payment <> round(p_payment, 2)
    or (p_payment = 0 and not p_complete)
    or (p_payment > 0 and coalesce(p_method, '') not in ('cash', 'mpesa', 'card'))
  then
    raise exception 'Enter a valid payment or mark the job complete';
  end if;

  select * into sale from public.sales
    where business_id = p_business_id and id = p_sale_id
    for update;
  if not found then
    raise exception 'Service checkout was not found';
  end if;

  checkout := sale.service_checkout;
  initial_paid := least(sale.total, sale.amount_paid);
  payments := coalesce(checkout->'updates', sale.invoice_payments, '[]'::jsonb);
  operation := jsonb_build_object('id', p_request_id, 'amount', p_payment, 'method', p_method, 'complete', p_complete);
  select value into previous from jsonb_array_elements(payments)
    where value->>'id' = p_request_id::text;
  if found then
    if previous - 'at' - 'userId' - 'actorName' - 'change' - 'balance' is distinct from operation then
      raise exception 'This request ID already belongs to a different update';
    end if;
    return jsonb_build_object('amountPaid', sale.amount_paid, 'invoicePayments', sale.invoice_payments, 'changeDue', sale.change_due, 'serviceCheckout', checkout);
  end if;

  if p_complete and coalesce(checkout->>'status', checkout->'request'->>'status') is distinct from 'ongoing' then
    raise exception 'This job has already been marked complete';
  end if;
  next_paid := initial_paid + p_payment;
  if p_payment > 0 and sale.amount_paid >= sale.total then
    raise exception 'There is no remaining balance';
  end if;
  if next_paid > sale.total and p_method <> 'cash' then
    raise exception 'The payment exceeds the remaining balance';
  end if;

  change_given := greatest(next_paid - sale.total, 0);
  next_paid := least(next_paid, sale.total);

  payments := payments || jsonb_build_array(operation ||
    jsonb_build_object('at', now(), 'userId', auth.uid(),
      'actorName', coalesce(nullif(auth.jwt()->'user_metadata'->>'full_name', ''), nullif(auth.jwt()->>'email', '')),
      'change', change_given, 'balance', sale.total - next_paid));
  checkout := checkout || jsonb_build_object(
    'status', case when p_complete then 'completed' else coalesce(checkout->>'status', checkout->'request'->>'status') end,
    'balance', sale.total - next_paid,
    'updates', payments
  );
  update public.sales set amount_paid = next_paid,
    change_due = coalesce(sale.change_due, 0) + change_given, service_checkout = checkout,
    invoice_payments = case when checkout is null then payments else sale.invoice_payments end
    where business_id = p_business_id and id = p_sale_id;
  return jsonb_build_object('amountPaid', next_paid, 'invoicePayments', case when checkout is null then payments else sale.invoice_payments end, 'changeDue', coalesce(sale.change_due, 0) + change_given, 'serviceCheckout', checkout);
end;
$function$;

revoke all on function public.update_service_checkout(uuid, uuid, uuid, numeric, text, boolean)
  from public, anon, authenticated;
grant execute on function public.update_service_checkout(uuid, uuid, uuid, numeric, text, boolean)
  to authenticated;

notify pgrst, 'reload schema';
commit;

