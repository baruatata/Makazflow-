import { renderToBuffer } from '@react-pdf/renderer';
import { createClient } from '@/lib/supabase/server';
import { ReceiptDoc } from '@/lib/pdf';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const sb = createClient();
  const { data: r } = await sb.from('receipts').select('*,payments(amount,paid_on,method,reference,leases(signed_by_owner_at,signed_by_tenant_at,owner_signature,tenant_signature,tenants(full_name),rooms(code,buildings(name))))').eq('id', params.id).single();
  if (!r) return new Response('Not found', { status: 404 });
  const { data: org } = await sb.from('organizations').select('name').eq('id', r.org_id).single();
  const buf = await renderToBuffer(<ReceiptDoc org={org?.name ?? 'MakaziFlow'} r={r} />);
  return new Response(buf as any, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${r.receipt_no}.pdf"` } });
}
