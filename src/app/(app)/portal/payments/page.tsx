import { requireProfile } from '@/lib/auth';
import { getT, getLang } from '@/lib/i18n';
import { fdate, tzs } from '@/lib/format';
import { Card, Chip, Empty, PageHeader } from '@/components/ui';

export default async function PortalPayments() {
  const { sb } = await requireProfile();
  const t = await getT(); const lang = getLang();
  const [{ data: lease }, { data: charges }, { data: pays }] = await Promise.all([
    sb.from('leases').select('id').eq('status', 'active').order('created_at', { ascending: false }).limit(1).maybeSingle(),
    sb.from('rent_charges').select('id,period,amount_due,due_date').order('period', { ascending: false }).limit(12),
    sb.from('payments').select('id,amount,paid_on,method,status,receipts(id,receipt_no)').order('paid_on', { ascending: false }).limit(30)
  ]);
  const { data: rentSummary } = lease
    ? await sb.from('lease_payment_summary').select('rent_due,rent_paid,balance,months_due').eq('lease_id', lease.id).maybeSingle()
    : { data: null as any };
  return (
    <>
      <PageHeader title={t('nav_rent')} />
      {rentSummary && (
        <Card className="mb-5 flex flex-col gap-3">
          <h2 className="font-semibold">Muhtasari wa kodi yako</h2>
          <div className="flex justify-between text-sm"><span className="text-muted">Jumla ya kodi iliyofikia muda</span><strong>{tzs(rentSummary.rent_due)}</strong></div>
          <div className="flex justify-between text-sm"><span className="text-muted">Jumla uliyolipa</span><strong>{tzs(rentSummary.rent_paid)}</strong></div>
          <div className="flex justify-between border-t border-line pt-3 text-sm"><span className="font-semibold">Deni lililobaki</span><strong className={Number(rentSummary.balance) > 0 ? 'text-danger' : 'text-success'}>{tzs(rentSummary.balance)}</strong></div>
        </Card>
      )}
      <h2 className="mb-3 font-semibold">{t('charges')}</h2>
      <Card className="divide-y divide-line !py-1">
        {(charges ?? []).length === 0 && <Empty text={t('no_data')} />}
        {(charges ?? []).map((c: any) => <div key={c.id} className="flex justify-between py-3 text-sm"><span>{fdate(c.period, lang)}</span><span className="font-semibold">{tzs(c.amount_due)}</span></div>)}
      </Card>
      <h2 className="mb-3 mt-6 font-semibold">{t('payment_history')}</h2>
      <Card className="divide-y divide-line !py-1">
        {(pays ?? []).length === 0 && <Empty text={t('no_data')} />}
        {(pays ?? []).map((p: any) => (
          <div key={p.id} className="flex items-center justify-between gap-3 py-3">
            <div><p className="text-sm font-semibold">{tzs(p.amount)}</p><p className="text-xs text-muted">{fdate(p.paid_on, lang)} • {p.method}</p></div>
            {p.receipts?.[0] ? <a href={`/api/receipts/${p.receipts[0].id}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-primary">{t('receipt')} ↓</a> : <Chip tone="warning">{t(p.status)}</Chip>}
          </div>
        ))}
      </Card>
    </>
  );
}
