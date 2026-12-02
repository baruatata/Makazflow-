export const tzs = (n: number | string | null | undefined) =>
  'TSh ' + new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(Number(n ?? 0));
export const fdate = (d: string | Date | null | undefined, lang = 'sw') =>
  d ? new Date(d).toLocaleDateString(lang === 'sw' ? 'sw-TZ' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
export const daysLeft = (d: string) => Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
export const addMonths = (d: string, m: number) => {
  const x = new Date(d); x.setMonth(x.getMonth() + m); x.setDate(x.getDate() - 1); return x.toISOString().slice(0, 10);
};
export const initials = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
