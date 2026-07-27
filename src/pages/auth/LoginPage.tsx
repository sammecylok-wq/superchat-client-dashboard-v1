import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthLayout } from "../../layouts/AuthLayout";
import { requireSupabase } from "../../lib/supabase";
import { useLanguage } from "../../i18n/useLanguage";

export function LoginPage() {
  const { copy } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError(copy.common.required);
      return;
    }
    setLoading(true);
    const { error: authError } = await requireSupabase().auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (authError) {
      setError(copy.auth.invalidLogin);
      return;
    }
    const from = (location.state as { from?: string } | null)?.from;
    navigate(from?.startsWith("/app/") ? from : "/app/dashboard", { replace: true });
  };

  return (
    <AuthLayout>
      <p className="eyebrow">{copy.common.appName}</p>
      <h1 className="auth-title">{copy.auth.signInTitle}</h1>
      <p className="auth-intro">{copy.auth.signInIntro}</p>
      <form className="mt-8 space-y-5" onSubmit={submit} noValidate>
        <div>
          <label className="form-label" htmlFor="login-email">{copy.common.email}</label>
          <div className="input-with-icon">
            <Mail size={18} aria-hidden="true" />
            <input id="login-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between gap-4">
            <label className="form-label" htmlFor="login-password">{copy.common.password}</label>
            <Link className="text-sm font-semibold text-brand-dark hover:text-brand-blue" to="/forgot-password">{copy.auth.forgot}</Link>
          </div>
          <div className="input-with-icon">
            <LockKeyhole size={18} aria-hidden="true" />
            <input id="login-password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            <button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? copy.common.hidePassword : copy.common.showPassword}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <p className="text-xs leading-5 text-brand-muted">{copy.auth.remember}</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn-primary w-full" type="submit" disabled={loading}>{loading ? copy.auth.signingIn : copy.auth.signIn}</button>
      </form>
    </AuthLayout>
  );
}
