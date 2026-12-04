import { renderToBuffer } from '@react-pdf/renderer';
import { createClient } from '@/lib/supabase/server';
import { ContractDoc } from '@/lib/pdf';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const sb = createClient();
  const { data: lease } = await sb.from('leases').select('*,tenants(full_name,phone),rooms(code,buildings(name,address,city))').eq('id', params.id).single();
  if (!lease) return new Response('Not found', { status: 404 });
  const [{ data: org }, { data: rentSummary }] = await Promise.all([
    sb.from('organizations').select('name').eq('id', lease.org_id).single(),
    sb.from('lease_payment_summary').select('months_paid,rent_paid,partial_credit,paid_through,months_due,balance').eq('lease_id', lease.id).maybeSingle()
  ]);
  const buf = await renderToBuffer(<ContractDoc org={org?.name ?? ''} lease={lease} rentSummary={rentSummary} />);
  return new Response(buf as any, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="mkataba-${lease.id.slice(0, 8)}.pdf"` } });
}
