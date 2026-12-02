import { notFound } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { addRoom, updateRoom } from '@/app/actions';
import { getT } from '@/lib/i18n';
import { tzs } from '@/lib/format';
import { Card, Chip, Field, PageHeader, roomTone } from '@/components/ui';
import SubmitButton from '@/components/SubmitButton';

export default async function BuildingPage({ params }: { params: { id: string } }) {
  const { sb } = await requireStaff();
  const t = await getT();
  const { data: b } = await sb.from('buildings').select('*').eq('id', params.id).single();
  if (!b) notFound();
  const { data: rooms } = await sb.from('rooms').select('*').eq('building_id', params.id).order('code');
  const { data: leases } = await sb.from('leases').select('room_id,tenants(full_name)').eq('status', 'active');
  const who = new Map((leases ?? []).map((l: any) => [l.room_id, l.tenants?.full_name]));
  return (
    <>
      <PageHeader title={b.name} sub={[b.address, b.city].filter(Boolean).join(', ')} back="/buildings" />
      <div className="flex flex-col gap-3">
        {(rooms ?? []).map((r: any) => (
          <Card key={r.id}>
            <div className="mb-3 flex items-center justify-between">
              <div><p className="font-semibold">{t('room')} {r.code}</p><p className="text-xs text-muted">{who.get(r.id) ?? '—'}</p></div>
              <Chip tone={roomTone(r.status)}>{r.status}</Chip>
            </div>
            <form action={updateRoom} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
              <input type="hidden" name="id" value={r.id} />
              <label className="block"><span className="mb-1 block text-xs text-muted">{t('rent')}</span>
                <input name="rent" type="number" defaultValue={r.rent_amount} className="w-full rounded-xl border border-line px-3 py-2.5 text-sm" /></label>
              <label className="block"><span className="mb-1 block text-xs text-muted">{t('status')}</span>
                <select name="status" defaultValue={r.status} disabled={r.status === 'occupied'} className="w-full rounded-xl border border-line px-3 py-2.5 text-sm">
                  <option value="available">available</option><option value="reserved">reserved</option>{r.status === 'occupied' && <option value="occupied">occupied</option>}
                </select></label>
              <button className="rounded-xl bg-primary-soft px-4 py-2.5 text-sm font-semibold text-primary">{t('save')}</button>
            </form>
            <p className="mt-2 text-xs text-muted">{tzs(r.rent_amount)} / {t('month')}</p>
          </Card>
        ))}
      </div>
      <h2 className="mb-3 mt-8 font-semibold">{t('add_room')}</h2>
      <form action={addRoom} className="flex flex-col gap-3.5">
        <input type="hidden" name="building_id" value={b.id} />
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('room_code')} name="code" required /><Field label={t('rent')} name="rent" type="number" required />
          <Field label={t('deposit')} name="deposit" type="number" defaultValue={0} />
        </div>
        <Field label={t('description')} name="description" />
        <SubmitButton variant="secondary">{t('add')}</SubmitButton>
      </form>
    </>
  );
}
