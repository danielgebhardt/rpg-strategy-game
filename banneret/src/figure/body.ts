/** A whole person from a look: body, clothes, armor, cape. */
import { Mesh, norm, type Paint, type V3 } from '../gfx/mesh.ts';
import type { Ramp } from '../gfx/palette.ts';
import { BONE, SMALL, TALL, type Bone, type Build, type Chain } from './rig.ts';
import { limb, loft, shield, tool, type Ring, type Shield, type Tool, type ToolLook } from './parts.ts';
import { head, type HeadLook } from './hair.ts';
import { beast, BIG, LITTLE, type Mount } from './beast.ts';

export type Skirt = 'none' | 'tunic' | 'tabard' | 'robe' | 'coat' | 'tassets';
export type Look = HeadLook & {
  /** height against others (1 = a grown man) and how broad */
  tall?: number; broad?: number;
  main: Ramp; second: Ramp; trim: Ramp; legs?: Ramp; boots?: Ramp; gloves?: Ramp;
  armor?: 0 | 1 | 2 | 3; metal?: Ramp; bare?: boolean; sleeves?: Ramp;
  skirt?: Skirt; cape?: Ramp; capeLen?: number; scarf?: Ramp; collar?: Ramp; fur?: Ramp;
  shield?: Shield; shieldRamp?: Ramp; quiver?: boolean; sash?: Ramp; mount?: Mount;
};

export type Made = { mesh: Mesh; chains: Chain[]; build: Build };
const chain = (bones: number[], from: number, at: V3, rest: V3, len: number, stiff: number, drag: number, out: number): Chain => ({ links: bones.map((bone) => ({ bone, len: len / bones.length })), from, at, rest, stiff, drag, pts: [], was: [], out });

export function scaled(b: Build, L: Look): Build {
  const k = L.broad ?? 1, f = L.female ? 0.9 : 1;
  return { ...b, shoulderW: b.shoulderW * (0.5 + 0.5 * k) * (L.female ? 0.88 : 1) * (L.armor === 3 ? 1.08 : 1), hipW: b.hipW * (L.female ? 1.04 : 1) * (0.7 + 0.3 * k), bulk: b.bulk * k * f, limb: b.limb * (0.35 + 0.65 * k) * (L.female ? 0.86 : 1) };
}

