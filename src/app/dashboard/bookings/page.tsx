import { redirect } from "next/navigation";
import { getAgentForCurrentUser } from "@/lib/get-agent";
import { createClient } from "@/lib/supabase/server";
import type { ViewingBooking, Property } from "@/lib/types";
import BookingRow from "./booking-row";

export default async function BookingsPage() {
  const agent = await getAgentForCurrentUser();
  if (!agent) redirect("/dashboard");

  const supabase = await createClient();
  const { data: bookings } = await supabase
    .from("viewing_bookings")
    .select("*")
    .eq("agent_id", agent.id)
    .order("requested_at", { ascending: true });

  const rows = (bookings ?? []) as ViewingBooking[];
  const propertyIds = [...new Set(rows.map((b) => b.property_id))];
  const { data: properties } = propertyIds.length
    ? await supabase.from("properties").select("id, title").in("id", propertyIds)
    : { data: [] as Pick<Property, "id" | "title">[] };

  const titleById = new Map((properties ?? []).map((p) => [p.id, p.title]));

  return (
    <div>
      <h1 className="mb-1 font-display text-lg font-semibold text-ink">คำขอนัดดูบ้าน</h1>
      <p className="mb-6 text-sm text-ink-soft">{rows.length} รายการ</p>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-5 py-14 text-center text-sm text-ink-soft">
          ยังไม่มีคำขอนัดดูบ้าน
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {rows.map((booking) => (
            <BookingRow
              key={booking.id}
              booking={booking}
              propertyTitle={titleById.get(booking.property_id) ?? null}
            />
          ))}
        </div>
      )}
    </div>
  );
}
