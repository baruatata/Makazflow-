'use server';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireProfile, requireStaff } from '@/lib/auth';
import { addMonths } from '@/lib/format';

const s = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const n = (f: FormData, k: string) => Number(String(f.get(k) ?? '0').replace(/,/g, '')) || 0;
const fail = (e: { message: string } | null) => { if (e) throw new Error(e.message); };

/* ---------- Auth ---------- */
export async function login(f: FormData) {
  const sb = createClient();
  const { error } = await sb.auth.signInWithPassword({ email: s(f, 'email'), password: s(f, 'password') });
  if (error) redirect('/login?error=' + encodeURIComponent(error.message));
  redirect('/');
}
export async function register(f: FormData) {
  const sb = createClient();
  const requestHeaders = headers();
  const host = requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host');
  const protocol = requestHeaders.get('x-forwarded-proto') ?? 'https';
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const siteOrigin = host
    ? `${protocol}://${host}`
    : configuredSiteUrl && !/localhost|127\\.0\\.0\\.1/i.test(configuredSiteUrl)
      ? configuredSiteUrl
      : 'https://makaziflow.vercel.app';
  const { error } = await sb.auth.signUp({
    email: s(f, 'email'), password: s(f, 'password'),
    options: {
      emailRedirectTo: `${siteOrigin}/auth/callback`,
      data: { full_name: s(f, 'full_name'), phone: s(f, 'phone'), org_name: s(f, 'org_name'), org_type: s(f, 'org_type') }
    }
  });
  if (error) redirect('/register?error=' + encodeURIComponent(error.message));
  redirect('/login?msg=check_email');
}
export async function logout() {
  await createClient().auth.signOut();
  redirect('/login');
}
export async function setLang(f: FormData) {
  cookies().set('lang', s(f, 'lang') === 'en' ? 'en' : 'sw', { path: '/', maxAge: 31536000 });
  revalidatePath('/', 'layout');
}

/* ---------- Majengo & vyumba ---------- */
export async function createBuilding(f: FormData) {
  const { sb, profile } = await requireStaff();
  const { data: b, error } = await sb.from('buildings').insert({
    org_id: profile.org_id, name: s(f, 'name'), address: s(f, 'address'), city: s(f, 'city'), kind: s(f, 'kind')
  }).select('id').single();
  fail(error);
  const count = Math.min(Math.max(Math.floor(n(f, 'room_count')), 0), 300);
  const prefix = s(f, 'prefix').toUpperCase();
  if (count > 0) {
    const rooms = Array.from({ length: count }, (_, i) => ({
      org_id: profile.org_id, building_id: b!.id, code: `${prefix}${i + 1}`, rent_amount: n(f, 'rent'), deposit_amount: n(f, 'deposit')
    }));
    fail((await sb.from('rooms').insert(rooms)).error);
  }
  redirect(`/buildings/${b!.id}`);
}
export async function addRoom(f: FormData) {
  const { sb, profile } = await requireStaff();
  const bid = s(f, 'building_id');
  fail((await sb.from('rooms').insert({
    org_id: profile.org_id, building_id: bid, code: s(f, 'code'), rent_amount: n(f, 'rent'), deposit_amount: n(f, 'deposit'), description: s(f, 'description')
  })).error);
  revalidatePath(`/buildings/${bid}`);
}
export async function updateRoom(f: FormData) {
  const { sb } = await requireStaff();
  const id = s(f, 'id');
  fail((await sb.from('rooms').update({ status: s(f, 'status'), rent_amount: n(f, 'rent') }).eq('id', id)).error);
  revalidatePath('/buildings', 'layout');
}

/* ---------- Wapangaji ---------- */
export async function createTenant(f: FormData) {
  const { sb, profile } = await requireStaff();
  fail((await sb.from('tenants').insert({
    org_id: profile.org_id, full_name: s(f, 'full_name'), phone: s(f, 'phone'), email: s(f, 'email') || null,
    id_number: s(f, 'id_number') || null, emergency_contact: s(f, 'emergency_contact') || null
  })).error);
  redirect('/tenants');
}

