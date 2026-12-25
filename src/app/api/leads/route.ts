import { NextResponse } from "next/server";
import { insertLead, listLeads, saveThumbnail } from "@/lib/db";

export const runtime = "nodejs";

function clean(value: unknown, max = 400) {
  return String(value ?? "")
    .trim()
    .slice(0, max);
}

export async function GET() {
  return NextResponse.json({ leads: listLeads() });
}

export async function POST(request: Request) {
  const body = (await request.json()) as Record<string, unknown>;
  const ownerName = clean(body.ownerName, 120);
  const businessName = clean(body.businessName, 160);
  const contact = clean(body.contact, 160);

  if (!ownerName || !businessName || !contact) {
    return NextResponse.json(
      { error: "Owner name, business name, and phone or email are required." },
      { status: 400 },
    );
  }

  const id = crypto.randomUUID();
  const thumbnail = typeof body.thumbnail === "string" ? body.thumbnail : "";
  const thumbnailFile =
    thumbnail.startsWith("data:image/") && thumbnail.length < 2_500_000
      ? saveThumbnail(id, thumbnail)
      : null;

  insertLead({
    id,
    createdAt: new Date().toISOString(),
    ownerName,
    businessName,
    contact,
    wallSize: clean(body.wallSize, 80),
    notes: clean(body.notes, 1200),
    styleId: clean(body.styleId, 40),
    styleName: clean(body.styleName, 80),
    businessType: clean(body.businessType, 80),
    tagline: clean(body.tagline, 200),
    paletteId: clean(body.paletteId, 40),
    mode: clean(body.mode, 40),
    thumbnailFile,
  });

  return NextResponse.json({ ok: true, id });
}
