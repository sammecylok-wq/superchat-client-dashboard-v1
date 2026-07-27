import { Cable, CalendarDays, MessageCircleMore, Send, Sheet } from "lucide-react";
import { useCallback } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../auth/AuthProvider";
import { useWorkspace } from "../../auth/WorkspaceProvider";
import { EmptyState, ErrorState } from "../../components/Feedback";
import { PageHeader } from "../../components/PageHeader";
import { StatusBadge } from "../../components/StatusBadge";
import { useAsyncData } from "../../hooks/useAsyncData";
import { useLanguage } from "../../i18n/useLanguage";
import { getConnections } from "../../services/connectionService";
import type { Connection } from "../../types/database";
import { formatDateTime } from "../../utils/format";
import { createWhatsAppSupportUrl } from "../../utils/support";

const providerMeta = [
  { provider: "whatsapp" as const, Icon: MessageCircleMore },
  { provider: "telegram" as const, Icon: Send },
  { provider: "google_sheets" as const, Icon: Sheet },
  { provider: "google_calendar" as const, Icon: CalendarDays },
];

export function ConnectionsPage() {
  const { membership } = useWorkspace();
  const { user } = useAuth();
  const { language, copy } = useLanguage();
  const location = useLocation();
  const workspaceId = membership?.workspace_id ?? "";
  const load = useCallback(() => getConnections(workspaceId), [workspaceId]);
  const { data, loading, error, retry } = useAsyncData(load);
  const workspaceName = membership?.workspaces.name ?? "";
  const supportUrl = createWhatsAppSupportUrl({
    language,
    workspaceName,
    email: user?.email ?? "",
    currentPath: location.pathname,
  });

  return (
    <>
      <PageHeader title={copy.connections.title} intro={copy.connections.intro} />
      {loading && <div className="grid gap-5 md:grid-cols-2">{providerMeta.map(({ provider }) => <div key={provider} className="h-64 animate-pulse rounded-2xl bg-slate-200" />)}</div>}
      {error && <ErrorState onRetry={retry} />}
      {data && (
        <div className="grid gap-5 md:grid-cols-2">
          {providerMeta.map(({ provider, Icon }) => {
            const connection = data.find((item) => item.provider === provider);
            return <ConnectionCard key={provider} provider={provider} connection={connection} Icon={Icon} supportUrl={supportUrl} />;
          })}
        </div>
      )}
      {data?.length === 0 && <div className="sr-only"><EmptyState message={copy.connections.empty} /></div>}
    </>
  );
}

function ConnectionCard({ provider, connection, Icon, supportUrl }: {
  provider: Connection["provider"];
  connection?: Connection;
  Icon: typeof Cable;
  supportUrl: string;
}) {
  const { language, copy } = useLanguage();
  return (
    <article className="panel">
      <div className="flex items-start justify-between gap-4">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-brand-blue"><Icon size={23} aria-hidden="true" /></span>
        {connection?.is_demo && <span className="demo-label">{copy.common.demoData}</span>}
      </div>
      <h2 className="mt-5 text-xl font-bold text-brand-navy">{copy.connections[provider]}</h2>
      <p className="mt-2 min-h-12 text-sm leading-6 text-brand-muted">{copy.connections[`${provider}Desc` as keyof typeof copy.connections]}</p>
      <div className="mt-5"><StatusBadge status={connection?.status ?? "not_configured"} /></div>
      <dl className="mt-5 border-t border-brand-border pt-4 text-sm">
        <div className="flex items-start justify-between gap-4">
          <dt className="text-brand-muted">{copy.common.lastSynced}</dt>
          <dd className="text-right font-medium text-brand-navy">{formatDateTime(connection?.last_synced_at, language) ?? copy.common.notSynced}</dd>
        </div>
      </dl>
      <a className="btn-secondary mt-5 w-full" href={supportUrl} target="_blank" rel="noopener noreferrer">{copy.common.contactSupport}</a>
    </article>
  );
}
