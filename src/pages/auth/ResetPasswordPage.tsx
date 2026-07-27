import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import { AuthLayout } from "../../layouts/AuthLayout";
import { requireSupabase } from "../../lib/supabase";
import { useLanguage } from "../../i18n/useLanguage";

export function ResetPasswordPage() {
  const { user, loading: sessionLoading } = useAuth();
  const { copy } = useLanguage();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError(copy.auth.passwordShort);
      return;
    }
    if (password !== confirmPassword) {
      setError(copy.auth.passwordMismatch);
      return;
    }
    setLoading(true);
    const { error: updateError } = await requireSupabase().auth.updateUser({ password });
    setLoading(false);
    if (updateError) {
      setError(copy.common.unexpectedError);
      return;
    }
    setSuccess(true);
  };

  return (
    <AuthLayout>
      <h1 className="auth-title">{copy.auth.resetTitle}</h1>
      <p className="auth-intro">{copy.auth.resetIntro}</p>
      {!sessionLoading && !user && <p className="form-error mt-6" role="alert">{copy.auth.recoveryMissing}</p>}
      {success ? (
        <div className="mt-8 space-y-5">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 leading-7 text-emerald-900" role="status">{copy.auth.passwordUpdated}</div>
          <div className="flex flex-wrap gap-3">
            <Link className="btn-primary" to="/app/dashboard">{copy.auth.openDashboard}</Link>
            <Link className="btn-secondary" to="/login">{copy.auth.backToLogin}</Link>
          </div>
        </div>
      ) : (
        <form className="mt-8 space-y-5" onSubmit={submit} noValidate>
          <PasswordField id="new-password" label={copy.auth.newPassword} value={password} onChange={setPassword} show={showPassword} toggle={() => setShowPassword((value) => !value)} showLabel={copy.common.showPassword} hideLabel={copy.common.hidePassword} />
          <PasswordField id="confirm-password" label={copy.auth.confirmPassword} value={confirmPassword} onChange={setConfirmPassword} show={showPassword} toggle={() => setShowPassword((value) => !value)} showLabel={copy.common.showPassword} hideLabel={copy.common.hidePassword} />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn-primary w-full" type="submit" disabled={loading || sessionLoading || !user}>{loading ? copy.auth.updating : copy.auth.updatePassword}</button>
        </form>
      )}
    </AuthLayout>
  );
}

function PasswordField({ id, label, value, onChange, show, toggle, showLabel, hideLabel }: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  show: boolean;
  toggle: () => void;
  showLabel: string;
  hideLabel: string;
}) {
  return (
    <div>
      <label className="form-label" htmlFor={id}>{label}</label>
      <div className="input-with-icon">
        <LockKeyhole size={18} aria-hidden="true" />
        <input id={id} type={show ? "text" : "password"} autoComplete="new-password" value={value} onChange={(event) => onChange(event.target.value)} required />
        <button type="button" className="password-toggle" onClick={toggle} aria-label={show ? hideLabel : showLabel}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
      </div>
    </div>
  );
}
