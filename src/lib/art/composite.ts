import type { BlendMode, StyleId, WallBox, WallTone } from "../types";
import { luminance } from "./color";

export type CompositeOptions = {
  box: WallBox;
  scale: number;
  opacity: number;
  blend: BlendMode;
  offsetX: number;
  offsetY: number;
  styleId?: StyleId;
};

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load image: ${src}`));
    image.src = src;
  });
}

export function fileToImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read that photo."));
    };
    image.src = url;
  });
}

export function imageToCanvas(image: CanvasImageSource, maxEdge = 1600) {
  const width = "naturalWidth" in image ? Number(image.naturalWidth) : Number((image as HTMLCanvasElement).width);
  const height = "naturalHeight" in image ? Number(image.naturalHeight) : Number((image as HTMLCanvasElement).height);
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export function canvasToJpeg(canvas: HTMLCanvasElement, quality = 0.86) {
  return canvas.toDataURL("image/jpeg", quality);
}

export function sampleWallTone(wall: HTMLCanvasElement, box: WallBox): WallTone {
  const ctx = wall.getContext("2d", { willReadFrequently: true });
  if (!ctx) return "light";
  const x = Math.max(0, Math.floor(box.x * wall.width));
  const y = Math.max(0, Math.floor(box.y * wall.height));
  const w = Math.max(1, Math.min(wall.width - x, Math.floor(box.w * wall.width)));
  const h = Math.max(1, Math.min(wall.height - y, Math.floor(box.h * wall.height)));
  const data = ctx.getImageData(x, y, w, h).data;
  let lumaSum = 0;
  let satSum = 0;
  let count = 0;
  for (let i = 0; i < data.length; i += 16) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    lumaSum += luminance(r, g, b);
    const max = Math.max(r, g, b) / 255;
    const min = Math.min(r, g, b) / 255;
    satSum += max === 0 ? 0 : (max - min) / max;
    count += 1;
  }
  const luma = lumaSum / Math.max(1, count);
  const sat = satSum / Math.max(1, count);
  if (luma >= 0.62) return "light";
  if (luma < 0.48 && sat < 0.28) return "dark";
  return "mid";
}

function blendChannel(wall: number, paint: number, mode: Exclude<BlendMode, "auto">) {
  const w = wall / 255;
  const p = paint / 255;
  let out = p;
  if (mode === "multiply") out = w * p;
  if (mode === "overlay") out = w < 0.5 ? 2 * w * p : 1 - 2 * (1 - w) * (1 - p);
  if (mode === "soft-light") {
    out = p < 0.5 ? w - (1 - 2 * p) * w * (1 - w) : w + (2 * p - 1) * (Math.sqrt(w) - w);
  }
  if (mode === "paint") {
    const textured = p * (0.97 + 0.03 * w);
    out = textured * 0.994 + w * 0.006;
  }
  return Math.round(Math.min(1, Math.max(0, out)) * 255);
}

function resolveBlend(
  blend: BlendMode,
  styleId: StyleId | undefined,
  wallTone: WallTone,
): Exclude<BlendMode, "auto"> {
  if (blend !== "auto") return blend;
  if (styleId === "line-art" && wallTone === "light") return "multiply";
  if (styleId === "watercolor" && wallTone === "light") return "paint";
  return "paint";
}

export function compositeMockup(
  wall: HTMLCanvasElement,
  mural: HTMLCanvasElement,
  options: CompositeOptions,
) {
  const output = document.createElement("canvas");
  output.width = wall.width;
  output.height = wall.height;
  const ctx = output.getContext("2d");
  const wallCtx = wall.getContext("2d", { willReadFrequently: true });
  if (!ctx || !wallCtx) return output;

  ctx.drawImage(wall, 0, 0);

  const boxX = options.box.x * wall.width;
  const boxY = options.box.y * wall.height;
  const boxW = options.box.w * wall.width;
  const boxH = options.box.h * wall.height;
  const muralW = boxW * options.scale;
  const muralH = boxH * options.scale;
  const muralX = boxX + (boxW - muralW) / 2 + options.offsetX * wall.width;
  const muralY = boxY + (boxH - muralH) / 2 + options.offsetY * wall.height;

  const layer = document.createElement("canvas");
  layer.width = wall.width;
  layer.height = wall.height;
  const layerCtx = layer.getContext("2d");
  if (!layerCtx) return output;
  layerCtx.drawImage(mural, muralX, muralY, muralW, muralH);

  const wallData = wallCtx.getImageData(0, 0, wall.width, wall.height);
  const muralData = layerCtx.getImageData(0, 0, wall.width, wall.height);
  const wallTone = sampleWallTone(wall, options.box);
  const resolvedBlend = resolveBlend(options.blend, options.styleId, wallTone);

  const feather = Math.max(10, Math.min(boxW, boxH) * 0.028);
  const pixels = wallData.data;
  const paint = muralData.data;

  for (let y = 0; y < wall.height; y += 1) {
    for (let x = 0; x < wall.width; x += 1) {
      const i = (y * wall.width + x) * 4;
      const alpha = paint[i + 3] / 255;
      if (alpha <= 0.01) continue;

      const edge = Math.min(
        x - muralX,
        y - muralY,
        muralX + muralW - x,
        muralY + muralH - y,
      );
      const featherAlpha = edge < 0 ? 0 : Math.min(1, edge / feather);
      const mixAmount = alpha * options.opacity * featherAlpha;
      if (mixAmount <= 0) continue;

      pixels[i] = Math.round(pixels[i] * (1 - mixAmount) + blendChannel(pixels[i], paint[i], resolvedBlend) * mixAmount);
      pixels[i + 1] = Math.round(
        pixels[i + 1] * (1 - mixAmount) + blendChannel(pixels[i + 1], paint[i + 1], resolvedBlend) * mixAmount,
      );
      pixels[i + 2] = Math.round(
        pixels[i + 2] * (1 - mixAmount) + blendChannel(pixels[i + 2], paint[i + 2], resolvedBlend) * mixAmount,
      );
    }
  }

  ctx.putImageData(wallData, 0, 0);
  return output;
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
