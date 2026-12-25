import { displayName, displayTagline } from "../catalog";
import type { MuralInput, Palette, WallTone } from "../types";
import { drawBostonScene } from "./boston";
import { mix, rgba } from "./color";
import {
  drawCenteredLines,
  drawLogoOrMonogram,
  eucalyptus,
  fadeCanvasEdges,
  fern,
  fitFontSize,
  flourish,
  flower,
  grain,
  halftone,
  leaf,
  monstera,
  roundRect,
  softField,
  star,
  vine,
  watercolorBloom,
  wrapText,
} from "./draw";
import { drawBusinessMotif } from "./motifs";
import { mulberry32, randRange, type Rand } from "./rng";

type Ctx = CanvasRenderingContext2D;

export function paintMural(input: MuralInput): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = input.width;
  canvas.height = input.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const rand = mulberry32(input.seed + input.variation * 997);
  const name = displayName(input.businessName);
  const tagline = displayTagline(input.tagline, input.businessType);

  ctx.clearRect(0, 0, input.width, input.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  switch (input.styleId) {
    case "line-art":
      paintLineArt(ctx, input, name, tagline, rand);
      break;
    case "botanical":
      paintBotanical(ctx, input, name, tagline, rand);
      break;
    case "street-pop":
      paintStreetPop(ctx, input, name, tagline, rand);
      break;
    case "vintage":
      paintVintage(ctx, input, name, tagline, rand);
      break;
    case "watercolor":
      paintWatercolor(ctx, input, name, tagline, rand);
      break;
    case "geometric":
      paintGeometric(ctx, input, name, tagline, rand);
      break;
    case "boston":
      paintBoston(ctx, input, name, tagline, rand);
      break;
    default:
      paintBrand(ctx, input, name, tagline, rand);
      break;
  }

  if (input.styleId === "botanical" || input.styleId === "watercolor") {
    fadeCanvasEdges(canvas, Math.round(Math.min(input.width, input.height) * 0.07));
  } else if (input.styleId !== "line-art") {
    fadeCanvasEdges(canvas, Math.round(Math.min(input.width, input.height) * 0.022));
  }

  return canvas;
}

function wallTone(input: MuralInput): WallTone {
  return input.wallTone ?? "light";
}

function contrastInk(input: MuralInput) {
  return wallTone(input) === "dark" ? "#f6efe4" : input.palette.ink;
}

function gardenGreen(palette: Palette, shift = 0) {
  const greens = ["#2f6b4f", "#3f7d58", "#1f4a36", "#6d8f62", "#245c45"];
  return mix(greens[shift % greens.length], palette.accent, 0.16);
}

function washPigment(color: string, lift: number) {
  return mix(color, "#f6efe4", lift);
}

function shapeColors(palette: Palette) {
  return [
    palette.accent,
    palette.secondary,
    mix(palette.accent, palette.ink, 0.28),
    mix(palette.secondary, palette.ink, 0.22),
    palette.ink,
  ];
}

function drawName(
  ctx: Ctx,
  text: string,
  font: string,
  x: number,
  y: number,
  maxWidth: number,
  start: number,
  min: number,
  color: string,
) {
  const size = fitFontSize(ctx, text, font, maxWidth, start, min);
  ctx.font = font.replace("{size}", String(size));
  ctx.fillStyle = color;
  const lines = wrapText(ctx, text, maxWidth);
  if (lines.length === 1) {
    ctx.fillText(text, x, y);
    return size;
  }
  drawCenteredLines(ctx, lines.slice(0, 2), x, y - size * 0.35, size * 1.05);
  return size;
}

function paintSprig(
  ctx: Ctx,
  x: number,
  y: number,
  length: number,
  angle: number,
  fill: string,
  stroke: string,
) {
  leaf(ctx, x, y, length, angle, fill, stroke);
}

