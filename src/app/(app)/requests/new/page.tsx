import { redirect } from 'next/navigation';
import { requireProfile } from '@/lib/auth';
import { createRequest } from '@/app/actions';
import { getT } from '@/lib/i18n';
import { PageHeader, Select, TextArea } from '@/components/ui';
import SubmitButton from '@/components/SubmitButton';

export default async function NewRequest() {
  const { profile } = await requireProfile();
  if (profile.role !== 'tenant') redirect('/requests');
  const t = await getT();
  const cats = ['water', 'electricity', 'door_window', 'bathroom', 'other'].map((c) => ({ value: t(c), label: t(c) }));
  return (
    <>
      <PageHeader title={t('new_request')} back="/requests" />
      <form action={createRequest} encType="multipart/form-data" className="flex flex-col gap-3.5">
        <Select label={t('category')} name="category" options={cats} />
        <TextArea label={t('description')} name="description" required placeholder={t('describe_issue')} />
        <label className="block"><span className="mb-1.5 block text-xs font-medium text-muted">{t('photos')} ({t('optional')}, ≤3)</span>
          <input type="file" name="photos" accept="image/*" multiple className="w-full rounded-xl border border-dashed border-line bg-white p-3 text-sm" /></label>
        <Select label={t('priority')} name="priority" options={[{ value: 'normal', label: t('normal') }, { value: 'urgent', label: t('urgent') }, { value: 'emergency', label: t('emergency_p') }]} />
        <SubmitButton>{t('send')}</SubmitButton>
      </form>
    </>
  );
}
