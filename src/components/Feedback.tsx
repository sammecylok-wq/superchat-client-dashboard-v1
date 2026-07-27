import { AlertCircle, Inbox, RefreshCw } from "lucide-react";
import { useLanguage } from "../i18n/useLanguage";

export function BrandLoading({ message }: { message?: string }) {
  const { copy } = useLanguage();
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-6 text-center" aria-live="polite" aria-busy="true">
      <span className="brand-spinner" aria-hidden="true" />
      <p className="mt-5 font-semibold text-brand-navy">{message ?? copy.common.loading}</p>
    </div>
  );
}

export function ErrorState({ onRetry, message }: { onRetry: () => void; message?: string }) {
  const { copy } = useLanguage();
  return (
    <div className="empty-state" role="alert">
      <AlertCircle className="text-red-600" size={28} aria-hidden="true" />
      <p>{message ?? copy.common.unexpectedError}</p>
      <button className="btn-secondary" type="button" onClick={onRetry}>
        <RefreshCw size={16} aria-hidden="true" />
        {copy.common.retry}
      </button>
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="empty-state">
      <Inbox className="text-brand-grey" size={28} aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}

export function CardSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Loading" aria-busy="true">
      {Array.from({ length: count }, (_, index) => <div className="h-32 animate-pulse rounded-2xl bg-slate-200" key={index} />)}
    </div>
  );
}
