"use client";

import Link from "next/link";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteProperty } from "./actions";
import { formatPrice, PROPERTY_TYPE_LABEL, PROPERTY_STATUS_LABEL } from "@/lib/format";
import type { Property } from "@/lib/types";

const STATUS_STYLE: Record<string, string> = {
  available: "bg-good-soft text-good",
  reserved: "bg-accent-soft text-accent-strong",
  sold: "bg-line text-ink-faint",
};

export default function PropertyRow({ property }: { property: Property }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-line bg-surface px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_STYLE[property.status]}`}>
            {PROPERTY_STATUS_LABEL[property.status]}
          </span>
          <p className="truncate text-sm font-medium text-ink">{property.title}</p>
        </div>
        <p className="text-xs text-ink-faint">
          {PROPERTY_TYPE_LABEL[property.property_type]} · {property.province} ·{" "}
          {formatPrice(property.price)}
        </p>
      </div>
      <div className="flex flex-none items-center gap-3 text-xs">
        <a
          href={`/property/${property.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-ink-soft hover:text-accent-strong"
        >
          ดูหน้าเว็บ
        </a>
        <Link
          href={`/dashboard/properties/${property.id}`}
          className="font-medium text-ink-soft hover:text-accent-strong"
        >
          แก้ไข
        </Link>
        <button
          disabled={pending}
          onClick={() => {
            if (!confirm("ลบทรัพย์นี้ถาวรใช่ไหม?")) return;
            startTransition(async () => {
              await deleteProperty(property.id);
              router.refresh();
            });
          }}
          className="font-medium text-bad hover:text-bad/70 disabled:opacity-50"
        >
          ลบ
        </button>
      </div>
    </div>
  );
}
