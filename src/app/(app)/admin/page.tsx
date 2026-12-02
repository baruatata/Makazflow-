import { redirect } from 'next/navigation';
import { requireProfile } from '@/lib/auth';
import { toggleSuspend } from '@/app/actions';
import { Card, Chip, PageHeader } from '@/components/ui';

export default async function Admin() {
  const { sb, profile } = await requireProfile();
  if (profile.role !== 'admin') redirect('/');
  const [{ data: orgs }, { data: logs }] = await Promise.all([
    sb.from('organizations').select('id,name,type,suspended,created_at').order('created_at', { ascending: false }),
    sb.from('audit_logs').select('id,action,table_name,created_at,org_id').order('created_at', { ascending: false }).limit(15)
  ]);
  return (
    <>
      <PageHeader title="Admin" sub={`${(orgs ?? []).length} organizations`} />
      <Card className="divide-y divide-line !py-1">
        {(orgs ?? []).map((o: any) => (
          <form key={o.id} action={toggleSuspend} className="flex items-center gap-3 py-3">
            <input type="hidden" name="id" value={o.id} /><input type="hidden" name="suspended" value={String(o.suspended)} />
            <div className="min-w-0 flex-1"><p className="truncate font-semibold">{o.name}</p><p className="text-xs text-muted">{o.type}</p></div>
            {o.suspended ? <Chip tone="danger">suspended</Chip> : <Chip tone="success">active</Chip>}
            <button className="rounded-xl border border-line px-3 py-1.5 text-xs font-semibold">{o.suspended ? 'Activate' : 'Suspend'}</button>
          </form>
        ))}
      </Card>
      <h2 className="mb-3 mt-8 font-semibold">Audit logs</h2>
      <Card className="divide-y divide-line !py-1 text-xs">
        {(logs ?? []).map((l: any) => <div key={l.id} className="flex justify-between py-2"><span>{l.action} {l.table_name}</span><span className="text-muted">{new Date(l.created_at).toLocaleString()}</span></div>)}
      </Card>
    </>
  );
}
