-- Distinguish rent payments from deposits so paid-month calculations stay accurate.
alter table public.payments
  add column if not exists payment_type text not null default 'rent'
  check (payment_type in ('rent', 'deposit', 'other'));

-- Rent balances only count rent payments, not deposits or other collections.
create or replace view public.lease_balances
with (security_invoker = true) as
select l.id as lease_id, l.org_id, l.tenant_id, l.room_id,
       coalesce((select sum(c.amount_due) from public.rent_charges c where c.lease_id = l.id), 0) as total_due,
       coalesce((select sum(p.amount) from public.payments p where p.lease_id = l.id and p.status = 'confirmed' and p.payment_type = 'rent'), 0) as total_paid,
       coalesce((select sum(c.amount_due) from public.rent_charges c where c.lease_id = l.id), 0)
     - coalesce((select sum(p.amount) from public.payments p where p.lease_id = l.id and p.status = 'confirmed' and p.payment_type = 'rent'), 0) as balance
from public.leases l;

-- Summary converts confirmed rent payments into full paid months plus any partial credit.
create or replace view public.lease_payment_summary
with (security_invoker = true) as
select l.id as lease_id,
       l.org_id,
       l.tenant_id,
       l.rent_amount,
       coalesce(sum(p.amount) filter (where p.status = 'confirmed' and p.payment_type = 'rent'), 0)::numeric(14,2) as rent_paid,
       case when l.rent_amount > 0
            then floor(coalesce(sum(p.amount) filter (where p.status = 'confirmed' and p.payment_type = 'rent'), 0) / l.rent_amount)::int
            else 0 end as months_paid,
       case when l.rent_amount > 0
            then mod(coalesce(sum(p.amount) filter (where p.status = 'confirmed' and p.payment_type = 'rent'), 0), l.rent_amount)
            else 0 end::numeric(14,2) as partial_credit,
       least(l.end_date, (l.start_date + make_interval(months =>
         case when l.rent_amount > 0
              then floor(coalesce(sum(p.amount) filter (where p.status = 'confirmed' and p.payment_type = 'rent'), 0) / l.rent_amount)::int
              else 0 end) - 1)::date) as paid_through
from public.leases l
left join public.payments p on p.lease_id = l.id
group by l.id, l.org_id, l.tenant_id, l.rent_amount, l.start_date, l.end_date;

grant select on public.lease_payment_summary to authenticated;
