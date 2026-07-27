import { requireSupabase } from "../lib/supabase";
import type { ActivityLog } from "../types/database";

export async function getActivity(workspaceId: string, eventType: string, limit: number) {
  let query = requireSupabase()
    .from("activity_logs")
    .select("id,event_type,title,description,metadata,is_demo,created_at")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (eventType !== "all") query = query.eq("event_type", eventType);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as ActivityLog[];
}
