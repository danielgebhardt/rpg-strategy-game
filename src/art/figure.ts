/**
 * People, painted in three-quarter view from the front and from the back, so that they stand well on a map seen from its corner.
 * A small skeleton (side, forward, up) is turned to the viewer and dressed; the other two ways are the same pictures mirrored.
 */
import { cap, ell, Fig, poly, ramp, type Pt, type Ramp } from './charfig';
import { headBack, headFront, hairBehind, type Face, type HeadBuild } from './charhead';
import type { Look } from './look';
import { PixelCanvas, type RGB } from './pixel';
import type { WeaponKind } from '../rules/types';

export interface Build extends HeadBuild {
  torso: 'tunic' | 'coat' | 'robe' | 'mail' | 'plate' | 'leathers' | 'gown';
  weapon?: WeaponKind;
  /** the colour of its blade or head */
  steel?: RGB;
  shield?: RGB;
  cape?: RGB;
  /** a cape that ends at the belt */
  short?: boolean;
  tabard?: RGB;
  /** shoulder plates */
  plates?: RGB;
  scarf?: RGB;
  apron?: RGB;
  quiver?: boolean;
  bag?: RGB;
  /** broad or slight, tall or short, 1 = ordinary */
  bulk?: number;
  tall?: number;
  bare?: boolean;
  /** what the weapon really is, where its kind doesn't say: drawn in its place, held the same way */
  tool?: 'lance' | 'halberd' | 'fork' | 'ladle' | 'lamp';
  /** no sign on the shield or the tabard */
  plain?: boolean;
  /** a chain of office */
  chain?: RGB;
  /** a ring of keys at the belt */
  keys?: boolean;
  /** burnt along the hem of a robe */
  singed?: boolean;
  /** specks of stone dust */
  dusty?: boolean;
}

export const FW = 76;
/** room above for a long weapon held up */
export const FH = 84;
export const FOOT = 9;
export const FRAMES = ['idle0', 'idle1', 'walk0', 'walk1', 'walk2', 'walk3', 'wind', 'strike', 'follow', 'cast0', 'cast1', 'hurt', 'guard', 'cheer', 'ko'] as const;
export type Frame = (typeof FRAMES)[number];

type P3 = [side: number, fwd: number, up: number];
export interface Pose {
  /** how far the hips drop */
  drop: number;
  lean: number;
  /** feet: forward, up */
  fr: [number, number];
  fl: [number, number];
  /** hands, from the middle of the shoulders */
  hr: P3;
  hl: P3;
  /** which way the weapon points */
  w: P3;
  face?: Face;
  /** the weapon is in the left hand (bows) */
  sway?: number;
}

const base: Pose = { drop: 0, lean: 0.5, fr: [-1.5, 0], fl: [2, 0], hr: [7, 2.5, -11], hl: [-7, 2, -11], w: [0.1, 0.5, 0.85] };
type Way = 'swing' | 'thrust' | 'bow' | 'staff';
const WAY: Record<WeaponKind, Way> = { sword: 'swing', axe: 'swing', hammer: 'swing', dagger: 'swing', claw: 'swing', spear: 'thrust', bow: 'bow', staff: 'staff', rod: 'staff' };

