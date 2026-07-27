import { requireSupabase } from "../lib/supabase";

type CreateSupportRequest = {
  workspaceId: string;
  userId: string;
  subject: string;
  category: string;
  description: string;
  priority: string;
};

export async function createSupportRequest(input: CreateSupportRequest) {
  const { error } = await requireSupabase().from("support_requests").insert({
    workspace_id: input.workspaceId,
    created_by: input.userId,
    subject: input.subject.trim(),
    category: input.category,
    description: input.description.trim(),
    priority: input.priority,
  });
  if (error) throw error;
}
