import { requireSupabase } from "../lib/supabase";
import type { Connection } from "../types/database";

export async function getConnections(workspaceId: string) {
  const { data, error } = await requireSupabase()
    .from("connections")
    .select("id,provider,status,last_synced_at,display_message,is_demo")
    .eq("workspace_id", workspaceId)
    .order("provider");
  if (error) throw error;
  return (data ?? []) as Connection[];
}
