import { notFound, redirect } from "next/navigation";
import { getAgentForCurrentUser } from "@/lib/get-agent";
import { createClient } from "@/lib/supabase/server";
import type { Property, PropertyPhoto } from "@/lib/types";
import PropertyForm from "../property-form";
import PhotoManager from "./photo-manager";

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const agent = await getAgentForCurrentUser();
  if (!agent) redirect("/dashboard");

  const supabase = await createClient();
  const { data: property } = await supabase
    .from("properties")
    .select("*")
    .eq("id", id)
    .maybeSingle<Property>();

  if (!property) notFound();

  const { data: photos } = await supabase
    .from("property_photos")
    .select("*")
    .eq("property_id", id)
    .order("display_order", { ascending: true });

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
        <PhotoManager propertyId={property.id} initialPhotos={(photos ?? []) as PropertyPhoto[]} />
      </section>

      <section className="rounded-xl border border-line bg-surface p-5 shadow-soft">
        <PropertyForm mode="edit" property={property} />
      </section>
    </div>
  );
}
