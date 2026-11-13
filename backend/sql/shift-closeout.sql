begin;

create table if not exists public.shift_closeouts (
  business_id uuid not null references public.businesses(id),
  business_date date not null,
  closed_by uuid not null,
  closed_at timestamptz not null default now(),
  statement jsonb not null,
  primary key (business_id, business_date)
);
alter table public.shift_closeouts enable row level security;
revoke all on public.shift_closeouts from public, anon, authenticated;

create or replace function public.shift_day_activity(p_business_id uuid, p_day date)
returns jsonb language sql stable security definer set search_path = '' as $$
  with bounds as (
    select p_day::timestamp at time zone 'Africa/Nairobi' as starts,
      (p_day + 1)::timestamp at time zone 'Africa/Nairobi' as ends
  ), sales as (
    select s.*, coalesce(s.service_checkout->'updates', s.invoice_payments, '[]'::jsonb) as payments
    from public.sales s
    where s.business_id = p_business_id
  ), events as (
    select s.receipt_number as receipt, 'Sale' as kind, s.sold_at as at,
      s.payment_method as method, coalesce(s.cashier_name, s.cashier_id::text, 'Unrecorded') as actor,
      s.mpesa_code as reference, paid.amount as received,
      case when lower(s.payment_method) = 'cash' then greatest(paid.amount - s.total, 0) else 0 end as change
    from sales s
    cross join lateral (
      select coalesce((s.service_checkout->'request'->>'amountPaid')::numeric,
        greatest(0, s.amount_paid - coalesce((
          select sum((p->>'amount')::numeric - coalesce((p->>'change')::numeric, 0))
          from jsonb_array_elements(s.payments) p
        ), 0))) as amount
    ) paid
    union all
    select s.receipt_number, 'Installment', (p->>'at')::timestamptz, p->>'method',
      coalesce(p->>'actorName', p->>'userId', 'Unrecorded'), p->>'mpesaCode',
      (p->>'amount')::numeric, coalesce((p->>'change')::numeric, 0)
    from sales s cross join lateral jsonb_array_elements(s.payments) p
    union all
    select s.receipt_number, case when r->'request'->>'void' = 'true' then 'Void' else 'Refund' end,
      (r->>'at')::timestamptz, r->'request'->>'method', coalesce(r->>'actorName', r->>'userId', 'Unrecorded'),
      null, -(r->>'amount')::numeric, 0
    from sales s cross join lateral jsonb_array_elements(coalesce(s.refunds, '[]'::jsonb)) r
  ), activity as (
    select events.*, regexp_replace(lower(method), '[^a-z]', '', 'g') as channel
    from events, bounds where at >= starts and at < ends
  )
  select jsonb_build_object(
    'openedAt', min(at),
    'entries', coalesce(jsonb_agg(jsonb_build_object(
      'receipt', receipt, 'kind', kind, 'at', at, 'actor', actor, 'reference', reference,
      'channel', channel, 'received', round(received * 100), 'change', round(change * 100)
    ) order by at, receipt) filter (where channel in ('cash','mpesa') and (received <> 0 or change <> 0)), '[]'::jsonb)
  ) from activity;
$$;

create or replace function public.workspace_shift_closeout(
  p_business_id uuid, p_day date, p_counts jsonb default null
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  activity jsonb;
  saved jsonb;
  opening numeric;
  counted numeric;
  mpesa_counted numeric;
  expected_cash numeric;
  expected_mpesa numeric;
  note text;
begin
  if auth.uid() is null or public.has_business_permission(p_business_id, 'sales') is not true
    or not exists (select 1 from public.businesses where id = p_business_id and verification_status = 'approved')
  then raise exception 'Sales access is required' using errcode = '42501'; end if;
  if p_day is null or p_day > (now() at time zone 'Africa/Nairobi')::date then
    raise exception 'Choose a valid business date';
  end if;

  if p_counts is not null then
    perform pg_advisory_xact_lock(hashtextextended(p_business_id::text || ':closeout:' || p_day::text, 0));
  end if;
  select statement into saved from public.shift_closeouts
    where business_id = p_business_id and business_date = p_day;
  if saved is not null then return jsonb_build_object('activity', saved, 'saved', saved); end if;
  activity := public.shift_day_activity(p_business_id, p_day);
  if p_counts is null then return jsonb_build_object('activity', activity); end if;
  if p_day = (now() at time zone 'Africa/Nairobi')::date or activity->>'openedAt' is null then
    raise exception 'Save after the business day ends and activity is recorded';
  end if;

  opening := (p_counts->>'opening')::numeric;
  counted := (p_counts->>'counted')::numeric;
  mpesa_counted := (p_counts->>'statement')::numeric;
  note := btrim(coalesce(p_counts->>'note', ''));
  if opening is null or opening not between 0 and 999999999999
    or counted is null or counted not between 0 and 999999999999
    or mpesa_counted is null or mpesa_counted not between -999999999999 and 999999999999
    or opening <> trunc(opening) or counted <> trunc(counted) or mpesa_counted <> trunc(mpesa_counted)
    or length(note) > 500
  then raise exception 'Enter valid cash and M-Pesa totals'; end if;
  select opening + coalesce(sum((e->>'received')::numeric - (e->>'change')::numeric)
    filter (where e->>'channel' = 'cash'), 0),
    coalesce(sum((e->>'received')::numeric) filter (where e->>'channel' = 'mpesa'), 0)
  into expected_cash, expected_mpesa from jsonb_array_elements(activity->'entries') e;
  if (counted <> expected_cash or mpesa_counted <> expected_mpesa) and note = '' then
    raise exception 'Explain the difference before saving';
  end if;
  saved := activity || jsonb_build_object(
    'opening', opening, 'counted', counted, 'statement', mpesa_counted, 'note', note,
    'expectedCash', expected_cash, 'expectedMpesa', expected_mpesa,
    'cashDifference', counted - expected_cash, 'mpesaDifference', mpesa_counted - expected_mpesa
  );
  insert into public.shift_closeouts (business_id, business_date, closed_by, statement)
    values (p_business_id, p_day, auth.uid(), saved);
  return jsonb_build_object('activity', saved, 'saved', saved);
end;
$$;

revoke all on function public.shift_day_activity(uuid,date), public.workspace_shift_closeout(uuid,date,jsonb)
  from public, anon, authenticated;
grant execute on function public.workspace_shift_closeout(uuid,date,jsonb) to authenticated;
notify pgrst, 'reload schema';
commit;

