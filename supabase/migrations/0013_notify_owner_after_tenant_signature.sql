create or replace function public.notify_owner_after_tenant_signature()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  tenant_name text;
  building_name text;
  room_code text;
begin
  if old.signed_by_tenant_at is null
     and new.signed_by_tenant_at is not null
     and new.created_by is not null then
    select t.full_name, b.name, r.code
      into tenant_name, building_name, room_code
    from public.tenants t
    join public.rooms r on r.id = new.room_id
    join public.buildings b on b.id = r.building_id
    where t.id = new.tenant_id;

    insert into public.notifications(org_id, user_id, kind, title, body)
    values (
      new.org_id,
      new.created_by,
      'contract_signature_required',
      'Mpangaji amesaini mkataba',
      coalesce(tenant_name, 'Mpangaji') || ' amesaini mkataba wa ' ||
      coalesce(building_name, 'nyumba') || ' (' || coalesce(room_code, '') ||
      '). Fungua mikataba, pakua nakala ya PDF na umtumie mpangaji WhatsApp.'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_owner_after_tenant_signature on public.leases;
create trigger trg_notify_owner_after_tenant_signature
after update of signed_by_tenant_at on public.leases
for each row execute function public.notify_owner_after_tenant_signature();