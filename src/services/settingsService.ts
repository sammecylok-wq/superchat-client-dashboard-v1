import type { Language } from "../i18n/types";
import { requireSupabase } from "../lib/supabase";

type UpdateProfileInput = {
  userId: string;
  displayName: string;
  notificationEmail: string;
  preferredLanguage: Language;
};

export async function updateProfile(input: UpdateProfileInput) {
  const { error } = await requireSupabase()
    .from("profiles")
    .update({
      display_name: input.displayName.trim() || null,
      notification_email: input.notificationEmail.trim() || null,
      preferred_language: input.preferredLanguage,
    })
    .eq("id", input.userId);
  if (error) throw error;
}
