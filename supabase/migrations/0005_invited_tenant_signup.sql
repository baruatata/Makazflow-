-- Match an invited tenant account by email at signup time, even while
-- email confirmation is pending. Unconfirmed users cannot sign in yet.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare t public.tenants; org uuid; nm text;
begin
  nm := coalesce(new.raw_user_meta_data->>'full_name', '');
  select * into t
    from public.tenants
   where lower(email) = lower(new.email)
     and profile_id is null
   limit 1;

  if found then
    insert into public.profiles(id, org_id, role, full_name, phone)
      values (new.id, t.org_id, 'tenant', coalesce(nullif(nm,''), t.full_name), t.phone);
    update public.tenants set profile_id = new.id where id = t.id;
  else
    insert into public.organizations(name, type)
      values (coalesce(nullif(new.raw_user_meta_data->>'org_name',''), nullif(nm,''), 'Akaunti Mpya'),
              case when new.raw_user_meta_data->>'org_type' = 'company' then 'company'::public.org_type else 'individual'::public.org_type end)
      returning id into org;
    insert into public.profiles(id, org_id, role, full_name, phone)
      values (new.id, org, 'owner', nm, new.raw_user_meta_data->>'phone');
  end if;
  return new;
end;
$$;