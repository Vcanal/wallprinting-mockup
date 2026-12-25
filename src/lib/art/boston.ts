import { rgba } from "./color";
import type { Palette } from "../types";

export function drawBostonScene(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  palette: Palette,
  mood: "day" | "dusk" | "night" = "day",
) {
  const skyTop = mood === "night" ? "#17233a" : mood === "dusk" ? "#3d4d73" : palette.secondary;
  const skyBot = mood === "night" ? "#c46a45" : mood === "dusk" ? "#e2a06a" : palette.highlight;
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, skyTop);
  sky.addColorStop(0.62, mood === "day" ? "#d7c39a" : skyBot);
  sky.addColorStop(1, skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  if (mood !== "night") {
    ctx.fillStyle = rgba("#fff8ea", mood === "dusk" ? 0.28 : 0.42);
    drawCloud(ctx, x + w * 0.18, y + h * 0.16, w * 0.16);
    drawCloud(ctx, x + w * 0.58, y + h * 0.12, w * 0.12);
  }

  ctx.fillStyle = mood === "night" ? rgba("#f4eadb", 0.9) : rgba("#fff8ea", 0.82);
  ctx.beginPath();
  ctx.arc(x + w * 0.8, y + h * 0.2, h * 0.075, 0, Math.PI * 2);
  ctx.fill();

  const ground = y + h * 0.7;
  drawZakim(ctx, x + w * 0.08, ground, h * 0.5, palette.ink);
  drawCustomHouse(ctx, x + w * 0.4, ground, h * 0.56, palette.ink);
  drawBlock(ctx, x + w * 0.52, ground, w * 0.07, h * 0.24, palette.ink, mood);
  drawBlock(ctx, x + w * 0.6, ground, w * 0.06, h * 0.32, palette.ink, mood);
  drawBlock(ctx, x + w * 0.67, ground, w * 0.055, h * 0.2, palette.ink, mood);
  drawTripleDecker(ctx, x + w * 0.75, ground, h * 0.24, palette.accent, mood);
  drawTripleDecker(ctx, x + w * 0.86, ground, h * 0.2, palette.secondary, mood);
  const water = mood === "night" ? "#102433" : mood === "dusk" ? "#2c4d5e" : "#1f4d63";
  ctx.fillStyle = water;
  ctx.fillRect(x, ground, w, h - (ground - y));
  drawBoat(ctx, x + w * 0.22, ground + h * 0.08, w * 0.08, palette.bg);
  drawBoat(ctx, x + w * 0.48, ground + h * 0.12, w * 0.06, rgba(palette.bg, 0.86));

  ctx.strokeStyle = rgba("#f4eadb", mood === "night" ? 0.28 : 0.38);
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    const wy = ground + 12 + i * 9;
    ctx.beginPath();
    ctx.moveTo(x, wy);
    for (let px = x; px <= x + w; px += 18) {
      ctx.quadraticCurveTo(px + 9, wy + (i % 2 === 0 ? 4 : -4), px + 18, wy);
    }
    ctx.stroke();
  }

  const gull = mood === "night" ? "#f4eadb" : palette.ink;
  drawGull(ctx, x + w * 0.3, y + h * 0.18, 18, gull);
  drawGull(ctx, x + w * 0.38, y + h * 0.13, 13, gull);
  drawGull(ctx, x + w * 0.62, y + h * 0.2, 15, gull);
  drawGull(ctx, x + w * 0.7, y + h * 0.16, 11, gull);
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, w: number) {
  ctx.beginPath();
  ctx.ellipse(x, y, w * 0.5, w * 0.18, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w * 0.28, y + 4, w * 0.32, w * 0.14, 0, 0, Math.PI * 2);
  ctx.ellipse(x - w * 0.24, y + 6, w * 0.28, w * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  ground: number,
  w: number,
  h: number,
  color: string,
  mood: "day" | "dusk" | "night",
) {
  ctx.fillStyle = color;
  ctx.fillRect(x, ground - h, w, h);
  ctx.fillStyle = mood === "night" ? rgba("#f0c36a", 0.85) : rgba("#f4eadb", 0.4);
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 2; col += 1) {
      ctx.fillRect(x + 6 + col * (w / 2.4), ground - h + 10 + row * 16, 8, 10);
    }
  }
}

function drawCustomHouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  ground: number,
  h: number,
  color: string,
) {
  const w = h * 0.28;
  ctx.fillStyle = color;
  ctx.fillRect(x, ground - h * 0.78, w, h * 0.78);
  ctx.beginPath();
  ctx.moveTo(x - 6, ground - h * 0.78);
  ctx.lineTo(x + w / 2, ground - h);
  ctx.lineTo(x + w + 6, ground - h * 0.78);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x + w * 0.42, ground - h * 1.04, w * 0.16, h * 0.08);
  ctx.beginPath();
  ctx.arc(x + w / 2, ground - h * 0.62, w * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = "#f4eadb";
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + w / 2, ground - h * 0.62, w * 0.22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w / 2, ground - h * 0.62);
  ctx.lineTo(x + w / 2, ground - h * 0.72);
  ctx.moveTo(x + w / 2, ground - h * 0.62);
  ctx.lineTo(x + w / 2 + 8, ground - h * 0.58);
  ctx.stroke();
  ctx.fillStyle = rgba("#f4eadb", 0.28);
  for (let row = 0; row < 5; row += 1) {
    ctx.fillRect(x + 8, ground - h * 0.5 + row * 16, 8, 10);
    ctx.fillRect(x + w - 16, ground - h * 0.5 + row * 16, 8, 10);
  }
}

function drawZakimTower(
  ctx: CanvasRenderingContext2D,
  x: number,
  ground: number,
  h: number,
  color: string,
) {
  const top = ground - h;
  const crotch = ground - h * 0.58;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - h * 0.18, ground);
  ctx.lineTo(x, crotch);
  ctx.lineTo(x + h * 0.18, ground);
  ctx.moveTo(x, crotch);
  ctx.lineTo(x, top);
  ctx.stroke();

  ctx.lineWidth = 1.7;
  for (let i = 0; i < 8; i += 1) {
    const t = i / 7;
    ctx.beginPath();
    ctx.moveTo(x, top + 8);
    ctx.lineTo(x - h * 0.42 + t * h * 0.28, ground - h * 0.16);
    ctx.moveTo(x, top + 8);
    ctx.lineTo(x + h * 0.16 + t * h * 0.3, ground - h * 0.16);
    ctx.stroke();
  }
}

function drawZakim(
  ctx: CanvasRenderingContext2D,
  x: number,
  ground: number,
  h: number,
  color: string,
) {
  drawZakimTower(ctx, x + h * 0.12, ground, h, color);
  drawZakimTower(ctx, x + h * 0.48, ground, h * 0.9, color);
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - h * 0.28, ground - h * 0.14);
  ctx.lineTo(x + h * 0.92, ground - h * 0.14);
  ctx.stroke();
}

function drawTripleDecker(
  ctx: CanvasRenderingContext2D,
  x: number,
  ground: number,
  h: number,
  color: string,
  mood: "day" | "dusk" | "night",
) {
  const w = h * 0.72;
  ctx.fillStyle = color;
  ctx.fillRect(x, ground - h, w, h);
  ctx.beginPath();
  ctx.moveTo(x - 4, ground - h);
  ctx.lineTo(x + w / 2, ground - h - h * 0.18);
  ctx.lineTo(x + w + 4, ground - h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = mood === "night" ? rgba("#f0c36a", 0.9) : rgba("#f4eadb", 0.85);
  for (let row = 0; row < 3; row += 1) {
    ctx.fillRect(x + 7, ground - h + 10 + row * (h / 3.3), 11, 13);
    ctx.fillRect(x + w - 18, ground - h + 10 + row * (h / 3.3), 11, 13);
  }
  ctx.fillStyle = rgba("#1c2430", 0.35);
  ctx.fillRect(x + w * 0.38, ground - h * 0.28, w * 0.24, h * 0.28);
}

function drawBoat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w * 0.82, y + w * 0.22);
  ctx.lineTo(x + w * 0.18, y + w * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x + w * 0.42, y - w * 0.42, 3, w * 0.42);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.45, y - w * 0.4);
  ctx.lineTo(x + w * 0.78, y - w * 0.08);
  ctx.lineTo(x + w * 0.45, y - w * 0.04);
  ctx.closePath();
  ctx.fill();
}

function drawGull(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.quadraticCurveTo(x - size * 0.4, y - size * 0.45, x, y);
  ctx.quadraticCurveTo(x + size * 0.4, y - size * 0.45, x + size, y);
  ctx.stroke();
}
