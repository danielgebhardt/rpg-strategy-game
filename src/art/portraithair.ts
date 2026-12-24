/** Hair, beards and hats of the portraits. Hair is a dark mass with locks brushed over it one by one. */
import { ramp, type Ramp } from './charfig';
import type { Build } from './figure';
import type { Look } from './look';
import type { Line, Mask, Painter } from './portraitkit';

type Lock = [tone: number, width: number, ...points: number[]];
/** A lock swells from its root and runs out in a point. */
const taper = (w: number) => (t: number) => w * (t < 0.3 ? 0.6 + t * 1.33 : 1 - ((t - 0.3) / 0.7) ** 1.7);
export function locks(p: Painter, r: Ramp, all: Lock[], clip?: Mask) {
  for (const [t, w, ...l] of all) p.fill(p.stroke(l, taper(w)), r, { t, round: 2, amp: 0.9, edge: 0.72, clip });
}
/** Fine lines that follow the hair: dark ones, and a shine. */
function comb(p: Painter, r: Ramp, m: Mask, lines: Line[], t = 1, a = 0.7, w = 1) {
  for (const l of lines) p.flat(p.stroke(l, (u) => w * (1.3 - Math.abs(u - 0.5) * 1.6)), r[t], a, m);
}

export type Cut = 'spiky' | 'tousled' | 'neat' | 'swept' | 'wing' | 'ponytail' | 'tail' | 'neartail' | 'bob' | 'childbob' | 'plaits' | 'bun' | 'bigbun' | 'long' | 'wavy' | 'mane' | 'bald' | 'crop' | 'crown';
/** The plain cut that goes with a look on the map. */
export function cutOf(b: Build): Cut {
  switch (b.hair) {
    case 'spiky': return 'spiky';
    case 'long': return 'long';
    case 'bun': return 'bun';
    case 'crown': return 'crown';
    case 'pigtails': return 'plaits';
    case 'bald': return 'bald';
    case 'bob': return 'bob';
    case 'tied': return b.fem ? 'tail' : 'swept';
    case 'swept': return b.fem ? 'wing' : 'swept';
    default: return b.fem ? 'bob' : 'neat';
  }
}

/** Hair that hangs behind the neck. */
export function hairBack(p: Painter, cut: Cut, look: Look, hatted: boolean) {
  const h = ramp(look.hair);
  const mass = (l: Line, t = 1.8) => p.fill(p.blob(l), h, { t, round: 6 });
  if (cut === 'long' || cut === 'mane' || cut === 'wavy') {
    const w = cut === 'long' ? 0 : 3;
    const m = mass([30, 16, 24 - w * 0.4, 32, 23 - w, 50, 21 - w, 68, 23 - w, 82, 32, 88, 44, 80, 60, 80, 70 + w, 80, 71 + w, 62, 66, 44, 64, 22]);
    comb(p, h, m, [[27, 40, 25, 60, 28, 82], [31, 48, 30, 66, 34, 84], [66, 50, 68, 64, 66, 78]], 0);
  } else if (cut === 'bob') {
    const m = mass([31, 14, 24.6, 28, 23, 44, 22.6, 55, 27, 62, 36, 63, 50, 60, 62, 60.6, 68, 56, 66.4, 42, 64, 24]);
    comb(p, h, m, [[27, 40, 26, 50, 29, 61], [31, 46, 31, 54, 34, 62], [65, 46, 65.6, 52, 63, 60]], 0);
  } else if (cut === 'childbob') {
    mass([31, 14, 24.6, 28, 24, 42, 25.6, 51, 32, 55, 40, 53, 56, 52, 64, 50, 65.6, 40, 64, 24]);
  } else if (cut === 'spiky') {
    locks(p, h, [[1.6, 7, 33, 42, 29, 49, 25, 53], [1.8, 7, 36, 46, 33, 54, 29.6, 59], [1.6, 6, 40, 50, 38, 57, 35.6, 61.6]]);
  } else if (cut === 'ponytail') {
    const m = p.fill(p.stroke([30, 28, 20, 32, 14.6, 45, 15, 60, 19, 74], (t) => 6 + Math.sin(Math.min(1, t * 1.25) * Math.PI) * 6.4), h, { t: 2.3, round: 4 });
    comb(p, h, m, [[24, 31, 17, 40, 15, 56, 18, 72], [27, 32, 20, 40, 18.6, 54, 19.6, 68]], 0, 0.7, 1.2);
    comb(p, h, m, [[20, 33, 14, 44, 13.4, 54]], 4, 0.8, 1.4);
  } else if (['neat', 'crop', 'swept', 'tousled'].includes(cut)) mass([34, 26, 27.4, 34, 27, 44, 30, 52, 36, 57, 44, 56, 44, 34]);
  else if (cut !== 'bald' && !hatted) mass([33, 30, 28.6, 42, 31, 52, 37, 57, 44, 56, 44, 40]);
}