export function body(L: Look, small: boolean): Made {
  const m = new Mesh(), b = scaled(small ? SMALL : TALL, L), chains: Chain[] = [], fem = !!L.female, A = L.armor ?? 0, K = small ? 2.1 : 1; // K: how much thicker details are on the small figure
  const W = b.bulk, met: Ramp = L.metal ?? 'steel', main: Paint = { ramp: L.main }, sec: Paint = { ramp: L.second }, trim: Paint = { ramp: L.trim }, skin: Paint = { ramp: L.skin };
  const Y = (t: number) => b.hip + (b.shoulder - b.hip) * t; // 0 at the hips, 1 at the shoulders
  const c = 'chest' as Bone, h = 'hips' as Bone;
  // ---- trunk
  const trunk: Ring[] = [
    { y: Y(-0.12), rx: 0.06 * W, rz: 0.05 * W, bone: h }, { y: Y(0.02), rx: (fem ? 0.076 : 0.07) * W, rz: 0.055 * W, bone: h }, { y: Y(0.22), rx: (fem ? 0.056 : 0.064) * W, rz: 0.046 * W, bone: h },
    { y: Y(0.42), rx: (fem ? 0.06 : 0.074) * W, rz: (fem ? 0.05 : 0.052) * W, z: 0.004, bone: c }, { y: Y(0.66), rx: (fem ? 0.076 : 0.09) * W, rz: (fem ? 0.066 : 0.06) * W, z: fem ? 0.012 : 0.005, bone: c },
    { y: Y(0.86), rx: (fem ? 0.076 : 0.092) * W, rz: 0.053 * W, bone: c }, { y: Y(1.0), rx: (fem ? 0.056 : 0.066) * W, rz: 0.042 * W, bone: c }, { y: Y(1.08), rx: 0.03 * W, rz: 0.03 * W, bone: c },
  ];
  loft(m, trunk, L.bare ? skin : main, 14);
  // ---- arms
  const lr = 0.0275 * b.limb, arm = L.sleeves ?? (L.bare ? L.skin : L.main), glove = L.gloves;
  for (const [s, k] of [['R', -1], ['L', 1]] as const) {
    const x = k * b.shoulderW, up = `arm${s}` as Bone, fo = `fore${s}` as Bone, ha = `hand${s}` as Bone, ae = b.elbow, aw = b.wrist, as = b.shoulder;
    limb(m, x, [{ y: as + 0.018 * b.limb, r: lr * 0.75, bone: up }, { y: as - 0.01, r: lr * 1.18, bone: up }, { y: (as + ae) / 2, r: lr * 1.05, bone: up }, { y: ae + 0.012, r: lr * 0.88, bone: up }, { y: ae - 0.012, r: lr * 0.9, bone: fo }, { y: ae - (ae - aw) * 0.35, r: lr * 0.95, bone: fo }, { y: aw + 0.01, r: lr * 0.68, bone: fo }], { ramp: arm });
    m.ball(x, aw - b.hand * 0.35, 0.002, b.hand * 0.82, b.hand * 1.05, b.hand * 0.95, { ramp: glove ?? L.skin, bone: BONE[ha] }, 8, 5);
    if (glove) limb(m, x, [{ y: aw + 0.004, r: lr * 0.86, bone: fo }, { y: ae - (ae - aw) * 0.45, r: lr * 1.12, bone: fo }], { ramp: glove, tone: 0.2 });
    else if (!L.bare) limb(m, x, [{ y: aw + 0.004, r: lr * 0.86, bone: fo }, { y: aw + 0.022, r: lr * 0.9, bone: fo }], trim);
    if (A >= 2) limb(m, x, [{ y: aw + 0.002, r: lr * 0.98, bone: fo }, { y: ae - (ae - aw) * 0.4, r: lr * 1.32, bone: fo }, { y: ae - 0.01, r: lr * 1.1, bone: fo }], { ramp: met }, 8);
    if (A >= 1) { // shoulder guards
      const q = A === 3 ? 1.55 : A === 2 ? 1.25 : 1;
      for (let i = 0; i < (A >= 2 ? 2 : 1); i++) m.ball(x + k * 0.008 * W - k * i * 0.002, as - 0.004 - i * 0.03 * q, 0, lr * 1.5 * q * (1 - i * 0.12), lr * 1.25 * q, lr * 1.62 * q * (1 - i * 0.1), { ramp: met, bone: BONE[up], tone: i ? -0.2 : 0.15 }, 10, 6);
      m.tube(Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * Math.PI - Math.PI / 2; return [x + k * lr * 1.05 * q * (0.35 + Math.cos(a) * 0.75), as - 0.016 * q - (A >= 2 ? 0.032 * q : 0), Math.sin(a) * lr * 1.6 * q] as V3; }), Array(7).fill(0.0055 * K), { ...trim, bone: BONE[up] }, { seg: 5 });
    }
  }
  // ---- legs
  const lg: Paint = { ramp: L.legs ?? L.second }, bt: Paint = { ramp: L.boots ?? 'leather' }, tr = 0.041 * b.limb * (fem ? 1.06 : 1);
  for (const [s, k] of [['R', -1], ['L', 1]] as const) {
    const x = k * b.hipW, th = `thigh${s}` as Bone, sh = `shin${s}` as Bone, fo = `foot${s}` as Bone, hi = b.hip, kn = b.knee, an = b.ankle;
    limb(m, x, [{ y: hi + 0.01, r: tr * 1.02, bone: th }, { y: hi - (hi - kn) * 0.35, r: tr * 1.0, bone: th }, { y: kn + 0.014, r: tr * 0.76, bone: th }, { y: kn - 0.014, r: tr * 0.74, bone: sh }, { y: kn - (kn - an) * 0.35, r: tr * 0.76, bone: sh, z: -0.004 }, { y: an, r: tr * 0.5, bone: sh }], lg);
    // boots
    limb(m, x, [{ y: an - 0.004, r: tr * 0.62, bone: sh }, { y: an + (kn - an) * 0.35, r: tr * 0.8, bone: sh, z: -0.003 }, { y: an + (kn - an) * 0.62, r: tr * 0.94, bone: sh, z: -0.003 }], bt);
    limb(m, x, [{ y: an + (kn - an) * 0.6, r: tr * 0.99, bone: sh, z: -0.003 }, { y: an + (kn - an) * 0.7, r: tr * 1.02, bone: sh, z: -0.003 }], { ...bt, tone: 0.7 });
    const fl = small ? 0.068 : 0.074, fw = tr * 0.68, y0 = 0.0;
    const sole = (z: number, w: number, t: number): V3[] => [[x - w, y0, z], [x - w * 0.8, y0 + t, z], [x + w * 0.8, y0 + t, z], [x + w, y0, z]];
    const ss = [sole(-0.036 * (small ? 1.3 : 1), fw * 0.8, an * 0.9), sole(0.012, fw, an * 1.08), sole(fl * 0.62, fw * 1.05, an * 0.72), sole(fl, fw * 0.55, an * 0.34)];
    for (let i = 1; i < ss.length; i++) for (let j = 0; j < 3; j++) m.face([ss[i]![j]!, ss[i]![j + 1]!, ss[i - 1]![j + 1]!, ss[i - 1]![j]!], { ramp: A >= 2 ? met : bt.ramp, bone: BONE[fo] });
    m.face(ss[3]!, { ramp: A >= 2 ? met : bt.ramp, bone: BONE[fo] });
    if (A >= 2) { limb(m, x, [{ y: an, r: tr * 0.72, bone: sh }, { y: an + (kn - an) * 0.6, r: tr * 0.98, bone: sh }, { y: kn - 0.02, r: tr * 0.92, bone: sh }], { ramp: met }); m.ball(x, kn, tr * 0.35, tr * 0.82, tr * 0.9, tr * 0.72, { ramp: met, bone: BONE[sh], tone: 0.4 }, 8, 5); }
    if (A === 3) limb(m, x, [{ y: kn + 0.02, r: tr * 0.98, bone: th }, { y: hi - 0.02, r: tr * 1.22, bone: th }], { ramp: met, tone: -0.1 });
  }
  // ---- armor on the chest
  if (A >= 1) {
    const q = A === 3 ? 1.24 : A === 2 ? 1.14 : 1.09, top = A === 1 ? 0.9 : 0.98;
    loft(m, [{ y: Y(0.3), rx: (fem ? 0.06 : 0.07) * W * q, rz: 0.05 * W * q, bone: c }, { y: Y(0.46), rx: (fem ? 0.066 : 0.08) * W * q, rz: 0.056 * W * q, z: 0.004, bone: c }, { y: Y(0.68), rx: (fem ? 0.08 : 0.094) * W * q, rz: (fem ? 0.072 : 0.068) * W * q, z: fem ? 0.012 : 0.008, bone: c }, { y: Y(top - 0.06), rx: 0.088 * W * q * (fem ? 0.9 : 1), rz: 0.056 * W * q, bone: c }, { y: Y(top + 0.03), rx: 0.062 * W * q, rz: 0.044 * W * q, bone: c }], { ramp: met }, 14);
    m.tube([[0, Y(0.32), 0.052 * W * q], [0, Y(0.68), 0.08 * W * q + (fem ? 0.012 : 0.004)], [0, Y(0.9), 0.056 * W * q]], [0.004 * K, 0.0055 * K, 0.004 * K], { ramp: met, bone: BONE.chest, tone: 0.9 }, { seg: 5 });
    loft(m, [{ y: Y(top - 0.02), rx: 0.075 * W * q, rz: 0.05 * W * q, bone: c }, { y: Y(top + 0.05), rx: 0.056 * W * q, rz: 0.042 * W * q, bone: c }], trim, 14);
    if (A >= 2) loft(m, [{ y: Y(1.0), rx: 0.052 * W, rz: 0.045 * W, bone: c }, { y: Y(1.0) + 0.04, rx: 0.056 * W, rz: 0.05 * W, bone: c }], { ramp: met, tone: 0.3 }, 12, { capTop: false });
  } else if (!L.bare) {
    // a tunic's opening and its edge
    m.tube([[0, Y(0.42), 0.054 * W], [0, Y(0.66), 0.066 * W + (fem ? 0.012 : 0.003)], [0, Y(0.96), 0.045 * W]], [0.0045 * K, 0.0055 * K, 0.005 * K], { ...trim, bone: BONE.chest }, { seg: 5 });
  } else m.tube([[0.06 * W, Y(0.98), 0.02], [0.0, Y(0.62), 0.066 * W], [-0.062 * W, Y(0.24), 0.03 * W]], [0.011 * K, 0.011 * K, 0.011 * K], { ramp: 'leather', bone: BONE.chest }, { seg: 5 });
  // belt
  const w0 = A ? 1.1 : 1.05;
  loft(m, [{ y: Y(0.12), rx: 0.069 * W * w0, rz: 0.054 * W * w0, bone: h }, { y: Y(0.22), rx: 0.066 * W * w0, rz: 0.053 * W * w0, bone: h }], { ramp: L.sash ?? 'leather' }, 14, { capTop: false, capBottom: false });
  m.box(0, Y(0.12), 0.056 * W * w0, 0.022 * K, (Y(0.22) - Y(0.12)) * 1.05, 0.008, { ...trim, bone: BONE.hips, tone: 0.5 });
  // ---- what hangs from the waist: it follows the legs
  const sk = L.skirt ?? 'tunic';
  const hem = (y0: number, y1: number, flare: number, pa: Paint, edge: Paint | null, from = 0, to = 1, seg = 16) => {
    // level rings; below the hip each side goes with its own leg, the middle with both
    const n = 6, P: number[][] = [], tot = to - from;
    for (let j = 0; j <= n; j++) {
      const t = j / n, y = y0 + (y1 - y0) * t, w = 1 + flare * t;
      P.push(Array.from({ length: seg + 1 }, (_, i) => {
        const a = (from + (tot * i) / seg) * Math.PI * 2, s = Math.sin(a), co = Math.cos(a), low = y < b.knee + 0.02, side = s > 0.22 ? 'L' : s < -0.22 ? 'R' : co > 0 ? 'F' : 'B';
        const bone = t < 0.2 ? BONE.hips : side === 'F' ? BONE.flapF : side === 'B' ? BONE.flapB : BONE[`${low ? 'shin' : 'thigh'}${side as 'L' | 'R'}`];
        const fold = 1 + Math.sin(a * 7) * 0.05 * t, e = j === n && edge ? edge : pa;
        return m.vert([s * 0.074 * W * w * fold, y, co * 0.06 * W * w * fold], norm([s, 0.12 + flare * 0.25, co]), [a, y], { ...e, bone, tone: (e.tone ?? 0) + (Math.sin(a * 7) < -0.5 ? -0.5 : 0) * t });
      }));
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < seg; i++) { const a = P[j]![i]!, d = P[j]![i + 1]!, e = P[j + 1]![i + 1]!, f = P[j + 1]![i]!; m.tri(f, e, d); m.tri(f, d, a); }
    if (edge) { const y = y1; for (let i = 0; i < seg; i++) { void i; } void y; }
  };
  const leg = b.hip;
  if (sk === 'tunic') hem(Y(0.16), leg * 0.72, 0.42, main, trim);
  if (sk === 'robe') hem(Y(0.18), 0.035, 0.75, main, trim, 0, 1, 20);
  if (sk === 'coat') { hem(Y(0.16), leg * 0.36, 0.6, main, trim, 0.09, 0.91, 16); }
  if (sk === 'tabard') { hem(Y(0.16), leg * 0.74, 0.35, sec, null); hem(Y(0.2), leg * 0.34, 0.5, main, trim, -0.075, 0.075, 6); hem(Y(0.2), leg * 0.34, 0.5, main, trim, 0.425, 0.575, 6); }
  if (sk === 'tassets') { hem(Y(0.14), leg * 0.78, 0.4, sec, null); for (const [f, t] of [[0.08, 0.3], [0.7, 0.92], [0.34, 0.5], [0.5, 0.66]] as const) hem(Y(0.2), leg * 0.7, 0.62, { ramp: met }, { ramp: met, tone: 0.8 }, f, t, 5); hem(Y(0.2), leg * 0.45, 0.6, main, trim, -0.07, 0.07, 5); }
  // ---- neck and shoulders
  if (L.scarf) { m.tube(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * 6.283; return [Math.sin(a) * 0.046 * W, Y(1.02) + Math.cos(a * 2) * 0.004, Math.cos(a) * 0.042 * W + 0.006] as V3; }), Array(11).fill(0.02 * (small ? 1.5 : 1)), { ramp: L.scarf, bone: BONE.chest }, { seg: 6 }); chains.push(chain([BONE.tail0, BONE.tail1, BONE.tail2], BONE.chest, [0.03, Y(1.0), -0.05 * W], [0.35, -0.6, -0.7], b.shoulder * 0.42, 0.05, 0.1, -1)); strip(m, [0.03, Y(1.0), -0.05 * W], b.shoulder * 0.42, [0.03, 0.036, 0.04, 0.03].map((q) => q * (small ? 1.6 : 1)), [BONE.tail0, BONE.tail1, BONE.tail2], { ramp: L.scarf }); }
  if (L.fur) for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; m.ball(Math.sin(a) * 0.074 * W, Y(0.98) + (i % 2) * 0.006, Math.cos(a) * 0.058 * W, 0.026 * K ** 0.7, 0.022 * K ** 0.7, 0.026 * K ** 0.7, { ramp: L.fur, bone: BONE.chest, tone: i % 2 ? 0.3 : -0.2 }, 6, 4); }
  if (L.collar) loft(m, [{ y: Y(0.94), rx: 0.05 * W, rz: 0.044 * W, bone: c }, { y: Y(1.0) + 0.052, rx: 0.062 * W, rz: 0.056 * W, z: -0.012, bone: c }], { ramp: L.collar }, 12, { capTop: false, capBottom: false, from: 0.1, to: 0.9 });
  // ---- cape: a sheet on a chain of bones
  if (L.cape) {
    const len = (b.shoulder - 0.05) * (L.capeLen ?? 0.86), at: V3 = [0, Y(0.97), -0.05 * W * (A >= 2 ? 1.2 : 1)], bones = [BONE.cape0, BONE.cape1, BONE.cape2, BONE.cape3];
    chains.push(chain(bones, BONE.chest, at, [0, -1, -0.16], len, 0.035, 0.07, -1));
    const seg = 10, rows = 8, wTop = 0.082 * W, wBot = 0.128 * W * (small ? 1.05 : 1.1);
    const ix = Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: seg + 1 }, (_, i) => {
      const t = j / rows, u = (i / seg) * 2 - 1, w = wTop + (wBot - wTop) * t, bone = bones[Math.min(3, Math.floor(t * 4 - 1e-6 < 0 ? 0 : t * 4 - 1e-6))]!;
      const wave = Math.sin(u * 7.5) * 0.014 * t * K ** 0.5, curl = (1 - Math.cos(u * 1.35)) * 0.07 * (1 - t * 0.5) * W;
      const hemY = j === rows ? (i % 2 ? 0.012 : 0) : 0;
      return m.vert([at[0] + Math.sin(u * 1.35) * w, at[1] - len * t + hemY, at[2] + curl * 0.8 + wave], norm([Math.sin(u * 1.35) * 0.6 + Math.cos(u * 7.5) * 0.45 * t, 0.12, -1]), [u, t], { ramp: j >= rows - 0 ? L.trim : L.cape!, bone, tone: Math.sin(u * 7.5) > 0.45 ? -0.55 * Math.min(1, t * 2) : 0 });
    }));
    for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = ix[j]![i]!, d = ix[j]![i + 1]!, e = ix[j + 1]![i + 1]!, f = ix[j + 1]![i]!; m.tri(a, d, e); m.tri(a, e, f); }
    m.tube([[-0.07 * W, Y(0.97), 0.028 * W], [0, Y(0.93), 0.058 * W], [0.07 * W, Y(0.97), 0.028 * W]], [0.012 * K ** 0.6, 0.012 * K ** 0.6, 0.012 * K ** 0.6], { ramp: L.cape, bone: BONE.chest, tone: 0.3 }, { seg: 5 });
    for (const s of [-1, 1]) m.ball(s * 0.066 * W, Y(0.955), 0.036 * W, 0.013 * K ** 0.6, 0.013 * K ** 0.6, 0.01, { ...trim, bone: BONE.chest, tone: 0.8 }, 6, 4);
  }
  // ---- long hair hangs on a chain too
  const st = L.style, hh = b.headH, hrR = b.headR, tl = [BONE.tail0, BONE.tail1, BONE.tail2], hp: Paint = { ramp: L.hair };
  if (!L.scarf && !['full', 'hood', 'veil'].includes(L.hat ?? '')) {
    if (st === 'long' || st === 'flowing') { const l = (small ? 0.42 : 0.3) * (st === 'flowing' ? 1.25 : 1), at: V3 = [0, b.head + hh * 0.1, -hrR * 0.62]; chains.push(chain(tl, BONE.head, at, [0, -1, -0.12], l, 0.09, 0.1, -1)); strip(m, at, l, [hrR * 1.0, hrR * 1.12, hrR * 1.0, hrR * 0.3], tl, hp, hrR * 0.42, true); }
    if (st === 'pony' || st === 'tail') { const l = small ? 0.4 : 0.27, at: V3 = [0, b.head + hh * 0.36, -hrR * 1.25]; chains.push(chain(tl, BONE.head, at, [0, -0.9, -0.55], l, 0.06, 0.09, -1)); strip(m, at, l, [hrR * 0.26, hrR * 0.5, hrR * 0.42, hrR * 0.08], tl, hp, hrR * 0.3); }
    if (st === 'braids') for (const s of [-1, 1]) { const n = 5; for (let i = 0; i < n; i++) m.ball(s * hrR * 0.98, b.head - hh * (0.5 + i * (small ? 0.24 : 0.34)), hrR * 0.5, hrR * (0.22 - i * 0.015), hh * 0.2, hrR * 0.22, { ...hp, bone: BONE.head, tone: i % 2 ? 0.25 : -0.15 }, 6, 4); m.ball(s * hrR * 0.98, b.head - hh * (0.5 + n * (small ? 0.24 : 0.34)), hrR * 0.5, hrR * 0.12, hh * 0.16, hrR * 0.12, { ramp: L.trim, bone: BONE.head }, 6, 4); }
  }
  if (L.shield) shield(m, L.shield, b, small ? 1.45 : 1, L.shieldRamp ?? L.main, L.trim, L.trim);
  if (L.quiver) { m.tube([[0.075 * W, Y(1.05), -0.075 * W], [-0.03 * W, Y(0.3), -0.075 * W]], [0.023 * K ** 0.7, 0.019 * K ** 0.7], { ramp: 'leather', bone: BONE.chest }, { seg: 7 }); for (let i = 0; i < 4; i++) m.tube([[0.076 * W + (i - 1.5) * 0.009, Y(1.05), -0.078 * W], [0.09 * W + (i - 1.5) * 0.013, Y(1.05) + 0.045, -0.08 * W]], [0.005 * K ** 0.7, 0.008 * K ** 0.7], { ramp: 'white', bone: BONE.chest }, { seg: 4 }); }
  head(m, b, L, small);
  if (L.mount) beast(m, L.mount, small ? LITTLE : BIG);
  return { mesh: m, chains, build: b };
}

