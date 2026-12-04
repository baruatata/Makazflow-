import { createClient } from '@/lib/supabase/server';
import PublicLeaseSignature from '@/components/PublicLeaseSignature';

async function hashToken(token: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest)).map((x) => x.toString(16).padStart(2, '0')).join('');
}

export default async function PublicSignPage({ params }: { params: { token: string } }) {
  const sb = createClient();
  let lease: any = null;
  let error = '';

  try {
    const { data, error: rpcError } = await sb.rpc('get_public_lease_for_signing', {
      p_token_hash: await hashToken(params.token),
    });
    if (rpcError) throw rpcError;
    lease = data;
  } catch (err: any) {
    error = err?.message || 'Kiungo hiki si halali au muda wake umeisha.';
  }

  return (
    <main className="mx-auto min-h-screen max-w-xl px-4 py-8">
      <div className="mb-6 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-primary">MakaziFlow</p>
        <h1 className="mt-2 text-2xl font-bold">Mkataba wa upangaji</h1>
        <p className="mt-2 text-sm text-muted">Soma taarifa za mkataba kabla ya kuweka saini yako.</p>
      </div>
      {error ? (
        <div className="rounded-2xl border border-danger/30 bg-danger-soft p-4 text-sm text-danger">
          {error}. Muombe mwenye nyumba akutumie kiungo kipya.
        </div>
      ) : lease ? (
        <>
          <section className="rounded-2xl bg-white p-4 shadow-card">
            <div className="flex flex-col gap-3 text-sm">
              <div className="flex justify-between gap-3"><span className="text-muted">Mpangaji</span><strong>{lease.tenant_name}</strong></div>
              <div className="flex justify-between gap-3"><span className="text-muted">Jengo / Chumba</span><strong>{lease.building_name} — {lease.room_code}</strong></div>
              <div className="flex justify-between gap-3"><span className="text-muted">Kodi ya mwezi</span><strong>TSh {Number(lease.rent_amount).toLocaleString('en-US')}</strong></div>
              <div className="flex justify-between gap-3"><span className="text-muted">Amana</span><strong>TSh {Number(lease.deposit_amount).toLocaleString('en-US')}</strong></div>
              <div className="flex justify-between gap-3"><span className="text-muted">Muda wa mkataba</span><strong>{lease.start_date} hadi {lease.end_date}</strong></div>
              <div className="flex justify-between gap-3"><span className="text-muted">Siku ya kodi</span><strong>{lease.billing_day} ya kila mwezi</strong></div>
              {lease.address && <div className="flex justify-between gap-3"><span className="text-muted">Anuani</span><strong>{lease.address} {lease.city}</strong></div>}
            </div>
            {lease.terms && <div className="mt-4 border-t border-line pt-3 text-sm"><p className="mb-1 font-semibold">Masharti ya mkataba</p><p className="whitespace-pre-wrap text-muted">{lease.terms}</p></div>}
          </section>
          <div className="mt-4 rounded-2xl bg-white p-4 shadow-card">
            <h2 className="font-bold">Uthibitisho wa mpangaji</h2>
            <p className="mt-2 text-sm text-muted">Kwa kusaini hapa unathibitisha kuwa umesoma na kukubali masharti yaliyoonyeshwa. Saini yako itahifadhiwa kwenye mkataba huu.</p>
            {lease.owner_signed ? <PublicLeaseSignature token={params.token} leaseId={lease.id} /> : <p className="mt-3 rounded-xl bg-accent-soft p-3 text-sm">Mwenye nyumba bado hajakamilisha saini yake. Muombe amalizie kwanza; kisha fungua kiungo hiki tena.</p>}
          </div>
        </>
      ) : null}
      <p className="mt-6 text-center text-xs text-muted">Kiungo hiki ni cha binafsi na kinaisha baada ya siku 7. Usikishiriki na mtu mwingine.</p>
    </main>
  );
}
