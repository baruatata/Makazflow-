import { requireStaff } from '@/lib/auth';
import { createBuilding } from '@/app/actions';
import { getT } from '@/lib/i18n';
import { Field, PageHeader } from '@/components/ui';
import SubmitButton from '@/components/SubmitButton';

export default async function NewBuilding() {
  await requireStaff();
  const t = await getT();
  return (
    <>
      <PageHeader title={t('add_building')} back="/buildings" />
      <form action={createBuilding} className="flex flex-col gap-3.5">
        <Field label={t('building_name')} name="name" required />
        <Field label={t('address')} name="address" />
        <Field label={t('city')} name="city" />
        <Field label={t('building_kind')} name="kind" placeholder="Apartment / Nyumba / Frem" />
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('room_prefix')} name="prefix" placeholder="A" />
          <Field label={t('room_count')} name="room_count" type="number" min={0} defaultValue={1} />
          <Field label={t('rent')} name="rent" type="number" min={0} required />
          <Field label={t('deposit')} name="deposit" type="number" min={0} defaultValue={0} />
        </div>
        <p className="rounded-xl bg-accent-soft p-3 text-xs text-accent-text">{t('rooms_autogen')}</p>
        <SubmitButton>{t('save')}</SubmitButton>
      </form>
    </>
  );
}
