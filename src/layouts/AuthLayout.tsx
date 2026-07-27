import type { ReactNode } from "react";
import { Brand } from "../components/Brand";
import { LanguageSwitcher } from "../components/LanguageSwitcher";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth-page">
      <div className="auth-language"><LanguageSwitcher /></div>
      <div className="auth-grid">
        <section className="auth-brand-panel" aria-label="SuperChat Marketing">
          <Brand />
          <div className="mt-auto">
            <p className="max-w-md text-4xl font-bold leading-tight text-white">AI 客服系统的结果与状态，一目了然。</p>
            <p className="mt-5 max-w-md text-base leading-7 text-blue-100">Built and maintained by SuperChat Marketing for service businesses that rely on WhatsApp.</p>
          </div>
          <p className="text-sm text-blue-200">SuperChat Client Dashboard V1</p>
        </section>
        <section className="auth-form-panel">
          <div className="mb-8 lg:hidden"><Brand /></div>
          <div className="w-full max-w-md">{children}</div>
        </section>
      </div>
    </main>
  );
}
