-- =====================================================================
-- MakaziFlow — Schema v0.1 (MVP)
-- TAHADHARI: Tumia kwenye Supabase PREVIEW / DEV tu. Usiendeshe kwenye
-- Production bila ruhusa ya mmiliki wa mradi.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Enums ----------
create type user_role         as enum ('admin','owner','manager','tenant');
create type org_type          as enum ('individual','company');
create type room_status       as enum ('available','occupied','reserved');
create type lease_status      as enum ('draft','pending_signature','active','ended','cancelled');
create type payment_method    as enum ('mpesa','tigopesa','airtelmoney','bank','cash');
create type payment_status    as enum ('pending','confirmed','rejected');
create type request_status    as enum ('pending','in_progress','completed');
create type request_priority  as enum ('normal','urgent','emergency');
create type notification_kind as enum ('rent_due','rent_overdue','lease_expiring','new_request','announcement','payment_confirmed');

-- ---------- Core tables ----------
create table organizations (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  type       org_type not null default 'individual',
  suspended  boolean not null default false,
  created_at timestamptz not null default now()
);

create table profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  org_id     uuid references organizations(id) on delete set null,
  role       user_role not null default 'owner',
  full_name  text not null default '',
  phone      text,
  language   text not null default 'sw' check (language in ('sw','en')),
  created_at timestamptz not null default now()
);

create table buildings (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references organizations(id) on delete cascade,
  name       text not null,
  address    text,
  city       text,
  region     text,
  kind       text,
  notes      text,
  created_at timestamptz not null default now()
);

create table rooms (
  id             uuid primary key default gen_random_uuid(),
  org_id         uuid not null references organizations(id) on delete cascade,
  building_id    uuid not null references buildings(id) on delete cascade,
  code           text not null,
  rent_amount    numeric(14,2) not null check (rent_amount >= 0),
  deposit_amount numeric(14,2) not null default 0 check (deposit_amount >= 0),
  description    text,
  status         room_status not null default 'available',
  created_at     timestamptz not null default now(),
  unique (building_id, code)
);

create table tenants (
  id                uuid primary key default gen_random_uuid(),
  org_id            uuid not null references organizations(id) on delete cascade,
  profile_id        uuid unique references profiles(id) on delete set null,
  full_name         text not null,
  phone             text,
  email             text,
  id_number         text,   -- taarifa nyeti: haionekani kwenye audit logs
  emergency_contact text,
  notes             text,
  created_at        timestamptz not null default now()
);

create table leases (
  id                  uuid primary key default gen_random_uuid(),
  org_id              uuid not null references organizations(id) on delete cascade,
  room_id             uuid not null references rooms(id),
  tenant_id           uuid not null references tenants(id),
  start_date          date not null,
  end_date            date not null,
  rent_amount         numeric(14,2) not null check (rent_amount >= 0),
  deposit_amount      numeric(14,2) not null default 0,
  billing_day         int not null default 5 check (billing_day between 1 and 28),
  terms               text,
  status              lease_status not null default 'draft',
  contract_path       text,   -- path ya PDF kwenye bucket 'contracts'
  signed_by_owner_at  timestamptz,
  signed_by_tenant_at timestamptz,
  created_by          uuid references profiles(id),
  created_at          timestamptz not null default now(),
  check (end_date > start_date)
);
-- Chumba kimoja kisiwe na mikataba miwili hai
create unique index one_active_lease_per_room on leases(room_id) where status = 'active';

create table rent_charges (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references organizations(id) on delete cascade,
  lease_id   uuid not null references leases(id) on delete cascade,
  period     date not null,                 -- siku ya kwanza ya mwezi
  amount_due numeric(14,2) not null check (amount_due >= 0),
  due_date   date not null,
  created_at timestamptz not null default now(),
  unique (lease_id, period)
);

create table payments (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references organizations(id) on delete cascade,
  lease_id     uuid not null references leases(id),
  charge_id    uuid references rent_charges(id),
  amount       numeric(14,2) not null check (amount > 0),
  paid_on      date not null default current_date,
  method       payment_method not null,
  reference    text,
  status       payment_status not null default 'pending',
  recorded_by  uuid references profiles(id) default auth.uid(),
  confirmed_by uuid references profiles(id),
  confirmed_at timestamptz,
  created_at   timestamptz not null default now()
);

create table receipt_counters (
  org_id  uuid not null references organizations(id) on delete cascade,
  year    int  not null,
  last_no int  not null default 0,
  primary key (org_id, year)
);

create table receipts (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references organizations(id) on delete cascade,
  payment_id uuid not null unique references payments(id),
  receipt_no text not null,
  pdf_path   text,
  issued_at  timestamptz not null default now(),
  unique (org_id, receipt_no)
);

