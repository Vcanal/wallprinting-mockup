import { rgba } from "./color";
import type { Rand } from "./rng";
import { randRange } from "./rng";

export function clear(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
}

export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [text];
}

export function drawCenteredLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  y: number,
  lineHeight: number,
) {
  lines.forEach((line, index) => {
    ctx.fillText(line, x, y + index * lineHeight);
  });
}

export function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  font: string,
  maxWidth: number,
  start: number,
  min = 18,
) {
  let size = start;
  while (size > min) {
    ctx.font = font.replace("{size}", String(size));
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

export function leaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  angle: number,
  fill: string,
  stroke?: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(length * 0.28, -length * 0.28, length * 0.72, -length * 0.22, length, 0);
  ctx.bezierCurveTo(length * 0.72, length * 0.22, length * 0.28, length * 0.28, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1, length * 0.025);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(length * 0.08, 0);
    ctx.quadraticCurveTo(length * 0.5, length * 0.02, length * 0.92, 0);
    ctx.stroke();
  }
  ctx.restore();
}

export function fern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  height: number,
  angle: number,
  color: string,
  rand: Rand,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.4, height * 0.018);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(height * 0.08, -height * 0.5, 0, -height);
  ctx.stroke();
  const pairs = 9;
  for (let i = 1; i <= pairs; i += 1) {
    const t = i / (pairs + 1);
    const py = -height * t;
    const len = height * (0.28 - t * 0.16) * randRange(rand, 0.85, 1.1);
    leaf(ctx, 0, py, len, -0.7, color);
    leaf(ctx, 0, py, len, Math.PI + 0.7, color);
  }
  ctx.restore();
}

export function flower(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  petal: string,
  center: string,
  petals = 6,
) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < petals; i += 1) {
    ctx.rotate((Math.PI * 2) / petals);
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.72, radius * 0.38, radius * 0.7, 0, 0, Math.PI * 2);
    ctx.fillStyle = petal;
    ctx.fill();
  }
  ctx.rotate(Math.PI / petals);
  for (let i = 0; i < petals; i += 1) {
    ctx.rotate((Math.PI * 2) / petals);
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.42, radius * 0.24, radius * 0.42, 0, 0, Math.PI * 2);
    ctx.fillStyle = petal;
    ctx.globalAlpha = 0.88;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = center;
  ctx.fill();
  ctx.restore();
}

