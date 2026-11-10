begin;

create table if not exists public.stock_movements (
  id bigint generated always as identity primary key,
  business_id uuid not null,
  product_id uuid not null,
  product_name text not null,
  kind text not null check (kind in ('opening','adjustment','sale','service_sale','return','void','removed')),
  quantity_before numeric not null,
  quantity_after numeric not null,
  reference text,
  actor_id uuid,
  actor_label text,
  created_at timestamptz not null default now()
);
create index if not exists stock_movements_business_id_idx on public.stock_movements(business_id, id desc);
alter table public.stock_movements enable row level security;
revoke all on public.stock_movements from public, anon, authenticated;

create or replace function public.capture_stock_movement()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  product public.items%rowtype;
  before_stock numeric := 0;
  after_stock numeric := 0;
  movement_kind text;
  source_kind text := nullif(current_setting('brayo.stock_kind', true), '');
begin
  if tg_op <> 'INSERT' and old.item_type = 'product' then
    before_stock := coalesce(old.stock_quantity, 0);
  end if;
  if tg_op <> 'DELETE' and new.item_type = 'product' then
    after_stock := coalesce(new.stock_quantity, 0);
  end if;
  if before_stock = after_stock then return null; end if;

  if tg_op = 'DELETE' then
    product := old;
    movement_kind := 'removed';
  elsif tg_op = 'INSERT' then
    product := new;
    movement_kind := 'opening';
  else
    product := new;
    movement_kind := case when source_kind in ('sale','service_sale','return','void') then source_kind else 'adjustment' end;
  end if;

  insert into public.stock_movements (
    business_id, product_id, product_name, kind, quantity_before, quantity_after,
    reference, actor_id, actor_label
  ) values (
    product.business_id, product.id, product.name, movement_kind, before_stock, after_stock,
    case when movement_kind in ('sale','service_sale','return','void')
      then nullif(current_setting('brayo.stock_reference', true), '') end,
    auth.uid(), nullif(auth.jwt()->>'email', '')
  );
  return null;
end;
$$;
revoke all on function public.capture_stock_movement() from public, anon, authenticated;
drop trigger if exists capture_stock_movement on public.items;
create trigger capture_stock_movement after insert or update or delete on public.items
for each row execute function public.capture_stock_movement();

create or replace function public.list_stock_movements(
  p_business_id uuid, p_before bigint default null, p_search text default '', p_kind text default ''
)
returns setof public.stock_movements
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (
    select 1 from public.businesses b where b.id = p_business_id and b.verification_status = 'approved'
      and (b.created_by = auth.uid() or public.is_business_member(b.id))
  ) then raise exception 'Workspace access required' using errcode = '42501'; end if;

  return query select m.* from public.stock_movements m
    where m.business_id = p_business_id and (p_before is null or m.id < p_before)
      and (coalesce(p_kind, '') = '' or m.kind = p_kind)
      and (coalesce(p_search, '') = '' or position(lower(p_search) in lower(m.product_name)) > 0
        or position(lower(p_search) in lower(coalesce(m.reference, ''))) > 0)
    order by m.id desc limit 51;
end;
$$;
revoke all on function public.list_stock_movements(uuid,bigint,text,text) from public, anon, authenticated;
grant execute on function public.list_stock_movements(uuid,bigint,text,text) to authenticated;

notify pgrst, 'reload schema';
commit;

