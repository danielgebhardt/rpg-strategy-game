/** Faces of the portraits, turned a little to the right, and what the six moods do to them. */
import { ramp, type Ramp } from './charfig';
import { mix, type RGB } from './pixel';
import type { Line, Mask, Painter } from './portraitkit';

export type Mood = 'plain' | 'happy' | 'sad' | 'angry' | 'shock' | 'shut';
export const MOODS: Mood[] = ['plain', 'happy', 'sad', 'angry', 'shock', 'shut'];

/** What makes one face different from another. Everything is 0 for an ordinary young man. */
export interface Features {
  skin: RGB;
  hair: RGB;
  eyes: RGB;
  fem?: boolean;
  /** 0 a child .. 1 grown .. 2 middle-aged .. 3 old */
  age?: number;
  /** width of the jaw, in pixels; less than 0 = pointed */
  jaw?: number;
  /** length of the chin */
  chin?: number;
  /** hollow cheeks (above 0) or round ones */
  gaunt?: number;
  /** size of the eyes against the usual */
  eye?: number;
  /** outer corners up (above 0) or down */
  slant?: number;
  /** how heavy the lids hang at rest, 0 .. 1 */
  lids?: number;
  brow?: number;
  browColor?: RGB;
  /** at rest: above 0 = stern, below = worried */
  stern?: number;
  nose?: number;
  /** a bend in the nose */
  hook?: number;
  lips?: number;
  /** a mouth that turns up (above 0) or down at rest */
  smile?: number;
  freckles?: boolean;
  scar?: 'cheek' | 'brow' | 'nose' | 'burn';
  blush?: number;
  /** the mood 'happy' keeps the mouth shut */
  quiet?: boolean;
  stubble?: boolean;
}

interface Look6 {
  /** brows: inner end and outer end, up is less than 0 */
  inner: number;
  outer: number;
  /** how open the eyes are, 1 = usual */
  open: number;
  /** the lower lid comes up */
  under: number;
  iris: number;
  /** where they look */
  gaze: [number, number];
}
const LOOKS: Record<Mood, Look6> = {
  plain: { inner: 0, outer: 0, open: 1, under: 0, iris: 1, gaze: [0, 0] },
  happy: { inner: -1.2, outer: -0.6, open: 0.86, under: 1.4, iris: 1, gaze: [0, 0] },
  sad: { inner: -2.6, outer: 1.2, open: 0.74, under: 0, iris: 1, gaze: [-0.2, 0.9] },
  angry: { inner: 2.6, outer: -1.4, open: 0.8, under: 0.8, iris: 0.92, gaze: [0.2, 0.1] },
  shock: { inner: -3, outer: -2.4, open: 1.34, under: -0.8, iris: 0.7, gaze: [0, 0] },
  shut: { inner: 0.4, outer: 0.2, open: 0, under: 0, iris: 1, gaze: [0, 0] },
};
const DARK = 0x24141e;

/** The outline of a face without its ear. */
export function faceShape(f: Features): Line {
  const [j, c, g, age] = [f.jaw ?? 0, f.chin ?? 0, f.gaunt ?? 0, f.age ?? 1];
  const k = age < 1 ? 1 - age : 0;
  return [
    33, 24, 46, 15, 59, 20, 62.4, 28, 62, 33.5, 61 + k, 37.6,
    62.2 - g * 0.3 + k * 0.6, 42, 60.6 - g + j * 0.35 + k, 48.4, 57 + j * 0.45, 54 + c * 0.6, 53.6 + j * 0.15, 57.6 + c - k, 49.6 - j * 0.3, 58 + c - k, 43 - j * 0.7, 54.8 + c * 0.7, 36.8 - j * 0.6 + g * 0.4, 48.6, 33.2 - k * 0.5, 40,
  ];
}

