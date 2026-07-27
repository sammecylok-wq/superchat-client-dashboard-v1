import { requireSupabase } from "../lib/supabase";
import type { Booking, Connection, Conversation, DashboardData, HandoverEvent } from "../types/database";

export async function getDashboardData(workspaceId: string): Promise<DashboardData> {
  const client = requireSupabase();
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kuala_Lumpur" });

  const [
    contactsCount,
    activeCount,
    bookingCount,
    handoverCount,
    conversations,
    bookings,
    connections,
    handovers,
    demoCheck,
  ] = await Promise.all([
    client.from("contacts").select("id", { count: "exact", head: true }).eq("workspace_id", workspaceId).gte("created_at", thirtyDaysAgo),
    client.from("conversations").select("id", { count: "exact", head: true }).eq("workspace_id", workspaceId).in("conversation_status", ["active", "waiting", "booking"]),
    client.from("bookings").select("id", { count: "exact", head: true }).eq("workspace_id", workspaceId).in("status", ["confirmed", "completed"]).gte("created_at", thirtyDaysAgo),
    client.from("handover_events").select("id", { count: "exact", head: true }).eq("workspace_id", workspaceId).in("status", ["open", "in_progress"]),
    client.from("conversations")
      .select("id,last_message,conversation_status,last_message_at,is_demo,contacts(display_name,phone_masked)")
      .eq("workspace_id", workspaceId)
      .order("last_message_at", { ascending: false, nullsFirst: false })
      .limit(5),
    client.from("bookings")
      .select("id,service_name,booking_date,booking_time,status,is_demo,contacts(display_name,phone_masked)")
      .eq("workspace_id", workspaceId)
      .gte("booking_date", today)
      .in("status", ["pending", "confirmed"])
      .order("booking_date", { ascending: true })
      .order("booking_time", { ascending: true })
      .limit(4),
    client.from("connections")
      .select("id,provider,status,last_synced_at,display_message,is_demo")
      .eq("workspace_id", workspaceId)
      .order("provider"),
    client.from("handover_events")
      .select("id,reason,priority,status,created_at,is_demo,contacts(display_name,phone_masked)")
      .eq("workspace_id", workspaceId)
      .in("status", ["open", "in_progress"])
      .order("created_at", { ascending: false })
      .limit(4),
    client.from("activity_logs").select("id").eq("workspace_id", workspaceId).eq("is_demo", true).limit(1),
  ]);

  const firstError = [
    contactsCount.error, activeCount.error, bookingCount.error, handoverCount.error,
    conversations.error, bookings.error, connections.error, handovers.error, demoCheck.error,
  ].find(Boolean);
  if (firstError) throw firstError;

  return {
    counts: {
      newCustomers: contactsCount.count ?? 0,
      activeConversations: activeCount.count ?? 0,
      completedBookings: bookingCount.count ?? 0,
      needsTakeover: handoverCount.count ?? 0,
    },
    conversations: (conversations.data ?? []) as unknown as Conversation[],
    bookings: (bookings.data ?? []) as unknown as Booking[],
    connections: (connections.data ?? []) as Connection[],
    handovers: (handovers.data ?? []) as unknown as HandoverEvent[],
    hasDemoData: Boolean(demoCheck.data?.length),
  };
}
