'use client';
import { useRef,useState } from 'react';
import { signLeaseByWhatsAppLink } from '@/app/actions';

export default function PublicLeaseSignature({token}:{token:string}){
 const ref=useRef<HTMLCanvasElement>(null);const [ink,setInk]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [done,setDone]=useState(false);const drawing=useRef(false);
 function point(e:React.PointerEvent<HTMLCanvasElement>){const c=ref.current!;const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height};}
 function start(e:React.PointerEvent<HTMLCanvasElement>){e.preventDefault();const c=ref.current!;c.setPointerCapture(e.pointerId);const p=point(e);c.getContext('2d')!.beginPath();c.getContext('2d')!.moveTo(p.x,p.y);drawing.current=true;}
 function move(e:React.PointerEvent<HTMLCanvasElement>){if(!drawing.current)return;e.preventDefault();const p=point(e);const x=ref.current!.getContext('2d')!;x.lineWidth=3.5;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#13201B';x.lineTo(p.x,p.y);x.stroke();setInk(true);}
 function clear(){ref.current!.getContext('2d')!.clearRect(0,0,900,300);setInk(false);setError('');}
 async function submit(){if(!ink){setError('Weka saini yako kwanza.');return;}setBusy(true);setError('');try{const f=new FormData();f.set('token',token);f.set('signature',ref.current!.toDataURL('image/png'));await signLeaseByWhatsAppLink(f);setDone(true);}catch(e:any){setError(e?.message||'Imeshindikana kuhifadhi saini.');}finally{setBusy(false);}}
 if(done)return <div className="rounded-2xl bg-success-soft p-5 text-center"><h2 className="text-lg font-bold text-success">Saini imehifadhiwa</h2><p className="mt-2 text-sm">Asante. Mwenye nyumba akishasaini pia, mkataba utaanza kutumika na risiti itatolewa kulingana na malipo yaliyorekodiwa.</p></div>;
 return <div className="mt-5 flex flex-col gap-3"><div className="rounded-2xl border border-line bg-white p-2"><p className="px-2 py-1 text-xs text-muted">Saini hapa kwa kidole au kalamu ya simu</p><canvas ref={ref} width={900} height={300} onPointerDown={start} onPointerMove={move} onPointerUp={()=>drawing.current=false} onPointerCancel={()=>drawing.current=false} style={{width:'100%',height:150,touchAction:'none',display:'block'}} className="rounded-xl bg-white" /></div>{error&&<p className="text-sm text-danger">{error}</p>}<div className="grid grid-cols-2 gap-2"><button onClick={clear} type="button" className="rounded-xl border border-line py-3 text-sm font-semibold">Futa saini</button><button onClick={submit} disabled={!ink||busy} className="rounded-xl bg-primary py-3 text-sm font-semibold text-white disabled:opacity-40">{busy?'Inahifadhi...':'Saini mkataba'}</button></div></div>;
}
