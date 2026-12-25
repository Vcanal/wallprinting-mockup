import { NextResponse } from "next/server";
import { getPalette } from "@/lib/catalog";
import { buildMuralPrompt } from "@/lib/prompt";
import type { BusinessTypeId, PaletteId, StyleId } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 120;

const MODEL_FALLBACKS = [
  process.env.OPENAI_IMAGE_MODEL,
  "gpt-image-2.6-sunburst",
  "gpt-image-2.6-flare",
  "gpt-image-2.5-sunburst",
  "gpt-image-2",
  "gpt-image-1.5",
  "gpt-image-1",
].filter((model, index, list): model is string => Boolean(model) && list.indexOf(model) === index);

async function editWithModel(
  apiKey: string,
  model: string,
  prompt: string,
  wall: File,
  logo: File | null,
) {
  const form = new FormData();
  form.append("model", model);
  form.append("prompt", prompt);
  form.append("image[]", wall, wall.name || "wall.png");
  if (logo) form.append("image[]", logo, logo.name || "logo.png");
  form.append("size", "auto");
  form.append("quality", "high");

  const response = await fetch("https://api.openai.com/v1/images/edits", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });

  const payload = (await response.json()) as {
    data?: Array<{ b64_json?: string }>;
    error?: { message?: string };
  };

  if (!response.ok) {
    throw new Error(payload.error?.message || `OpenAI edit failed for ${model}`);
  }

  const b64 = payload.data?.[0]?.b64_json;
  if (!b64) throw new Error("OpenAI returned no image.");
  return b64;
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Live AI Mode is off. Add OPENAI_API_KEY to enable image edits." },
      { status: 400 },
    );
  }

  const form = await request.formData();
  const wall = form.get("wall");
  const logo = form.get("logo");
  if (!(wall instanceof File)) {
    return NextResponse.json({ error: "A wall photo is required." }, { status: 400 });
  }

  const styleId = String(form.get("styleId") || "line-art") as StyleId;
  const businessType = String(form.get("businessType") || "coffee") as BusinessTypeId;
  const businessName = String(form.get("businessName") || "");
  const tagline = String(form.get("tagline") || "");
  const paletteId = String(form.get("paletteId") || "harbor") as PaletteId;
  const variation = Number(form.get("variation") || 0);
  const customAccent = String(form.get("customAccent") || "#c46a45");
  const customSecondary = String(form.get("customSecondary") || "#3d6b7a");
  const customInk = String(form.get("customInk") || "#1c2430");

  const palette = getPalette(paletteId, {
    accent: customAccent,
    secondary: customSecondary,
    ink: customInk,
  });

  const prompt = buildMuralPrompt({
    styleId,
    businessType,
    businessName,
    tagline,
    palette,
    hasLogo: logo instanceof File,
    variation,
  });

  let lastError = "Live AI generation failed.";
  for (const model of MODEL_FALLBACKS) {
    try {
      const b64 = await editWithModel(
        apiKey,
        model,
        prompt,
        wall,
        logo instanceof File ? logo : null,
      );
      return NextResponse.json({
        image: `data:image/png;base64,${b64}`,
        model,
        mode: "live-ai",
      });
    } catch (error) {
      lastError = error instanceof Error ? error.message : lastError;
    }
  }

  return NextResponse.json({ error: lastError }, { status: 502 });
}
