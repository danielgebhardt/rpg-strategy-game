/** Faces of the portraits, turned a little to the right, and what the six moods do to them. In units of the picture. */
import { ramp } from './charfig';
import { mix, type RGB } from './pixel';
import { INK, type Line, type Pen, type Shape } from './portraitkit';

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
  /** width of the jaw; less than 0 = pointed */
  jaw?: number;
  /** length of the chin */
  chin?: number;
  /** hollow cheeks */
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
  happy: { inner: -2.4, outer: -1.4, open: 0.9, under: 2.4, iris: 1, gaze: [0, 0] },
  sad: { inner: -5, outer: 2.6, open: 0.8, under: 0, iris: 1, gaze: [-0.6, 1.8] },
  angry: { inner: 4.6, outer: -2.8, open: 0.78, under: 1.2, iris: 0.94, gaze: [0.4, 0] },
  shock: { inner: -6, outer: -5, open: 1.36, under: -1.4, iris: 0.74, gaze: [0, 0] },
  shut: { inner: 0.6, outer: 0.4, open: 0, under: 0, iris: 1, gaze: [0, 0] },
};
const thick = (t: number) => 1 - t * 0.68;

export function paintEar(p: Pen, f: Features) {
  const s = ramp(f.skin, 'skin');
  const ear = p.fill(p.blob([62, 79, 55, 76, 50.4, 82, 52, 94, 57, 101, 64, 98]), s, { round: 0 });
  p.flat(p.blob([56, 82, 60, 86, 57.4, 94, 62, 99, 66, 82]), s[2], 1, ear);
}

