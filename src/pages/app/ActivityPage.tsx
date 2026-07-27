import { Activity } from "lucide-react";
import { useCallback, useState } from "react";
import { useWorkspace } from "../../auth/WorkspaceProvider";
import { EmptyState, ErrorState } from "../../components/Feedback";
import { PageHeader } from "../../components/PageHeader";
import { useAsyncData } from "../../hooks/useAsyncData";
import { useLanguage } from "../../i18n/useLanguage";
import { getActivity } from "../../services/activityService";
import { formatDateTime } from "../../utils/format";

const filters = ["all", "conversation", "booking", "notification", "connection", "human_takeover"] as const;

export function ActivityPage() {
  const { membership } = useWorkspace();
  const { language, copy } = useLanguage();
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const [limit, setLimit] = useState(20);
  const workspaceId = membership?.workspace_id ?? "";
  const load = useCallback(() => getActivity(workspaceId, filter, limit), [filter, limit, workspaceId]);
  const { data, loading, error, retry } = useAsyncData(load);

  return (
    <>
      <PageHeader title={copy.activity.title} intro={copy.activity.intro} />
      <div className="mb-6 flex max-w-full gap-2 overflow-x-auto pb-2" role="group" aria-label={copy.activity.title}>
        {filters.map((item) => (
          <button key={item} type="button" className={`filter-chip ${filter === item ? "filter-chip-active" : ""}`} aria-pressed={filter === item} onClick={() => { setFilter(item); setLimit(20); }}>
            {copy.activity[item]}
          </button>
        ))}
      </div>
      {loading && !data && <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />}
      {error && <ErrorState onRetry={retry} />}
      {data && (
        <section className="panel p-0">
          {data.length === 0 ? <EmptyState message={copy.activity.empty} /> : (
            <ol className="divide-y divide-brand-border">
              {data.map((item) => {
                const knownType = item.event_type in copy.activity.eventTitles;
                const title = knownType
                  ? copy.activity.eventTitles[item.event_type as keyof typeof copy.activity.eventTitles]
                  : item.title;
                return (
                  <li className="flex gap-4 p-5 sm:p-6" key={item.id}>
                    <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-blue"><Activity size={18} aria-hidden="true" /></span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold text-brand-navy">{title}</h2>
                        {item.is_demo && <span className="demo-label">{copy.common.demoData}</span>}
                      </div>
                      {item.description && <p className="mt-1 text-sm leading-6 text-brand-muted">{item.description}</p>}
                      <p className="mt-2 text-xs text-brand-grey">{formatDateTime(item.created_at, language)}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
          {data.length >= limit && (
            <div className="border-t border-brand-border p-5 text-center">
              <button type="button" className="btn-secondary" onClick={() => setLimit((value) => value + 20)}>{loading ? copy.activity.loadingMore : copy.activity.loadMore}</button>
            </div>
          )}
        </section>
      )}
    </>
  );
}
