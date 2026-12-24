/** Horses and those who ride them, and two big beasts built the same way. The rider is an ordinary person (figure.ts) sitting down; the horse paints its parts between the rider's. */
import { cap, ell, Fig, poly, ramp, type Pt } from './charfig';
import { person, type Build, type Frame, type Pose } from './figure';
import type { Look } from './look';
import { lookFor } from './people';
import { mix, PixelCanvas, type RGB } from './pixel';

const RW = 120;
const RH = 104;
const K = 0.72;
/** longer than it is deep, so that the head and the tail stand clear of the rider */
const LONG = 1.18;

interface Horse {
  coat: RGB;
  mane: RGB;
  /** lower legs, if they are another colour */
  socks?: RGB;
  /** a white stripe down the face */
  blaze?: boolean;
  /** cloth over the back and flanks, and its hem */
  cloth?: RGB;
  hem?: RGB;
  /** a steel plate on the brow, with a plume */
  brow?: RGB;
  plume?: RGB;
  size: number;
  /** thickness of the body */
  stout?: number;
  bare?: boolean;
  drip?: boolean;
  /** not a horse at all */
  kind?: 'stag' | 'bull';
}
/** How the three kinds are put together: top of the head, nose and the root of the neck (forward, up), thickness of legs, neck and head, and how far the head drops to charge. */
const SHAPE = {
  horse: { poll: [16.8, 34.4], nose: [24.4, 25], root: [9.4, 22], crest: [12, 30], leg: 1, neck: 4.7, head: 4.1, muzzle: 2.7, low: 0 },
  stag: { poll: [15.6, 33.4], nose: [22.8, 28.2], root: [8.8, 21.6], crest: [12.6, 28], leg: 0.72, neck: 4.8, head: 3.1, muzzle: 1.8, low: 13 },
  bull: { poll: [15.4, 24.6], nose: [21.4, 15.4], root: [7.6, 21], crest: [12, 26], leg: 1.06, neck: 6.4, head: 4.7, muzzle: 3.5, low: 6 },
} as const;
interface Mounted {
  /** nobody rides it without these */
  look?: Look;
  build?: Build;
  horse: Horse;
  /** in place of living colours */
  pale?: RGB;
  /** size of the picture, where it needs a bigger one */
  w?: number;
  h?: number;
  /** rows of it below the middle of the tile, 10 unless its legs reach further forward */
  under?: number;
  /** world height of the head */
  tall: number;
}

/** How the horse goes in each frame: nose up, legs (forward and up), a bob. */
interface Gait {
  pitch: number;
  bob: number;
  on: number;
  /** near fore, far fore, near hind, far hind: forward, up */
  legs: [number, number][];
  nod: number;
  tail: number;
}
const STILL: Gait = { pitch: 0, bob: 0, on: 0, legs: [[0, 0], [0.6, 0], [0, 0], [-0.8, 0]], nod: 0, tail: 0 };
const REAR: Gait = { pitch: 0.42, bob: 1.5, on: -3, legs: [[5, 9], [7, 7], [2.6, 0], [0.6, 0]], nod: 1, tail: 1 };
function gait(k: Frame): Gait {
  const g = (o: Partial<Gait>): Gait => ({ ...STILL, ...o });
  switch (k) {
    case 'idle1': return g({ bob: -0.7, nod: -1.2, tail: 0.6 });
    case 'walk0': return g({ legs: [[5.4, 1], [-4.6, 0], [-4.6, 0], [4.6, 1]], pitch: 0.03, tail: 2, nod: -0.6 });
    case 'walk1': return g({ legs: [[1, 0], [0, 4.6], [0, 3.8], [1, 0]], bob: 1.2, tail: 3 });
    case 'walk2': return g({ legs: [[-4.6, 0], [5.4, 1], [4.6, 1], [-4.6, 0]], pitch: 0.03, tail: 2, nod: -0.6 });
    case 'walk3': return g({ legs: [[0, 4.6], [1, 0], [1, 0], [0, 3.8]], bob: 1.2, tail: 3 });
    case 'wind': return g({ pitch: 0.16, on: -4, legs: [[4, 6], [0, 0], [3, 0], [1, 0]], nod: 0.6, tail: 1, bob: -0.6 });
    case 'strike': return g({ on: 6, pitch: 0.05, legs: [[9, 5], [7, 7], [-8, 0.6], [-6, 0]], nod: -2, tail: 6, bob: 1 });
    case 'follow': return g({ on: 5, legs: [[4, 0], [6, 1.5], [-3, 0], [-5, 1]], nod: -1.4, tail: 4 });
    case 'cast1': case 'cheer': return REAR;
    case 'hurt': return g({ pitch: 0.2, on: -4, legs: [[4, 3], [2, 0], [2, 0], [4, 0]], nod: 3, tail: 2 });
    case 'guard': return g({ on: -1, legs: [[2, 0], [-1, 0], [1, 0], [-1, 0]], bob: -0.8, nod: -1.6 });
    default: return STILL;
  }
}

