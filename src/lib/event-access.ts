import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Who may do what with an event: the owner (or an admin) can do everything;
 * editors the owner added can edit the page and manage guests, but not pay, delete or add editors.
 * The database enforces the same rules; this is for showing the right pages and buttons.
 */
export async function eventAccess(supabase: SupabaseClient, eventId: string) {
  const [owns, manage] = await Promise.all([
    supabase.rpc("owns_event", { eid: eventId }),
    supabase.rpc("can_manage_event", { eid: eventId }),
  ]);
  const isOwner = owns.data === true;
  return { isOwner, canManage: isOwner || manage.data === true };
}
