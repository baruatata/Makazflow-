import { renderToBuffer } from '@react-pdf/renderer';
import { requireStaff } from '@/lib/auth';
import { getReport } from '@/lib/reports';
import { ReportDoc } from '@/lib/pdf';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const { sb, profile } = await requireStaff();
  const { data: org } = await sb.from('organizations').select('name').eq('id', profile.org_id).single();
  const rep = await getReport(sb);
  const buf = await renderToBuffer(<ReportDoc org={org?.name ?? 'MakaziFlow'} rep={rep} />);
  return new Response(buf as any, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="ripoti-${rep.year}.pdf"` } });
}
