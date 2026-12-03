import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function requireProfile() {
  const sb = createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/login');
  const { data: profile } = await sb.from('profiles').select('*').eq('id', user.id).single();
  if (!profile) redirect('/login');
  return { sb, user, profile: profile as any };
}

export const isStaff = (role: string) => role === 'owner' || role === 'manager';

export async function requireStaff() {
  const c = await requireProfile();
  if (!isStaff(c.profile.role)) redirect('/');

  // Ukaguzi wa upande wa seva ni wa lazima: hata kama middleware haikukimbia,
  // hakuna hatua ya kazi inayopatikana bila kifurushi hai kilichoidhinishwa.
  if (!c.profile.org_id) redirect('/subscription');

  const { data: subscription, error } = await c.sb.from('org_subscriptions')
    .select('status,ends_at').eq('org_id', c.profile.org_id).maybeSingle();

  const valid = !error && subscription?.status === 'active' &&
    Boolean(subscription.ends_at) && new Date(subscription.ends_at).getTime() > Date.now();

  if (!valid) redirect('/subscription');
  return c;
}