function poseOf(k: Frame, w: WeaponKind | undefined, shield: boolean): Pose {
  const way = w ? WAY[w] : 'swing';
  const p: Pose = { ...base };
  // how it is held at rest
  if (way === 'thrust') (p.hr = [10.5, 0, -7]), (p.w = [0.1, 0, 1]);
  if (way === 'staff') (p.hr = [10.5, 0.5, -8]), (p.w = [0.1, 0, 1]);
  if (way === 'bow') (p.hl = [-6, 5, -8]), (p.hr = [6.5, 1, -11]), (p.w = [0, 0.15, 1]);
  if (w === 'hammer' || w === 'axe') (p.hr = [8, 1.5, -7]), (p.w = [0.35, -0.5, 0.85]);
  if (w === 'dagger') (p.hr = [6.5, 4.5, -8]), (p.w = [0, 0.8, 0.45]);
  if (shield) p.hl = [-6.5, 4.5, -8];
  const st = (o: Partial<Pose>) => Object.assign(p, o);
  switch (k) {
    case 'idle1':
      p.drop = 0.9;
      p.hr = [p.hr[0], p.hr[1], p.hr[2] - 0.3];
      break;
    case 'walk0':
      st({ fr: [5, 0.4], fl: [-5, 1.6], lean: 1.6, sway: -0.6 });
      p.hl = [-7, p.hl[1] + 3, p.hl[2] + 1];
      break;
    case 'walk1':
      st({ fr: [0.5, 0], fl: [0, 3.2], drop: -1, lean: 1.4 });
      break;
    case 'walk2':
      st({ fr: [-5, 1.6], fl: [5, 0.4], lean: 1.6, sway: -0.6 });
      p.hl = [-7, p.hl[1] - 3, p.hl[2] + 0.6];
      break;
    case 'walk3':
      st({ fr: [0, 3.2], fl: [0.5, 0], drop: -1, lean: 1.4 });
      break;
    case 'wind':
      if (way === 'swing') st({ lean: -1.6, fr: [-4, 0], fl: [4, 0], drop: 1.2, hr: [7, -3, 5], w: [0.25, -0.75, 0.6], hl: [-6, 6, -6] });
      if (way === 'thrust') st({ lean: -1, fr: [-5, 0], fl: [4, 0], drop: 1.6, hr: [6, -5, -6], hl: [-1, 6, -6], w: [-0.05, 1, 0.06] });
      if (way === 'bow') st({ lean: -0.4, fr: [-4, 0], fl: [4, 0], drop: 0.8, hl: [-2, 10.5, -1], hr: [3, -1, -0.5], w: [0, 0.05, 1] });
      if (way === 'staff') st({ lean: -1, hr: [6, -1, 3], w: [0.2, -0.4, 0.9], fr: [-3, 0], fl: [3, 0] });
      break;
    case 'strike':
      if (way === 'swing') st({ lean: 3, fr: [-6, 0.6], fl: [6, 0], drop: 2.4, hr: [2, 11, -2], w: [-0.1, 1, 0.12], hl: [-8, -2, -8], face: { shout: true } });
      if (way === 'thrust') st({ lean: 3.4, fr: [-7, 0.6], fl: [6, 0], drop: 2.6, hr: [3, 9, -4], hl: [-3, 5, -8], w: [-0.05, 1, 0.03], face: { shout: true } });
      if (way === 'bow') st({ lean: 0.3, fr: [-4, 0], fl: [4, 0], drop: 0.8, hl: [-2, 10.5, -1], hr: [5, -4, 1], w: [0, 0.05, 1] });
      if (way === 'staff') st({ lean: 2.4, fr: [-5, 0], fl: [4, 0], drop: 1.6, hr: [2, 10, -3], w: [0, 0.9, 0.5], face: { shout: true } });
      break;
    case 'follow':
      if (way === 'swing') st({ lean: 3, fr: [-5, 0], fl: [6, 0], drop: 2.4, hr: [-4, 8, -10], w: [-0.75, 0.45, -0.5], hl: [-8, -1, -9] });
      if (way === 'thrust') st({ lean: 2, fr: [-6, 0], fl: [5, 0], drop: 2, hr: [4, 5, -5], hl: [-3, 6, -7], w: [-0.05, 1, 0.08] });
      if (way === 'staff') st({ lean: 1.4, fr: [-4, 0], fl: [3, 0], drop: 1, hr: [4, 7, -6], w: [0, 0.5, 0.86] });
      break;
    case 'cast0':
      st({ lean: 0.2, drop: 1, hr: [4, 6, -4], hl: [-4, 6, -4], face: { shut: true } });
      if (way === 'staff' || way === 'thrust') p.w = [0, 0.1, 1];
      break;
    case 'cast1':
      st({ lean: -0.5, drop: -0.6, hr: [6, 5, 7], hl: [-7, 5, 4], face: { shout: true } });
      p.w = way === 'staff' ? [0.05, 0.25, 1] : way === 'bow' ? [0, 0.1, 1] : [0.1, 0.1, 1];
      break;
    case 'hurt':
      st({ lean: -3.4, fr: [-4, 0], fl: [3, 0.6], drop: 2, hr: [8, -2, -7], hl: [-8, -1, -6], w: [0.7, -0.2, 0.5], face: { shut: true } });
      break;
    case 'guard':
      st({ lean: -0.4, fr: [-4, 0], fl: [4, 0], drop: 2.2, hr: [3, 7, -3], hl: [-3, 7.5, -4], w: way === 'bow' ? [0, 0.1, 1] : [-0.6, 0.25, 0.75] });
      break;
    case 'cheer':
      st({ drop: -0.6, hr: [7, 2, 11], w: [0.15, 0.1, 1], face: { shout: true } });
  }
  return p;
}