export function paintFace(p: Painter, f: Features, mood: Mood): Mask {
  const skin = ramp(f.skin, 'skin');
  const age = f.age ?? 1;
  const child = age < 1 ? 1 - age : 0;
  // the ear
  const ear = p.blob([33.6, 36, 30.4, 35.4, 28.9, 38.6, 30, 43, 32.4, 46, 34.6, 45]);
  p.fill(ear, skin, { round: 2, edge: 0.6 });
  p.flat(p.stroke([31, 38, 32.4, 40.6, 31.8, 43], 1.2), skin[1], 0.75);
  const face = p.blob(faceShape(f));
  p.fill(face, skin, { round: 7, amp: 0.9, edge: 0.72, max: 4, min: 2 });

  // the far side turns from the light
  p.flat(p.blob([64, 22, 59.6, 30, 60, 38, 59.4, 45, 55.8, 53, 50, 60, 66, 62]), skin[2], 0.62, face);
  // below the cheekbone and along the near jaw
  if ((f.gaunt ?? 0) > 0) p.flat(p.blob([35, 44, 41, 48, 45, 53, 47, 57, 38, 55]), skin[2], 0.3 + 0.2 * f.gaunt!, face);
  p.flat(p.blob([33, 40, 35.6, 47.6, 42, 53.4, 49, 56.6, 48, 60, 30, 56]), skin[2], 0.36, face);
  // the light on the cheek
  p.flat(p.oval(41, 46.6, 4.4, 2.6, -0.2), skin[4], 0.55, face);
  const rosy = (f.blush ?? (f.fem || child ? 0.42 : 0.18)) + (mood === 'happy' ? 0.14 : 0) + (mood === 'angry' ? 0.08 : 0);
  p.flat(p.oval(41, 47.4, 4.4, 2.2), mix(skin[3], 0xe85a58, 0.55), rosy, face);
  p.flat(p.oval(59.4, 47, 2.4, 2), mix(skin[2], 0xe85a58, 0.55), rosy, face);
  if (f.freckles) for (const [x, y] of [[39, 46], [41.6, 47.4], [44, 45.8], [42, 44.8], [58, 45.6], [60, 46.8], [51, 43.6]]) p.flat(p.oval(x, y, 0.6, 0.6), mix(skin[2], 0x9a4a28, 0.5), 0.8, face);
  if (f.stubble) p.flat(p.blob([35, 46, 42, 51, 49, 50.6, 57, 50, 61, 46, 58, 56, 52, 60, 42, 57]), mix(skin[2], f.hair, 0.4), 0.42, face);

  if (age >= 1.8) {
    const w = clampAge(age);
    const c = skin[1];
    // from nose to mouth, under the eyes, and across the brow
    p.flat(p.stroke([50, 46.6, 47.6, 49.4, 47, 52], (t) => 1.1 - t * 0.5), c, 0.5 * w, face);
    p.flat(p.stroke([58.4, 47, 59.2, 49.6, 58.8, 51.6], 0.8), c, 0.5 * w, face);
    p.flat(p.stroke([40.6, 43.6, 44, 44.8, 47.6, 43.8], 0.9), c, 0.5 * w, face);
    if (age >= 2.6) {
      p.flat(p.stroke([41, 27.6, 48, 26.6, 56, 27.6], 0.9), c, 0.45, face);
      p.flat(p.stroke([43, 24.4, 49, 23.6, 55, 24.4], 0.8), c, 0.4, face);
      p.flat(p.stroke([36, 38, 34.4, 37], 0.8), c, 0.6, face);
      p.flat(p.stroke([36, 40, 34.4, 41], 0.8), c, 0.6, face);
      p.flat(p.stroke([38, 47, 39.6, 51, 42.6, 54], 0.9), c, 0.4, face);
    }
  }
  nose(p, f, skin, face);
  if (f.scar === 'cheek') p.flat(p.stroke([38, 43.6, 41, 47, 42.6, 51], (t) => 1.5 - Math.abs(t - 0.4)), mix(skin[1], 0xc05050, 0.3), 0.8, face), p.flat(p.stroke([39, 43.6, 42, 47, 43.6, 51], 0.7), skin[5], 0.7, face);
  if (f.scar === 'burn') {
    // healed long ago: drawn, shiny skin from the temple to the jaw
    const m = p.inside(p.blob([32, 33, 38, 34, 38.6, 41.4, 43.4, 46, 42.6, 52, 46, 56.4, 40, 58, 30, 48]), face);
    p.flat(m, mix(skin[2], 0xb03c40, 0.55), 0.92);
    for (const l of [[34, 36, 37, 42, 36.4, 48], [36.6, 42, 41, 47, 40, 53], [35, 47, 39, 51, 43.6, 55.6]] as Line[]) p.flat(p.stroke(l, 1), mix(skin[1], 0x9a3038, 0.4), 0.7, m);
    for (const l of [[35.4, 37, 38, 41.6], [38.4, 45.4, 40.6, 49.6], [37, 50, 41, 54]] as Line[]) p.flat(p.stroke(l, 1), skin[5], 0.6, m);
  }
  if (f.scar === 'nose') p.flat(p.stroke([50, 42.6, 54, 41.6, 58, 42.8], 1.2), mix(skin[1], 0xc05050, 0.3), 0.75, face);
  return face;
}
const clampAge = (a: number) => Math.min(1.5, a / 2);

