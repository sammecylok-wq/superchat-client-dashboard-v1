import { Mail, MessageCircleMore, Send } from "lucide-react";
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import { useWorkspace } from "../../auth/WorkspaceProvider";
import { PageHeader } from "../../components/PageHeader";
import { appConfig } from "../../config/appConfig";
import { useLanguage } from "../../i18n/useLanguage";
import { createSupportRequest } from "../../services/supportService";
import { createWhatsAppSupportUrl } from "../../utils/support";

const categories = ["general", "connection", "dashboard_data", "booking", "account", "other"] as const;
const priorities = ["low", "normal", "high"] as const;

export function SupportPage() {
  const { user } = useAuth();
  const { membership } = useWorkspace();
  const { language, copy } = useLanguage();
  const location = useLocation();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("general");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<(typeof priorities)[number]>("normal");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const workspace = membership?.workspaces;
  const supportUrl = createWhatsAppSupportUrl({
    language,
    workspaceName: workspace?.name ?? appConfig.defaultWorkspaceName,
    email: user?.email ?? "",
    currentPath: location.pathname,
  });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    if (!subject.trim() || !description.trim() || !membership || !user) {
      setMessage({ type: "error", text: copy.common.required });
      return;
    }
    setLoading(true);
    try {
      await createSupportRequest({
        workspaceId: membership.workspace_id,
        userId: user.id,
        subject,
        category,
        description,
        priority,
      });
      setSubject("");
      setDescription("");
      setCategory("general");
      setPriority("normal");
      setMessage({ type: "success", text: copy.support.sent });
    } catch {
      setMessage({ type: "error", text: copy.support.submitError });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader title={copy.support.title} intro={copy.support.intro} />
      <div className="grid gap-6 xl:grid-cols-[.8fr_1.2fr]">
        <section className="space-y-4">
          <a className="support-link-card" href={supportUrl} target="_blank" rel="noopener noreferrer" aria-label={copy.support.whatsappAria}>
            <MessageCircleMore size={24} aria-hidden="true" />
            <span><strong>{copy.support.whatsapp}</strong><small>+60 18-350 5966</small></span>
          </a>
          <a className="support-link-card" href={`mailto:${appConfig.supportEmail}`}>
            <Mail size={24} aria-hidden="true" />
            <span><strong>{copy.support.emailLabel}</strong><small>{appConfig.supportEmail}</small></span>
          </a>
        </section>
        <section className="panel">
          <h2 className="panel-title">{copy.support.formTitle}</h2>
          <form className="mt-5 space-y-5" onSubmit={submit} noValidate>
            <div>
              <label className="form-label" htmlFor="support-subject">{copy.support.subject}</label>
              <input className="form-input" id="support-subject" value={subject} onChange={(event) => setSubject(event.target.value)} placeholder={copy.support.subjectPlaceholder} required aria-describedby={message?.type === "error" ? "support-message" : undefined} />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="form-label" htmlFor="support-category">{copy.support.category}</label>
                <select className="form-input" id="support-category" value={category} onChange={(event) => setCategory(event.target.value as typeof category)}>
                  {categories.map((item) => <option key={item} value={item}>{copy.support.categories[item]}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label" htmlFor="support-priority">{copy.support.priority}</label>
                <select className="form-input" id="support-priority" value={priority} onChange={(event) => setPriority(event.target.value as typeof priority)}>
                  {priorities.map((item) => <option key={item} value={item}>{copy.support.priorities[item]}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="form-label" htmlFor="support-description">{copy.support.description}</label>
              <textarea className="form-input min-h-36 resize-y" id="support-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder={copy.support.descriptionPlaceholder} required />
            </div>
            {message && <p id="support-message" className={message.type === "success" ? "form-success" : "form-error"} role={message.type === "error" ? "alert" : "status"}>{message.text}</p>}
            <button className="btn-primary" type="submit" disabled={loading}><Send size={17} aria-hidden="true" />{loading ? copy.common.submitting : copy.common.submit}</button>
          </form>
        </section>
      </div>
    </>
  );
}
