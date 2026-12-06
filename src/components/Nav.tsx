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
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[268px] flex-col border-r border-[#303640] bg-[#171a20] px-5 py-7 text-white shadow-2xl shadow-black/30 md:flex">
        <Link href="/" className="mb-10 flex items-center gap-3 px-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF8A24] text-[#17130f] shadow-lg shadow-orange-950/30"><Icon name="building" size={23} /></span>
          <span><strong className="block text-lg tracking-tight text-white">MakaziFlow</strong><small className="text-xs text-[#A0A7B2]">Property management</small></span>
        </Link>
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.2em] text-[#737d8b]">Menyu kuu</p>
        <nav className="flex flex-col gap-2">
          {items.map((i) => (
            <Link key={i.href} href={i.href} className={`group flex items-center gap-3 rounded-2xl border px-3.5 py-3.5 text-base font-semibold transition-all ${active(i.href) ? 'border-[#FF8A24]/30 bg-[#352416] text-[#FFAD62] shadow-lg shadow-black/10' : 'border-transparent text-[#B7BEC8] hover:border-[#303640] hover:bg-[#20252E] hover:text-white'}`}>
              <Icon name={i.icon} size={19} />{i.label}
            </Link>
          ))}
          <Link href="/notifications" className="mt-3 flex items-center gap-3 rounded-2xl px-3.5 py-3.5 text-base font-semibold text-[#B7BEC8] transition hover:bg-[#20252E] hover:text-white">
            <Icon name="bell" size={19} />Taarifa{unread > 0 && <span className="ml-auto rounded-full bg-[#FF8A24] px-2 py-0.5 text-xs text-[#17130f]">{unread}</span>}
          </Link>
        </nav>
        <div className="mt-auto rounded-2xl border border-[#343b46] bg-[#20252E] p-4">
          <p className="text-sm font-semibold text-white">Makazi yako, karibu zaidi</p>
          <p className="mt-1 text-xs leading-5 text-[#A0A7B2]">Simamia wapangaji na malipo sehemu moja.</p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#343b46]"><div className="h-full w-1/3 rounded-full bg-[#FF8A24]" /></div>
        </div>
      </aside>
      <nav className="fixed inset-x-3 bottom-3 z-40 flex items-stretch justify-around rounded-[26px] border border-[#3A414D] bg-[#191D24]/95 px-1 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 shadow-[0_12px_40px_rgba(0,0,0,.48)] backdrop-blur-xl md:hidden">
        {items.map((i) => (
          <Link key={i.href} href={i.href} className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-1.5 transition ${active(i.href) ? 'bg-[#352416] text-[#FFAD62]' : 'text-[#A0A7B2]'}`}>
            <Icon name={i.icon} size={21} />
            <span className={`max-w-full truncate px-1 text-xs ${active(i.href) ? 'font-bold' : 'font-medium'}`}>{i.label}</span>
          </Link>
        ))}
        <Link href="/notifications" className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-1.5 ${active('/notifications') ? 'bg-[#352416] text-[#FFAD62]' : 'text-[#A0A7B2]'}`}>
          <span className="relative"><Icon name="bell" size={21} />{unread > 0 && <span className="absolute -right-2 -top-1 h-2 w-2 rounded-full bg-[#FF8A24]" />}</span>
          <span className="text-xs">Taarifa</span>
        </Link>
      </nav>
    </>
  );
}
