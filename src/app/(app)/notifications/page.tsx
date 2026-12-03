import Link from 'next/link';
import { requireProfile, isStaff } from '@/lib/auth';
import { markAllRead } from '@/app/actions';
import { getT, getLang } from '@/lib/i18n';
import { fdate } from '@/lib/format';
import { Card, Empty, PageHeader } from '@/components/ui';
import Icon from '@/components/Icon';

export default async function Notifications() {
  const { sb, profile } = await requireProfile();
  const t = await getT(); const lang = getLang();
  const { data } = await sb.from('notifications').select('*').eq('user_id', profile.id).order('created_at', { ascending: false }).limit(50);
  const staff = isStaff(profile.role);
  return (
    <>
      <PageHeader title={t('notifications')} back="/more" action={staff ? <Link href="/notifications/new" className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white"><Icon name="plus" /></Link> : undefined} />
      {(data ?? []).length > 0 && <form action={markAllRead} className="mb-3 text-right"><button className="text-sm font-semibold text-primary">{t('mark_read')}</button></form>}
      {(data ?? []).length === 0 && <Empty text={t('no_data')} />}
      <div className="flex flex-col gap-2.5">
        {(data ?? []).map((n: any) => (
          <Card key={n.id} className={n.read_at ? 'opacity-70' : 'border-l-4 border-primary'}>
            <div className="flex justify-between gap-3"><p className="font-semibold">{n.title}</p><span className="shrink-0 text-xs text-muted">{fdate(n.created_at, lang)}</span></div>
            {n.body && <p className="mt-1 text-sm text-muted">{n.body}</p>}
            {n.kind === 'contract_signature_required' && staff && <Link href="/leases" className="mt-3 inline-flex rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white">Fungua mkataba na pakua nakala</Link>}
          </Card>
        ))}
      </div>
    </>
  );
}
