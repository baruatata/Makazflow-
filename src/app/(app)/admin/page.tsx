import { redirect } from 'next/navigation';
import { requireProfile } from '@/lib/auth';
import { toggleSuspend, approveSubscription, rejectSubscription } from '@/app/actions';
import { Card, Chip, PageHeader } from '@/components/ui';

export default async function Admin() {
  const { sb, profile } = await requireProfile();
  if (profile.role !== 'admin') redirect('/');
  const [{ data: orgs }, { data: logs }, { data: requests }] = await Promise.all([
    sb.from('organizations').select('id,name,type,suspended,created_at').order('created_at', { ascending: false }),
    sb.from('audit_logs').select('id,action,table_name,created_at,org_id').order('created_at', { ascending: false }).limit(15),
    sb.from('subscription_requests').select('id,org_id,package_id,payment_reference,payment_method,requested_at,organizations(name),package_catalog(name,duration_days,price_tzs,color)').eq('status', 'pending').order('requested_at', { ascending: true })
  ]);
  return (
    <>
      <PageHeader title="Admin" sub={`${(orgs ?? []).length} organizations`} />
      <h2 className="mb-3 font-semibold">Maombi ya vifurushi ({(requests ?? []).length})</h2>
      <Card className="mb-7 divide-y divide-line !py-1">
        {(requests ?? []).length === 0 && <p className="py-5 text-center text-sm text-muted">Hakuna ombi linalosubiri.</p>}
        {(requests ?? []).map((item: any) => (
          <div key={item.id} className="py-4">
            <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="font-semibold">{item.organizations?.name ?? "Akaunti"}</p><p className="text-sm text-muted">{item.package_catalog?.name} • {item.package_catalog?.duration_days} siku • TSh {Number(item.package_catalog?.price_tzs ?? 0).toLocaleString("en-US")}</p><p className="mt-1 text-xs text-muted">Njia: {item.payment_method === "mixx_by_yas" ? "Mixx by Yas" : item.payment_method === "crdb_bank" ? "CRDB Bank" : "Jaribio la bure"}</p><p className="break-all text-xs text-muted">Muamala: {item.payment_reference ?? "Hakuna — jaribio la bure"}</p></div><Chip tone="warning">Inasubiri</Chip></div>
            <div className="mt-3 flex gap-2">
              <form action={approveSubscription}><input type="hidden" name="request_id" value={item.id} /><button className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white">Thibitisha na fungua</button></form>
              <form action={rejectSubscription}><input type="hidden" name="request_id" value={item.id} /><button className="rounded-xl border border-line px-4 py-2 text-xs font-semibold">Kataa</button></form>
            </div>
          </div>
        ))}
      </Card>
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
