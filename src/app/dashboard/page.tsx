import Link from "next/link";
import { getAgentForCurrentUser } from "@/lib/get-agent";
import { createClient } from "@/lib/supabase/server";
import CreateAgentForm from "./create-agent-form";
import PropertyRow from "./property-row";
import type { Property } from "@/lib/types";

export default async function DashboardPage() {
  const agent = await getAgentForCurrentUser();

  if (!agent) {
    return (
      <div className="max-w-md">
        <h1 className="mb-1 font-display text-lg font-semibold text-ink">
          ตั้งค่าโปรไฟล์นายหน้า
        </h1>
        <p className="mb-5 text-sm text-ink-soft">
          ใช้ชื่อนี้แสดงในหน้าเว็บสาธารณะของคุณ
        </p>
        <CreateAgentForm />
      </div>
    );
  }

  const supabase = await createClient();
  const { data: properties } = await supabase
    .from("properties")
    .select("*")
    .eq("agent_id", agent.id)
    .order("created_at", { ascending: false });

  const rows = (properties ?? []) as Property[];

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