/** Hair that falls in front of the shoulders. */
export function hairFall(p: Painter, cut: Cut, look: Look) {
  const h = ramp(look.hair);
  const tie = ramp(look.accent ?? 0xd8c8a0);
  if (cut === 'plaits') {
    for (const [pts, t] of [[[63.6, 48, 67.6, 58, 69, 70, 67.6, 84], 2.5], [[30.6, 48, 27, 58, 25.6, 70, 28.6, 86], 3]] as [Line, number][]) {
      const [x0, y0, x1, y1, x2, y2, x3, y3] = pts;
      const along = (u: number): [number, number] => (u < 1 ? [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u] : u < 2 ? [x1 + (x2 - x1) * (u - 1), y1 + (y2 - y1) * (u - 1)] : [x2 + (x3 - x2) * (u - 2), y2 + (y3 - y2) * (u - 2)]);
      for (let i = 0; i < 9; i++) {
        const [x, y] = along(i * 0.33);
        const s = i % 2 ? 1 : -1;
        p.fill(p.oval(x + s * 1.5, y, 4.4 - i * 0.12, 3.5, s * 0.6), h, { t, round: 2, edge: 0.85 });
      }
      p.fill(p.oval(x3, y3 + 0.4, 3, 1.9), tie, { round: 1 });
      locks(p, h, [[t, 5.4, x3, y3 + 2, x3 + 0.6, y3 + 6, x3 - 0.6, y3 + 12]]);
    }
  } else if (cut === 'tail') {
    // over the far shoulder, tied low
    const m = p.fill(p.stroke([60, 50, 66, 58, 68, 68, 65.6, 80, 62, 92], (t) => 6 + Math.sin(Math.min(1, t * 1.1) * Math.PI) * 3.4 - t * 3), h, { t: 2.8, round: 3 });
    comb(p, h, m, [[63, 56, 66.6, 66, 64.6, 80], [66, 58, 69.6, 68, 66.6, 82]], 1);
    p.fill(p.stroke([62.8, 62, 71.4, 60.4], 3), tie, { round: 1 });
  } else if (cut === 'neartail') {
    const m = p.fill(p.stroke([33, 48, 28, 57, 25, 67, 26, 80, 30, 94], (t) => 6.4 + Math.sin(Math.min(1, t * 1.1) * Math.PI) * 4 - t * 3.4), h, { t: 2.9, round: 3 });
    comb(p, h, m, [[31, 56, 26.6, 67, 27.6, 82], [27, 58, 22.6, 68, 24.4, 82]], 1);
    comb(p, h, m, [[28, 60, 24.8, 68, 25.4, 78]], 5, 0.5, 1.6);
    p.fill(p.stroke([23.4, 61, 32, 63.4], 3.2), tie, { round: 1 });
  } else if (cut === 'long' || cut === 'mane' || cut === 'wavy') {
    const wave = cut === 'long' ? 0 : 2.4;
    locks(p, h, [
      [2, 9, 64, 34, 67, 52, 67 + wave, 66, 65, 84],
      [2.6, 6, 62.6, 36, 64.4, 52, 63 + wave, 64, 62, 78],
      [2, 10, 29, 34, 25.6, 52, 24 - wave, 68, 28, 90],
      [2.8, 8.4, 31, 36, 29, 54, 29.6 - wave, 70, 33, 88],
      [3, 6, 33, 40, 33, 56, 34.6 - wave * 0.6, 68, 36, 80],
    ]);
  }
}

