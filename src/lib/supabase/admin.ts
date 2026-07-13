import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Service-role client for server-only code paths (API routes) that need to
// read/write before an agent is authenticated: the public lead/booking
// forms. Never import this in a Client Component or leak the key to the
// browser.
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}
