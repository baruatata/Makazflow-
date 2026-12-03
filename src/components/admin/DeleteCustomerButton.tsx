'use client';

import { useState } from 'react';
import { adminDeleteOrganization } from '@/app/actions';

export default function DeleteCustomerButton({ orgId, name }: { orgId: string; name: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <form action={async (formData) => {
      const confirmed = window.confirm(`Una uhakika unataka kufuta akaunti ya "${name}"? Watumiaji wake, nyumba, vyumba, mikataba na taarifa nyingine za akaunti hii zitafutwa kabisa. Kitendo hiki hakiwezi kutenduliwa.`);
      if (!confirmed) return;
      setBusy(true);
      try { await adminDeleteOrganization(formData); }
      finally { setBusy(false); }
    }}>
      <input type="hidden" name="org_id" value={orgId} />
      <button type="submit" disabled={busy} className="rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-50">
        {busy ? 'Inafuta…' : 'Futa akaunti'}
      </button>
    </form>
  );
}