const CROWN: Line = [33, 46, 28.8, 42, 26.8, 32, 28.8, 20, 36, 11, 46, 7.4, 56, 9, 63, 15, 65.6, 24, 64.6, 34];
/** The same, cut short over the ear. */
const SHORT: Line = [35, 40, 32.6, 36.4, 29.6, 35.6, 27, 37, 26.4, 29, 28.6, 18.6, 36, 10.4, 46, 7, 56, 8.6, 62.6, 14, 64.8, 23, 63.4, 31];
/** The top of the hair and what falls over the forehead. */
export function hairFront(p: Painter, cut: Cut, look: Look, skinRamp: Ramp, face: Mask) {
  const h = ramp(look.hair);
  const top = (inner: Line, outer: Line = CROWN, t = 2.8) => {
    const m = p.blob([...outer, ...inner]);
    // its shadow on the forehead
    p.within(0, 0, 1, 0, 0.6, 2.2, () => p.flat(p.blob([...outer, ...inner]), skinRamp[1], 0.42, face));
    return p.fill(m, h, { t, round: 8, amp: 1.1 });
  };
  const shine = (l: Line, m: Mask, w = 2.4) => {
    p.flat(p.stroke(l, (t) => w * (1.2 - Math.abs(t - 0.4) * 1.5)), h[5], 0.55, m);
  };
  switch (cut) {
    case 'spiky': {
      const m = top([61, 28, 55, 23, 46, 21.4, 38, 26, 35.4, 35], SHORT);
      locks(p, h, [
        [2.2, 8, 38, 17, 31, 17, 24.6, 13.6], [2.4, 8, 34, 24, 27.4, 25.6, 22, 24], [2.2, 7.6, 33, 30, 27, 35, 22.6, 36], [2.2, 6, 32, 33, 28.4, 40, 24.6, 45],
        [2.6, 8.4, 44, 14, 38.6, 9.6, 33, 7], [3, 8.4, 50, 14, 48.6, 8, 45, 4], [2.6, 8, 56, 14, 59, 9, 59.4, 5], [2.4, 7, 60, 18, 65, 15, 68.6, 15], [2.2, 5.6, 61, 23, 65.4, 24, 68, 27],
        [2.6, 7, 40, 14, 34.6, 22, 33, 31, 35.6, 41], [2.8, 8.6, 47, 12, 39, 18, 36.4, 26, 38.6, 34.6], [3.2, 9, 50, 11, 43.4, 18, 41.4, 25, 44, 32.6], [3, 8, 53, 11, 50, 19, 49, 25.6, 51.6, 32], [3.2, 7.4, 55, 12, 56, 20, 55, 26, 57.4, 32], [2.6, 6.6, 58, 13, 61.6, 20, 61.4, 26.6, 63.4, 33],
      ]);
      shine([33, 21, 41, 15, 52, 14, 60, 18], m, 1.6);
      break;
    }
    case 'tousled': {
      const m = top([61, 27, 55, 24, 46, 23, 38, 27, 36, 37], SHORT);
      locks(p, h, [
        [2.2, 8, 36, 16, 29, 22, 25.6, 32], [2.4, 6, 32, 27, 27.6, 32, 25, 39],
        [2.6, 8, 42, 12, 34, 13, 27, 19], [3, 8, 50, 10, 41, 7, 33, 10], [2.6, 7, 55, 11, 62, 12, 67.6, 18], [3, 8.6, 45, 11, 37, 18, 34.6, 27, 38, 32], [3.2, 9, 49, 10, 43, 18, 42, 25, 46, 30], [2.8, 8, 53, 11, 51.6, 19, 52, 25, 55.6, 29.6], [2.6, 7, 56, 12, 60.6, 19, 61, 25, 64.6, 30],
      ]);
      shine([34, 18, 42, 12.6, 53, 12.6], m, 2);
      break;
    }
    case 'crop':
    case 'neat': {
      const m = top([62, 29, 60, 25, 54, 21.6, 46, 22.4, 40, 25, 37.4, 30, 36.6, 39], SHORT);
      comb(p, h, m, [[33, 35, 31.6, 30, 33, 23, 40, 16], [50, 9, 42, 14, 38, 22, 38, 28], [54, 10, 48, 15, 45, 22], [57, 11, 56, 16, 55, 21], [60, 14, 61, 20, 61.6, 27]], 1, 0.75, 1.1);
      if (cut === 'neat') locks(p, h, [[3.2, 6.6, 50, 11, 43, 17, 39.6, 23, 40.6, 29], [3, 6.6, 54, 11, 50, 18, 48.4, 23, 50.6, 27.4], [2.8, 6, 57, 12, 58, 19, 57.6, 23, 60.6, 27.6]]);
      shine([33, 22, 39, 15, 48, 11.6], m, 2);
      break;
    }
    case 'swept': {
      const m = top([62.4, 29, 61, 24, 57, 19.4, 50, 18.4, 43, 21, 38.6, 26.4, 37, 32, 36.8, 41], [35, 42, 33, 36.4, 29.6, 35.6, 26.4, 38, 25.4, 29, 27.6, 17.6, 35.6, 8.6, 46, 5, 57, 6.4, 63.6, 12, 65.6, 21, 63.8, 30]);
      comb(p, h, m, [[58, 17, 48, 13, 38, 16, 31, 25, 29, 34], [54, 18, 45, 17, 37, 22, 33.4, 29, 32.6, 35], [61, 17, 53, 9, 42, 10, 32, 17, 27.6, 27], [62.6, 22, 61, 15, 55, 9.6]], 1, 0.8, 1.2);
      comb(p, h, m, [[56, 16, 46, 12, 36, 18, 30, 30]], 5, 0.5, 1.8);
      locks(p, h, [[3, 4.4, 58, 16, 61, 20, 61.6, 25, 63.6, 30]]);
      break;
    }
    case 'wing': {
      // short at the back, falling across the brow to one side
      const m = top([62.6, 33, 60, 25, 54, 20, 46, 21, 38.6, 28, 35.4, 40]);
      locks(p, h, [
        [2.2, 8, 36, 20, 28.6, 30, 28, 44, 31.6, 53], [2.6, 7, 35, 28, 31.4, 38, 32.6, 50],
        [2.4, 7, 30, 42, 26, 48, 21.6, 50], [2.6, 7.6, 60, 14, 65, 22, 65.6, 34, 62.6, 44],
        [2.8, 9.4, 57, 13, 45, 14, 36, 22, 33, 34], [3.2, 9.4, 57, 13.6, 47, 17, 39.6, 24, 36.4, 36], [3.4, 8, 57.6, 14.6, 50, 20, 45, 26, 42.6, 33], [3, 5.6, 58, 15, 61, 21, 61.6, 27, 60.6, 32],
      ]);
      shine([31, 25, 38, 16, 49, 11.6], m, 2.4);
      break;
    }
    case 'ponytail': {
      // drawn back tight, a few strands loose
      const m = top([62.4, 30, 59, 22.6, 52, 19, 44, 21.4, 38, 28, 35.4, 40]);
      comb(p, h, m, [[56, 18, 46, 14, 36, 20, 29, 28], [50, 19, 42, 20, 35, 26, 30, 32], [60, 19, 52, 11, 42, 11, 31, 20], [38, 28, 34, 32, 30, 34]], 1, 0.8, 1.2);
      comb(p, h, m, [[54, 15, 45, 12, 36, 17]], 5, 0.5, 1.8);
      p.fill(p.stroke([27, 25, 28.6, 32], 4), ramp(0x8a4a30), { round: 1 });
      locks(p, h, [[3, 6, 54, 15, 47, 19.6, 41.6, 25.6, 40, 34], [2.8, 4.4, 56, 15.6, 52, 20, 49.6, 25, 50.6, 30.6], [2.6, 5, 58, 16, 62, 23, 62.4, 31, 64.4, 40], [2.4, 4.6, 34.6, 34, 33, 42, 35, 51]]);
      break;
    }
    case 'neartail':
    case 'tail': {
      const m = top([62.4, 31, 59, 24, 52, 20, 44, 22, 38, 28, 35, 41]);
      comb(p, h, m, [[52, 13, 42, 17, 35, 26, 32, 38], [47, 12, 37, 17, 30, 27, 29.6, 38], [60, 16, 62.6, 22, 63.6, 30]], 1, 0.75, 1.2);
      locks(p, h, [[2.6, 7, 52, 13, 42, 18, 35.6, 28, 34, 42, 36.6, 51], [3.2, 8, 53, 13, 45.4, 18, 40, 25, 39, 34], [3, 6.4, 54, 13.4, 58.6, 20, 61, 27, 61.6, 34], [2.6, 5.4, 57, 14, 63, 23, 64, 34, 62.6, 46]]);
      shine([31, 25, 38, 16, 48, 11.6], m, 2.2);
      break;
    }
    case 'bob':
    case 'childbob': {
      const long = cut === 'bob' ? 0 : -8;
      const m = top([62.4, 33, 58, 28, 50, 27, 42, 28, 36, 34, 35, 42]);
      locks(p, h, [
        [2.2, 10, 38, 14, 28, 26, 25.6, 44, 26 - long * 0.2, 62 + long], [2.6, 8.6, 36, 24, 31, 36, 30.6, 50, 34, 63.6 + long], [2.2, 7.6, 60, 14, 66, 28, 66.4, 44, 62.6, 57 + long * 0.8],
        [2.8, 9, 47, 10, 38, 17, 34.6, 26, 35.6, 36], [3.2, 9, 50, 10, 43.6, 18, 41, 26, 42.6, 33.4], [3, 8.4, 53, 10, 50, 19, 48.6, 26, 50.6, 32.6], [3.2, 8, 55, 11, 56.6, 20, 56, 26, 58, 32.4], [2.6, 6.6, 58, 13, 62, 21, 62.4, 28, 63.4, 34],
      ]);
      shine([30, 24, 39, 16.6, 51, 15, 61, 20], m, 2.6);
      break;
    }
    case 'plaits': {
      const m = top([62.4, 32, 60, 26, 54, 21, 47, 21, 40, 26, 36, 33, 34, 46]);
      comb(p, h, m, [[52, 9, 41, 14, 33, 25, 30, 40], [51, 11, 44, 17, 37, 26, 33, 40], [54, 9, 60, 14, 63.6, 24]], 1, 0.75, 1.2);
      p.flat(p.stroke([50, 8, 52, 14, 52.4, 20.6], 1.1), h[0], 0.8, m);
      locks(p, h, [[3.2, 7.6, 51, 13, 44, 18, 38.6, 25, 36.6, 35], [3, 6.6, 53, 13, 58.6, 19, 61, 25, 62, 32], [3, 4, 50, 15, 46, 21, 45.4, 27.6], [2.6, 4, 35, 38, 33, 45, 35.4, 52]]);
      shine([31, 26, 37, 17.4, 46, 13], m, 2.2);
      break;
    }
    case 'bigbun':
    case 'bun': {
      const big = cut === 'bigbun' ? 1.3 : 1;
      const [bx, by] = big > 1 ? [36, 9] : [37, 9.6];
      const knot = p.fill(p.oval(bx, by, 9.4 * big, 7.6 * big, -0.3), h, { t: 2.6, round: 5 });
      comb(p, h, knot, [[bx - 8, by + 1, bx - 1, by - 4, bx + 7, by - 2], [bx - 7, by + 4, bx, by, bx + 7, by + 2]], 1, 0.8, 1.2);
      const m = top([62.4, 30, 59, 23, 52, 19, 45, 20.6, 38.6, 26.6, 35.4, 39]);
      comb(p, h, m, [[54, 17, 46, 12.6, 39, 13], [48, 19.6, 41, 17.4, 36, 17], [42, 23, 36, 22, 31, 24], [38, 28, 33, 29, 29, 33], [60, 19, 56, 12, 48, 9]], 1, 0.8, 1.2);
      comb(p, h, m, [[52, 14, 45, 11.6, 40, 11.6], [40, 21, 35, 20, 32, 22]], 5, 0.5, 1.6);
      locks(p, h, [[2.6, 3.6, 34.6, 36, 32.6, 43, 34.4, 51]]);
      break;
    }
    case 'crown': {
      // parted and drawn back, with a thick plait laid round the head
      const m = top([62.4, 31, 59, 24, 52, 20.6, 45, 22, 39, 28, 35.4, 40]);
      comb(p, h, m, [[52, 19, 44, 18.6, 36, 23, 31, 32], [47, 21, 39, 25, 34, 32, 31, 40], [58, 20, 62, 25, 63.4, 31]], 1, 0.8, 1.2);
      const n = 13;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (1.13 - (i / (n - 1)) * 1.12);
        const [x, y] = [46.6 + Math.cos(a) * 19, 23 - Math.sin(a) * 14.6];
        const turn = Math.atan2(Math.cos(a) * 14.6, Math.sin(a) * 19) + (i % 2 ? 0.7 : -0.7);
        const knot = p.fill(p.oval(x, y, 5, 3.7, turn), h, { t: i % 2 ? 2.5 : 3.1, round: 2.4, edge: 0.85 });
        p.flat(p.stroke([x - Math.cos(turn) * 3, y - Math.sin(turn) * 3 - 0.6, x + Math.cos(turn) * 2.6, y + Math.sin(turn) * 2.6 - 0.6], 1.1), h[5], 0.4, knot);
      }
      locks(p, h, [[2.8, 4, 36, 35, 34, 43, 36.4, 51], [2.8, 3.4, 60, 22, 62.6, 28, 62.6, 36]]);
      break;
    }
    case 'long':
    case 'wavy':
    case 'mane': {
      const back = cut === 'mane' ? 4 : 0;
      const m = top([62.6, 34, 61, 25 - back, 55, 19.6 - back * 0.4, 47, 19.6 - back * 0.4, 40, 25 - back, 36, 33, 34, 48]);
      comb(p, h, m, [[50, 9, 40, 14, 32, 26, 29, 42], [48, 13, 40, 19, 35, 29, 32, 44], [54, 9, 61, 16, 64, 28]], 1, 0.75, 1.2);
      locks(p, h, [
        [2.4, 9, 45, 11, 34, 19, 29, 34, 27, 52], [2.8, 8, 48, 11, 38.6, 19, 34, 32, 32.6, 50], [2.4, 7, 58, 12, 65, 24, 66, 38, 66, 54],
        ...(cut === 'mane' ? ([] as Lock[]) : ([[3.2, 7.4, 50, 12, 43.6, 18, 39, 25.6, 36.4, 38], [3, 6.4, 53, 12, 59, 19, 62, 27, 63, 38]] as Lock[])),
      ]);
      shine([31, 26, 38, 16.6, 48, 12], m, 2.4);
      break;
    }
    case 'bald': {
      const skull = p.blob([35, 40, 29.4, 34, 28.6, 25, 33, 15.6, 41, 10, 51, 9.6, 59.4, 14.4, 63, 22, 62.4, 30, 50, 30, 40, 33]);
      p.fill(skull, skinRamp, { round: 9, max: 4, min: 2, edge: 0.5 });
      p.flat(p.inside(p.blob([30, 38, 33, 28, 44, 25, 60, 27, 62, 34, 50, 36, 36, 42]), face), skinRamp[3], 0.9);
      p.flat(p.oval(42, 16.6, 5, 2.4, -0.4), skinRamp[5], 0.7);
      p.flat(p.stroke([41, 27.6, 48, 26.4, 56, 27.4], 0.9), skinRamp[1], 0.4);
      const m = p.fill(p.blob([34.6, 47, 29, 46, 26, 38, 27.6, 29, 32, 27, 36, 32, 36, 38, 33.6, 36, 31, 37, 31.6, 43]), h, { t: 2.8, round: 3 });
      comb(p, h, m, [[33, 29, 30, 34, 29, 42], [35, 32, 33, 35]], 1);
      p.flat(p.inside(p.stroke([62.4, 27, 63, 32, 62.4, 37], 2.4), p.both(face, skull)), h[2], 0.9);
      break;
    }
  }
}

