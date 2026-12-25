import { NextResponse } from "next/server";
import { getLeadThumb } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const thumb = getLeadThumb(id);
  if (!thumb) {
    return NextResponse.json({ error: "Thumbnail not found." }, { status: 404 });
  }
  return new NextResponse(thumb.bytes, {
    headers: {
      "Content-Type": thumb.contentType,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
