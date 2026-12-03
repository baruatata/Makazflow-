'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type Provider = 'google' | 'facebook';

export default function SocialAuthButtons({ mode = 'login' }: { mode?: 'login' | 'register' }) {
  const [loading, setLoading] = useState<Provider | null>(null);
  const [error, setError] = useState('');

  async function continueWith(provider: Provider) {
    setError('');
    setLoading(provider);
    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` }
    });
    if (authError) {
      setError(authError.message);
      setLoading(null);
    }
  }

  const action = mode === 'register' ? 'Jisajili' : 'Ingia';

  return (
    <div className="mt-5">
      <div className="relative mb-4 flex items-center">
        <div className="h-px flex-1 bg-[#E5ECE7]" />
        <span className="px-3 text-xs font-medium text-[#718078]">Au {action.toLowerCase()} kwa</span>
        <div className="h-px flex-1 bg-[#E5ECE7]" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => continueWith('google')} disabled={loading !== null}
          className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-[#DDE7E0] bg-white px-3 py-3 text-sm font-semibold text-[#24352D] transition hover:bg-[#F8FBF9] disabled:opacity-60">
          <svg viewBox="0 0 48 48" aria-hidden="true" className="h-5 w-5">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 5)"/>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.43 37.96 46.98 31.8 46.98 24.55Z"/>
            <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.95 23.95 0 0 0 0 21.56l7.98-6.19Z" transform="translate(0 0)"/>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/>
          </svg>
          {loading === 'google' ? 'Inasubiri...' : 'Google'}
        </button>
        <button type="button" onClick={() => continueWith('facebook')} disabled={loading !== null}
          className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-[#DDE7E0] bg-white px-3 py-3 text-sm font-semibold text-[#24352D] transition hover:bg-[#F8FBF9] disabled:opacity-60">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
            <path fill="#1877F2" d="M24 12a12 12 0 1 0-13.875 11.85v-8.38H7.08V12h3.045V9.356c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.234 2.686.234v2.953h-1.513c-1.49 0-1.955.925-1.955 1.874V12h3.328l-.532 3.47h-2.796v8.38A12.002 12.002 0 0 0 24 12Z"/>
          </svg>
          {loading === 'facebook' ? 'Inasubiri...' : 'Facebook'}
        </button>
      </div>
      {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</p>}
    </div>
  );
}
