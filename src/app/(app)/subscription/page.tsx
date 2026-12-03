import { requireProfile } from '@/lib/auth';
import { Card, Chip, PageHeader } from '@/components/ui';
import { SubscriptionRequestForm } from '@/components/subscription/SubscriptionRequestForm';

const palette: Record<string, { shell: string; badge: string; button: string }> = {
  emerald: { shell: 'border-emerald-200 bg-emerald-50/60', badge: 'bg-emerald-100 text-emerald-800', button: 'bg-emerald-600 hover:bg-emerald-700' },
  blue: { shell: 'border-blue-200 bg-blue-50/60', badge: 'bg-blue-100 text-blue-800', button: 'bg-blue-600 hover:bg-blue-700' },
  violet: { shell: 'border-violet-200 bg-violet-50/60', badge: 'bg-violet-100 text-violet-800', button: 'bg-violet-600 hover:bg-violet-700' },
  orange: { shell: 'border-orange-200 bg-orange-50/60', badge: 'bg-orange-100 text-orange-800', button: 'bg-orange-600 hover:bg-orange-700' },
  gold: { shell: 'border-amber-200 bg-amber-50/60', badge: 'bg-amber-100 text-amber-800', button: 'bg-amber-600 hover:bg-amber-700' }
};

export default async function SubscriptionPage() {
  const { sb, profile } = await requireProfile();
  const [{ data: packages }, { data: subscription }, { data: requests }] = await Promise.all([
    sb.from('package_catalog').select('*').eq('active', true).order('sort_order'),
    profile.org_id ? sb.from('org_subscriptions').select('*,package_catalog(name,color)').eq('org_id', profile.org_id).maybeSingle() : Promise.resolve({ data: null }),
    profile.org_id ? sb.from('subscription_requests').select('id,status,requested_at,package_catalog(name)').eq('org_id', profile.org_id).order('requested_at', { ascending: false }).limit(3) : Promise.resolve({ data: [] })
  ]);
  const active = subscription?.status === 'active' && new Date(subscription.ends_at).getTime() > Date.now();
  const money = (value: number) => value === 0 ? 'Bure' : `TSh ${Number(value).toLocaleString('en-US')}`;
  return (
    <>
      <PageHeader title="Vifurushi vya MakaziFlow" sub="Chagua muda wa kutumia mfumo. Hakuna kikomo cha nyumba wala vyumba." />
      {active && (
        <Card className="mb-5 border-emerald-200 bg-emerald-50">
          <p className="text-sm font-semibold text-emerald-900">Kifurushi chako: {(subscription as any).package_catalog?.name}</p>
          <p className="mt-1 text-sm text-emerald-800">Kinaisha: {new Date(subscription!.ends_at).toLocaleDateString('sw-TZ', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </Card>
      )}
      {!!requests?.length && (
        <Card className="mb-5">
          <h2 className="font-semibold">Maombi yako ya hivi karibuni</h2>
          <div className="mt-3 space-y-2">
            {(requests as any[]).map((item) => <div key={item.id} className="flex items-center justify-between text-sm"><span>{item.package_catalog?.name ?? 'Kifurushi'}</span><Chip tone={item.status === 'approved' ? 'success' : item.status === 'rejected' ? 'danger' : 'warning'}>{item.status === 'approved' ? 'Imekubaliwa' : item.status === 'rejected' ? 'Imekataliwa' : 'Inasubiri Admin'}</Chip></div>)}
          </div>
        </Card>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {(packages ?? []).map((pkg: any) => {
          const c = palette[pkg.color] ?? palette.blue;
          return (
            <Card key={pkg.id} className={`border-2 ${c.shell}`}>
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-lg font-bold text-[#14271F]">{pkg.name}</p><p className="mt-1 text-sm text-muted">{pkg.duration_days} siku</p></div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${c.badge}`}>{pkg.name}</span>
              </div>
              <p className="my-5 text-2xl font-extrabold tracking-tight">{money(pkg.price_tzs)}</p>
              <p className="mb-4 text-xs text-muted">Nyumba na vyumba bila kikomo.</p>
              <SubscriptionRequestForm packageId={pkg.id} className="space-y-3">
                <input type="hidden" name="package_id" value={pkg.id} />
                {Number(pkg.price_tzs) > 0 && <>
                  <div className="rounded-xl border border-[#DDE7E0] bg-white p-3 text-xs leading-5 text-[#40564A]">
                    <p className="font-bold">Lipa kwa Mixx by Yas</p><p>Namba: <strong>0717001506</strong></p>
                    <p className="mt-2 font-bold">Au lipa kupitia CRDB Bank</p><p>Jina: <strong>JUMAA SAIDI</strong></p><p>Namba ya akaunti: <strong>10308497386</strong></p>
                  </div>
                  <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#50645A]">Njia uliyotumia kulipa</span><select name="payment_method" required className="w-full rounded-xl border border-[#DDE7E0] bg-white px-3 py-3 text-sm"><option value="">Chagua njia ya malipo</option><option value="mixx_by_yas">Mixx by Yas</option><option value="crdb_bank">CRDB Bank</option></select></label>
                  <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#50645A]">Namba ya muamala / kumbukumbu ya benki</span><input name="payment_reference" required placeholder="Weka kumbukumbu ya malipo" className="w-full rounded-xl border border-[#DDE7E0] bg-white px-3 py-3 text-sm outline-none focus:border-primary" /></label>
                </>}
                <button className={`w-full rounded-xl px-4 py-3 text-sm font-bold text-white transition ${c.button}`}>Chagua kifurushi</button>
              </SubscriptionRequestForm>
            </Card>
          );
        })}
      </div>
      <p className="mt-5 text-xs leading-5 text-muted">Kifurushi kitaanza baada ya Admin kuthibitisha ombi. Ukiongeza muda kabla kifurushi cha sasa hakijaisha, muda mpya utaongezwa baada ya tarehe ya mwisho ya kifurushi kilichopo.</p>
    </>
  );
}
