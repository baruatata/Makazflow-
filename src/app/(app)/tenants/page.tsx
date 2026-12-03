import Link from 'next/link';
import DeleteTenantButton from '@/components/DeleteTenantButton';
import { requireStaff } from '@/lib/auth';
import { getT } from '@/lib/i18n';
import { AddButton, Avatar, Card, Chip, Empty, PageHeader } from '@/components/ui';

export default async function Tenants({ searchParams }: { searchParams?: { error?: string } }) {
  const { sb } = await requireStaff();
  const t = await getT();
  const [{ data: tenants }, { data: leases }, { data: bal }] = await Promise.all([
    sb.from('tenants').select('id,full_name,phone,email').order('full_name'),
    sb.from('leases').select('id,tenant_id,rooms(code,buildings(name))').eq('status', 'active'),
    sb.from('lease_balances').select('tenant_id,balance')
  ]);
  const lease = new Map((leases ?? []).map((l: any) => [l.tenant_id, l]));
  const debt = new Map<string, number>();
  (bal ?? []).forEach((b: any) => debt.set(b.tenant_id, (debt.get(b.tenant_id) ?? 0) + Number(b.balance)));
  return (
    <>
      <PageHeader title={t('tenants')} sub={`${(tenants ?? []).length}`} action={<AddButton href="/tenants/new" />} />
      {searchParams?.error && <div role="alert" className="mb-3 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">{searchParams.error}</div>}
      {(tenants ?? []).length === 0 && <Empty text={t('no_data')} />}
      <Card className="divide-y divide-line !py-1">
        {(tenants ?? []).map((x: any) => {
          const l: any = lease.get(x.id); const d = debt.get(x.id) ?? 0;
          const inviteText = `Karibu MakaziFlow. Mmiliki wako amekualika kujiunga na mfumo wa kusimamia upangaji. Fungua ${'https://makaziflow.vercel.app/register'} na jisajili kwa kutumia email hii: ${x.email}. Baada ya kuthibitisha email, akaunti yako itaunganishwa na taarifa zako za upangaji.`;
          const rawPhone = (x.phone ?? '').replace(/[^0-9]/g, '');
          const waPhone = rawPhone.startsWith('0') ? '255' + rawPhone.slice(1) : rawPhone;
          return (
            <div key={x.id} className="flex items-center gap-2 py-3">
              <Link href={l ? `/leases/${l.id}` : `/leases/new?tenant=${x.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar name={x.full_name} />
                <div className="min-w-0 flex-1"><p className="truncate font-semibold">{x.full_name}</p><p className="truncate text-xs text-muted">{x.email || 'Hakuna email iliyowekwa'}</p><p className="truncate text-xs text-muted">{l ? `${l.rooms?.code} • ${l.rooms?.buildings?.name}` : t('no_lease')}</p></div>
                {l && (d > 0 ? <Chip tone="danger">{t('in_debt')}</Chip> : <Chip tone="success">{t('paid_up')}</Chip>)}
              </Link>
              <div className="flex shrink-0 flex-col gap-1.5"><Link href={`/tenants/${x.id}/edit`} className="rounded-xl border border-line px-3 py-2 text-center text-xs font-semibold">Hariri</Link>{x.email && waPhone && <a href={`https://wa.me/${waPhone}?text=${encodeURIComponent(inviteText)}`} target="_blank" rel="noreferrer" className="rounded-xl bg-success-soft px-3 py-2 text-center text-xs font-semibold text-success">Mwalike</a>}<DeleteTenantButton tenantId={x.id} /></div>
            </div>
          );
        })}
      </Card>
    </>
  );
}
