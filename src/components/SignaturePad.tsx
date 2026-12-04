'use client';
import { useRef, useState, useTransition } from 'react';
import { signLease } from '@/app/actions';

export default function SignaturePad({ leaseId }: { leaseId: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasInk, setHasInk] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [savedSignature, setSavedSignature] = useState('');
  const [pending, startTransition] = useTransition();

  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * canvas.width / rect.width,
      y: (e.clientY - rect.top) * canvas.height / rect.height
    };
  }

  function start(e: React.PointerEvent<HTMLCanvasElement>) {
    e.preventDefault();
    const canvas = canvasRef.current!;
    canvas.setPointerCapture(e.pointerId);
    const p = point(e);
    const ctx = canvas.getContext('2d')!;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = '#13201B';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    drawing.current = true;
    setHasInk(true);
    setError('');
  }

  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    e.preventDefault();
    const p = point(e);
    const ctx = canvasRef.current!.getContext('2d')!;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#13201B';
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  function stop(e?: React.PointerEvent<HTMLCanvasElement>) {
    drawing.current = false;
    if (e && canvasRef.current?.hasPointerCapture(e.pointerId)) {
      canvasRef.current.releasePointerCapture(e.pointerId);
    }
  }

  function clear() {
    const canvas = canvasRef.current!;
    canvas.getContext('2d')!.clearRect(0, 0, canvas.width, canvas.height);
    setHasInk(false);
    setError('');
    setSaved(false);
    setSavedSignature('');
  }

  function submit() {
    if (!hasInk || !canvasRef.current) {
      setError('Tafadhali saini kwa kidole gumba ndani ya kisanduku kwanza.');
      return;
    }
    const form = new FormData();
    form.set('id', leaseId);
    const signatureImage = canvasRef.current.toDataURL('image/png');
    setSavedSignature(signatureImage);
    form.set('signature', signatureImage);
    setError('');
    startTransition(async () => {
      try {
        await signLease(form);
        setSaved(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Imeshindikana kuhifadhi saini. Jaribu tena.');
      }
    });
  }

  if (saved) {
    return <div className="mt-4 rounded-2xl bg-success-soft p-4 text-center">
      <p className="font-semibold text-success">Saini imehifadhiwa kikamilifu.</p>
      {savedSignature && <img src={savedSignature} alt="Saini yako ya kidole gumba" className="mx-auto mt-3 h-20 w-full max-w-xs rounded-xl border border-line bg-white object-contain" />}
      <p className="mt-1 text-sm text-muted">Saini yako imeongezwa kwenye mkataba. Mkataba utakamilika baada ya pande zote mbili kusaini.</p>
      <div className="mt-3 grid gap-2"><a href={"/api/leases/" + leaseId + "/contract"} className="rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold">Fungua mkataba</a><a href="/portal/payments" className="rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white">Fungua risiti na malipo</a></div>
    </div>;
  }

  return (
    <div className="mt-4 flex flex-col gap-3">
      <div className="overflow-hidden rounded-2xl border border-line bg-white p-2">
        <p className="px-2 py-2 text-sm font-semibold text-ink">Saini kwa kidole gumba hapa</p>
        <canvas
          ref={canvasRef}
          width={900}
          height={300}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={stop}
          onPointerCancel={stop}
          style={{ width: '100%', height: 190, touchAction: 'none', display: 'block', userSelect: 'none' }}
          className="rounded-xl bg-white"
          aria-label="Sehemu ya kusaini mkataba kwa kidole gumba"
        />
        <p className="px-2 py-1 text-xs text-muted">Tumia kidole gumba au kalamu ya simu. Unaweza kufuta na kuanza upya.</p>
      </div>
      {error && <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={clear} disabled={pending} className="rounded-xl border border-line py-3 text-sm font-semibold disabled:opacity-50">Futa saini</button>
        <button type="button" onClick={submit} disabled={!hasInk || pending} className="rounded-xl bg-primary py-3 text-sm font-semibold text-white disabled:opacity-40">
          {pending ? 'Inahifadhi...' : 'Hifadhi saini'}
        </button>
      </div>
    </div>
  );
}
