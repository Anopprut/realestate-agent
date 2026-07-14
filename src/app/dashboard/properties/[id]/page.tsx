import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { mapProperty, type PropertyPhoto } from "@/lib/types";
import PropertyForm from "../property-form";
import PhotoManager from "./photo-manager";

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const propertyRows = await sql`select * from properties where id = ${id} limit 1`;
  if (propertyRows.length === 0) notFound();
  const property = mapProperty(propertyRows[0] as Record<string, unknown>);

  const photos = await sql`
    select * from property_photos where property_id = ${id} order by display_order asc
  `;

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <div>
        <h1 className="mb-1 font-display text-lg font-semibold text-ink">แก้ไขทรัพย์</h1>
        <a
          href={`/property/${property.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-ink-soft underline underline-offset-2 hover:text-accent-strong"
        >
          ดูหน้าเว็บจริง ↗
        </a>
      </div>

      <section className="rounded-xl border border-line bg-surface p-5 shadow-soft">
        <h2 className="mb-3 text-sm font-semibold text-ink">รูปภาพ</h2>
        <PhotoManager propertyId={property.id} initialPhotos={photos as PropertyPhoto[]} />
      </section>

      <section className="rounded-xl border border-line bg-surface p-5 shadow-soft">
        <PropertyForm mode="edit" property={property} />
      </section>
    </div>
  );
}
