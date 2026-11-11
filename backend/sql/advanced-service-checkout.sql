begin;

alter table public.sales add column if not exists service_checkout jsonb;

-- Retain request IDs even after a sale is deleted so an old retry cannot recreate it.
create table if not exists public.service_checkout_requests (
  business_id uuid not null,
  request_id uuid not null,
  sale_id uuid not null,
  primary key (business_id, request_id)
);
alter table public.service_checkout_requests enable row level security;
revoke all on public.service_checkout_requests from public, anon, authenticated;

create or replace function public.complete_service_checkout(
  p_business_id uuid, p_request_id uuid, p_cashier_name text, p_checkout jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  saved_sale uuid;
  saved_request jsonb;
  service_id uuid := (p_checkout->>'serviceId')::uuid;
  charge numeric := (p_checkout->>'charge')::numeric;
  paid numeric := (p_checkout->>'amountPaid')::numeric;
  lines jsonb;
  costs jsonb := coalesce(p_checkout->'costs', '[]'::jsonb);
  parts jsonb := coalesce(p_checkout->'parts', '[]'::jsonb);
  retail jsonb := coalesce(p_checkout->'products', '[]'::jsonb);
  retail_lines jsonb;
  mpesa_code text;
  total_charge numeric;
  cost_row record;
  additional_cost numeric := 0;
  inventory_cost numeric;
  total_cost numeric;
begin
  if auth.uid() is null or public.has_business_permission(p_business_id, 'sales') is not true then
    raise exception 'Sales permission is required' using errcode = '42501';
  end if;
  if p_request_id is null then
    raise exception 'A request ID is required';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_business_id::text || ':' || p_request_id::text, 0));
  select r.sale_id, s.service_checkout->'request' into saved_sale, saved_request
    from public.service_checkout_requests r
    left join public.sales s on s.id = r.sale_id and s.business_id = r.business_id
    where r.business_id = p_business_id and r.request_id = p_request_id;
  if found then
    if saved_request is distinct from p_checkout then
      raise exception 'This request ID already belongs to a different checkout';
    end if;
    return saved_sale;
  end if;

  if charge is null or charge not between 0 and 9999999999.99 or charge <> round(charge, 2) then
    raise exception 'Enter a valid service charge with up to two decimal places';
  end if;
  if nullif(btrim(p_checkout->>'description'), '') is null or length(p_checkout->>'description') > 1000 then
    raise exception 'Enter a service description of 1 to 1000 characters';
  end if;
  if coalesce(p_checkout->>'paymentMethod', '') not in ('cash', 'mpesa', 'card') then
    raise exception 'Choose Cash, M-Pesa or Card';
  end if;
  if p_checkout->>'paymentMethod' = 'mpesa' then
    mpesa_code := nullif(upper(btrim(p_checkout->>'mpesaCode')), '');
    if mpesa_code is not null and mpesa_code !~ '^[A-Z0-9]{1,32}$' then
      raise exception 'Enter an M-Pesa transaction code using letters and numbers only';
    end if;
  end if;
  if paid is null or paid not between 0 and 9999999999.99 or paid <> round(paid, 2) then
    raise exception 'Enter a valid payment with up to two decimal places';
  end if;
  if coalesce(p_checkout->>'status', '') not in ('completed', 'ongoing') then
    raise exception 'Choose Completed or Ongoing as the service status';
  end if;
  if jsonb_typeof(costs) <> 'array' or jsonb_typeof(parts) <> 'array' or jsonb_typeof(retail) <> 'array' then
    raise exception 'Submit valid lists of service costs and inventory parts';
  end if;
  if jsonb_array_length(costs) > 100 or jsonb_array_length(parts) + jsonb_array_length(retail) > 99 then
    raise exception 'A service checkout supports up to 100 other costs and 99 inventory and retail lines combined';
  end if;

  for cost_row in select * from jsonb_to_recordset(costs)
    as c(kind text, description text, quantity numeric, "unitCost" numeric)
  loop
    if cost_row.kind is null or cost_row.kind not in ('external', 'transport', 'labour', 'other')
      or nullif(btrim(cost_row.description), '') is null or length(cost_row.description) > 1000
      or cost_row.quantity is null or cost_row.quantity not between 0.01 and 1000000
      or cost_row.quantity <> round(cost_row.quantity, 2)
      or cost_row."unitCost" is null or cost_row."unitCost" not between 0 and 9999999999.99
      or cost_row."unitCost" <> round(cost_row."unitCost", 2)
    then
      raise exception 'Check each cost description, quantity and unit buying price';
    end if;
    additional_cost := additional_cost + round(cost_row.quantity * cost_row."unitCost", 2);
  end loop;

  -- Lock catalog rows in stable order and verify they belong to this workspace.
  perform id from public.items
    where business_id = p_business_id and
      (id = service_id or id in (select (value->>'productId')::uuid from jsonb_array_elements(parts || retail)))
    order by id for update;
  if not exists (
    select 1 from public.items where id = service_id and business_id = p_business_id
      and item_type = 'service' and is_active
  ) or exists (
    select 1 from jsonb_to_recordset(parts || retail) as p("productId" uuid, quantity numeric)
    left join public.items i on i.id = p."productId" and i.business_id = p_business_id
    where i.id is null or i.item_type <> 'product' or i.is_active is not true
      or i.purchase_price is null or p.quantity is null
      or p.quantity not between 1 and 1000000 or p.quantity <> trunc(p.quantity)
  ) then
    raise exception 'Choose an active service and valid inventory parts with buying prices';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'item_id', product_id, 'quantity', quantity, 'unit_price', 0
  ) order by product_id), '[]'::jsonb) into lines
  from (
    select "productId" as product_id, sum(quantity) as quantity
    from jsonb_to_recordset(parts) as p("productId" uuid, quantity numeric)
    group by "productId"
  ) grouped;
  select coalesce(jsonb_agg(jsonb_build_object(
    'item_id', i.id, 'quantity', p.quantity, 'unit_price', i.price
  ) order by i.id), '[]'::jsonb), charge + coalesce(sum(round(p.quantity * i.price, 2)), 0)
  into retail_lines, total_charge
  from jsonb_to_recordset(retail) as p("productId" uuid, quantity numeric)
  join public.items i on i.id = p."productId" and i.business_id = p_business_id;

  if p_checkout ? 'offlineExpectedTotal' and (
    (p_checkout->>'offlineExpectedTotal')::numeric is distinct from total_charge
    or paid < total_charge or p_checkout->>'paymentMethod' <> 'cash'
  ) then raise exception 'The offline cash payment or sale total changed. Review with a manager'; end if;

  if paid > total_charge and p_checkout->>'paymentMethod' <> 'cash' then
    raise exception 'M-Pesa and card payments cannot exceed the sale total';
  end if;
  if paid < total_charge and nullif(p_checkout->>'customerId', '') is null then
    raise exception 'Select a customer to track the remaining balance';
  end if;

  lines := lines || retail_lines || jsonb_build_array(jsonb_build_object(
    'item_id', service_id, 'quantity', 1, 'unit_price', charge, 'description', p_checkout->>'description'
  ));

  perform set_config('brayo.stock_kind', 'service_sale', true);
  perform set_config('brayo.stock_reference', replace(p_request_id::text, '-', ''), true);
  if to_regprocedure('public.complete_sale_internal(uuid,text,text,text,numeric,jsonb,numeric,text,uuid)') is not null then
    saved_sale := public.complete_sale_internal(
      p_business_id, replace(p_request_id::text, '-', ''), p_cashier_name,
      p_checkout->>'paymentMethod', least(paid, total_charge), lines, 0, mpesa_code, (p_checkout->>'customerId')::uuid
    );
  else
    saved_sale := public.complete_sale(
      p_business_id, replace(p_request_id::text, '-', ''), p_cashier_name,
      p_checkout->>'paymentMethod', least(paid, total_charge), lines, 0, mpesa_code, (p_checkout->>'customerId')::uuid
    );
  end if;

  perform set_config('brayo.stock_kind', '', true);
  perform set_config('brayo.stock_reference', '', true);

  select coalesce(sum(round(quantity * unit_cost_snapshot, 2)), 0)
    into inventory_cost from public.sale_items
    where sale_id = saved_sale and business_id = p_business_id and item_type = 'product';
  total_cost := inventory_cost + additional_cost;

  insert into public.service_checkout_requests (business_id, request_id, sale_id)
    values (p_business_id, p_request_id, saved_sale);

  update public.sales set change_due = greatest(paid - total_charge, 0), service_checkout = jsonb_build_object(
      'request', p_checkout, 'inventoryCost', inventory_cost, 'totalCost', total_cost,
      'grossProfit', total_charge - total_cost,
      'margin', case when total_charge > 0 then round(100 * (total_charge - total_cost) / total_charge, 2) end,
      'balance', greatest(total_charge - paid, 0)
    )
    where id = saved_sale and business_id = p_business_id;
  return saved_sale;
end;
$function$;

revoke all on function public.complete_service_checkout(uuid, uuid, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.complete_service_checkout(uuid, uuid, text, jsonb) to authenticated;

notify pgrst, 'reload schema';
commit;

