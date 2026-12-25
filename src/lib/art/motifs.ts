import type { BusinessTypeId } from "../types";
import { leaf } from "./draw";
import type { Rand } from "./rng";
import { randRange } from "./rng";

export function drawBusinessMotif(
  ctx: CanvasRenderingContext2D,
  type: BusinessTypeId,
  x: number,
  y: number,
  size: number,
  color: string,
  rand: Rand,
  filled = false,
  detail = "#f7f1e6",
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2.4, size * 0.05);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  switch (type) {
    case "coffee":
      drawCup(ctx, size, filled, detail);
      break;
    case "restaurant":
      drawPlate(ctx, size, filled, detail);
      break;
    case "dental":
      drawTooth(ctx, size, filled, detail);
      break;
    case "chiro":
      drawSpine(ctx, size, filled, detail);
      break;
    case "yoga":
      drawLotus(ctx, size, filled, detail);
      break;
    case "realestate":
      drawHouse(ctx, size, filled, detail);
      break;
    default:
      drawSpark(ctx, size, filled, detail, rand);
      break;
  }
  ctx.restore();
}

function paintShape(
  ctx: CanvasRenderingContext2D,
  filled: boolean,
  color: string,
  detail: string,
) {
  if (filled) {
    ctx.fillStyle = detail;
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.fillStyle = color;
  } else {
    ctx.stroke();
  }
}

function drawCup(
  ctx: CanvasRenderingContext2D,
  size: number,
  filled: boolean,
  detail: string,
) {
  const color = ctx.strokeStyle as string;
  const w = size * 0.62;
  const h = size * 0.5;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h * 0.15);
  ctx.lineTo(-w * 0.38, h * 0.55);
  ctx.quadraticCurveTo(0, h * 0.78, w * 0.38, h * 0.55);
  ctx.lineTo(w / 2, -h * 0.15);
  ctx.closePath();
  paintShape(ctx, filled, color, detail);

  ctx.beginPath();
  ctx.ellipse(0, -h * 0.15, w * 0.5, h * 0.12, 0, 0, Math.PI * 2);
  if (filled) {
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.fillStyle = detail;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.15, w * 0.32, h * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
  } else {
    ctx.stroke();
  }

  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.arc(w * 0.52, h * 0.12, size * 0.16, -Math.PI * 0.45, Math.PI * 0.55);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-w * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(-w * 0.08, -h * 0.7, -w * 0.16, -h * 0.95);
  ctx.moveTo(0.02 * size, -h * 0.4);
  ctx.quadraticCurveTo(w * 0.12, -h * 0.72, 0.02 * size, -h);
  ctx.stroke();
}

function drawPlate(
  ctx: CanvasRenderingContext2D,
  size: number,
  filled: boolean,
  detail: string,
) {
  const color = ctx.strokeStyle as string;
  ctx.beginPath();
  ctx.ellipse(0, size * 0.12, size * 0.46, size * 0.18, 0, 0, Math.PI * 2);
  paintShape(ctx, filled, color, detail);

  ctx.beginPath();
  ctx.ellipse(0, size * 0.08, size * 0.28, size * 0.1, 0, 0, Math.PI * 2);
  ctx.strokeStyle = filled ? color : color;
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(3, size * 0.055);
  ctx.beginPath();
  ctx.moveTo(-size * 0.12, -size * 0.46);
  ctx.lineTo(-size * 0.12, size * 0.02);
  ctx.moveTo(-size * 0.2, -size * 0.46);
  ctx.lineTo(-size * 0.2, -size * 0.2);
  ctx.moveTo(-size * 0.04, -size * 0.46);
  ctx.lineTo(-size * 0.04, -size * 0.2);
  ctx.moveTo(size * 0.14, -size * 0.46);
  ctx.quadraticCurveTo(size * 0.28, -size * 0.22, size * 0.14, size * 0.02);
  ctx.stroke();
}

function drawTooth(
  ctx: CanvasRenderingContext2D,
  size: number,
  filled: boolean,
  detail: string,
) {
  const color = ctx.strokeStyle as string;
  ctx.beginPath();
  ctx.moveTo(-size * 0.24, -size * 0.06);
  ctx.bezierCurveTo(-size * 0.3, -size * 0.4, -size * 0.08, -size * 0.46, 0, -size * 0.34);
  ctx.bezierCurveTo(size * 0.08, -size * 0.46, size * 0.3, -size * 0.4, size * 0.24, -size * 0.06);
  ctx.bezierCurveTo(size * 0.22, size * 0.08, size * 0.16, size * 0.18, size * 0.12, size * 0.4);
  ctx.quadraticCurveTo(size * 0.04, size * 0.22, 0, size * 0.1);
  ctx.quadraticCurveTo(-size * 0.04, size * 0.22, -size * 0.12, size * 0.4);
  ctx.bezierCurveTo(-size * 0.16, size * 0.18, -size * 0.22, size * 0.08, -size * 0.24, -size * 0.06);
  ctx.closePath();
  paintShape(ctx, filled, color, detail);

  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.8, size * 0.03);
  ctx.beginPath();
  ctx.moveTo(-size * 0.1, -size * 0.16);
  ctx.quadraticCurveTo(0, -size * 0.08, size * 0.1, -size * 0.16);
  ctx.stroke();
}