function nose(p: Painter, f: Features, skin: Ramp, face: Mask) {
  const n = 1 + (f.nose ?? 0) - ((f.age ?? 1) < 1 ? 0.35 : 0);
  const h = f.hook ?? 0;
  const s = f.fem ? 0.6 : 0.9;
  // the light along its ridge, the shadow on the far side, the nostril
  p.flat(p.stroke([53.6, 38, 54 + h * 0.6, 41.4, 54.4 + n * 0.5, 44.4], (t) => 0.8 + t * 1.2 * n), skin[4], 0.8, face);
  p.flat(p.blob([55, 36, 56 + h, 41, 57.6 + n * 0.9, 45.2, 55.4, 47.2, 55, 42]), skin[2], 0.7 * s, face);
  p.flat(p.stroke([56 + h, 40.6, 57.4 + n * 0.9, 44.6, 56.4 + n * 0.4, 46.6], 0.95), skin[1], 0.75 * s, face);
  p.flat(p.stroke([56.6 + n * 0.4, 46.6, 54.4, 47.2, 52.4 - n * 0.4, 46], (t) => 1.3 - Math.abs(t - 0.4) * 0.8), skin[1], 0.85 * s, face);
  if (n > 1.1) p.flat(p.stroke([51.6 - n * 0.4, 46.2, 51 - n * 0.4, 44.6, 51.8, 43.4], 0.9), skin[1], 0.5, face);
}

