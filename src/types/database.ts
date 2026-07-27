import type { Language } from "../i18n/types";

export type WorkspaceRole = "owner" | "member" | "staff" | "superchat_admin";
export type ConnectionStatus = "connected" | "disconnected" | "action_required" | "not_configured";
export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";
export type HandoverStatus = "open" | "in_progress" | "resolved";
export type HandoverPriority = "low" | "medium" | "high";

export type Workspace = {
  id: string;
  name: string;
  slug: string;
  industry: string | null;
  timezone: string;
  system_status: string;
  last_synced_at: string | null;
};

export type Profile = {
  id: string;
  display_name: string | null;
  email: string | null;
  preferred_language: Language;
  notification_email: string | null;
};

export type WorkspaceMembership = {
  id: string;
  workspace_id: string;
  user_id: string;
  role: WorkspaceRole;
  workspaces: Workspace;
};

export type ContactSummary = {
  display_name: string | null;
  phone_masked: string | null;
};

export type Conversation = {
  id: string;
  last_message: string | null;
  conversation_status: string | null;
  last_message_at: string | null;
  is_demo: boolean;
  contacts: ContactSummary | null;
};

export type Booking = {
  id: string;
  service_name: string | null;
  booking_date: string | null;
  booking_time: string | null;
  status: BookingStatus;
  is_demo: boolean;
  contacts: ContactSummary | null;
};

export type HandoverEvent = {
  id: string;
  reason: string;
  priority: HandoverPriority;
  status: HandoverStatus;
  created_at: string;
  is_demo: boolean;
  contacts: ContactSummary | null;
};

export type Connection = {
  id: string;
  provider: "whatsapp" | "telegram" | "google_sheets" | "google_calendar";
  status: ConnectionStatus;
  last_synced_at: string | null;
  display_message: string | null;
  is_demo: boolean;
};

export type ActivityLog = {
  id: string;
  event_type: "conversation" | "booking" | "notification" | "connection" | "human_takeover" | "customer_record";
  title: string;
  description: string | null;
  metadata: Record<string, unknown>;
  is_demo: boolean;
  created_at: string;
};

export type DashboardData = {
  counts: {
    newCustomers: number;
    activeConversations: number;
    completedBookings: number;
    needsTakeover: number;
  };
  conversations: Conversation[];
  bookings: Booking[];
  connections: Connection[];
  handovers: HandoverEvent[];
  hasDemoData: boolean;
};
