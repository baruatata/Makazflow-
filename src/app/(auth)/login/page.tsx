import Link from 'next/link';
import { login } from '@/app/actions';
import { getT } from '@/lib/i18n';
import { Field } from '@/components/ui';
import SubmitButton from '@/components/SubmitButton';
import Icon from '@/components/Icon';
import LangToggle from '@/components/LangToggle';
import SocialAuthButtons from '@/components/SocialAuthButtons';

export default async function Login({ searchParams }: { searchParams: { error?: string; msg?: string } }) {
  const t = await getT();
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F1F6F2] px-5 py-10">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-amber-100/70 blur-3xl" />
      <section className="relative w-full max-w-md rounded-[30px] border border-white bg-white/95 p-6 shadow-[0_24px_80px_rgba(16,43,35,.12)] sm:p-9">
        <div className="mb-8 flex justify-end"><LangToggle /></div>
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#102B23] text-white shadow-xl shadow-emerald-950/20"><Icon name="building" size={31} /></div>
          <h1 className="text-3xl font-bold tracking-tight text-[#14271F]">MakaziFlow</h1>
          <p className="mt-2 text-sm text-muted">{t('tagline')}</p>
        </div>
        <div className="mb-5"><h2 className="text-xl font-bold text-ink">Karibu tena</h2><p className="mt-1 text-sm text-muted">Ingia kwenye akaunti yako kuendelea.</p></div>
        {searchParams.msg === 'check_email' && <p className="mb-4 rounded-2xl bg-success-soft p-3 text-sm text-success">{t('check_email')}</p>}
        {searchParams.error && <p className="mb-4 rounded-2xl bg-danger-soft p-3 text-sm text-danger">{searchParams.error}</p>}
        <form action={login} className="auth-form flex flex-col gap-4">
          <Field label={t('email')} name="email" type="email" required placeholder="jina@email.com" />
          <Field label={t('password')} name="password" type="password" required placeholder="Weka nenosiri lako" />
          <SubmitButton>{t('login')}</SubmitButton>
        </form>
        <SocialAuthButtons mode="login" />
        <p className="mt-6 text-center text-sm text-muted">{t('no_account')} <Link href="/register" className="font-bold text-primary hover:underline">{t('register')}</Link></p>
      </section>
    </main>
  );
}
