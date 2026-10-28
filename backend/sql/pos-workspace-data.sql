-- Add fields used by the POS screens while keeping the existing business rows.
alter table public.categories
  add column if not exists description text not null default '';

alter table public.customers
  add column if not exists email text not null default '';

alter table public.expenses
  add column if not exists payment_method text not null default 'Cash';

alter table public.items
  add column if not exists image_url text;

-- Product categories are required by the UI; services remain uncategorized.
alter table public.items
  alter column category_id drop not null;

alter table public.businesses
  add column if not exists receipt_width text not null default '80mm',
  add column if not exists include_contact boolean not null default true,
  add column if not exists quick_access text[] not null default array['sales', 'inventory', 'customers']::text[];

alter table public.businesses
  drop constraint if exists businesses_receipt_width_check;

alter table public.businesses
  add constraint businesses_receipt_width_check
  check (receipt_width in ('58mm', '80mm'));

create or replace function public.complete_sale(
  p_business_id uuid,
  p_receipt_number text,
  p_cashier_name text,
  p_payment_method text,
  p_amount_paid numeric,
  p_items jsonb,
  p_discount numeric default 0,
  p_mpesa_code text default null,
  p_customer_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  current_item jsonb;
  item_record record;
  item_id_value uuid;
  item_quantity numeric;
  item_unit_price numeric;
  item_description_value text;
  sale_subtotal numeric(12,2) := 0;
  sale_discount numeric(12,2) := coalesce(p_discount, 0);
  sale_total numeric(12,2);
  new_sale_id uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'You must sign in before recording a sale';
  end if;
  if not public.is_business_member(p_business_id) then
    raise exception 'You are not a member of this business';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'A sale must contain at least one item';
  end if;
  if p_receipt_number is null or length(trim(p_receipt_number)) = 0 then
    raise exception 'Receipt number is required';
  end if;
  if p_cashier_name is null or length(trim(p_cashier_name)) = 0 then
    raise exception 'Cashier name is required';
  end if;
  if p_payment_method is null or length(trim(p_payment_method)) = 0 then
    raise exception 'Payment method is required';
  end if;
  if p_customer_id is not null and not exists (
    select 1 from public.customers c
    where c.id = p_customer_id and c.business_id = p_business_id
  ) then
    raise exception 'Customer is unavailable';
  end if;

  -- Verify catalog membership, price, quantity, and current stock before writing.
  for current_item in select value from jsonb_array_elements(p_items) loop
    item_id_value := (current_item->>'item_id')::uuid;
    item_quantity := (current_item->>'quantity')::numeric;
    if item_quantity is null or item_quantity <= 0 then
      raise exception 'Item quantity must be greater than zero';
    end if;

    select id, item_type, name, price, purchase_price, stock_quantity, is_active
      into item_record
      from public.items
      where id = item_id_value and business_id = p_business_id
      for update;
    if not found or not item_record.is_active then
      raise exception 'An item is unavailable';
    end if;

    if item_record.item_type = 'product' then
      if item_quantity <> trunc(item_quantity) or item_record.stock_quantity < item_quantity then
        raise exception 'Not enough stock for %', item_record.name;
      end if;
      item_unit_price := coalesce(nullif(current_item->>'unit_price', '')::numeric, item_record.price);
    else
      item_unit_price := nullif(current_item->>'unit_price', '')::numeric;
      item_description_value := nullif(trim(coalesce(current_item->>'description', '')), '');
      if item_unit_price is null or item_unit_price < 0 then
        raise exception 'Enter a valid price for service %', item_record.name;
      end if;
      if item_description_value is null then
        raise exception 'A description is required for service %', item_record.name;
      end if;
    end if;
    if item_unit_price is null or item_unit_price < 0 then
      raise exception 'Enter a valid price for %', item_record.name;
    end if;
    sale_subtotal := sale_subtotal + item_unit_price * item_quantity;
  end loop;

  sale_subtotal := round(sale_subtotal, 2);
  if sale_discount < 0 or sale_discount > sale_subtotal then
    raise exception 'Discount is outside the allowed range';
  end if;
  sale_total := round(sale_subtotal - sale_discount, 2);
  if p_amount_paid is null or p_amount_paid < 0 then
    raise exception 'Amount paid must be zero or more';
  end if;
  if p_amount_paid < sale_total and p_customer_id is null then
    raise exception 'Select a customer before recording a credit sale';
  end if;

  insert into public.sales (
    business_id, receipt_number, cashier_id, cashier_name, customer_id,
    subtotal, discount, tax_rate, tax_amount, total,
    payment_method, currency_symbol, tax_label, mpesa_code, amount_paid, change_due
  ) values (
    p_business_id, trim(p_receipt_number), (select auth.uid()), trim(p_cashier_name), p_customer_id,
    sale_subtotal, sale_discount, 0, 0, sale_total,
    trim(p_payment_method),
    (select currency_symbol from public.businesses where id = p_business_id),
    '', nullif(trim(coalesce(p_mpesa_code, '')), ''), p_amount_paid,
    greatest(p_amount_paid - sale_total, 0)
  ) returning id into new_sale_id;

  for current_item in select value from jsonb_array_elements(p_items) loop
    item_id_value := (current_item->>'item_id')::uuid;
    item_quantity := (current_item->>'quantity')::numeric;
    select id, item_type, name, price, purchase_price
      into item_record
      from public.items
      where id = item_id_value and business_id = p_business_id;

    item_unit_price := coalesce(nullif(current_item->>'unit_price', '')::numeric, item_record.price);
    if item_record.item_type = 'product' then
      item_description_value := '';
      update public.items
        set stock_quantity = stock_quantity - item_quantity,
            updated_at = now()
        where id = item_id_value
          and business_id = p_business_id
          and stock_quantity >= item_quantity;
      if not found then
        raise exception 'Stock changed while completing the sale';
      end if;
    else
      item_description_value := left(trim(coalesce(current_item->>'description', '')), 1000);
    end if;

    insert into public.sale_items (
      business_id, sale_id, item_id, item_name, item_type, item_description,
      quantity, unit_price, line_total, unit_cost_snapshot
    ) values (
      p_business_id, new_sale_id, item_id_value, item_record.name, item_record.item_type,
      item_description_value, item_quantity, item_unit_price,
      round(item_unit_price * item_quantity, 2),
      case when item_record.item_type = 'product' then item_record.purchase_price else 0 end
    );
  end loop;

  return new_sale_id;
end;
$function$;

create or replace function public.delete_sale(p_business_id uuid, p_sale_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  sale_exists boolean;
  sale_item record;
begin
  if (select auth.uid()) is null then
    raise exception 'Sign in before deleting a sale';
  end if;
  if not public.has_business_permission(p_business_id, 'sales') then
    raise exception 'You do not have permission to delete sales for this business';
  end if;

  select true into sale_exists
  from public.sales
  where id = p_sale_id and business_id = p_business_id
  for update;
  if not found then
    return false;
  end if;

  for sale_item in
    select item_id, item_type, quantity
    from public.sale_items
    where sale_id = p_sale_id and business_id = p_business_id
  loop
    if sale_item.item_type = 'product' and sale_item.item_id is not null then
      update public.items
      set stock_quantity = stock_quantity + sale_item.quantity::integer,
          updated_at = now()
      where id = sale_item.item_id and business_id = p_business_id;
    end if;
  end loop;

  delete from public.sale_items where sale_id = p_sale_id and business_id = p_business_id;
  delete from public.sales where id = p_sale_id and business_id = p_business_id;
  return true;
end;
$function$;

revoke all on function public.delete_sale(uuid, uuid) from public, anon;
grant execute on function public.delete_sale(uuid, uuid) to authenticated;