/* ---------- Mikataba ---------- */
export async function createLease(f: FormData) {
  const { sb, profile } = await requireStaff();
  const start = s(f, 'start_date');
  const { data, error } = await sb.from('leases').insert({
    org_id: profile.org_id, room_id: s(f, 'room_id'), tenant_id: s(f, 'tenant_id'), start_date: start,
    end_date: addMonths(start, Math.max(1, n(f, 'months'))), rent_amount: n(f, 'rent'), deposit_amount: n(f, 'deposit'),
    billing_day: Math.min(28, Math.max(1, n(f, 'billing_day') || 5)), terms: s(f, 'terms'), status: 'pending_signature', created_by: profile.id
  }).select('id').single();
  fail(error);
  redirect(`/leases/${data!.id}`);
}
export async function signLease(f: FormData) {
  const { sb } = await requireProfile();
  const id = s(f, 'id');
  fail((await sb.rpc('sign_lease', { p_lease: id })).error);
  revalidatePath(`/leases/${id}`); revalidatePath('/portal');
}
export async function endLease(f: FormData) {
  const { sb } = await requireStaff();
  const id = s(f, 'id');
  fail((await sb.from('leases').update({ status: 'ended' }).eq('id', id)).error);
  revalidatePath(`/leases/${id}`);
}

/* ---------- Malipo ---------- */
export async function recordPayment(f: FormData) {
  const { sb, profile } = await requireStaff();
  fail((await sb.from('payments').insert({
    org_id: profile.org_id, lease_id: s(f, 'lease_id'), amount: n(f, 'amount'), paid_on: s(f, 'paid_on'),
    method: s(f, 'method'), reference: s(f, 'reference') || null, status: 'confirmed'
  })).error);
  redirect('/payments');
}
export async function setPaymentStatus(f: FormData) {
  const { sb } = await requireStaff();
  fail((await sb.from('payments').update({ status: s(f, 'status') }).eq('id', s(f, 'id'))).error);
  revalidatePath('/payments');
}

/* ---------- Matengenezo ---------- */
export async function createRequest(f: FormData) {
  const { sb, profile } = await requireProfile();
  if (profile.role !== 'tenant') throw new Error('Mpangaji pekee anaweza kutuma ombi');
  const { data: t } = await sb.from('tenants').select('id').eq('profile_id', profile.id).single();
  const { data: l } = await sb.from('leases').select('room_id').eq('tenant_id', t!.id).eq('status', 'active').limit(1).single();
  if (!l) throw new Error('Huna mkataba hai');
  const paths: string[] = [];
  for (const file of f.getAll('photos')) {
    if (file instanceof File && file.size > 0 && paths.length < 3) {
      const path = `${profile.org_id}/${t!.id}/${crypto.randomUUID()}-${file.name.replace(/[^\w.\-]/g, '_')}`;
      fail((await sb.storage.from('maintenance').upload(path, file, { contentType: file.type })).error);
      paths.push(path);
    }
  }
  fail((await sb.from('maintenance_requests').insert({
    org_id: profile.org_id, room_id: l.room_id, tenant_id: t!.id, category: s(f, 'category'),
    description: s(f, 'description'), priority: s(f, 'priority') || 'normal', photo_paths: paths
  })).error);
  redirect('/requests');
}
export async function setRequestStatus(f: FormData) {
  const { sb } = await requireStaff();
  const status = s(f, 'status');
  fail((await sb.from('maintenance_requests').update({ status, resolved_at: status === 'completed' ? new Date().toISOString() : null }).eq('id', s(f, 'id'))).error);
  revalidatePath('/requests');
}

/* ---------- Taarifa ---------- */
export async function sendAnnouncement(f: FormData) {
  const { sb } = await requireStaff();
  fail((await sb.rpc('send_announcement', { p_title: s(f, 'title'), p_body: s(f, 'body') })).error);
  redirect('/notifications');
}
export async function markAllRead() {
  const { sb, user } = await requireProfile();
  fail((await sb.from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', user.id).is('read_at', null)).error);
  revalidatePath('/', 'layout');
}

/* ---------- Admin ---------- */
export async function toggleSuspend(f: FormData) {
  const { sb, profile } = await requireProfile();
  if (profile.role !== 'admin') throw new Error('Huna ruhusa');
  fail((await sb.from('organizations').update({ suspended: s(f, 'suspended') !== 'true' }).eq('id', s(f, 'id'))).error);
  revalidatePath('/admin');
}
