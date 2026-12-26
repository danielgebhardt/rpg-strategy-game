/** What people ride: horses, gryphons and wyverns, with the bones after the rider's own. */
import * as THREE from 'three';
import { cross, Mesh, norm, type Paint, type V3 } from '../gfx/mesh.ts';
import type { Ramp } from '../gfx/palette.ts';
import { lock } from './parts.ts';
import { BEAST, type Rig } from './rig.ts';

export type Mount = { kind: 'horse' | 'gryphon' | 'wyvern'; coat: Ramp; mane?: Ramp; cloth: Ramp; trim: Ramp; barding?: Ramp };
/** how a beast is stretched for the small figures of the map */
export type Shape = { X: number; Y: number; Z: number; R: number; H: number; L: number };
export const BIG: Shape = { X: 1, Y: 1, Z: 1, R: 1, H: 1, L: 1 };
export const LITTLE: Shape = { X: 1.35, Y: 0.6, Z: 0.74, R: 1.02, H: 1.5, L: 1.35 };
type Ring = { p: V3; r: number | [number, number]; b: number };

/** a body along a path, each ring carried by a bone of its own */
function hose(m: Mesh, rings: Ring[], pa: Paint | ((k: number, i: number) => Paint), seg = 9, caps = true) {
  const n = rings.length, idx: number[][] = [];
  for (let k = 0; k < n; k++) {
    const a = rings[Math.max(0, k - 1)]!.p, c = rings[Math.min(n - 1, k + 1)]!.p, d = norm([c[0] - a[0], c[1] - a[1], c[2] - a[2]]);
    const side: V3 = [1, 0, 0], up = norm(cross(d, side)), s = norm(cross(up, d)), r = rings[k]!.r, [ra, rb] = typeof r === 'number' ? [r, r] : r, p = rings[k]!.p;
    idx.push(Array.from({ length: seg + 1 }, (_, i) => {
      const t = (i / seg) * 6.28318, co = Math.cos(t), si = Math.sin(t), P = typeof pa === 'function' ? pa(k, i) : pa;
      return m.vert([p[0] + s[0] * co * ra + up[0] * si * rb, p[1] + s[1] * co * ra + up[1] * si * rb, p[2] + s[2] * co * ra + up[2] * si * rb], norm([(s[0] * co) / ra + (up[0] * si) / rb, (s[1] * co) / ra + (up[1] * si) / rb, (s[2] * co) / ra + (up[2] * si) / rb]), [(i / seg) * 6.28 * ra, k * 0.1], { ...P, bone: rings[k]!.b });
    }));
  }
  for (let k = 1; k < n; k++) for (let i = 0; i < seg; i++) { const a = idx[k - 1]![i]!, b = idx[k - 1]![i + 1]!, c = idx[k]![i + 1]!, d = idx[k]![i]!; m.tri(a, b, c); m.tri(a, c, d); }
  if (caps) for (const k of [0, n - 1]) { const q = rings[k]!, o = rings[k ? n - 2 : 1]!.p, P = typeof pa === 'function' ? pa(k, 0) : pa, c = m.vert(q.p, norm([q.p[0] - o[0], q.p[1] - o[1], q.p[2] - o[2]]), [0, 0], { ...P, bone: q.b }); for (let i = 0; i < seg; i++) m.tri(c, idx[k]![i]!, idx[k]![i + 1]!); }
}

const LEG = { fl: [1, 1], fr: [-1, 1], bl: [1, -1], br: [-1, -1] } as const;
type Leg = keyof typeof LEG;
/** where the bones of a beast turn */
export function joints(kind: Mount['kind'], S: Shape): Record<number, V3> {
  const P = (x: number, y: number, z: number): V3 => [x * S.X, y * S.Y, z * S.Z], J: Record<number, V3> = {}, wy = kind === 'wyvern';
  J[BEAST.body] = P(0, 0.68, 0); J[BEAST.neck] = P(0, wy ? 0.72 : 0.78, wy ? 0.34 : 0.3); J[BEAST.head] = wy ? P(0, 1.02, 0.62) : P(0, 1.06, 0.52); J[BEAST.jaw] = J[BEAST.head]!;
  J[BEAST.tail0] = P(0, 0.74, wy ? -0.36 : -0.42); J[BEAST.tail1] = P(0, wy ? 0.62 : 0.55, wy ? -0.85 : -0.52);
  for (const k of Object.keys(LEG) as Leg[]) { const [sx, sz] = LEG[k], x = 0.085 * sx, z = sz > 0 ? 0.27 : wy ? -0.16 : -0.29; J[BEAST[`${k}0`]] = P(x, 0.64, z); J[BEAST[`${k}1`]] = P(x, 0.35, sz > 0 ? z : z - 0.05); J[BEAST[`${k}2`]] = P(x, 0.08, sz > 0 ? z : z - 0.03); }
  for (const [k, s] of [['wl', 1], ['wr', -1]] as const) { const w = wy ? 0.74 : 0.8; J[BEAST[`${k}0`]] = P(0.09 * s, w, 0.17); J[BEAST[`${k}1`]] = P(0.42 * s, w + 0.06, 0.2); J[BEAST[`${k}2`]] = P(0.8 * s, w + 0.02, 0.1); }
  return J;
}

