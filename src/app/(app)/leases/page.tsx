import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { getT, getLang } from '@/lib/i18n';
import { fdate, tzs } from '@/lib/format';
import { AddButton, Card, Chip, Empty, PageHeader, leaseTone } from '@/components/ui';


export default async function Leases() {
  const { sb } = await requireStaff();
  const t = await getT(); const lang = getLang();
  const { data } = await sb.from('leases').select('id,status,start_date,end_date,rent_amount,tenants(full_name),rooms(code,buildings(name))').order('created_at', { ascending: false });
  return (
    <>
      <PageHeader title={t('leases')} back="/more" action={<AddButton href="/leases/new" />} />
      {(data ?? []).length === 0 && <Empty text={t('no_data')} />}
      <div className="flex flex-col gap-3">
        {(data ?? []).map((l: any) => (
          <Link key={l.id} href={`/leases/${l.id}`}>
            <Card className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{l.tenants?.full_name}</p>
                <p className="truncate text-xs text-muted">{l.rooms?.code} • {l.rooms?.buildings?.name}</p>
                <p className="mt-1 text-xs text-muted">{fdate(l.start_date, lang)} – {fdate(l.end_date, lang)} • {tzs(l.rent_amount)}</p>
              </div>
              <Chip tone={leaseTone(l.status)}>{t(l.status)}</Chip>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
