import Link from "next/link";
import Image from "next/image";
import { sql } from "@/lib/db";
import { getAgentProfile } from "@/lib/get-agent";
import { formatPrice, PROVINCES, LISTING_TYPE_LABEL, PROPERTY_TYPE_LABEL } from "@/lib/format";
import { mapProperty, type Property, type PropertyPhoto } from "@/lib/types";
import LineButton from "@/components/line-button";

// Listings change independently of deploys — always read live from the DB.
export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ province?: string; listing_type?: string; property_type?: string }>;
}) {
  const { province, listing_type, property_type } = await searchParams;

  const agent = await getAgentProfile();

  // Filtered client-side after fetch — a single agent's listing volume is
  // small enough that this is simpler than composing dynamic SQL, and
  // avoids a query-builder dependency for three optional equality filters.
  const propertyRows = await sql`
    select * from properties where status = 'available' order by created_at desc
  `;
  let rows = (propertyRows as Record<string, unknown>[]).map(mapProperty);
  if (province) rows = rows.filter((p) => p.province === province);
  if (listing_type) rows = rows.filter((p) => p.listing_type === listing_type);
  if (property_type) rows = rows.filter((p) => p.property_type === property_type);

  const ids = rows.map((p) => p.id);
  const photoRows = ids.length
    ? await sql`
        select * from property_photos
        where property_id = any(${ids})
        order by display_order asc
      `
    : [];

  const coverByProperty = new Map<string, string>();
  for (const photo of photoRows as PropertyPhoto[]) {
    if (!coverByProperty.has(photo.property_id)) {
      coverByProperty.set(photo.property_id, photo.url);
    }
  }

  return (
    <main className="min-h-screen bg-paper">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <span className="font-display text-lg font-semibold text-ink">
            บ้านและที่ดิน
          </span>
          <Link
            href="/login"
            className="text-sm font-medium text-ink-soft hover:text-accent-strong"
          >
            สำหรับนายหน้า
          </Link>
        </div>
      </header>

      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="mb-2 font-display text-3xl font-semibold text-ink text-balance">
            ทรัพย์คุณภาพ ดูได้ทุกจังหวัด นัดดูบ้านออนไลน์ได้ทันที
          </h1>
          <p className="mb-6 text-sm leading-6 text-ink-soft">
            อยู่ไกลก็ดูทรัพย์ได้ — วิดีโอทัวร์ รูป 360° แผนที่ และนัดหมายออนไลน์
          </p>

          <form className="flex flex-wrap gap-3">
            <select
              name="province"
              defaultValue={province ?? ""}
              className="rounded-md border border-line bg-paper px-3 py-2 text-sm text-ink"
            >
              <option value="">ทุกจังหวัด</option>
              {PROVINCES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <select
              name="listing_type"
              defaultValue={listing_type ?? ""}
              className="rounded-md border border-line bg-paper px-3 py-2 text-sm text-ink"
            >
              <option value="">ขาย/เช่า</option>
              {Object.entries(LISTING_TYPE_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <select
              name="property_type"
              defaultValue={property_type ?? ""}
              className="rounded-md border border-line bg-paper px-3 py-2 text-sm text-ink"
            >
              <option value="">ทุกประเภท</option>
              {Object.entries(PROPERTY_TYPE_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-md bg-ink px-5 py-2 text-sm font-medium text-paper transition-colors hover:bg-accent-strong"
            >
              ค้นหา
            </button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-10">
        {rows.length === 0 ? (
          <p className="py-16 text-center text-sm text-ink-faint">
            ยังไม่มีทรัพย์ตามเงื่อนไขนี้
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((property: Property) => (
              <Link
                key={property.id}
                href={`/property/${property.slug}`}
                className="group overflow-hidden rounded-xl border border-line bg-surface shadow-soft transition-shadow hover:shadow-soft-lg"
              >
                <div className="relative aspect-[4/3] bg-line">
                  {coverByProperty.has(property.id) ? (
                    <Image
                      src={coverByProperty.get(property.id)!}
                      alt={property.title}
                      fill
                      className="object-cover transition-transform group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-ink-faint">
                      ไม่มีรูปภาพ
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-2.5 py-1 text-[11px] font-medium text-paper">
                    {LISTING_TYPE_LABEL[property.listing_type]}
                  </span>
                </div>
                <div className="p-4">
                  <p className="mb-1 font-display text-base font-semibold text-ink line-clamp-1">
                    {property.title}
                  </p>
                  <p className="mb-2 text-xs text-ink-faint">
                    {PROPERTY_TYPE_LABEL[property.property_type]} · {property.province}
                  </p>
                  <p className="font-display text-lg font-semibold text-accent-strong">
                    {formatPrice(property.price)}
                    {property.listing_type === "rent" && (
                      <span className="text-xs font-normal text-ink-faint"> /เดือน</span>
                    )}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <LineButton lineId={agent.line_id} />
    </main>
  );
}
