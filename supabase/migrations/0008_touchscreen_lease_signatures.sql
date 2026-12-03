alter table public.leases
  add column if not exists owner_signature text,
  add column if not exists tenant_signature text;

create or replace function public.sign_lease(p_lease uuid, p_signature text)
returns lease_status
language plpgsql security definer set search_path = public as $$
declare l public.leases; is_st boolean; is_tn boolean;
begin
  if p_signature is null or length(p_signature) < 100 or length(p_signature) > 500000 then
    raise exception 'Saini haijasomeka. Tafadhali saini tena.';
  end if;
  if p_signature !~ '^data:image/png;base64,' then
    raise exception 'Muundo wa saini si sahihi.';
  end if;
  select * into l from public.leases where id = p_lease for update;
  if not found then raise exception 'Mkataba haupatikani'; end if;
  is_st := (l.org_id = public.auth_org() and public.is_staff());
  is_tn := l.tenant_id in (select public.my_tenant_ids());
  if not is_st and not is_tn then raise exception 'Huna ruhusa'; end if;
  if l.status not in ('draft','pending_signature') then raise exception 'Mkataba huu hauwezi kusainiwa tena'; end if;
  if is_st then
    if l.signed_by_owner_at is not null then raise exception 'Mwenye nyumba tayari amesaini'; end if;
    update public.leases set owner_signature=p_signature, signed_by_owner_at=now() where id=p_lease;
  elsif is_tn then
    if l.signed_by_tenant_at is not null then raise exception 'Mpangaji tayari amesaini'; end if;
    update public.leases set tenant_signature=p_signature, signed_by_tenant_at=now() where id=p_lease;
  end if;
  update public.leases
     set status = case when signed_by_owner_at is not null and signed_by_tenant_at is not null
                       then 'active'::public.lease_status else 'pending_signature'::public.lease_status end
   where id=p_lease returning * into l;
  if l.status='active' then
    insert into public.rent_charges(org_id,lease_id,period,amount_due,due_date)
    values(l.org_id,l.id,date_trunc('month',greatest(l.start_date,current_date))::date,l.rent_amount,
           date_trunc('month',greatest(l.start_date,current_date))::date+(l.billing_day-1))
    on conflict(lease_id,period) do nothing;
  end if;
  return l.status;
end;
$$;
revoke all on function public.sign_lease(uuid,text) from public;
grant execute on function public.sign_lease(uuid,text) to authenticated;