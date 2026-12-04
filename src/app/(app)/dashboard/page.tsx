import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { getT, getLang } from '@/lib/i18n';
import { tzs, fdate, daysLeft } from '@/lib/format';
import { Card, Chip, PageHeader } from '@/components/ui';
import Icon from '@/components/Icon';

export default async function Dashboard() {
  const { sb, profile } = await requireStaff();
  const t = await getT(); const lang = getLang();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  const today = now.toISOString().slice(0, 10);
  const in30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
  const [b, r, tn, pay, bal, exp] = await Promise.all([
    sb.from('buildings').select('id', { count: 'exact', head: true }),
    sb.from('rooms').select('status'),
    sb.from('tenants').select('id', { count: 'exact', head: true }),
    sb.from('payments').select('amount').eq('status', 'confirmed').eq('payment_type', 'rent').gte('paid_on', monthStart),
    sb.from('lease_balances').select('balance,total_paid'),
    sb.from('leases').select('id,end_date,tenants(full_name),rooms(code,buildings(name))').eq('status', 'active').gte('end_date', today).lte('end_date', in30).order('end_date').limit(5)
  ]);
  const rooms = (r.data ?? []) as any[];
  const collected = (pay.data ?? []).reduce((a: number, p: any) => a + Number(p.amount), 0);
  const debts = (bal.data ?? []).filter((x: any) => Number(x.balance) > 0);
  const debtTotal = debts.reduce((a: number, x: any) => a + Number(x.balance), 0);
  const totalPaid = (bal.data ?? []).reduce((a: number, x: any) => a + Number(x.total_paid ?? 0), 0);
  const stats = [
    { icon: 'building', v: b.count ?? 0, l: t('buildings'), bg: 'bg-primary-soft text-primary' },
    { icon: 'door', v: rooms.length, l: t('rooms'), bg: 'bg-info-soft text-info' },
    { icon: 'users', v: rooms.filter((x) => x.status === 'occupied').length, l: t('rented'), bg: 'bg-success-soft text-success' },
    { icon: 'door', v: rooms.filter((x) => x.status === 'available').length, l: t('vacant'), bg: 'bg-accent-soft text-accent-text' }
  ];
  return (
    <>
      <PageHeader title={`${t('hello')}, ${profile.full_name.split(' ')[0] || ''}`} sub={now.toLocaleDateString(lang === 'sw' ? 'sw-TZ' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} />
      <div className="rounded-3xl bg-primary p-5 text-white">
        <p className="text-sm opacity-75">{t('rent_collected')} — {now.toLocaleDateString(lang === 'sw' ? 'sw-TZ' : 'en-GB', { month: 'long' })}</p>
        <p className="mt-1 text-3xl font-bold">{tzs(collected)}</p>
        <Link href="/payments/new" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold"><Icon name="plus" size={18} />{t('record_payment')}</Link>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Link href="/payments" className="rounded-2xl bg-success-soft p-4">
          <p className="text-xs font-medium text-success">Kodi iliyolipwa (jumla)</p>
          <p className="mt-1 text-lg font-bold">{tzs(totalPaid)}</p>
        </Link>
        <Link href="/payments?filter=debts" className="rounded-2xl bg-danger-soft p-4">
          <p className="text-xs font-medium text-danger">Deni la kodi lililobaki</p>
          <p className="mt-1 text-lg font-bold">{tzs(debtTotal)}</p>
          <p className="mt-1 text-xs text-danger">{debts.length} mikataba yenye deni</p>
        </Link>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.l} className="flex flex-col gap-2.5">
            <span className={`flex h-9 w-9 items-center justify-center rounded-full ${s.bg}`}><Icon name={s.icon} size={18} /></span>
            <div><p className="text-2xl font-bold">{s.v}</p><p className="text-xs text-muted">{s.l}</p></div>
          </Card>
        ))}
      </div>
      <div className="mb-3 mt-6 flex items-center justify-between"><h2 className="font-semibold">{t('expiring')}</h2><Link href="/leases" className="text-sm font-semibold text-primary">{t('view_all')}</Link></div>
      <Card className="divide-y divide-line !py-1">
        {(exp.data ?? []).length === 0 && <p className="py-6 text-center text-sm text-muted">{t('no_data')}</p>}
        {(exp.data ?? []).map((l: any) => (
          <Link key={l.id} href={`/leases/${l.id}`} className="flex items-center gap-3 py-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary"><Icon name="file" size={20} /></span>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{t('room')} {l.rooms?.code} — {l.rooms?.buildings?.name}</p><p className="text-xs text-muted">{l.tenants?.full_name} • {fdate(l.end_date, lang)}</p></div>
            <Chip tone="warning">{daysLeft(l.end_date)} {t('days')}</Chip>
          </Link>
        ))}
      </Card>
    </>
  );
}