export function paintEyes(p: Painter, f: Features, mood: Mood, face: Mask) {
  const L = LOOKS[mood];
  const skin = ramp(f.skin, 'skin');
  const lash = mix(f.hair, DARK, 0.86);
  const age = f.age ?? 1;
  const size = (f.eye ?? 1) * (f.fem ? 1.08 : 1) * (age < 1 ? 1.14 : age > 2.5 ? 0.86 : 1);
  const slant = (f.slant ?? 0) + (mood === 'angry' ? 0.5 : mood === 'sad' ? -0.7 : 0);
  // each eye: middle, half its width, which way its outer corner lies
  for (const [cx, hw, out] of [[44, 4.7, -1], [57.2, 3.2, 1]] as const) {
    const near = out < 0;
    const cy = 39.6;
    const w = hw * (0.5 + size * 0.5);
    const lids = L.open * (1 - (f.lids ?? 0) * (mood === 'shock' ? 0.2 : 1));
    const up = 3.1 * size * lids;
    const down = Math.max(0.6, 2.3 * size * Math.min(1.1, 0.5 + L.open * 0.5) - L.under);
    const [ox, oy] = [cx + out * w, cy - slant * 0.9 + 0.2];
    const [ix, iy] = [cx - out * w, cy + 0.9 + slant * 0.2];
    // the socket
    p.flat(p.oval(cx - out * 0.4, cy - 2.6, w + 0.6, 2.8), skin[2], age > 1.8 ? 0.5 : 0.32, face);
    if (mood === 'shut') {
      const c: Line = [ox, oy + 0.6, cx, cy + 2.4, ix, iy + 0.4];
      p.flat(p.stroke([ox, oy - 1.4, cx, cy - 1.6, ix, iy - 1], 0.8), skin[1], 0.4, face);
      p.flat(p.stroke(c, (t) => 1.7 - t * 0.8), lash, 1);
      if (f.fem)
        for (const k of near ? [0.05, 0.25, 0.48] : [0.1, 0.45]) {
          const [lx, ly] = [ox - out * k * w * 2, oy + 1 + Math.sin(k * Math.PI) * 1.8];
          p.flat(p.stroke([lx, ly, lx + out * 1, ly + 1.6], 0.8), lash, 0.6);
        }
      continue;
    }
    const ball = p.blob([ox, oy, cx + out * w * 0.45, cy - up * 0.9, cx - out * w * 0.35, cy - up, ix, iy, cx - out * w * 0.3, cy + down, cx + out * w * 0.5, cy + down * 0.9]);
    p.flat(ball, 0xf4eeea);
    p.flat(p.stroke([ox, oy + 0.4, cx, cy - up + 1.2, ix, iy], 1.5), 0xb8a8b8, 0.75, ball);
    // iris, pupil, light
    const r = (f.fem || age < 1 ? 2.75 : 2.4) * size * L.iris;
    const gx = cx + (near ? 0.7 : 0.1) + L.gaze[0];
    const gy = cy - 0.4 + L.gaze[1];
    const rx = near ? r : r * 0.8;
    p.flat(p.oval(gx, gy, rx + 0.5, r * 1.18 + 0.4), mix(f.eyes, DARK, 0.72), 1, ball);
    p.flat(p.oval(gx, gy + 0.5, rx - 0.3, r * 1.1 - 0.4), f.eyes, 1, ball);
    p.flat(p.oval(gx, gy + r * 0.62, rx * 0.66, r * 0.45), mix(f.eyes, 0xffffff, 0.42), 0.85, ball);
    p.flat(p.oval(gx, gy - 0.2, rx * 0.42, r * 0.55), mix(f.eyes, 0x100818, 0.86), 1, ball);
    p.flat(p.oval(gx - 1, gy - 1.2, 0.8, 0.8), 0xffffff, 1, ball);
    // lids
    const top: Line = [ox + out * 0.3, oy + 0.5, cx + out * w * 0.45, cy - up * 0.95, cx - out * w * 0.35, cy - up - 0.1, ix, iy - 0.3];
    p.flat(p.stroke(top, (t) => (f.fem ? 2.1 : 1.7) * (1 - t * 0.45)), lash);
    if (f.fem) p.flat(p.stroke([ox - out * 0.6, oy - 0.2, ox + out * 1.5, oy - 1.3 - slant * 0.5], (t) => 1.6 - t), lash);
    p.flat(p.stroke([ox - out * 0.3, oy + 0.9, cx + out * w * 0.3, cy + down + 0.2, cx - out * w * 0.5, cy + down], 0.85), mix(skin[1], lash, 0.35), 0.75, face);
    if (mood !== 'angry' && age >= 1) p.flat(p.stroke([ox, oy - 1.8, cx, cy - up - 1.9, ix, iy - 2.4], 0.8), skin[1], 0.5, face);
    if (L.under > 0.5) p.flat(p.stroke([cx + out * w * 0.7, cy + down + 1.5, cx, cy + down + 2, cx - out * w * 0.6, cy + down + 1.5], 0.8), skin[2], 0.7, face);
  }
  if (mood === 'sad' && (f.age ?? 1) < 1.5) p.flat(p.oval(41.4, 42.4, 0.9, 0.9), 0xd8f0ff, 0.9, face);
}

export function paintBrows(p: Painter, f: Features, mood: Mood, over = 1) {
  const L = LOOKS[mood];
  const stern = f.stern ?? 0;
  // fair hair has browner brows, or nobody would see them
  const fair = (f.hair >> 16) + ((f.hair >> 8) & 255) > 360 && (f.age ?? 1) < 2;
  const c = f.browColor ?? (fair ? mix(f.hair, 0x6a3a1c, 0.62) : mix(f.hair, DARK, (f.age ?? 1) > 2.3 ? 0.3 : 0.42));
  const w = (f.brow ?? 1) * (f.fem ? 1.35 : 2);
  const [a, b] = [L.inner + stern * 0.9, L.outer - stern * 0.3];
  const y = 33.6 + (f.fem ? -0.5 : 0.3) - ((f.age ?? 1) < 1 ? 0.6 : 0);
  p.flat(p.stroke([50, y + 0.6 + a, 45, y - 0.9 + (a + b) * 0.42, 38.6, y + 1.1 + b], (t) => w * (1 - t * 0.6)), c, over);
  p.flat(p.stroke([55.4, y + 0.6 + a, 58.4, y - 0.7 + (a + b) * 0.42, 61.4, y + 0.9 + b], (t) => w * (0.95 - t * 0.55)), c, over);
  // a frown pinches the skin between them
  if (mood === 'angry') p.flat(p.stroke([52.8, y - 1, 52.4, y + 2.4], 0.9), ramp(f.skin, 'skin')[1], 0.75);
  if (f.scar === 'brow') p.flat(p.stroke([42.6, y - 4, 41, y + 1, 40.6, y + 3], 1.1), ramp(f.skin, 'skin')[4], 0.95);
}

