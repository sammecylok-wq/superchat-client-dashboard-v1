import { useEffect, useState } from "react";
import { Activity, Cable, Headphones, LayoutDashboard, LogOut, Menu, Settings, X } from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Brand } from "../components/Brand";
import { LanguageSwitcher } from "../components/LanguageSwitcher";
import { StatusBadge } from "../components/StatusBadge";
import { useAuth } from "../auth/AuthProvider";
import { useWorkspace } from "../auth/WorkspaceProvider";
import { useLanguage } from "../i18n/useLanguage";
import { formatDateTime, initials } from "../utils/format";

const navItems = [
  { key: "dashboard", to: "/app/dashboard", Icon: LayoutDashboard },
  { key: "connections", to: "/app/connections", Icon: Cable },
  { key: "activity", to: "/app/activity", Icon: Activity },
  { key: "support", to: "/app/support", Icon: Headphones },
  { key: "settings", to: "/app/settings", Icon: Settings },
] as const;

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { signOut, user } = useAuth();
  const { membership, profile } = useWorkspace();
  const { language, setLanguage, copy } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const workspace = membership?.workspaces;

  useEffect(() => setMenuOpen(false), [location.pathname]);
  useEffect(() => {
    if (profile?.preferred_language) setLanguage(profile.preferred_language);
  }, [profile?.preferred_language, setLanguage]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.body.classList.add("menu-open");
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("menu-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const logout = async () => {
    if (!window.confirm(copy.nav.logoutConfirm)) return;
    await signOut();
    navigate("/login", { replace: true });
  };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-brand-border p-5"><Brand compact /></div>
      <div className="border-b border-brand-border px-5 py-5">
        <p className="text-sm font-bold leading-5 text-brand-navy">{workspace?.name}</p>
        <p className="mt-1 text-xs leading-5 text-brand-muted">{workspace?.industry ?? copy.common.notAvailable}</p>
      </div>
      <nav className="flex-1 space-y-1 p-3" aria-label={copy.nav.sidebar}>
        {navItems.map(({ key, to, Icon }) => (
          <NavLink key={key} to={to} className={({ isActive }) => `sidebar-link ${isActive ? "sidebar-link-active" : ""}`}>
            <Icon size={19} aria-hidden="true" />
            {(copy.nav as Record<string, string>)[key]}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-brand-border p-3">
        <button type="button" className="sidebar-link w-full text-left" onClick={logout}>
          <LogOut size={19} aria-hidden="true" />
          {copy.nav.logout}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-surface">
      <a className="skip-link" href="#main-content">{copy.common.skip}</a>
      <aside className="app-sidebar">{sidebar}</aside>
      {menuOpen && (
        <>
          <button className="drawer-overlay" type="button" aria-label={copy.nav.closeMenu} onClick={() => setMenuOpen(false)} />
          <aside className="mobile-drawer" aria-label={copy.nav.sidebar}>
            <button type="button" className="absolute right-4 top-4 rounded-lg p-2 text-brand-muted hover:bg-brand-surface" onClick={() => setMenuOpen(false)} aria-label={copy.nav.closeMenu}>
              <X size={22} />
            </button>
            <div className="border-b border-brand-border px-5 py-4"><LanguageSwitcher mobile onChange={() => setMenuOpen(false)} /></div>
            {sidebar}
          </aside>
        </>
      )}
      <div className="lg:pl-[260px]">
        <header className="app-topbar">
          <button type="button" className="mobile-menu-button" aria-label={copy.nav.menu} aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
            <Menu size={22} />
          </button>
          <div className="hidden min-w-0 sm:block">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">{copy.topbar.system}</span>
              <StatusBadge status={workspace?.system_status ?? "unknown"} />
            </div>
            <p className="mt-1 truncate text-xs text-brand-muted">
              {copy.common.lastSynced}: {formatDateTime(workspace?.last_synced_at, language) ?? copy.common.notSynced}
            </p>
          </div>
          <div className="ml-auto flex min-w-0 items-center gap-3 sm:gap-5">
            <div className="hidden lg:block"><LanguageSwitcher /></div>
            <div className="hidden min-w-0 text-right sm:block">
              <p className="max-w-[220px] truncate text-sm font-semibold text-brand-navy">{profile?.display_name || user?.email}</p>
              <p className="max-w-[220px] truncate text-xs text-brand-muted">{workspace?.name}</p>
            </div>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-navy text-sm font-bold text-white" aria-hidden="true">
              {initials(profile?.display_name, user?.email)}
            </span>
          </div>
        </header>
        <main id="main-content" className="app-main" tabIndex={-1}><Outlet /></main>
      </div>
    </div>
  );
}
