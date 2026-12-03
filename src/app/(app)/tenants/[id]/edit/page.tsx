import { notFound } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { updateTenant } from '@/app/actions';
import { Field, PageHeader } from '@/components/ui';
import SubmitButton from '@/components/SubmitButton';

export default async function EditTenant({ params }: { params: { id: string } }) {
  const { sb, profile } = await requireStaff();
  const { data: tenant } = await sb.from('tenants')
    .select('id,full_name,phone,email,id_number,emergency_contact')
    .eq('id', params.id).eq('org_id', profile.org_id).single();
  if (!tenant) notFound();
  return (
    <>
      <PageHeader title="Hariri taarifa za mpangaji" back="/tenants" />
      <form action={updateTenant} className="flex flex-col gap-3.5">
        <input type="hidden" name="id" value={tenant.id} />
        <Field label="Jina kamili" name="full_name" defaultValue={tenant.full_name} required />
        <Field label="Namba ya simu" name="phone" type="tel" defaultValue={tenant.phone ?? ''} required />
        <Field label="Email ya mpangaji (si email ya mmiliki)" name="email" type="email" defaultValue={tenant.email ?? ''} required />
        <p className="-mt-2 text-xs text-muted">Tumia email ambayo mpangaji mwenyewe atatumia kujisajili na kupokea uthibitisho.</p>
        <Field label="Namba ya kitambulisho" name="id_number" defaultValue={tenant.id_number ?? ''} />
        <Field label="Mawasiliano ya dharura" name="emergency_contact" defaultValue={tenant.emergency_contact ?? ''} />
        <SubmitButton>Hifadhi mabadiliko</SubmitButton>
      </form>
    </>
  );
}