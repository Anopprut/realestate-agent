import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const body = await request.json();

  const propertySlug = String(body.slug ?? "");
  const name = String(body.name ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const email = String(body.email ?? "").trim() || null;
  const message = String(body.message ?? "").trim() || null;

  // Honeypot + timing check, same pattern used for public form abuse elsewhere.
  const honeypot = String(body.company ?? "").trim();
  const renderedAt = Number(body.rendered_at ?? 0);
  const tooFast = renderedAt > 0 && Date.now() - renderedAt < 2000;
  if (honeypot || tooFast) {
    return NextResponse.json({ ok: true });
  }

  if (!propertySlug || !name || !phone) {
    return NextResponse.json({ error: "missing required fields" }, { status: 400 });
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

  const { error } = await admin.from("leads").insert({
    agent_id: property.agent_id,
    property_id: property.id,
    name,
    phone,
    email,
    message,
    status: "new",
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