create table maintenance_requests (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  room_id     uuid not null references rooms(id),
  tenant_id   uuid not null references tenants(id),
  category    text not null,
  description text not null,
  priority    request_priority not null default 'normal',
  status      request_status not null default 'pending',
  photo_paths text[] not null default '{}',
  created_at  timestamptz not null default now(),
  resolved_at timestamptz
);

create table notifications (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid references organizations(id) on delete cascade,
  user_id    uuid not null references profiles(id) on delete cascade,
  kind       notification_kind not null,
  title      text not null,
  body       text,
  read_at    timestamptz,
  created_at timestamptz not null default now()
);

create table audit_logs (
  id         bigint generated always as identity primary key,
  org_id     uuid,
  actor_id   uuid,
  action     text not null,
  table_name text not null,
  record_id  uuid,
  old_data   jsonb,
  new_data   jsonb,
  created_at timestamptz not null default now()
);

-- ---------- Indexes ----------
create index on profiles(org_id);
create index on buildings(org_id);
create index on rooms(org_id);
create index on rooms(building_id);
create index on tenants(org_id);
create index on leases(org_id);
create index on leases(tenant_id);
create index on leases(end_date) where status = 'active';
create index on rent_charges(lease_id);
create index on payments(lease_id);
create index on payments(org_id);
create index on maintenance_requests(org_id, status);
create index on notifications(user_id, read_at);
create index on audit_logs(org_id, created_at desc);

-- ---------- RLS helper functions ----------
create or replace function public.auth_org() returns uuid
language sql stable security definer set search_path = public as
$$ select org_id from profiles where id = auth.uid() $$;

create or replace function public.auth_role() returns user_role
language sql stable security definer set search_path = public as
$$ select role from profiles where id = auth.uid() $$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce((select role = 'admin' from profiles where id = auth.uid()), false) $$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as
$$ select coalesce((select role in ('owner','manager')
                      and not coalesce((select suspended from organizations o where o.id = org_id), false)
                    from profiles where id = auth.uid()), false) $$;

create or replace function public.my_tenant_ids() returns setof uuid
language sql stable security definer set search_path = public as
$$ select id from tenants where profile_id = auth.uid() $$;

create or replace function public.my_lease_ids() returns setof uuid
language sql stable security definer set search_path = public as
$$ select id from leases where tenant_id in (select my_tenant_ids()) $$;

-- ---------- Triggers & business logic ----------
-- Kuzuia mtumiaji kujipandisha cheo au kubadili kampuni
create or replace function protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_admin()
     and (new.role <> old.role or new.org_id is distinct from old.org_id) then
    raise exception 'role/org_id haziwezi kubadilishwa na mtumiaji';
  end if;
  return new;
end $$;
create trigger trg_protect_profile before update on profiles
  for each row execute function protect_profile();

-- Usajili mpya: mpangaji aliyealikwa (barua pepe inalingana) au mmiliki mpya mwenye organization
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare t tenants; org uuid; nm text;
begin
  nm := coalesce(new.raw_user_meta_data->>'full_name', '');
  select * into t from tenants
   where lower(email) = lower(new.email) and profile_id is null limit 1;
  if found and new.email_confirmed_at is not null then
    insert into profiles(id, org_id, role, full_name, phone)
      values (new.id, t.org_id, 'tenant', coalesce(nullif(nm,''), t.full_name), t.phone);
    update tenants set profile_id = new.id where id = t.id;
  else
    insert into organizations(name, type)
      values (coalesce(nullif(new.raw_user_meta_data->>'org_name',''), nullif(nm,''), 'Akaunti Mpya'),
              case when new.raw_user_meta_data->>'org_type' = 'company' then 'company'::org_type else 'individual'::org_type end)
      returning id into org;
    insert into profiles(id, org_id, role, full_name, phone)
      values (new.id, org, 'owner', nm, new.raw_user_meta_data->>'phone');
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- Mkataba: chumba na mpangaji lazima viwe vya organization hiyo hiyo
create or replace function check_lease_orgs() returns trigger
language plpgsql as $$
begin
  if not exists (select 1 from rooms   where id = new.room_id   and org_id = new.org_id)
  or not exists (select 1 from tenants where id = new.tenant_id and org_id = new.org_id) then
    raise exception 'Chumba au mpangaji si wa organization hii';
  end if;
  return new;
end $$;
create trigger trg_check_lease_orgs before insert or update of room_id, tenant_id, org_id on leases
  for each row execute function check_lease_orgs();

