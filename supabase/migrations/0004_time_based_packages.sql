-- MakaziFlow: time-only subscription packages (no property/room quotas)
create table if not exists public.package_catalog (
  id text primary key,
  name text not null,
  duration_days integer not null check (duration_days > 0),
  price_tzs integer not null check (price_tzs >= 0),
  color text not null,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.package_catalog (id, name, duration_days, price_tzs, color, sort_order, active)
values
  ('trial_7d', 'Jaribio', 7, 0, 'emerald', 1, true),
  ('month_30d', 'Mwezi', 30, 10000, 'blue', 2, true),
  ('quarter_90d', 'Miezi 3', 90, 25000, 'violet', 3, true),
  ('half_year_180d', 'Miezi 6', 180, 45000, 'orange', 4, true),
  ('year_365d', 'Mwaka', 365, 80000, 'gold', 5, true)
on conflict (id) do update set
  name = excluded.name,
  duration_days = excluded.duration_days,
  price_tzs = excluded.price_tzs,
  color = excluded.color,
  sort_order = excluded.sort_order,
  active = excluded.active;

create table if not exists public.org_subscriptions (
  org_id uuid primary key references public.organizations(id) on delete cascade,
  package_id text not null references public.package_catalog(id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'active' check (status in ('active','expired','suspended')),
  approved_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.subscription_requests (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  package_id text not null references public.package_catalog(id),
  payment_reference text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  requested_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null
);

create index if not exists subscription_requests_status_idx
  on public.subscription_requests(status, requested_at desc);
create index if not exists subscription_requests_org_idx
  on public.subscription_requests(org_id, requested_at desc);

alter table public.package_catalog enable row level security;
alter table public.org_subscriptions enable row level security;
alter table public.subscription_requests enable row level security;

drop policy if exists package_catalog_read on public.package_catalog;
create policy package_catalog_read on public.package_catalog
  for select to authenticated using (active = true or public.is_admin());

drop policy if exists package_catalog_admin_manage on public.package_catalog;
create policy package_catalog_admin_manage on public.package_catalog
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists org_subscriptions_read on public.org_subscriptions;
create policy org_subscriptions_read on public.org_subscriptions
  for select to authenticated using (org_id = public.auth_org() or public.is_admin());

drop policy if exists org_subscriptions_admin_manage on public.org_subscriptions;
create policy org_subscriptions_admin_manage on public.org_subscriptions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists subscription_requests_read on public.subscription_requests;
create policy subscription_requests_read on public.subscription_requests
  for select to authenticated using (org_id = public.auth_org() or public.is_admin());

drop policy if exists subscription_requests_owner_insert on public.subscription_requests;
create policy subscription_requests_owner_insert on public.subscription_requests
  for insert to authenticated
  with check (
    org_id = public.auth_org()
    and public.auth_role() = 'owner'
    and exists (select 1 from public.package_catalog p where p.id = package_id and p.active = true)
  );

drop policy if exists subscription_requests_admin_update on public.subscription_requests;
create policy subscription_requests_admin_update on public.subscription_requests
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

grant select on public.package_catalog to authenticated;
grant select, insert, update on public.subscription_requests to authenticated;
grant select, insert, update on public.org_subscriptions to authenticated;
