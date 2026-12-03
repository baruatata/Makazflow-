'use client';
import { useRef, useState } from 'react';
import { signLease } from '@/app/actions';

export default function SignaturePad({ leaseId }: { leaseId: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasInk, setHasInk] = useState(false);
  const [error, setError] = useState('');
  const drawing = useRef(false);

  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * canvas.width / rect.width,
             y: (e.clientY - rect.top) * canvas.height / rect.height };
  }
  function start(e: React.PointerEvent<HTMLCanvasElement>) {
    e.preventDefault();
    const canvas = canvasRef.current!;
    canvas.setPointerCapture(e.pointerId);
    const p = point(e);
    const ctx = canvas.getContext('2d')!;
    ctx.beginPath(); ctx.moveTo(p.x,p.y);
    drawing.current = true;
  }
  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    e.preventDefault();
    const p = point(e); const ctx = canvasRef.current!.getContext('2d')!;
    ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#13201B'; ctx.lineTo(p.x,p.y); ctx.stroke();
    setHasInk(true);
  }
  function stop() { drawing.current = false; }
  function clear() {
    const canvas = canvasRef.current!;
    canvas.getContext('2d')!.clearRect(0,0,canvas.width,canvas.height);
    setHasInk(false); setError('');
  }
  async function submit(form: FormData) {
    const canvas = canvasRef.current!;
    if (!hasInk) { setError('Tafadhali weka saini yako kwanza.'); return; }
    form.set('signature', canvas.toDataURL('image/png'));
    await signLease(form);
  }
  return (
    <form action={submit} className="mt-4 flex flex-col gap-3">
      <input type="hidden" name="id" value={leaseId} />
      <div className="rounded-2xl border border-line bg-white p-2">
        <p className="px-2 py-1 text-xs text-muted">Chora saini yako hapa kwa kidole au kalamu ya simu</p>
        <canvas ref={canvasRef} width={900} height={300}
          onPointerDown={start} onPointerMove={move} onPointerUp={stop}
          onPointerCancel={stop} onPointerLeave={stop}
          style={{ width:'100%', height:150, touchAction:'none', display:'block' }}
          className="rounded-xl bg-white" aria-label="Sehemu ya kusaini mkataba" />
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={clear} className="rounded-xl border border-line py-3 text-sm font-semibold">Futa saini</button>
        <button type="submit" disabled={!hasInk} className="rounded-xl bg-primary py-3 text-sm font-semibold text-white disabled:opacity-40">Hifadhi saini</button>
      </div>
    </form>
  );
}