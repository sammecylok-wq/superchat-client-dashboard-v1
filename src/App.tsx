import { Navigate, Route, Routes } from "react-router-dom";
import { WorkspaceProvider } from "./auth/WorkspaceProvider";
import { ConfigurationRequired } from "./components/ConfigurationRequired";
import { AppLayout } from "./layouts/AppLayout";
import { supabaseConfigured } from "./lib/supabase";
import { ActivityPage } from "./pages/app/ActivityPage";
import { ConnectionsPage } from "./pages/app/ConnectionsPage";
import { DashboardPage } from "./pages/app/DashboardPage";
import { SettingsPage } from "./pages/app/SettingsPage";
import { SupportPage } from "./pages/app/SupportPage";
import { ForgotPasswordPage } from "./pages/auth/ForgotPasswordPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { ResetPasswordPage } from "./pages/auth/ResetPasswordPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProtectedRoute, PublicOnlyRoute } from "./routes/RouteGuards";

export default function App() {
  if (!supabaseConfigured) return <ConfigurationRequired />;

  return (
    <WorkspaceProvider>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        </Route>
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="connections" element={<ConnectionsPage />} />
            <Route path="activity" element={<ActivityPage />} />
            <Route path="support" element={<SupportPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </WorkspaceProvider>
  );
}
