import { requireStaff } from '@/lib/auth';
import { sendAnnouncement } from '@/app/actions';
import { getT } from '@/lib/i18n';
import { Field, PageHeader, TextArea } from '@/components/ui';
import SubmitButton from '@/components/SubmitButton';

export default async function NewAnnouncement() {
  await requireStaff();
  const t = await getT();
  return (
    <>
      <PageHeader title={t('announcement')} sub={t('announcement_hint')} back="/notifications" />
      <form action={sendAnnouncement} className="flex flex-col gap-3.5">
        <Field label={t('title')} name="title" required />
        <TextArea label={t('message')} name="body" required />
        <SubmitButton>{t('send')}</SubmitButton>
      </form>
    </>
  );
}
