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
  return c;
}
