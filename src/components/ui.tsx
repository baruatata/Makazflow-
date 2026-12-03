import Link from 'next/link';
import Icon from './Icon';

const TONES: Record<string, string> = {
  success: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100', warning: 'bg-amber-50 text-amber-700 ring-1 ring-amber-100', danger: 'bg-rose-50 text-rose-700 ring-1 ring-rose-100',
  info: 'bg-sky-50 text-sky-700 ring-1 ring-sky-100', neutral: 'bg-slate-100 text-slate-600'
};
export const Chip = ({ tone = 'neutral', children }: { tone?: string; children: React.ReactNode }) => (
  <span className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold ${TONES[tone] ?? TONES.neutral}`}>{children}</span>
);
export const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-[22px] border border-[#E8EEEA] bg-white p-4 shadow-[0_5px_24px_rgba(24,50,39,.045)] sm:p-5 ${className}`}>{children}</div>
);
export const PageHeader = ({ title, sub, back, action }: { title: string; sub?: string; back?: string; action?: React.ReactNode }) => (
  <div className="mb-6 flex items-center gap-3">
    {back && <Link href={back} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-line bg-white text-ink shadow-sm transition hover:bg-neutral"><Icon name="back" /></Link>}
    <div className="min-w-0 flex-1">
      <h1 className="truncate text-[25px] font-bold tracking-tight text-[#14271F] sm:text-3xl">{title}</h1>
      {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
    </div>
    {action}
  </div>
);
export const AddButton = ({ href }: { href: string }) => (
  <Link href={href} aria-label="Ongeza" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-emerald-900/15 transition hover:bg-primary-dark active:scale-95"><Icon name="plus" /></Link>
);
export const Field = ({ label, name, type = "text", required, defaultValue, placeholder, step, min, minLength }: any) => (
  <label className="block">
    <span className="mb-2 block text-[12px] font-semibold tracking-wide text-[#50645A]">{label}</span>
    <input name={name} type={type} required={required} defaultValue={defaultValue} placeholder={placeholder} step={step} min={min} minLength={minLength}
      className="w-full rounded-2xl border border-[#DDE7E0] bg-[#FBFDFC] px-4 py-3.5 text-base text-ink shadow-sm outline-none transition placeholder:text-slate-400 focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10" />
  </label>
);
export const TextArea = ({ label, name, required, placeholder }: any) => (
  <label className="block">
    <span className="mb-2 block text-[12px] font-semibold tracking-wide text-[#50645A]">{label}</span>
    <textarea name={name} required={required} placeholder={placeholder} rows={4}
      className="w-full rounded-2xl border border-[#DDE7E0] bg-[#FBFDFC] px-4 py-3.5 text-base outline-none transition placeholder:text-slate-400 focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10" />
  </label>
);
export const Select = ({ label, name, options, defaultValue, required = true }: { label: string; name: string; options: { value: string; label: string }[]; defaultValue?: string; required?: boolean }) => (
  <label className="block">
    <span className="mb-2 block text-[12px] font-semibold tracking-wide text-[#50645A]">{label}</span>
    <select name={name} defaultValue={defaultValue} required={required}
      className="w-full rounded-2xl border border-[#DDE7E0] bg-[#FBFDFC] px-4 py-3.5 text-base outline-none transition focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10">
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </label>
);
export const Empty = ({ text }: { text: string }) => <p className="py-10 text-center text-sm text-muted">{text}</p>;
export const Avatar = ({ name }: { name: string }) => (
  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-sm font-bold text-primary">
    {name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}
  </div>
);
export const roomTone = (s: string) => (s === 'occupied' ? 'success' : s === 'available' ? 'info' : 'warning');
export const reqTone = (s: string) => (s === 'completed' ? 'success' : s === 'in_progress' ? 'info' : 'warning');
export const leaseTone = (s: string) => (s === 'active' ? 'success' : s === 'pending_signature' ? 'warning' : 'neutral');
