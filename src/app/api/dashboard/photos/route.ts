import { NextResponse } from "next/server";
import { put, del } from "@vercel/blob";
import { sql } from "@/lib/db";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

const MAX_PHOTO_BYTES = 8 * 1024 * 1024; // 8MB
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

async function requireAuthorized(request: Request): Promise<boolean> {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader.match(new RegExp(`${SESSION_COOKIE}=([^;]+)`));
  return verifySessionToken(match?.[1]);
}

export async function POST(request: Request) {
  if (!(await requireAuthorized(request))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 403 });
  }

  const formData = await request.formData();
  const propertyId = String(formData.get("property_id") ?? "");
  const file = formData.get("photo");

  if (!propertyId || !(file instanceof File)) {
    return NextResponse.json({ error: "missing property_id or photo" }, { status: 400 });
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return NextResponse.json({ error: "รูปต้องไม่เกิน 8MB" }, { status: 400 });
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json({ error: "รองรับเฉพาะไฟล์ JPEG, PNG, WebP" }, { status: 400 });
  }

  const properties = await sql`select id from properties where id = ${propertyId} limit 1`;
  if (properties.length === 0) {
    return NextResponse.json({ error: "property not found" }, { status: 404 });
  }

  const ext = file.name.split(".").pop() || "jpg";
  const path = `properties/${propertyId}/${crypto.randomUUID()}.${ext}`;

  const blob = await put(path, file, { access: "public", contentType: file.type });

  const countRows = await sql`
    select count(*)::int as count from property_photos where property_id = ${propertyId}
  `;
  const displayOrder = (countRows[0] as { count: number }).count;

  const inserted = await sql`
    insert into property_photos (property_id, url, display_order)
    values (${propertyId}, ${blob.url}, ${displayOrder})
    returning *
  `;

  return NextResponse.json({ photo: inserted[0] });
}

export async function DELETE(request: Request) {
  if (!(await requireAuthorized(request))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 403 });
  }

  const { photoId } = (await request.json()) as { photoId: string };
  if (!photoId) {
    return NextResponse.json({ error: "missing photoId" }, { status: 400 });
  }

  const rows = await sql`
    delete from property_photos where id = ${photoId} returning url
  `;
  const url = (rows[0] as { url: string } | undefined)?.url;
  if (url) {
    await del(url).catch(() => {});
  }

  return NextResponse.json({ ok: true });
}
