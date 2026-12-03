import Link from 'next/link';
import { requireProfile } from '@/lib/auth';
import { getT, getLang } from '@/lib/i18n';
import { fdate, tzs } from '@/lib/format';
import { Card, Chip, PageHeader, reqTone } from '@/components/ui';
import Icon from '@/components/Icon';

export default async function Portal() {
  const { sb, profile } = await requireProfile();
  const t = await getT(); const lang = getLang();
  const { data: lease } = await sb.from('leases').select('id,status,start_date,end_date,billing_day,rent_amount,rooms(code,buildings(name))').in('status', ['active', 'pending_signature']).order('created_at', { ascending: false }).limit(1).maybeSingle();
  const [{ data: bal }, { data: reqs }, { data: notes }, { data: rentSummary }] = await Promise.all([
    lease ? sb.from('lease_balances').select('balance').eq('lease_id', lease.id).single() : Promise.resolve({ data: null as any }),
    sb.from('maintenance_requests').select('id,category,status,created_at').order('created_at', { ascending: false }).limit(3),
    sb.from('notifications').select('id,title,body').eq('user_id', profile.id).in('kind', ['announcement', 'contract_signature_required']).order('created_at', { ascending: false }).limit(5),
    lease ? sb.from('lease_payment_summary').select('months_paid,rent_paid,partial_credit,paid_through,months_due,balance').eq('lease_id', lease.id).single() : Promise.resolve({ data: null as any })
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
      {lease && rentSummary && <Card className="mt-3 flex flex-col gap-2.5"><div className="flex justify-between text-sm"><span className="text-muted">Miezi ya kodi iliyolipwa</span><strong>{rentSummary.months_paid} {rentSummary.months_paid === 1 ? 'mwezi' : 'miezi'}</strong></div><div className="flex justify-between text-sm"><span className="text-muted">Miezi inayotakiwa kulipwa</span><strong>{rentSummary.months_due}</strong></div><div className="flex justify-between text-sm"><span className="text-muted">Imelipiwa hadi</span><strong>{rentSummary.months_paid > 0 ? fdate(rentSummary.paid_through, lang) : 'Bado'}</strong></div><div className="flex justify-between text-sm"><span className="text-muted">Deni / salio la kodi</span><strong className={rentSummary.balance > 0 ? "text-danger" : "text-success"}>{tzs(rentSummary.balance)}</strong></div><div className="flex justify-between text-sm"><span className="text-muted">Salio la malipo ya mwezi</span><strong>{tzs(rentSummary.partial_credit)}</strong></div></Card>}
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
      {(notes ?? []).map((note: any) => (
        <div key={note.id} className="mt-4 rounded-2xl bg-accent-soft p-4">
          <p className="text-xs font-semibold text-accent-text">{note.title}</p>
          <p className="mt-1 text-sm">{note.body}</p>
          {note.kind === 'contract_signature_required' && lease?.status === 'pending_signature' && (
            <Link href={`/leases/${lease.id}`} className="mt-3 inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white">Soma na saini mkataba</Link>
          )}
        </div>
      ))}
    </>
  );
}
