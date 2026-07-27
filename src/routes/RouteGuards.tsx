import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { useWorkspace } from "../auth/WorkspaceProvider";
import { BrandLoading, ErrorState } from "../components/Feedback";
import { useLanguage } from "../i18n/useLanguage";
import { createWhatsAppSupportUrl } from "../utils/support";

export function PublicOnlyRoute() {
  const { session, loading } = useAuth();
  if (loading) return <BrandLoading />;
  return session ? <Navigate to="/app/dashboard" replace /> : <Outlet />;
}

export function ProtectedRoute() {
  const { session, loading: authLoading } = useAuth();
  const { membership, loading, error, refresh } = useWorkspace();
  const { language, copy } = useLanguage();
  const location = useLocation();

  if (authLoading) return <BrandLoading message={copy.auth.protectedLoading} />;
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (loading) return <BrandLoading message={copy.auth.protectedLoading} />;
  if (error) return <ErrorState message={copy.common.unexpectedError} onRetry={() => void refresh()} />;
  if (!membership) {
    const supportUrl = createWhatsAppSupportUrl({
      language,
      workspaceName: "Workspace not assigned",
      email: session.user.email ?? "",
      currentPath: location.pathname,
    });
    return (
      <main className="flex min-h-screen items-center justify-center bg-brand-surface p-6">
        <section className="card max-w-lg text-center">
          <h1 className="text-2xl font-bold text-brand-navy">{copy.auth.membershipTitle}</h1>
          <p className="mt-4 leading-7 text-brand-muted">{copy.auth.membershipMissing}</p>
          <a href={supportUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-6">{copy.common.contactSupport}</a>
        </section>
      </main>
    );
  }
  return <Outlet />;
}
