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
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[268px] flex-col bg-[#102B23] px-5 py-7 text-white shadow-2xl shadow-emerald-950/10 md:flex">
        <Link href="/" className="mb-10 flex items-center gap-3 px-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#0F6B4F] shadow-lg"><Icon name="building" size={23} /></span>
          <span><strong className="block text-lg tracking-tight">MakaziFlow</strong><small className="text-xs text-emerald-100/60">Property management</small></span>
        </Link>
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-emerald-100/40">Menyu kuu</p>
        <nav className="flex flex-col gap-2">
          {items.map((i) => (
            <Link key={i.href} href={i.href} className={`group flex items-center gap-3 rounded-2xl px-3.5 py-3.5 text-base font-semibold transition-all ${active(i.href) ? 'bg-white text-[#0F6B4F] shadow-lg shadow-black/10' : 'text-emerald-50/75 hover:bg-white/10 hover:text-white'}`}>
              <Icon name={i.icon} size={19} />{i.label}
            </Link>
          ))}
          <Link href="/notifications" className="mt-3 flex items-center gap-3 rounded-2xl px-3.5 py-3.5 text-base font-semibold text-emerald-50/75 transition hover:bg-white/10 hover:text-white">
            <Icon name="bell" size={19} />Taarifa{unread > 0 && <span className="ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-xs text-white">{unread}</span>}
          </Link>
        </nav>
        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[.06] p-4">
          <p className="text-sm font-semibold">Makazi yako, karibu zaidi</p>
          <p className="mt-1 text-xs leading-5 text-emerald-100/60">Simamia wapangaji na malipo sehemu moja.</p>
        </div>
      </aside>
      <nav className="fixed inset-x-3 bottom-3 z-40 flex items-stretch justify-around rounded-[26px] border border-white/70 bg-white/95 px-1 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 shadow-[0_12px_40px_rgba(16,43,35,.16)] backdrop-blur-xl md:hidden">
        {items.map((i) => (
          <Link key={i.href} href={i.href} className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-1.5 transition ${active(i.href) ? 'bg-primary-soft text-primary' : 'text-muted'}`}>
            <Icon name={i.icon} size={21} />
            <span className={`max-w-full truncate px-1 text-xs ${active(i.href) ? 'font-bold' : 'font-medium'}`}>{i.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
