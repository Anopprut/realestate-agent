"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setLeadStatus } from "../actions";
import type { Lead, LeadStatus } from "@/lib/types";

const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "ใหม่",
  contacted: "ติดต่อแล้ว",
  closed: "ปิดงาน",
};

export default function LeadRow({
  lead,
  propertyTitle,
}: {
  lead: Lead;
  propertyTitle: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-line bg-surface px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink">
          {lead.name} · {lead.phone}
        </p>
        {lead.email && <p className="text-xs text-ink-faint">{lead.email}</p>}
        {propertyTitle && (
          <p className="mt-1 text-xs text-ink-faint">ทรัพย์: {propertyTitle}</p>
        )}
        {lead.message && <p className="mt-1 text-sm text-ink-soft">{lead.message}</p>}
      </div>
      <select
        disabled={pending}
        defaultValue={lead.status}
        onChange={(e) => {
          startTransition(async () => {
            await setLeadStatus(lead.id, e.target.value as LeadStatus);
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
