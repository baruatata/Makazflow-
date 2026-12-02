import Link from 'next/link';
import { login } from '@/app/actions';
import { getT } from '@/lib/i18n';
import { Field } from '@/components/ui';
import SubmitButton from '@/components/SubmitButton';
import Icon from '@/components/Icon';
import LangToggle from '@/components/LangToggle';

export default async function Login({ searchParams }: { searchParams: { error?: string; msg?: string } }) {
  const t = await getT();
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 px-6 py-10">
      <div className="flex justify-end"><LangToggle /></div>
      <div className="flex flex-col items-center gap-2 py-4">
        <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-primary text-white"><Icon name="building" size={36} /></div>
        <h1 className="text-3xl font-bold">MakaziFlow</h1>
        <p className="text-sm text-muted">{t('tagline')}</p>
      </div>
      {searchParams.msg === 'check_email' && <p className="rounded-xl bg-success-soft p-3 text-sm text-success">{t('check_email')}</p>}
      {searchParams.error && <p className="rounded-xl bg-danger-soft p-3 text-sm text-danger">{searchParams.error}</p>}
      <form action={login} className="flex flex-col gap-3.5">
        <Field label={t('email')} name="email" type="email" required />
        <Field label={t('password')} name="password" type="password" required />
        <SubmitButton>{t('login')}</SubmitButton>
      </form>
      <p className="text-center text-sm text-muted">{t('no_account')} <Link href="/register" className="font-semibold text-primary">{t('register')}</Link></p>
    </main>
  );
}