export function beast(m: Mesh, M: Mount, S: Shape) {
  const P = (x: number, y: number, z: number): V3 => [x * S.X, y * S.Y, z * S.Z], R = S.R, B = BEAST, small = S !== BIG, coat: Paint = { ramp: M.coat }, dark: Paint = { ramp: M.coat, tone: -0.9 }, mane: Paint = { ramp: M.mane ?? 'hairblack' };
  const r2 = (a: number, b: number): [number, number] => [a * R * (small ? 1.12 : 1), b * R * (small ? 0.72 : 1)], bx = B.body;
  /** around a joint of the head everything is bigger on the small figure */
  const wy = M.kind === 'wyvern', gr = M.kind === 'gryphon', hp = joints(M.kind, S)[B.head]!, H = (x: number, y: number, z: number): V3 => [hp[0] + x * S.H, hp[1] + y * S.H * (small ? 0.86 : 1), hp[2] + z * S.H * (small ? 0.86 : 1)], hr = (a: number, b: number): [number, number] => [a * S.H, b * S.H];
  // ---- trunk
  const slim = wy ? 0.82 : 1;
  hose(m, ([[-0.455, 0.7, 0.03, 0.03], [-0.42, 0.7, 0.09, 0.09], [-0.32, 0.7, 0.14, 0.145], [-0.18, 0.675, 0.145, 0.145], [0, 0.66, 0.145, 0.15], [0.14, 0.665, 0.15, 0.16], [0.27, 0.69, 0.14, 0.16], [0.36, 0.71, 0.095, 0.12], [0.41, 0.72, 0.03, 0.04]] as const).map(([z, y, a, b]) => ({ p: P(0, y, z), r: r2(a * slim, b * slim), b: bx })), gr ? (k) => ({ ramp: k >= 6 ? (M.mane ?? 'white') : M.coat }) : (_k, i) => ({ ramp: M.coat, tone: wy && (i === 7 || i === 6) ? 0.5 : 0 }), 12);
  // ---- legs
  const thick = small ? 1.5 : 1;
  for (const k of Object.keys(LEG) as Leg[]) {
    const [sx, sz] = LEG[k], front = sz > 0, x = 0.085 * sx, l0 = B[`${k}0`], l1 = B[`${k}1`], l2 = B[`${k}2`], z = front ? 0.27 : wy ? -0.16 : -0.29, back = front ? 0 : -0.05, t = R * thick * (wy ? 0.95 : 1);
    if (wy && front) continue;
    const claw = wy || (gr && front), up = gr && front ? (M.mane ?? 'white') : M.coat;
    hose(m, [{ p: P(x * 0.8, 0.72, z), r: [(front ? 0.05 : 0.07) * t, (front ? 0.075 : 0.1) * t], b: l0 }, { p: P(x, 0.6, z), r: [(front ? 0.054 : 0.072) * t, (front ? 0.078 : 0.108) * t], b: l0 }, { p: P(x, 0.47, z + back * 0.4), r: [0.04 * t, (front ? 0.048 : 0.062) * t], b: l0 }, { p: P(x, 0.375, z + back), r: (front ? 0.03 : 0.034) * t, b: l0 }], { ramp: up }, 8);
    const sock: Ramp = claw ? 'gold' : M.coat === 'horsewhite' ? 'horsewhite' : M.coat;
    hose(m, [{ p: P(x, 0.385, z + back), r: 0.032 * t, b: l1 }, { p: P(x, 0.35, z + back + (front ? 0.004 : -0.008)), r: 0.036 * t, b: l1 }, { p: P(x, 0.29, z + back * 0.95), r: 0.023 * t, b: l1 }, { p: P(x, 0.16, z + back * 0.7), r: 0.019 * t, b: l1 }, { p: P(x, 0.09, z + back * 0.6), r: 0.028 * t, b: l1 }], { ramp: sock }, 7);
    if (claw) for (const q of [-1, 0, 1]) { lock(m, P(x, 0.075, z + back * 0.6), P(x + q * 0.03, 0.06, z + back * 0.6 + 0.04), P(x + q * 0.045, 0.0, z + back * 0.6 + 0.1), 0.017 * t, { ramp: 'gold', bone: l2 }, { flat: 0.9, n: 3, seg: 5 }); }
    else hose(m, [{ p: P(x, 0.095, z + back * 0.6), r: 0.026 * t, b: l2 }, { p: P(x, 0.05, z + back * 0.6 + 0.012), r: 0.033 * t, b: l2 }, { p: P(x, 0.0, z + back * 0.6 + 0.022), r: 0.042 * t, b: l2 }], { ramp: 'black', tone: 0.6 }, 7);
  }
  if (!wy) {
    // ---- neck
    const nk: Paint = gr ? { ramp: M.mane ?? 'white' } : coat, hy = hp[1] / S.Y, hz = hp[2] / S.Z;
    hose(m, [{ p: P(0, 0.72, 0.25), r: r2(0.09, 0.16), b: bx }, ...(gr || small ? [{ p: P(0, 0.82, 0.35), r: r2(0.075, 0.13), b: B.neck }, { p: P(0, (0.82 + hy) / 2 + 0.02, (0.35 + hz) / 2 + 0.01), r: r2(0.062, 0.098), b: B.neck }] : [{ p: P(0, 0.83, 0.325), r: r2(0.074, 0.122), b: B.neck }, { p: P(0, 0.93, 0.385), r: r2(0.062, 0.092), b: B.neck }, { p: P(0, 1.02, 0.44), r: r2(0.054, 0.074), b: B.neck }]), { p: P(0, hy, hz), r: [0.052 * S.H, 0.062 * S.H], b: B.neck }], nk, 10, false);
    if (gr) for (let i = 0; i < 22; i++) { const a = i * 2.4, h = (i % 11) / 11, y = 0.72 + h * 0.3, z = 0.36 + h * 0.18; lock(m, P(Math.cos(a) * 0.07, y, z + Math.sin(a) * 0.05), P(Math.cos(a) * 0.11, y - 0.02, z + 0.05 + Math.sin(a) * 0.08), P(Math.cos(a) * 0.1, y - 0.1, z + 0.05 + Math.sin(a) * 0.1), 0.028 * R, { ramp: M.mane ?? 'white', bone: h > 0.2 ? B.neck : bx, tone: i % 2 ? 0.4 : -0.3 }, { n: 3, seg: 5 }); }
    if (!gr) {
      // ---- a horse's head
      hose(m, [{ p: H(0, 0.012, -0.045), r: hr(0.03, 0.035), b: B.head }, { p: H(0, 0.02, 0.0), r: hr(0.053, 0.062), b: B.head }, { p: H(0, 0.0, 0.07), r: hr(0.054, 0.06), b: B.head }, { p: H(0, -0.045, 0.15), r: hr(0.04, 0.045), b: B.head }, { p: H(0, -0.085, 0.225), r: hr(0.036, 0.038), b: B.head }, { p: H(0, -0.1, 0.262), r: hr(0.022, 0.024), b: B.head }], (k) => ({ ramp: M.coat, tone: k >= 4 ? -0.7 : 0 }), 9);
      for (const s of [-1, 1]) {
        lock(m, H(0.03 * s, 0.06, -0.01), H(0.042 * s, 0.1, 0), H(0.036 * s, 0.145, 0.012), 0.018 * S.H, { ...coat, bone: B.head }, { n: 3, seg: 5 });
        m.ball(...H(0.05 * s, 0.012, 0.075), 0.01 * S.H, 0.015 * S.H, 0.015 * S.H, { ramp: 'black', bone: B.head, tone: -1 }, 6, 4); m.ball(...H(0.027 * s, -0.082, 0.24), 0.008 * S.H, 0.009 * S.H, 0.009 * S.H, { ramp: 'black', bone: B.head }, 5, 3);
        m.tube([H(0.056 * s, -0.04, 0.045), H(0.05 * s, -0.045, 0.12), H(0.04 * s, -0.08, 0.2)], [0.006, 0.006, 0.006].map((q) => q * S.H), { ramp: 'leather', bone: B.head, tone: 0.5 }, { seg: 4 });
      }
      for (const [z, y, r] of [[0.2, -0.074, 0.042], [0.045, 0.004, 0.06]] as const) m.tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * 6.283; return H(Math.cos(a) * r, y + Math.sin(a) * r * 1.06, z - Math.sin(a) * 0.014); }), Array(9).fill(0.006 * S.H), { ramp: 'leather', bone: B.head, tone: 0.4 }, { seg: 4 });
      // mane along the neck, forelock
      for (let i = 0; i < 9; i++) { const t = i / 8, y = 0.86 + (hy - 0.86) * t + 0.075, z = 0.25 + (hz - 0.3) * t - 0.01; for (const s of [-1, 1]) lock(m, P(0, y, z), P(0.05 * s, y - 0.0, z - 0.03), P(0.07 * s, y - 0.13, z - 0.035), 0.03 * R * (small ? 1.2 : 1), { ...mane, bone: B.neck, tone: (i + (s > 0 ? 1 : 0)) % 2 ? 0.35 : -0.2 }, { n: 3, seg: 5 }); }
      lock(m, H(0, 0.07, -0.02), H(0, 0.09, 0.05), H(0.012, 0.03, 0.1), 0.024 * S.H, { ...mane, bone: B.head }, { n: 3, seg: 5 });
    } else {
      // ---- an eagle's head
      const w: Ramp = M.mane ?? 'white';
      m.ball(...H(0, 0.02, 0.03), 0.07 * S.H, 0.07 * S.H, 0.085 * S.H, { ramp: w, bone: B.head }, 10, 7);
      hose(m, [{ p: H(0, 0.01, 0.09), r: hr(0.036, 0.042), b: B.head }, { p: H(0, 0.012, 0.14), r: hr(0.028, 0.034), b: B.head }, { p: H(0, -0.01, 0.18), r: hr(0.018, 0.022), b: B.head }, { p: H(0, -0.05, 0.192), r: hr(0.004, 0.005), b: B.head }], { ramp: 'gold' }, 8);
      hose(m, [{ p: H(0, -0.03, 0.08), r: hr(0.026, 0.016), b: B.jaw }, { p: H(0, -0.035, 0.15), r: hr(0.01, 0.008), b: B.jaw }], { ramp: 'gold', tone: -0.7 }, 6);
      for (const s of [-1, 1]) { m.ball(...H(0.056 * s, 0.03, 0.075), 0.011 * S.H, 0.016 * S.H, 0.016 * S.H, { ramp: 'black', bone: B.head, tone: -1 }, 6, 4); m.tube([H(0.066 * s, 0.052, 0.045), H(0.048 * s, 0.045, 0.11)], [0.01 * S.H, 0.007 * S.H], { ramp: w, bone: B.head, tone: -0.6 }, { seg: 5 }); lock(m, H(0.045 * s, 0.07, -0.02), H(0.06 * s, 0.13, -0.06), H(0.055 * s, 0.17, -0.12), 0.022 * S.H, { ramp: w, bone: B.head, tone: -0.2 }, { n: 3, seg: 5 }); }
      for (let i = 0; i < 7; i++) lock(m, H((i - 3) * 0.018, 0.06 - Math.abs(i - 3) * 0.012, -0.03), H((i - 3) * 0.024, 0.06, -0.09), H((i - 3) * 0.03, 0.01, -0.13), 0.02 * S.H, { ramp: w, bone: B.head, tone: i % 2 ? 0.3 : -0.3 }, { n: 3, seg: 5 });
    }
  } else {
    // ---- a wyvern's neck and head
    const [, hy, hz] = [0, hp[1] / S.Y, hp[2] / S.Z], belly = (_k: number, i: number): Paint => ({ ramp: i >= 6 && i <= 8 ? 'linen' : M.coat, tone: i >= 6 && i <= 8 ? -0.3 : 0 });
    hose(m, [{ p: P(0, 0.69, 0.3), r: r2(0.1, 0.12), b: bx }, { p: P(0, 0.76, 0.42), r: r2(0.075, 0.088), b: B.neck }, { p: P(0, 0.88, 0.52), r: r2(0.06, 0.068), b: B.neck }, { p: P(0, hy, hz), r: [0.05 * S.H, 0.055 * S.H], b: B.neck }], belly, 10, false);
    hose(m, [{ p: H(0, 0.012, -0.05), r: hr(0.035, 0.035), b: B.head }, { p: H(0, 0.02, 0.0), r: hr(0.062, 0.055), b: B.head }, { p: H(0, 0.018, 0.07), r: hr(0.056, 0.046), b: B.head }, { p: H(0, 0.002, 0.16), r: hr(0.034, 0.028), b: B.head }, { p: H(0, -0.004, 0.215), r: hr(0.024, 0.022), b: B.head }, { p: H(0, -0.01, 0.235), r: hr(0.01, 0.01), b: B.head }], coat, 9);
    hose(m, [{ p: H(0, -0.03, 0.0), r: hr(0.045, 0.024), b: B.jaw }, { p: H(0, -0.036, 0.1), r: hr(0.032, 0.016), b: B.jaw }, { p: H(0, -0.03, 0.2), r: hr(0.014, 0.01), b: B.jaw }], { ramp: 'linen', tone: -0.5 }, 8);
    for (const s of [-1, 1]) {
      lock(m, H(0.035 * s, 0.05, -0.01), H(0.06 * s, 0.1, -0.08), H(0.05 * s, 0.13, -0.19), 0.02 * S.H, { ramp: 'linen', bone: B.head }, { n: 4, seg: 6, flat: 0.9 }); lock(m, H(0.05 * s, 0.0, -0.02), H(0.085 * s, 0.0, -0.06), H(0.1 * s, 0.02, -0.12), 0.014 * S.H, { ramp: 'linen', bone: B.head }, { n: 3, seg: 5 });
      m.ball(...H(0.05 * s, 0.032, 0.055), 0.01 * S.H, 0.013 * S.H, 0.016 * S.H, { ramp: 'yellow', bone: B.head, tone: 1 }, 6, 4); m.tube([H(0.056 * s, 0.056, 0.02), H(0.04 * s, 0.044, 0.1)], [0.011 * S.H, 0.007 * S.H], { ...coat, bone: B.head, tone: 0.5 }, { seg: 5 });
    }
    for (let i = 0; i < 12; i++) { const t = i / 11, z = 0.5 - t * 0.86, y = z > 0.3 ? 0.8 + (z - 0.3) * 1.1 : 0.8 - Math.max(0, -z - 0.25) * 0.4; if (z < 0.1 && z > -0.16) continue; lock(m, P(0, y, z), P(0, y + 0.05, z - 0.02), P(0, y + 0.07, z - 0.07), 0.022 * R, { ramp: M.cloth === M.coat ? 'black' : 'linen', bone: z > 0.36 ? B.neck : bx }, { n: 2, seg: 4 }); }
  }
  // ---- tail
  if (M.kind === 'horse') for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, c = Math.cos(a), s = Math.sin(a); lock(m, P(c * 0.018, 0.755, -0.42), P(c * 0.05, 0.74, -0.52 + s * 0.03), P(c * 0.05, 0.53, -0.56 + s * 0.04), 0.034 * R, { ...mane, bone: B.tail0, tone: i % 2 ? 0.3 : -0.2 }, { n: 3, seg: 5, end: 0.8 }); lock(m, P(c * 0.05, 0.56, -0.555 + s * 0.04), P(c * 0.055, 0.42, -0.57 + s * 0.04), P(c * 0.02, 0.27, -0.56 + s * 0.02), 0.036 * R, { ...mane, bone: B.tail1, tone: i % 2 ? 0.3 : -0.2 }, { n: 3, seg: 5 }); }
  else if (gr) { hose(m, [{ p: P(0, 0.74, -0.41), r: 0.034 * R, b: B.tail0 }, { p: P(0, 0.7, -0.53), r: 0.026 * R, b: B.tail0 }, { p: P(0, 0.55, -0.6), r: 0.022 * R, b: B.tail1 }, { p: P(0, 0.42, -0.66), r: 0.02 * R, b: B.tail1 }], coat, 7); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; lock(m, P(0, 0.44, -0.65), P(Math.cos(a) * 0.05, 0.4, -0.69 + Math.sin(a) * 0.04), P(0, 0.3, -0.72), 0.03 * R, { ramp: M.mane ?? 'white', bone: B.tail1, tone: i % 2 ? 0.3 : -0.3 }, { n: 3, seg: 5 }); } }
  else { hose(m, [{ p: P(0, 0.7, -0.38), r: r2(0.085, 0.085), b: bx }, { p: P(0, 0.68, -0.5), r: r2(0.064, 0.062), b: B.tail0 }, { p: P(0, 0.65, -0.68), r: r2(0.046, 0.044), b: B.tail0 }, { p: P(0, 0.62, -0.86), r: r2(0.032, 0.03), b: B.tail1 }, { p: P(0, 0.62, -1.08), r: r2(0.014, 0.014), b: B.tail1 }], (_k, i) => ({ ramp: i >= 6 && i <= 8 ? 'linen' : M.coat, tone: i >= 6 && i <= 8 ? -0.3 : 0 }), 9); m.face([P(0, 0.62, -1.02), P(0.075, 0.63, -1.12), P(0, 0.62, -1.24), P(-0.075, 0.63, -1.12)], { ramp: M.cloth, bone: B.tail1 }, undefined, [0, 1, 0.1]); }
  // ---- wings
  if (M.kind !== 'horse') for (const [k, s] of [['wl', 1], ['wr', -1]] as const) wing(m, M, S, k, s);
  // ---- saddle cloth, saddle, straps
  const drape = (z0: number, z1: number, low: number, pa: Paint, edge: Paint, out: number, steps = 6) => {
    const zs = 7, at = (i: number, j: number): V3 => { const z = z0 + ((z1 - z0) * i) / zs, a = -Math.PI / 2 + (j / (steps * 2)) * Math.PI, side = Math.sin(a), top = Math.cos(a), hang = Math.max(0, Math.abs(side) - 0.86) / 0.14; return P(side * (0.152 * slim + out) + Math.sign(side) * hang * 0.012 * (1 + Math.sin(i * 2.1) * 0.6), 0.675 + top * 0.155 * slim + out * top - hang * (0.675 - low), z); };
    const ix = Array.from({ length: zs + 1 }, (_, i) => Array.from({ length: steps * 2 + 1 }, (_, j) => { const p = at(i, j), a = -Math.PI / 2 + (j / (steps * 2)) * Math.PI, rim = i === 0 || i === zs || j === 0 || j === steps * 2; return m.vert(p, norm([Math.sin(a), Math.cos(a) + 0.25, Math.sin(i * 2.1) * 0.25]), [0, 0], { ...(rim ? edge : pa), bone: bx, tone: (rim ? 0.4 : 0) + (Math.sin(i * 2.1) < -0.5 ? -0.3 : 0) }); }));
    for (let i = 0; i < zs; i++) for (let j = 0; j < steps * 2; j++) { const a = ix[i]![j]!, b = ix[i]![j + 1]!, c = ix[i + 1]![j + 1]!, d = ix[i + 1]![j]!; m.tri(a, d, c); m.tri(a, c, b); }
  };
  const cl: Paint = { ramp: M.cloth }, tr: Paint = { ramp: M.trim };
  if (M.barding) { drape(-0.42, -0.14, 0.4, cl, tr, 0.012); drape(0.1, 0.36, 0.4, cl, tr, 0.012); if (!wy) hose(m, [{ p: P(0, 0.79, 0.31), r: r2(0.092, 0.145), b: B.neck }, { p: P(0, 0.93, 0.42), r: r2(0.074, 0.112), b: B.neck }], { ramp: M.barding }, 10, false); if (M.kind === 'horse') { hose(m, [{ p: H(0, 0.05, 0.0), r: hr(0.046, 0.034), b: B.head }, { p: H(0, 0.032, 0.08), r: hr(0.046, 0.034), b: B.head }, { p: H(0, -0.035, 0.18), r: hr(0.03, 0.026), b: B.head }], { ramp: M.barding }, 8); } }
  drape(-0.2, 0.14, 0.47, cl, tr, 0.02);
  m.ball(...P(0, 0.835, -0.02), 0.1 * R, 0.035 * R, 0.13 * S.Z, { ramp: 'leather', bone: bx, tone: 0.3 }, 9, 5); m.ball(...P(0, 0.87, -0.13), 0.085 * R, 0.045 * R, 0.028 * R, { ramp: 'leather', bone: bx, tone: 0.5 }, 8, 4); m.ball(...P(0, 0.865, 0.1), 0.045 * R, 0.04 * R, 0.026 * R, { ramp: 'leather', bone: bx, tone: 0.5 }, 8, 4);
  if (M.kind === 'horse') m.tube(Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i / 8); return P(Math.cos(a) * 0.166, 0.74 - Math.sin(a) * 0.05, 0.1 + Math.sin(a) * 0.318); }), Array(9).fill(0.009 * R), { ramp: M.trim, bone: bx, tone: -0.4 }, { seg: 5 });
  void dark;
}

