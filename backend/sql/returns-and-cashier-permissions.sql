begin;

create table if not exists public.cashier_action_permissions (
  business_id uuid not null,
  user_id uuid not null,
  actions text[] not null default '{}',
  primary key (business_id, user_id)
);
alter table public.cashier_action_permissions enable row level security;
revoke all on public.cashier_action_permissions from public, anon, authenticated;

create or replace function public.can_pos_action(p_business_id uuid, p_action text)
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and exists (
    select 1 from public.businesses b
    where b.id = p_business_id and b.verification_status = 'approved'
      and (b.created_by = auth.uid() or exists (
        select 1 from public.business_members m
        where m.business_id = b.id and m.user_id = auth.uid()
          and (m.role in ('owner', 'admin') or (m.role = 'supervisor' and p_action = 'refund')
            or (m.role = 'cashier' and exists (
            select 1 from public.cashier_action_permissions c
            where c.business_id = b.id and c.user_id = m.user_id and p_action = any(c.actions)
          )))
      ))
  );
$$;

create or replace function public.manage_cashier_actions(p_business_id uuid, p_user_id uuid, p_actions text[] default null)
returns text[] language plpgsql security definer set search_path = '' as $$
declare result text[];
begin
  if auth.uid() is null or not exists (
    select 1 from public.businesses b where b.id = p_business_id and b.verification_status = 'approved'
    and (b.created_by = auth.uid() or exists (
      select 1 from public.business_members m where m.business_id = b.id and m.user_id = auth.uid()
        and m.role in ('owner', 'admin')
    ))
  ) then raise exception 'Manager access required' using errcode = '42501'; end if;
  if p_actions is not null then
    if not p_actions <@ array['refund','discount','stock','void']::text[] or not exists (
      select 1 from public.business_members where business_id = p_business_id and user_id = p_user_id and role = 'cashier'
    ) then raise exception 'Choose a cashier and valid permissions'; end if;
    insert into public.cashier_action_permissions values (p_business_id, p_user_id, p_actions)
    on conflict (business_id, user_id) do update set actions = excluded.actions;
  end if;
  select actions into result from public.cashier_action_permissions where business_id = p_business_id and user_id = p_user_id;
  return coalesce(result, '{}'::text[]);
end;
$$;

create or replace function public.clear_removed_cashier_actions()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.cashier_action_permissions where business_id = old.business_id and user_id = old.user_id;
  return null;
end;
$$;
drop trigger if exists clear_removed_cashier_actions on public.business_members;
create trigger clear_removed_cashier_actions after delete on public.business_members
for each row execute function public.clear_removed_cashier_actions();

alter table public.sales add column if not exists refunds jsonb;