function drawSpine(
  ctx: CanvasRenderingContext2D,
  size: number,
  filled: boolean,
  detail: string,
) {
  if (filled) {
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = detail;
    ctx.fillStyle = detail;
  }
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.42);
  for (let i = 0; i < 7; i += 1) {
    const y = -size * 0.42 + i * size * 0.13;
    const dir = i % 2 === 0 ? 1 : -1;
    ctx.quadraticCurveTo(dir * size * 0.16, y + size * 0.06, 0, y + size * 0.13);
  }
  ctx.stroke();
  for (let i = 0; i < 6; i += 1) {
    const y = -size * 0.34 + i * size * 0.13;
    ctx.beginPath();
    ctx.moveTo(-size * 0.18, y);
    ctx.quadraticCurveTo(0, y + size * 0.04, size * 0.18, y);
    ctx.stroke();
  }
}

function lotusPetal(
  ctx: CanvasRenderingContext2D,
  angle: number,
  length: number,
  width: number,
  filled: boolean,
  fill: string,
  stroke: string,
) {
  ctx.save();
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, length * 0.12);
  ctx.bezierCurveTo(-width, -length * 0.08, -width * 0.55, -length * 0.72, 0, -length);
  ctx.bezierCurveTo(width * 0.55, -length * 0.72, width, -length * 0.08, 0, length * 0.12);
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(2, length * 0.05);
  ctx.stroke();
  ctx.restore();
}

function drawLotus(
  ctx: CanvasRenderingContext2D,
  size: number,
  filled: boolean,
  detail: string,
) {
  const color = ctx.strokeStyle as string;

  ctx.beginPath();
  ctx.moveTo(-size * 0.34, size * 0.28);
  ctx.quadraticCurveTo(0, size * 0.42, size * 0.34, size * 0.28);
  ctx.quadraticCurveTo(0, size * 0.2, -size * 0.34, size * 0.28);
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = detail;
    ctx.stroke();
    ctx.strokeStyle = color;
  } else {
    ctx.stroke();
  }

  const petals: Array<[number, number, number]> = [
    [-0.92, size * 0.4, size * 0.15],
    [-0.46, size * 0.5, size * 0.17],
    [0, size * 0.56, size * 0.18],
    [0.46, size * 0.5, size * 0.17],
    [0.92, size * 0.4, size * 0.15],
  ];
  petals.forEach(([angle, length, width], index) => {
    const fill = filled ? (index % 2 === 0 ? color : detail) : color;
    const stroke = filled ? (index % 2 === 0 ? detail : color) : color;
    lotusPetal(ctx, angle, length, width, filled, fill, stroke);
  });

  ctx.beginPath();
  ctx.arc(0, size * 0.06, size * 0.07, 0, Math.PI * 2);
  ctx.fillStyle = filled ? color : color;
  ctx.strokeStyle = filled ? detail : color;
  if (filled) ctx.fill();
  ctx.stroke();
}

function drawHouse(
  ctx: CanvasRenderingContext2D,
  size: number,
  filled: boolean,
  detail: string,
) {
  const color = ctx.strokeStyle as string;
  ctx.beginPath();
  ctx.moveTo(-size * 0.34, size * 0.02);
  ctx.lineTo(0, -size * 0.34);
  ctx.lineTo(size * 0.34, size * 0.02);
  ctx.lineTo(size * 0.34, size * 0.34);
  ctx.lineTo(-size * 0.34, size * 0.34);
  ctx.closePath();
  paintShape(ctx, filled, color, detail);

  ctx.strokeStyle = color;
  ctx.strokeRect(-size * 0.08, size * 0.1, size * 0.16, size * 0.24);
  if (filled) {
    ctx.fillStyle = color;
    ctx.fillRect(-size * 0.22, size * 0.08, size * 0.08, size * 0.08);
    ctx.fillRect(size * 0.14, size * 0.08, size * 0.08, size * 0.08);
  } else {
    ctx.strokeRect(-size * 0.22, size * 0.08, size * 0.08, size * 0.08);
    ctx.strokeRect(size * 0.14, size * 0.08, size * 0.08, size * 0.08);
  }
}

function drawSpark(
  ctx: CanvasRenderingContext2D,
  size: number,
  filled: boolean,
  detail: string,
  rand: Rand,
) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const radius = i % 2 === 0 ? size * 0.38 : size * 0.16;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (filled) ctx.fill();
  else ctx.stroke();
  if (filled) {
    ctx.fillStyle = detail;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  leaf(
    ctx,
    size * 0.28,
    size * 0.22,
    size * 0.28,
    randRange(rand, -0.4, 0.2),
    filled ? detail : (ctx.fillStyle as string),
  );
}
