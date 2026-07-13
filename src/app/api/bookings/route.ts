import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const body = await request.json();

  const propertySlug = String(body.slug ?? "");
  const name = String(body.name ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const email = String(body.email ?? "").trim() || null;
  const note = String(body.note ?? "").trim() || null;
  const requestedAt = String(body.requested_at ?? "");

  const honeypot = String(body.company ?? "").trim();
  const renderedAt = Number(body.rendered_at ?? 0);
  const tooFast = renderedAt > 0 && Date.now() - renderedAt < 2000;
  if (honeypot || tooFast) {
    return NextResponse.json({ ok: true });
  }

  if (!propertySlug || !name || !phone || !requestedAt) {
    return NextResponse.json({ error: "missing required fields" }, { status: 400 });
  }

  const requestedDate = new Date(requestedAt);
  if (Number.isNaN(requestedDate.getTime()) || requestedDate.getTime() < Date.now()) {
    return NextResponse.json({ error: "invalid date/time" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: property } = await admin
    .from("properties")
    .select("id, agent_id")
    .eq("slug", propertySlug)
    .maybeSingle();

  if (!property) {
    return NextResponse.json({ error: "property not found" }, { status: 404 });
  }

  const { error } = await admin.from("viewing_bookings").insert({
    agent_id: property.agent_id,
    property_id: property.id,
    name,
    phone,
    email,
    note,
    requested_at: requestedDate.toISOString(),
    status: "pending",
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
