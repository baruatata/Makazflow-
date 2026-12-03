-- Notify invited tenants when a lease needs their signature.
alter type public.notification_kind add value if not exists 'contract_signature_required';

create or replace function public.notify_tenant_contract_signature()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare v_profile uuid;
begin
  if new.status in ('draft','pending_signature') then
    select profile_id into v_profile from public.tenants where id = new.tenant_id;
    if v_profile is not null then
      insert into public.notifications(org_id,user_id,kind,title,body)
      select new.org_id,v_profile,'contract_signature_required',
             'Mkataba unahitaji saini yako',
             'Mwenye nyumba amekuandalia mkataba. Fungua sehemu ya Mikataba ili usome na kusaini.'
      where not exists (
        select 1 from public.notifications n
        where n.user_id=v_profile and n.kind='contract_signature_required'
          and n.body like '%' || new.id::text || '%'
      );
      update public.notifications
         set body = 'Mkataba ' || new.id::text || ' unasubiri saini yako. Fungua sehemu ya Mikataba ili usome na kusaini.'
       where user_id=v_profile and kind='contract_signature_required'
         and created_at=(select max(created_at) from public.notifications
                          where user_id=v_profile and kind='contract_signature_required');
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_tenant_contract_signature on public.leases;
create trigger trg_notify_tenant_contract_signature
after insert or update of status on public.leases
for each row execute function public.notify_tenant_contract_signature();

create or replace function public.notify_invited_tenant_pending_contract()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.profile_id is null and new.profile_id is not null then
    insert into public.notifications(org_id,user_id,kind,title,body)
    select l.org_id,new.profile_id,'contract_signature_required',
           'Mkataba unahitaji saini yako',
           'Mkataba ' || l.id::text || ' unasubiri saini yako. Fungua sehemu ya Mikataba ili usome na kusaini.'
    from public.leases l
    where l.tenant_id=new.id and l.status in ('draft','pending_signature')
      and not exists (
        select 1 from public.notifications n
        where n.user_id=new.profile_id and n.kind='contract_signature_required'
          and n.body like '%' || l.id::text || '%'
      );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_invited_tenant_pending_contract on public.tenants;
create trigger trg_notify_invited_tenant_pending_contract
after update of profile_id on public.tenants
for each row execute function public.notify_invited_tenant_pending_contract();

-- Remove the obsolete one-argument version; the app submits the drawn signature.
drop function if exists public.sign_lease(uuid);
