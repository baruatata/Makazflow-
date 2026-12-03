'use client';
import { useState } from 'react';
import { wizardCreateBuilding, wizardCreateTenant, wizardCreateLease, wizardRecordPayment, createWhatsAppSigningLink } from '@/app/actions';
import SignaturePad from '@/components/SignaturePad';

type Room = { id: string; code: string; rent_amount: number; building_name: string };
const steps = ['Nyumba', 'Mpangaji', 'Malipo', 'Mkataba', 'Saini'];

export default function RentalWorkflowWizard({ initialRooms = [] }: { initialRooms?: Room[] }) {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [rooms, setRooms] = useState<Room[]>(initialRooms);
  const [buildingName, setBuildingName] = useState('');
  const [buildingAddress, setBuildingAddress] = useState('');
  const [tenantId, setTenantId] = useState('');
  const [tenantName, setTenantName] = useState('');
  const [tenantPhone, setTenantPhone] = useState('');
  const [leaseId, setLeaseId] = useState('');
  const [selectedRoom, setSelectedRoom] = useState(initialRooms[0]?.id ?? '');
  const [rent, setRent] = useState(String(initialRooms[0]?.rent_amount ?? ''));
  const [signUrl, setSignUrl] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');

  async function run(event: React.FormEvent<HTMLFormElement>, action: (data: FormData) => Promise<any>, done: (result: any, data: FormData) => void) {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const data = new FormData(event.currentTarget);
      const result = await action(data);
      done(result, data);
    } catch (e: any) {
      setError(e?.message || 'Imeshindikana kuhifadhi taarifa. Tafadhali jaribu tena.');
    } finally { setBusy(false); }
  }

  const field = 'mt-1 w-full rounded-xl border border-line bg-white px-3.5 py-3.5 text-base text-ink';
  const label = 'block text-sm font-semibold text-ink';
  const button = 'w-full rounded-xl bg-primary py-4 text-base font-bold text-white disabled:opacity-50';

  return <div className="flex flex-col gap-5">
    <div className="rounded-2xl bg-white p-4 shadow-card">
      <div className="mb-3 flex items-center justify-between gap-1">
        {steps.map((name, i) => <div key={name} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
          <div className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${i <= step ? 'bg-primary text-white' : 'bg-neutral text-muted'}`}>{i + 1}</div>
          <span className={`text-center text-xs ${i === step ? 'font-bold text-primary' : 'font-medium text-muted'}`}>{name}</span>
        </div>)}
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-neutral"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
    </div>

    {step === 0 && <section className="rounded-2xl bg-white p-5 shadow-card">
      <h2 className="mb-1 text-xl font-bold">Hatua ya 1: Sajili nyumba</h2>
      <p className="mb-5 text-base leading-6 text-muted">Anza kwa kuweka taarifa za nyumba na vyumba vyake. Mfumo utakupeleka hatua inayofuata bila kufungua ukurasa mwingine.</p>
      <form className="flex flex-col gap-4" onSubmit={e => run(e, wizardCreateBuilding, r => {
        setBuildingName(r.buildingName); setBuildingAddress(String(data.get('address') || '')); setRooms(r.rooms); setSelectedRoom(r.rooms[0]?.id ?? '');
        setRent(String(r.rooms[0]?.rent_amount ?? '')); setStep(1);
      })}>
        <label className={label}>Jina la nyumba / jengo<input name="name" required className={field} placeholder="Mfano: Nyumba ya Mbezi" /></label>
        <label className={label}>Anuani<input name="address" className={field} placeholder="Mtaa / eneo" /></label>
        <label className={label}>Jiji<input name="city" className={field} placeholder="Mfano: Dar es Salaam" /></label>
        <label className={label}>Aina ya nyumba<input name="kind" className={field} placeholder="Apartment / Nyumba / Frem" /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className={label}>Herufi ya vyumba<input name="prefix" className={field} placeholder="A" /></label>
          <label className={label}>Idadi ya vyumba<input name="room_count" type="number" min="1" max="300" required defaultValue="1" className={field} /></label>
          <label className={label}>Kodi ya mwezi (TSh)<input name="rent" type="number" min="0" required className={field} /></label>
          <label className={label}>Amana (TSh)<input name="deposit" type="number" min="0" defaultValue="0" className={field} /></label>
        </div>
        <button disabled={busy} className={button}>{busy ? 'Inahifadhi nyumba...' : 'Hifadhi nyumba na endelea'}</button>
      </form>
    </section>}

    {step === 1 && <section className="rounded-2xl bg-white p-5 shadow-card">
      <p className="mb-2 rounded-xl bg-primary-soft p-3 text-sm font-semibold text-primary">Nyumba: {buildingName}</p>
      <h2 className="mb-1 text-xl font-bold">Hatua ya 2: Sajili mpangaji</h2>
      <p className="mb-5 text-base leading-6 text-muted">Jaza taarifa za mpangaji atakayepangishwa kwenye nyumba hii.</p>
      <form className="flex flex-col gap-4" onSubmit={e => run(e, wizardCreateTenant, (r, data) => {
        setTenantId(r.tenantId); setTenantName(String(data.get('full_name') || '')); setTenantPhone(String(data.get('phone') || '')); setStep(2);
      })}>
        <label className={label}>Jina kamili<input name="full_name" required className={field} /></label>
        <label className={label}>Namba ya simu<input name="phone" type="tel" required className={field} /></label>
        <label className={label}>Barua pepe (si lazima)<input name="email" type="email" className={field} /></label>
        <label className={label}>Namba ya kitambulisho<input name="id_number" className={field} /></label>
        <label className={label}>Mawasiliano ya dharura<input name="emergency_contact" className={field} /></label>
        <div className="flex gap-3"><button type="button" onClick={() => setStep(0)} className="rounded-xl border border-line px-5 py-3.5 text-base font-semibold">Rudi</button><button disabled={busy} className={button}>{busy ? 'Inahifadhi...' : 'Hifadhi mpangaji'}</button></div>
      </form>
    </section>}

    {step === 2 && <section className="rounded-2xl bg-white p-5 shadow-card">
      <p className="mb-2 rounded-xl bg-primary-soft p-3 text-sm font-semibold text-primary">{buildingName} • {tenantName}</p>
      <h2 className="mb-1 text-xl font-bold">Hatua ya 3: Malipo na upangaji</h2>
      <p className="mb-5 text-base leading-6 text-muted">Chagua chumba, weka masharti ya upangaji na rekodi kiasi cha kodi kilichopokelewa. Usijumuishe amana kwenye kodi.</p>
      <form className="flex flex-col gap-4" onSubmit={e => run(e, async data => {
        const lease = await wizardCreateLease(data);
        const payment = new FormData();
        payment.set('lease_id', lease.leaseId); payment.set('amount', String(data.get('amount')));
        payment.set('paid_on', String(data.get('paid_on'))); payment.set('method', String(data.get('method')));
        payment.set('reference', String(data.get('reference') || ''));
        await wizardRecordPayment(payment);
        return lease;
      }, (r, data) => { setLeaseId(r.leaseId); setPaymentAmount(String(data.get('amount') || '')); setStep(3); })}>
        <input type="hidden" name="tenant_id" value={tenantId} />
        <label className={label}>Chumba<select name="room_id" required value={selectedRoom} onChange={e => { setSelectedRoom(e.target.value); const room = rooms.find(x => x.id === e.target.value); if (room) setRent(String(room.rent_amount)); }} className={field}>{rooms.map(room => <option key={room.id} value={room.id}>{room.building_name} — {room.code}</option>)}</select></label>
        <div className="grid grid-cols-2 gap-3">
          <label className={label}>Tarehe ya kuanza<input name="start_date" type="date" required defaultValue={new Date().toISOString().slice(0,10)} className={field} /></label>
          <label className={label}>Muda (miezi)<input name="months" type="number" min="1" required defaultValue="12" className={field} /></label>
          <label className={label}>Kodi ya mwezi<input name="rent" type="number" min="0" required value={rent} onChange={e => setRent(e.target.value)} className={field} /></label>
          <label className={label}>Amana<input name="deposit" type="number" min="0" defaultValue="0" className={field} /></label>
          <label className={label}>Siku ya malipo<input name="billing_day" type="number" min="1" max="28" defaultValue="5" className={field} /></label>
          <label className={label}>Kodi iliyolipwa<input name="amount" type="number" min="1" required className={field} /></label>
        </div>
        <label className={label}>Tarehe ya malipo<input name="paid_on" type="date" required defaultValue={new Date().toISOString().slice(0,10)} className={field} /></label>
        <label className={label}>Njia ya malipo<select name="method" className={field}><option value="mpesa">M-Pesa</option><option value="tigopesa">Tigo Pesa</option><option value="airtelmoney">Airtel Money</option><option value="bank">Benki</option><option value="cash">Taslimu</option></select></label>
        <label className={label}>Namba ya kumbukumbu (si lazima)<input name="reference" className={field} /></label>
        <label className={label}>Masharti ya mkataba (si lazima)<textarea name="terms" rows={4} className={field} /></label>
        <div className="flex gap-3"><button type="button" onClick={() => setStep(1)} className="rounded-xl border border-line px-5 py-3.5 text-base font-semibold">Rudi</button><button disabled={busy || !rooms.length} className={button}>{busy ? 'Inahifadhi...' : 'Hifadhi malipo na endelea'}</button></div>
      </form>
      {!rooms.length && <p className="mt-3 text-sm text-danger">Hakuna chumba kilichopatikana. Rudi kwenye hatua ya nyumba na uhakikishe vyumba vimeundwa.</p>}
    </section>}

    {step === 3 && <section className="rounded-2xl bg-white p-5 shadow-card">
      <h2 className="mb-2 text-xl font-bold">Hatua ya 4: Kagua mkataba</h2>
      <p className="mb-4 text-base leading-6 text-muted">Taarifa zimehifadhiwa. Kagua kabla ya kusaini.</p>
      <div className="space-y-3 rounded-xl bg-neutral/60 p-4 text-base">
        <p><strong>Nyumba:</strong> {buildingName}</p><p><strong>Anuani:</strong> {buildingAddress || '—'}</p><p><strong>Mpangaji:</strong> {tenantName}</p>
        <p><strong>Chumba:</strong> {rooms.find(r => r.id === selectedRoom)?.code ?? '—'}</p>
        <p><strong>Kodi iliyorekodiwa:</strong> TSh {Number(paymentAmount || 0).toLocaleString('en-US')}</p>
        <p><strong>Namba ya mkataba:</strong> MF-{leaseId.replace(/-/g, '').slice(0, 6).toUpperCase()}</p>
      </div>
      <p className="mt-4 rounded-xl bg-accent-soft p-4 text-sm leading-6 text-accent-text">Saini ya mwenye nyumba itahifadhiwa hapa. Baada ya hapo pakua PDF au mtumie mpangaji kupitia WhatsApp pamoja na kiungo salama cha kusaini. Mpangaji hahitaji akaunti.</p>
      <button onClick={() => setStep(4)} className={`${button} mt-4`}>Endelea kwenye saini</button>
    </section>}

    {step === 4 && <section className="rounded-2xl bg-white p-5 shadow-card">
      <h2 className="mb-2 text-xl font-bold">Hatua ya 5: Saini za mkataba</h2>
      <p className="mb-4 text-base leading-6 text-muted">Mwenye nyumba asaini kwa kidole kwenye sehemu hii.</p>
      <SignaturePad leaseId={leaseId} />
      <div className="mt-5 border-t border-line pt-5">
        <p className="mb-3 text-base font-semibold">Mkataba wa PDF na saini ya mpangaji</p>
        <button disabled={busy} onClick={async () => {
          setBusy(true); setError('');
          try { const data = new FormData(); data.set('lease_id', leaseId); const result = await createWhatsAppSigningLink(data); setSignUrl(result.url); }
          catch (e: any) { setError(e?.message || 'Imeshindikana kutengeneza kiungo cha saini.'); }
          finally { setBusy(false); }
        }} className={button}>{busy ? 'Inatengeneza kiungo...' : 'Tengeneza kiungo cha saini ya mpangaji'}</button>
        {signUrl && <a target="_blank" rel="noreferrer" href={`/api/leases/${leaseId}/contract`} className="mt-3 block rounded-xl border border-line bg-white px-4 py-4 text-center text-base font-bold text-primary">Pakua mkataba wa PDF</a>}
        {signUrl && <a target="_blank" rel="noreferrer" href={`https://wa.me/${tenantPhone.replace(/[^0-9]/g, '').replace(/^0/, '255')}?text=${encodeURIComponent(`Habari ${tenantName}, nimekukutumia mkataba wako wa upangaji. Fungua PDF hapa: ${window.location.origin}/api/leases/${leaseId}/contract . Baada ya kuusoma, weka saini yako ya kidijitali hapa: ${signUrl}. Huhitaji kufungua akaunti.`)}`} className="mt-3 block rounded-xl bg-[#128C4A] px-4 py-4 text-center text-base font-bold text-white">Tuma PDF na kiungo cha kusaini kwa WhatsApp</a>}
        {signUrl && <p className="mt-3 break-all rounded-xl bg-neutral p-3 text-sm">Kiungo cha kusaini: {signUrl}</p>}
      </div>
      <p className="mt-4 rounded-xl bg-accent-soft p-4 text-sm leading-6 text-accent-text">Mkataba utaanza kutumika baada ya saini za pande zote mbili. Risiti itapatikana baada ya uthibitisho wa saini zote.</p>
    </section>}

    {error && <p role="alert" className="rounded-xl bg-danger-soft p-4 text-base font-medium text-danger">{error}</p>}
  </div>;
}
