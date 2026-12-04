'use client';
import { useRef, useState, useTransition } from 'react';
import { signLeaseByWhatsAppLink } from '@/app/actions';

export default function PublicLeaseSignature({ token }: { token: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [ink, setInk] = useState(false);
  const [busy, startTransition] = useTransition();
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [savedSignature, setSavedSignature] = useState('');

  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const c = ref.current!;
    const r = c.getBoundingClientRect();
    return { x: (e.clientX - r.left) * c.width / r.width, y: (e.clientY - r.top) * c.height / r.height };
  }
  function start(e: React.PointerEvent<HTMLCanvasElement>) {
    e.preventDefault();
    const c = ref.current!;
    c.setPointerCapture(e.pointerId);
    const p = point(e);
    const ctx = c.getContext('2d')!;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = '#13201B';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    drawing.current = true;
    setInk(true);
    setError('');
  }
  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    e.preventDefault();
    const p = point(e);
    const ctx = ref.current!.getContext('2d')!;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#13201B';
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  function stop(e?: React.PointerEvent<HTMLCanvasElement>) {
    drawing.current = false;
    if (e && ref.current?.hasPointerCapture(e.pointerId)) ref.current.releasePointerCapture(e.pointerId);
  }
  function clear() {
    ref.current!.getContext('2d')!.clearRect(0, 0, 900, 300);
    setInk(false);
    setError('');
  }
  function submit() {
    if (!ink || !ref.current) { setError('Weka saini yako kwanza.'); return; }
    const form = new FormData();
    form.set('token', token);
    const signatureImage = ref.current.toDataURL('image/png');
    setSavedSignature(signatureImage);
    form.set('signature', signatureImage);
    setError('');
    startTransition(async () => {
      try {
        await signLeaseByWhatsAppLink(form);
        setDone(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Imeshindikana kuhifadhi saini. Jaribu tena.');
      }
    });
  }
  if (done) return <div className="rounded-2xl bg-success-soft p-5 text-center"><h2 className="text-lg font-bold text-success">Saini imehifadhiwa</h2>{savedSignature && <img src={savedSignature} alt="Saini yako ya kidole gumba" className="mx-auto mt-3 h-20 w-full max-w-xs rounded-xl border border-line bg-white object-contain" />}<p className="mt-2 text-sm">Mkataba umekamilika kwa saini za pande zote mbili. Risiti zako zinapatikana moja kwa moja ndani ya akaunti yako.</p><div className="mt-4 grid gap-2"><a href="/portal/payments" className="rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white">Fungua risiti na malipo yangu</a></div></div>;
  return (
    <div className="mt-5 flex flex-col gap-3">
      <div className="overflow-hidden rounded-2xl border border-line bg-white p-2">
        <p className="px-2 py-2 text-sm font-semibold text-ink">Saini kwa kidole gumba hapa</p>
        <canvas ref={ref} width={900} height={300} onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}
          style={{ width: '100%', height: 190, touchAction: 'none', display: 'block', userSelect: 'none' }}
          className="rounded-xl bg-white" aria-label="Sehemu ya kusaini mkataba kwa kidole gumba" />
        <p className="px-2 py-1 text-xs text-muted">Tumia kidole gumba au kalamu ya simu.</p>
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <button onClick={clear} type="button" disabled={busy} className="rounded-xl border border-line py-3 text-sm font-semibold">Futa saini</button>
        <button onClick={submit} type="button" disabled={!ink || busy} className="rounded-xl bg-primary py-3 text-sm font-semibold text-white disabled:opacity-40">{busy ? 'Inahifadhi...' : 'Hifadhi saini'}</button>
      </div>
    </div>
  );
}
