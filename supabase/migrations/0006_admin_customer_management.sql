-- Admin visibility and safe account deletion for MakaziFlow
alter table public.profiles add column if not exists email text;

create or replace function public.sync_profile_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

drop trigger if exists trg_sync_profile_email on auth.users;
create trigger trg_sync_profile_email
after insert or update of email on auth.users
for each row execute function public.sync_profile_email();

update public.profiles p
set email = u.email
from auth.users u
where p.id = u.id and p.email is distinct from u.email;

create or replace function public.admin_delete_organization(p_org_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'Huna ruhusa ya kufanya kitendo hiki';
  end if;
  if p_org_id is null then
    raise exception 'Akaunti haijachaguliwa';
  end if;
  if not exists (select 1 from public.organizations where id = p_org_id) then
    raise exception 'Akaunti haipatikani';
  end if;

  -- Remove all auth users belonging to this customer account. Related
  -- business records are removed by the declared ON DELETE CASCADE rules.
  delete from auth.users
  where id in (select id from public.profiles where org_id = p_org_id);

  delete from public.organizations where id = p_org_id;
end;
$$;

revoke all on function public.admin_delete_organization(uuid) from public, anon;
grant execute on function public.admin_delete_organization(uuid) to authenticated;
