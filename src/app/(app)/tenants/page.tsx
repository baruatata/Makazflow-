import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { getT } from '@/lib/i18n';
import { AddButton, Avatar, Card, Chip, Empty, PageHeader } from '@/components/ui';

export default async function Tenants() {
  const { sb } = await requireStaff();
  const t = await getT();
  const [{ data: tenants }, { data: leases }, { data: bal }] = await Promise.all([
    sb.from('tenants').select('id,full_name,phone').order('full_name'),
    sb.from('leases').select('id,tenant_id,rooms(code,buildings(name))').eq('status', 'active'),
    sb.from('lease_balances').select('tenant_id,balance')
  ]);
  const lease = new Map((leases ?? []).map((l: any) => [l.tenant_id, l]));
  const debt = new Map<string, number>();
  (bal ?? []).forEach((b: any) => debt.set(b.tenant_id, (debt.get(b.tenant_id) ?? 0) + Number(b.balance)));
  return (
    <>
      <PageHeader title={t('tenants')} sub={`${(tenants ?? []).length}`} action={<AddButton href="/tenants/new" />} />
      {(tenants ?? []).length === 0 && <Empty text={t('no_data')} />}
      <Card className="divide-y divide-line !py-1">
        {(tenants ?? []).map((x: any) => {
          const l: any = lease.get(x.id); const d = debt.get(x.id) ?? 0;
          return (
            <Link key={x.id} href={l ? `/leases/${l.id}` : '/leases/new'} className="flex items-center gap-3 py-3">
              <Avatar name={x.full_name} />
              <div className="min-w-0 flex-1"><p className="truncate font-semibold">{x.full_name}</p><p className="truncate text-xs text-muted">{l ? `${l.rooms?.code} • ${l.rooms?.buildings?.name}` : t('no_lease')}</p></div>
              {l && (d > 0 ? <Chip tone="danger">{t('in_debt')}</Chip> : <Chip tone="success">{t('paid_up')}</Chip>)}
            </Link>
          );
        })}
      </Card>
    </>
  );
}
