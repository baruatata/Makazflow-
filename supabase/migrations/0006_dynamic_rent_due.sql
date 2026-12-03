-- Calculate monthly rent due dynamically; this does not depend on a cron job.
create or replace view public.lease_payment_summary
with (security_invoker = true) as
select l.id as lease_id,
       l.org_id,
       l.tenant_id,
       l.rent_amount,
       coalesce(p.rent_paid, 0)::numeric(14,2) as rent_paid,
       case when l.rent_amount > 0 then floor(coalesce(p.rent_paid, 0) / l.rent_amount)::int else 0 end as months_paid,
       case when l.rent_amount > 0 then mod(coalesce(p.rent_paid, 0), l.rent_amount) else 0 end::numeric(14,2) as partial_credit,
       least(l.end_date, ((l.start_date + make_interval(months =>
         case when l.rent_amount > 0 then floor(coalesce(p.rent_paid, 0) / l.rent_amount)::int else 0 end))::date - 1)) as paid_through,
       coalesce(d.months_due, 0)::int as months_due,
       (coalesce(d.months_due, 0) * l.rent_amount)::numeric(14,2) as rent_due,
       ((coalesce(d.months_due, 0) * l.rent_amount) - coalesce(p.rent_paid, 0))::numeric(14,2) as balance
from public.leases l
left join (
  select lease_id,
         sum(amount) filter (where status = 'confirmed' and payment_type = 'rent') as rent_paid
  from public.payments
  group by lease_id
) p on p.lease_id = l.id
left join lateral (
  select count(*)::int as months_due
  from generate_series(
    date_trunc('month', l.start_date)::date,
    date_trunc('month', least(current_date, l.end_date))::date,
    interval '1 month'
  ) as months(period)
  where months.period::date + (l.billing_day - 1) <= current_date
    and months.period::date <= l.end_date
) d on true;

create or replace view public.lease_balances
with (security_invoker = true) as
select lease_id, org_id, tenant_id, room_id,
       rent_due as total_due,
       rent_paid as total_paid,
       balance
from (
  select s.lease_id, s.org_id, s.tenant_id, l.room_id,
         s.rent_due, s.rent_paid, s.balance
  from public.lease_payment_summary s
  join public.leases l on l.id = s.lease_id
) balances;

grant select on public.lease_payment_summary to authenticated;
grant select on public.lease_balances to authenticated;