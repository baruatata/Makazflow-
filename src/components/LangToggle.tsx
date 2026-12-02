import { setLang } from '@/app/actions';
import { getLang } from '@/lib/i18n';

export default function LangToggle() {
  const lang = getLang();
  return (
    <form action={setLang} className="inline-flex rounded-full bg-neutral p-0.5">
      {(['sw', 'en'] as const).map((l) => (
        <button key={l} name="lang" value={l}
          className={`rounded-full px-3 py-1 text-xs font-semibold ${lang === l ? 'bg-white text-ink' : 'text-muted'}`}>{l.toUpperCase()}</button>
      ))}
    </form>
  );
}
