import Link from 'next/link';
import Icon from './Icon';

const TONES: Record<string, string> = {
  success: 'bg-success-soft text-success', warning: 'bg-accent-soft text-accent-text', danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info', neutral: 'bg-neutral text-muted'
};
export const Chip = ({ tone = 'neutral', children }: { tone?: string; children: React.ReactNode }) => (
  <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${TONES[tone]}`}>{children}</span>
);
export const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`rounded-2xl bg-white p-4 shadow-card ${className}`}>{children}</div>
);
export const PageHeader = ({ title, sub, back, action }: { title: string; sub?: string; back?: string; action?: React.ReactNode }) => (
  <div className="mb-5 flex items-center gap-3">
    {back && <Link href={back} className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white"><Icon name="back" /></Link>}
    <div className="min-w-0 flex-1">
      <h1 className="truncate text-2xl font-bold text-ink">{title}</h1>
      {sub && <p className="text-sm text-muted">{sub}</p>}
    </div>
    {action}
  </div>
);
export const AddButton = ({ href }: { href: string }) => (
  <Link href={href} className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white"><Icon name="plus" /></Link>
);
export const Field = ({ label, name, type = "text", required, defaultValue, placeholder, step, min, minLength }: any) => (
  <label className="block">
    <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>
    <input name={name} type={type} required={required} defaultValue={defaultValue} placeholder={placeholder} step={step} min={min} minLength={minLength}
      className="w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm outline-none focus:border-primary" />
  </label>
);
export const TextArea = ({ label, name, required, placeholder }: any) => (
  <label className="block">
    <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>
    <textarea name={name} required={required} placeholder={placeholder} rows={4}
      className="w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm outline-none focus:border-primary" />
  </label>
);
export const Select = ({ label, name, options, defaultValue, required = true }: { label: string; name: string; options: { value: string; label: string }[]; defaultValue?: string; required?: boolean }) => (
  <label className="block">
    <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>
    <select name={name} defaultValue={defaultValue} required={required}
      className="w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm outline-none focus:border-primary">
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </label>
);
export const Empty = ({ text }: { text: string }) => <p className="py-8 text-center text-sm text-muted">{text}</p>;
export const Avatar = ({ name }: { name: string }) => (
  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary">
    {name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()}
  </div>
);
export const roomTone = (s: string) => (s === 'occupied' ? 'success' : s === 'available' ? 'info' : 'warning');
export const reqTone = (s: string) => (s === 'completed' ? 'success' : s === 'in_progress' ? 'info' : 'warning');
export const leaseTone = (s: string) => (s === 'active' ? 'success' : s === 'pending_signature' ? 'warning' : 'neutral');
