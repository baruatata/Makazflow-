import Link from 'next/link';
import { requireProfile, isStaff } from '@/lib/auth';
import { logout } from '@/app/actions';
import { getT } from '@/lib/i18n';
import { Card, PageHeader } from '@/components/ui';
import Icon from '@/components/Icon';
import LangToggle from '@/components/LangToggle';

export default async function More() {
  const { profile } = await requireProfile();
  const t = await getT();
  const staff = isStaff(profile.role);
  const links = [
    ...(staff ? [
      { href: '/buildings', icon: 'building', label: 'Nyumba na majengo' },
      { href: '/tenants', icon: 'users', label: 'Wapangaji' },
      { href: '/payments', icon: 'wallet', label: 'Malipo ya kodi' },
      { href: '/leases', icon: 'file', label: 'Mikataba na saini' },
      { href: '/requests', icon: 'wrench', label: t('maintenance') },
      { href: '/reports', icon: 'chart', label: t('reports') }
    ] : []),
    { href: '/notifications', icon: 'bell', label: t('notifications') }
  ];
  return (
    <>
      <PageHeader title={t('nav_more')} sub={`${profile.full_name} • ${profile.role}`} />
      <Card className="divide-y divide-line !py-1">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="flex items-center gap-3 py-3.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary"><Icon name={l.icon} size={20} /></span>
            <span className="flex-1 font-medium">{l.label}</span><Icon name="chevron" size={20} className="text-muted" />
          </Link>
        ))}
        <div className="flex items-center justify-between py-3.5"><span className="font-medium">{t('language')}</span><LangToggle /></div>
      </Card>
      <form action={logout} className="mt-6"><button className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line bg-white py-3.5 font-semibold"><Icon name="out" size={18} />{t('logout')}</button></form>
    </>
  );
}
