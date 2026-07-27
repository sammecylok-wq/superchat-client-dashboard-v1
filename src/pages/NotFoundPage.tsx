import { CircleHelp } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "../i18n/useLanguage";

export function NotFoundPage() {
  const { copy } = useLanguage();
  const location = useLocation();
  const inApp = location.pathname.startsWith("/app");
  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-surface p-6">
      <section className="card max-w-lg text-center">
        <CircleHelp className="mx-auto text-brand-blue" size={44} aria-hidden="true" />
        <p className="eyebrow mt-6">404</p>
        <h1 className="mt-2 text-3xl font-bold text-brand-navy">{copy.notFound.title}</h1>
        <p className="mt-4 leading-7 text-brand-muted">{copy.notFound.text}</p>
        <Link className="btn-primary mt-7" to={inApp ? "/app/dashboard" : "/login"}>
          {inApp ? copy.notFound.appAction : copy.notFound.publicAction}
        </Link>
      </section>
    </main>
  );
}
