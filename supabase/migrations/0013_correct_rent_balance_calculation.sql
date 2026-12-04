-- Correct rent accounting: count only rent due dates that have actually arrived,
-- never create debt before a lease starts, and never show a negative balance
-- when a tenant has paid ahead.
create or replace view public.lease_payment_summary
with (security_invoker = true) as
with paid as (
  select p.lease_id,
         coalesce(sum(p.amount) filter (
           where p.status = 'confirmed' and p.payment_type = 'rent'
         ), 0)::numeric(14,2) as rent_paid
  from public.payments p
  group by p.lease_id
),
due as (
  select l.id as lease_id, count(*)::int as months_due
  from public.leases l
  cross join lateral generate_series(
    date_trunc('month', l.start_date)::date,
    date_trunc('month', least(current_date, l.end_date))::date,
    interval '1 month'
  ) as period(month_start)
  where greatest(
      period.month_start::date + (l.billing_day - 1),
      case
        when period.month_start::date = date_trunc('month', l.start_date)::date
          then l.start_date
        else period.month_start::date + (l.billing_day - 1)
      end
    ) <= current_date
    and greatest(
      period.month_start::date + (l.billing_day - 1),
      case
        when period.month_start::date = date_trunc('month', l.start_date)::date
          then l.start_date
        else period.month_start::date + (l.billing_day - 1)
      end
    ) <= l.end_date
  group by l.id
)
select l.id as lease_id,
       l.org_id,
       l.tenant_id,
       l.rent_amount,
       coalesce(p.rent_paid, 0)::numeric(14,2) as rent_paid,
       case
         when l.rent_amount > 0 then floor(coalesce(p.rent_paid, 0) / l.rent_amount)::int
         else 0
       end as months_paid,
       case
         when l.rent_amount > 0 then mod(coalesce(p.rent_paid, 0), l.rent_amount)
         else 0
       end::numeric(14,2) as partial_credit,
       least(
         l.end_date,
         (l.start_date + make_interval(months =>
           case
             when l.rent_amount > 0 then floor(coalesce(p.rent_paid, 0) / l.rent_amount)::int
             else 0
           end
         ) - interval '1 day')::date
       ) as paid_through,
       coalesce(d.months_due, 0)::int as months_due,
       (coalesce(d.months_due, 0) * l.rent_amount)::numeric(14,2) as rent_due,
       greatest(
         (coalesce(d.months_due, 0) * l.rent_amount) - coalesce(p.rent_paid, 0),
         0
       )::numeric(14,2) as balance
from public.leases l
left join paid p on p.lease_id = l.id
left join due d on d.lease_id = l.id;

create or replace view public.lease_balances
with (security_invoker = true) as
select s.lease_id,
       s.org_id,
       s.tenant_id,
       l.room_id,
       s.rent_due::numeric(14,2) as total_due,
       s.rent_paid::numeric(14,2) as total_paid,
       s.balance::numeric(14,2) as balance
from public.lease_payment_summary s
join public.leases l on l.id = s.lease_id;

grant select on public.lease_payment_summary to authenticated;
grant select on public.lease_balances to authenticated;
