/** Horses and those who ride them. The rider is an ordinary person (figure.ts) sitting down; the horse paints its parts between the rider's. */
import { cap, ell, Fig, poly, ramp, type Pt } from './charfig';
import { person, type Build, type Frame, type Pose } from './figure';
import type { Look } from './look';
import { lookFor } from './people';
import { mix, PixelCanvas, type RGB } from './pixel';

export const RW = 120;
export const RH = 104;
const GY = RH - 10;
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
}
interface Mounted {
  look: Look;
  build: Build;
  horse: Horse;
  /** in place of living colours */
  pale?: RGB;
  /** world height of the rider's head */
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
  const f = new Fig(RW, RH, -1);
  const o = m.horse;
  const s = o.size;
  const g = gait(k);
  const d = back ? -1 : 1;
  const cx = RW / 2 - 4;
  const thick = o.stout ?? 1;
  const P = (side: number, fwd: number, up: number, stiff = false): Pt => {
    const u = up + (stiff ? 0 : g.bob + (fwd + 9) * g.pitch);
    const q = fwd * LONG + g.on - (stiff ? 0 : (up - 16) * g.pitch * 0.5);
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
      f.paint(cap(a[0], a[1], (fore ? 3.2 : 3.9) * s * thick, kn[0], kn[1], 2 * s), coat, { d: far, fold: drips });
      f.paint(cap(kn[0], kn[1], 1.8 * s, ft[0], ft[1] - 0.8 * s, 1.5 * s), o.socks !== undefined ? ramp(o.socks) : coat, { d: far, fold: drips });
      f.paint(ell(ft[0] + 0.5 * s, ft[1] + 0.6 * s, 2.2 * s, 1.6 * s), hoof, { d: far });
    });
  leg(-3.4, 8, g.legs[1], front(-12, -12.5));
  leg(-3.6, -9, g.legs[3], front(-12.5, -12));
  leg(3.4, 8, g.legs[0], front(-9.5, -10));
  leg(3.6, -9, g.legs[2], front(-10, -9.5));

  // the barrel, chest and rump
  add(-8, () => {
    const a = P(0, 8, 18);
    const b = P(0, -8, 18.4);
    f.paint(cap(a[0], a[1], 6 * s * thick, b[0], b[1], 6.4 * s * thick), coat, { fold: drips && ((x, y) => (y > GY - 14 * s ? drips(x, y) : 0)) });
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
    const b = P(0, -17.4 - g.tail * 0.7, 16 + g.tail * 0.5);
    const c = P(0, -17 - g.tail * 1.5, 6 + g.tail * 1.1);
    const fold = (x: number, y: number) => (Math.sin(x * 1.7 + y * 0.3) > 0.6 ? -1 : 0);
    f.paint(cap(b[0], b[1], 2.7 * s, c[0], c[1], 1.3 * s), mane, { fold });
    f.paint(cap(a[0], a[1], 1.7 * s, b[0], b[1], 2.7 * s), mane, { fold });
  });

  // neck and head
  const poll = P(0, 16.8, 34.4 + g.nod);
  const nose = P(0, 24.4 + Math.max(0, -g.nod) * 0.3, 25 + g.nod * 1.9);
  add(back ? -9 : 1.6, () => {
    const a = P(0, 9.4, 22);
    const crest = P(0, 12, 30 + g.nod * 0.4);
    if (back) {
      f.paint(cap(poll[0], poll[1], 3 * s, nose[0], nose[1], 2.1 * s), coat, {});
      ears();
    }
    f.paint(cap(a[0], a[1], 4.7 * s * thick, poll[0], poll[1] + 1 * s, 3 * s), coat);
    // the mane stands along the crest and falls to the near side
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const x = (1 - t) * (1 - t) * (a[0] - 3 * s) + 2 * t * (1 - t) * (crest[0] - 2.6 * s) + t * t * (poll[0] - 0.6 * s);
      const y = (1 - t) * (1 - t) * (a[1] - 5 * s) + 2 * t * (1 - t) * (crest[1] - 1 * s) + t * t * (poll[1] - 3.4 * s);
      f.paint(cap(x, y, 1.9 * s, x - (1.6 + g.tail * 0.35) * s, y + 4.6 * s, 1 * s), mane, { d: i % 2 ? 0 : -1 });
    }
  });
  function ears() {
    for (const e of [-1, 1]) f.paint(poly([[poll[0] + (e * 2 - 1.3) * s, poll[1] - 1.6 * s], [poll[0] + (e * 2.3 - 0.4) * s, poll[1] - 6.6 * s], [poll[0] + (e * 2 + 1.3) * s, poll[1] - 1.6 * s]]), coat, { d: e > 0 ? -1 : 0 });
  }
  if (!back)
    add(1.8, () => {
      ears();
      const leather = ramp(0x4a2c1e);
      f.paint(cap(poll[0], poll[1] + 0.6 * s, 4.1 * s, nose[0], nose[1], 2.7 * s), coat, {});
      f.paint(ell(nose[0] + 0.5 * s, nose[1] + 0.6 * s, 2.6 * s, 2.3 * s), coat, { d: -1, soft: true });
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
      const e = along(0.3, 1.1);
      f.px(e[0], e[1], k === 'hurt' ? 0x2a1a20 : 0x140c14);
      f.px(e[0] + 1, e[1], 0x140c14);
      if (k !== 'hurt') f.px(e[0], e[1] - 1, 0xe8e0d8);
      const n = along(1.02, 0.4);
      f.px(n[0] + 1, n[1], 0x140c14);
      if (o.plume !== undefined) f.paint(poly([[poll[0] - 1, poll[1] - 3 * s], [poll[0] - 5 - g.tail * 0.5, poll[1] - 9 * s], [poll[0] - 1, poll[1] - 11 * s], [poll[0] + 2, poll[1] - 8 * s], [poll[0] + 1.6, poll[1] - 3 * s]]), ramp(o.plume), { fold: (x, y) => (Math.sin(x * 1.4 + y) > 0.6 ? -1 : 0) });
      else if (!o.bare || o.drip) f.paint(cap(poll[0] - 0.4 * s, poll[1] - 3 * s, 1.7 * s, poll[0] + 2.4 * s, poll[1] + 0.6 * s, 0.9 * s), mane);
    });
  else if (o.plume !== undefined) add(-9.4, () => f.paint(poly([[poll[0] - 1, poll[1] - 3 * s], [poll[0] - 5, poll[1] - 9 * s], [poll[0] - 1, poll[1] - 11 * s], [poll[0] + 2, poll[1] - 8 * s], [poll[0] + 1.6, poll[1] - 3 * s]]), ramp(o.plume!)));

  const seat = { f, at: P(0, -0.6, 25 + (thick - 1) * 6), items, pose: hold(k, m.build), head: undefined as Pt | undefined };
  // reins, from the bit to the hand
  if (!o.bare && !back) add(5.2, () => {
    const h: Pt = [seat.at[0] + (1.5 + 8) * K, seat.at[1] - 3.4];
    const mid: Pt = [(h[0] + nose[0]) / 2, (h[1] + nose[1]) / 2 + 3];
    f.line(h[0], h[1], mid[0], mid[1], ramp(0x3a241a), 2);
    f.line(mid[0], mid[1], nose[0] - 1, nose[1], ramp(0x3a241a), 2);
  });
  person(m.look, m.build, k, back, seat);
  return { fig: f, head: seat.head ?? seat.at };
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
};

export function mounted(id: string, k: Frame, back: boolean): { canvas: PixelCanvas; glow?: PixelCanvas; head: Pt } {
  const m = RIDERS[id];
  const { fig, head } = draw(m, k, back);
  const canvas = fig.render();
  if (m.pale === undefined) return { canvas, head };
  // drowned: every colour is drawn toward one, the hooves run into water, and all of it shines a little
  const glow = new PixelCanvas(RW, RH);
  for (let y = 0; y < RH; y++)
    for (let x = 0; x < RW; x++) {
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