export function paintFace(p: Pen, f: Features, mood: Mood): Shape {
  const s = ramp(f.skin, 'skin');
  const age = f.age ?? 1;
  const child = age < 1 ? 1 - age : 0;
  const [j, c, g] = [(f.jaw ?? 0) * 1.6 - (f.fem ? 1 : 0), (f.chin ?? 0) * 2.4, f.gaunt ?? 0];
  const face = p.blob([
    58, 60, 92, 30, 124, 48, 129, 64, 128.6, 76, 125.6 + child, 85, 128.4 - g * 0.6 + child, 96, 126 + j * 0.4 - g * 1.4 + child * 1.6, 109,
    118 + j * 0.6 + child * 2, 122 + c * 0.6, 107 + j * 0.2, 131 + c - child * 2, 98 - j * 0.2, 131.5 + c - child * 2, 84 - j * 0.5, 125 + c * 0.6, 69 - j, 112, 60 - j * 0.7, 96, 57, 78,
  ]);
  p.fill(face, s, { round: 0 });
  // the far side is in the shade
  p.flat(p.blob([124, 40, 123, 70, 120.6, 86, 122.8, 97, 119, 112, 108, 124, 96, 137 + c, 134, 140 + c, 142, 90]), s[2], 0.9, face);
  if (g > 0.4) p.flat(p.blob([60, 94, 74, 101, 85, 112, 90, 124, 74, 122]), s[2], 0.35 + g * 0.2, face);
  const rosy = (f.blush ?? (f.fem || child ? 0.36 : 0.16)) + (mood === 'happy' ? 0.14 : 0) + (mood === 'angry' ? 0.06 : 0);
  p.flat(p.oval(80, 103, 9.5, 4.2), mix(s[3], 0xe0604c, 0.55), Math.min(0.75, rosy * 1.1), face);
  if (f.freckles) for (const [x, y] of [[73, 100], [78.6, 103.6], [84.6, 100.4], [80, 97], [89, 103], [120.6, 101], [123.6, 97.6]]) p.flat(p.oval(x, y, 1.1, 1), mix(s[2], 0x9a4a28, 0.55), 0.9, face);
  if (f.stubble) p.flat(p.blob([58, 92, 70, 104, 86, 109, 98, 107, 110, 109, 128, 98, 126, 130, 100, 140, 72, 128]), mix(s[2], f.hair, 0.45), 0.42, face);

  if (age >= 1.8) {
    const line = (l: Line, w: number, a: number) => p.ink(l, w, s[1], undefined, a, face);
    const a = Math.min(1, age / 2.8);
    line([103, 103.4, 97.6, 109, 96, 116], 1.7, a);
    line([121, 104, 123, 109, 122, 115], 1.4, a * 0.8);
    line([81, 97, 89, 99.6, 97, 97.4], 1.5, a);
    if (age >= 2.6) {
      line([80, 60, 97, 57, 116, 60], 1.5, 0.75);
      line([84, 53, 98, 51, 113, 53.4], 1.4, 0.6);
      line([72, 84, 67, 81], 1.4, 0.8);
      line([72, 88, 67, 90], 1.4, 0.8);
      line([76, 106, 79, 115, 86, 122], 1.5, 0.6);
    }
  }
  p.on('head', () => {
    const red = mix(s[1], 0xc05050, 0.35);
    if (f.scar === 'cheek') p.flat(p.stroke([38, 43.6, 41, 47, 42.6, 51], (t) => 1.3 - Math.abs(t - 0.4)), red, 1, face);
    if (f.scar === 'burn') {
      // healed long ago: drawn, shiny skin from the temple to the jaw
      const m = p.inside(p.blob([32, 33, 38, 34, 38.6, 41.4, 43.4, 46, 42.6, 52, 46, 56.4, 40, 58, 30, 48]), face);
      p.flat(m, mix(s[2], 0xb03c40, 0.5));
      for (const l of [[34, 36, 37, 42, 36.4, 48], [36.6, 42, 41, 47, 40, 53], [35, 47, 39, 51, 43.6, 55.6]] as Line[]) p.flat(p.stroke(l, 0.9), mix(s[1], 0x9a3038, 0.4), 0.8, m);
      for (const l of [[35.4, 37, 38, 41.6], [38.4, 45.4, 40.6, 49.6], [37, 50, 41, 54]] as Line[]) p.flat(p.stroke(l, 0.7), s[4], 0.8, m);
    }
  });
  // the nose: its shaded side, the line of the bridge, one nostril
  const n = (f.nose ?? 0) * 2.6 - (f.fem ? 1 : 0) - child * 2;
  const h = (f.hook ?? 0) * 2.4;
  const line = mix(s[1], 0x5a2820, 0.35);
  p.flat(p.blob([113, 82, 116 + h, 91, 122 + n, 100, 116, 103.4 + n * 0.2, 111, 101.6, 113.4, 93]), s[2], 1, face);
  p.ink([115.6 + h * 0.6, 89, 118.4 + h + n * 0.5, 94, 121.4 + n, 99.4, 117.6, 102.8 + n * 0.2], 1.8, line, (t) => 0.35 + t * 0.65);
  p.ink([111.6 - n * 0.5, 101.6, 113, 103.2, 115.8, 104], 1.7, line);
  if (f.scar === 'nose') p.ink([104, 94, 113, 91.6, 122, 94.6], 2.4, mix(s[1], 0xc05050, 0.35), undefined, 1, face);
  return face;
}

