"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setBookingStatus } from "../actions";
import type { ViewingBooking, BookingStatus } from "@/lib/types";

const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "รอยืนยัน",
  confirmed: "ยืนยันแล้ว",
  cancelled: "ยกเลิก",
  done: "เสร็จสิ้น",
};

export default function BookingRow({
  booking,
  propertyTitle,
}: {
  booking: ViewingBooking;
  propertyTitle: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const dt = new Date(booking.requested_at);
  const formatted = new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(dt);

  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-line bg-surface px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink">
          {booking.name} · {booking.phone}
        </p>
        <p className="text-xs text-ink-faint">{propertyTitle ?? "ทรัพย์ถูกลบไปแล้ว"}</p>
        <p className="mt-1 text-sm font-medium text-accent-strong">{formatted}</p>
        {booking.note && <p className="mt-1 text-sm text-ink-soft">{booking.note}</p>}
      </div>
      <select
        disabled={pending}
        defaultValue={booking.status}
        onChange={(e) => {
          startTransition(async () => {
            await setBookingStatus(booking.id, e.target.value as BookingStatus);
            router.refresh();
          });
        }}
        className="flex-none rounded-md border border-line bg-paper px-2 py-1.5 text-xs text-ink"
      >
        {Object.entries(STATUS_LABEL).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