export type Beard = 'full' | 'short' | 'moustache' | 'long' | 'bush' | 'goatee' | 'walrus';
export function beard(p: Painter, kind: Beard, look: Look, face: Mask) {
  const h = ramp(look.hair);
  const m1 = (w: number, drop: number) => {
    for (const [l, t] of [[[54.4, 48.6, 50, 49.4, 46.4, 51.4 + drop, 43.4, 52.4 + drop], 3], [[54, 48.6, 57.4, 49.2, 60, 50.8 + drop, 61.4, 52 + drop], 2.6]] as [Line, number][])
      p.fill(p.stroke(l, (t2) => w * (1.1 - t2 * 0.8)), h, { t, round: 1, edge: 0.6 });
  };
  if (kind === 'moustache') return m1(3.6, 0);
  if (kind === 'walrus') return m1(5.4, 2.4);
  if (kind === 'goatee') {
    p.fill(p.blob([50, 54.4, 54, 55, 57.6, 54, 57, 58.6, 53.6, 64, 50.4, 59]), h, { round: 3 });
    return m1(2.8, 1);
  }
  const low = { full: 66, short: 60.4, long: 86, bush: 73 }[kind];
  const side = kind === 'bush' ? 3 : kind === 'full' ? 1 : 0;
  if (kind === 'short') p.flat(p.blob([34, 38, 36.4, 44, 40, 48.6, 47, 48.6, 54, 48, 60.6, 47, 63, 44, 61, 56, 52, 61, 42, 58]), h[2], 0.3, face);
  const m = p.blob([33, 36, 36, 42, 39.6, 48, 46, 50.6, 50, 53.6, 54, 54.2, 58, 53.4, 60.4, 49.4, 62.6, 43, 63.6 + side * 0.4, 50, 61 + side * 0.6, low - 6, 53 + (kind === 'long' ? 1 : 0), low, 43 - side, low - 5, 35.6 - side, 52]);
  p.fill(m, h, { t: 2.8, round: 6 });
  const span = low - 50;
  comb(p, h, m, [[37, 46, 40, 52, 44, 50 + span * 0.8], [41, 50.6, 45, 56, 48, 50 + span * 0.92], [47, 54, 50, 58, 52, 50 + span * 0.96], [60.6, 52, 58, 57, 55.6, 50 + span * 0.9], [56, 56, 55, 60, 53.6, 50 + span * 0.8]], 1, 0.75, 1.1);
  comb(p, h, m, [[38.6, 49, 42.6, 54, 46, 50 + span * 0.7], [51, 57, 52.4, 60, 52.6, 50 + span * 0.7]], 4, 0.6, 1.2);
  if (kind !== 'short') locks(p, h, [[2.4, 6, 40, 54, 41, 50 + span * 0.6, 45, 50 + span * 0.98], [2.8, 6, 47, 56, 48, 50 + span * 0.7, 51, 50 + span * 1.08], [2.4, 5, 57.6, 55, 57, 50 + span * 0.6, 54.4, 50 + span * 1.02]]);
  m1(kind === 'short' ? 2.8 : 4, kind === 'short' ? 0.6 : 1.6);
}

