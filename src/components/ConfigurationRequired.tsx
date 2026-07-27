import { KeyRound, ShieldCheck } from "lucide-react";
import { Brand } from "./Brand";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useLanguage } from "../i18n/useLanguage";

export function ConfigurationRequired() {
  const { copy } = useLanguage();
  return (
    <main className="configuration-page">
      <div className="absolute right-5 top-5"><LanguageSwitcher /></div>
      <section className="configuration-card" aria-labelledby="configuration-title">
        <Brand />
        <span className="mt-8 inline-flex size-14 items-center justify-center rounded-2xl bg-blue-50 text-brand-blue">
          <KeyRound size={26} aria-hidden="true" />
        </span>
        <p className="eyebrow mt-6">{copy.configuration.eyebrow}</p>
        <h1 id="configuration-title" className="mt-2 text-3xl font-bold tracking-tight text-brand-navy">{copy.configuration.title}</h1>
        <p className="mt-4 leading-7 text-brand-muted">{copy.configuration.text}</p>
        <code className="mt-6 block overflow-x-auto rounded-xl border border-brand-border bg-brand-surface p-4 text-left text-sm text-brand-navy">
          VITE_SUPABASE_URL=<br />
          VITE_SUPABASE_PUBLISHABLE_KEY=
        </code>
        <p className="mt-4 text-sm font-semibold text-brand-dark">{copy.configuration.file}</p>
        <div className="mt-6 flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-left text-sm leading-6 text-emerald-900">
          <ShieldCheck className="mt-0.5 shrink-0" size={19} aria-hidden="true" />
          <span>{copy.configuration.note}</span>
        </div>
      </section>
    </main>
  );
}
