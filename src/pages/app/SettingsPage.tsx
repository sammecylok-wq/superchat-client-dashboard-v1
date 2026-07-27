import { Save, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../auth/AuthProvider";
import { useWorkspace } from "../../auth/WorkspaceProvider";
import { PageHeader } from "../../components/PageHeader";
import { useLanguage } from "../../i18n/useLanguage";
import type { Language } from "../../i18n/types";
import { updateProfile } from "../../services/settingsService";

export function SettingsPage() {
  const { user } = useAuth();
  const { profile, membership, refresh } = useWorkspace();
  const { language, setLanguage, copy } = useLanguage();
  const [displayName, setDisplayName] = useState("");
  const [notificationEmail, setNotificationEmail] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(language);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const workspace = membership?.workspaces;

  useEffect(() => {
    setDisplayName(profile?.display_name ?? "");
    setNotificationEmail(profile?.notification_email ?? "");
    setPreferredLanguage(profile?.preferred_language ?? language);
  }, [language, profile]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    if (!user) return;
    if (notificationEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(notificationEmail)) {
      setMessage({ type: "error", text: copy.settings.invalidEmail });
      return;
    }
    setLoading(true);
    try {
      await updateProfile({ userId: user.id, displayName, notificationEmail, preferredLanguage });
      setLanguage(preferredLanguage);
      await refresh();
      setMessage({ type: "success", text: copy.settings.saved });
    } catch {
      setMessage({ type: "error", text: copy.settings.saveError });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader title={copy.settings.title} intro={copy.settings.intro} />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="panel">
          <h2 className="panel-title">{copy.settings.workspaceSection}</h2>
          <dl className="mt-5 divide-y divide-brand-border">
            <ReadOnlyRow label={copy.settings.workspaceName} value={workspace?.name} />
            <ReadOnlyRow label={copy.settings.industry} value={workspace?.industry} />
            <ReadOnlyRow label={copy.settings.timezone} value={workspace?.timezone} />
          </dl>
          <div className="mt-6 flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-sm leading-6 text-brand-navy">
            <ShieldCheck className="mt-0.5 shrink-0 text-brand-blue" size={18} aria-hidden="true" />
            <p>{copy.settings.ownerNote}</p>
          </div>
        </section>
        <section className="panel">
          <h2 className="panel-title">{copy.settings.profileSection}</h2>
          <form className="mt-5 space-y-5" onSubmit={submit} noValidate>
            <div>
              <label className="form-label" htmlFor="settings-display-name">{copy.settings.displayName}</label>
              <input className="form-input" id="settings-display-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
            </div>
            <div>
              <label className="form-label" htmlFor="settings-login-email">{copy.settings.loginEmail}</label>
              <input className="form-input bg-slate-50 text-brand-muted" id="settings-login-email" value={user?.email ?? ""} readOnly />
            </div>
            <div>
              <label className="form-label" htmlFor="settings-notification-email">{copy.settings.notificationEmail}</label>
              <input className="form-input" id="settings-notification-email" type="email" value={notificationEmail} onChange={(event) => setNotificationEmail(event.target.value)} />
            </div>
            <div>
              <label className="form-label" htmlFor="settings-language">{copy.settings.preferredLanguage}</label>
              <select className="form-input" id="settings-language" value={preferredLanguage} onChange={(event) => setPreferredLanguage(event.target.value as Language)}>
                <option value="zh">中文</option>
                <option value="en">English</option>
              </select>
            </div>
            {message && <p className={message.type === "success" ? "form-success" : "form-error"} role={message.type === "error" ? "alert" : "status"}>{message.text}</p>}
            <button className="btn-primary" type="submit" disabled={loading}><Save size={17} aria-hidden="true" />{loading ? copy.common.saving : copy.common.save}</button>
          </form>
        </section>
      </div>
    </>
  );
}

function ReadOnlyRow({ label, value }: { label: string; value: string | null | undefined }) {
  return <div className="grid gap-1 py-4 sm:grid-cols-[180px_1fr] sm:gap-4"><dt className="text-sm text-brand-muted">{label}</dt><dd className="font-medium text-brand-navy">{value || "—"}</dd></div>;
}
