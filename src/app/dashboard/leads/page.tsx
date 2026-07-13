import { redirect } from "next/navigation";
import { getAgentForCurrentUser } from "@/lib/get-agent";
import { createClient } from "@/lib/supabase/server";
import type { Lead, Property } from "@/lib/types";
import LeadRow from "./lead-row";

export default async function LeadsPage() {
  const agent = await getAgentForCurrentUser();
  if (!agent) redirect("/dashboard");

  const supabase = await createClient();
  const { data: leads } = await supabase
    .from("leads")
    .select("*")
    .eq("agent_id", agent.id)
    .order("created_at", { ascending: false });

  const rows = (leads ?? []) as Lead[];
  const propertyIds = [...new Set(rows.map((l) => l.property_id).filter(Boolean))] as string[];
  const { data: properties } = propertyIds.length
    ? await supabase.from("properties").select("id, title").in("id", propertyIds)
    : { data: [] as Pick<Property, "id" | "title">[] };

  const titleById = new Map((properties ?? []).map((p) => [p.id, p.title]));

  return (
    <div>
      <h1 className="mb-1 font-display text-lg font-semibold text-ink">ลีดที่สนใจ</h1>
      <p className="mb-6 text-sm text-ink-soft">{rows.length} รายการ</p>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-5 py-14 text-center text-sm text-ink-soft">
          ยังไม่มีลีดเข้ามา
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {rows.map((lead) => (
            <LeadRow
              key={lead.id}
              lead={lead}
              propertyTitle={lead.property_id ? titleById.get(lead.property_id) ?? null : null}
            />
          ))}
        </div>
      )}
    </div>
  );
}
