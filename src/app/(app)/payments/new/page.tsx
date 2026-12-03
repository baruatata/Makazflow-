import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { recordPayment } from '@/app/actions';
import { getT } from '@/lib/i18n';
import { tzs } from '@/lib/format';
import { Field, PageHeader, Select } from '@/components/ui';
import SubmitButton from '@/components/SubmitButton';

export default async function NewPayment({ searchParams }: { searchParams: { lease?: string; next?: string } }) {
  const { sb } = await requireStaff();
  const t = await getT();
  const [{ data: leases }, { data: bal }] = await Promise.all([
    sb.from('leases').select('id,status,tenants(full_name),rooms(code,buildings(name))').in('status', ['draft', 'pending_signature', 'active']),
    sb.from('lease_balances').select('lease_id,balance')
  ]);
  const b = new Map((bal ?? []).map((x: any) => [x.lease_id, x.balance]));
  const methods = [['mpesa', 'M-Pesa'], ['tigopesa', 'Tigo Pesa'], ['airtelmoney', 'Airtel Money'], ['bank', t('bank')], ['cash', t('cash')]];
  const selectedLease = (leases ?? []).find((l: any) => l.id === searchParams.lease);
  const tenantForLease = (lease: any) => Array.isArray(lease?.tenants) ? lease.tenants[0] : lease?.tenants;
  const roomForLease = (lease: any) => Array.isArray(lease?.rooms) ? lease.rooms[0] : lease?.rooms;
  const selectedTenant = tenantForLease(selectedLease);
  const selectedRoom = roomForLease(selectedLease);
  return (
    <>
      <PageHeader title={t('record_payment')} sub={t('confirm_payment_hint')} back={selectedLease ? `/leases/${selectedLease.id}` : '/payments'} />
      {selectedLease && <div className="mb-3 rounded-xl bg-accent-soft p-3 text-sm text-accent-text">Malipo haya yataunganishwa na mkataba wa {selectedTenant?.full_name} — chumba {selectedRoom?.code}. Baada ya kuhifadhi, utafunguliwa ukurasa wa mkataba.</div>}
      <form action={recordPayment} className="flex flex-col gap-3.5">
        <Select label={t('tenant')} name="lease_id" defaultValue={searchParams.lease}
          options={(leases ?? []).map((l: any) => ({ value: l.id, label: `${tenantForLease(l)?.full_name} • ${roomForLease(l)?.code} (${t('balance')}: ${tzs(b.get(l.id) ?? 0)})` }))} />
        <Field label={`${t('amount')} (TSh)`} name="amount" type="number" min={1} required />
        <Select label="Aina ya malipo" name="payment_type" options={[{ value: "rent", label: "Kodi ya pango" }, { value: "deposit", label: "Amana" }, { value: "other", label: "Malipo mengine" }]} />
        <Field label={t('date')} name="paid_on" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} />
        <Select label={t('method')} name="method" options={methods.map(([value, label]) => ({ value, label }))} />
        <Field label={`${t('reference')} (${t('optional')})`} name="reference" />
        <p className="rounded-xl bg-primary-soft p-3 text-xs text-primary">{t('receipt_auto')}</p>
        <SubmitButton>{t('confirm_payment')}</SubmitButton>
      </form>
      {selectedLease && <Link href={`/leases/${selectedLease.id}`} className="mt-3 block rounded-xl border border-line py-3 text-center text-sm font-semibold">Endelea bila kurekodi malipo kwa sasa</Link>}
    </>
  );
}