create or replace function public.record_sale_refund(
  p_business_id uuid, p_sale_id uuid, p_request_id uuid, p_lines jsonb,
  p_method text, p_reason text, p_void boolean
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  sale public.sales%rowtype;
  line public.sale_items%rowtype;
  entry record;
  history jsonb;
  prior jsonb;
  request jsonb;
  snapshots jsonb := '[]'::jsonb;
  refunded numeric;
  returned numeric;
  line_amount numeric;
  refund_amount numeric := 0;
begin
  if public.can_pos_action(p_business_id, case when p_void then 'void' else 'refund' end) is not true then
    raise exception 'Manager approval is required for this action' using errcode = '42501';
  end if;
  if p_request_id is null or p_void is null or jsonb_typeof(p_lines) is distinct from 'array'
    or coalesce(p_method, '') not in ('cash','mpesa','card')
    or nullif(btrim(p_reason), '') is null or length(p_reason) > 500
  then raise exception 'Select items, a refund method and a reason'; end if;
  if jsonb_array_length(p_lines) not between 1 and 100 then
    raise exception 'Select between 1 and 100 receipt lines';
  end if;

  select * into sale from public.sales where business_id = p_business_id and id = p_sale_id for update;
  if not found then raise exception 'Sale not found'; end if;
  history := coalesce(sale.refunds, '[]'::jsonb);
  request := jsonb_build_object('lines', p_lines, 'method', p_method, 'reason', p_reason, 'void', p_void);
  select value into prior from jsonb_array_elements(history) where value->>'id' = p_request_id::text;
  if found then
    if prior->'request' is distinct from request then raise exception 'This refund request has already been used'; end if;
    return history;
  end if;

  if coalesce(sale.amount_paid, 0) < sale.total then
    raise exception 'Settle this invoice before recording a return';
  end if;
  if exists (select 1 from jsonb_array_elements(history) as h(value) where (h.value->'request'->>'void')::boolean)
    or (p_void and jsonb_array_length(history) > 0)
  then raise exception 'This sale already has a return or void that prevents this action'; end if;
  if (select count(distinct value->>'lineId') from jsonb_array_elements(p_lines)) <> jsonb_array_length(p_lines) then
    raise exception 'Choose each receipt line once';
  end if;

  select coalesce(sum((value->>'amount')::numeric), 0) into refunded from jsonb_array_elements(history);
  perform i.id from public.items i where i.business_id = p_business_id and i.id in (
    select l.item_id from public.sale_items l
    join jsonb_to_recordset(p_lines) as r("lineId" uuid, restock boolean) on r."lineId" = l.id
    where l.business_id = p_business_id and l.sale_id = p_sale_id and r.restock
  ) order by i.id for update;
  perform set_config('brayo.stock_kind', case when p_void then 'void' else 'return' end, true);
  perform set_config('brayo.stock_reference', sale.receipt_number, true);
  for entry in select * from jsonb_to_recordset(p_lines) as r("lineId" uuid, quantity numeric, restock boolean)
  loop
    select * into line from public.sale_items where id = entry."lineId"
      and sale_id = p_sale_id and business_id = p_business_id;
    if not found or entry.quantity is null or entry.quantity <= 0
      or (line.item_type = 'product' and entry.quantity <> trunc(entry.quantity))
    then raise exception 'Choose a valid quantity from this receipt'; end if;
    select coalesce(sum((l.value->>'quantity')::numeric), 0) into returned
      from jsonb_array_elements(history) h(value)
      cross join lateral jsonb_array_elements(h.value->'items') l(value)
      where l.value->>'lineId' = line.id::text;
    if entry.quantity > line.quantity - returned or (p_void and entry.quantity <> line.quantity) then
      raise exception 'Returned quantity exceeds the available receipt quantity';
    end if;
    if entry.restock is true then
      if line.item_type <> 'product' or line.item_id is null then raise exception 'Only existing products can be restocked'; end if;
      update public.items set stock_quantity = stock_quantity + entry.quantity, updated_at = now()
        where id = line.item_id and business_id = p_business_id and item_type = 'product';
      if not found then raise exception 'This product is no longer available for restocking'; end if;
    end if;
    line_amount := case when sale.subtotal > 0 then
      round(line.line_total * (returned + entry.quantity) / line.quantity * sale.total / sale.subtotal, 2) -
      round(line.line_total * returned / line.quantity * sale.total / sale.subtotal, 2)
      else 0 end;
    refund_amount := refund_amount + line_amount;
    snapshots := snapshots || jsonb_build_array(jsonb_build_object(
      'lineId', line.id, 'name', line.item_name, 'quantity', entry.quantity,
      'restocked', coalesce(entry.restock, false), 'amount', line_amount
    ));
  end loop;
  if p_void and jsonb_array_length(p_lines) <>
    (select count(*) from public.sale_items where sale_id = p_sale_id and business_id = p_business_id)
  then raise exception 'A void must include every receipt line'; end if;

  perform set_config('brayo.stock_kind', '', true);
  perform set_config('brayo.stock_reference', '', true);

  refund_amount := case when p_void then sale.total else least(refund_amount, sale.total - refunded) end;
  history := history || jsonb_build_array(jsonb_build_object(
    'id', p_request_id, 'request', request, 'items', snapshots, 'amount', refund_amount,
    'at', now(), 'userId', auth.uid(),
    'actorName', coalesce(nullif(auth.jwt()->'user_metadata'->>'full_name', ''), nullif(auth.jwt()->>'email', ''))
  ));
  update public.sales set refunds = history where business_id = p_business_id and id = p_sale_id;
  return history;
end;
$$;

revoke all on function public.can_pos_action(uuid,text), public.manage_cashier_actions(uuid,uuid,text[]),
  public.clear_removed_cashier_actions(), public.record_sale_refund(uuid,uuid,uuid,jsonb,text,text,boolean)
from public, anon, authenticated;
grant execute on function public.can_pos_action(uuid,text), public.manage_cashier_actions(uuid,uuid,text[]),
  public.record_sale_refund(uuid,uuid,uuid,jsonb,text,text,boolean) to authenticated;

-- Ensure direct database calls follow the same discount rule as checkout.
create or replace function public.guard_pos_sale_write()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    if auth.uid() is not null then
      raise exception 'Use the audited void action for completed sales' using errcode = '42501';
    end if;
    return old;
  end if;
  if tg_op = 'INSERT' and coalesce(new.discount, 0) <> 0
    and auth.uid() is not null and public.can_pos_action(new.business_id, 'discount') is not true
  then raise exception 'Discount permission required' using errcode = '42501'; end if;
  if tg_op in ('INSERT','UPDATE') and current_user in ('authenticated','anon') then
    raise exception 'Use the authorized sale actions' using errcode = '42501';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_pos_sale_write on public.sales;
create trigger guard_pos_sale_write before insert or update or delete on public.sales
for each row execute function public.guard_pos_sale_write();

create or replace function public.guard_pos_stock_write()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated','anon')
    and ((tg_op <> 'INSERT' and old.item_type = 'product') or (tg_op <> 'DELETE' and new.item_type = 'product'))
    and public.can_pos_action(
    case when tg_op = 'DELETE' then old.business_id else new.business_id end, 'stock'
  ) is not true then
    if tg_op in ('INSERT','DELETE') or new.stock_quantity is distinct from old.stock_quantity
      or new.is_active is distinct from old.is_active or new.item_type is distinct from old.item_type
    then raise exception 'Stock adjustment permission required' using errcode = '42501'; end if;
  end if;
  if tg_op = 'UPDATE' and current_user in ('authenticated','anon') and old.item_type = 'product'
    and new.price is distinct from old.price and public.can_pos_action(old.business_id, 'discount') is not true
  then raise exception 'Pricing permission required' using errcode = '42501'; end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
drop trigger if exists guard_pos_stock_write on public.items;
create trigger guard_pos_stock_write before insert or update or delete on public.items
for each row execute function public.guard_pos_stock_write();

create or replace function public.guard_pos_sale_line_write()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user in ('authenticated', 'anon') then
    raise exception 'Use the authorized sale actions' using errcode = '42501';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
drop trigger if exists guard_pos_sale_line_write on public.sale_items;
create trigger guard_pos_sale_line_write before insert or update or delete on public.sale_items
for each row execute function public.guard_pos_sale_line_write();

-- Keep the existing transaction writer private so product prices cannot bypass discount permissions.
do $$
begin
  if to_regprocedure('public.complete_sale_internal(uuid,text,text,text,numeric,jsonb,numeric,text,uuid)') is null then
    alter function public.complete_sale(uuid,text,text,text,numeric,jsonb,numeric,text,uuid)
      rename to complete_sale_internal;
  end if;
end;
$$;
revoke all on function public.complete_sale_internal(uuid,text,text,text,numeric,jsonb,numeric,text,uuid)
  from public, anon, authenticated;

create or replace function public.complete_sale(
  p_business_id uuid, p_receipt_number text, p_cashier_name text, p_payment_method text,
  p_amount_paid numeric, p_items jsonb, p_discount numeric default 0,
  p_mpesa_code text default null, p_customer_id uuid default null
)
returns uuid language plpgsql security definer set search_path = '' as $$
declare sale_id uuid;
begin
  if auth.uid() is null or public.has_business_permission(p_business_id, 'sales') is not true then
    raise exception 'Sales permission required' using errcode = '42501';
  end if;
  -- Lock catalog rows before checking their prices and passing them to the sale writer.
  perform i.id from public.items i
  where i.business_id = p_business_id and i.id in (
    select (value->>'item_id')::uuid from jsonb_array_elements(p_items)
  ) order by i.id for update;
  if public.can_pos_action(p_business_id, 'discount') is not true and (
    coalesce(p_discount, 0) <> 0 or exists (
      select 1 from jsonb_array_elements(p_items) as line(value)
      join public.items i on i.id = (line.value->>'item_id')::uuid and i.business_id = p_business_id
      where i.item_type = 'product' and (line.value->>'unit_price')::numeric < i.price
    )
  ) then raise exception 'Discount permission required' using errcode = '42501'; end if;
  perform set_config('brayo.stock_kind', 'sale', true);
  perform set_config('brayo.stock_reference', btrim(p_receipt_number), true);
  sale_id := public.complete_sale_internal(
    p_business_id,p_receipt_number,p_cashier_name,p_payment_method,p_amount_paid,
    p_items,p_discount,p_mpesa_code,p_customer_id
  );
  perform set_config('brayo.stock_kind', '', true);
  perform set_config('brayo.stock_reference', '', true);

  return sale_id;
end;
$$;
revoke all on function public.complete_sale(uuid,text,text,text,numeric,jsonb,numeric,text,uuid)
  from public, anon, authenticated;
grant execute on function public.complete_sale(uuid,text,text,text,numeric,jsonb,numeric,text,uuid)
  to authenticated;


create or replace function public.my_pos_actions(p_business_id uuid)
returns text[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(action), '{}'::text[])
  from unnest(array['refund','discount','stock','void']) as a(action)
  where public.can_pos_action(p_business_id, action);
$$;
revoke all on function public.my_pos_actions(uuid) from public, anon, authenticated;
grant execute on function public.my_pos_actions(uuid) to authenticated;

notify pgrst, 'reload schema';
commit;

