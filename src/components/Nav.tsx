'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Icon from './Icon';

export type NavItem = { href: string; label: string; icon: string };

export default function Nav({ items, unread }: { items: NavItem[]; unread: number }) {
  const path = usePathname();
  const active = (h: string) => path === h || (h !== '/' && path.startsWith(h + '/'));
  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-line bg-white p-5 md:flex">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white"><Icon name="building" /></div>
          <span className="text-lg font-bold">MakaziFlow</span>
        </div>
        <nav className="flex flex-col gap-1">
          {items.map((i) => (
            <Link key={i.href} href={i.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${active(i.href) ? 'bg-primary-soft text-primary' : 'text-muted hover:bg-neutral'}`}>
              <Icon name={i.icon} size={20} />{i.label}
            </Link>
          ))}
          <Link href="/notifications" className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted hover:bg-neutral">
            <Icon name="bell" size={20} />Taarifa{unread > 0 && <span className="ml-auto rounded-full bg-danger px-2 text-xs text-white">{unread}</span>}
          </Link>
        </nav>
      </aside>
      <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-white px-2 pb-5 pt-2 md:hidden">
        {items.map((i) => (
          <Link key={i.href} href={i.href} className="flex flex-1 flex-col items-center gap-1">
            <span className={`rounded-full px-4 py-1 ${active(i.href) ? 'bg-primary-soft text-primary' : 'text-muted'}`}><Icon name={i.icon} size={22} /></span>
            <span className={`text-[11px] ${active(i.href) ? 'font-semibold text-primary' : 'font-medium text-muted'}`}>{i.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
