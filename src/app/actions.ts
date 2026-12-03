'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireProfile, requireStaff } from '@/lib/auth';
import { addMonths } from '@/lib/format';
import { sendMakaziEmail } from '@/lib/email';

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
  const siteOrigin = 'https://makaziflow.vercel.app';
  const email = s(f, 'email').toLowerCase();
  const accountType = s(f, 'org_type');
  if (!['individual', 'company'].includes(accountType)) redirect('/register?error=' + encodeURIComponent('Usajili unaruhusiwa kwa mwenye nyumba au kampuni pekee.'));
  if (accountType === 'tenant') {
    const { data: invitedTenant } = await sb.from('tenants').select('id')
      .ilike('email', email).is('profile_id', null).limit(1).maybeSingle();
    if (!invitedTenant) redirect('/register?error=' + encodeURIComponent('Hujapokea mwaliko. Muombe mwenye nyumba akuongeze kwenye wapangaji kwa email hii kwanza.'));
  }
  const { error } = await sb.auth.signUp({
    email, password: s(f, 'password'),
    options: {
      emailRedirectTo: `${siteOrigin}/auth/callback`,
      data: { full_name: s(f, 'full_name'), phone: s(f, 'phone'), org_name: s(f, 'org_name'), org_type: accountType }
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
  const fullName = s(f, 'full_name');
  const email = s(f, 'email').toLowerCase();
  const { data: tenant, error } = await sb.from('tenants').insert({
    org_id: profile.org_id, full_name: fullName, phone: s(f, 'phone'), email: email || null,
    id_number: s(f, 'id_number') || null, emergency_contact: s(f, 'emergency_contact') || null
  }).select('id').single();
  fail(error);
  if (email) await sendMakaziEmail(email, `Karibu MakaziFlow, ${fullName}`, `<p>Habari ${fullName},</p><p>Taarifa zako zimeongezwa kwenye MakaziFlow. Mwenye nyumba akishakutumia mwaliko, unaweza kufungua akaunti yako na kufuatilia mkataba na malipo.</p><p>Asante kutumia MakaziFlow.</p>`);
  redirect(`/leases/new?tenant=${tenant!.id}`);
}


export async function updateTenant(f: FormData) {
  const { sb, profile } = await requireStaff();
  const id = s(f, 'id');
  const email = s(f, 'email').toLowerCase();
  if (!id) throw new Error('Taarifa za mpangaji hazijakamilika');
  const { data: currentTenant, error: currentError } = await sb.from('tenants')
    .select('profile_id,email').eq('id', id).eq('org_id', profile.org_id).single();
  fail(currentError);
  if (currentTenant?.profile_id && (currentTenant.email ?? '').toLowerCase() !== email) {
    throw new Error('Mpangaji tayari ana akaunti. Email ya kuingia ibadilishwe kupitia akaunti yake kwanza; hapa unaweza kurekebisha taarifa nyingine.');
  }
  const { error } = await sb.from('tenants').update({
    full_name: s(f, 'full_name'),
    phone: s(f, 'phone'),
    email: email || null,
    id_number: s(f, 'id_number') || null,
    emergency_contact: s(f, 'emergency_contact') || null
  }).eq('id', id).eq('org_id', profile.org_id);
  fail(error);
  revalidatePath('/tenants');
  redirect('/tenants');
}

export async function deleteTenant(f: FormData) {
  const { sb, profile } = await requireStaff();
  const id = s(f, 'id');
  const { data: tenant, error: readError } = await sb.from('tenants')
    .select('id,profile_id,email').eq('id', id).eq('org_id', profile.org_id).single();
  fail(readError);
  if (!tenant) redirect('/tenants?error=' + encodeURIComponent('Mpangaji hakupatikana.'));
  if (tenant.profile_id) redirect('/tenants?error=' + encodeURIComponent('Mpangaji huyu ana akaunti ya MakaziFlow. Hatuwezi kumfuta moja kwa moja ili kulinda akaunti na taarifa zake.'));
  const [{ count: leases }, { count: requests }] = await Promise.all([
    sb.from('leases').select('id', { count: 'exact', head: true }).eq('tenant_id', id),
    sb.from('maintenance_requests').select('id', { count: 'exact', head: true }).eq('tenant_id', id)
  ]);
  if ((leases ?? 0) > 0 || (requests ?? 0) > 0) {
    redirect('/tenants?error=' + encodeURIComponent('Mpangaji huyu ana historia ya mikataba au maombi ya matengenezo. Hatuwezi kumfuta ili kulinda kumbukumbu za kodi na huduma.'));
  }
  const { error } = await sb.from('tenants').delete().eq('id', id).eq('org_id', profile.org_id);
  if (error) redirect('/tenants?error=' + encodeURIComponent('Imeshindikana kumfuta mpangaji kwa sababu taarifa zake zimeunganishwa na rekodi nyingine. Historia yake imelindwa.'));
  revalidatePath('/tenants');
  redirect('/tenants');
}

/* ---------- Mikataba ---------- */
export async function createLease(f: FormData) {
  const { sb, profile } = await requireStaff();
  const start = s(f, 'start_date');
  const { data, error } = await sb.from('leases').insert({
    org_id: profile.org_id, room_id: s(f, 'room_id'), tenant_id: s(f, 'tenant_id'), start_date: start,
    end_date: addMonths(start, Math.max(1, n(f, 'months'))), rent_amount: n(f, 'rent'), deposit_amount: n(f, 'deposit'),
    billing_day: Math.min(28, Math.max(1, n(f, 'billing_day') || 5)), terms: s(f, 'terms'), status: 'draft', created_by: profile.id
  }).select('id').single();
  fail(error);
  redirect(`/payments/new?lease=${data!.id}&next=contract`);
}
export async function signLease(f: FormData) {
  const { sb } = await requireProfile();
  const id = s(f, 'id');
  const signature = s(f, 'signature');
  if (!signature) throw new Error('Tafadhali weka saini yako kwanza.');
  const { data: signedStatus, error: signError } = await sb.rpc('sign_lease', { p_lease: id, p_signature: signature });
  fail(signError);
  if (signedStatus === 'active') {
    const [{ data: lease }, { data: { user } }] = await Promise.all([
      sb.from('leases').select('tenants(full_name,email),rooms(code,buildings(name))').eq('id', id).single(),
      sb.auth.getUser()
    ]);
    const tenant = (lease as any)?.tenants;
    const room = (lease as any)?.rooms;
    const property = room?.buildings?.name ?? room?.code ?? 'makazi';
    const html = `<p>Mkataba wa ${tenant?.full_name ?? 'mpangaji'} katika ${property} umesainiwa na pande zote mbili.</p><p>Mkataba sasa umeanza kutumika ndani ya MakaziFlow.</p>`;
    const recipients = [tenant?.email, user?.email].filter((v): v is string => Boolean(v));
    await Promise.all([...new Set(recipients)].map(email => sendMakaziEmail(email, 'Mkataba umesainiwa — MakaziFlow', html)));
  }
  revalidatePath(`/leases/${id}`); revalidatePath('/portal'); revalidatePath('/leases');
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
  const leaseId = s(f, 'lease_id');
  const amount = n(f, 'amount');
  fail((await sb.from('payments').insert({
    org_id: profile.org_id, lease_id: leaseId, amount, paid_on: s(f, 'paid_on'),
    payment_type: s(f, 'payment_type') || 'rent', method: s(f, 'method'), reference: s(f, 'reference') || null, status: 'confirmed'
  })).error);
  const { data: lease } = await sb.from('leases').select('tenants(full_name,email)').eq('id', leaseId).single();
  const tenant = (lease as any)?.tenants;
  if (tenant?.email) await sendMakaziEmail(tenant.email, 'Malipo yamethibitishwa — MakaziFlow', `<p>Habari ${tenant.full_name},</p><p>Malipo yako ya TSh ${amount.toLocaleString('en-US')} yamepokelewa na kuthibitishwa.</p><p>Unaweza kuona risiti yako ndani ya MakaziFlow.</p>`);
  revalidatePath(`/leases/${leaseId}`);
  redirect(`/leases/${leaseId}`);
}
export async function setPaymentStatus(f: FormData) {
  const { sb } = await requireStaff();
  const id = s(f, 'id');
  const status = s(f, 'status');
  const { data: previous } = await sb.from('payments').select('status,amount,leases(tenants(full_name,email))').eq('id', id).single();
  fail((await sb.from('payments').update({ status }).eq('id', id)).error);
  const tenant = (previous as any)?.leases?.tenants;
  if (previous && status === 'confirmed' && previous.status !== 'confirmed' && tenant?.email) {
    await sendMakaziEmail(tenant.email, 'Malipo yamethibitishwa — MakaziFlow', `<p>Habari ${tenant.full_name},</p><p>Malipo yako ya TSh ${Number(previous.amount).toLocaleString('en-US')} yamethibitishwa.</p><p>Risiti yako inapatikana ndani ya MakaziFlow.</p>`);
  }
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
      const path = `${profile.org_id}/${t!.id}/${crypto.randomUUID()}-${file.name.replace(/[^\\w.-]/g, '_')}`;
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

/* ---------- Vitendo vya wizard ya ukurasa mmoja ---------- */
export async function wizardCreateTenant(f: FormData) {
  const { sb, profile } = await requireStaff();
  const fullName = s(f, 'full_name');
  const email = s(f, 'email').toLowerCase();
  const { data, error } = await sb.from('tenants').insert({
    org_id: profile.org_id, full_name: fullName, phone: s(f, 'phone'), email: email || null,
    id_number: s(f, 'id_number') || null, emergency_contact: s(f, 'emergency_contact') || null
  }).select('id').single();
  fail(error);
  revalidatePath('/tenants');
  return { tenantId: data!.id };
}
export async function wizardCreateLease(f: FormData) {
  const { sb, profile } = await requireStaff();
  const start = s(f, 'start_date');
  const { data, error } = await sb.from('leases').insert({
    org_id: profile.org_id, room_id: s(f, 'room_id'), tenant_id: s(f, 'tenant_id'), start_date: start,
    end_date: addMonths(start, Math.max(1, n(f, 'months'))), rent_amount: n(f, 'rent'),
    deposit_amount: n(f, 'deposit'), billing_day: Math.min(28, Math.max(1, n(f, 'billing_day') || 5)),
    terms: s(f, 'terms'), status: 'draft', created_by: profile.id
  }).select('id').single();
  fail(error);
  return { leaseId: data!.id };
}
export async function wizardRecordPayment(f: FormData) {
  const { sb, profile } = await requireStaff();
  const leaseId = s(f, 'lease_id'); const amount = n(f, 'amount');
  fail((await sb.from('payments').insert({
    org_id: profile.org_id, lease_id: leaseId, amount, paid_on: s(f, 'paid_on'),
    payment_type: 'rent', method: s(f, 'method'), reference: s(f, 'reference') || null, status: 'confirmed'
  })).error);
  const { data: lease } = await sb.from('leases').select('tenants(full_name,email)').eq('id', leaseId).single();
  const tenant = (lease as any)?.tenants;
  if (tenant?.email) await sendMakaziEmail(tenant.email, 'Malipo yamethibitishwa — MakaziFlow',
    `<p>Habari ${tenant.full_name},</p><p>Malipo yako ya TSh ${amount.toLocaleString('en-US')} yamethibitishwa.</p>`);
  revalidatePath(`/leases/${leaseId}`);
  return { success: true };
}


/* ---------- Kiungo salama cha kusaini kupitia WhatsApp ---------- */
export async function createWhatsAppSigningLink(f: FormData) {
  const { sb } = await requireStaff();
  const leaseId = s(f, 'lease_id');
  const token = `${crypto.randomUUID().replace(/-/g,'')}${crypto.randomUUID().replace(/-/g,'')}`;
  const bytes = new TextEncoder().encode(token);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const tokenHash = Array.from(new Uint8Array(digest)).map(x => x.toString(16).padStart(2,'0')).join('');
  const { error } = await sb.rpc('create_lease_signing_link', { p_lease: leaseId, p_token_hash: tokenHash });
  fail(error);
  return { url: `https://makaziflow.vercel.app/sign/${token}` };
}


export async function signLeaseByWhatsAppLink(f: FormData) {
  const token = s(f, 'token');
  const signature = s(f, 'signature');
  if (!token || !signature) throw new Error('Tafadhali weka saini yako kwanza.');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  const tokenHash = Array.from(new Uint8Array(digest)).map(x => x.toString(16).padStart(2,'0')).join('');
  const sb = createClient();
  const { data, error } = await sb.rpc('sign_lease_with_token', { p_token_hash: tokenHash, p_signature: signature });
  fail(error);
  return { status: data };
}

/* ---------- Usajili wa nyumba ndani ya mchakato mmoja ---------- */
export async function wizardCreateBuilding(f: FormData) {
  const { sb, profile } = await requireStaff();
  const { data: building, error } = await sb.from('buildings').insert({
    org_id: profile.org_id, name: s(f, 'name'), address: s(f, 'address'),
    city: s(f, 'city'), kind: s(f, 'kind')
  }).select('id,name').single();
  fail(error);
  const count = Math.min(Math.max(Math.floor(n(f, 'room_count')), 1), 300);
  const prefix = s(f, 'prefix').toUpperCase();
  const rooms = Array.from({ length: count }, (_, i) => ({
    org_id: profile.org_id, building_id: building!.id,
    code: `${prefix}${i + 1}`, rent_amount: n(f, 'rent'), deposit_amount: n(f, 'deposit')
  }));
  const { data: createdRooms, error: roomError } = await sb.from('rooms').insert(rooms)
    .select('id,code,rent_amount');
  fail(roomError);
  revalidatePath('/buildings');
  revalidatePath('/workflow');
  return { buildingName: building!.name, rooms: (createdRooms ?? []).map(room => ({
    id: room.id, code: room.code, rent_amount: Number(room.rent_amount),
    building_name: building!.name
  })) };
}