function paintLineArt(
  ctx: Ctx,
  input: MuralInput,
  name: string,
  tagline: string,
  rand: Rand,
) {
  const { width: w, height: h, palette, fonts } = input;
  const ink = contrastInk(input);
  const accent = wallTone(input) === "dark" ? palette.highlight : palette.accent;
  const layout = input.variation % 3;
  const stroke = Math.max(3.6, Math.min(w, h) * 0.007);
  const leafFill = rgba(ink, wallTone(input) === "dark" ? 0.22 : 0.18);

  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = stroke;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const motifX = layout === 1 ? w * 0.26 : w * 0.5;
  const motifY = layout === 2 ? h * 0.6 : layout === 1 ? h * 0.42 : h * 0.36;
  const motifSize = Math.min(w, h) * (layout === 2 ? 0.32 : 0.38);

  ctx.beginPath();
  ctx.ellipse(motifX, motifY, motifSize * 0.72, motifSize * 0.58, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = stroke * 0.45;
  ctx.beginPath();
  ctx.ellipse(motifX, motifY, motifSize * 0.8, motifSize * 0.66, 0, 0, Math.PI * 2);
  ctx.stroke();

  drawBusinessMotif(ctx, input.businessType, motifX, motifY, motifSize, ink, rand);

  ctx.strokeStyle = ink;
  ctx.lineWidth = stroke * 0.7;
  if (layout === 1) {
    const sprigs: Array<[number, number, number]> = [
      [motifX - motifSize * 0.92, motifY - motifSize * 0.18, Math.PI + 0.2],
      [motifX - motifSize * 0.78, motifY + motifSize * 0.42, Math.PI - 0.35],
      [motifX - motifSize * 0.55, motifY - motifSize * 0.62, -2.4],
      [motifX + motifSize * 0.78, motifY - motifSize * 0.58, -0.4],
      [motifX + motifSize * 0.22, motifY + motifSize * 0.68, 0.55],
      [w * 0.9, h * 0.22, 0.3],
      [w * 0.92, h * 0.68, -0.25],
    ];
    sprigs.forEach(([x, y, angle]) => {
      paintSprig(ctx, x, y, randRange(rand, 78, 118), angle + randRange(rand, -0.12, 0.12), leafFill, ink);
    });
  } else {
    for (let i = 0; i < 8; i += 1) {
      const side = i < 4 ? -1 : 1;
      const x = motifX + side * randRange(rand, motifSize * 0.78, w * 0.3);
      const y = motifY + randRange(rand, -motifSize * 0.22, motifSize * 0.28);
      paintSprig(
        ctx,
        x,
        y,
        randRange(rand, 82, 128),
        randRange(rand, -0.7, 0.7) + (side < 0 ? Math.PI : 0),
        leafFill,
        ink,
      );
    }
  }

  ctx.strokeStyle = accent;
  ctx.lineWidth = stroke * 0.7;
  ctx.beginPath();
  ctx.moveTo(w * 0.18, h * 0.12);
  ctx.quadraticCurveTo(w * 0.28, h * 0.08, w * 0.36, h * 0.14);
  ctx.moveTo(w * 0.64, h * 0.14);
  ctx.quadraticCurveTo(w * 0.74, h * 0.08, w * 0.84, h * 0.13);
  ctx.stroke();

  const nameX = layout === 1 ? w * 0.7 : w * 0.5;
  const nameY = layout === 2 ? h * 0.2 : layout === 1 ? h * 0.4 : h * 0.74;
  const tagY = layout === 2 ? h * 0.3 : layout === 1 ? h * 0.54 : h * 0.86;
  const nameMax = layout === 1 ? w * 0.4 : w * 0.78;
  const nameSize = drawName(ctx, name, `600 {size}px ${fonts.elegant}`, nameX, nameY, nameMax, 78, 32, ink);

  ctx.strokeStyle = ink;
  ctx.lineWidth = stroke * 0.55;
  ctx.beginPath();
  ctx.moveTo(nameX - Math.min(nameMax * 0.32, 180), nameY + nameSize * 0.55);
  ctx.lineTo(nameX + Math.min(nameMax * 0.32, 180), nameY + nameSize * 0.55);
  ctx.stroke();

  ctx.fillStyle = ink;
  ctx.font = `600 ${Math.max(28, nameSize * 0.4)}px ${fonts.sans}`;
  ctx.fillText(tagline, nameX, tagY);
}

function paintBotanicalFoliage(
  ctx: Ctx,
  palette: Palette,
  rand: Rand,
  spots: Array<{ x: number; y: number; kind: number; size: number }>,
) {
  spots.forEach((spot, index) => {
    const color = gardenGreen(palette, index % 5);
    if (spot.kind === 0) {
      monstera(ctx, spot.x, spot.y, spot.size, randRange(rand, -0.9, 1), color, rgba("#f4eadb", 0.42));
    } else if (spot.kind === 1) {
      fern(ctx, spot.x, spot.y + 70, spot.size, randRange(rand, -0.45, 0.45), color, rand);
    } else {
      eucalyptus(ctx, spot.x, spot.y + 40, spot.size, randRange(rand, -0.4, 0.4), color, rand);
    }
  });
}

function paintBotanical(
  ctx: Ctx,
  input: MuralInput,
  name: string,
  tagline: string,
  rand: Rand,
) {
  const { width: w, height: h, palette, fonts } = input;
  const layout = input.variation % 3;
  const deep = gardenGreen(palette, 2);
  const mid = mix("#c9d9b4", gardenGreen(palette), 0.28);

  softField(ctx, w, h, rgba(mid, 0.96), rgba(deep, 0.55), 0.5, 0.46);
  const canopy = ctx.createRadialGradient(w * 0.5, h * 0.1, 20, w * 0.5, h * 0.22, w * 0.58);
  canopy.addColorStop(0, rgba(deep, 0.34));
  canopy.addColorStop(1, rgba(deep, 0));
  ctx.fillStyle = canopy;
  ctx.fillRect(0, 0, w, h * 0.62);

  if (layout === 0) {
    paintBotanicalFoliage(ctx, palette, rand, [
      { x: w * 0.04, y: h * 0.1, kind: 0, size: 280 },
      { x: w * 0.14, y: h * 0.26, kind: 1, size: 250 },
      { x: w * 0.06, y: h * 0.5, kind: 2, size: 230 },
      { x: w * 0.2, y: h * 0.06, kind: 2, size: 210 },
      { x: w * 0.96, y: h * 0.12, kind: 0, size: 270 },
      { x: w * 0.86, y: h * 0.28, kind: 1, size: 240 },
      { x: w * 0.94, y: h * 0.5, kind: 2, size: 220 },
      { x: w * 0.78, y: h * 0.06, kind: 0, size: 210 },
      { x: w * 0.28, y: h * 0.16, kind: 2, size: 170 },
      { x: w * 0.7, y: h * 0.14, kind: 1, size: 180 },
      { x: w * 0.1, y: h * 0.78, kind: 0, size: 190 },
      { x: w * 0.9, y: h * 0.8, kind: 1, size: 180 },
    ]);
    vine(ctx, w * 0.04, h * 0.18, w * 0.38, 0.2, gardenGreen(palette, 1), rand);
    vine(ctx, w * 0.58, h * 0.1, w * 0.36, 0.05, gardenGreen(palette, 2), rand);
    vine(ctx, w * 0.08, h * 0.86, w * 0.32, -0.12, gardenGreen(palette, 3), rand);
    vine(ctx, w * 0.62, h * 0.88, w * 0.3, 0.1, gardenGreen(palette, 1), rand);
  } else if (layout === 1) {
    paintBotanicalFoliage(ctx, palette, rand, [
      { x: w * 0.02, y: h * 0.08, kind: 0, size: 290 },
      { x: w * 0.12, y: h * 0.26, kind: 1, size: 260 },
      { x: w * 0.04, y: h * 0.5, kind: 2, size: 240 },
      { x: w * 0.18, y: h * 0.06, kind: 2, size: 220 },
      { x: w * 0.26, y: h * 0.32, kind: 0, size: 220 },
      { x: w * 0.16, y: h * 0.68, kind: 1, size: 230 },
      { x: w * 0.32, y: h * 0.14, kind: 2, size: 180 },
      { x: w * 0.06, y: h * 0.82, kind: 0, size: 200 },
      { x: w * 0.88, y: h * 0.12, kind: 0, size: 180 },
      { x: w * 0.94, y: h * 0.42, kind: 2, size: 170 },
      { x: w * 0.86, y: h * 0.78, kind: 1, size: 190 },
    ]);
    vine(ctx, w * 0.02, h * 0.2, w * 0.4, 0.28, gardenGreen(palette, 1), rand);
    vine(ctx, w * 0.08, h * 0.58, w * 0.32, -0.2, gardenGreen(palette, 3), rand);
    vine(ctx, w * 0.7, h * 0.1, w * 0.26, 0.18, gardenGreen(palette, 2), rand);
  } else {
    paintBotanicalFoliage(ctx, palette, rand, [
      { x: w * 0.06, y: h * 0.04, kind: 0, size: 250 },
      { x: w * 0.2, y: h * 0.08, kind: 1, size: 240 },
      { x: w * 0.36, y: h * 0.02, kind: 2, size: 220 },
      { x: w * 0.52, y: h * 0.06, kind: 0, size: 230 },
      { x: w * 0.68, y: h * 0.03, kind: 1, size: 240 },
      { x: w * 0.84, y: h * 0.08, kind: 2, size: 230 },
      { x: w * 0.96, y: h * 0.2, kind: 0, size: 210 },
      { x: w * 0.02, y: h * 0.22, kind: 2, size: 200 },
      { x: w * 0.08, y: h * 0.72, kind: 1, size: 190 },
      { x: w * 0.9, y: h * 0.7, kind: 0, size: 190 },
      { x: w * 0.18, y: h * 0.86, kind: 2, size: 170 },
      { x: w * 0.8, y: h * 0.86, kind: 2, size: 170 },
    ]);
    vine(ctx, w * 0.08, h * 0.08, w * 0.82, 0.02, gardenGreen(palette, 1), rand);
    vine(ctx, w * 0.16, h * 0.16, w * 0.66, 0.08, gardenGreen(palette, 2), rand);
  }

  const bloomCount = layout === 2 ? 14 : 12;
  for (let i = 0; i < bloomCount; i += 1) {
    const x =
      layout === 1 ? randRange(rand, w * 0.04, w * 0.42) : randRange(rand, w * 0.08, w * 0.92);
    const y =
      layout === 2 ? randRange(rand, h * 0.06, h * 0.4) : randRange(rand, h * 0.06, h * 0.52);
    flower(
      ctx,
      x,
      y,
      randRange(rand, 24, 40),
      mix(palette.highlight, "#fff6ea", 0.18),
      palette.accent,
      i % 2 === 0 ? 6 : 5,
    );
  }

  const plaque =
    layout === 1
      ? { x: w * 0.46, y: h * 0.32, w: w * 0.46, h: h * 0.36 }
      : { x: w * 0.16, y: h * 0.6, w: w * 0.68, h: h * 0.3 };
  ctx.fillStyle = rgba("#f7f1e6", 0.97);
  roundRect(ctx, plaque.x, plaque.y, plaque.w, plaque.h, 22);
  ctx.fill();
  ctx.strokeStyle = rgba(gardenGreen(palette, 2), 0.75);
  ctx.lineWidth = 3;
  roundRect(ctx, plaque.x, plaque.y, plaque.w, plaque.h, 22);
  ctx.stroke();

  const nameX = plaque.x + plaque.w / 2;
  drawBusinessMotif(
    ctx,
    input.businessType,
    layout === 1 ? plaque.x - w * 0.08 : w * 0.5,
    layout === 1 ? plaque.y + plaque.h * 0.5 : plaque.y - h * 0.08,
    Math.min(w, h) * 0.12,
    "#24302c",
    rand,
  );
  drawName(ctx, name, `700 {size}px ${fonts.display}`, nameX, plaque.y + plaque.h * 0.4, plaque.w * 0.84, 56, 26, "#24302c");
  ctx.font = `600 26px ${fonts.sans}`;
  ctx.fillStyle = "#24302c";
  ctx.fillText(tagline, nameX, plaque.y + plaque.h * 0.7);
}

function paintStreetPop(
  ctx: Ctx,
  input: MuralInput,
  name: string,
  tagline: string,
  rand: Rand,
) {
  const { width: w, height: h, palette, fonts } = input;
  const layout = input.variation % 3;

  ctx.fillStyle = palette.highlight;
  ctx.fillRect(0, 0, w, h);

  if (layout === 0) {
    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w * 0.62, 0);
    ctx.lineTo(w * 0.34, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = palette.secondary;
    ctx.beginPath();
    ctx.arc(w * 0.82, h * 0.26, h * 0.24, 0, Math.PI * 2);
    ctx.fill();
    halftone(ctx, w * 0.52, h * 0.06, w * 0.42, h * 0.42, rgba(palette.ink, 0.28), 11);
  } else if (layout === 1) {
    ctx.fillStyle = palette.secondary;
    ctx.fillRect(0, 0, w, h * 0.38);
    ctx.fillStyle = palette.accent;
    ctx.fillRect(0, h * 0.62, w, h * 0.38);
    ctx.fillStyle = palette.ink;
    ctx.beginPath();
    ctx.arc(w * 0.16, h * 0.5, h * 0.2, 0, Math.PI * 2);
    ctx.fill();
    halftone(ctx, w * 0.55, h * 0.34, w * 0.4, h * 0.28, rgba(palette.ink, 0.22), 12);
  } else {
    ctx.fillStyle = palette.accent;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.42, h * 0.46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.secondary;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.42, h * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.highlight;
    for (let i = 0; i < 12; i += 1) {
      const angle = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.42);
      ctx.arc(w * 0.5, h * 0.42, h * 0.52, angle, angle + 0.12);
      ctx.closePath();
      ctx.fill();
    }
    star(ctx, w * 0.18, h * 0.18, 42, palette.ink);
    star(ctx, w * 0.84, h * 0.2, 36, palette.accent);
    halftone(ctx, w * 0.28, h * 0.12, w * 0.44, h * 0.28, rgba(palette.ink, 0.2), 10);
  }

  star(ctx, w * 0.12, h * 0.16, 28, palette.ink);
  star(ctx, w * 0.9, h * 0.78, 22, palette.accent);

  ctx.save();
  ctx.translate(layout === 1 ? w * 0.58 : w * 0.5, layout === 1 ? h * 0.48 : layout === 2 ? h * 0.38 : h * 0.4);
  ctx.rotate(layout === 2 ? 0 : layout === 1 ? 0 : 0.025);
  const nameSize = fitFontSize(
    ctx,
    name.toUpperCase(),
    `400 {size}px ${fonts.poster}`,
    layout === 1 ? w * 0.62 : w * 0.78,
    104,
    40,
  );
  ctx.font = `400 ${nameSize}px ${fonts.poster}`;
  ctx.lineWidth = 12;
  ctx.strokeStyle = palette.bg;
  ctx.strokeText(name.toUpperCase(), 0, 0);
  ctx.fillStyle = palette.ink;
  ctx.fillText(name.toUpperCase(), 0, 0);
  ctx.restore();

  const badgeX = layout === 1 ? w * 0.16 : layout === 2 ? w * 0.5 : w * 0.18;
  const badgeY = layout === 1 ? h * 0.5 : layout === 2 ? h * 0.68 : h * 0.74;
  const badgeR = Math.min(w, h) * 0.145;
  ctx.fillStyle = palette.bg;
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, badgeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 6;
  ctx.stroke();
  drawBusinessMotif(
    ctx,
    input.businessType,
    badgeX,
    badgeY,
    badgeR * 1.45,
    palette.ink,
    rand,
    true,
    palette.highlight,
  );

  if (layout !== 2) {
    ctx.fillStyle = palette.ink;
    roundRect(ctx, w * 0.34, h * 0.7, w * 0.54, h * 0.16, 10);
    ctx.fill();
    ctx.fillStyle = palette.highlight;
    ctx.font = `700 26px ${fonts.sans}`;
    const lines = wrapText(ctx, tagline.toUpperCase(), w * 0.48);
    drawCenteredLines(ctx, lines.slice(0, 2), w * 0.61, h * 0.76, 30);
  } else {
    ctx.fillStyle = palette.ink;
    roundRect(ctx, w * 0.22, h * 0.84, w * 0.56, h * 0.1, 10);
    ctx.fill();
    ctx.fillStyle = palette.highlight;
    ctx.font = `700 24px ${fonts.sans}`;
    ctx.fillText(tagline.toUpperCase(), w * 0.5, h * 0.89);
  }

  grain(ctx, w, h, rand, 800, 0.06);
}