-- Hali ya chumba kufuata mkataba
create or replace function sync_room_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'active' then
    update rooms set status = 'occupied' where id = new.room_id;
  elsif tg_op = 'UPDATE' and old.status = 'active' and new.status in ('ended','cancelled') then
    update rooms set status = 'available'
     where id = new.room_id
       and not exists (select 1 from leases l where l.room_id = new.room_id and l.status = 'active' and l.id <> new.id);
  end if;
  return new;
end $$;
create trigger trg_sync_room_status after insert or update of status on leases
  for each row execute function sync_room_status();

-- Malipo: org_id hutoka kwenye mkataba; uthibitisho; malipo yaliyothibitishwa hayabadilishwi
create or replace function payment_before() returns trigger
language plpgsql as $$
begin
  new.org_id := (select org_id from leases where id = new.lease_id);
  if new.org_id is null then raise exception 'Mkataba haupatikani'; end if;
  if tg_op = 'UPDATE' and old.status = 'confirmed'
     and (new.amount <> old.amount or new.lease_id <> old.lease_id or new.status <> 'confirmed') then
    raise exception 'Malipo yaliyothibitishwa hayawezi kubadilishwa';
  end if;
  if new.status = 'confirmed' and (tg_op = 'INSERT' or old.status is distinct from 'confirmed') then
    new.confirmed_by := auth.uid();
    new.confirmed_at := now();
  end if;
  return new;
end $$;
create trigger trg_payment_before before insert or update on payments
  for each row execute function payment_before();

-- Risiti hutengenezwa kiotomatiki malipo yakithibitishwa (RC-2026-0001)
create or replace function issue_receipt() returns trigger
language plpgsql security definer set search_path = public as $$
declare y int := extract(year from now())::int; n int;
begin
  if new.status = 'confirmed' and (tg_op = 'INSERT' or old.status is distinct from 'confirmed') then
    insert into receipt_counters(org_id, year, last_no) values (new.org_id, y, 1)
      on conflict (org_id, year) do update set last_no = receipt_counters.last_no + 1
      returning last_no into n;
    insert into receipts(org_id, payment_id, receipt_no)
      values (new.org_id, new.id, 'RC-' || y || '-' || lpad(n::text, 4, '0'));
  end if;
  return new;
end $$;
create trigger trg_issue_receipt after insert or update of status on payments
  for each row execute function issue_receipt();

-- Madeni: jumla ya madai - malipo yaliyothibitishwa
create or replace view lease_balances with (security_invoker = true) as
select l.id as lease_id, l.org_id, l.tenant_id, l.room_id,
       coalesce((select sum(c.amount_due) from rent_charges c where c.lease_id = l.id), 0) as total_due,
       coalesce((select sum(p.amount) from payments p where p.lease_id = l.id and p.status = 'confirmed'), 0) as total_paid,
       coalesce((select sum(c.amount_due) from rent_charges c where c.lease_id = l.id), 0)
     - coalesce((select sum(p.amount) from payments p where p.lease_id = l.id and p.status = 'confirmed'), 0) as balance
from leases l;

-- Madai ya kila mwezi (ita kwa pg_cron / Edge Function kwa service role)
create or replace function generate_rent_charges(p_month date default date_trunc('month', current_date)::date)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into rent_charges(org_id, lease_id, period, amount_due, due_date)
  select l.org_id, l.id, p_month, l.rent_amount, p_month + (l.billing_day - 1)
    from leases l
   where l.status = 'active' and l.start_date <= p_month + 27 and l.end_date >= p_month
  on conflict (lease_id, period) do nothing;
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function generate_rent_charges(date) from public, anon, authenticated;

-- Audit logs (taarifa nyeti zinaondolewa)
create or replace function audit_row() returns trigger
language plpgsql security definer set search_path = public as $$
declare o jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) - 'id_number' end;
        n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) - 'id_number' end;
        r jsonb := coalesce(n, o);
begin
  insert into audit_logs(org_id, actor_id, action, table_name, record_id, old_data, new_data)
  values ((r->>'org_id')::uuid, auth.uid(), tg_op, tg_table_name, (r->>'id')::uuid, o, n);
  return coalesce(new, old);
end $$;

do $$ declare t text; begin
  foreach t in array array['buildings','rooms','tenants','leases','payments','profiles','maintenance_requests'] loop
    execute format('create trigger trg_audit_%1$s after insert or update or delete on %1$s for each row execute function audit_row()', t);
  end loop;
end $$;

-- ---------- Row Level Security ----------
alter table organizations         enable row level security;
alter table profiles              enable row level security;
alter table buildings             enable row level security;
alter table rooms                 enable row level security;
alter table tenants               enable row level security;
alter table leases                enable row level security;
alter table rent_charges          enable row level security;
alter table payments              enable row level security;
alter table receipt_counters      enable row level security;  -- hakuna policy: service/trigger pekee
alter table receipts              enable row level security;
alter table maintenance_requests  enable row level security;
alter table notifications         enable row level security;
alter table audit_logs            enable row level security;

