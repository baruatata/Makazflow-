import { requireProfile } from '@/lib/auth';
import { getT, getLang } from '@/lib/i18n';
import { fdate, tzs } from '@/lib/format';
import { Card, Chip, Empty, PageHeader } from '@/components/ui';

export default async function PortalPayments() {
  const { sb } = await requireProfile();
  const t = await getT(); const lang = getLang();
  const [{ data: charges }, { data: pays }] = await Promise.all([
    sb.from('rent_charges').select('id,period,amount_due,due_date').order('period', { ascending: false }).limit(12),
    sb.from('payments').select('id,amount,paid_on,method,status,receipts(id,receipt_no)').order('paid_on', { ascending: false }).limit(30)
  ]);
  return (
    <>
      <PageHeader title={t('nav_rent')} />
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
            {p.receipts?.[0] ? <a href={`/api/receipts/${p.receipts[0].id}`} target="_blank" className="text-sm font-semibold text-primary">{t('receipt')} ↓</a> : <Chip tone="warning">{t(p.status)}</Chip>}
          </div>
        ))}
      </Card>
    </>
  );
}