export function watercolorBlob(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  rand: Rand,
  alpha = 0.22,
) {
  const gradient = ctx.createRadialGradient(x, y, radius * 0.1, x, y, radius);
  gradient.addColorStop(0, rgba(color, alpha + 0.12));
  gradient.addColorStop(0.55, rgba(color, alpha));
  gradient.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  const points = 10;
  for (let i = 0; i <= points; i += 1) {
    const angle = (i / points) * Math.PI * 2;
    const wobble = radius * randRange(rand, 0.72, 1.18);
    const px = x + Math.cos(angle) * wobble;
    const py = y + Math.sin(angle) * wobble * randRange(rand, 0.8, 1.15);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function grain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rand: Rand,
  amount = 900,
  alpha = 0.08,
) {
  ctx.save();
  for (let i = 0; i < amount; i += 1) {
    const shade = rand() > 0.5 ? 255 : 20;
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${alpha})`;
    ctx.fillRect(rand() * w, rand() * h, randRange(rand, 0.6, 1.8), randRange(rand, 0.6, 1.8));
  }
  ctx.restore();
}

export function halftone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  gap = 10,
) {
  ctx.save();
  ctx.fillStyle = color;
  for (let py = y; py < y + h; py += gap) {
    for (let px = x; px < x + w; px += gap) {
      const dx = (px - (x + w / 2)) / w;
      const dy = (py - (y + h / 2)) / h;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const radius = Math.max(0.6, (1 - dist) * gap * 0.38);
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function wobbleStroke(
  ctx: CanvasRenderingContext2D,
  points: Array<[number, number]>,
  rand: Rand,
  amp = 1.4,
) {
  if (points.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(points[0][0] + randRange(rand, -amp, amp), points[0][1] + randRange(rand, -amp, amp));
  for (let i = 1; i < points.length; i += 1) {
    const [x, y] = points[i];
    ctx.lineTo(x + randRange(rand, -amp, amp), y + randRange(rand, -amp, amp));
  }
  ctx.stroke();
}

export function initials(name: string) {
  const parts = name
    .split(/\s+/)
    .map((part) => part.replace(/[^A-Za-z0-9]/g, ""))
    .filter(Boolean);
  if (parts.length === 0) return "WB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function monstera(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  angle: number,
  fill: string,
  vein?: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(length * 0.18, -length * 0.42, length * 0.62, -length * 0.5, length, -length * 0.08);
  ctx.bezierCurveTo(length * 0.78, length * 0.08, length * 0.7, length * 0.18, length * 0.58, length * 0.12);
  ctx.bezierCurveTo(length * 0.7, length * 0.34, length * 0.42, length * 0.46, length * 0.28, length * 0.22);
  ctx.bezierCurveTo(length * 0.22, length * 0.4, length * 0.04, length * 0.28, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.fillStyle = rgba("#10261c", 0.28);
  ctx.beginPath();
  ctx.ellipse(length * 0.38, -length * 0.16, length * 0.07, length * 0.16, -0.5, 0, Math.PI * 2);
  ctx.ellipse(length * 0.58, length * 0.02, length * 0.06, length * 0.14, 0.35, 0, Math.PI * 2);
  ctx.fill();
  if (vein) {
    ctx.strokeStyle = vein;
    ctx.lineWidth = Math.max(1.2, length * 0.018);
    ctx.beginPath();
    ctx.moveTo(length * 0.06, 0);
    ctx.quadraticCurveTo(length * 0.42, -length * 0.04, length * 0.86, -length * 0.06);
    ctx.stroke();
  }
  ctx.restore();
}

export function softField(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  inner: string,
  outer: string,
  cx = 0.5,
  cy = 0.48,
) {
  const gradient = ctx.createRadialGradient(
    w * cx,
    h * cy,
    Math.min(w, h) * 0.12,
    w * cx,
    h * cy,
    Math.max(w, h) * 0.62,
  );
  gradient.addColorStop(0, inner);
  gradient.addColorStop(0.62, inner);
  gradient.addColorStop(0.86, outer);
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
}

export function eucalyptus(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  angle: number,
  fill: string,
  rand: Rand,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = fill;
  ctx.lineWidth = Math.max(1.4, length * 0.02);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.12, -length * 0.48, length * 0.04, -length);
  ctx.stroke();
  const leaves = 7;
  for (let i = 1; i <= leaves; i += 1) {
    const t = i / (leaves + 0.4);
    const py = -length * t;
    const side = i % 2 === 0 ? 1 : -1;
    ctx.save();
    ctx.translate(side * length * 0.02, py);
    ctx.rotate(side * randRange(rand, 0.7, 1.05));
    ctx.beginPath();
    ctx.ellipse(side * length * 0.12, 0, length * 0.13, length * 0.07, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function vine(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  angle: number,
  color: string,
  rand: Rand,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, length * 0.016);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(length * 0.2, -length * 0.18, length * 0.55, length * 0.12, length, -length * 0.08);
  ctx.stroke();
  for (let i = 1; i <= 5; i += 1) {
    const t = i / 6;
    const px = length * t;
    const py = Math.sin(t * Math.PI) * length * 0.08 * (i % 2 === 0 ? 1 : -1);
    leaf(ctx, px, py, length * randRange(rand, 0.16, 0.24), randRange(rand, -1.2, 1.2), color);
  }
  ctx.restore();
}

export function watercolorBloom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  rand: Rand,
  alpha = 0.55,
) {
  ctx.save();
  const lobes = 5 + Math.floor(rand() * 3);
  for (let i = 0; i < lobes; i += 1) {
    const ox = x + randRange(rand, -radius * 0.34, radius * 0.34);
    const oy = y + randRange(rand, -radius * 0.28, radius * 0.28);
    const rx = radius * randRange(rand, 0.5, 1.08);
    const ry = radius * randRange(rand, 0.38, 0.94);
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(randRange(rand, 0, Math.PI));
    ctx.scale(1, Math.max(0.35, ry / rx));
    const gradient = ctx.createRadialGradient(0, 0, rx * 0.04, 0, 0, rx);
    gradient.addColorStop(0, rgba(color, Math.min(0.86, alpha + 0.16)));
    gradient.addColorStop(0.4, rgba(color, alpha * 0.72));
    gradient.addColorStop(0.74, rgba(color, alpha * 0.28));
    gradient.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = color;
  for (let i = 0; i < 16; i += 1) {
    ctx.globalAlpha = alpha * randRange(rand, 0.08, 0.2);
    ctx.beginPath();
    ctx.arc(
      x + randRange(rand, -radius * 0.72, radius * 0.72),
      y + randRange(rand, -radius * 0.58, radius * 0.58),
      randRange(rand, 0.7, 2.4),
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();
}

export function star(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  fill: string,
  points = 5,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? radius : radius * 0.42;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

export function flourish(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  flipX = 1,
  flipY = 1,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, flipY);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, size * 0.08);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.quadraticCurveTo(size * 0.1, size * 0.2, size * 0.7, 0);
  ctx.moveTo(size * 0.18, size * 0.55);
  ctx.quadraticCurveTo(size * 0.42, size * 0.42, size * 0.38, size * 0.12);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(size * 0.72, size * 0.08, size * 0.08, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function fadeCanvasEdges(canvas: HTMLCanvasElement, feather: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, height } = canvas;
  const image = ctx.getImageData(0, 0, width, height);
  const data = image.data;
  const edge = Math.max(8, feather);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const dist = Math.min(x, y, width - 1 - x, height - 1 - y);
      if (dist >= edge) continue;
      const i = (y * width + x) * 4;
      data[i + 3] = Math.round(data[i + 3] * (dist / edge));
    }
  }
  ctx.putImageData(image, 0, 0);
}

export function drawLogoOrMonogram(
  ctx: CanvasRenderingContext2D,
  logo: CanvasImageSource | null | undefined,
  name: string,
  x: number,
  y: number,
  size: number,
  ink: string,
  accent: string,
  font: string,
) {
  ctx.save();
  if (logo) {
    const max = size;
    ctx.drawImage(logo, x - max / 2, y - max / 2, max, max);
  } else {
    ctx.beginPath();
    ctx.arc(x, y, size / 2, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.fillStyle = ink === accent ? "#f7f1e6" : ink;
    ctx.font = `700 ${Math.round(size * 0.34)}px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials(name), x, y + 1);
  }
  ctx.restore();
}
