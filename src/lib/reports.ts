import type { SupabaseClient } from '@supabase/supabase-js';

export async function getReport(sb: SupabaseClient) {
  const year = new Date().getFullYear();
  const [pays, bal, rooms, tenants, leases, tn, rm] = await Promise.all([
    sb.from('payments').select('amount,paid_on').eq('status', 'confirmed').eq('payment_type', 'rent').gte('paid_on', `${year}-01-01`),
    sb.from('lease_balances').select('lease_id,tenant_id,room_id,balance,total_paid'),
    sb.from('rooms').select('status'),
    sb.from('tenants').select('id', { count: 'exact', head: true }),
    sb.from('leases').select('id,status,end_date,tenants(full_name),rooms(code)').eq('status', 'active'),
    sb.from('tenants').select('id,full_name'),
    sb.from('rooms').select('id,code')
  ]);
  const months = Array.from({ length: 12 }, (_, i) => ({ month: `${year}-${String(i + 1).padStart(2, '0')}`, total: 0 }));
  (pays.data ?? []).forEach((p: any) => { months[Number(String(p.paid_on).slice(5, 7)) - 1].total += Number(p.amount); });
  const tmap = new Map((tn.data ?? []).map((x: any) => [x.id, x.full_name]));
  const rmap = new Map((rm.data ?? []).map((x: any) => [x.id, x.code]));
  const owed = (bal.data ?? []).filter((b: any) => Number(b.balance) > 0);
  const debts = owed.map((b: any) => ({ tenant: tmap.get(b.tenant_id) ?? '', room: rmap.get(b.room_id) ?? '', balance: Number(b.balance) }));
  const rs = (rooms.data ?? []) as any[];
  return {
    year, months, debts,
    totalIncome: months.reduce((a, m) => a + m.total, 0),
    totalPaid: (bal.data ?? []).reduce((a: number, b: any) => a + Number(b.total_paid ?? 0), 0),
    totalDebt: debts.reduce((a, d) => a + d.balance, 0),
    rooms: { total: rs.length, occupied: rs.filter((r) => r.status === 'occupied').length, available: rs.filter((r) => r.status === 'available').length, reserved: rs.filter((r) => r.status === 'reserved').length },
    tenants: tenants.count ?? 0,
    activeLeases: (leases.data ?? []).length
  };
}
export type Report = Awaited<ReturnType<typeof getReport>>;
