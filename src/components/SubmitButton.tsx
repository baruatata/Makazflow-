'use client';
import { useFormStatus } from 'react-dom';

export default function SubmitButton({ children, variant = 'primary', className = '' }: { children: React.ReactNode; variant?: 'primary' | 'secondary' | 'danger'; className?: string }) {
  const { pending } = useFormStatus();
  const cls = variant === 'primary' ? 'bg-primary text-white' : variant === 'danger' ? 'bg-danger-soft text-danger' : 'border border-line bg-white text-ink';
  return (
    <button type="submit" disabled={pending}
      className={`w-full rounded-2xl px-4 py-3.5 text-[15px] font-semibold disabled:opacity-60 ${cls} ${className}`}>
      {pending ? '…' : children}
    </button>
  );
}