const REINS: Partial<Pose> = { hl: [-1.5, 7, -8.5] };
function hold(k: Frame, b: Build): Partial<Pose> {
  if (!b.weapon) {
    // both hands in the mane
    const both = (f: number, u: number): Partial<Pose> => ({ hr: [2.4, f, u], hl: [-2.4, f, u] });
    if (k === 'strike') return { ...both(8, -4), hr: [3, 11, -1], lean: 2.6 };
    if (k === 'cast1' || k === 'cheer') return { ...both(7, -6), hr: [6, 5, 8], lean: 0 };
    return { ...both(6.4, -7), lean: k === 'hurt' ? -1.5 : k === 'wind' ? 0.4 : 1.4 };
  }
  if (b.tool === 'lance')
    switch (k) {
      case 'wind': return { ...REINS, lean: -1, hr: [7.4, -1, -6], w: [-0.05, 0.86, 0.42] };
      case 'strike': return { ...REINS, lean: 3.4, hr: [6.6, 4, -6], w: [-0.08, 1, -0.02] };
      case 'follow': return { ...REINS, lean: 2.4, hr: [6.6, 2, -6], w: [-0.08, 1, -0.1] };
      case 'cast0': return { ...REINS, lean: 0.4, hr: [7, 4, -5], w: [0, 0.2, 1] };
      case 'cast1': case 'cheer': return { ...REINS, lean: 0.5, hr: [7.6, 2, 4], w: [0.1, 0.1, 1] };
      case 'hurt': return { ...REINS, lean: -3, hr: [9.4, -1, -6], w: [0.42, -0.3, 0.9] };
      case 'guard': return { ...REINS, lean: 0, hr: [6, 5, -5], w: [-0.5, 0.35, 0.8] };
      default: return { ...REINS, lean: k.startsWith('walk') ? 1.4 : 0.4, hr: [8.6, 1.4, -8], w: [0.13, 0.02, 1] };
    }
  switch (k) {
    case 'wind': return { ...REINS, lean: -0.6, hr: [8, -2, 6], w: [0.4, -0.5, 0.8] };
    case 'strike': return { ...REINS, lean: 3, hr: [6.4, 9, -6], w: [0.2, 1, -0.3] };
    case 'follow': return { ...REINS, lean: 2.4, hr: [8.6, 1, -10], w: [0.35, -0.5, -0.7] };
    case 'cast1': case 'cheer': return { ...REINS, lean: 0.5, hr: [7.4, 2, 9], w: [0.12, 0.1, 1] };
    case 'hurt': return { ...REINS, lean: -3 };
    case 'guard': return { ...REINS, lean: 0 };
    default: return { ...REINS, lean: k.startsWith('walk') ? 1.4 : 0.4, hr: [9.6, 1.4, -9], w: [0.8, 0.05, 0.72] };
  }
}

