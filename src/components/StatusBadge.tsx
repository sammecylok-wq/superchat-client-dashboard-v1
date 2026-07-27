import { AlertTriangle, CheckCircle2, CircleMinus, Clock3 } from "lucide-react";
import { useLanguage } from "../i18n/useLanguage";

const statusClass: Record<string, string> = {
  connected: "status-success",
  running: "status-success",
  completed: "status-success",
  confirmed: "status-success",
  resolved: "status-success",
  active: "status-info",
  booking: "status-info",
  in_progress: "status-info",
  waiting: "status-warning",
  pending: "status-warning",
  action_required: "status-danger",
  disconnected: "status-danger",
  cancelled: "status-danger",
  open: "status-danger",
  not_configured: "status-neutral",
  closed: "status-neutral",
};

export function StatusBadge({ status }: { status: string }) {
  const { copy } = useLanguage();
  const label = (copy.status as Record<string, string>)[status] ?? status.replaceAll("_", " ");
  const Icon = ["connected", "running", "completed", "confirmed", "resolved"].includes(status)
    ? CheckCircle2
    : ["action_required", "disconnected", "cancelled", "open"].includes(status)
      ? AlertTriangle
      : ["active", "booking", "in_progress", "waiting", "pending"].includes(status)
        ? Clock3
        : CircleMinus;
  return (
    <span className={`status-badge ${statusClass[status] ?? "status-neutral"}`}>
      <Icon size={13} aria-hidden="true" />
      {label}
    </span>
  );
}
