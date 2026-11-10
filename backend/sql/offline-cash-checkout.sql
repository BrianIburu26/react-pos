begin;

create table if not exists public.offline_product_requests (
  business_id uuid not null,
  request_id uuid not null,
  user_id uuid not null,
  sale_id uuid not null,
  payload jsonb not null,
  primary key (business_id, request_id)
);
alter table public.offline_product_requests enable row level security;
revoke all on public.offline_product_requests from public, anon, authenticated;

create or replace function public.sync_offline_product_sale(
  p_business_id uuid, p_request_id uuid, p_cashier_name text,
  p_amount_paid numeric, p_items jsonb, p_discount numeric,
  p_customer_id uuid, p_expected_total numeric
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  previous public.offline_product_requests%rowtype;
  payload jsonb;
  sale_id uuid;
  actual_total numeric;
begin
  if auth.uid() is null or public.has_business_permission(p_business_id, 'sales') is not true then
    raise exception 'Sales permission required' using errcode = '42501';
  end if;
  if p_request_id is null or p_amount_paid is null or p_expected_total is null
    or p_amount_paid < p_expected_total or p_expected_total < 0
    or jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'Offline checkout requires a fully paid cash sale';
  end if;
  payload := jsonb_build_object('items', p_items, 'paid', p_amount_paid, 'discount', p_discount,
    'customer', p_customer_id, 'total', p_expected_total);
  perform pg_advisory_xact_lock(hashtextextended(p_business_id::text || ':offline:' || p_request_id::text, 0));
  select * into previous from public.offline_product_requests
    where business_id = p_business_id and request_id = p_request_id;
  if found then
    if previous.user_id <> auth.uid() or previous.payload is distinct from payload then
      raise exception 'This offline request already belongs to another sale';
    end if;
    return previous.sale_id;
  end if;

  perform i.id from public.items i where i.business_id = p_business_id and i.id in (
    select (value->>'item_id')::uuid from jsonb_array_elements(p_items)
  ) order by i.id for update;
  if exists (
    select 1 from jsonb_array_elements(p_items) as l(value)
    left join public.items i on i.id = (l.value->>'item_id')::uuid and i.business_id = p_business_id
    where i.id is null or i.item_type <> 'product' or i.price is distinct from (l.value->>'unit_price')::numeric
  ) then raise exception 'A product or price changed. Review the pending sale with a manager'; end if;

  sale_id := public.complete_sale(p_business_id, replace(p_request_id::text, '-', ''),
    p_cashier_name, 'cash', p_amount_paid, p_items, p_discount, null, p_customer_id);
  select total into actual_total from public.sales where id = sale_id and business_id = p_business_id;
  if actual_total is distinct from p_expected_total then
    raise exception 'The sale total changed. Review the pending sale with a manager';
  end if;
  insert into public.offline_product_requests values (p_business_id, p_request_id, auth.uid(), sale_id, payload);
  return sale_id;
end;
$$;
revoke all on function public.sync_offline_product_sale(uuid,uuid,text,numeric,jsonb,numeric,uuid,numeric)
  from public, anon, authenticated;
grant execute on function public.sync_offline_product_sale(uuid,uuid,text,numeric,jsonb,numeric,uuid,numeric)
  to authenticated;
notify pgrst, 'reload schema';
commit;

