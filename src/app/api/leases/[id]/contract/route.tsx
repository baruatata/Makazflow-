import { renderToBuffer } from '@react-pdf/renderer';
import { createClient } from '@/lib/supabase/server';
import { ContractDoc } from '@/lib/pdf';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const sb = createClient();
  const { data: lease } = await sb.from('leases').select('*,tenants(full_name,phone),rooms(code,buildings(name,address,city))').eq('id', params.id).single();
  if (!lease) return new Response('Not found', { status: 404 });
  const { data: org } = await sb.from('organizations').select('name').eq('id', lease.org_id).single();
  const buf = await renderToBuffer(<ContractDoc org={org?.name ?? ''} lease={lease} />);
  return new Response(buf as any, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="mkataba-${lease.id.slice(0, 8)}.pdf"` } });
}
