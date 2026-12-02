import { requireStaff } from '@/lib/auth';
import { createTenant } from '@/app/actions';
import { getT } from '@/lib/i18n';
import { Field, PageHeader } from '@/components/ui';
import SubmitButton from '@/components/SubmitButton';

export default async function NewTenant() {
  await requireStaff();
  const t = await getT();
  return (
    <>
      <PageHeader title={t('add_tenant')} back="/tenants" />
      <form action={createTenant} className="flex flex-col gap-3.5">
        <Field label={t('full_name')} name="full_name" required />
        <Field label={t('phone')} name="phone" type="tel" required />
        <Field label={t('email')} name="email" type="email" />
        <p className="-mt-2 text-xs text-muted">{t('tenant_email_hint')}</p>
        <Field label={t('id_number')} name="id_number" />
        <Field label={t('emergency')} name="emergency_contact" />
        <SubmitButton>{t('save')}</SubmitButton>
      </form>
    </>
  );
}
