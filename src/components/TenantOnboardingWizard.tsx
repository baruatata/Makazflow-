'use client';
import { useState } from 'react';
import { wizardCreateTenant, wizardCreateLease, wizardRecordPayment } from '@/app/actions';
import SignaturePad from '@/components/SignaturePad';

type Room = { id: string; code: string; rent_amount: number; building_id: string; building_name: string };
const steps = ['Mpangaji', 'Malipo ya kodi', 'Mkataba', 'Saini', 'Risiti'];

export default function TenantOnboardingWizard({ rooms }: { rooms: Room[] }) {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [tenantId, setTenantId] = useState('');
  const [tenantName, setTenantName] = useState('');
  const [leaseId, setLeaseId] = useState('');
  const [selectedBuilding, setSelectedBuilding] = useState(rooms[0]?.building_id ?? '');
  const [selectedRoom, setSelectedRoom] = useState(rooms[0]?.id ?? '');
  const [rent, setRent] = useState(String(rooms[0]?.rent_amount ?? ''));
  const [paymentDone, setPaymentDone] = useState(false);

  const buildings = Array.from(new Map(rooms.map(room => [room.building_id, room.building_name])).entries())
    .map(([id, name]) => ({ id, name }));
  const availableRooms = rooms.filter(room => room.building_id === selectedBuilding);

  async function run(event: React.FormEvent<HTMLFormElement>, action: (data: FormData) => Promise<any>, done: (result: any, data: FormData) => void) {
    event.preventDefault(); setBusy(true); setError('');
    try { const formData = new FormData(event.currentTarget); const result = await action(formData); done(result, formData); }
    catch (e: any) { setError(e?.message || 'Imeshindikana kuhifadhi taarifa. Tafadhali jaribu tena.'); }
    finally { setBusy(false); }
  }

  return <div className="flex flex-col gap-5">
    <div className="rounded-2xl bg-white p-3 shadow-card">
      <div className="mb-3 flex items-center justify-between gap-1">
        {steps.map((label, i) => <div key={label} className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${i <= step ? 'bg-primary text-white' : 'bg-neutral text-muted'}`}>{i + 1}</div>
          <span className="text-center text-[10px] text-muted">{label}</span>
        </div>)}
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-neutral"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
    </div>

    {step === 0 && <section className="rounded-2xl bg-white p-4 shadow-card">
      <h2 className="mb-1 text-lg font-bold">Hatua ya 1: Sajili mpangaji</h2>
      <p className="mb-4 text-sm text-muted">Weka taarifa za mpangaji. Mfumo utaendelea na hatua inayofuata bila kusajili nyumba tena.</p>
      <form className="flex flex-col gap-3" onSubmit={e => run(e, wizardCreateTenant, (r, data) => { setTenantId(r.tenantId); setTenantName(String(data.get('full_name') || '')); setStep(1); })}>
        <label className="text-xs text-muted">Jina kamili<input name="full_name" required className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm" /></label>
        <label className="text-xs text-muted">Namba ya simu<input name="phone" type="tel" required className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm" /></label>
        <label className="text-xs text-muted">Barua pepe (si lazima)<input name="email" type="email" className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm" /></label>
        <label className="text-xs text-muted">Namba ya kitambulisho<input name="id_number" className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm" /></label>
        <label className="text-xs text-muted">Mawasiliano ya dharura<input name="emergency_contact" className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm" /></label>
        <button disabled={busy} className="rounded-xl bg-primary py-3 font-semibold text-white disabled:opacity-50">{busy ? 'Inahifadhi...' : 'Hifadhi na endelea'}</button>
      </form>
    </section>}

    {step === 1 && <section className="rounded-2xl bg-white p-4 shadow-card">
      <h2 className="mb-1 text-lg font-bold">Hatua ya 2: Chagua nyumba na chumba</h2>
      <p className="mb-4 text-sm text-muted">Mpangaji: {tenantName}. Chagua jengo na chumba kilichosajiliwa tayari. Huhitaji kusajili nyumba tena.</p>
      {rooms.length > 0 ? <form className="flex flex-col gap-3" onSubmit={e => run(e, async data => { const lease = await wizardCreateLease(data); const pay = new FormData(); pay.set('lease_id', lease.leaseId); pay.set('amount', String(data.get('amount'))); pay.set('payment_type', 'rent'); pay.set('paid_on', String(data.get('paid_on'))); pay.set('method', String(data.get('method'))); pay.set('reference', String(data.get('reference') || '')); await wizardRecordPayment(pay); return lease; }, r => { setLeaseId(r.leaseId); setPaymentDone(true); setStep(2); })}>
        <input type="hidden" name="tenant_id" value={tenantId} />
        <label className="text-xs text-muted">Nyumba / Jengo<select value={selectedBuilding} required onChange={e => { const buildingId = e.target.value; const nextRoom = rooms.find(room => room.building_id === buildingId); setSelectedBuilding(buildingId); setSelectedRoom(nextRoom?.id ?? ''); setRent(String(nextRoom?.rent_amount ?? '')); }} className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm">{buildings.map(building => <option key={building.id} value={building.id}>{building.name}</option>)}</select></label>
        <label className="text-xs text-muted">Chumba<select name="room_id" required value={selectedRoom} onChange={e => { setSelectedRoom(e.target.value); const room = availableRooms.find(x => x.id === e.target.value); if (room) setRent(String(room.rent_amount)); }} className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm">{availableRooms.map(room => <option key={room.id} value={room.id}>{room.code}</option>)}</select></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-muted">Tarehe ya kuanza<input name="start_date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm" /></label>
          <label className="text-xs text-muted">Muda (miezi)<input name="months" type="number" min="1" required defaultValue="12" className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm" /></label>
          <label className="text-xs text-muted">Kodi ya mwezi (TSh)<input name="rent" type="number" min="0" required value={rent} onChange={e=>setRent(e.target.value)} className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm" /></label>
          <label className="text-xs text-muted">Amana (TSh)<input name="deposit" type="number" min="0" defaultValue="0" className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm" /></label>
          <label className="text-xs text-muted">Siku ya malipo<input name="billing_day" type="number" min="1" max="28" defaultValue="5" className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm" /></label>
          <label className="text-xs text-muted">Kiasi cha kodi kilicholipwa<input name="amount" type="number" min="1" required className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm" /></label>
        </div>
        <label className="text-xs text-muted">Tarehe ya malipo<input name="paid_on" type="date" required defaultValue={new Date().toISOString().slice(0,10)} className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm" /></label>
        <label className="text-xs text-muted">Njia ya malipo<select name="method" className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm"><option value="mpesa">M-Pesa</option><option value="tigopesa">Tigo Pesa</option><option value="airtelmoney">Airtel Money</option><option value="bank">Benki</option><option value="cash">Taslimu</option></select></label>
        <label className="text-xs text-muted">Namba ya kumbukumbu (si lazima)<input name="reference" className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm" /></label>
        <label className="text-xs text-muted">Masharti ya mkataba (si lazima)<textarea name="terms" rows={3} className="mt-1 w-full rounded-xl border border-line px-3 py-3 text-sm" /></label>
        <button disabled={busy || !selectedRoom} className="rounded-xl bg-primary py-3 font-semibold text-white disabled:opacity-50">{busy ? 'Inahifadhi...' : 'Thibitisha malipo na endelea'}</button>
      </form> : <p className="rounded-xl bg-danger-soft p-3 text-sm text-danger">Hakuna nyumba yenye chumba kilicho wazi. Sajili nyumba au ongeza chumba kwanza kwenye sehemu ya Nyumba; kisha rudi hapa kuchagua chumba.</p>}
    </section>}

    {step === 2 && <section className="rounded-2xl bg-white p-4 shadow-card">
      <h2 className="mb-2 text-lg font-bold">Hatua ya 3: Mkataba umeandaliwa</h2>
      <p className="text-sm text-muted">Taarifa za mpangaji na upangaji zimehifadhiwa. Malipo ya kodi yamerekodiwa. Sasa fungua hatua ya kusaini mkataba.</p>
      <div className="mt-4 rounded-xl bg-success-soft p-3 text-sm text-success">Malipo ya kodi yamehifadhiwa. Risiti itatolewa baada ya saini za pande zote mbili.</div>
      <button onClick={()=>setStep(3)} className="mt-4 w-full rounded-xl bg-primary py-3 font-semibold text-white">Endelea kusaini mkataba</button>
    </section>}

    {step === 3 && <section className="rounded-2xl bg-white p-4 shadow-card">
      <h2 className="mb-2 text-lg font-bold">Hatua ya 4: Saini za mkataba</h2>
      <p className="mb-3 text-sm text-muted">Mwenye nyumba asaini hapa kwa kidole. Mpangaji atasaini kupitia akaunti yake ya MakaziFlow; mkataba utaanza baada ya saini zote mbili.</p>
      <SignaturePad leaseId={leaseId} />
      <div className="mt-4 rounded-xl bg-accent-soft p-3 text-sm">Baada ya kuhifadhi saini ya mwenye nyumba, mpangaji atasaini kupitia akaunti yake. Mfumo utatoa risiti baada ya kuthibitisha saini zote mbili. Usihamishe hatua kwa kubonyeza kitufe kabla ya saini kukamilika.</div>
    </section>}

    {step === 4 && <section className="rounded-2xl bg-white p-4 shadow-card">
      <h2 className="mb-2 text-lg font-bold">Hatua ya 5: Risiti</h2>
      <p className="text-sm text-muted">Risiti itatolewa moja kwa moja baada ya mpangaji na mwenye nyumba kusaini mkataba. Mpangaji akishasaini, risiti itaonekana kwenye mfumo.</p>
      <div className="mt-4 rounded-xl bg-accent-soft p-3 text-sm">Mkataba: {leaseId}<br/>Malipo: {paymentDone ? 'Yamehifadhiwa' : 'Yanasubiri'}</div>
    </section>}

    {error && <p className="rounded-xl bg-danger-soft p-3 text-sm text-danger">{error}</p>}
  </div>;
}
