import { requireStaff } from '@/lib/auth';
import { PageHeader } from '@/components/ui';
import TenantOnboardingWizard from '@/components/TenantOnboardingWizard';

export default async function WorkflowPage() {
  const { sb } = await requireStaff();
  const { data: rooms } = await sb.from('rooms')
    .select('id,code,rent_amount,building_id,buildings(name)')
    .eq('status', 'available')
    .order('code');

  const options = (rooms ?? []).map((room: any) => ({
    id: room.id,
    code: room.code,
    rent_amount: Number(room.rent_amount),
    building_id: room.building_id,
    building_name: Array.isArray(room.buildings) ? room.buildings[0]?.name : room.buildings?.name
  }));

  return (
    <>
      <PageHeader title="Sajili mpangaji" sub="Chagua jengo na chumba kilichopo, kisha jaza taarifa za mpangaji. Sajili nyumba mpya kwenye sehemu ya Nyumba pekee ikiwa bado haipo." />
      <TenantOnboardingWizard rooms={options} />
    </>
  );
}
