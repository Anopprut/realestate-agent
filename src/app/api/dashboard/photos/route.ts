import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const MAX_PHOTO_BYTES = 8 * 1024 * 1024; // 8MB
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

async function verifyOwnership(propertyId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // RLS on `properties` already scopes this select to the caller's own
  // agent profile, so a non-empty result proves ownership.
  const { data: property } = await supabase
    .from("properties")
    .select("id")
    .eq("id", propertyId)
    .maybeSingle();

  return property ? property.id : null;
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const propertyId = String(formData.get("property_id") ?? "");
  const file = formData.get("photo");

  if (!propertyId || !(file instanceof File)) {
    return NextResponse.json({ error: "missing property_id or photo" }, { status: 400 });
  }
  if (!(await verifyOwnership(propertyId))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 403 });
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return NextResponse.json({ error: "รูปต้องไม่เกิน 8MB" }, { status: 400 });
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json({ error: "รองรับเฉพาะไฟล์ JPEG, PNG, WebP" }, { status: 400 });
  }

  const admin = createAdminClient();
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${propertyId}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await admin.storage
    .from("property-photos")
    .upload(path, file, { contentType: file.type });
  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: publicUrl } = admin.storage.from("property-photos").getPublicUrl(path);

  const { count } = await admin
    .from("property_photos")
    .select("id", { count: "exact", head: true })
    .eq("property_id", propertyId);

  const { error: insertError, data: photo } = await admin
    .from("property_photos")
    .insert({ property_id: propertyId, url: publicUrl.publicUrl, display_order: count ?? 0 })
    .select("*")
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  return NextResponse.json({ photo });
}

export async function DELETE(request: Request) {
  const { photoId, propertyId } = (await request.json()) as {
    photoId: string;
    propertyId: string;
  };

  if (!photoId || !propertyId) {
    return NextResponse.json({ error: "missing photoId or propertyId" }, { status: 400 });
  }
  if (!(await verifyOwnership(propertyId))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 403 });
  }

  const admin = createAdminClient();
  const { error } = await admin.from("property_photos").delete().eq("id", photoId);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
