"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { requireSession } from "@/lib/session";

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function randomSlug() {
  return `property-${Math.random().toString(36).slice(2, 8)}`;
}

async function uniqueSlug(base: string) {
  let slug = base;
  for (let i = 0; i < 5; i++) {
    const existing = await sql`select id from properties where slug = ${slug} limit 1`;
    if (existing.length === 0) return slug;
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  return slug;
}

export async function updateAgentProfile(formData: FormData) {
  await requireSession();

  const displayName = String(formData.get("display_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const lineId = String(formData.get("line_id") ?? "").trim() || null;
  const bio = String(formData.get("bio") ?? "").trim() || null;
  if (!displayName) return { error: "กรอกชื่อที่ใช้แสดงก่อน" };

  await sql`
    update agent_profile
    set display_name = ${displayName}, phone = ${phone}, line_id = ${lineId},
        bio = ${bio}, updated_at = now()
    where id = 1
  `;

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard");
  return { error: null };
}

type PropertyInput = {
  title: string;
  description: string;
  listing_type: string;
  property_type: string;
  price: string;
  province: string;
  district: string;
  address: string;
  lat: string;
  lng: string;
  bedrooms: string;
  bathrooms: string;
  area_sqm: string;
  video_url: string;
  tour_360_url: string;
  status: string;
};

function readPropertyInput(formData: FormData): PropertyInput {
  return {
    title: String(formData.get("title") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    listing_type: String(formData.get("listing_type") ?? "sale"),
    property_type: String(formData.get("property_type") ?? "house"),
    price: String(formData.get("price") ?? ""),
    province: String(formData.get("province") ?? "").trim(),
    district: String(formData.get("district") ?? "").trim(),
    address: String(formData.get("address") ?? "").trim(),
    lat: String(formData.get("lat") ?? ""),
    lng: String(formData.get("lng") ?? ""),
    bedrooms: String(formData.get("bedrooms") ?? ""),
    bathrooms: String(formData.get("bathrooms") ?? ""),
    area_sqm: String(formData.get("area_sqm") ?? ""),
    video_url: String(formData.get("video_url") ?? "").trim(),
    tour_360_url: String(formData.get("tour_360_url") ?? "").trim(),
    status: String(formData.get("status") ?? "available"),
  };
}

export async function createProperty(formData: FormData) {
  await requireSession();

  const input = readPropertyInput(formData);
  if (!input.title) return { error: "กรอกชื่อทรัพย์ก่อน" };
  if (!input.province) return { error: "เลือกจังหวัดก่อน" };
  const price = Number(input.price);
  if (!price || price <= 0) return { error: "กรอกราคาให้ถูกต้อง" };

  const base = slugify(input.title) || randomSlug();
  const slug = await uniqueSlug(base);

  const rows = await sql`
    insert into properties (
      title, slug, description, listing_type, property_type, price,
      province, district, address, lat, lng, bedrooms, bathrooms, area_sqm,
      video_url, tour_360_url, status
    ) values (
      ${input.title}, ${slug}, ${input.description || null}, ${input.listing_type},
      ${input.property_type}, ${price}, ${input.province}, ${input.district || null},
      ${input.address || null}, ${input.lat ? Number(input.lat) : null},
      ${input.lng ? Number(input.lng) : null}, ${input.bedrooms ? Number(input.bedrooms) : null},
      ${input.bathrooms ? Number(input.bathrooms) : null}, ${input.area_sqm ? Number(input.area_sqm) : null},
      ${input.video_url || null}, ${input.tour_360_url || null}, ${input.status}
    )
    returning id
  `;

  const id = (rows[0] as { id: string }).id;
  revalidatePath("/dashboard");
  redirect(`/dashboard/properties/${id}`);
}

export async function updateProperty(propertyId: string, formData: FormData) {
  await requireSession();

  const input = readPropertyInput(formData);
  if (!input.title) return { error: "กรอกชื่อทรัพย์ก่อน" };
  if (!input.province) return { error: "เลือกจังหวัดก่อน" };
  const price = Number(input.price);
  if (!price || price <= 0) return { error: "กรอกราคาให้ถูกต้อง" };

  await sql`
    update properties set
      title = ${input.title}, description = ${input.description || null},
      listing_type = ${input.listing_type}, property_type = ${input.property_type},
      price = ${price}, province = ${input.province}, district = ${input.district || null},
      address = ${input.address || null}, lat = ${input.lat ? Number(input.lat) : null},
      lng = ${input.lng ? Number(input.lng) : null},
      bedrooms = ${input.bedrooms ? Number(input.bedrooms) : null},
      bathrooms = ${input.bathrooms ? Number(input.bathrooms) : null},
      area_sqm = ${input.area_sqm ? Number(input.area_sqm) : null},
      video_url = ${input.video_url || null}, tour_360_url = ${input.tour_360_url || null},
      status = ${input.status}
    where id = ${propertyId}
  `;

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/properties/${propertyId}`);
  return { error: null };
}

export async function deleteProperty(propertyId: string) {
  await requireSession();
  await sql`delete from properties where id = ${propertyId}`;
  revalidatePath("/dashboard");
  return { error: null };
}

export async function setLeadStatus(leadId: string, status: "new" | "contacted" | "closed") {
  await requireSession();
  await sql`update leads set status = ${status} where id = ${leadId}`;
  revalidatePath("/dashboard/leads");
  return { error: null };
}

export async function setBookingStatus(
  bookingId: string,
  status: "pending" | "confirmed" | "cancelled" | "done"
) {
  await requireSession();
  await sql`update viewing_bookings set status = ${status} where id = ${bookingId}`;
  revalidatePath("/dashboard/bookings");
  return { error: null };
}