/** `beard`: the mouth sits in hair, so no shadow is drawn on a lip nobody can see. */
export function paintMouth(p: Painter, f: Features, mood: Mood, beard = false) {
  const skin = ramp(f.skin, 'skin');
  const line = mix(skin[1], 0x4a1420, 0.62);
  const lip = mix(skin[2], 0xc04048, 0.34 + (f.lips ?? (f.fem ? 0.4 : 0)) * 0.6);
  const strong = f.lips ?? (f.fem ? 0.6 : 0.3);
  const y = 51.4 + (f.chin ?? 0) * 0.25;
  const s = f.smile ?? 0;
  const IN = 0x5a1a28;
  const under = (d: number) => beard || p.flat(p.stroke([51.4, y + d, 54, y + d + 0.3, 56.4, y + d], 1), skin[2], 0.75);
  const curve = (mid: number, l: number, r: number, wide = 0) => p.flat(p.stroke([49.4 - wide, y + l, 53.6, y + mid, 57.8 + wide * 0.5, y + r], (t) => 1.35 - Math.abs(t - 0.5) * 0.7), line);
  const lower = (d: number, a = 1) => p.flat(p.stroke([51, y + d, 53.8, y + d + 0.6, 56.4, y + d], 1.3), lip, strong * a);
  if (mood === 'happy' && !f.quiet) {
    const m = p.blob([48.4, y - 1.2, 53.6, y - 0.4, 59, y - 1.2, 57.2, y + 2.4, 53.4, y + 3.8, 50, y + 2.4]);
    p.flat(m, IN);
    p.flat(p.stroke([48.6, y - 0.7, 53.6, y + 0.2, 58.6, y - 0.7], 1.7), 0xf8f0ea, 1, m);
    p.flat(p.oval(53.4, y + 3.6, 2.6, 1.3), 0xc85a60, 1, m);
    p.flat(p.stroke([47.8, y - 1.6, 53.6, y - 0.8, 59.4, y - 1.6], 1), line, 0.9);
    under(5.4);
  } else if (mood === 'happy') {
    lower(1.6);
    curve(1, -1.1, -1.2, 0.8);
    under(3.6);
  } else if (mood === 'angry') {
    const m = p.blob([49, y + 1.4, 50.6, y - 0.9, 54, y - 1.2, 57.4, y - 0.8, 58.4, y + 1.5, 54, y + 1.9]);
    p.flat(m, 0xefe6e2);
    p.flat(p.stroke([49, y + 0.6, 53.8, y + 0.3, 58.4, y + 0.6], 0.7), 0x8a5a60, 0.9, m);
    for (const x of [51.4, 53.6, 55.8]) p.flat(p.stroke([x, y - 1.4, x, y + 1.8], 0.6), 0x8a5a60, 0.6, m);
    p.flat(p.stroke([48.6, y + 1.8, 50.4, y - 1.1, 54, y - 1.5, 57.6, y - 1.1, 58.8, y + 1.8], 1.1), line);
    p.flat(p.stroke([49.4, y + 2, 54, y + 2.3, 58.2, y + 2], 0.9), line, 0.75);
    under(4);
  } else if (mood === 'shock') {
    const m = p.oval(54, y + 1.6, 2.7, 3.4);
    p.flat(p.oval(54, y + 1.6, 3.4, 4.1), line, 0.85);
    p.flat(m, IN);
    p.flat(p.stroke([51.6, y - 0.9, 54, y - 1.2, 56.4, y - 0.9], 1.2), 0xf0e6e0, 0.9, m);
    p.flat(p.oval(54, y + 4.4, 2, 1.4), 0xc85a60, 1, m);
    under(6.4);
  } else if (mood === 'sad') {
    lower(1.4);
    curve(-0.7, 1, 1);
    under(3.2);
  } else {
    lower(1.4);
    curve(0.2 + s * 0.5, -s * 0.8, -s * 0.9);
    under(3.2);
  }
}