/** The inside of a hood, behind the neck. */
export function hatBack(p: Painter, look: Look) {
  if (look.hat === 'hood' || look.hat === 'coif' || look.hat === 'greathelm') p.flat(p.blob([30, 24, 46, 12, 62, 20, 66, 40, 64, 60, 56, 78, 42, 78, 31, 60, 28, 42]), ramp(look.hatColor ?? look.hair)[0]);
}

/** Hats, drawn last, over the hair. */
export function hat(p: Painter, look: Look, face: Mask, skin: Ramp) {
  const kind = look.hat ?? 'none';
  if (kind === 'none') return;
  const metal = kind === 'greathelm' || kind === 'helm' || kind === 'kettle';
  const c = ramp(look.hatColor ?? look.hair, metal ? 'metal' : 'cloth');
  const trim = ramp(look.accent ?? 0xe8c860, 'metal');
  const shade = (m: Line) => p.flat(p.blob(m), skin[1], 0.45, face);
  if (kind === 'wizard') {
    shade([28, 24, 66, 24, 65, 31.6, 50, 33.6, 32, 33]);
    p.fill(p.blob([8, 24, 18, 19.6, 34, 16.6, 50, 15.6, 68, 16.6, 83, 20.4, 88, 25.6, 76, 27, 60, 26, 48, 26.4, 32, 28.6, 18, 29.4, 9, 28]), c, { t: 2, round: 3 });
    p.flat(p.blob([14, 26.6, 34, 22, 52, 21, 72, 22.6, 82, 25.4, 70, 26.4, 52, 25.4, 30, 27.6]), c[1], 0.75);
    const cone = p.fill(p.blob([30, 20, 32.6, 9, 38, 0, 47, -4.6, 59, -4.4, 72, 1, 66, 2.6, 61.4, 7, 63, 13, 66.6, 20.4, 58, 22.4, 42, 23]), c, { round: 9, amp: 1.4 });
    comb(p, c, cone, [[60, 3.6, 52, 5, 44, 4], [62, 8, 54, 9, 47, 7], [38, 4, 37, 12, 38, 18]], 1, 0.7, 1.6);
    const band = p.fill(p.blob([29.6, 15, 42, 17.6, 56, 17.4, 65.4, 14.6, 67, 20, 58, 23, 42, 23.6, 28.8, 20.6]), trim, { round: 2, t: 2.6 });
    p.flat(p.stroke([30, 17.6, 43, 20, 56, 20, 66, 17], 0.9), trim[1], 0.5, band);
    p.fill(p.blob([50, 14.6, 56, 14.2, 57, 23, 50.6, 23.6], true), ramp(0xe8c860, 'metal'), { round: 1 });
    p.flat(p.blob([51.8, 16.6, 54.4, 16.4, 55, 21, 52.4, 21.4], true), c[1]);
  } else if (kind === 'bandana') {
    shade([30, 26, 64, 24, 63, 30, 48, 31.6, 34, 34]);
    for (const [l, t] of [[[31, 31, 22, 38, 17, 48], 2], [[31, 32, 25, 42, 25, 54], 2.6]] as [Line, number][]) p.fill(p.stroke(l, (u) => 4 + u * 3.4), c, { t, round: 2 });
    const m = p.fill(p.blob([32, 34, 27.6, 29, 28, 19, 35, 10, 46, 6, 57, 8, 64, 15, 65.6, 25, 60, 24.4, 50, 23.6, 40, 26]), c, { round: 8, amp: 1.4 });
    comb(p, c, m, [[33, 30, 42, 21, 54, 17, 64, 18], [31, 26, 40, 15, 52, 11], [34, 32, 46, 24, 58, 21.6]], 1, 0.7, 1.4);
    p.fill(p.oval(30.6, 31, 4, 4.4, 0.4), c, { round: 2 });
  } else if (kind === 'cap') {
    shade([30, 26, 64, 24, 63.6, 31, 48, 32.6, 34, 34]);
    const m = p.fill(p.blob([29, 24, 23.6, 18, 26, 9, 36, 3.6, 49, 2.4, 61, 4.6, 69.6, 11, 68, 20, 60, 21, 44, 21.6]), c, { round: 8, amp: 1.4 });
    comb(p, c, m, [[28, 19, 38, 14, 50, 13], [66, 17, 60, 12, 52, 10], [31, 9, 40, 7.6, 48, 9]], 1, 0.6, 1.4);
    p.fill(p.blob([29, 19.6, 40, 18, 54, 17.6, 66, 18, 66, 24, 56, 23.6, 42, 24.6, 30, 28]), c, { t: 2, round: 2 });
    p.fill(p.blob([44, 23.6, 56, 22, 67, 22.4, 71, 26.4, 62, 26.4, 52, 27, 45, 28]), c, { t: 1.8, round: 2 });
    p.fill(p.oval(55.6, 20.6, 2.2, 2.2), ramp(0xf0d070, 'metal'), { round: 1 });
  } else if (kind === 'kettle') {
    shade([28, 24, 66, 23, 65, 32, 50, 34, 32, 34]);
    const m = p.fill(p.blob([29, 21, 30, 11, 38, 4, 49, 1.6, 59, 4.6, 65.4, 12, 66, 20.6]), c, { round: 9, amp: 1.7 });
    p.flat(p.stroke([51, 2, 55.6, 10, 56.6, 20], 1.4), c[5], 0.7, m);
    p.flat(p.stroke([52.4, 2, 57, 10, 58, 20], 1), c[1], 0.6, m);
    p.fill(p.blob([15, 25.6, 26, 19.6, 40, 17.4, 56, 17, 70, 18.6, 80, 23, 78, 26, 66, 24.4, 52, 24.4, 36, 26, 24, 29]), c, { round: 3, amp: 1.7 });
    for (const [x, y] of [[33, 21.4], [43, 19.8], [54, 19.4], [65, 20]]) p.fill(p.oval(x, y, 1.2, 1.2), c, { round: 1, t: 4, edge: 0.6 });
    p.flat(p.stroke([35, 34, 38, 47, 46, 57.6], 1.5), 0x5a3c28, 0.95);
    p.flat(p.stroke([62, 33, 60.6, 46, 55, 57], 1.3), 0x5a3c28, 0.95);
  } else if (kind === 'helm') {
    shade([30, 27, 64, 25, 63, 32, 48, 34, 36, 36]);
    const plume = ramp(look.accent ?? look.clothes);
    const q = p.fill(p.blob([49, 9, 47, 3, 40, 0, 28, 2, 18, 9, 13, 20, 14, 32, 20, 26, 27, 18, 37, 12]), plume, { round: 4 });
    comb(p, plume, q, [[46, 7, 32, 7, 20, 16, 15, 28], [44, 4, 30, 5, 20, 12]], 1, 0.8, 1.2);
    const m = p.fill(p.blob([39.6, 54, 33, 52, 29.6, 44, 27, 32, 28.6, 18, 36, 9, 47, 5, 58, 7.6, 65, 15.6, 66.4, 27, 60, 25.6, 50, 25, 40, 28, 36.6, 33, 37.6, 44]), c, { round: 8, amp: 1.7 });
    p.flat(p.stroke([50, 5.4, 55.6, 14, 57.6, 25], 1.6), c[5], 0.8, m);
    p.flat(p.stroke([51.6, 5.4, 57.2, 14, 59.2, 25], 1), c[1], 0.7, m);
    p.fill(p.stroke([39.4, 53, 36.6, 44, 35.6, 33, 41, 28, 50, 25.2, 60, 25.6, 66, 27], 2.6), trim, { round: 1 });
  } else if (kind === 'greathelm') {
    // closed: only the eyes show, in the dark of the slit
    const slit = p.blob([34.6, 37.6, 44, 36.6, 55, 36.8, 65, 38, 65, 42.6, 55, 43, 44, 43, 34.6, 42.4]);
    p.flat(slit, 0x140c1c, 0.4);
    const m = p.without(p.blob([33, 62, 27.6, 48, 26, 32, 28, 17, 36, 7.6, 47, 4, 58, 6.6, 66, 15, 68, 30, 66.6, 47, 62, 60, 55, 66.4, 46, 66.6]), slit);
    p.fill(m, c, { round: 9, amp: 1.7, max: 5 });
    p.flat(p.stroke([51, 4.6, 57, 16, 58.6, 36], 1.8), c[5], 0.8, m);
    p.flat(p.stroke([53, 4.6, 59, 16, 60.4, 36], 1.1), c[1], 0.8, m);
    p.flat(p.stroke([58.4, 43.4, 57.4, 55, 55, 66], 1.8), c[5], 0.7, m);
    p.flat(p.stroke([60, 43.4, 59, 55, 56.6, 65], 1.1), c[1], 0.8, m);
    p.fill(p.stroke([28, 35.6, 44, 34.4, 56, 34.6, 67.4, 36], 2.6), c, { round: 1, t: 3.6 });
    p.fill(p.stroke([28.6, 44.6, 44, 45, 56, 45, 66.6, 44.4], 2.6), c, { round: 1, t: 2.6 });
    for (const [x, y] of [[41, 51], [46, 51.6], [51, 52], [43, 55.4], [48, 56], [52.6, 56], [46, 60], [50.6, 60.4], [62, 50.6], [61, 55]]) p.flat(p.oval(x, y, 0.9, 1), 0x1a1222, 1, m);
  } else if (kind === 'feather') {
    shade([30, 26, 64, 24, 63.6, 30, 48, 31.6, 34, 34]);
    const fe = ramp(0xf0ece0);
    const q = p.fill(p.blob([33, 17, 26, 9, 14, 3.6, 4, 4, 9, 10, 7.6, 15, 14, 18, 15, 22.6, 24, 23, 32, 23]), fe, { round: 3 });
    comb(p, fe, q, [[30, 19, 20, 11, 7, 5.4], [22, 14, 20, 19], [16, 10, 12, 14], [25, 15, 27, 11]], 1, 0.7, 1.1);
    const m = p.fill(p.blob([29.6, 27, 24, 21, 27, 11, 37, 4.6, 50, 3, 62, 7, 68.6, 15, 67, 23, 56, 21.6, 42, 22.6]), c, { round: 8, amp: 1.4 });
    comb(p, c, m, [[30, 19, 40, 12, 54, 10], [64, 18, 57, 11, 48, 8], [34, 10, 44, 7]], 1, 0.6, 1.4);
    p.fill(p.stroke([29.4, 25.6, 42, 21.4, 56, 20.6, 67, 21.6], 3.6), trim, { round: 1, t: 2.6 });
    p.fill(p.oval(33, 22, 3, 3), trim, { round: 2, t: 3.4 });
  } else if (kind === 'coif' || kind === 'hood') {
    const deep = kind === 'hood';
    shade([30, 24, 64, 22, 63.6, 29, 48, 31, 37, 37, 36, 48, 32, 50]);
    const m = p.without(
      p.blob(deep ? [42, 84, 30, 79, 24, 68, 23, 52, 21, 36, 23, 18, 32, 6, 46, 0.6, 58, 4, 66.6, 14, 69, 28, 67.6, 42, 67, 56, 68, 68, 62, 79, 54, 84] : [36, 74, 29, 62, 26.6, 46, 25.6, 32, 28, 18, 36, 9, 47, 5.6, 58, 8, 65, 16, 66, 30, 64.6, 48, 62, 66, 50, 74]),
      p.blob(deep ? [43, 90, 36, 66, 33, 50, 32, 36, 35.6, 24, 45, 16.6, 56, 16.6, 63.4, 24, 65, 38, 63, 52, 59.6, 66, 54, 90] : [41, 57, 36, 48, 34.6, 36, 38, 27, 47, 21.6, 57, 22, 63.6, 29, 63.4, 42, 61, 51, 56, 58.6, 48, 60]),
    );
    p.fill(m, c, { round: 6, amp: 1.4 });
    comb(p, c, m, deep ? [[27, 60, 26, 40, 28, 24, 36, 12], [31, 66, 30, 50, 29, 36], [40, 70, 34, 60], [61, 66, 65, 52]] : [[31, 58, 30, 40, 32, 26], [58, 68, 63, 54]], 1, 0.8, 1.6);
    if (deep) p.flat(p.inside(p.stroke([42, 84, 36, 66, 33, 50, 32, 36, 35.6, 24, 45, 16.6, 56, 16.6, 63.4, 24, 65, 38, 63, 52, 59.6, 66, 55, 84], 2.6), m), trim[3], 0.9);
  } else if (kind === 'circlet') {
    p.fill(p.stroke([29.4, 31, 36, 27, 47, 24.6, 57, 24.8, 64.4, 27.4], 2.6), trim, { round: 1 });
    p.fill(p.blob([51.6, 21, 55, 24.8, 52, 29.6, 48.6, 25], true), ramp(0x7a90c8, 'metal'), { round: 1 });
  } else if (kind === 'mask') {
    // a white water bird: smooth brow, feathers at the temple, a long bill. The eyes are left open.
    const m = p.without(
      p.blob([35, 41, 32, 34, 36, 27, 46, 24.6, 57, 25, 63.6, 29, 64.4, 38, 62, 45.4, 58, 47.4, 50, 48.4, 42, 48.6]),
      p.both(p.blob([38.4, 39.6, 41.6, 36.2, 46.4, 36, 49.6, 40.6, 45.6, 42.8, 41, 42.6]), p.blob([53.8, 40.4, 56, 36.4, 59.4, 36.4, 61, 39.4, 58.6, 42.4, 55.4, 42.4])),
    );
    p.fill(m, c, { round: 5, min: 2 });
    for (const l of [[36, 33, 27, 27, 19, 25.6], [35, 37, 25, 34, 18, 35], [36, 41, 28, 41.6, 22.6, 45]]) p.fill(p.stroke(l, taper(6)), c, { round: 2, min: 2 });
    comb(p, c, m, [[37, 30.6, 44, 28.6, 50, 31.4], [60, 29, 55, 31.4], [39, 46, 45, 46, 49, 44.6]], 1, 0.55, 1);
    p.flat(p.stroke([51.6, 26, 52.4, 32, 52.8, 37], 1.4), ramp(0x5a7484)[2], 0.8, m);
    const bill = p.fill(p.blob([50.6, 43, 54.4, 40.6, 58.6, 42.6, 64.4, 46.6, 71, 53, 75.6, 60, 68, 56, 60, 51, 52, 48.4]), trim, { round: 3, amp: 1.6 });
    p.flat(p.stroke([53, 47.4, 61, 49.6, 74, 59], 1), trim[0], 0.8, bill);
    p.flat(p.stroke([54.6, 42.4, 61, 45.6, 69.4, 53], 1.2), trim[5], 0.8, bill);
    p.flat(p.stroke([57.6, 45.4, 59.6, 46.6], 1), trim[0], 0.9, bill);
  }
}
