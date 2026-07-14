import { sql } from "@/lib/db";
import type { Lead } from "@/lib/types";
import LeadRow from "./lead-row";

export default async function LeadsPage() {
  const rows = (await sql`
    select l.*, p.title as property_title
    from leads l
    left join properties p on p.id = l.property_id
    order by l.created_at desc
  `) as (Lead & { property_title: string | null })[];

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
            <LeadRow key={lead.id} lead={lead} propertyTitle={lead.property_title} />
          ))}
        </div>
      )}
    </div>
  );
}
