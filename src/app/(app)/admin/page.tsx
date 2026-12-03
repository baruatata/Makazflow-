import { redirect } from 'next/navigation';
import { requireProfile } from '@/lib/auth';
import { toggleSuspend, approveSubscription, rejectSubscription, adminSetPackageActive, adminAssignPackage } from '@/app/actions';
import { Card, Chip, PageHeader } from '@/components/ui';
import DeleteCustomerButton from '@/components/admin/DeleteCustomerButton';

export default async function Admin() {
  const { sb, profile } = await requireProfile();
  if (profile.role !== 'admin') redirect('/');
  const [{ data: orgs }, { data: logs }, { data: requests }, { data: packages }, { data: subscriptions }] = await Promise.all([
    sb.from('organizations').select('id,name,type,suspended,created_at').order('created_at', { ascending: false }),
    sb.from('audit_logs').select('id,action,table_name,created_at,org_id').order('created_at', { ascending: false }).limit(20),
    sb.from('subscription_requests').select('id,org_id,package_id,payment_reference,payment_method,requested_at,organizations(name),package_catalog(name,duration_days,price_tzs,color)').eq('status', 'pending').order('requested_at', { ascending: true }),
    sb.from('package_catalog').select('*').order('sort_order'),
    sb.from('org_subscriptions').select('org_id,package_id,starts_at,ends_at,status,package_catalog(name,duration_days,price_tzs)')
  ]);
  const organizationIds = (orgs ?? []).map((o: any) => o.id);
  const { data: profiles } = organizationIds.length
    ? await sb.from('profiles').select('id,org_id,email,full_name,phone,role').in('org_id', organizationIds)
    : { data: [] as any[] };
  const peopleByOrg = new Map<string, any[]>();
  for (const person of profiles ?? []) {
    const list = peopleByOrg.get(person.org_id) ?? [];
    list.push(person);
    peopleByOrg.set(person.org_id, list);
  }
  const subscriptionByOrg = new Map((subscriptions ?? []).map((item: any) => [item.org_id, item]));
  const money = (value: number) => Number(value ?? 0) === 0 ? 'Bure' : `TSh ${Number(value).toLocaleString('en-US')}`;
  const date = (value?: string) => value ? new Date(value).toLocaleDateString('sw-TZ', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
  return (
    <>
      <PageHeader title="Admin" sub={`${(orgs ?? []).length} akaunti za wateja`} />

      <h2 className="mb-3 font-semibold">Maombi ya vifurushi ({(requests ?? []).length})</h2>
      <Card className="mb-7 divide-y divide-line !py-1">
        {(requests ?? []).length === 0 && <p className="py-5 text-center text-sm text-muted">Hakuna ombi linalosubiri.</p>}
        {(requests ?? []).map((item: any) => (
          <div key={item.id} className="py-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold">{item.organizations?.name ?? 'Akaunti'}</p>
                <p className="text-sm text-muted">{item.package_catalog?.name} • {item.package_catalog?.duration_days} siku • {money(item.package_catalog?.price_tzs)}</p>
                <p className="mt-1 text-xs text-muted">Njia: {item.payment_method === 'mixx_by_yas' ? 'Mixx by Yas' : item.payment_method === 'crdb_bank' ? 'CRDB Bank' : 'Jaribio la bure'}</p>
                <p className="break-all text-xs text-muted">Muamala: {item.payment_reference ?? 'Hakuna — jaribio la bure'}</p>
                <p className="text-xs text-muted">Tarehe: {date(item.requested_at)}</p>
              </div>
              <Chip tone="warning">Inasubiri</Chip>
            </div>
            <div className="mt-3 flex gap-2">
              <form action={approveSubscription}><input type="hidden" name="request_id" value={item.id} /><button className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white">Thibitisha na fungua</button></form>
              <form action={rejectSubscription}><input type="hidden" name="request_id" value={item.id} /><button className="rounded-xl border border-line px-4 py-2 text-xs font-semibold">Kataa</button></form>
            </div>
          </div>
        ))}
      </Card>

      <h2 className="mb-3 font-semibold">Wateja na akaunti ({(orgs ?? []).length})</h2>
      <div className="mb-8 space-y-3">
        {(orgs ?? []).map((o: any) => {
          const members = peopleByOrg.get(o.id) ?? [];
          const owner = members.find((p: any) => p.role === 'owner') ?? members[0];
          const sub: any = subscriptionByOrg.get(o.id);
          const expired = sub && new Date(sub.ends_at).getTime() <= Date.now();
          return (
            <Card key={o.id} className="!py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{o.name}</p>
                  <p className="mt-1 break-all text-sm text-muted">{owner?.email ?? 'Email haijapatikana'}</p>
                  <p className="text-xs text-muted">{owner?.full_name || 'Jina halijawekwa'} • {owner?.phone || 'Simu haijawekwa'}</p>
                  <p className="mt-1 text-xs text-muted">{o.type === 'company' ? 'Kampuni' : 'Mmiliki binafsi'} • Imejiunga: {date(o.created_at)}</p>
                  <p className="mt-2 text-sm font-semibold">
                    Kifurushi: {sub?.package_catalog?.name ?? 'Hakuna kifurushi'}
                  </p>
                  <p className="text-xs text-muted">
                    {sub ? `Mwanzo: ${date(sub.starts_at)} • Mwisho: ${date(sub.ends_at)}` : 'Hakuna muda wa kifurushi uliowekwa'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {o.suspended || expired ? <Chip tone="danger">{o.suspended ? 'Imesimamishwa' : 'Kimeisha'}</Chip> : <Chip tone="success">Hai</Chip>}
                  <span className="text-xs text-muted">{members.length} mtumiaji</span>
                </div>
              </div>
              <div className="mt-3 border-t border-line pt-3">
                <p className="mb-2 text-xs font-bold text-muted">WATUMIAJI WA AKAUNTI</p>
                {members.map((p: any) => <div key={p.id} className="mb-1 break-all text-xs text-muted">{p.role}: {p.email ?? 'Email haipo'} {p.full_name ? `— ${p.full_name}` : ''}</div>)}
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <form action={adminAssignPackage} className="flex gap-2">
                  <input type="hidden" name="org_id" value={o.id} />
                  <select name="package_id" required defaultValue="" className="min-w-0 flex-1 rounded-xl border border-line bg-white px-2 py-2 text-xs">
                    <option value="" disabled>Weka kifurushi</option>
                    {(packages ?? []).filter((p: any) => p.active).map((p: any) => <option key={p.id} value={p.id}>{p.name} — {p.duration_days} siku</option>)}
                  </select>
                  <button className="rounded-xl bg-primary px-3 py-2 text-xs font-bold text-white">Weka</button>
                </form>
                <form action={toggleSuspend} className="flex gap-2">
                  <input type="hidden" name="id" value={o.id} /><input type="hidden" name="suspended" value={String(o.suspended)} />
                  <button className="flex-1 rounded-xl border border-line px-3 py-2 text-xs font-semibold">{o.suspended ? 'Washa akaunti' : 'Simamisha akaunti'}</button>
                </form>
              </div>
              <div className="mt-3 flex justify-end">
                <DeleteCustomerButton orgId={o.id} name={o.name} />
              </div>
            </Card>
          );
        })}
        {(orgs ?? []).length === 0 && <Card><p className="py-3 text-center text-sm text-muted">Hakuna akaunti za wateja.</p></Card>}
      </div>

      <h2 className="mb-3 font-semibold">Usimamizi wa vifurushi</h2>
      <Card className="mb-8 divide-y divide-line !py-1">
        {(packages ?? []).map((pkg: any) => (
          <div key={pkg.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div><p className="font-semibold">{pkg.name}</p><p className="text-xs text-muted">{pkg.duration_days} siku • {money(pkg.price_tzs)}</p></div>
            <div className="flex items-center gap-3">
              <Chip tone={pkg.active ? 'success' : 'danger'}>{pkg.active ? 'Inaonekana kwa wateja' : 'Imefichwa'}</Chip>
              <form action={adminSetPackageActive}>
                <input type="hidden" name="package_id" value={pkg.id} />
                <input type="hidden" name="active" value={String(!pkg.active)} />
                <button className="rounded-xl border border-line px-3 py-2 text-xs font-semibold">{pkg.active ? 'Ficha' : 'Washa'}</button>
              </form>
            </div>
          </div>
        ))}
      </Card>

      <h2 className="mb-3 font-semibold">Audit logs</h2>
      <Card className="divide-y divide-line !py-1 text-xs">
        {(logs ?? []).map((l: any) => <div key={l.id} className="flex justify-between gap-3 py-2"><span>{l.action} {l.table_name}</span><span className="shrink-0 text-muted">{new Date(l.created_at).toLocaleString('sw-TZ')}</span></div>)}
      </Card>
    </>
  );
}