function drawVintageFrame(ctx: Ctx, w: number, h: number, ink: string, accent: string) {
  ctx.strokeStyle = ink;
  ctx.lineWidth = 10;
  ctx.strokeRect(26, 26, w - 52, h - 52);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(46, 46, w - 92, h - 92);
  ctx.lineWidth = 1.4;
  ctx.strokeRect(62, 62, w - 124, h - 124);

  flourish(ctx, 86, 86, 72, accent, 1, 1);
  flourish(ctx, w - 86, 86, 72, accent, -1, 1);
  flourish(ctx, 86, h - 86, 72, accent, 1, -1);
  flourish(ctx, w - 86, h - 86, 72, accent, -1, -1);

  ctx.fillStyle = accent;
  for (const [x, y] of [
    [w * 0.5, 78],
    [w * 0.5, h - 78],
    [78, h * 0.5],
    [w - 78, h * 0.5],
  ] as Array<[number, number]>) {
    ctx.beginPath();
    ctx.moveTo(x, y - 8);
    ctx.lineTo(x + 8, y);
    ctx.lineTo(x, y + 8);
    ctx.lineTo(x - 8, y);
    ctx.closePath();
    ctx.fill();
  }
}

function paintVintage(
  ctx: Ctx,
  input: MuralInput,
  name: string,
  tagline: string,
  rand: Rand,
) {
  const { width: w, height: h, palette, fonts } = input;
  const layout = input.variation % 3;
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = rgba(palette.highlight, 0.18);
  ctx.fillRect(0, 0, w, h);

  drawVintageFrame(ctx, w, h, palette.ink, palette.accent);

  ctx.fillStyle = palette.accent;
  ctx.font = `600 22px ${fonts.sans}`;
  ctx.fillText("SOUTH BOSTON  ·  HAND PAINTED", w * 0.5, h * 0.16);

  if (layout === 1) {
    ctx.fillStyle = palette.accent;
    roundRect(ctx, w * 0.16, h * 0.24, w * 0.68, h * 0.16, 8);
    ctx.fill();
    drawName(ctx, name.toUpperCase(), `700 {size}px ${fonts.display}`, w * 0.5, h * 0.32, w * 0.6, 58, 26, palette.bg);

    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.22, h * 0.48);
    ctx.lineTo(w * 0.78, h * 0.48);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.48, 7, 0, Math.PI * 2);
    ctx.fillStyle = palette.accent;
    ctx.fill();

    ctx.fillStyle = palette.ink;
    ctx.font = `600 32px ${fonts.elegant}`;
    ctx.fillText(tagline, w * 0.5, h * 0.58);

    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.76, 92, 0, Math.PI * 2);
    ctx.stroke();
    drawBusinessMotif(ctx, input.businessType, w * 0.5, h * 0.76, 148, palette.ink, rand);
  } else if (layout === 2) {
    drawName(ctx, name.toUpperCase(), `700 {size}px ${fonts.display}`, w * 0.5, h * 0.28, w * 0.72, 64, 28, palette.ink);

    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.54, 132, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.54, 114, 0, Math.PI * 2);
    ctx.stroke();
    drawBusinessMotif(ctx, input.businessType, w * 0.5, h * 0.54, 176, palette.ink, rand);

    ctx.fillStyle = palette.ink;
    ctx.font = `600 30px ${fonts.elegant}`;
    ctx.fillText(tagline, w * 0.5, h * 0.82);
  } else {
    drawName(ctx, name.toUpperCase(), `700 {size}px ${fonts.display}`, w * 0.5, h * 0.34, w * 0.74, 72, 30, palette.ink);

    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.2, h * 0.46);
    ctx.lineTo(w * 0.8, h * 0.46);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.46, 7, 0, Math.PI * 2);
    ctx.fillStyle = palette.accent;
    ctx.fill();

    ctx.fillStyle = palette.ink;
    ctx.font = `600 32px ${fonts.elegant}`;
    ctx.fillText(tagline, w * 0.5, h * 0.56);

    flourish(ctx, w * 0.28, h * 0.74, 54, palette.accent, 1, 1);
    flourish(ctx, w * 0.72, h * 0.74, 54, palette.accent, -1, 1);
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.76, 96, 0, Math.PI * 2);
    ctx.stroke();
    drawBusinessMotif(ctx, input.businessType, w * 0.5, h * 0.76, 154, palette.ink, rand);
  }

  grain(ctx, w, h, rand, 1200, 0.08);
}

