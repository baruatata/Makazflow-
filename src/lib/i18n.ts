import { cookies } from 'next/headers';

export type Lang = 'sw' | 'en';
// key: [Kiswahili, English]
const D: Record<string, [string, string]> = {
  // nav
  nav_home: ['Mwanzo', 'Home'], nav_buildings: ['Majengo', 'Buildings'], nav_tenants: ['Wapangaji', 'Tenants'],
  nav_rent: ['Kodi', 'Rent'], nav_more: ['Zaidi', 'More'], nav_services: ['Huduma', 'Services'],
  // common
  save: ['Hifadhi', 'Save'], add: ['Ongeza', 'Add'], send: ['Tuma', 'Send'], view_all: ['Ona yote', 'View all'],
  logout: ['Toka', 'Log out'], language: ['Lugha', 'Language'], optional: ['hiari', 'optional'], no_data: ['Hakuna data bado.', 'No data yet.'],
  status: ['Hali', 'Status'], amount: ['Kiasi', 'Amount'], date: ['Tarehe', 'Date'], method: ['Njia ya malipo', 'Payment method'],
  reference: ['Namba ya muamala', 'Transaction reference'], month: ['mwezi', 'month'], days: ['siku', 'days'],
  title: ['Kichwa', 'Title'], message: ['Ujumbe', 'Message'], description: ['Maelezo', 'Description'],
  // auth
  tagline: ['Simamia nyumba zako kwa urahisi', 'Manage your rentals with ease'], login: ['Ingia', 'Log in'], register: ['Jisajili', 'Sign up'],
  create_account: ['Fungua akaunti', 'Create account'], register_hint: ['Mmiliki au kampuni. Wapangaji hualikwa na mwenye nyumba.', 'For owners and companies. Tenants are invited by their landlord.'],
  email: ['Barua pepe', 'Email'], password: ['Nenosiri', 'Password'], phone: ['Simu', 'Phone'], full_name: ['Jina kamili', 'Full name'],
  org_name: ['Jina la kampuni', 'Company name'], account_type: ['Aina ya akaunti', 'Account type'], individual: ['Mmiliki binafsi', 'Individual owner'], company: ['Kampuni / Meneja', 'Company / Manager'],
  no_account: ['Huna akaunti?', "Don't have an account?"], have_account: ['Tayari una akaunti?', 'Already have an account?'],
  check_email: ['Angalia barua pepe yako kuthibitisha akaunti.', 'Check your email to confirm your account.'],
  // dashboard
  hello: ['Habari', 'Hello'], welcome: ['Karibu', 'Welcome'], rent_collected: ['Kodi iliyokusanywa', 'Rent collected'], debts: ['Madeni', 'Debts'],
  buildings: ['Majengo', 'Buildings'], rooms: ['Vyumba', 'Rooms'], room: ['Chumba', 'Room'], rented: ['Vimepangishwa', 'Rented'], vacant: ['Vyumba wazi', 'Vacant rooms'],
  tenants: ['Wapangaji', 'Tenants'], expiring: ['Mikataba inayokaribia kuisha', 'Leases expiring soon'], record_payment: ['Rekodi malipo', 'Record payment'],
  // buildings
  add_building: ['Ongeza jengo', 'Add building'], building_name: ['Jina la jengo', 'Building name'], address: ['Anwani / Mahali', 'Address'], city: ['Mji', 'City'],
  building_kind: ['Aina ya jengo', 'Building type'], room_prefix: ['Herufi ya vyumba', 'Room prefix'], room_count: ['Idadi ya vyumba', 'Number of rooms'],
  rent: ['Kodi (TSh)', 'Rent (TSh)'], deposit: ['Amana (TSh)', 'Deposit (TSh)'], rooms_autogen: ['Vyumba vitatengenezwa kiotomatiki (A1, A2…). Unaweza kubadilisha kila chumba baadaye.', 'Rooms are auto-generated (A1, A2…). You can edit each room later.'],
  add_room: ['Ongeza chumba', 'Add room'], room_code: ['Namba ya chumba', 'Room code'],
  // tenants
  add_tenant: ['Sajili mpangaji', 'Register tenant'], id_number: ['Namba ya kitambulisho', 'ID number'], emergency: ['Mawasiliano ya dharura', 'Emergency contact'],
  tenant_email_hint: ['Mpangaji akijisajili na barua pepe hii, ataunganishwa na akaunti yake kiotomatiki.', 'When the tenant signs up with this email, they are linked automatically.'],
  no_lease: ['Hana mkataba hai', 'No active lease'], in_debt: ['Anadaiwa', 'In debt'], paid_up: ['Amelipa', 'Paid up'],
  // leases
  leases: ['Mikataba', 'Leases'], new_lease: ['Mkataba mpya', 'New lease'], create_lease: ['Tengeneza mkataba', 'Create lease'], contract: ['Mkataba', 'Contract'],
  tenant: ['Mpangaji', 'Tenant'], landlord: ['Mwenye nyumba', 'Landlord'], start_date: ['Tarehe ya kuanza', 'Start date'], months: ['Muda (miezi)', 'Duration (months)'],
  billing_day: ['Siku ya kulipa', 'Billing day'], terms: ['Masharti', 'Terms'], terms_placeholder: ['Masharti ya ziada (hiari)', 'Additional terms (optional)'],
  period: ['Muda', 'Period'], signatures: ['Sahihi', 'Signatures'], signed: ['Imesainiwa', 'Signed'], awaiting: ['Inasubiri', 'Awaiting'],
  sign_contract: ['Saini mkataba', 'Sign contract'], download_pdf: ['Pakua PDF', 'Download PDF'], end_lease: ['Maliza mkataba', 'End lease'], contract_ends: ['Mkataba unaisha', 'Lease ends'],
  legal_notice: ['Mikataba na njia ya kusaini vikaguliwe kisheria kabla ya matumizi rasmi.', 'Contracts and the signing method must be legally reviewed before official use.'],
  draft: ['Rasimu', 'Draft'], pending_signature: ['Inasubiri sahihi', 'Pending signature'], active: ['Hai', 'Active'], ended: ['Imeisha', 'Ended'], cancelled: ['Imefutwa', 'Cancelled'],
  // payments
  payments: ['Malipo', 'Payments'], paid: ['Imelipwa', 'Collected'], balance: ['Deni', 'Balance'], confirm: ['Thibitisha', 'Confirm'], confirmed: ['Imethibitishwa', 'Confirmed'],
  pending: ['Inasubiri', 'Pending'], rejected: ['Imekataliwa', 'Rejected'], bank: ['Benki', 'Bank'], cash: ['Pesa taslimu', 'Cash'], no_debts: ['Hakuna madeni.', 'No debts.'],
  confirm_payment: ['Thibitisha malipo', 'Confirm payment'], confirm_payment_hint: ['Thibitisha malipo ya kodi', 'Confirm a rent payment'],
  receipt_auto: ['Risiti ya PDF itatengenezwa kiotomatiki.', 'A PDF receipt is generated automatically.'], receipt: ['Risiti', 'Receipt'], receipts: ['Risiti', 'Receipts'],
  charges: ['Kodi inayodaiwa', 'Rent charges'], payment_history: ['Historia ya malipo', 'Payment history'],
  // maintenance
  maintenance: ['Matengenezo', 'Maintenance'], new_request: ['Omba matengenezo', 'Request maintenance'], request_service: ['Omba huduma', 'Request'],
  category: ['Aina ya tatizo', 'Category'], describe_issue: ['Eleza tatizo kwa ufupi…', 'Briefly describe the issue…'], photos: ['Picha', 'Photos'], priority: ['Uharaka', 'Priority'],
  water: ['Maji', 'Water'], electricity: ['Umeme', 'Electricity'], door_window: ['Mlango / Dirisha', 'Door / Window'], bathroom: ['Choo / Bafu', 'Bathroom'], other: ['Nyingine', 'Other'],
  normal: ['Kawaida', 'Normal'], urgent: ['Haraka', 'Urgent'], emergency_p: ['Dharura', 'Emergency'],
  // reports & notifications
  reports: ['Ripoti', 'Reports'], income: ['Mapato', 'Income'], download_report: ['Pakua ripoti', 'Download report'],
  notifications: ['Taarifa', 'Notifications'], mark_read: ['Weka zote kuwa zimesomwa', 'Mark all as read'], announcement: ['Tangazo kwa wapangaji', 'Announcement to tenants'],
  announcement_hint: ['Litatumwa kwa wapangaji wote wenye akaunti', 'Sent to all tenants with an account']
};

export const getLang = (): Lang => (cookies().get('lang')?.value === 'en' ? 'en' : 'sw');
export async function getT() {
  const i = getLang() === 'sw' ? 0 : 1;
  return (k: string) => D[k]?.[i] ?? k;
}
