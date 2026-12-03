'use client';

import { useState, useTransition, type FormEvent, type ReactNode } from 'react';
import { requestSubscription } from '@/app/actions';

export function SubscriptionRequestForm({
  packageId,
  className,
  buttonClassName,
  children
}: {
  packageId: string;
  className?: string;
  buttonClassName?: string;
  children: ReactNode;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    data.set('package_id', packageId);
    setMessage(null);
    setIsError(false);
    startTransition(async () => {
      try {
        await requestSubscription(data);
        setMessage('Ombi lako la kifurushi limetumwa kwa Admin kikamilifu. Tafadhali subiri Admin athibitishe malipo yako. Kifurushi kitaanza baada ya kuthibitishwa.');
      } catch (error) {
        setIsError(true);
        setMessage(error instanceof Error ? error.message : 'Imeshindikana kutuma ombi. Tafadhali jaribu tena.');
      }
    });
  }

  return (
    <>
      <form action={undefined} onSubmit={submit} className={className}>
        <input type="hidden" name="package_id" value={packageId} />
        {children}
        <button disabled={pending} className={`w-full rounded-xl px-4 py-3 text-sm font-bold text-white transition disabled:cursor-wait disabled:opacity-60 ${buttonClassName ?? "bg-[#176B45] hover:bg-[#125638]"}`}>
          {pending ? 'Inatuma ombi...' : 'Chagua kifurushi'}
        </button>
      </form>
      {message && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-labelledby="subscription-result-title">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl">
            <div className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full text-2xl ${isError ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
              {isError ? '!' : '✓'}
            </div>
            <h2 id="subscription-result-title" className="text-lg font-extrabold text-[#14271F]">
              {isError ? 'Ombi halijatumwa' : 'Ombi limetumwa'}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#50645A]">{message}</p>
            <button type="button" onClick={() => setMessage(null)} className="mt-5 w-full rounded-xl bg-[#176B45] px-4 py-3 text-sm font-bold text-white">
              Sawa
            </button>
          </div>
        </div>
      )}
    </>
  );
}
