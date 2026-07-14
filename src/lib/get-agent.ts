import { sql } from "@/lib/db";

export type AgentProfile = {
  id: number;
  display_name: string;
  phone: string | null;
  line_id: string | null;
  bio: string | null;
  avatar_url: string | null;
  updated_at: string;
};

// Single-tenant app: there is always exactly one agent_profile row (id=1),
// seeded by the schema migration. Used by both public pages and the
// dashboard — there's no per-user scoping anymore.
export async function getAgentProfile(): Promise<AgentProfile> {
  const rows = await sql`select * from agent_profile where id = 1`;
  return rows[0] as AgentProfile;
}
