import { requireProfile, isStaff } from '@/lib/auth';
import { setRequestStatus } from '@/app/actions';
import { getT, getLang } from '@/lib/i18n';
import { fdate } from '@/lib/format';
import { AddButton, Card, Chip, Empty, PageHeader, reqTone } from '@/components/ui';

export default async function Requests() {
  const { sb, profile } = await requireProfile();
  const t = await getT(); const lang = getLang();
  const staff = isStaff(profile.role);
  const { data } = await sb.from('maintenance_requests').select('id,category,description,priority,status,created_at,tenants(full_name),rooms(code,buildings(name))').order('created_at', { ascending: false });
  return (
    <>
      <PageHeader title={t('maintenance')} back={staff ? '/more' : undefined} action={staff ? undefined : <AddButton href="/requests/new" />} />
      {(data ?? []).length === 0 && <Empty text={t('no_data')} />}
      <div className="flex flex-col gap-3">
        {(data ?? []).map((r: any) => (
          <Card key={r.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0"><p className="font-semibold">{r.category}</p>
                <p className="text-xs text-muted">{staff ? `${r.tenants?.full_name} • ` : ''}{r.rooms?.code} • {r.rooms?.buildings?.name} • {fdate(r.created_at, lang)}</p></div>
              <Chip tone={reqTone(r.status)}>{r.status}</Chip>
            </div>
            <p className="mt-2 text-sm text-muted">{r.description}</p>
            {r.priority !== 'normal' && <div className="mt-2"><Chip tone="danger">{r.priority}</Chip></div>}
            {staff && r.status !== 'completed' && (
              <form action={setRequestStatus} className="mt-3 flex gap-2"><input type="hidden" name="id" value={r.id} />
                {r.status === 'pending' && <button name="status" value="in_progress" className="flex-1 rounded-xl bg-info-soft py-2 text-sm font-semibold text-info">In Progress</button>}
                <button name="status" value="completed" className="flex-1 rounded-xl bg-success-soft py-2 text-sm font-semibold text-success">Completed</button></form>
            )}
          </Card>
        ))}
      </div>
    </>
  );
}
