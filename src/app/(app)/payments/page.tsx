import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { setPaymentStatus } from '@/app/actions';
import { getT, getLang } from '@/lib/i18n';
import { fdate, tzs } from '@/lib/format';
import { AddButton, Avatar, Card, Chip, Empty, PageHeader } from '@/components/ui';
import Icon from '@/components/Icon';

export default async function Payments({ searchParams }: { searchParams: { filter?: string } }) {
  const { sb } = await requireStaff();
  const t = await getT(); const lang = getLang();
  const debtsView = searchParams.filter === 'debts';
  const [{ data: pays }, { data: bal }, { data: leases }] = await Promise.all([
    sb.from('payments').select('id,amount,paid_on,method,status,payment_type,leases(tenants(full_name),rooms(code)),receipts(id,receipt_no)').order('created_at', { ascending: false }).limit(50),
    sb.from('lease_balances').select('lease_id,balance,total_due,total_paid'),
    sb.from('leases').select('id,tenants(full_name),rooms(code,buildings(name))').in('status', ['draft', 'pending_signature', 'active'])
  ]);
  const owed = (bal ?? []).filter((b: any) => Number(b.balance) > 0);
  const total = owed.reduce((a: number, b: any) => a + Number(b.balance), 0);
  const totalPaid = (bal ?? []).reduce((a: number, b: any) => a + Number(b.total_paid ?? 0), 0);
  const lmap = new Map((leases ?? []).map((l: any) => [l.id, l]));
  const tab = (href: string, label: string, on: boolean) => <Link href={href} className={`flex-1 rounded-xl py-2.5 text-center text-sm font-semibold ${on ? 'bg-white shadow-card' : 'text-muted'}`}>{label}</Link>;
  return (
    <>
      <PageHeader title={t('nav_rent')} action={<AddButton href="/payments/new" />} />
      <div className="mb-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-success-soft p-4"><p className="text-xs font-medium text-success">Kodi iliyolipwa (jumla)</p><p className="text-lg font-bold">{tzs(totalPaid)}</p></div>
        <div className="rounded-2xl bg-danger-soft p-4"><p className="text-xs font-medium text-danger">Deni la kodi lililobaki</p><p className="text-lg font-bold">{tzs(total)}</p></div>
      </div>
      <div className="mb-4 flex rounded-2xl bg-neutral p-1">{tab('/payments', t('payments'), !debtsView)}{tab('/payments?filter=debts', t('debts'), debtsView)}</div>
      {!debtsView && (
        <Card className="divide-y divide-line !py-1">
          {(pays ?? []).length === 0 && <Empty text={t('no_data')} />}
          {(pays ?? []).map((p: any) => (
            <div key={p.id} className="flex items-center gap-3 py-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary"><Icon name="check" size={18} /></span>
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{p.leases?.tenants?.full_name}</p><p className="truncate text-xs text-muted">{p.leases?.rooms?.code} • {fdate(p.paid_on, lang)} • {p.payment_type === 'deposit' ? 'Amana' : p.payment_type === 'other' ? 'Malipo mengine' : 'Kodi'} • {p.method}</p></div>
              <div className="flex flex-col items-end gap-1">
                <p className="text-sm font-bold">{tzs(p.amount)}</p>
                {p.status === 'pending' ? (
                  <form action={setPaymentStatus} className="flex gap-1"><input type="hidden" name="id" value={p.id} />
                    <button name="status" value="confirmed" className="rounded-lg bg-success-soft px-2 py-1 text-xs font-semibold text-success">{t('confirm')}</button>
                    <button name="status" value="rejected" className="rounded-lg bg-danger-soft px-2 py-1 text-xs font-semibold text-danger">✕</button></form>
                ) : p.status === 'rejected' ? <Chip tone="danger">{t('rejected')}</Chip>
                : p.receipts?.[0] ? <a href={`/api/receipts/${p.receipts[0].id}`} target="_blank" className="text-xs font-semibold text-primary">{p.receipts[0].receipt_no} ↓</a> : <Chip tone="success">{t('confirmed')}</Chip>}
              </div>
            </div>
          ))}
        </Card>
      )}
      {debtsView && (
        <Card className="divide-y divide-line !py-1">
          {owed.length === 0 && <Empty text={t('no_debts')} />}
          {owed.map((b: any) => { const l: any = lmap.get(b.lease_id); return (
            <Link key={b.lease_id} href={`/payments/new?lease=${b.lease_id}`} className="flex items-center gap-3 py-3">
              <Avatar name={l?.tenants?.full_name ?? '?'} />
              <div className="min-w-0 flex-1"><p className="truncate font-semibold">{l?.tenants?.full_name}</p><p className="truncate text-xs text-muted">{l?.rooms?.code} • {l?.rooms?.buildings?.name}</p><p className="mt-1 text-xs text-muted">Imelipa: {tzs(b.total_paid)} • Inadaiwa: {tzs(b.total_due)}</p></div>
              <Chip tone="danger">{tzs(b.balance)}</Chip>
            </Link>); })}
        </Card>
      )}
    </>
  );
}
