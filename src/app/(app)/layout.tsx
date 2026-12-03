import { requireProfile } from '@/lib/auth';
import { getT } from '@/lib/i18n';
import Nav, { type NavItem } from '@/components/Nav';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { sb, profile } = await requireProfile();
  const t = await getT();
  const { count } = await sb.from('notifications').select('id', { count: 'exact', head: true }).is('read_at', null);
  const items: NavItem[] =
    profile.role === 'tenant'
      ? [{ href: '/portal', label: t('nav_home'), icon: 'home' }, { href: '/portal/payments', label: t('nav_rent'), icon: 'wallet' },
         { href: '/requests', label: t('nav_services'), icon: 'wrench' }, { href: '/more', label: t('nav_more'), icon: 'grid' }]
      : profile.role === 'admin'
      ? [{ href: '/admin', label: 'Admin', icon: 'shield' }, { href: '/more', label: t('nav_more'), icon: 'grid' }]
      : [{ href: '/dashboard', label: t('nav_home'), icon: 'home' }, { href: '/buildings', label: t('nav_buildings'), icon: 'building' },
         { href: '/tenants', label: t('nav_tenants'), icon: 'users' }, { href: '/payments', label: t('nav_rent'), icon: 'wallet' },
         { href: '/more', label: t('nav_more'), icon: 'grid' }];
  return (
    <div className="min-h-screen bg-[#F4F7F5]">
      <Nav items={items} unread={count ?? 0} />
      <main className="mx-auto w-full max-w-3xl px-4 pb-32 pt-6 sm:px-6 md:ml-[268px] md:max-w-none md:px-10 md:pb-12 md:pt-9">
        <div className="mx-auto max-w-4xl">{children}</div>
      </main>
    </div>
  );
}
