/**
 * Heaps of cloud, shaped once from balls upon balls and kept as a small picture of tones, so that the sky has clouds drawn texel by texel:
 * 0 is open sky, then from the shade underneath up to the lit crowns.
 */
import * as THREE from 'three';
import { noise2, rng } from './noise.ts';

export const CLOUDS = 8, CW = 176, CH = 72, TONES = 6;
type Ball = [x: number, y: number, z: number, r: number];

function heap(seed: number): Uint8Array {
  const r = rng(seed * 7919 + 5), out = new Uint8Array(CW * CH), balls: Ball[] = [], size = 0.55 + r() * 0.45, half = (CW / 2 - 12) * size, peak = (r() - 0.5) * 0.9, base = 7;
  // a wide row, heaped up around one place, and smaller balls that swell out of the bigger ones
  const swell = ([x, y, z, q]: Ball, deep: number) => {
    balls.push([x, y, z, q]); if (!deep) return;
    const n = deep === 2 ? 6 : 5, turn = r();
    for (let i = 0; i < n; i++) { const a = 0.12 * Math.PI + ((i + turn * 0.8) / n) * Math.PI * 0.92, up = 0.15 + r() * 0.75, s = q * (0.36 + r() * 0.24), d = q * 0.84; swell([x + Math.cos(a) * d * Math.cos(up * 0.9), y + Math.sin(a) * d * Math.cos(up * 0.9), z + Math.sin(up * 0.9) * d, s], deep - 1); }
  };
  const n = 11; for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * 2 - 1, e = Math.max(0, 1 - Math.abs(t - peak * 0.7) ** 1.5 * 0.62) * (1 - Math.abs(t) ** 3 * 0.8), q = (5 + 15 * e * (0.72 + r() * 0.5)) * size; swell([CW / 2 + t * (half - q * 0.4), base + q * (0.2 + 0.85 * e * e), (r() - 0.5) * 8, q], q > 9 ? 2 : q > 5 ? 1 : 0); }
  // low shreds to the sides of the base
  for (let i = 0; i < 5; i++) { const s = r() > 0.5 ? 1 : -1, q = 3 + r() * 3, x = CW / 2 + s * half * (0.72 + r() * 0.36); for (let k = -3; k <= 3; k++) balls.push([x + k * q * 0.8, base + q * 0.25, -20, q * (1 - Math.abs(k) * 0.2)]); }
  const lit = new Float32Array(CW * CH).fill(-9), top = Math.max(...balls.map((b) => b[1] + b[3]));
  const high = new Float32Array(CW * CH).fill(-99), ex = new Float32Array(CW * CH), ey = new Float32Array(CW * CH);
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { ex[y * CW + x] = x + (noise2(x * 0.32, y * 0.32, seed) - 0.5) * 2.2; ey[y * CW + x] = y + (noise2(x * 0.32, y * 0.32, seed + 9) - 0.5) * 2.2; }
  const floor = Array.from({ length: CW }, (_, x) => base - 1 + (noise2(x * 0.09, 1, seed + 3) - 0.5) * 4);
  for (const [bx, by, bz, q] of balls) for (let y = Math.max(0, Math.floor(by - q - 2)); y <= Math.min(CH - 1, by + q + 2); y++) for (let x = Math.max(0, Math.floor(bx - q - 2)); x <= Math.min(CW - 1, bx + q + 2); x++) {
    const i = y * CW + x, dx = ex[i]! - bx, dy = ey[i]! - by, d = dx * dx + dy * dy; if (d >= q * q || y < floor[x]!) continue;
    const dz = Math.sqrt(q * q - d); if (bz + dz > high[i]!) { high[i] = bz + dz; lit[i] = ((dx * -0.52 + dy * 0.7 + dz * 0.49) / q) * 0.66 + ((y - base) / (top - base)) * 0.6 - 0.04; }
  }
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= CW || y >= CH ? -9 : lit[y * CW + x]!);
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
    if (at(x, y) < -8) { continue; }
    let s = 0, k = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const v = at(x + i, y + j), w = 3 - Math.max(Math.abs(i), Math.abs(j)); if (v > -8) { s += v * w; k += w; } } if (k < 14) continue;
    const v = s / k; out[y * CW + x] = v > 0.74 ? 6 : v > 0.56 ? 5 : v > 0.4 ? 4 : v > 0.25 ? 3 : v > 0.12 ? 2 : 1;
  }
  return out;
}

/** all of them in one picture, one above the other */
export function cloudPicture(): Uint8Array { const all = new Uint8Array(CW * CH * CLOUDS); for (let i = 0; i < CLOUDS; i++) all.set(heap(i + 1), i * CW * CH); return all; }
export function cloudTexture() { const t = new THREE.DataTexture(cloudPicture().map((v) => v * 40) as Uint8Array<ArrayBuffer>, CW, CH * CLOUDS, THREE.RedFormat); t.unpackAlignment = 1; t.needsUpdate = true; return t; }
