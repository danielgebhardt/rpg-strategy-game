/** The app icon: the banner with the swallow against an evening sky, drawn on a small grid and enlarged, so that it is pixel art, too. */
import { png } from './png.ts';
export const BG = '#0b0a14';
type C = [number, number, number];
const N = 48, hex = (s: string): C => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as C;
const RED = ['#5a1230', '#7d1c38', '#a52a42', '#c23c4c', '#d8565a'].map(hex), GOLD = ['#7a4a1c', '#b07a2c', '#e0ae48', '#ffe08a'].map(hex), WHITE = ['#b9b4cf', '#e2dfe9', '#fffdf4'].map(hex), SKY = ['#1a1c48', '#26295e', '#363874', '#4c4a88', '#6a5c98', '#8f72a0', '#b98ba2', '#e0a99c'].map(hex);
/** the picture on its grid; `pad` shrinks what matters towards the middle (maskable icons need a safe zone) */
function texel(i: number, j: number, pad: number): C {
  const x = (i + 0.5 - N / 2) / pad + N / 2, y = (j + 0.5 - N / 2) / pad + N / 2;
  const wave = (u: number) => Math.sin(u * 5.4 - 0.6) * 1.9 * (1 - Math.exp(-u * 4)), left = 11, right = 43, u = (x - left) / (right - left), top = 7 + wave(u) * 0.8, bottom = 35 + wave(u) * 0.8, slope = Math.cos(u * 5.4 - 0.6);
  if (x >= left && x < right && y >= top && y < bottom) {
    const v = (y - top) / (bottom - top); if (u > 0.93 || v < 0.075 || v > 0.925) return GOLD[Math.max(0, Math.min(3, Math.round(1.9 + slope * 1.1)))]!;
    const X = (u - 0.47) * 2.35, Y = (0.5 - v) * 2.1, c = Math.cos(0.72), n = Math.sin(0.72), fw = X * n + Y * c, s = Math.abs(X * c - Y * n), lead = 0.36 + 0.3 * s - 1.02 * s * s, back = lead - 0.44 * Math.max(0, 1 - s) ** 0.75 - 0.05, t = (-0.18 - fw) / 0.92;
    const bird = (s < 1.02 && fw < lead && fw > back) || (s / 0.16) ** 2 + ((fw - 0.12) / 0.56) ** 2 < 1 || (t > 0 && t < 1 && Math.abs(s - 0.04 - 0.34 * t ** 1.4) < 0.1 * (1 - t) + 0.045);
    return bird ? WHITE[Math.max(0, Math.min(2, Math.round(1.4 + slope)))]! : RED[Math.max(0, Math.min(4, Math.round(2 + slope * 1.6)))]!;
  }
  const px = Math.floor(x); if (px >= 8 && px < 11 && y > 5) return hex(px === 8 ? '#c39458' : px === 9 ? '#8f6236' : '#5a3a26');
  if (Math.abs(x - 9.5) + Math.max(0, 5 - y) * 0.62 + Math.max(0, y - 5) * 2 < 3 && y > 0.5) return GOLD[x < 9.5 ? 3 : 1]!;
  // hills, and the last light above them
  const hill = N * 0.86 + Math.sin(i * 0.17 + 1) * 2.4 + Math.sin(i * 0.41) * 0.8; if (j > hill) return j > hill + 3 ? hex('#141632') : hex('#22264e');
  return SKY[Math.max(0, Math.min(7, Math.floor((j / (N * 0.88)) * 8)))]!;
}
export function squareIcon(size: number, pad = 1): Buffer {
  const out = new Uint8ClampedArray(size * size * 4), grid: C[] = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) grid.push(texel(i, j, pad));
  // every screen pixel is the average of the part of the grid it covers, so that sizes that don't divide evenly stay clean
  const k = N / size; for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const c = [0, 0, 0], S = 4; for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) { const q = grid[Math.floor((j + (b + 0.5) / S) * k) * N + Math.floor((i + (a + 0.5) / S) * k)]!; for (let n = 0; n < 3; n++) c[n]! += q[n]! / (S * S); } out.set([...c, 255], (j * size + i) * 4); }
  return png(out, size, size, true);
}