function paintWatercolor(
  ctx: Ctx,
  input: MuralInput,
  name: string,
  tagline: string,
  rand: Rand,
) {
  const { width: w, height: h, palette, fonts } = input;
  const tone = wallTone(input);
  const layout = input.variation % 3;
  const paperAlpha = tone === "dark" ? 0.9 : tone === "mid" ? 0.82 : 0.42;
  if (tone !== "light") {
    softField(ctx, w, h, rgba("#f4eadb", tone === "dark" ? 0.62 : 0.5), rgba("#f4eadb", 0.18));
  }
  const paper = ctx.createRadialGradient(w * 0.5, h * 0.42, 40, w * 0.5, h * 0.46, Math.max(w, h) * 0.62);
  paper.addColorStop(0, rgba("#f7f1e6", paperAlpha));
  paper.addColorStop(0.72, rgba("#f4eadb", paperAlpha * 0.7));
  paper.addColorStop(1, rgba("#f4eadb", 0));
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, w, h);

  const lift = tone === "dark" ? 0.12 : tone === "mid" ? 0.04 : 0;
  const pigments = [
    washPigment(palette.accent, lift),
    washPigment(palette.secondary, lift),
    washPigment(mix(palette.highlight, palette.accent, 0.45), lift * 0.6),
    washPigment(mix(palette.secondary, "#7ea38a", 0.35), lift),
  ];
  const bloomAlpha = tone === "light" ? 0.78 : 0.76;

  const bloomCount = layout === 1 ? 13 : 14;
  for (let i = 0; i < bloomCount; i += 1) {
    let x = randRange(rand, w * 0.12, w * 0.88);
    let y = randRange(rand, h * 0.08, h * 0.52);
    if (layout === 1) {
      x = randRange(rand, w * 0.06, w * 0.5);
      y = randRange(rand, h * 0.1, h * 0.78);
    } else if (layout === 2) {
      x = i % 2 === 0 ? randRange(rand, w * 0.04, w * 0.36) : randRange(rand, w * 0.64, w * 0.96);
      y = randRange(rand, h * 0.06, h * 0.58);
    }
    watercolorBloom(
      ctx,
      x,
      y,
      randRange(rand, 170, 320),
      pigments[i % pigments.length],
      rand,
      bloomAlpha,
    );
  }

  for (let i = 0; i < 11; i += 1) {
    let x = randRange(rand, w * 0.12, w * 0.88);
    let y = randRange(rand, h * 0.12, h * 0.5);
    if (layout === 1) {
      x = randRange(rand, w * 0.08, w * 0.46);
      y = randRange(rand, h * 0.12, h * 0.7);
    } else if (layout === 2) {
      x = i % 2 === 0 ? randRange(rand, w * 0.08, w * 0.32) : randRange(rand, w * 0.68, w * 0.92);
      y = randRange(rand, h * 0.1, h * 0.52);
    }
    const green = gardenGreen(palette, i % 4);
    if (i % 2 === 0) eucalyptus(ctx, x, y + 40, randRange(rand, 110, 170), randRange(rand, -0.5, 0.5), rgba(green, 0.9), rand);
    else leaf(ctx, x, y, randRange(rand, 92, 148), randRange(rand, 0, Math.PI * 2), rgba(green, 0.86));
    if (i % 2 === 0) {
      flower(ctx, x + 18, y - 10, randRange(rand, 18, 30), rgba(mix(palette.highlight, "#fff8ee", 0.22), 0.96), palette.accent, 5);
    }
  }

  const nameX = layout === 1 ? w * 0.7 : w * 0.5;
  const nameY = layout === 1 ? h * 0.46 : h * 0.74;
  const tagY = layout === 1 ? h * 0.66 : h * 0.88;
  const motifY = layout === 1 ? h * 0.26 : h * 0.56;
  const halo = ctx.createRadialGradient(nameX, nameY + 10, 20, nameX, nameY + 10, w * (layout === 1 ? 0.3 : 0.42));
  halo.addColorStop(0, rgba("#f7f1e6", 0.97));
  halo.addColorStop(1, rgba("#f7f1e6", 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.ellipse(nameX, nameY + 8, w * (layout === 1 ? 0.28 : 0.42), h * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();

  drawBusinessMotif(ctx, input.businessType, nameX, motifY, Math.min(w, h) * 0.16, "#2a211c", rand);
  drawName(ctx, name, `600 {size}px ${fonts.elegant}`, nameX, nameY, layout === 1 ? w * 0.4 : w * 0.7, 68, 28, "#2a211c");
  ctx.font = `600 28px ${fonts.sans}`;
  ctx.fillStyle = "#2a211c";
  ctx.fillText(tagline, nameX, tagY);
}

function paintGeometric(
  ctx: Ctx,
  input: MuralInput,
  name: string,
  tagline: string,
  rand: Rand,
) {
  const { width: w, height: h, palette, fonts } = input;
  const layout = input.variation % 3;
  const colors = shapeColors(palette);
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, w, h);

  if (layout === 0) {
    ctx.fillStyle = colors[0];
    ctx.fillRect(0, 0, w * 0.34, h * 0.38);
    ctx.fillStyle = colors[1];
    ctx.beginPath();
    ctx.arc(w * 0.82, h * 0.22, h * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors[2];
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.04);
    ctx.lineTo(w * 0.66, h * 0.3);
    ctx.lineTo(w * 0.34, h * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = colors[4];
    ctx.beginPath();
    ctx.arc(w * 0.16, h * 0.78, h * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors[0];
    ctx.fillRect(w * 0.66, h * 0.7, w * 0.26, h * 0.2);
    ctx.fillStyle = colors[1];
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.92, h * 0.14, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = palette.bg;
    ctx.beginPath();
    ctx.arc(w * 0.16, h * 0.78, h * 0.125, 0, Math.PI * 2);
    ctx.fill();
    drawBusinessMotif(ctx, input.businessType, w * 0.16, h * 0.78, h * 0.15, palette.ink, rand);
  } else if (layout === 1) {
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(0, i * (h / 5), w, h / 5 - 8);
    }
    ctx.fillStyle = palette.bg;
    ctx.beginPath();
    ctx.arc(w * 0.16, h * 0.5, h * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 5;
    ctx.stroke();
    drawBusinessMotif(ctx, input.businessType, w * 0.16, h * 0.5, h * 0.22, palette.ink, rand);
    ctx.fillStyle = palette.ink;
    ctx.beginPath();
    ctx.arc(w * 0.86, h * 0.28, h * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const cols = 4;
    const rows = 3;
    const cw = w / cols;
    const ch = h / rows;
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        if (row === 1 && col > 0 && col < 3) continue;
        ctx.fillStyle = colors[(row + col) % colors.length];
        const x = col * cw;
        const y = row * ch;
        const kind = (row * 2 + col) % 3;
        if (kind === 0) ctx.fillRect(x + 14, y + 14, cw - 28, ch - 28);
        else if (kind === 1) {
          ctx.beginPath();
          ctx.arc(x + cw / 2, y + ch / 2, Math.min(cw, ch) * 0.32, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(x + cw / 2, y + 18);
          ctx.lineTo(x + cw - 18, y + ch - 18);
          ctx.lineTo(x + 18, y + ch - 18);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
    ctx.fillStyle = palette.bg;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, h * 0.16, 0, Math.PI * 2);
    ctx.fill();
    drawBusinessMotif(ctx, input.businessType, w * 0.5, h * 0.5, h * 0.18, palette.ink, rand);
  }

  const plaque =
    layout === 1
      ? { x: w * 0.3, y: h * 0.38, w: w * 0.5, h: h * 0.24 }
      : layout === 2
        ? { x: w * 0.22, y: h * 0.62, w: w * 0.56, h: h * 0.22 }
        : { x: w * 0.28, y: h * 0.4, w: w * 0.5, h: h * 0.22 };
  ctx.fillStyle = rgba(palette.bg, 0.98);
  roundRect(ctx, plaque.x, plaque.y, plaque.w, plaque.h, 8);
  ctx.fill();
  ctx.strokeStyle = rgba(palette.ink, 0.18);
  ctx.lineWidth = 2;
  roundRect(ctx, plaque.x, plaque.y, plaque.w, plaque.h, 8);
  ctx.stroke();
  drawName(
    ctx,
    name.toUpperCase(),
    `600 {size}px ${fonts.sans}`,
    plaque.x + plaque.w / 2,
    plaque.y + plaque.h * 0.38,
    plaque.w * 0.88,
    48,
    22,
    palette.ink,
  );
  ctx.font = `600 24px ${fonts.sans}`;
  ctx.fillStyle = palette.ink;
  ctx.fillText(tagline, plaque.x + plaque.w / 2, plaque.y + plaque.h * 0.72);
  void rand;
}

function paintBoston(
  ctx: Ctx,
  input: MuralInput,
  name: string,
  tagline: string,
  rand: Rand,
) {
  const { width: w, height: h, palette, fonts } = input;
  const mood = input.variation === 2 ? "night" : input.variation === 1 ? "dusk" : "day";
  drawBostonScene(ctx, 0, 0, w, h * 0.7, palette, mood);

  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, h * 0.68, w, h * 0.32);

  ctx.fillStyle = palette.accent;
  ctx.font = `600 20px ${fonts.sans}`;
  ctx.fillText("BOSTON  ·  SOUTHIE", w * 0.5, h * 0.75);

  drawName(ctx, name, `700 {size}px ${fonts.display}`, w * 0.5, h * 0.85, w * 0.8, 56, 26, palette.ink);
  ctx.font = `500 24px ${fonts.sans}`;
  ctx.fillStyle = palette.ink;
  ctx.fillText(tagline, w * 0.5, h * 0.93);
  grain(ctx, w, h, rand, 560, 0.045);
}

function paintBrand(
  ctx: Ctx,
  input: MuralInput,
  name: string,
  tagline: string,
  rand: Rand,
) {
  const { width: w, height: h, palette, fonts } = input;
  const layout = input.variation % 3;
  const tone = wallTone(input);
  const panel = tone === "light" ? mix(palette.bg, palette.accent, 0.12) : palette.bg;
  ctx.fillStyle = panel;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(28, 28, w - 56, h - 56);
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 46, w - 92, h - 92);

  if (layout === 1) {
    ctx.fillStyle = palette.accent;
    ctx.fillRect(28, 28, 22, h - 56);
    ctx.textAlign = "left";
    drawLogoOrMonogram(ctx, input.logo, name, w * 0.22, h * 0.4, Math.min(w, h) * 0.28, palette.bg, palette.accent, fonts.sans);
    ctx.fillStyle = palette.ink;
    const nameSize = fitFontSize(ctx, name, `600 {size}px ${fonts.display}`, w * 0.52, 56, 26);
    ctx.font = `600 ${nameSize}px ${fonts.display}`;
    ctx.fillText(name, w * 0.38, h * 0.32);
    ctx.strokeStyle = palette.secondary;
    ctx.beginPath();
    ctx.moveTo(w * 0.38, h * 0.4);
    ctx.lineTo(w * 0.82, h * 0.4);
    ctx.stroke();
    ctx.fillStyle = palette.ink;
    ctx.font = `500 26px ${fonts.sans}`;
    const mission = wrapText(ctx, tagline, w * 0.48);
    mission.slice(0, 3).forEach((line, index) => {
      ctx.fillText(line, w * 0.38, h * 0.5 + index * 32);
    });
    ctx.font = `600 16px ${fonts.sans}`;
    ctx.fillStyle = palette.accent;
    ctx.fillText("EST. IN THE NEIGHBORHOOD", w * 0.38, h * 0.72);
    ctx.textAlign = "center";
    drawBusinessMotif(ctx, input.businessType, w * 0.78, h * 0.7, Math.min(w, h) * 0.14, palette.accent, rand);
  } else if (layout === 2) {
    ctx.fillStyle = palette.accent;
    ctx.fillRect(28, 28, w - 56, h * 0.28);
    drawLogoOrMonogram(
      ctx,
      input.logo,
      name,
      w * 0.5,
      h * 0.2,
      Math.min(w, h) * 0.26,
      palette.accent,
      palette.bg,
      fonts.sans,
    );
    drawName(ctx, name, `600 {size}px ${fonts.display}`, w * 0.5, h * 0.48, w * 0.76, 56, 26, palette.ink);
    ctx.strokeStyle = palette.secondary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.34, h * 0.56);
    ctx.lineTo(w * 0.66, h * 0.56);
    ctx.stroke();
    ctx.fillStyle = palette.ink;
    ctx.font = `500 24px ${fonts.sans}`;
    const mission = wrapText(ctx, tagline, w * 0.7);
    drawCenteredLines(ctx, mission.slice(0, 3), w * 0.5, h * 0.66, 28);
    drawBusinessMotif(ctx, input.businessType, w * 0.5, h * 0.78, Math.min(w, h) * 0.12, palette.accent, rand);
    ctx.font = `600 16px ${fonts.sans}`;
    ctx.fillStyle = palette.accent;
    ctx.fillText("EST. IN THE NEIGHBORHOOD", w * 0.5, h * 0.91);
  } else {
    ctx.fillStyle = rgba(palette.accent, 0.16);
    ctx.fillRect(28, 28, w - 56, 18);
    drawLogoOrMonogram(
      ctx,
      input.logo,
      name,
      w * 0.5,
      h * 0.28,
      Math.min(w, h) * 0.28,
      palette.bg,
      palette.accent,
      fonts.sans,
    );

    drawName(ctx, name, `600 {size}px ${fonts.display}`, w * 0.5, h * 0.52, w * 0.76, 56, 26, palette.ink);

    ctx.strokeStyle = palette.secondary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.34, h * 0.6);
    ctx.lineTo(w * 0.66, h * 0.6);
    ctx.stroke();

    ctx.fillStyle = palette.ink;
    ctx.font = `500 24px ${fonts.sans}`;
    const mission = wrapText(ctx, tagline, w * 0.7);
    drawCenteredLines(ctx, mission.slice(0, 3), w * 0.5, h * 0.69, 28);

    drawBusinessMotif(ctx, input.businessType, w * 0.5, h * 0.8, Math.min(w, h) * 0.12, palette.accent, rand);
    ctx.font = `600 16px ${fonts.sans}`;
    ctx.fillStyle = palette.accent;
    ctx.fillText("EST. IN THE NEIGHBORHOOD", w * 0.5, h * 0.92);
  }

  grain(ctx, w, h, rand, 420, 0.035);
}

export function paletteSwatch(palette: Palette) {
  return [palette.ink, palette.accent, palette.secondary, palette.highlight];
}
