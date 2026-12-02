-- MakaziFlow: bootstrap the designated platform administrator.
-- The email receives global admin access after signup; no password is created here.
create or replace function public.promote_makaziflow_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if lower(coalesce(new.email, '')) = lower('baruatata@proton.me') then
    update public.profiles
       set role = 'admin',
           org_id = null
     where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists zz_promote_makaziflow_admin on auth.users;
create trigger zz_promote_makaziflow_admin
after insert on auth.users
for each row execute function public.promote_makaziflow_admin();

-- Also promote the account if it was already registered before this migration.
update public.profiles p
   set role = 'admin',
       org_id = null
  from auth.users u
 where p.id = u.id
   and lower(u.email) = lower('baruatata@proton.me');
