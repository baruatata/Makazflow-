-- Allow tenants to see only the landlord's basic contact details for their own organization.
-- The profiles table contains no passwords or authentication secrets.
create policy profiles_owner_contact_for_tenant on public.profiles
for select
using (
  role = 'owner'
  and org_id = public.auth_org()
  and public.auth_role() = 'tenant'
);
