import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

async function isRateLimited(ip: string | null): Promise<boolean> {
  if (!ip) return false;
  try {
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const rows = await sql`
      select count(*)::int as count from submission_attempts
      where ip = ${ip} and created_at >= ${since}
    `;
    return (rows[0] as { count: number }).count >= 5;
  } catch {
    return false;
  }
}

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

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    null;

  if (await isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many submissions — please try again later." },
      { status: 429 }
    );
  }

  const properties = await sql`select id from properties where slug = ${propertySlug} limit 1`;
  const property = properties[0] as { id: string } | undefined;
  if (!property) {
    return NextResponse.json({ error: "property not found" }, { status: 404 });
  }

  await sql`
    insert into viewing_bookings (property_id, name, phone, email, note, requested_at, status)
    values (${property.id}, ${name}, ${phone}, ${email}, ${note}, ${requestedDate.toISOString()}, 'pending')
  `;

  try {
    await sql`insert into submission_attempts (ip) values (${ip})`;
  } catch {
    // best-effort logging only
  }

  return NextResponse.json({ ok: true });
}
