import { notFound } from 'next/navigation';
import { requireProfile, isStaff } from '@/lib/auth';
import { signLease, endLease } from '@/app/actions';
import { getT, getLang } from '@/lib/i18n';
import { fdate, tzs } from '@/lib/format';
import { Card, Chip, PageHeader, leaseTone } from '@/components/ui';
import SubmitButton from '@/components/SubmitButton';

export default async function LeasePage({ params }: { params: { id: string } }) {
  const { sb, profile } = await requireProfile();
  const t = await getT(); const lang = getLang();
  const { data: l } = await sb.from('leases').select('*,tenants(full_name,phone),rooms(code,buildings(name,address,city))').eq('id', params.id).single();
  if (!l) notFound();
  const staff = isStaff(profile.role);
  const { data: bal } = await sb.from('lease_balances').select('balance,total_paid,total_due').eq('lease_id', l.id).single();
  const canSign = ['draft', 'pending_signature'].includes(l.status) && ((staff && !l.signed_by_owner_at) || (!staff && !l.signed_by_tenant_at));
  const rows: [string, string][] = [
    [t('tenant'), l.tenants?.full_name], [t('room'), `${l.rooms?.code} — ${l.rooms?.buildings?.name}`],
    [t('rent'), `${tzs(l.rent_amount)} / ${t('month')}`], [t('deposit'), tzs(l.deposit_amount)],
    [t('period'), `${fdate(l.start_date, lang)} – ${fdate(l.end_date, lang)}`], [t('billing_day'), String(l.billing_day)]
  ];
  return (
    <>
      <PageHeader title={t('contract')} sub={`${l.rooms?.code} • ${l.rooms?.buildings?.name}`} back={staff ? '/leases' : '/portal'} action={<Chip tone={leaseTone(l.status)}>{t(l.status)}</Chip>} />
      <Card className="flex flex-col gap-2.5">
        {rows.map(([a, b]) => <div key={a} className="flex justify-between gap-4 text-sm"><span className="text-muted">{a}</span><span className="text-right font-semibold">{b}</span></div>)}
        {l.terms && <p className="mt-2 border-t border-line pt-3 text-sm text-muted">{l.terms}</p>}
      </Card>
      {bal && staff && (
        <Card className="mt-3 flex justify-between text-sm"><span className="text-muted">{t('balance')}</span><span className={`font-bold ${bal.balance > 0 ? 'text-danger' : 'text-success'}`}>{tzs(bal.balance)}</span></Card>
      )}
      <h2 className="mb-3 mt-6 font-semibold">{t('signatures')}</h2>
      <div className="grid grid-cols-2 gap-3">
        <Card><p className="text-xs text-muted">{t('landlord')}</p><div className="mt-2">{l.signed_by_owner_at ? <Chip tone="success">{t('signed')}</Chip> : <Chip tone="warning">{t('awaiting')}</Chip>}</div></Card>
        <Card><p className="text-xs text-muted">{t('tenant')}</p><div className="mt-2">{l.signed_by_tenant_at ? <Chip tone="success">{t('signed')}</Chip> : <Chip tone="warning">{t('awaiting')}</Chip>}</div></Card>
      </div>
      <div className="mt-6 flex flex-col gap-3">
        {canSign && <form action={signLease}><input type="hidden" name="id" value={l.id} /><SubmitButton>{t('sign_contract')}</SubmitButton></form>}
        <a href={`/api/leases/${l.id}/contract`} target="_blank" className="rounded-2xl border border-line bg-white py-3.5 text-center text-[15px] font-semibold">{t('download_pdf')}</a>
        {staff && l.status === 'active' && <form action={endLease}><input type="hidden" name="id" value={l.id} /><SubmitButton variant="danger">{t('end_lease')}</SubmitButton></form>}
      </div>
      <p className="mt-4 text-xs text-muted">{t('legal_notice')}</p>
    </>
  );
}