function draw(m: Mounted, k: Frame, back: boolean): { fig: Fig; head: Pt } {
  const f = new Fig(m.w ?? RW, m.h ?? RH, -1);
  const GY = f.h - (m.under ?? 10);
  const o = m.horse;
  const S = SHAPE[o.kind ?? 'horse'];
  const s = o.size;
  const g = gait(k);
  const d = back ? -1 : 1;
  const cx = f.w / 2 - 1;
  const thick = o.stout ?? 1;
  const P = (side: number, fwd: number, up: number, stiff = false): Pt => {
    const u = up + (stiff ? 0 : g.bob + (fwd + 9) * g.pitch);
    const q = fwd * LONG + (o.kind ? g.on / 2 : g.on) - (stiff ? 0 : (up - 16) * g.pitch * 0.5);
    return [cx + ((back ? side : -side) + q) * K * s, GY - u * s + (side + q * d) * K * 0.36 * s];
  };
  const coat = ramp(o.coat);
  const mane = ramp(o.mane);
  const hoof = ramp(0x3a3034);
  const drips = o.drip ? (x: number, y: number) => (Math.sin(x * 1.5) > 0.7 ? 1 : Math.sin(x * 0.9 + y * 0.2) < -0.8 ? -1 : 0) : undefined;
  const items: [number, () => void][] = [];
  const add = (z: number, fn: () => void) => items.push([z, fn]);
  const front = (z: number, b: number) => (back ? b : z);

  // legs: the far pair, then the near one, under the body
  const leg = (side: number, fwd: number, [lf, lu]: [number, number], z: number) =>
    add(z, () => {
      const fore = fwd > 0;
      const far = side < 0 ? -1 : 0;
      const a = P(side * 0.9, fwd, 15);
      const kn = P(side, fwd + lf * 0.55 + (fore ? 1.2 : -0.6) * (lu > 2 ? 2.4 : 1), 8 + lu * 0.8, !fore || g.pitch < 0.1);
      const ft = P(side, fwd + lf * (lu > 2 && fore ? 0.7 : 1) - (fore ? 0 : 0.6), 1.4 + lu, !fore || g.pitch < 0.1);
      f.paint(cap(a[0], a[1], (fore ? 3.2 : 3.9) * s * thick * (0.4 + 0.6 * S.leg), kn[0], kn[1], 2 * s * S.leg), coat, { d: far, fold: drips });
      f.paint(cap(kn[0], kn[1], 1.8 * s * S.leg, ft[0], ft[1] - 0.8 * s, 1.5 * s * S.leg), o.socks !== undefined ? ramp(o.socks) : coat, { d: far, fold: drips });
      f.paint(ell(ft[0] + 0.5 * s, ft[1] + 0.6 * s, 2.2 * s * (0.3 + 0.7 * S.leg), 1.6 * s), hoof, { d: far });
    });
  leg(-3.4, 8, g.legs[1], front(-12, -12.5));
  leg(-3.6, -9, g.legs[3], front(-12.5, -12));
  leg(3.4, 8, g.legs[0], front(-9.5, -10));
  leg(3.6, -9, g.legs[2], front(-10, -9.5));

  // the barrel, chest and rump
  add(-8, () => {
    const a = P(0, 8, 18);
    const b = P(0, -8, 18.4);
    if (!o.kind) return f.paint(cap(a[0], a[1], 6 * s * thick, b[0], b[1], 6.4 * s * thick), coat, { fold: drips && ((x, y) => (y > GY - 14 * s ? drips(x, y) : 0)) });
    // deep in the chest, tucked up behind, with a shoulder and a haunch
    const hair = (x: number, y: number) => (Math.sin(x * 0.9 + y * 0.55) + Math.sin(x * 0.37 - y * 0.8) > 1.62 ? -1 : 0);
    const stag = o.kind === 'stag';
    f.paint(cap(a[0], a[1] + (stag ? 1 : 0) * s, (stag ? 7 : 6.4) * s * thick, b[0], b[1] - (stag ? 1.4 : 0) * s, (stag ? 5.2 : 6) * s * thick), coat, { fold: hair });
    const [h, q] = [P(3.6, -9.4, 18.6), P(3.8, 7.6, 18.4)];
    f.paint(ell(h[0], h[1], 4.6 * s * thick, 5.8 * s * (0.5 + thick * 0.5)), coat, { fold: hair });
    if (!back) f.paint(ell(q[0], q[1], 4 * s * thick, 5.6 * s * (0.5 + thick * 0.5)), coat, { fold: hair });
  });
  if (o.cloth !== undefined)
    add(-7.6, () => {
      const c = ramp(o.cloth!);
      const hem = ramp(o.hem ?? 0xe0c060);
      const sway = k.startsWith('walk') || k === 'strike' ? -1.4 : 0;
      const low = 8.6;
      const fold = (x: number, y: number) => (Math.sin(x * 0.95 + y * 0.18) > 0.82 ? -1 : 0);
      // over the rump, the near flank and the shoulder, down to the knees
      const top: Pt[] = [P(0, -14.4, 19.5), P(0, -10, 24.6 + thick), P(0, 0, 23.8 + thick), P(0, 9, 24.4 + thick)];
      const side: Pt[] = [P(3, 14, 19), P(5.4, 13, low + 1), P(5.8, 5, low), P(6, -3, low + 0.6), P(5.6, -10 + sway, low), P(3.4, -15 + sway, low + 1.4)];
      f.paint(poly([...top, ...side], 0.75, -0.05), c, { fold });
      for (let i = 1; i + 1 < side.length; i++) for (const q of [0, 1]) f.line(side[i][0], side[i][1] - 1.4 + q * 0.9, side[i + 1][0], side[i + 1][1] - 1.4 + q * 0.9, hem, q ? 3 : 4);
      // a cross on the flank
      const [x, y] = P(6, -8.6, 15);
      for (const [i, j] of [[0, -2], [0, -1], [0, 0], [0, 1], [0, 2], [-1, -1], [1, -1]]) f.dot(x + i, y + j, hem, 4);
    });
  if (o.cloth !== undefined && !back)
    // the breast, over the root of the neck
    add(1.7, () => {
      const hem = ramp(o.hem ?? 0xe0c060);
      const br: Pt[] = [P(4.8, 8.4, 24), P(0, 11.6, 25.6), P(-4, 11.4, 23), P(-4.8, 13.6, 11.4), P(0, 15.2, 9.6), P(5.6, 12.6, 9.4), P(5.6, 8, 14)];
      f.paint(poly(br, 0.85), ramp(o.cloth!), { fold: (x, y) => (Math.sin(x * 0.95 + y * 0.18) > 0.82 ? -1 : 0) });
      for (const i of [3, 4]) for (const q of [0, 1]) f.line(br[i][0], br[i][1] - 1.4 + q * 0.9, br[i + 1][0], br[i + 1][1] - 1.4 + q * 0.9, hem, q ? 3 : 4);
      for (const i of [0, 1]) f.line(br[i][0], br[i][1], br[i + 1][0], br[i + 1][1], hem, 4);
    });
  if (!o.bare)
    add(-7, () => {
      // saddle, girth and stirrup strap
      const l = ramp(0x5a3622);
      const [a, b, c] = [P(1, -5.6, 26), P(1, 4.6, 26), P(4.6, 0, 21)];
      f.paint(poly([a, b, [c[0] + 3 * s, c[1]], [c[0] - 3.4 * s, c[1]]], 0.7), l);
      f.paint(cap(a[0], a[1], 1.6 * s, a[0] + 1, a[1] - 2 * s, 1.4 * s), l);
    });

  // tail
  add(back ? 2.6 : -11, () => {
    const a = P(0, -14, 21);
    if (o.kind === 'stag') {
      // a white scut
      const e = P(0, -17, k === 'strike' || k === 'hurt' ? 24 : 18.6);
      return f.paint(cap(a[0], a[1], 2.4 * s, e[0], e[1], 1.5 * s), mane);
    }
    if (o.kind === 'bull') {
      // a rope with a tuft, never quite still
      const [e, t] = [P(g.tail * 0.6, -17, 14 + g.tail * 0.4), P(g.tail * 1.2, -17.6 - g.tail * 0.6, 6.4 + g.tail)];
      f.paint(cap(a[0], a[1], 1.2 * s, e[0], e[1], 1 * s), coat);
      f.paint(cap(e[0], e[1], 1 * s, t[0], t[1], 0.9 * s), coat);
      return f.paint(cap(t[0], t[1], 1.6 * s, t[0] - 0.4, t[1] + 3 * s, 0.9 * s), mane);
    }
    const b = P(0, -17.4 - g.tail * 0.7, 16 + g.tail * 0.5);
    const c = P(0, -17 - g.tail * 1.5, 6 + g.tail * 1.1);
    const fold = (x: number, y: number) => (Math.sin(x * 1.7 + y * 0.3) > 0.6 ? -1 : 0);
    f.paint(cap(b[0], b[1], 2.7 * s, c[0], c[1], 1.3 * s), mane, { fold });
    f.paint(cap(a[0], a[1], 1.7 * s, b[0], b[1], 2.7 * s), mane, { fold });
  });

  // neck and head
  const drop = k === 'strike' ? S.low : k === 'wind' || k === 'guard' ? S.low * 0.6 : 0;
  const poll = P(0, S.poll[0] + drop * 0.45, S.poll[1] + g.nod - drop);
  const nose = P(0, S.nose[0] + Math.max(0, -g.nod) * 0.3 + drop * 0.1, S.nose[1] + g.nod * 1.9 - drop * 1.15);
  add(back ? -9 : 1.6, () => {
    const a = P(0, S.root[0], S.root[1]);
    const crest = P(0, S.crest[0], S.crest[1] + g.nod * 0.4 - drop * 0.5);
    if (back) {
      f.paint(cap(poll[0], poll[1], S.head * 0.74 * s, nose[0], nose[1], S.muzzle * 0.78 * s), coat, {});
      ears();
      horns(1);
      horns(-1);
    }
    f.paint(cap(a[0], a[1], S.neck * s * thick, poll[0], poll[1] + 1 * s, (o.kind === 'bull' ? 4.6 : 3) * s), coat, { fold: ruff });
    if (o.kind) return;
    // the mane stands along the crest and falls to the near side
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const x = (1 - t) * (1 - t) * (a[0] - 3 * s) + 2 * t * (1 - t) * (crest[0] - 2.6 * s) + t * t * (poll[0] - 0.6 * s);
      const y = (1 - t) * (1 - t) * (a[1] - 5 * s) + 2 * t * (1 - t) * (crest[1] - 1 * s) + t * t * (poll[1] - 3.4 * s);
      f.paint(cap(x, y, 1.9 * s, x - (1.6 + g.tail * 0.35) * s, y + 4.6 * s, 1 * s), mane, { d: i % 2 ? 0 : -1 });
    }
  });
  /** longer hair on the neck of a stag, folds of skin on a bull's */
  function ruff(x: number, y: number) {
    if (o.kind === 'stag') return Math.sin(x * 1.3 + y * 0.35) > 0.72 ? -1 : Math.sin(x * 0.9 - y * 0.5) > 0.86 ? 1 : 0;
    return o.kind === 'bull' && Math.sin(x * 1.1 - y * 0.25) > 0.86 ? -1 : 0;
  }
  function beastFace(along: (t: number, side: number) => Pt) {
    if (o.kind === 'bull') {
      // a curly forelock and a ring
      for (const [i, j] of [[-2, -2], [0.6, -2.8], [2.6, -1.6], [0, -0.4], [2.2, 0.8]]) f.paint(ell(poll[0] + i * s, poll[1] + j * s, 1.7 * s, 1.5 * s), mane);
      const [x, y] = along(1.24, 0.6);
      for (const [i, j, t] of [[-1, 0, 3], [-1, 1, 4], [0, 2, 5], [1, 2, 4], [2, 1, 3], [2, 0, 2]]) f.dot(x + i, y + j, ramp(0xe0b048, 'metal'), t);
    } else {
      const e = along(0.62, 1.4);
      f.dot(e[0], e[1], coat, 1);
    }
  }
  /** One horn or antler: e = -1 the one to the left of the picture. Behind the head comes the one further off. */
  function horns(e: number) {
    const bone = ramp(o.kind === 'stag' ? 0xb8a488 : 0xe4d8bc);
    if (o.kind === 'bull') {
      const x = poll[0] + e * 3.6 * s;
      const y = poll[1] - 2.4 * s;
      f.paint(cap(x, y, 1.9 * s, x + e * 4.4 * s, y - 0.8 * s, 1.5 * s), bone);
      f.paint(cap(x + e * 4.4 * s, y - 0.8 * s, 1.5 * s, x + e * 5.8 * s, y - 5.4 * s, 0.6 * s), bone, { soft: true });
      f.dot(x + e * 5.8 * s, y - 6 * s, ramp(0x4a3a34), 2);
      return;
    }
    if (o.kind !== 'stag') return;
    const moss = ramp(0x6a9a48);
    // they lean with the head: back when it is high, forward when it charges
    const lean = drop * 0.42 * (back ? 0.4 : 1) + (g.pitch > 0.3 ? -2 : 0);
    const at = (x: number, y: number): Pt => [poll[0] + (e * x + lean * (y / 9)) * s, poll[1] - (y * (1 - drop * 0.014) + 2) * s];
    const beam: Pt[] = [at(1.2, 0), at(4.4, 4), at(7.6, 8.6), at(8.4, 14), at(6.8, 19)];
    for (let i = 0; i + 1 < beam.length; i++) f.paint(cap(...beam[i], (1.35 - i * 0.18) * s, ...beam[i + 1], (1.17 - i * 0.18) * s), bone, { soft: i > 0, d: e > 0 ? -1 : 0 });
    for (const [i, x, y] of [[1, 1.6, 8.4], [1, 7.8, 3.6], [2, 12.4, 10.6], [2, 4.6, 13], [3, 12.6, 17.6], [3, 4.8, 17.4]]) f.paint(cap(...beam[i], 0.85 * s, ...at(x, y), 0.4 * s), bone, { soft: true, d: e > 0 ? -1 : 0 });
    // moss in the forks, hanging in threads
    for (const [i, r, n] of [[1, 1.7, 3], [2, 2, 5], [3, 1.5, 4]]) {
      const [x, y] = beam[i];
      f.paint(ell(x, y - 0.3 * s, r * s, r * 0.72 * s), moss, { fold: (a, b) => ((a * 7 + b * 3) % 4 === 0 ? 1 : 0) });
      f.line(x - e * 0.6 * s, y + s, x - e * 0.6 * s, y + n * s * 0.8, moss, 2);
      if (i > 1) f.line(x + e * s, y + s, x + e * s, y + n * s * 0.55, moss, 3);
    }
  }
  function ears() {
    if (o.kind) {
      // out to the sides, under the horns
      for (const e of [-1, 1]) f.paint(poly([[poll[0] + e * 2 * s, poll[1] - 1.6 * s], [poll[0] + e * 7 * s, poll[1] - (o.kind === 'stag' ? 3 : 0) * s], [poll[0] + e * 6 * s, poll[1] + 1.4 * s], [poll[0] + e * 2.4 * s, poll[1] + 1.2 * s]]), coat, { d: e > 0 ? -1 : 0 });
      return;
    }
    for (const e of [-1, 1]) f.paint(poly([[poll[0] + (e * 2 - 1.3) * s, poll[1] - 1.6 * s], [poll[0] + (e * 2.3 - 0.4) * s, poll[1] - 6.6 * s], [poll[0] + (e * 2 + 1.3) * s, poll[1] - 1.6 * s]]), coat, { d: e > 0 ? -1 : 0 });
  }
  if (!back)
    add(1.8, () => {
      ears();
      const leather = ramp(0x4a2c1e);
      f.paint(cap(poll[0], poll[1] + 0.6 * s, S.head * s, nose[0], nose[1], S.muzzle * s), coat, {});
      f.paint(ell(nose[0] + 0.5 * s, nose[1] + 0.6 * s, S.muzzle * 0.96 * s, S.muzzle * 0.85 * s), o.kind === 'bull' ? ramp(0xc89a80) : o.kind === 'stag' ? ramp(0x6a5a58) : coat, { d: o.kind ? 0 : -1, soft: true });
      const along = (t: number, side: number): Pt => {
        const [dx, dy] = [nose[0] - poll[0], nose[1] - poll[1]];
        const L = Math.hypot(dx, dy) || 1;
        return [poll[0] + dx * t - (dy / L) * side * s, poll[1] + dy * t + (dx / L) * side * s];
      };
      if (o.blaze) f.line(...along(0.15, -1.6), ...along(0.95, -0.8), ramp(0xf0ece4), 4);
      if (o.brow !== undefined) {
        const st = ramp(o.brow, 'metal');
        f.paint(poly([along(-0.28, -3), along(-0.1, 1.2), along(0.72, 0.6), along(0.8, -2.2), along(0.3, -4)], 0.9), st, { max: 5 });
        f.line(...along(0, -1), ...along(0.7, -0.8), st, 5);
      } else if (!o.bare) {
        f.line(...along(0.72, -2.4), ...along(0.78, 2.4), leather, 2);
        f.line(...along(0.05, 2.8), ...along(0.78, 2.2), leather, 1);
        f.line(...along(0.12, -3.6), ...along(0.05, 3), leather, 2);
      }
      if (o.kind) beastFace(along);
      const e = along(0.3, 1.1);
      f.px(e[0], e[1], k === 'hurt' ? 0x2a1a20 : 0x140c14);
      f.px(e[0] + 1, e[1], 0x140c14);
      if (k !== 'hurt') f.px(e[0], e[1] - 1, 0xe8e0d8);
      const n = along(1.02, 0.4);
      f.px(n[0] + 1, n[1], 0x140c14);
      if (o.kind) return horns(-1), horns(1);
      if (o.plume !== undefined) f.paint(poly([[poll[0] - 1, poll[1] - 3 * s], [poll[0] - 5 - g.tail * 0.5, poll[1] - 9 * s], [poll[0] - 1, poll[1] - 11 * s], [poll[0] + 2, poll[1] - 8 * s], [poll[0] + 1.6, poll[1] - 3 * s]]), ramp(o.plume), { fold: (x, y) => (Math.sin(x * 1.4 + y) > 0.6 ? -1 : 0) });
      else if (!o.bare || o.drip) f.paint(cap(poll[0] - 0.4 * s, poll[1] - 3 * s, 1.7 * s, poll[0] + 2.4 * s, poll[1] + 0.6 * s, 0.9 * s), mane);
    });
  else if (o.plume !== undefined) add(-9.4, () => f.paint(poly([[poll[0] - 1, poll[1] - 3 * s], [poll[0] - 5, poll[1] - 9 * s], [poll[0] - 1, poll[1] - 11 * s], [poll[0] + 2, poll[1] - 8 * s], [poll[0] + 1.6, poll[1] - 3 * s]]), ramp(o.plume!)));

  const seat = { f, at: P(0, -0.6, 25 + (thick - 1) * 6), items, pose: m.build ? hold(k, m.build) : {}, head: undefined as Pt | undefined };
  // reins, from the bit to the hand
  if (!o.bare && !back) add(5.2, () => {
    const h: Pt = [seat.at[0] + (1.5 + 8) * K, seat.at[1] - 3.4];
    const mid: Pt = [(h[0] + nose[0]) / 2, (h[1] + nose[1]) / 2 + 3];
    f.line(h[0], h[1], mid[0], mid[1], ramp(0x3a241a), 2);
    f.line(mid[0], mid[1], nose[0] - 1, nose[1], ramp(0x3a241a), 2);
  });
  if (m.look && m.build) person(m.look, m.build, k, back, seat);
  else for (const [, paint] of items.sort((a, b) => a[0] - b[0])) paint();
  return { fig: f, head: seat.head ?? poll };
}

