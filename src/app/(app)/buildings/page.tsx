import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { getT } from '@/lib/i18n';
import { AddButton, Card, Chip, Empty, PageHeader } from '@/components/ui';
import Icon from '@/components/Icon';

export default async function Buildings() {
  const { sb } = await requireStaff();
  const t = await getT();
  const { data } = await sb.from('buildings').select('id,name,city,address,rooms(status)').order('created_at', { ascending: false });
  const list = (data ?? []) as any[];
  return (
    <>
      <PageHeader title={t('buildings')} sub={`${list.length} ${t('buildings').toLowerCase()}`} action={<AddButton href="/buildings/new" />} />
      {list.length === 0 && <Empty text={t('no_data')} />}
      <div className="flex flex-col gap-3">
        {list.map((b) => {
          const rooms = b.rooms ?? []; const c = (s: string) => rooms.filter((r: any) => r.status === s).length;
          const pct = rooms.length ? Math.round((c('occupied') / rooms.length) * 100) : 0;
          return (
            <Link key={b.id} href={`/buildings/${b.id}`}>
              <Card className="flex flex-col gap-3.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary"><Icon name="building" size={24} /></span>
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold">{b.name}</p><p className="truncate text-xs text-muted">{[b.address, b.city].filter(Boolean).join(', ')}</p></div>
                  <Icon name="chevron" className="text-muted" size={20} />
                </div>
                <div className="flex justify-between text-xs"><span className="text-muted">{t('rooms')} {rooms.length}</span><span className="font-semibold text-primary">{pct}% {t('rented').toLowerCase()}</span></div>
                <div className="h-2 rounded-full bg-neutral"><div className="h-2 rounded-full bg-primary" style={{ width: `${pct}%` }} /></div>
                <div className="flex flex-wrap gap-1.5"><Chip tone="success">Occupied {c('occupied')}</Chip><Chip tone="info">Available {c('available')}</Chip><Chip tone="warning">Reserved {c('reserved')}</Chip></div>
              </Card>
            </Link>
          );
        })}
      </div>
    </>
  );
}