export function paintEyes(p: Pen, f: Features, mood: Mood) {
  const L = LOOKS[mood];
  const s = ramp(f.skin, 'skin');
  const age = f.age ?? 1;
  const size = (f.eye ?? 1) * (age < 1 ? 1.12 : age > 2.5 ? 0.9 : 1);
  const slant = (f.slant ?? 0) * 1.8 + (mood === 'angry' ? 1 : mood === 'sad' ? -1.4 : 0);
  const crease = mix(s[1], 0x7a4030, 0.2);
  for (const [cx, hw, out] of [[89, 10, -1], [117.5, 6.6, 1]] as const) {
    const near = out < 0;
    const w = hw * (0.4 + size * 0.6);
    const y = 86;
    const up = 7 * size * L.open * (1 - (f.lids ?? 0) * (mood === 'shock' ? 0.2 : 0.8));
    const down = Math.max(1.6, 4.4 * size * Math.min(1.15, 0.55 + L.open * 0.45) - L.under);
    const [ox, oy] = [cx + out * w, y - slant];
    const [ix, iy] = [cx - out * w, y + 1.4];
    if (mood === 'shut') {
      p.ink([ox + out, oy + 1, cx + out * w * 0.3, y + 4.6, cx - out * w * 0.4, y + 4.4, ix, iy + 0.6], 3, INK, thick);
      if (f.fem) p.ink([ox - out, oy + 2.4, ox + out * 2.6, oy + 4.8], 1.8, INK, (t) => 1 - t);
      p.ink([ox - out, oy - 4.4, cx, y - 5, ix + out * 2, iy - 4], 1.3, crease);
      continue;
    }
    const ball = p.blob([ox, oy, cx + out * w * 0.4, y - up * 0.92, cx - out * w * 0.4, y - up * 0.86, ix, iy, cx - out * w * 0.3, y + down, cx + out * w * 0.45, y + down * 0.95]);
    const r = (near ? 6 : 4.6) * size * L.iris;
    const [gx, gy] = [cx + (near ? 1.6 : 0.4) + L.gaze[0], y - 0.8 + L.gaze[1]];
    p.flat(ball, 0xfbf5ee);
    p.flat(p.oval(gx, gy, r, 6.8 * size * L.iris), mix(f.eyes, 0x140c1c, 0.62), 1, ball);
    p.flat(p.oval(gx, gy + 2.4 * L.iris, r * 0.74, 4.6 * size * L.iris), mix(f.eyes, 0xffffff, 0.14), 1, ball);
    p.flat(p.oval(gx, gy, r * 0.42, 3.1 * size * L.iris), 0x1c1018, 1, ball);
    // the lid's shadow, a spark, the lashes
    p.ink([ox, oy - 0.6, cx, y - up * 0.9 + 1.4, ix, iy], 2.6, 0x6c5068, () => 1, 0.5, ball);
    p.flat(p.oval(gx - 1.9, gy - 2, 1.6, 1.6), 0xffffff, 1, ball);
    p.ink([ox + out * 1.4, oy + 1.4, cx + out * w * 0.4, y - up * 0.96, cx - out * w * 0.4, y - up * 0.9, ix - out * 0.2, iy - 0.4], f.fem ? 4.2 : 3.7, INK, (t) => 1 - t * 0.62);
    if (f.fem) p.ink([ox - out, oy - 0.4, ox + out * 3.6, oy - 3.4], 2.4, INK, (t) => 1 - t);
    p.ink([ox - out * 1.6, y + down * 0.7, cx, y + down + 0.6, ix + out * 3, y + down * 0.92], 1.2, crease);
    if (mood !== 'angry') p.ink([ox - out, oy - 5.2, cx, y - up - 4.6, ix + out * 2, iy - up * 0.5 - 3], 1.1, crease, undefined, 0.85);
    if (L.under > 1.5) p.ink([cx + out * w * 0.7, y + down + 3, cx, y + down + 4, cx - out * w * 0.6, y + down + 3], 1.3, crease);
  }
}

export function paintBrows(p: Pen, f: Features, mood: Mood) {
  const L = LOOKS[mood];
  const stern = f.stern ?? 0;
  const age = f.age ?? 1;
  const light = (f.hair >> 16) + ((f.hair >> 8) & 255);
  // fair hair has browner brows, or nobody would see them
  const c = f.browColor ?? (age > 2.3 ? mix(f.hair, 0x40303c, 0.42) : light > 360 ? mix(f.hair, 0x6a3a1c, 0.6) : mix(f.hair, 0x1c1018, 0.45));
  const w = 1 + (f.brow ?? 1) * (f.fem ? 2.5 : 3.3);
  const [a, b] = [L.inner + stern * 1.5, L.outer - stern * 0.4 - (f.slant ?? 0) * 0.5];
  const up = f.fem ? -1 : 0;
  p.ink([99.4, 75.4 + up + a, 90, 72 + up + (a + b) * 0.4, 77.4, 75.6 + up + b], w, c, thick);
  p.ink([110.4, 75.4 + up + a, 118, 72 + up + (a + b) * 0.4, 125.4, 75 + up + b], w * 0.92, c, thick);
  if (mood === 'angry') p.ink([105.4, 71, 104.4, 79], 1.6, ramp(f.skin, 'skin')[1]);
  if (f.scar === 'brow') p.ink([84.6, 65, 82, 73, 80.4, 81], 2.4, mix(ramp(f.skin, 'skin')[4], 0xe08878, 0.45));
}

