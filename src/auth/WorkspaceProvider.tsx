import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { requireSupabase } from "../lib/supabase";
import type { Profile, WorkspaceMembership } from "../types/database";
import { useAuth } from "./AuthProvider";

type WorkspaceContextValue = {
  profile: Profile | null;
  membership: WorkspaceMembership | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [membership, setMembership] = useState<WorkspaceMembership | null>(null);
  const [loading, setLoading] = useState(Boolean(user));
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setMembership(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const client = requireSupabase();
    const [profileResult, membershipResult] = await Promise.all([
      client.from("profiles").select("id,display_name,email,preferred_language,notification_email").eq("id", user.id).maybeSingle(),
      client.from("workspace_members")
        .select("id,workspace_id,user_id,role,workspaces(id,name,slug,industry,timezone,system_status,last_synced_at)")
        .eq("user_id", user.id)
        .limit(1)
        .maybeSingle(),
    ]);
    if (profileResult.error || membershipResult.error) {
      setError(profileResult.error?.message ?? membershipResult.error?.message ?? "Workspace lookup failed");
    }
    setProfile((profileResult.data as Profile | null) ?? null);
    setMembership((membershipResult.data as unknown as WorkspaceMembership | null) ?? null);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(() => ({ profile, membership, loading, error, refresh }), [error, loading, membership, profile, refresh]);
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return context;
}
