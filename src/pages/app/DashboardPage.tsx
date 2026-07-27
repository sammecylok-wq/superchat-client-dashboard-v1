import { CalendarCheck2, MessageCircle, UserPlus, UserRoundCog } from "lucide-react";
import { useCallback } from "react";
import { useWorkspace } from "../../auth/WorkspaceProvider";
import { CardSkeleton, EmptyState, ErrorState } from "../../components/Feedback";
import { PageHeader } from "../../components/PageHeader";
import { StatusBadge } from "../../components/StatusBadge";
import { useAsyncData } from "../../hooks/useAsyncData";
import { useLanguage } from "../../i18n/useLanguage";
import { getDashboardData } from "../../services/dashboardService";
import type { Connection } from "../../types/database";
import { displayContact, formatDate, formatDateTime, formatTime } from "../../utils/format";

const providers: Connection["provider"][] = ["whatsapp", "telegram", "google_sheets", "google_calendar"];

export function DashboardPage() {
  const { membership } = useWorkspace();
  const { language, copy } = useLanguage();
  const workspaceId = membership?.workspace_id ?? "";
  const load = useCallback(() => getDashboardData(workspaceId), [workspaceId]);
  const { data, loading, error, retry } = useAsyncData(load);

  return (
    <>
      <PageHeader
        title={copy.dashboard.title}
        intro={copy.dashboard.welcome}
        action={data?.hasDemoData ? <span className="demo-label">{copy.common.demoData}</span> : undefined}
      />
      {loading && <CardSkeleton />}
      {error && <ErrorState onRetry={retry} />}
      {data && (
        <div className="space-y-6">
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label={copy.dashboard.title}>
            <KpiCard title={copy.dashboard.newCustomers} value={data.counts.newCustomers} note={copy.common.past30Days} Icon={UserPlus} />
            <KpiCard title={copy.dashboard.activeConversations} value={data.counts.activeConversations} note={copy.common.status} Icon={MessageCircle} />
            <KpiCard title={copy.dashboard.completedBookings} value={data.counts.completedBookings} note={copy.dashboard.confirmedOrCompleted} Icon={CalendarCheck2} />
            <KpiCard title={copy.dashboard.needsTakeover} value={data.counts.needsTakeover} note={copy.common.status} Icon={UserRoundCog} tone="warning" />
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            <section className="panel">
              <h2 className="panel-title">{copy.dashboard.recentConversations}</h2>
              {data.conversations.length === 0 ? <EmptyState message={copy.dashboard.noConversations} /> : (
                <ul className="divide-y divide-brand-border">
                  {data.conversations.map((item) => (
                    <li className="list-row" key={item.id}>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-brand-navy">{displayContact(item.contacts)}</p>
                        <p className="mt-1 line-clamp-2 text-sm text-brand-muted">{item.last_message || copy.common.noDescription}</p>
                        <p className="mt-2 text-xs text-brand-grey">{formatDateTime(item.last_message_at, language) ?? copy.common.notAvailable}</p>
                      </div>
                      <StatusBadge status={item.conversation_status ?? "not_configured"} />
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel">
              <h2 className="panel-title">{copy.dashboard.upcomingBookings}</h2>
              {data.bookings.length === 0 ? <EmptyState message={copy.dashboard.noBookings} /> : (
                <ul className="divide-y divide-brand-border">
                  {data.bookings.map((item) => (
                    <li className="list-row" key={item.id}>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-brand-navy">{displayContact(item.contacts)}</p>
                        <p className="mt-1 text-sm text-brand-muted">{item.service_name || copy.common.notAvailable}</p>
                        <p className="mt-2 text-xs text-brand-grey">{formatDate(item.booking_date, language)} · {formatTime(item.booking_time)}</p>
                      </div>
                      <StatusBadge status={item.status} />
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel">
              <h2 className="panel-title">{copy.dashboard.systemConnections}</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {providers.map((provider) => {
                  const connection = data.connections.find((item) => item.provider === provider);
                  return (
                    <div className="rounded-xl border border-brand-border p-4" key={provider}>
                      <p className="font-semibold text-brand-navy">{copy.connections[provider]}</p>
                      <div className="mt-3"><StatusBadge status={connection?.status ?? "not_configured"} /></div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="panel">
              <h2 className="panel-title">{copy.dashboard.takeoverItems}</h2>
              {data.handovers.length === 0 ? <EmptyState message={copy.dashboard.noTakeovers} /> : (
                <ul className="divide-y divide-brand-border">
                  {data.handovers.map((item) => (
                    <li className="list-row" key={item.id}>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-brand-navy">{displayContact(item.contacts)}</p>
                        <p className="mt-1 text-sm text-brand-muted">{item.reason}</p>
                        <p className="mt-2 text-xs text-brand-grey">{formatDateTime(item.created_at, language)}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2"><StatusBadge status={item.priority} /><StatusBadge status={item.status} /></div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </>
  );
}

function KpiCard({ title, value, note, Icon, tone = "default" }: {
  title: string;
  value: number;
  note: string;
  Icon: typeof UserPlus;
  tone?: "default" | "warning";
}) {
  return (
    <article className="kpi-card">
      <div className={`kpi-icon ${tone === "warning" ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-brand-blue"}`}><Icon size={21} aria-hidden="true" /></div>
      <p className="mt-5 text-sm font-semibold text-brand-muted">{title}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-brand-navy">{value}</p>
      <p className="mt-2 text-xs text-brand-grey">{note}</p>
    </article>
  );
}
