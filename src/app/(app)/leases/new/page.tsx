import { requireStaff } from '@/lib/auth';
import { createLease } from '@/app/actions';
import { getT } from '@/lib/i18n';
import { Field, PageHeader, Select, TextArea } from '@/components/ui';
import SubmitButton from '@/components/SubmitButton';
import { tzs } from '@/lib/format';

export default async function NewLease({ searchParams }: { searchParams: { tenant?: string } }) {
  const { sb } = await requireStaff();
  const t = await getT();
  const [{ data: tenants }, { data: rooms }] = await Promise.all([
    sb.from('tenants').select('id,full_name').order('full_name'),
    sb.from('rooms').select('id,code,rent_amount,buildings(name)').eq('status', 'available').order('code')
  ]);
  const first: any = (rooms ?? [])[0];
  return (
    <>
      <PageHeader title="Hatua ya 2: Taarifa za upangaji" sub="Chagua mpangaji na chumba. Hatua hii inaandaa rekodi ya upangaji; malipo yatarekodiwa kabla ya kusaini mkataba." back="/tenants" />
      <form action={createLease} className="flex flex-col gap-3.5">
        <Select label={t('tenant')} name="tenant_id" defaultValue={searchParams.tenant} options={(tenants ?? []).map((x: any) => ({ value: x.id, label: x.full_name }))} />
        <Select label={t('room')} name="room_id" options={(rooms ?? []).map((r: any) => ({ value: r.id, label: `${r.buildings?.name} — ${r.code} (${tzs(r.rent_amount)})` }))} />
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('start_date')} name="start_date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} />
          <Field label={t('months')} name="months" type="number" min={1} defaultValue={12} required />
          <Field label={t('rent')} name="rent" type="number" min={0} required defaultValue={first?.rent_amount} />
          <Field label={t('deposit')} name="deposit" type="number" min={0} defaultValue={0} />
          <Field label={t('billing_day')} name="billing_day" type="number" min={1} defaultValue={5} />
        </div>
        <TextArea label={t('terms')} name="terms" placeholder={t('terms_placeholder')} />
        <p className="rounded-xl bg-accent-soft p-3 text-xs text-accent-text">Baada ya kuhifadhi taarifa hizi, utaelekezwa kurekodi kodi au amana. Unaweza pia kuendelea bila malipo ya mwanzo ikiwa mmekubaliana kulipa baadaye.</p>
        <SubmitButton>Endelea kwenye malipo</SubmitButton>
      </form>
    </>
  );
}
