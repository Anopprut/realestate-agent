"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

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

async function uniqueSlug(
  supabase: Awaited<ReturnType<typeof createClient>>,
  base: string
) {
  let slug = base;
  for (let i = 0; i < 5; i++) {
    const { data: existing } = await supabase
      .from("properties")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (!existing) return slug;
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  return slug;
}

export async function createAgentProfile(formData: FormData) {
  const displayName = String(formData.get("display_name") ?? "").trim();
  if (!displayName) return { error: "กรอกชื่อที่ใช้แสดงก่อน" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "unauthorized" };

  const { error } = await supabase.from("agents").insert({
    owner_id: user.id,
    display_name: displayName,
  });

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  return { error: null };
}

export async function updateAgentProfile(agentId: string, formData: FormData) {
  const displayName = String(formData.get("display_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const lineId = String(formData.get("line_id") ?? "").trim() || null;
  const bio = String(formData.get("bio") ?? "").trim() || null;
  if (!displayName) return { error: "กรอกชื่อที่ใช้แสดงก่อน" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("agents")
    .update({ display_name: displayName, phone, line_id: lineId, bio })
    .eq("id", agentId);

  if (error) return { error: error.message };

  revalidatePath("/dashboard/profile");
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

export async function createProperty(agentId: string, formData: FormData) {
  const input = readPropertyInput(formData);
  if (!input.title) return { error: "กรอกชื่อทรัพย์ก่อน" };
  if (!input.province) return { error: "เลือกจังหวัดก่อน" };
  const price = Number(input.price);
  if (!price || price <= 0) return { error: "กรอกราคาให้ถูกต้อง" };

  const supabase = await createClient();
  const base = slugify(input.title) || randomSlug();
  const slug = await uniqueSlug(supabase, base);

  const { data, error } = await supabase
    .from("properties")
    .insert({
      agent_id: agentId,
      title: input.title,
      slug,
      description: input.description || null,
      listing_type: input.listing_type,
      property_type: input.property_type,
      price,
      province: input.province,
      district: input.district || null,
      address: input.address || null,
      lat: input.lat ? Number(input.lat) : null,
      lng: input.lng ? Number(input.lng) : null,
      bedrooms: input.bedrooms ? Number(input.bedrooms) : null,
      bathrooms: input.bathrooms ? Number(input.bathrooms) : null,
      area_sqm: input.area_sqm ? Number(input.area_sqm) : null,
      video_url: input.video_url || null,
      tour_360_url: input.tour_360_url || null,
      status: input.status,
    })
    .select("id")
    .single();

  if (error || !data) return { error: error?.message ?? "สร้างทรัพย์ไม่สำเร็จ" };

  revalidatePath("/dashboard");
  redirect(`/dashboard/properties/${data.id}`);
}

export async function updateProperty(propertyId: string, formData: FormData) {
  const input = readPropertyInput(formData);
  if (!input.title) return { error: "กรอกชื่อทรัพย์ก่อน" };
  if (!input.province) return { error: "เลือกจังหวัดก่อน" };
  const price = Number(input.price);
  if (!price || price <= 0) return { error: "กรอกราคาให้ถูกต้อง" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("properties")
    .update({
      title: input.title,
      description: input.description || null,
      listing_type: input.listing_type,
      property_type: input.property_type,
      price,
      province: input.province,
      district: input.district || null,
      address: input.address || null,
      lat: input.lat ? Number(input.lat) : null,
      lng: input.lng ? Number(input.lng) : null,
      bedrooms: input.bedrooms ? Number(input.bedrooms) : null,
      bathrooms: input.bathrooms ? Number(input.bathrooms) : null,
      area_sqm: input.area_sqm ? Number(input.area_sqm) : null,
      video_url: input.video_url || null,
      tour_360_url: input.tour_360_url || null,
      status: input.status,
    })
    .eq("id", propertyId);

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/properties/${propertyId}`);
  return { error: null };
}

export async function deleteProperty(propertyId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("properties").delete().eq("id", propertyId);
  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  return { error: null };
}

export async function setLeadStatus(
  leadId: string,
  status: "new" | "contacted" | "closed"
) {
  const supabase = await createClient();
  const { error } = await supabase.from("leads").update({ status }).eq("id", leadId);
  if (error) return { error: error.message };

  revalidatePath("/dashboard/leads");
  return { error: null };
}

export async function setBookingStatus(
  bookingId: string,
  status: "pending" | "confirmed" | "cancelled" | "done"
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("viewing_bookings")
    .update({ status })
    .eq("id", bookingId);
  if (error) return { error: error.message };

  revalidatePath("/dashboard/bookings");
  return { error: null };
}