const K = 0.72;

/** Where someone sits instead of standing: the mount paints its own parts between those of the rider. */
export interface Seat {
  f: Fig;
  /** the middle of the saddle */
  at: Pt;
  /** the mount's parts; the rider's are added, in the same order of depth (the rider's body is 0) */
  items: [number, () => void][];
  /** how the rider holds on, over the pose of the frame */
  pose: Partial<Pose>;
  /** set by `person`: the middle of the head */
  head?: Pt;
}

/** One frame, facing down and to the right of the picture, or up and to the right. */
export function person(look: Look, b: Build, k: Frame, back: boolean, seat?: Seat): Fig {
  const f = seat?.f ?? new Fig(FW, FH, -1);
  const bulk = b.bulk ?? 1;
  const tall = b.tall ?? 1;
  const p = poseOf(k === 'ko' ? 'hurt' : k, b.weapon, b.shield !== undefined);
  if (seat) Object.assign(p, seat.pose, { drop: 0 });
  const cx = seat ? seat.at[0] : FW / 2 - 1;
  const gy = seat ? seat.at[1] + 13.5 * tall : FH - FOOT;
  const d = back ? -1 : 1;
  const X = (s: number, fw: number) => cx + (back ? s : -s) * K + fw * K;
  const D = (s: number, fw: number) => s * K + fw * K * d;
  const Y = (s: number, fw: number, up: number) => gy - up + D(s, fw) * 0.36;
  const P = (s: number, fw: number, up: number): Pt => [X(s, fw), Y(s, fw, up)];

  const cloth = ramp(look.clothes);
  const pants = ramp(look.pants);
  const skin = ramp(look.skin ?? 0xf3c99c, 'skin');
  const boots = ramp(look.boots ?? 0x4a3226);
  const accent = ramp(look.accent ?? 0xe0c060);
  const steel = ramp(b.steel ?? 0xb8c4d4, 'metal');
  const plate = b.plates !== undefined ? ramp(b.plates, 'metal') : steel;
  const metal = b.torso === 'plate' || b.torso === 'mail';

  const legs = 13.5 * tall;
  const hip = legs - p.drop;
  const sh = hip + 12.5 * tall;
  const wide = 5.7 * bulk;
  const items = seat?.items ?? [];
  const add = (z: number, g: () => void) => items.push([z, g]);
  const long = b.torso === 'robe' || b.torso === 'gown';

  // legs
  for (const s of [1, -1]) {
    if (seat) {
      // astride: the near leg over the flank, the far one behind it
      add(s > 0 ? 0.5 : -8.5, () => {
        const pr = b.torso === 'plate' ? plate : long ? cloth : pants;
        const h = P(s * 3 * bulk, 0, legs + 0.5);
        const knee = P(s * 6.4, 4.6 * tall, legs - 4 * tall);
        const foot = P(s * 6.6, 2.4 * tall, legs - 10.5 * tall);
        const toe = P(s * 6.8, 5.6 * tall, legs - 10.8 * tall);
        f.paint(cap(knee[0], knee[1], 2.4 * bulk, foot[0], foot[1], 2 * bulk), boots);
        f.paint(cap(foot[0], foot[1], 1.9, toe[0], toe[1], 1.5), boots);
        f.paint(cap(h[0], h[1], 3.1 * bulk, knee[0], knee[1], 2.6 * bulk), pr);
      });
      continue;
    }
    const [ff, fu] = s > 0 ? p.fr : p.fl;
    const h = P(s * 2.7 * bulk, 0, hip);
    const foot = P(s * 3 * bulk, ff, fu + 1.6);
    const knee = P(s * 3.2 * bulk, ff * 0.5 + 1.6, hip * 0.5 + fu * 0.6);
    // a robe hangs over both
    add(long ? -1 : D(s * 3, ff * 0.4) - 1, () => {
      const far = D(s * 3, 0) < 0 ? -1 : 0;
      const pr = b.torso === 'plate' ? plate : pants;
      f.paint(cap(h[0], h[1], 2.9 * bulk, knee[0], knee[1], 2.5 * bulk), pr, { d: far });
      f.paint(cap(knee[0], knee[1], 2.4 * bulk, foot[0], foot[1] - 1.5, 2.1 * bulk), boots, { d: far });
      const toe = P(s * 3 * bulk, ff + 2.6, fu + 1);
      f.paint(cap(foot[0], foot[1], 2.1, toe[0], toe[1], 1.7), boots, { d: far });
    });
  }

  // cape, behind the shoulders
  if (b.cape !== undefined) {
    const c = ramp(b.cape);
    add(back ? 3.2 : -6, () => {
      const sw = (p.sway ?? 0) * 4 - p.lean * 0.6;
      const a = P(wide * 0.95, p.lean - 2, sh + 1);
      const e = P(-wide * 0.95, p.lean - 2, sh + 1);
      const lo = b.short ? legs - 1 : seat ? legs - 11 : 4;
      const out = seat ? 5 : 0;
      const h0 = P(wide * 1.25, -4 - out + sw, lo);
      const h1 = P(-wide * 1.25, -4 - out + sw, lo);
      const hm = P(0, -6 - out + sw, lo - 1.5);
      f.paint(poly([a, e, h1, hm, h0], 0.8), c, { d: back ? 0 : -1, fold: (x, y) => (Math.sin(x * 1.1 + y * 0.12) > 0.8 ? -1 : Math.sin(x * 1.1 + y * 0.12) < -0.9 ? 1 : 0) });
    });
  }

  // body
  add(0, () => {
    const w0 = wide * 0.98 + 1.2;
    const wa = wide * (b.fem ? 0.66 : 0.8) + 1.3;
    const cS = P(0, p.lean, sh);
    const cW = P(0, p.lean * 0.25, hip + 2.5);
    const t = b.torso === 'plate' ? plate : b.torso === 'mail' ? ramp(0x8a94a4, 'metal') : cloth;
    const chain = b.torso === 'mail' ? (x: number, y: number) => ((x + y) % 2 ? -1 : 0) : b.torso === 'leathers' ? (x: number, y: number) => ((x * 2 + y * 3) % 7 === 0 ? -1 : 0) : undefined;
    // skirts
    if (long || b.torso === 'coat' || b.torso === 'mail' || b.torso === 'tunic') {
      const lo = seat ? hip - 4 * tall : long ? 2.2 : b.torso === 'coat' ? legs * 0.36 : legs * 0.62;
      const spread = long ? 1.5 + Math.abs(p.fr[0] - p.fl[0]) * 0.12 : 1.15;
      const mid = (p.fr[0] + p.fl[0]) * 0.15 - (p.sway ?? 0);
      const cH = P(0, mid, lo);
      f.paint(poly([[cW[0] - wa, cW[1]], [cW[0] + wa, cW[1]], [cH[0] + wa * spread, cH[1] - 0.6], [cH[0], cH[1] + 1.4], [cH[0] - wa * spread, cH[1] + 0.4]], 0.85), b.tabard !== undefined && b.torso !== 'mail' ? ramp(b.tabard) : t, { fold: (x, y) => chain?.(x, y) ?? (Math.sin((x - cH[0]) * 1.25 + y * 0.1) > 0.82 ? -1 : 0) });
      // the coat hangs open in front
      if (b.torso === 'coat' && !back) for (let y = cW[1] + 1; y < cH[1]; y++) f.dot(cW[0] + 2.4 + (y - cW[1]) * 0.12, y, cloth, 0);
    }
    f.paint(poly([[cS[0] - w0 + 1.5, cS[1] - 1], [cS[0] + w0 - 1.5, cS[1] - 1], [cS[0] + w0, cS[1] + 2], [cW[0] + wa, cW[1]], [cW[0] - wa, cW[1]], [cS[0] - w0, cS[1] + 2]], 0.88), t, { fold: chain, max: metal ? 5 : 4 });
    if (b.tabard !== undefined) {
      const tb = ramp(b.tabard);
      const o = back ? -1.2 : 1.4;
      const lo = P(0, o, seat ? hip - 4 : legs * (long ? 0.2 : 0.42));
      f.paint(poly([[cS[0] + o - 3.6, cS[1]], [cS[0] + o + 3.4, cS[1]], [cW[0] + o + 3.2, cW[1]], [lo[0] + 3.8, lo[1]], [lo[0] - 3.4, lo[1] + 0.6], [cW[0] + o - 3.4, cW[1]]], 0.6), tb, { soft: true });
      if (!back && !b.plain) for (const [x, y] of [[0, 4], [-1, 5], [0, 5], [1, 5], [0, 6], [0, 7]]) f.dot(cS[0] + o + x, cS[1] + y, accent, 4);
    }
    if (b.apron !== undefined && !back) {
      const lo = P(0, 2, legs * 0.35);
      f.paint(poly([[cS[0] - 1.6, cS[1] + 4], [cS[0] + 4.6, cS[1] + 4], [lo[0] + 5, lo[1]], [lo[0] - 3, lo[1] + 0.6]], 0.5), ramp(b.apron), { soft: true });
    }
    if (!back && (b.torso === 'coat' || b.torso === 'tunic') && b.tabard === undefined) {
      // an open collar and a row of buttons
      for (let y = 1; y < cW[1] - cS[1]; y++) f.dot(cS[0] + 2, cS[1] + y, cloth, 1), y % 3 === 2 && f.dot(cS[0] + 3, cS[1] + y, accent, 4);
      for (const [x, y] of [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1]]) f.dot(cS[0] + x, cS[1] + y, ramp(0xe8dcc4), 3);
    }
    // belt
    if (b.torso !== 'gown') {
      const br = ramp(look.boots ?? 0x4a3226);
      for (let x = -wa + 0.6; x < wa - 0.4; x++) f.dot(cW[0] + x, cW[1] - 0.4, br, x < 0 ? 3 : 2), f.dot(cW[0] + x, cW[1] + 0.6, br, 1);
      if (!back) f.dot(cW[0] + 2, cW[1] - 0.4, accent, 5), f.dot(cW[0] + 3, cW[1] - 0.4, accent, 4), f.dot(cW[0] + 2, cW[1] + 0.6, accent, 3), f.dot(cW[0] + 3, cW[1] + 0.6, accent, 2);
    }
    if (b.bag !== undefined) {
      const bg = P(back ? 4 : 5, 0, hip + 0.5);
      f.paint(ell(bg[0], bg[1] + 1, 2.8, 2.6), ramp(b.bag));
      f.line(cS[0] + (back ? -4 : 4), cS[1], bg[0], bg[1] - 1, ramp(b.bag), 2);
    }
    if (b.singed) {
      const lo = P(0, 0, 2.2);
      for (let x = Math.floor(lo[0] - wa * 1.8); x < lo[0] + wa * 1.8; x++) for (let y = 0; y < 5; y++) if (f.solid(x, lo[1] - 3 + y) && y >= 2 + Math.sin(x * 2.1) * 1.4) f.dot(x, lo[1] - 3 + y, ramp(0x4a342c), y > 3 ? 1 : 2);
    }
    if (b.dusty) for (let i = 0; i < 9; i++) f.shift(cW[0] - 5 + ((i * 37) % 11), cS[1] + 3 + ((i * 23) % 14), 2);
    if (b.chain !== undefined) {
      const g = ramp(b.chain, 'metal');
      const u = back ? 0 : 1.6;
      for (let i = 0; i <= 8; i++) f.dot(cS[0] + u - 4 + i, cS[1] + (back ? 1 : 1 + 4 * (1 - ((i - 4) / 4) ** 2)), g, i % 2 ? 3 : 5);
      if (!back) f.paint(ell(cS[0] + u + 0.5, cS[1] + 6.6, 1.7, 1.7), g, { max: 5 });
    }
    if (b.keys) {
      const g = ramp(0xc8b070, 'metal');
      const [x, y] = P(back ? 4.6 : 4.4, 1, hip + 1);
      for (const [i, j, t] of [[0, 0, 4], [1, 1, 3], [0, 2, 3], [-1, 1, 5], [-1, 3, 5], [-1, 4, 4], [-1, 5, 3], [0, 5, 4], [1, 3, 5], [1, 4, 4], [2, 4, 3]]) f.dot(x + i, y + j, g, t);
    }
  });

  if (b.quiver)
    add(back ? 2.6 : -4, () => {
      const [x0, y0] = P(-1, p.lean - 3.6, sh - 9);
      const [x1, y1] = P(4.4, p.lean - 4, sh + 4);
      f.paint(cap(x0, y0, 2, x1, y1, 2.2), ramp(0x7a4a2a));
      for (const o of [-1.4, 0, 1.4]) f.line(x1 + o, y1, x1 + o + (x1 - x0) * 0.24, y1 - 4, ramp(0xe8e0d0), 4);
    });

  // arms, and what they hold
  for (const s of [1, -1]) {
    const q = s > 0 ? p.hr : p.hl;
    const S = P(s * wide, p.lean, sh - 1.4);
    const H = P(q[0] * (0.8 + 0.2 * bulk), q[1] + p.lean, sh + q[2]);
    // the elbow falls out and down
    const E: Pt = [(S[0] + H[0]) / 2 + (back ? s : -s) * 1.1 - K, (S[1] + H[1]) / 2 + 1.8];
    const z = D(q[0], q[1] + p.lean) + (s > 0 ? 0.6 : -0.6);
    add(z, () => {
      const far = D(s * 5, 0) < 0 ? -1 : 0;
      const sl = b.bare ? skin : b.torso === 'plate' ? plate : b.torso === 'mail' ? ramp(0x8a94a4, 'metal') : cloth;
      f.paint(cap(S[0], S[1], 2.6 * bulk, E[0], E[1], 2.2 * bulk), sl, { d: far });
      f.paint(cap(E[0], E[1], 2.1 * bulk, H[0], H[1], long ? 2.7 : 1.8), long ? cloth : b.bare ? skin : sl, { d: far });
      f.paint(ell(H[0], H[1], 1.9, 1.9), b.torso === 'plate' || b.torso === 'mail' || b.torso === 'coat' ? ramp(look.boots ?? 0x4a3226) : skin, { d: far });
      if (b.plates !== undefined) f.paint(ell(S[0], S[1] - 0.4, 3.5 * bulk, 2.9 * bulk), plate, { d: far, max: 5 });
      else if (b.short && b.cape !== undefined) f.paint(ell(S[0], S[1] + 0.2, 3.3 * bulk, 3.2), ramp(b.cape), { d: far });
    });
    if (s < 0 && b.shield !== undefined) add(z + 1.4, () => shield(f, H[0] + (back ? -1 : 1), H[1], ramp(b.shield!, 'cloth'), steel, accent, back, b.plain));
    const holds = b.weapon && (b.weapon === 'bow' ? s < 0 : s > 0);
    if (holds) {
      const [ws, wf, wu] = p.w;
      const v: Pt = [(back ? ws : -ws) * K + wf * K, -wu + (ws * K + wf * K * d) * 0.36];
      // behind the body when it is on the far side, over the hand otherwise
      add(z - 0.05 + (D(ws, wf) > 0.25 ? 0.3 : -0.4), () => arm(f, H, v, b.tool ?? b.weapon!, steel, accent, look, k === 'wind'));
    }
  }

  // head
  const hx = X(0, p.lean * 1.35 + 0.6);
  const hy = Y(0, p.lean, sh + 8.2 * (b.size ?? 1));
  if (seat) seat.head = [hx, hy];
  add(back ? 3.6 : 3.4, () => {
    if (b.scarf !== undefined) {
      const n = P(0, p.lean, sh + 0.6);
      f.paint(ell(n[0], n[1], 5.2, 2.6), ramp(b.scarf));
      if (back) f.paint(cap(n[0] - 1, n[1], 1.8, n[0] - 4 + (p.sway ?? 0) * 4, n[1] + 9, 1.3), ramp(b.scarf));
    } else f.paint(cap(P(0, p.lean, sh)[0], P(0, p.lean, sh)[1], 2.3, hx, hy + 4, 2.2), skin, { d: -1 });
    if (back) headBack(f, Math.round(hx), Math.round(hy), look, b, (p.sway ?? 0) * 2);
    else headFront(f, Math.round(hx), Math.round(hy), look, b, { ...p.face, turn: 2 });
  });
  if (!back) add(-5, () => hairBehind(f, hx - 1, hy, look, b, p.sway));

  items.sort((a, c) => a[0] - c[0]);
  for (const [, g] of items) g();
  return f;
}

