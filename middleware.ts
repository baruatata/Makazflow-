import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC = ['/login', '/register', '/auth'];

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: Array<{ name: string; value: string; options?: any }>) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      }
    }
  });

  const { data: { user } } = await supabase.auth.getUser();
  const path = req.nextUrl.pathname;
  const isPublic = PUBLIC.some((p) => path.startsWith(p));

  if (!user && !isPublic) return NextResponse.redirect(new URL('/login', req.url));
  if (user && (path === '/login' || path === '/register')) return NextResponse.redirect(new URL('/', req.url));

  // Admin na wapangaji hawahitaji kifurushi cha shirika.
  // Kwa mmiliki/meneja, ruhusa hutolewa tu ikiwa shirika na kifurushi hai vipo.
  if (user && !path.startsWith('/subscription') && !path.startsWith('/auth')) {
    const { data: profile } = await supabase.from('profiles')
      .select('org_id,role').eq('id', user.id).maybeSingle();

    if (profile && ['owner', 'manager'].includes(profile.role)) {
      if (!profile.org_id) return NextResponse.redirect(new URL('/subscription', req.url));

      const { data: subscription, error } = await supabase.from('org_subscriptions')
        .select('ends_at,status').eq('org_id', profile.org_id).maybeSingle();

      const valid = !error && subscription?.status === 'active' &&
        Boolean(subscription.ends_at) && new Date(subscription.ends_at).getTime() > Date.now();

      if (!valid) return NextResponse.redirect(new URL('/subscription', req.url));
    }
  }

  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|webmanifest)$).*)']
};
