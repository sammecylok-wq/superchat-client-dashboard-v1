import { useState } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { AuthLayout } from "../../layouts/AuthLayout";
import { requireSupabase } from "../../lib/supabase";
import { useLanguage } from "../../i18n/useLanguage";

export function ForgotPasswordPage() {
  const { copy } = useLanguage();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (!email.trim()) {
      setError(copy.common.required);
      return;
    }
    setLoading(true);
    const { error: resetError } = await requireSupabase().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (resetError) {
      setError(copy.common.unexpectedError);
      return;
    }
    setSent(true);
  };

  return (
    <AuthLayout>
      <Link className="inline-flex items-center gap-2 text-sm font-semibold text-brand-dark" to="/login"><ArrowLeft size={16} />{copy.auth.backToLogin}</Link>
      <h1 className="auth-title mt-6">{copy.auth.forgotTitle}</h1>
      <p className="auth-intro">{copy.auth.forgotIntro}</p>
      {sent ? (
        <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 leading-7 text-emerald-900" role="status">{copy.auth.resetSent}</div>
      ) : (
        <form className="mt-8 space-y-5" onSubmit={submit} noValidate>
          <div>
            <label className="form-label" htmlFor="forgot-email">{copy.common.email}</label>
            <div className="input-with-icon">
              <Mail size={18} aria-hidden="true" />
              <input id="forgot-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </div>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn-primary w-full" type="submit" disabled={loading}>{loading ? copy.auth.sending : copy.auth.sendReset}</button>
        </form>
      )}
    </AuthLayout>
  );
}
