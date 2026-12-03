import { renderToBuffer } from '@react-pdf/renderer';
import { createClient } from '@/lib/supabase/server';
import { ReceiptDoc } from '@/lib/pdf';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const sb = createClient();
  const { data: r, error } = await sb.from('receipts')
    .select('*,payments(amount,paid_on,method,reference,lease_id,status,payment_type,leases(id,rent_amount,start_date,end_date,signed_by_owner_at,signed_by_tenant_at,owner_signature,tenant_signature,tenants(full_name,phone),rooms(code,buildings(name,address,city,region))))')
    .eq('id', params.id).maybeSingle();

  if (error || !r || !r.payments || r.payments.status !== 'confirmed') {
    return new Response('Risiti haijapatikana au malipo hayajathibitishwa.', { status: 404 });
  }

  const [orgResult, ownerResult, summaryResult] = await Promise.all([
    sb.from('organizations').select('name').eq('id', r.org_id).maybeSingle(),
    sb.from('profiles').select('full_name,phone').eq('org_id', r.org_id).eq('role', 'owner').limit(1).maybeSingle(),
    sb.from('lease_payment_summary').select('rent_due,rent_paid,balance,months_due').eq('lease_id', r.payments.lease_id).maybeSingle()
  ]);

  const org = orgResult.data?.name ?? 'MakaziFlow';
  const receipt = { ...r, summary: summaryResult.data ?? null };
  const buf = await renderToBuffer(<ReceiptDoc org={org} owner={ownerResult.data} r={receipt} />);
  return new Response(buf as any, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${r.receipt_no}.pdf"`,
      'Cache-Control': 'private, no-store'
    }
  });
}