-- Organizations & profiles
create policy org_select on organizations for select
  using (id = auth_org() or is_admin());
create policy org_update on organizations for update
  using ((id = auth_org() and auth_role() = 'owner') or is_admin());

create policy profiles_select on profiles for select
  using (id = auth.uid() or is_admin() or (org_id = auth_org() and is_staff()));
create policy profiles_update on profiles for update
  using (id = auth.uid() or is_admin()) with check (id = auth.uid() or is_admin());

-- Majedwali ya organization: staff (owner/manager) wanasoma/ongeza/hariri; owner pekee anafuta; admin anasoma
do $$ declare t text; begin
  foreach t in array array['buildings','rooms','tenants','leases','rent_charges','payments','receipts','maintenance_requests'] loop
    execute format('create policy %1$s_staff_select on %1$s for select using (org_id = auth_org() and is_staff())', t);
    execute format('create policy %1$s_staff_insert on %1$s for insert with check (org_id = auth_org() and is_staff())', t);
    execute format('create policy %1$s_staff_update on %1$s for update using (org_id = auth_org() and is_staff()) with check (org_id = auth_org() and is_staff())', t);
    execute format('create policy %1$s_admin_select on %1$s for select using (is_admin())', t);
  end loop;
  foreach t in array array['buildings','rooms','tenants','leases','maintenance_requests'] loop
    execute format('create policy %1$s_owner_delete on %1$s for delete using (org_id = auth_org() and auth_role() = ''owner'' and is_staff())', t);
  end loop;
end $$;
-- Malipo, risiti na madai hayafutwi (rekodi za fedha)

-- Mpangaji: anaona taarifa zake tu
create policy tenants_self_select on tenants for select
  using (profile_id = auth.uid());
create policy leases_tenant_select on leases for select
  using (id in (select my_lease_ids()));
create policy rooms_tenant_select on rooms for select
  using (id in (select room_id from leases where id in (select my_lease_ids())));
create policy buildings_tenant_select on buildings for select
  using (id in (select building_id from rooms where id in (select room_id from leases where id in (select my_lease_ids()))));
create policy charges_tenant_select on rent_charges for select
  using (lease_id in (select my_lease_ids()));
create policy payments_tenant_select on payments for select
  using (lease_id in (select my_lease_ids()));
create policy receipts_tenant_select on receipts for select
  using (payment_id in (select id from payments where lease_id in (select my_lease_ids())));
create policy requests_tenant_select on maintenance_requests for select
  using (tenant_id in (select my_tenant_ids()));
create policy requests_tenant_insert on maintenance_requests for insert
  with check (tenant_id in (select my_tenant_ids())
              and org_id = auth_org()
              and status = 'pending'
              and room_id in (select room_id from leases where id in (select my_lease_ids())));

-- Notifications
create policy notif_own_select on notifications for select using (user_id = auth.uid());
create policy notif_own_update on notifications for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notif_staff_insert on notifications for insert
  with check (is_staff() and org_id = auth_org());

-- Audit logs: owner wa organization na admin (kusoma tu; hakuna insert/update/delete kwa watumiaji)
create policy audit_select on audit_logs for select
  using (is_admin() or (org_id = auth_org() and auth_role() = 'owner'));

-- ---------- Storage (faili za mikataba, risiti, picha za matengenezo) ----------
-- Muundo wa path: {org_id}/{lease_id | tenant_id}/{faili}
insert into storage.buckets (id, name, public) values
  ('contracts','contracts',false), ('receipts','receipts',false), ('maintenance','maintenance',false)
on conflict (id) do nothing;

create policy storage_staff_all on storage.objects for all
  using (bucket_id in ('contracts','receipts','maintenance')
         and (storage.foldername(name))[1] = auth_org()::text and is_staff())
  with check (bucket_id in ('contracts','receipts','maintenance')
         and (storage.foldername(name))[1] = auth_org()::text and is_staff());

create policy storage_tenant_read on storage.objects for select
  using (bucket_id in ('contracts','receipts')
         and (storage.foldername(name))[1] = auth_org()::text
         and (storage.foldername(name))[2] in (select l::text from my_lease_ids() l));

create policy storage_tenant_photos on storage.objects for insert
  with check (bucket_id = 'maintenance'
         and (storage.foldername(name))[1] = auth_org()::text
         and (storage.foldername(name))[2] in (select t::text from my_tenant_ids() t));
