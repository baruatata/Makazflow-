-- Hold receipts until the lease is signed by both parties.
create or replace function public.issue_receipt()
returns trigger
language plpgsql
security definer
set search_path = public
as $function$
declare y int := extract(year from now())::int; n int; lease_is_active boolean;
begin
  if new.status = 'confirmed' and (tg_op = 'INSERT' or old.status is distinct from 'confirmed') then
    select l.status = 'active' into lease_is_active from public.leases l where l.id = new.lease_id;
    if coalesce(lease_is_active, false) and not exists (select 1 from public.receipts r where r.payment_id = new.id) then
      insert into public.receipt_counters(org_id, year, last_no) values (new.org_id, y, 1)
      on conflict (org_id, year) do update set last_no = public.receipt_counters.last_no + 1
      returning last_no into n;
      insert into public.receipts(org_id, payment_id, receipt_no)
      values (new.org_id, new.id, 'RC-' || y || '-' || lpad(n::text, 4, '0'));
    end if;
  end if;
  return new;
end
$function$;

create or replace function public.issue_pending_lease_receipts()
returns trigger language plpgsql security definer set search_path = public as $function$
declare p record; y int := extract(year from now())::int; n int;
begin
  if new.status = 'active' and old.status is distinct from 'active' then
    for p in
      select pay.* from public.payments pay
      where pay.lease_id = new.id and pay.status = 'confirmed'
        and not exists (select 1 from public.receipts r where r.payment_id = pay.id)
      order by pay.paid_on, pay.created_at
    loop
      insert into public.receipt_counters(org_id, year, last_no) values (p.org_id, y, 1)
      on conflict (org_id, year) do update set last_no = public.receipt_counters.last_no + 1
      returning last_no into n;
      insert into public.receipts(org_id, payment_id, receipt_no)
      values (p.org_id, p.id, 'RC-' || y || '-' || lpad(n::text, 4, '0'));
    end loop;
  end if;
  return new;
end
$function$;

drop trigger if exists trg_issue_pending_lease_receipts on public.leases;
create trigger trg_issue_pending_lease_receipts after update of status on public.leases
for each row execute function public.issue_pending_lease_receipts();
