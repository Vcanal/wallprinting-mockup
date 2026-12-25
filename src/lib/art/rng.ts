export function mulberry32(seed: number) {
  let t = seed >>> 0;
  return function rand() {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export type Rand = () => number;

export function randRange(rand: Rand, min: number, max: number) {
  return min + (max - min) * rand();
}

export function randInt(rand: Rand, min: number, max: number) {
  return Math.floor(randRange(rand, min, max + 1));
}

export function pick<T>(rand: Rand, items: T[]): T {
  return items[Math.floor(rand() * items.length)] as T;
}

export function hashSeed(...parts: Array<string | number>) {
  const text = parts.join("|");
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
