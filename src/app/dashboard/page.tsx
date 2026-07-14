import Link from "next/link";
import { sql } from "@/lib/db";
import { mapProperty } from "@/lib/types";
import PropertyRow from "./property-row";

export default async function DashboardPage() {
  const rows = (await sql`select * from properties order by created_at desc`).map((row) =>
    mapProperty(row as Record<string, unknown>)
  );

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-lg font-semibold text-ink">ทรัพย์ทั้งหมด</h1>
          <p className="text-sm text-ink-soft">{rows.length} รายการ</p>
        </div>
        <Link
          href="/dashboard/properties/new"
          className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-accent-strong"
        >
          + เพิ่มทรัพย์
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line px-5 py-14 text-center">
          <p className="text-sm text-ink-soft">
            ยังไม่มีทรัพย์ กด{" "}
            <Link href="/dashboard/properties/new" className="font-medium text-accent-strong underline underline-offset-2">
              เพิ่มทรัพย์
            </Link>{" "}
            เพื่อเริ่มต้น
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {rows.map((property) => (
            <PropertyRow key={property.id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
}
