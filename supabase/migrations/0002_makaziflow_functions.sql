-- MakaziFlow — Functions v0.1: kusaini mkataba, taarifa (notifications)
-- TAHADHARI: Preview/Dev pekee.

-- Kusaini mkataba (mmiliki/meneja AU mpangaji mwenyewe). Pande zote zikisaini => mkataba unakuwa 'active'
create or replace function public.sign_lease(p_lease uuid) returns lease_status
language plpgsql security definer set search_path = public as $$
declare l leases; is_st boolean; is_tn boolean;
begin
  select * into l from leases where id = p_lease;
  if not found then raise exception 'Mkataba haupatikani'; end if;
  is_st := (l.org_id = auth_org() and is_staff());
  is_tn := l.tenant_id in (select my_tenant_ids());
  if not is_st and not is_tn then raise exception 'Huna ruhusa'; end if;
  if l.status not in ('draft','pending_signature') then raise exception 'Mkataba huu hauwezi kusainiwa tena'; end if;
  if is_st then update leases set signed_by_owner_at  = coalesce(signed_by_owner_at,  now()) where id = p_lease; end if;
  if is_tn then update leases set signed_by_tenant_at = coalesce(signed_by_tenant_at, now()) where id = p_lease; end if;
  update leases set status = case when signed_by_owner_at is not null and signed_by_tenant_at is not null
                                  then 'active'::lease_status else 'pending_signature'::lease_status end
   where id = p_lease returning * into l;
  if l.status = 'active' then
    insert into rent_charges(org_id, lease_id, period, amount_due, due_date)
    values (l.org_id, l.id, date_trunc('month', greatest(l.start_date, current_date))::date, l.rent_amount,
            date_trunc('month', greatest(l.start_date, current_date))::date + (l.billing_day - 1))
    on conflict (lease_id, period) do nothing;
  end if;
  return l.status;
end $$;

-- Taarifa: ombi jipya la matengenezo => wamiliki/mameneja
create or replace function notify_new_request() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into notifications(org_id, user_id, kind, title, body)
  select new.org_id, p.id, 'new_request', 'Ombi jipya la matengenezo', new.category || ': ' || left(new.description, 80)
    from profiles p where p.org_id = new.org_id and p.role in ('owner','manager');
  return new;
end $$;
create trigger trg_notify_new_request after insert on maintenance_requests
  for each row execute function notify_new_request();

-- Taarifa: malipo yamethibitishwa => mpangaji
create or replace function notify_payment_confirmed() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'confirmed' and (tg_op = 'INSERT' or old.status is distinct from 'confirmed') then
    insert into notifications(org_id, user_id, kind, title, body)
    select new.org_id, t.profile_id, 'payment_confirmed', 'Malipo yamethibitishwa', 'TSh ' || to_char(new.amount, 'FM999,999,999,999')
      from leases l join tenants t on t.id = l.tenant_id
     where l.id = new.lease_id and t.profile_id is not null;
  end if;
  return new;
end $$;
create trigger trg_notify_payment after insert or update of status on payments
  for each row execute function notify_payment_confirmed();

-- Tangazo kutoka kwa mwenye nyumba kwa wapangaji wote wa organization
create or replace function send_announcement(p_title text, p_body text) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not is_staff() then raise exception 'Huna ruhusa'; end if;
  insert into notifications(org_id, user_id, kind, title, body)
  select auth_org(), p.id, 'announcement', p_title, p_body
    from profiles p where p.org_id = auth_org() and p.role = 'tenant';
  get diagnostics n = row_count;
  return n;
end $$;

-- Taarifa za kila siku (ita kwa pg_cron / Edge Function): kodi inakaribia, kodi imechelewa, mkataba unakaribia kuisha
create or replace function generate_notifications() returns int
language plpgsql security definer set search_path = public as $$
declare n1 int := 0; n2 int := 0; n3 int := 0;
begin
  -- Kodi inakaribia (siku 3) kwa mpangaji
  insert into notifications(org_id, user_id, kind, title, body)
  select distinct c.org_id, t.profile_id, 'rent_due', 'Kodi inakaribia kulipwa', 'Tarehe ya mwisho: ' || c.due_date
    from rent_charges c join leases l on l.id = c.lease_id join tenants t on t.id = l.tenant_id
    join lease_balances b on b.lease_id = l.id
   where t.profile_id is not null and b.balance > 0 and c.due_date between current_date and current_date + 3
     and not exists (select 1 from notifications n where n.user_id = t.profile_id and n.kind = 'rent_due' and n.created_at::date = current_date);
  get diagnostics n1 = row_count;
  -- Kodi imechelewa: mpangaji na wasimamizi
  insert into notifications(org_id, user_id, kind, title, body)
  select distinct c.org_id, u.id, 'rent_overdue', 'Kodi imechelewa', t.full_name || ' ana deni la TSh ' || to_char(b.balance, 'FM999,999,999,999')
    from rent_charges c join leases l on l.id = c.lease_id join tenants t on t.id = l.tenant_id
    join lease_balances b on b.lease_id = l.id
    join profiles u on (u.id = t.profile_id or (u.org_id = c.org_id and u.role in ('owner','manager')))
   where b.balance > 0 and c.due_date < current_date
     and not exists (select 1 from notifications n where n.user_id = u.id and n.kind = 'rent_overdue' and n.created_at::date = current_date);
  get diagnostics n2 = row_count;
  -- Mkataba unakaribia kuisha (siku 30)
  insert into notifications(org_id, user_id, kind, title, body)
  select l.org_id, u.id, 'lease_expiring', 'Mkataba unakaribia kuisha', 'Unaisha ' || l.end_date
    from leases l join tenants t on t.id = l.tenant_id
    join profiles u on (u.id = t.profile_id or (u.org_id = l.org_id and u.role in ('owner','manager')))
   where l.status = 'active' and l.end_date between current_date and current_date + 30
     and not exists (select 1 from notifications n where n.user_id = u.id and n.kind = 'lease_expiring' and n.created_at::date = current_date);
  get diagnostics n3 = row_count;
  return n1 + n2 + n3;
end $$;
revoke execute on function generate_notifications() from public, anon, authenticated;

-- Staff hawawezi kutuma taarifa kwa mtumiaji yeyote moja kwa moja: tumia send_announcement()
drop policy if exists notif_staff_insert on notifications;
