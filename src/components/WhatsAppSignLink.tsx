'use client';
import { useState } from 'react';
import { createWhatsAppSigningLink } from '@/app/actions';

export default function WhatsAppSignLink({ leaseId, phone, tenantName }: { leaseId:string; phone:string; tenantName:string }) {
 const [busy,setBusy]=useState(false); const [error,setError]=useState('');
 async function share(){
  setBusy(true);setError('');
  try{
   const f=new FormData();f.set('lease_id',leaseId);
   const {url}=await createWhatsAppSigningLink(f);
   const digits=(phone||'').replace(/[^0-9]/g,'');
   const wa=digits.startsWith('0')?'255'+digits.slice(1):digits;
   const msg=`Habari ${tenantName}, tafadhali fungua kiungo hiki kusoma na kusaini mkataba wako wa MakaziFlow kwa kidole. Kiungo ni cha matumizi binafsi na kitaisha baada ya siku 7: ${url}`;
   window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`,'_blank','noopener,noreferrer');
  }catch(e:any){setError(e?.message||'Imeshindikana kutengeneza kiungo.');}
  finally{setBusy(false);}
 }
 return <div className="flex flex-col gap-2">
  <button type="button" onClick={share} disabled={busy||!phone} className="rounded-xl bg-success-soft px-4 py-3 text-sm font-semibold text-success disabled:opacity-40">{busy?'Inaandaa kiungo...':'Tuma kiungo cha kusaini WhatsApp'}</button>
  {error&&<p className="text-xs text-danger">{error}</p>}
  {!phone&&<p className="text-xs text-muted">Weka namba ya simu ya mpangaji ili kutuma kiungo.</p>}
 </div>;
}
