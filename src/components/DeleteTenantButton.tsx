'use client';
import { useState } from 'react';
import { deleteTenant } from '@/app/actions';

export default function DeleteTenantButton({ tenantId }: { tenantId: string }) {
  const [confirming, setConfirming] = useState(false);
  return confirming ? (
    <form action={deleteTenant} className="flex items-center gap-2">
      <input type="hidden" name="id" value={tenantId} />
      <button type="submit" className="rounded-xl bg-danger px-3 py-2 text-xs font-semibold text-white">Thibitisha kufuta</button>
      <button type="button" onClick={() => setConfirming(false)} className="rounded-xl border border-line px-3 py-2 text-xs font-semibold">Ghairi</button>
    </form>
  ) : (
    <button type="button" onClick={() => setConfirming(true)} className="rounded-xl border border-danger/30 px-3 py-2 text-xs font-semibold text-danger">Futa</button>
  );
}