function wing(m: Mesh, M: Mount, S: Shape, k: 'wl' | 'wr', s: 1 | -1) {
  const B = BEAST, b0 = B[`${k}0`], b1 = B[`${k}1`], b2 = B[`${k}2`], wy = M.kind === 'wyvern', w = wy ? 0.74 : 0.8, W = S === BIG ? 1 : 0.86;
  const P = (x: number, y: number, z: number): V3 => [x * s * S.X * W, y * S.Y, z * S.Z];
  const quad = (a: V3, b: V3, c: V3, d: V3, pa: Paint) => { m.face([a, b, c, d], pa, undefined, [-0.15 * s, 1, 0.15]); };
  if (wy) {
    const bone: Paint = { ramp: M.coat }, skin: Ramp = M.cloth;
    m.tube([P(0.09, w, 0.17), P(0.26, w + 0.05, 0.2), P(0.42, w + 0.06, 0.2)], [0.04, 0.03, 0.026], { ...bone, bone: b0 }, { seg: 6 }); m.tube([P(0.42, w + 0.06, 0.2), P(0.8, w + 0.02, 0.1)], [0.026, 0.018], { ...bone, bone: b1 }, { seg: 6 });
    lock(m, P(0.42, w + 0.07, 0.2), P(0.43, w + 0.11, 0.24), P(0.42, w + 0.1, 0.31), 0.018, { ramp: 'linen', bone: b1 }, { n: 3, seg: 5 });
    m.tube([P(0.8, w + 0.02, 0.1), P(1.12, w - 0.02, -0.16), P(1.24, w - 0.04, -0.4)], [0.018, 0.012, 0.004], { ...bone, bone: b2 }, { seg: 5 });
    const F: [V3, V3, number][] = [[P(0.8, w + 0.02, 0.1), P(1.0, w - 0.04, -0.52), b2], [P(0.8, w + 0.02, 0.1), P(0.72, w - 0.04, -0.56), b1], [P(0.42, w + 0.06, 0.2), P(0.42, w - 0.04, -0.46), b1]];
    for (const [a, c, bn] of F) m.tube([a, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 0.03, (a[2] + c[2]) / 2], c], [0.013, 0.01, 0.004], { ...bone, bone: bn }, { seg: 5 });
    // skin between the fingers, scalloped at the hem
    const web = (a: V3, a2: V3, c: V3, d: V3, bn: number) => { const n = 5; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const at = (u: number, v: number): V3 => { const sag = Math.sin(u * Math.PI) * 0.2 * v, l = (q: number) => (a[q]! + (a2[q]! - a[q]!) * u) * (1 - v) + (d[q]! + (c[q]! - d[q]!) * u) * v, mid = [l(0), l(1), l(2)] as V3, o = [(a[0] + a2[0]) / 2, (a[1] + a2[1]) / 2, (a[2] + a2[2]) / 2]; return [mid[0] + (o[0]! - mid[0]) * sag, mid[1] - Math.sin(u * Math.PI) * 0.03, mid[2] + (o[2]! - mid[2]) * sag]; }; m.face([at(i / n, j / 4), at((i + 1) / n, j / 4), at((i + 1) / n, (j + 1) / 4), at(i / n, (j + 1) / 4)], { ramp: skin, bone: bn, tone: j === 3 ? 0.35 : i % 2 ? -0.15 : 0 }, undefined, [-0.2 * s, 1, 0.1]); } };
    web(P(0.8, w + 0.02, 0.1), P(1.24, w - 0.04, -0.4), P(1.24, w - 0.04, -0.4), P(1.0, w - 0.04, -0.52), b2); web(P(0.8, w + 0.02, 0.1), P(0.8, w + 0.02, 0.1), P(1.0, w - 0.04, -0.52), P(0.72, w - 0.04, -0.56), b2);
    web(P(0.42, w + 0.06, 0.2), P(0.8, w + 0.02, 0.1), P(0.72, w - 0.04, -0.56), P(0.42, w - 0.04, -0.46), b1); web(P(0.09, w, 0.17), P(0.42, w + 0.06, 0.2), P(0.42, w - 0.04, -0.46), P(0.09, w - 0.04, -0.3), b0);
    return;
  }
  const white: Ramp = M.mane ?? 'white';
  m.tube([P(0.09, w, 0.17), P(0.26, w + 0.05, 0.2), P(0.42, w + 0.06, 0.2)], [0.045, 0.036, 0.03], { ramp: M.coat, bone: b0 }, { seg: 6 }); m.tube([P(0.42, w + 0.06, 0.2), P(0.8, w + 0.02, 0.1)], [0.03, 0.02], { ramp: M.coat, bone: b1 }, { seg: 6 });
  // three rows of feathers: long ones under, short ones over
  const lead = (t: number): [V3, number] => t < 0.4 ? [P(0.09 + (t / 0.4) * 0.33, w + 0.06 * (t / 0.4), 0.17 + 0.03 * (t / 0.4)), b0] : t < 0.8 ? [P(0.42 + ((t - 0.4) / 0.4) * 0.38, w + 0.06 - 0.04 * ((t - 0.4) / 0.4), 0.2 - 0.1 * ((t - 0.4) / 0.4)), b1] : [P(0.8 + ((t - 0.8) / 0.2) * 0.14, w + 0.02, 0.1 - ((t - 0.8) / 0.2) * 0.1), b2];
  for (const [n, len, y, ra, tn] of [[15, 0.6, -0.012, white, -0.2], [13, 0.38, 0.006, M.coat, 0.1], [11, 0.2, 0.022, M.coat, 0.6]] as const) for (let i = 0; i < n; i++) {
    const t = (i + 0.3) / n, [p, bn] = lead(t), a = 0.1 + t * t * 1.15, L = len * (0.72 + 0.55 * Math.sin(Math.min(1, t * 1.15) * 1.9)) * (S === BIG ? 1 : 0.8), wd = (0.036 + 0.012 * (1 - t)) * (S === BIG ? 1 : 1.2);
    const dx = Math.sin(a) * s, dz = -Math.cos(a), ox = Math.cos(a) * wd * s, oz = Math.sin(a) * wd, q = (u: number, v: number): V3 => [p[0] + dx * L * u + ox * v, p[1] + y - u * u * 0.05, p[2] + dz * L * u + oz * v];
    quad(q(0, -1), q(0, 1), q(0.82, 1), q(0.82, -1), { ramp: ra, bone: bn, tone: tn + (i % 2 ? 0.25 : -0.2) }); m.face([q(0.82, -1), q(0.82, 1), q(1, 0.1)], { ramp: ra, bone: bn, tone: tn - 0.7 }, undefined, [-0.15 * s, 1, 0.15]);
  }
}

