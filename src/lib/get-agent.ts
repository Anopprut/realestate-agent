import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type Agent = {
  id: string;
  owner_id: string;
  display_name: string;
  phone: string | null;
  line_id: string | null;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
};

// Returns the agent profile owned by the signed-in user, or null if they
// haven't created one yet. Each user owns exactly one agent profile.
export async function getAgentForCurrentUser(): Promise<Agent | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("agents")
    .select("*")
    .eq("owner_id", user.id)
    .maybeSingle();

  return data;
}

// This is a single-agent deployment (one broker's own site), so the public
// pages just show whichever agent profile was created first.
export async function getPublicAgent(): Promise<Agent | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("agents")
    .select("*")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  return data;
}
