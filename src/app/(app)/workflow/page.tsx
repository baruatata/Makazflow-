import { requireStaff } from '@/lib/auth';
import { PageHeader } from '@/components/ui';
import RentalWorkflowWizard from '@/components/RentalWorkflowWizard';

export default async function WorkflowPage() {
  const { sb } = await requireStaff();
  const { data: rooms } = await sb.from('rooms').select('id,code,rent_amount,buildings(name)')
    .eq('status', 'available').order('code');
  const options = (rooms ?? []).map((room: any) => ({
    id: room.id, code: room.code, rent_amount: Number(room.rent_amount),
    building_name: Array.isArray(room.buildings) ? room.buildings[0]?.name : room.buildings?.name
  }));
  return <>
    <PageHeader title="Mchakato wa upangaji" sub="Kamilisha usajili wa nyumba, mpangaji, malipo, mkataba na saini hapa hapa." />
    <RentalWorkflowWizard initialRooms={options} />
  </>;
}