export type Gait = { /** steps taken, 1 = one full stride */ phase: number; /** 0 standing, 1 galloping */ run: number; /** front lifted */ rear: number; /** wing beats */ flap: number; /** how hard the wings beat; 0 = folded */ wings: number; breath: number };
const E = new THREE.Euler(), Q = (x: number, y = 0, z = 0) => new THREE.Quaternion().setFromEuler(E.set(x, y, z, 'YXZ').clone());
/** puts the bones of the beast in place and lifts the rider into the saddle */
export function ride(rig: Rig, kind: Mount['kind'], S: Shape, J: Record<number, V3>, g: Gait) {
  const small = S !== BIG, B = BEAST, TAU = Math.PI * 2, fly = kind !== 'horse', air = fly && g.wings > 0, p = g.phase * TAU;
  const bob = air ? Math.sin(g.flap * TAU + 1.2) * 0.035 * g.wings : g.run * (Math.abs(Math.sin(p)) * 0.05) - 0.006 * g.breath, pitch = g.run * Math.sin(p + 0.6) * (air ? 0.02 : 0.085) - g.rear * 0.62;
  const bodyQ = Q(pitch), piv = J[B.body]!, hind = new THREE.Vector3(0, 0, J[B.bl0]![2]), at = new THREE.Vector3(piv[0], piv[1] + bob, piv[2]);
  // rearing turns about the hind legs
  if (g.rear) { const o = hind.clone().setY(piv[1]); at.sub(o).applyQuaternion(Q(-g.rear * 0.62)).add(o); at.y += bob; }
  const set = (i: number, parent: number, q: THREE.Quaternion) => { const a = J[i]!, o = J[parent]!; rig.piv[i] = a; rig.rot[i]!.copy(rig.rot[parent]!).multiply(q); rig.pos[i]!.set(a[0] - o[0], a[1] - o[1], a[2] - o[2]).applyQuaternion(rig.rot[parent]!).add(rig.pos[parent]!); };
  rig.piv[B.body] = piv; rig.pos[B.body]!.copy(at); rig.rot[B.body]!.copy(bodyQ);
  const nod = Math.sin(p + 0.9) * 0.12 * g.run + 0.02 * g.breath;
  set(B.neck, B.body, Q(nod * 0.8 - pitch * 0.5 + (g.run ? 0.14 * g.run : 0))); set(B.head, B.neck, Q(-nod * 0.4 - pitch * 0.4 - 0.05 * g.run)); set(B.jaw, B.head, Q(kind === 'wyvern' ? 0.1 + 0.05 * g.breath : 0));
  set(B.tail0, B.body, Q(kind === 'wyvern' ? 0.06 * Math.sin(g.flap * TAU + 0.5) : -0.5 * g.run + 0.04 * g.breath, 0.06 * Math.sin(p + g.breath * 2))); set(B.tail1, B.tail0, Q(kind === 'wyvern' ? 0.12 * Math.sin(g.flap * TAU - 0.6) : -0.35 * g.run + 0.12 * Math.sin(p + 1) * g.run, 0.1 * Math.sin(p + 0.7 + g.breath * 2)));
  const off: Record<Leg, number> = { fl: 0.08, fr: 0.2, bl: 0.55, br: 0.68 };
  for (const k of Object.keys(LEG) as Leg[]) {
    const front = LEG[k][1] > 0, a = (g.phase + off[k]) * TAU, sw = Math.sin(a), lift = Math.max(0, Math.cos(a)), st = air ? 0 : g.run;
    let h = sw * 0.72 * st + (small ? (front ? 0.02 : -0.02) : ({ fl: -0.1, fr: 0.13, bl: 0.12, br: -0.13 } as const)[k] * (1 - st)), kn = lift * (front ? 1.25 : -0.95) * st;
    if (air) { h = front ? -0.75 : 0.7; kn = front ? 1.35 : -0.9; }
    if (g.rear) { h += front ? -0.9 * g.rear : 0.62 * g.rear; kn += front ? 1.45 * g.rear : 0; }
    // the leg stays upright when only the body pitches
    set(B[`${k}0`], B.body, Q(h - (g.rear ? 0 : pitch))); set(B[`${k}1`], B[`${k}0`], Q(kn)); set(B[`${k}2`], B[`${k}1`], Q(front ? kn * 0.3 : -kn * 0.4));
  }
  if (fly) for (const [k, s] of [['wl', 1], ['wr', -1]] as const) {
    const f = g.flap * TAU, u = Math.sin(f), w = g.wings;
    if (w > 0) { set(B[`${k}0`], B.body, Q(0, 0, s * (0.28 + u * 0.62 * w))); set(B[`${k}1`], B[`${k}0`], Q(0, 0, s * (-0.12 + Math.sin(f - 0.7) * 0.5 * w))); set(B[`${k}2`], B[`${k}1`], Q(0, 0, s * (-0.1 + Math.sin(f - 1.3) * 0.5 * w))); }
    else { set(B[`${k}0`], B.body, Q(0, s * 1.05, s * 0.75)); set(B[`${k}1`], B[`${k}0`], Q(0, s * 0.5, s * -0.35)); set(B[`${k}2`], B[`${k}1`], Q(0, s * 0.35, 0)); }
  }
  const sd = new THREE.Vector3(0, 0.845 * S.Y - piv[1], -0.03 * S.Z).applyQuaternion(rig.rot[B.body]!).add(rig.pos[B.body]!);
  rig.seat = [sd.x, sd.y - rig.b.hip + 0.03, sd.z];
}
/** a pose for the ground made into one for the saddle */
export const astride = (p: import('./rig.ts').Pose, small: boolean): import('./rig.ts').Pose => ({ ...p, hip: [p.hip[0] * 0.4, Math.max(-0.02, p.hip[1] * 0.25), p.hip[2] * 0.3], turn: p.turn * 0.35, twist: p.twist + p.turn * 0.55, lean: p.lean * 0.6, lf: small ? [0.09, 0.09, 0.05, 0.1, 0.5] : [0.115, 0.13, 0.08, 0.12, 0.35], rf: small ? [-0.09, 0.09, 0.05, 0.1, -0.5] : [-0.115, 0.13, 0.08, 0.12, -0.35] });
