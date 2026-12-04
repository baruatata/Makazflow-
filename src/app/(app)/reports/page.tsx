import { requireStaff } from '@/lib/auth';
import { getReport } from '@/lib/reports';
import { getT } from '@/lib/i18n';
import { tzs } from '@/lib/format';
import { Card, PageHeader } from '@/components/ui';
import Icon from '@/components/Icon';

export default async function Reports() {
  const { sb } = await requireStaff();
  const t = await getT();
  const rep = await getReport(sb);
  const max = Math.max(1, ...rep.months.map((m) => m.total));
  const labels = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const cur = new Date().getMonth();
  return (
    <>
      <PageHeader title={t('reports')} sub={`${t('income')} ${rep.year}`} back="/more" />
      <Card>
        <p className="text-xs text-muted">Kodi iliyopokelewa mwaka {rep.year}</p>
        <p className="text-2xl font-bold">{tzs(rep.totalIncome)}</p>
        <div className="mt-4 flex h-36 items-end justify-between gap-1.5">
          {rep.months.map((m, i) => (
            <div key={m.month} className="flex flex-1 flex-col items-center gap-1.5">
              <div className={`w-full rounded-lg ${i === cur ? 'bg-primary' : 'bg-primary-soft'}`} style={{ height: `${Math.max(4, (m.total / max) * 120)}px` }} />
              <span className="text-[10px] text-muted">{labels[i]}</span>
            </div>
          ))}
        </div>
      </Card>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-success-soft p-4"><p className="text-xs font-medium text-success">Kodi iliyolipwa (jumla)</p><p className="text-lg font-bold">{tzs(rep.totalPaid)}</p></div>
        <div className="rounded-2xl bg-danger-soft p-4"><p className="text-xs font-medium text-danger">{t('debts')} zilizobaki</p><p className="text-lg font-bold">{tzs(rep.totalDebt)}</p></div>
        <div className="rounded-2xl bg-accent-soft p-4"><p className="text-xs font-medium text-accent-text">{t('vacant')}</p><p className="text-lg font-bold">{rep.rooms.available} / {rep.rooms.total}</p></div>
        <div className="rounded-2xl bg-primary-soft p-4"><p className="text-xs font-medium text-primary">{t('tenants')}</p><p className="text-lg font-bold">{rep.tenants}</p></div>
        <div className="rounded-2xl bg-info-soft p-4"><p className="text-xs font-medium text-info">{t('leases')}</p><p className="text-lg font-bold">{rep.activeLeases}</p></div>
      </div>
      <h2 className="mb-3 mt-6 font-semibold">{t('download_report')}</h2>
      <div className="grid grid-cols-2 gap-3">
        {[['pdf', 'PDF'], ['csv', 'Excel (CSV)']].map(([k, l]) => (
          <a key={k} href={`/api/reports/${k}`} className="flex items-center justify-center gap-2 rounded-2xl border border-line bg-white py-3.5 font-semibold"><Icon name="download" size={18} />{l}</a>
        ))}
      </div>
    </>
  );
}
