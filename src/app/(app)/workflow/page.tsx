import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { Card, PageHeader } from '@/components/ui';
import Icon from '@/components/Icon';

const steps = [
  { n: '01', title: 'Sajili nyumba', detail: 'Weka jina la jengo, eneo, idadi ya vyumba na kodi.', href: '/buildings/new', icon: 'building' },
  { n: '02', title: 'Sajili mpangaji', detail: 'Jaza taarifa za mpangaji na mawasiliano yake.', href: '/tenants/new', icon: 'user-plus' },
  { n: '03', title: 'Rekodi malipo ya kodi', detail: 'Chagua chumba, weka kiasi kilicholipwa na njia ya malipo.', href: '/payments', icon: 'wallet' },
  { n: '04', title: 'Andaa mkataba', detail: 'Kagua muda wa upangaji, kodi, amana na masharti.', href: '/leases', icon: 'file-text' },
  { n: '05', title: 'Saini za pande zote', detail: 'Mwenye nyumba na mpangaji wasaini kwa kidole kwenye simu.', href: '/leases', icon: 'pen-line' }
];

export default async function WorkflowPage() {
  const { sb } = await requireStaff();
  const [buildings, tenants, leases, payments] = await Promise.all([
    sb.from('buildings').select('id', { count: 'exact', head: true }),
    sb.from('tenants').select('id', { count: 'exact', head: true }),
    sb.from('leases').select('id', { count: 'exact', head: true }),
    sb.from('payments').select('id', { count: 'exact', head: true })
  ]);
  const stats = [
    { label: 'Nyumba', value: buildings.count ?? 0 },
    { label: 'Wapangaji', value: tenants.count ?? 0 },
    { label: 'Mikataba', value: leases.count ?? 0 },
    { label: 'Malipo', value: payments.count ?? 0 }
  ];
  return (
    <>
      <PageHeader title="Mchakato wa upangaji" sub="Fuata hatua hizi kwa mpangilio mmoja kuanzia nyumba hadi saini." />
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => <Card key={s.label} className="!p-3"><p className="text-2xl font-bold">{s.value}</p><p className="text-xs text-muted">{s.label}</p></Card>)}
      </div>
      <div className="flex flex-col gap-3">
        {steps.map((step, i) => (
          <Link href={step.href} key={step.n}>
            <Card className="flex items-center gap-3 transition hover:-translate-y-0.5 hover:shadow-lg">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary"><Icon name={step.icon} size={23} /></span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2"><span className="text-[10px] font-bold tracking-widest text-primary">{step.n}</span><h2 className="font-bold">{step.title}</h2></div>
                <p className="mt-1 text-xs leading-5 text-muted">{step.detail}</p>
              </div>
              <Icon name="chevron" size={20} className="shrink-0 text-muted" />
            </Card>
          </Link>
        ))}
      </div>
      <p className="mt-4 rounded-2xl bg-primary-soft p-4 text-sm leading-6 text-primary">Kidokezo: Anza na kusajili nyumba na vyumba vyake. Kisha sajili mpangaji; hatua za malipo, mkataba na saini zinafuata.</p>
    </>
  );
}
