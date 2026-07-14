import { sql } from "@/lib/db";
import type { ViewingBooking } from "@/lib/types";
import BookingRow from "./booking-row";

export default async function BookingsPage() {
  const rows = (await sql`
    select b.*, p.title as property_title
    from viewing_bookings b
    left join properties p on p.id = b.property_id
    order by b.requested_at asc
  `) as (ViewingBooking & { property_title: string | null })[];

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
            <BookingRow key={booking.id} booking={booking} propertyTitle={booking.property_title} />
          ))}
        </div>
      )}
    </div>
  );
}