const west = lookFor('westshield');
const east = lookFor('eastlance');
const corvin = lookFor('corvin2');
const child: Look = { hair: 0x2c5260, clothes: 0xe4f4f0, pants: 0xd8ece8, skin: 0xe4f2ee, boots: 0xc8e0dc, accent: 0x88b8b8 };

export const RIDERS: Record<string, Mounted> = {
  'mon:westrider': {
    look: { ...west[0], hatColor: 0xb0b8c4 }, build: { ...west[1], shield: undefined, weapon: 'spear', tool: 'lance', tabard: west[0].clothes, bulk: 1.06 },
    horse: { coat: 0x7a4628, mane: 0x2c1c1a, socks: 0x3a2420, blaze: true, cloth: west[0].clothes, hem: 0xf0d890, size: 1.1 },
    tall: 1.85,
  },
  'mon:eastrider': {
    look: east[0], build: { ...east[1], tool: 'lance', cape: 0x2c5a4c },
    horse: { coat: 0xb8b4ac, mane: 0x6a6a70, socks: 0x8a8888, cloth: east[0].clothes, hem: 0xe8d890, size: 1.1 },
    tall: 1.85,
  },
  'mon:corvin': {
    look: corvin[0], build: { ...corvin[1], bulk: 1.1, tall: 1.06 },
    horse: { coat: 0x34303c, mane: 0x1c1822, cloth: corvin[0].clothes, hem: 0xf0d080, brow: 0xc0c8d4, plume: 0xb02a34, size: 1.16 },
    tall: 1.9,
  },
  'mon:pony': {
    look: child, build: { hair: 'pigtails', fem: true, torso: 'gown', bulk: 0.74, tall: 0.72, size: 0.92 },
    horse: { coat: 0x9cc0c2, mane: 0x3e6a78, size: 0.86, stout: 1.1, bare: true, drip: true },
    pale: 0xb4dcd8,
    tall: 1.35,
  },
  'mon:stag': {
    horse: { kind: 'stag', coat: 0xe2e6e4, mane: 0xf8fafa, socks: 0xc8bcac, size: 1.62, stout: 0.9, bare: true },
    w: 168, h: 134, under: 16, tall: 2.3,
  },
  'mon:bull': {
    horse: { kind: 'bull', coat: 0x7a4a2c, mane: 0x4a2a1c, size: 1.46, stout: 1.4, bare: true },
    w: 140, h: 106, under: 16, tall: 1.6,
  },
};

