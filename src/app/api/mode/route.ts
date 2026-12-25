import { NextResponse } from "next/server";

export const runtime = "nodejs";

export function GET() {
  const liveAi = Boolean(process.env.OPENAI_API_KEY);
  return NextResponse.json({
    liveAi,
    mode: liveAi ? "live-ai" : "interactive-preview",
    label: liveAi ? "Live AI Mode" : "Interactive Preview Mode",
  });
}
