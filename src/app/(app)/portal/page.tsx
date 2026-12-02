import Link from 'next/link';
import { requireProfile } from '@/lib/auth';
import { getT, getLang } from '@/lib/i18n';
import { fdate, tzs } from '@/lib/format';
import { Card, Chip, PageHeader, reqTone } from '@/components/ui';
import Icon from '@/components/Icon';

export default async function Portal() {
  const { sb, profile } = await requireProfile();
  const t = await getT(); const lang = getLang();
  const { data: lease } = await sb.from('leases').select('id,status,end_date,billing_day,rent_amount,rooms(code,buildings(name))').in('status', ['active', 'pending_signature']).order('created_at', { ascending: false }).limit(1).maybeSingle();
  const [{ data: bal }, { data: reqs }, { data: notes }] = await Promise.all([
    lease ? sb.from('lease_balances').select('balance').eq('lease_id', lease.id).single() : Promise.resolve({ data: null as any }),
    sb.from('maintenance_requests').select('id,category,status,created_at').order('created_at', { ascending: false }).limit(3),
    sb.from('notifications').select('id,title,body').eq('user_id', profile.id).eq('kind', 'announcement').order('created_at', { ascending: false }).limit(1)
  ]);
  const room: any = lease?.rooms;
  const quick = [{ href: lease ? `/leases/${lease.id}` : '/portal', icon: 'file', label: t('contract') }, { href: '/portal/payments', icon: 'receipt', label: t('receipts') }, { href: '/requests/new', icon: 'wrench', label: t('request_service') }];
  return (
    <>
      <PageHeader title={`${t('welcome')}, ${profile.full_name.split(' ')[0]}`} sub={room ? `${room.code} • ${room.buildings?.name}` : t('no_lease')} />
      {lease && (
        <div className="rounded-3xl bg-primary p-5 text-white">
          <p className="text-sm opacity-75">{t('balance')}</p>
          <p className="mt-1 text-3xl font-bold">{tzs(bal?.balance ?? 0)}</p>
          <div className="mt-3 flex items-center justify-between text-xs opacity-90"><span>{t('rent')}: {tzs(lease.rent_amount)} / {t('month')}</span><span>{t('contract_ends')}: {fdate(lease.end_date, lang)}</span></div>
          {lease.status === 'pending_signature' && <Link href={`/leases/${lease.id}`} className="mt-3 inline-block rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold">{t('sign_contract')}</Link>}
        </div>
      )}
      <div className="mt-4 grid grid-cols-3 gap-3">
        {quick.map((q) => (
          <Link key={q.label} href={q.href}><Card className="flex flex-col items-center gap-2 !px-2 py-4 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary"><Icon name={q.icon} size={20} /></span>
            <span className="text-xs font-medium">{q.label}</span></Card></Link>
        ))}
      </div>
      <div className="mb-3 mt-6 flex justify-between"><h2 className="font-semibold">{t('maintenance')}</h2><Link href="/requests" className="text-sm font-semibold text-primary">{t('view_all')}</Link></div>
      <Card className="divide-y divide-line !py-1">
        {(reqs ?? []).length === 0 && <p className="py-6 text-center text-sm text-muted">{t('no_data')}</p>}
        {(reqs ?? []).map((r: any) => <div key={r.id} className="flex items-center justify-between py-3"><div><p className="text-sm font-semibold">{r.category}</p><p className="text-xs text-muted">{fdate(r.created_at, lang)}</p></div><Chip tone={reqTone(r.status)}>{r.status}</Chip></div>)}
      </Card>
      {(notes ?? [])[0] && (
        <div className="mt-4 rounded-2xl bg-accent-soft p-4"><p className="text-xs font-semibold text-accent-text">{(notes as any)[0].title}</p><p className="mt-1 text-sm">{(notes as any)[0].body}</p></div>
      )}
    </>
  );
}
