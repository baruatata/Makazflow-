import Link from 'next/link';
import { register } from '@/app/actions';
import { getT } from '@/lib/i18n';
import { Field, Select } from '@/components/ui';
import SubmitButton from '@/components/SubmitButton';
import LangToggle from '@/components/LangToggle';

export default async function Register({ searchParams }: { searchParams: { error?: string } }) {
  const t = await getT();
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 px-6 py-10">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold">{t('create_account')}</h1><LangToggle /></div>
      <p className="text-sm text-muted">{t('register_hint')}</p><p className="text-xs text-muted">Mpangaji achague aina ya akaunti “Mpangaji” na atumie email ileile ambayo mmiliki ameweka kwenye taarifa zake na kumtumia mwaliko.</p>
      {searchParams.error && <p className="rounded-xl bg-danger-soft p-3 text-sm text-danger">{searchParams.error}</p>}
      <form action={register} className="flex flex-col gap-3.5">
        <Select label={t('account_type')} name="org_type" options={[{ value: 'individual', label: 'Mmiliki binafsi' }, { value: 'company', label: 'Kampuni' }, { value: 'tenant', label: 'Mpangaji' }]} />
        <Field label={t('full_name')} name="full_name" required />
        <Field label={`${t('org_name')} (${t('optional')})`} name="org_name" />
        <Field label={t('phone')} name="phone" type="tel" placeholder="+255 7XX XXX XXX" />
        <Field label={t('email')} name="email" type="email" required />
        <Field label={t('password')} name="password" type="password" required minLength={8} />
        <SubmitButton>{t('register')}</SubmitButton>
      </form>
      <p className="text-center text-sm text-muted">{t('have_account')} <Link href="/login" className="font-semibold text-primary">{t('login')}</Link></p>
    </main>
  );
}
