import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  if (code) {
    const { error } = await createClient().auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(new URL('/login?error=' + encodeURIComponent('Uthibitisho wa email haujakamilika. Jaribu tena.'), url.origin));
  }
  // Email imethibitishwa: mwenye nyumba aanze kwa kusajili nyumba yake.
  return NextResponse.redirect(new URL('/workflow?welcome=1', url.origin));
}
