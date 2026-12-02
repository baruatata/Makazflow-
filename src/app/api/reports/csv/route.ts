import { requireStaff } from '@/lib/auth';
import { getReport } from '@/lib/reports';

export const dynamic = 'force-dynamic';
const q = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

// CSV yenye BOM: inafunguka moja kwa moja kwenye Excel
export async function GET() {
  const { sb } = await requireStaff();
  const rep = await getReport(sb);
  const lines = [
    `Ripoti ${rep.year}`, '', 'Mwezi,Mapato (TSh)',
    ...rep.months.map((m) => `${m.month},${m.total}`), `Jumla,${rep.totalIncome}`, '',
    'Mpangaji,Chumba,Deni (TSh)', ...rep.debts.map((d) => [q(d.tenant), q(d.room), d.balance].join(',')), `Jumla ya madeni,,${rep.totalDebt}`, '',
    `Vyumba vyote,${rep.rooms.total}`, `Vimepangishwa,${rep.rooms.occupied}`, `Wazi,${rep.rooms.available}`, `Wapangaji,${rep.tenants}`
  ];
  return new Response('\uFEFF' + lines.join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="ripoti-${rep.year}.csv"` } });
}
