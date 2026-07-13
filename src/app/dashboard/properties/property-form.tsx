"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createProperty, updateProperty } from "../actions";
import {
  PROVINCES,
  LISTING_TYPE_LABEL,
  PROPERTY_TYPE_LABEL,
  PROPERTY_STATUS_LABEL,
} from "@/lib/format";
import type { Property } from "@/lib/types";

const inputClass =
  "rounded-md border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-accent focus:ring-2 focus:ring-accent-soft";

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1 text-xs font-medium text-ink-soft ${className ?? ""}`}>
      {label}
      {children}
    </label>
  );
}

export default function PropertyForm({
  mode,
  agentId,
  property,
}: {
  mode: "new" | "edit";
  agentId?: string;
  property?: Property;
}) {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <form
      action={(formData) => {
        setError(null);
        setSaved(false);
        startTransition(async () => {
          const result =
            mode === "new"
              ? await createProperty(agentId!, formData)
              : await updateProperty(property!.id, formData);
          if (result?.error) {
            setError(result.error);
          } else {
            setSaved(true);
            router.refresh();
          }
        });
      }}
      className="flex flex-col gap-5"
    >
      <Field label="ชื่อทรัพย์ *" className="sm:col-span-2">
        <input
          name="title"
          required
          defaultValue={property?.title}
          placeholder="เช่น บ้านเดี่ยว 2 ชั้น ใกล้เซ็นทรัลเวสต์เกต"
          className={inputClass}
        />
      </Field>

      <Field label="รายละเอียด">
        <textarea
          name="description"
          rows={4}
          defaultValue={property?.description ?? ""}
          className={`${inputClass} resize-none`}
        />
      </Field>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label="ประเภทประกาศ">
          <select name="listing_type" defaultValue={property?.listing_type ?? "sale"} className={inputClass}>
            {Object.entries(LISTING_TYPE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="ประเภททรัพย์">
          <select name="property_type" defaultValue={property?.property_type ?? "house"} className={inputClass}>
            {Object.entries(PROPERTY_TYPE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="สถานะ">
          <select name="status" defaultValue={property?.status ?? "available"} className={inputClass}>
            {Object.entries(PROPERTY_STATUS_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="ราคา (บาท) *">
          <input
            name="price"
            type="number"
            required
            min={0}
            defaultValue={property?.price}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Field label="จังหวัด *">
          <select name="province" required defaultValue={property?.province ?? ""} className={inputClass}>
            <option value="" disabled>
              เลือกจังหวัด
            </option>
            {PROVINCES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </Field>
        <Field label="เขต/อำเภอ">
          <input name="district" defaultValue={property?.district ?? ""} className={inputClass} />
        </Field>
        <Field label="ที่อยู่ (สำหรับแผนที่)" className="sm:col-span-1">
          <input name="address" defaultValue={property?.address ?? ""} className={inputClass} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Field label="ห้องนอน">
          <input name="bedrooms" type="number" min={0} defaultValue={property?.bedrooms ?? ""} className={inputClass} />
        </Field>
        <Field label="ห้องน้ำ">
          <input name="bathrooms" type="number" min={0} defaultValue={property?.bathrooms ?? ""} className={inputClass} />
        </Field>
        <Field label="พื้นที่ (ตร.ม.)">
          <input name="area_sqm" type="number" min={0} defaultValue={property?.area_sqm ?? ""} className={inputClass} />
        </Field>
        <Field label="ละติจูด (แผนที่)">
          <input name="lat" type="text" defaultValue={property?.lat ?? ""} placeholder="13.9126" className={inputClass} />
        </Field>
        <Field label="ลองจิจูด (แผนที่)">
          <input name="lng" type="text" defaultValue={property?.lng ?? ""} placeholder="100.5677" className={inputClass} />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="ลิงก์วิดีโอทัวร์ (YouTube)">
          <input
            name="video_url"
            type="url"
            defaultValue={property?.video_url ?? ""}
            placeholder="https://youtube.com/watch?v=..."
            className={inputClass}
          />
        </Field>
        <Field label="ลิงก์ทัวร์ 360° (Kuula/Matterport)">
          <input
            name="tour_360_url"
            type="url"
            defaultValue={property?.tour_360_url ?? ""}
            placeholder="https://kuula.co/share/..."
            className={inputClass}
          />
        </Field>
      </div>

      {error && <p className="text-sm text-bad">{error}</p>}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="self-start rounded-md bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-accent-strong disabled:opacity-50"
        >
          {pending ? "กำลังบันทึก..." : mode === "new" ? "สร้างทรัพย์" : "บันทึกการแก้ไข"}
        </button>
        {saved && <span className="text-sm text-good">บันทึกแล้ว</span>}
      </div>
    </form>
  );
}