function shield(f: Fig, x: number, y: number, c: Ramp, rim: Ramp, mark: Ramp, back: boolean, plain = false) {
  const pts: Pt[] = [[x - 4, y - 7.5], [x + 4.4, y - 8.4], [x + 4.6, y + 1], [x + 0.8, y + 7.6], [x - 3.8, y + 2.6]];
  f.paint(poly(pts.map(([a, b]): Pt => [x + (a - x) * 1.22, y + (b - y) * 1.16]), 0.7), rim, { max: 5 });
  f.paint(poly(pts, 0.7), c);
  if (plain && !back) return;
  if (!back) for (let i = -5; i < 5; i++) f.dot(x + 0.4, y + i, mark, 4), i > -4 && i < 0 && (f.dot(x - 1, y + i + 0, mark, i === -2 ? 4 : 2), f.dot(x + 2, y + i, mark, i === -2 ? 3 : 1));
  else f.line(x - 2, y - 3, x + 2, y + 2, rim, 2);
}

/** The weapon, from the hand along v. */
function arm(f: Fig, [x, y]: Pt, v: Pt, w: WeaponKind | NonNullable<Build['tool']>, steel: Ramp, accent: Ramp, look: Look, drawn: boolean) {
  const at = (t: number, side = 0): Pt => [x + v[0] * t - v[1] * side, y + v[1] * t + v[0] * side];
  const wood = ramp(look.staff ?? 0x7a5230);
  const rod = (a: number, b: number, r: number, m: Ramp) => f.paint(cap(...at(a), r, ...at(b), r * 0.9), m, { soft: true });
  switch (w) {
    case 'sword': {
      rod(-3, 1, 0.9, ramp(0x5a3a28));
      f.paint(poly([at(2, 1.5), at(17, 1.1), at(20, 0), at(17, -1.1), at(2, -1.5)], 0.9), steel, { max: 5 });
      f.line(...at(3), ...at(18), steel, 5);
      f.paint(cap(...at(1.6, 3), 0.9, ...at(1.6, -3), 0.9), accent, { max: 5 });
      return;
    }
    case 'dagger':
      rod(-2, 1, 0.8, ramp(0x3a2a28));
      f.paint(poly([at(1.5, 1.2), at(7, 0.8), at(9.5, 0), at(7, -0.8), at(1.5, -1.2)], 0.9), steel, { max: 5 });
      f.paint(cap(...at(1.2, 1.8), 0.7, ...at(1.2, -1.8), 0.7), accent);
      return;
    case 'axe': {
      rod(-7, 14, 1, wood);
      f.paint(poly([at(8, 0.5), at(6.4, 6.5), at(11, 7.8), at(15.6, 6), at(13, 0.5)], 0.85), steel, { max: 5 });
      f.line(...at(6.6, 6.6), ...at(15.2, 6), steel, 5);
      f.paint(poly([at(9, -0.5), at(9.6, -3), at(12, -3), at(12.4, -0.5)], 0.85), steel);
      return;
    }
    case 'hammer':
      rod(-6, 13, 1.1, wood);
      f.paint(poly([at(9.6, 5), at(15.4, 5), at(15.4, -5), at(9.6, -5)], 0.7), steel, { max: 5 });
      f.line(...at(12.5, 5), ...at(12.5, -5), steel, 1);
      f.paint(cap(...at(9.5, 5.2), 0.9, ...at(15.5, 5.2), 0.9), accent);
      return;
    case 'spear':
      rod(-15, 19, 0.95, wood);
      f.paint(poly([at(18, 1.9), at(26, 0), at(18, -1.9), at(16.4, 0)], 0.9), steel, { max: 5 });
      f.paint(cap(...at(16.6, 1.5), 0.9, ...at(16.6, -1.5), 0.9), accent);
      return;
    case 'lance': {
      // twice a spear, with a guard over the hand and a pennon under the point
      rod(-12, 38, 1.1, wood);
      f.paint(poly([at(2, 2.8), at(5, 1.2), at(5, -1.2), at(2, -2.8)], 0.9), steel, { max: 5 });
      f.paint(poly([at(36, 1.7), at(43, 0), at(36, -1.7)], 0.9), steel, { max: 5 });
      // it hangs down when the lance is level, and streams back when it stands
      const [a, c] = [at(35), at(28)];
      const level = Math.abs(v[0]) > Math.abs(v[1]);
      const tail: Pt = level ? [(a[0] + c[0]) / 2 - 5, (a[1] + c[1]) / 2 + 9] : [a[0] - 11, (a[1] + c[1]) / 2 + 3];
      f.paint(poly([a, c, tail], 0.7), ramp(look.clothes), { fold: (x, y) => (Math.sin(x * 0.9 + y * 0.6) > 0.8 ? -1 : 0) });
      return;
    }
    case 'halberd':
      rod(-15, 21, 1.05, wood);
      f.paint(poly([at(13, 0.6), at(12.4, 5.6), at(16, 7), at(19.8, 5), at(19, 0.6)], 0.85), steel, { max: 5 });
      f.line(...at(12.6, 5.8), ...at(19.4, 5.4), steel, 5);
      f.paint(poly([at(15, -0.6), at(16, -5), at(18.4, -0.6)], 0.85), steel, { max: 5 });
      f.paint(poly([at(20, 1.4), at(29, 0), at(20, -1.4)], 0.9), steel, { max: 5 });
      return;
    case 'fork':
      rod(-15, 16, 1, wood);
      f.paint(cap(...at(16, 3), 0.9, ...at(16, -3), 0.9), steel);
      for (const q of [-3, 0, 3]) f.paint(cap(...at(16, q), 0.8, ...at(24, q * 0.86), 0.5), steel, { max: 5, soft: true });
      return;
    case 'ladle':
      rod(-3, 9, 0.8, steel);
      f.paint(ell(...at(11), 2.9, 2.6), steel, { max: 5 });
      f.paint(ell(...at(11), 1.4, 1.2), steel, { d: -2, soft: true });
      return;
    case 'lamp': {
      // a crook with a lantern hanging from it, whichever way the staff leans
      rod(-15, 18, 1.05, wood);
      const s = v[0] >= 0 ? 1 : -1;
      const [tx, ty] = at(18);
      f.paint(cap(tx, ty, 1, tx + s * 4, ty + 0.4, 0.8), wood, { soft: true });
      const [lx, ly] = [tx + s * 4, ty + 6];
      f.line(lx, ty + 1, lx, ly - 3, steel, 2);
      f.paint(ell(lx, ly, 2.9, 3.2), accent, { max: 5 });
      f.paint(ell(lx, ly + 0.2, 1.6, 2), ramp(0xfff0b0), { max: 5, soft: true });
      f.paint(poly([[lx - 2.6, ly - 2], [lx, ly - 4.4], [lx + 2.6, ly - 2]]), steel);
      f.line(lx - 2, ly + 3, lx + 1.6, ly + 3, steel, 1);
      f.halo(lx, ly, 7, 0xffb050, 0.34);
      return;
    }
    case 'staff':
      rod(-15, 16, 1.05, wood);
      f.paint(ell(...at(17.4), 2.9, 2.9), accent, { max: 5 });
      f.paint(ell(...at(17.4), 1.3, 1.3), ramp(0xfff4c8), { max: 5, soft: true });
      return;
    case 'rod':
      rod(-10, 12, 0.95, wood);
      f.line(...at(11), ...at(15, 2.4), wood, 3);
      f.line(...at(11), ...at(15, -2.4), wood, 2);
      f.paint(ell(...at(15), 1.9, 1.9), accent, { max: 5 });
      return;
    case 'bow': {
      const pts: Pt[] = [];
      for (let k = -6; k <= 6; k++) pts.push(at((k / 6) * 13, (1 - (k / 6) ** 2) * -4.2 + 0.5));
      for (let k = 0; k + 1 < pts.length; k++) f.paint(cap(...pts[k], 1.05, ...pts[k + 1], 1.05), wood, { soft: true });
      const a = pts[0];
      const b = pts[pts.length - 1];
      const mid: Pt = drawn ? at(0, 8) : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const str = ramp(0xe8e4d8);
      f.line(...a, ...mid, str, 3);
      f.line(...mid, ...b, str, 3);
      if (drawn) f.line(...mid, ...at(0, -8), ramp(0xc8a878), 4), f.dot(...at(0, -9), steel, 5);
      return;
    }
    case 'claw':
      return;
  }
}

/** All frames of a person: the front ones first, then the back ones. */
export function personFrames(look: Look, b: Build): PixelCanvas[] {
  const out: PixelCanvas[] = [];
  for (const back of [false, true])
    for (const k of FRAMES) {
      const c = person(look, b, k, back).render();
      out.push(k === 'ko' ? lying(c) : c);
    }
  return out;
}
/** Laid on the ground: turned on its side and pressed a little flat. */
function lying(c: PixelCanvas): PixelCanvas {
  const o = new PixelCanvas(FW, FH);
  const mid = FH - 36.5;
  for (let y = 0; y < FH; y++)
    for (let x = 0; x < FW; x++) {
      const sx = Math.round(FW / 2 + (y - (FH - FOOT) + 7) / 0.72);
      const sy = Math.round(mid - (x - FW / 2) * 1);
      if (sx < 0 || sy < 0 || sx >= FW || sy >= FH) continue;
      const i = (sy * FW + sx) * 4;
      const j = (y * FW + x) * 4;
      for (let k = 0; k < 4; k++) o.data[j + k] = c.data[i + k];
    }
  return o;
}
