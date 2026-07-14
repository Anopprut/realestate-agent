import { notFound } from "next/navigation";
import Link from "next/link";
import { sql } from "@/lib/db";
import {
  formatPrice,
  LISTING_TYPE_LABEL,
  PROPERTY_TYPE_LABEL,
  PROPERTY_STATUS_LABEL,
} from "@/lib/format";
import { toEmbedUrl, googleMapsEmbedUrl } from "@/lib/embed";
import { getAgentProfile } from "@/lib/get-agent";
import { mapProperty, type PropertyPhoto } from "@/lib/types";
import LineButton from "@/components/line-button";
import PhotoGallery from "./photo-gallery";
import LeadForm from "./lead-form";
import BookingForm from "./booking-form";

// Status/photos/price can change any time — always read live from the DB.
export const dynamic = "force-dynamic";

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const agent = await getAgentProfile();

  const propertyRows = await sql`select * from properties where slug = ${slug} limit 1`;
  if (propertyRows.length === 0) notFound();
  const property = mapProperty(propertyRows[0] as Record<string, unknown>);

  const photos = await sql`
    select * from property_photos
    where property_id = ${property.id}
    order by display_order asc
  `;

  const mapUrl = googleMapsEmbedUrl({
    lat: property.lat,
    lng: property.lng,
    address: property.address,
  });

  return (
    <main className="min-h-screen bg-paper">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link href="/" className="font-display text-lg font-semibold text-ink">
            บ้านและที่ดิน
          </Link>
          <Link href="/" className="text-sm font-medium text-ink-soft hover:text-accent-strong">
            ← กลับหน้ารวมทรัพย์
          </Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-6 py-10 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <PhotoGallery photos={photos as PropertyPhoto[]} title={property.title} />

          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-medium text-paper">
                {LISTING_TYPE_LABEL[property.listing_type]}
              </span>
              {property.status !== "available" && (
                <span className="rounded-full bg-bad-soft px-2.5 py-1 text-[11px] font-medium text-bad">
                  {PROPERTY_STATUS_LABEL[property.status]}
                </span>
              )}
            </div>
            <h1 className="mb-1 font-display text-2xl font-semibold text-ink text-balance">
              {property.title}
            </h1>
            <p className="mb-3 text-sm text-ink-faint">
              {PROPERTY_TYPE_LABEL[property.property_type]} · {property.district ? `${property.district}, ` : ""}
              {property.province}
            </p>
            <p className="mb-4 font-display text-2xl font-semibold text-accent-strong">
              {formatPrice(property.price)}
              {property.listing_type === "rent" && (
                <span className="text-sm font-normal text-ink-faint"> /เดือน</span>
              )}
            </p>

            <div className="mb-5 flex flex-wrap gap-4 text-sm text-ink-soft">
              {property.bedrooms != null && <span>🛏 {property.bedrooms} ห้องนอน</span>}
              {property.bathrooms != null && <span>🛁 {property.bathrooms} ห้องน้ำ</span>}
              {property.area_sqm != null && <span>📐 {property.area_sqm} ตร.ม.</span>}
            </div>

            {property.description && (
              <p className="whitespace-pre-wrap text-sm leading-7 text-ink-soft">
                {property.description}
              </p>
            )}
          </div>

          {property.video_url && (
            <div>
              <h2 className="mb-2 font-display text-base font-semibold text-ink">วิดีโอทัวร์</h2>
              <div className="aspect-video overflow-hidden rounded-xl">
                <iframe
                  src={toEmbedUrl(property.video_url)}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {property.tour_360_url && (
            <div>
              <h2 className="mb-2 font-display text-base font-semibold text-ink">ทัวร์ 360°</h2>
              <div className="aspect-video overflow-hidden rounded-xl">
                <iframe src={property.tour_360_url} className="h-full w-full" allowFullScreen />
              </div>
            </div>
          )}

          {mapUrl && (
            <div>
              <h2 className="mb-2 font-display text-base font-semibold text-ink">แผนที่</h2>
              <div className="aspect-video overflow-hidden rounded-xl">
                <iframe src={mapUrl} className="h-full w-full border-0" loading="lazy" />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <div className="rounded-xl border border-line bg-surface p-5 shadow-soft">
            <h2 className="mb-3 font-display text-base font-semibold text-ink">นัดดูบ้าน</h2>
            <BookingForm slug={property.slug} />
          </div>
          <div className="rounded-xl border border-line bg-surface p-5 shadow-soft">
            <h2 className="mb-3 font-display text-base font-semibold text-ink">สอบถามข้อมูลเพิ่มเติม</h2>
            <LeadForm slug={property.slug} />
          </div>
        </div>
      </div>

      <LineButton lineId={agent.line_id} />
    </main>
  );
}
