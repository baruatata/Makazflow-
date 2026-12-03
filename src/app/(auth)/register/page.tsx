import Link from 'next/link';
import { register } from '@/app/actions';
import { getT } from '@/lib/i18n';
import { Field, Select } from '@/components/ui';
import SubmitButton from '@/components/SubmitButton';
import LangToggle from '@/components/LangToggle';

export default async function Register({ searchParams }: { searchParams: { error?: string } }) {
  const t = await getT();
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F1F6F2] px-5 py-8">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-amber-100/70 blur-3xl" />
      <section className="relative my-auto w-full max-w-md rounded-[30px] border border-white bg-white/95 p-6 shadow-[0_24px_80px_rgba(16,43,35,.12)] sm:p-9">
        <div className="mb-6 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-primary">MakaziFlow</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-[#14271F]">{t('create_account')}</h1></div><LangToggle /></div>
        <p className="mb-5 text-sm leading-6 text-muted">{t('register_hint')}</p>
        <div className="mb-5 rounded-2xl bg-primary-soft/70 p-3 text-sm leading-6 text-primary">
          <p className="font-semibold">Kwa mpangaji:</p>
          <p>Chagua “Mpangaji” kisha tumia email ileile ambayo mwenye nyumba ameiweka kwenye taarifa zako za mpangaji. Usajili utakubaliwa ikiwa mwaliko wako upo kwenye mfumo. Baada ya kusajili, thibitisha email kabla ya kuingia.</p>
        </div>
        {searchParams.error && <p className="mb-4 rounded-2xl bg-danger-soft p-3 text-sm text-danger">{searchParams.error}</p>}
        <form action={register} className="flex flex-col gap-4">
          <Select label={t('account_type')} name="org_type" options={[{ value: 'individual', label: 'Mmiliki binafsi' }, { value: 'company', label: 'Kampuni' }, { value: 'tenant', label: 'Mpangaji' }]} />
          <Field label={t('full_name')} name="full_name" required placeholder="Jina lako kamili" />
          <Field label={`${t('org_name')} (${t('optional')})`} name="org_name" />
          <Field label={t('phone')} name="phone" type="tel" placeholder="+255 7XX XXX XXX" />
          <Field label={t('email')} name="email" type="email" required placeholder="jina@email.com" />
          <Field label={t('password')} name="password" type="password" required minLength={8} placeholder="Angalau herufi 8" />
          <SubmitButton>{t('register')}</SubmitButton>
        </form>
        <p className="mt-6 text-center text-sm text-muted">{t('have_account')} <Link href="/login" className="font-bold text-primary hover:underline">{t('login')}</Link></p>
      </section>
    </main>
  );
}