export function paintMouth(p: Pen, f: Features, mood: Mood, beard = false) {
  const s = ramp(f.skin, 'skin');
  const line = mix(s[1], 0x5a1c24, 0.6);
  const soft = f.lips ?? (f.fem ? 0.35 : beard ? 0.6 : 0);
  const lip = mix(s[2], 0xb04848, 0.5);
  const y = 116.4 + (f.chin ?? 0) * 0.8;
  const k = f.smile ?? 0;
  const IN = 0x5a1a28;
  const chin = (d: number) => beard || p.ink([106, y + d, 109.6, y + d + 0.7, 113.6, y + d - 0.4], 1.5, s[1], undefined, 0.8);
  const lips = (d = 0) => soft > 0.2 && p.flat(p.blob([102, y + d, 107, y - 1.2 + d, 110, y - 0.8 + d, 116, y - 1.6 + d, 113, y + 3 + d, 106, y + 3.2 + d]), lip, Math.min(1, 0.35 + soft));
  if (mood === 'happy' && !f.quiet) {
    const m = p.blob([96.6, y - 3, 108, y - 0.6, 120.4, y - 4.4, 117, y + 4.6, 108.6, y + 8.6, 100.4, y + 5]);
    p.flat(m, IN);
    p.flat(p.blob([95, y - 6, 122, y - 7, 119, y - 0.4, 108.4, y + 2.8, 98, y + 0.4]), 0xfbf5ee, 1, m);
    p.flat(p.oval(108.6, y + 8, 5.4, 3), 0xc85a60, 1, m);
    p.ink([95, y - 3.8, 108, y - 0.6, 122, y - 5.4], 2.4, line, (t) => 0.75 + Math.sin(t * Math.PI) * 0.25);
    p.ink([97, y - 1.4, 101, y + 5.6, 108.6, y + 8.8, 116.4, y + 5, 120, y - 2.4], 1.7, line);
    chin(13);
  } else if (mood === 'happy') {
    lips(0.6);
    p.ink([97.6, y - 2.4, 108, y + 1.8, 120, y - 4], 2.4, line);
    chin(8);
  } else if (mood === 'angry') {
    // pressed shut, pulled down at both ends
    lips(1);
    p.ink([98.6, y + 3.4, 102, y - 0.6, 109, y - 1.6, 115.4, y - 1.4, 119, y + 2.4], 3, line, (t) => 0.7 + Math.sin(t * Math.PI) * 0.3);
    p.ink([103.6, y + 6, 109, y + 4.8, 114.6, y + 5.6], 1.7, s[1]);
  } else if (mood === 'shock') {
    const m = p.oval(109.4, y + 2.6, 5.4, 7);
    p.flat(p.oval(109.4, y + 2.6, 6.6, 8.2), line);
    p.flat(m, IN);
    p.flat(p.oval(109.4, y - 4.4, 5, 3), 0xfbf5ee, 1, m);
    p.flat(p.oval(109.4, y + 9, 4.4, 3.2), 0xc85a60, 1, m);
    chin(14.6);
  } else if (mood === 'sad') {
    lips(0.4);
    p.ink([99.6, y + 2, 108, y - 1.6, 117.6, y + 0.8], 2.4, line);
    chin(8);
  } else {
    lips();
    p.ink([100.6, y - k * 1.4, 108, y + 0.4 + k * 0.7, 117.6, y - 1.4 - k * 1.8], 2.4, line);
    chin(7.4);
  }
}