export function mounted(id: string, k: Frame, back: boolean): { canvas: PixelCanvas; glow?: PixelCanvas; head: Pt } {
  const m = RIDERS[id];
  const { fig, head } = draw(m, k, back);
  const canvas = fig.render();
  if (m.pale === undefined) return { canvas, head };
  // drowned: every colour is drawn toward one, the hooves run into water, and all of it shines a little
  const glow = new PixelCanvas(canvas.w, canvas.h);
  const GY = canvas.h - (m.under ?? 10);
  for (let y = 0; y < canvas.h; y++)
    for (let x = 0; x < canvas.w; x++) {
      const c = canvas.get(x, y);
      if (c === null) continue;
      const l = (((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11) / 255;
      const q = mix(mix(c, mix(0x16384a, 0xdcfcf4, l), 0.62), 0x5a8088, Math.max(0, (y - GY + 7) / 14));
      canvas.px(x, y, q);
      glow.px(x, y, mix(0x000000, q, 0.5));
    }
  // lights where the eyes were
  if (!back && k !== 'hurt') {
    const [hx, hy] = [Math.round(head[0]) + 2, Math.round(head[1])];
    for (const i of [-4, -3, 2]) canvas.px(hx + i, hy, 0x10242c), canvas.px(hx + i, hy + 1, 0x10242c);
    for (const i of [-3, 2]) for (const c of [canvas, glow]) c.px(hx + i, hy + 1, 0x9cfff4);
  }
  return { canvas, glow, head };
}