/** something long and flat, or thick like hair, along a chain that hangs straight down at rest */
function strip(m: Mesh, at: V3, len: number, ws: number[], bones: number[], pa: Paint, thick = 0.008, split = false) {
  const n = 9, seg = 8;
  const w = (t: number) => { const f = t * (ws.length - 1), i = Math.min(ws.length - 2, Math.floor(f)); return ws[i]! + (ws[i + 1]! - ws[i]!) * (f - i); };
  const ix = Array.from({ length: n + 1 }, (_, j) => { const t = j / n, bone = bones[Math.min(bones.length - 1, Math.floor(t * bones.length - 1e-6 < 0 ? 0 : t * bones.length - 1e-6))]!; return Array.from({ length: seg + 1 }, (_, i) => { const a = (i / seg) * 6.283, s = Math.sin(a), c = Math.cos(a), rag = split && t > 0.6 ? 1 + Math.sin(a * 5) * 0.18 * (t - 0.6) * 2.5 : 1; return m.vert([at[0] + s * w(t) * rag, at[1] - len * t, at[2] + c * thick * (1 - t * 0.5)], norm([s * 0.8, 0.15, c]), [a, t], { ...pa, bone, tone: (pa.tone ?? 0) + (split && Math.sin(a * 5 + 1) > 0.6 ? 0.45 : 0) }); }); });
  for (let j = 0; j < n; j++) for (let i = 0; i < seg; i++) { const a = ix[j]![i]!, d = ix[j]![i + 1]!, e = ix[j + 1]![i + 1]!, f = ix[j + 1]![i]!; m.tri(f, e, d); m.tri(f, d, a); }
}

export function toolMesh(kind: Tool, L: ToolLook, small: boolean, b: Build): Mesh {
  const m = new Mesh();
  tool(m, kind, [0, 0, 0], small ? 0.92 : 1.06, L, small ? 1.9 : 1.35);
  void b;
  return m;
}
