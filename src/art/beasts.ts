/** Everything that isn't a person: the marsh's animals and what comes out of the river, front and back like the people. */
import { cap, ell, Fig, poly, ramp, type Pt } from './charfig';
import { FRAMES, type Frame } from './figure';
import { PixelCanvas, type RGB } from './pixel';
import { mounted, RIDERS } from './riders';

/** Everything drawn here, for contact sheets and checks. */
export const allBeasts = () => [...Object.keys(MAKE), ...Object.keys(RIDERS)];
export const isBeast = (look: string) => look.startsWith('mon:') || look.startsWith('thing:');

const W = 84;
const H = 76;
const GY = H - 10;
const K = 0.72;

interface Out {
  frames: PixelCanvas[];
  glow?: PixelCanvas[];
  ppu: number;
  foot: number;
  tall: number;
  /** what a small picture shows: left, top and width */
  face?: [number, number, number];
}

/** A four-legged one: long axis forward. */
function quad(k: Frame, back: boolean, o: { fur: RGB; belly: RGB; eye: RGB; size: number; mane?: RGB; tusk?: boolean; thick: number; /** a war dog: hanging ears, blunt muzzle, a spiked collar and a cloth of this colour */ coat?: RGB }): Fig {
  const f = new Fig(W, H, -1);
  const d = back ? -1 : 1;
  const s = o.size;
  const cx = W / 2 - 1;
  const lunge = k === 'strike' ? 5 : k === 'wind' ? -3 : k === 'hurt' ? -3 : 0;
  const crouch = k === 'wind' ? 2.5 : k === 'idle1' ? 0.7 : k === 'guard' ? 2 : 0;
  const P = (side: number, fwd: number, up: number): Pt => {
    const dep = (side + fwd * d) * K;
    return [cx + ((back ? side : -side) * K + (fwd + lunge) * K) * s, GY - up * s + dep * 0.36 * s];
  };
  const D = (side: number, fwd: number) => (side + fwd * d) * K;
  const fur = ramp(o.fur);
  const pale = ramp(o.belly);
  const strands = (x: number, y: number) => (Math.sin(x * 1.3 + y * 0.9) > 0.86 ? -1 : Math.sin(x * 0.9 - y * 1.4) > 0.9 ? 1 : 0);
  const items: [number, () => void][] = [];
  const leg = (side: number, fwd: number, swing: number, up: number) => {
    const a = P(side, fwd, 12 - crouch);
    const m = P(side, fwd + swing * 0.4 - 1, 6 - crouch * 0.4);
    const b = P(side, fwd + swing, 1.2 + up);
    items.push([D(side, fwd) - 1, () => {
      const far = side * K < 0 ? -1 : 0;
      f.paint(cap(a[0], a[1], 3.2 * s, m[0], m[1], 2 * s), fur, { d: far });
      f.paint(cap(m[0], m[1], 1.9 * s, b[0], b[1], 1.5 * s), fur, { d: far });
      f.paint(ell(b[0] + 1, b[1] + 0.3, 2 * s, 1.3 * s), fur, { d: far - 1 });
    }]);
  };
  const w = k === 'walk0' ? 4 : k === 'walk2' ? -4 : 0;
  const u = k === 'walk1' || k === 'walk3' ? 2 : 0;
  const st = k === 'strike' ? 5 : 0;
  leg(3.4, 8, w + st, k === 'walk1' ? u : st ? 3 : 0);
  leg(-3.4, 8, -w + st, k === 'walk3' ? u : st ? 4 : 0);
  leg(3.6, -8, -w - st * 0.5, k === 'walk3' ? u : 0);
  leg(-3.6, -8, w - st * 0.5, k === 'walk1' ? u : 0);
  items.push([0, () => {
    const a = P(0, 7.5, 14.5 - crouch * 1.3 + (st ? 2 : 0));
    const b = P(0, -7.5, 14 - crouch * 0.4);
    f.paint(cap(a[0], a[1], 6 * s * o.thick, b[0], b[1], 5.2 * s * o.thick), fur, { fold: strands });
    if (o.coat !== undefined) {
      const c = ramp(o.coat);
      const hem = ramp(0xf0d890);
      const q: Pt[] = [P(0, -7, 20.4 - crouch * 0.6), P(0, 6, 20.8 - crouch * 1.2), P(4.6, 6.4, 15 - crouch), P(4.8, 5, 9.6 - crouch * 0.6), P(4.8, -6, 9.4), P(4.4, -8, 15)];
      f.paint(poly(q, 0.75), c, { fold: (x, y) => (Math.sin(x * 0.9 + y * 0.2) > 0.86 ? -1 : 0) });
      f.line(q[3][0], q[3][1] - 1, q[4][0], q[4][1] - 1, hem, 4);
    }
    if (!back) f.paint(ell(a[0] - 1, a[1] + 3 * s, 3.4 * s, 3 * s), pale, { soft: true });
    if (o.mane !== undefined) for (let i = -8; i < 9; i += 2) { const q = P(0, i, 19 * (0.92 + o.thick * 0.06) - crouch); f.paint(poly([[q[0] - 2.4 * s, q[1] + 3 * s], [q[0] - 1.6 * s, q[1] - 3 * s], [q[0] + 2 * s, q[1] + 3 * s]]), ramp(o.mane!)); }
  }]);
  // tail
  items.push([D(0, -14), () => {
    const a = P(0, -11, 15 - crouch);
    const b = o.tusk ? P(1, -14, 12) : P(0, -19, k === 'strike' ? 18 : 9);
    f.paint(cap(a[0], a[1], (o.tusk ? 1 : 2.4) * s, b[0], b[1], (o.tusk ? 0.8 : 1.4) * s), fur, { fold: strands });
  }]);
  // head
  items.push([D(0, 13) + 1.5, () => {
    const low = k === 'wind' ? 4 : k === 'cast1' || k === 'cheer' ? -5 : k === 'hurt' ? 2 : 0;
    const [hx, hy] = P(0, 13.5, (o.tusk ? 14.5 : 19) - crouch - low);
    if (o.coat !== undefined) {
      const [cx0, cy0] = P(0, 10.4, 16.4 - crouch - low * 0.5);
      f.paint(cap(cx0 - 3.6 * s, cy0 - 1.6 * s, 1.9 * s, cx0 + 2.6 * s, cy0 + 2.6 * s, 1.9 * s), ramp(0x7a1c26));
      for (const t of [0, 0.35, 0.7, 1]) f.px(cx0 + (-3.6 + 6.2 * t) * s, cy0 + (-2 + 4.2 * t) * s, 0xe8ecf4);
    } else for (const e of [-1, 1]) f.paint(poly([[hx + e * 4.6 * s - 1.6 * s, hy - 2.4 * s], [hx + e * 5.2 * s, hy - 8.6 * s], [hx + e * 4.4 * s + 2 * s, hy - 1.8 * s]]), fur, { d: e > 0 ? -1 : 0 });
    f.paint(ell(hx, hy, 6 * s, 5.4 * s), fur, { fold: strands });
    const flop = () => { for (const e of [-1, 1]) f.paint(poly([[hx + e * 3 * s, hy - 4.4 * s], [hx + e * 6.6 * s, hy - 4 * s], [hx + e * 7.4 * s, hy + 1.6 * s], [hx + e * 4.8 * s, hy + 0.4 * s]]), fur, { d: -1 }); };
    if (back) return o.coat !== undefined ? flop() : undefined;
    const up = k === 'cast1' || k === 'cheer' ? -4 : 0;
    const [mx, my] = [hx + 4.6 * s, hy + (2.6 + up) * s];
    f.paint(cap(hx + 1.6 * s, hy + 1.4 * s, 3.4 * s, mx, my, 2.3 * s), pale, {});
    f.paint(ell(mx + 1.6 * s, my - 0.8 * s, 1.4 * s, 1.1 * s), ramp(0x241c24));
    if (o.coat !== undefined) flop();
    if (k === 'strike' || k === 'cast1') f.paint(cap(hx + 2 * s, hy + 4.6 * s, 1.6 * s, mx, my + 3.4 * s, 1.2 * s), ramp(0x8a3038)), f.px(mx, my + 1.8 * s, 0xf8f4e8), f.px(mx - 2, my + 1.8 * s, 0xf8f4e8);
    if (o.tusk) for (const e of [0, 1]) f.paint(cap(hx + (3 + e * 2.4) * s, hy + 4.2 * s, 1, hx + (4.6 + e * 2.6) * s, hy + 0.6 * s, 0.7), ramp(0xf0e8d0));
    for (const e of [-1.6, 2.6]) f.px(hx + e * s, hy - 0.8 * s, k === 'hurt' ? 0x1a1018 : o.eye), f.px(hx + e * s + 1, hy - 0.8 * s, 0x1a1018);
  }]);
  items.sort((a, b) => a[0] - b[0]);
  for (const [, g] of items) g();
  return f;
}

/** A drowned shape: long, pale, hardly a face. */
function sallow(k: Frame, back: boolean, o: { tall: number; bulk: number; arm: number; coat?: RGB; tone: RGB; /** what is left of a uniform: a sash and shoulder boards of this colour, and a soldier's cap */ sash?: RGB; /** a hat with a wide brim */ hat?: RGB; /** a scarf */ scarf?: RGB }): Fig {
  const f = new Fig(W, H, -1);
  const cx = W / 2;
  const skin = ramp(o.tone);
  const wet = ramp(0x5a8088);
  const lean = k === 'strike' ? 5 : k === 'wind' ? -2 : k === 'hurt' ? -4 : k.startsWith('walk') ? 2 : 1;
  const bob = k === 'idle1' || k === 'walk1' || k === 'walk3' ? 1 : 0;
  const t = o.tall;
  const top = GY - 34 * t + bob;
  const drip = (x: number, y: number) => (Math.sin(x * 1.5) > 0.7 ? 1 : Math.sin(x * 0.9 + y * 0.2) < -0.8 ? -1 : 0);
  // a trailing foot of water instead of legs
  const cl = o.coat !== undefined ? ramp(o.coat) : skin;
  const sway = k === 'walk0' ? 2 : k === 'walk2' ? -2 : 0;
  f.paint(poly([[cx - 5 * o.bulk, GY - 14 * t], [cx + 5 * o.bulk, GY - 14 * t], [cx + 7 * o.bulk + sway, GY + 1], [cx + 2, GY - 1], [cx - 1 + sway, GY + 3], [cx - 7 * o.bulk + sway, GY]]), cl, { fold: drip });
  f.paint(ell(cx + sway * 0.5, GY + 0.6, 9.5 * o.bulk, 2.6), wet, { d: -1 });
  const reach = (s: number, d: number) => {
    const S: Pt = [cx + lean * 0.7 + s * 5 * o.bulk, top + 12 * t];
    const up = k === 'cast1' || k === 'cheer' ? -16 : k === 'cast0' ? -4 : k === 'strike' ? 4 : k === 'wind' ? -6 : 13 * t;
    const E: Pt = [cx + (k === 'strike' ? 22 * o.arm : s * 8 * o.arm + (k === 'wind' ? -6 : 3)), top + 12 * t + up * (k === 'strike' ? 1 : o.arm)];
    const M: Pt = [(S[0] + E[0]) / 2 + s * 2.4, (S[1] + E[1]) / 2 + 1];
    f.paint(cap(...S, 2.6 * o.bulk, ...M, 2 * o.bulk), cl, { d });
    f.paint(cap(...M, 1.9 * o.bulk, ...E, 1.4), o.coat !== undefined ? cl : skin, { d });
    f.paint(ell(...E, 1.9, 1.9), skin, { d });
    for (const q of [-1.6, 0, 1.6]) f.paint(cap(E[0], E[1], 0.7, E[0] + (k === 'strike' ? 4 : q), E[1] + (k === 'strike' ? q : 4), 0.5), skin, { d, soft: true });
  };
  reach(back ? -1 : 1, -1);
  f.paint(poly([[cx - 5.6 * o.bulk + lean * 0.7, top + 10 * t], [cx + 5.6 * o.bulk + lean * 0.7, top + 10 * t], [cx + 5 * o.bulk, GY - 13 * t], [cx - 5 * o.bulk, GY - 13 * t]]), cl, { fold: drip });
  if (o.coat !== undefined && !back) {
    // buttoned one hole wrong
    if (o.sash === undefined) for (let i = 0; i < 4; i++) f.px(cx + 1 + lean * 0.5 + (i % 2), top + (14 + i * 4) * t, 0xd8c080);
    for (let y = 0; y < 16 * t; y++) f.dot(cx + 2.6 + lean * 0.4, top + 11 * t + y, cl, 0);
  }
  if (o.sash !== undefined) {
    const c = ramp(o.sash);
    const [l, r] = [cx - 5.4 * o.bulk + lean * 0.6, cx + 5 * o.bulk + lean * 0.4];
    f.paint(poly(back ? [[r - 3, top + 10 * t], [r, top + 11 * t], [l + 2.6, GY - 14 * t], [l, GY - 16 * t]] : [[l, top + 11 * t], [l + 3, top + 10 * t], [r, GY - 16 * t], [r - 2.6, GY - 14 * t]]), c, { soft: true });
    f.paint(poly([[cx - 5.2 * o.bulk, GY - 16 * t], [cx + 5.2 * o.bulk, GY - 16 * t], [cx + 5.2 * o.bulk, GY - 14 * t], [cx - 5.2 * o.bulk, GY - 14 * t]]), ramp(0x3a2c24), { soft: true });
  }
  reach(back ? 1 : -1, 0);
  if (o.sash !== undefined) for (const s of [-1, 1]) f.paint(ell(cx + lean * 0.7 + s * 5.4 * o.bulk, top + 11 * t, 3.4, 1.8), ramp(o.sash), { soft: true });
  const [hx, hy] = [cx + lean + (back ? 0 : 1), top + 5 * t];
  f.paint(cap(cx + lean * 0.8, top + 12 * t, 2.2, hx, hy, 2), skin, { d: -1 });
  f.paint(ell(hx, hy, 4.8 * o.bulk, 5.8 * o.bulk), skin, { fold: drip });
  // wet hair
  f.paint(poly([[hx - 5.4 * o.bulk, hy + (back ? 5 : 1)], [hx - 5 * o.bulk, hy - 5], [hx, hy - 7 * o.bulk], [hx + 5 * o.bulk, hy - 5], [hx + 5.4 * o.bulk, hy + (back ? 6 : 1)], [hx + 3, hy + (back ? 8 : -2)], [hx, hy + (back ? 6 : -3)], [hx - 3, hy + (back ? 8 : -1)]]), ramp(0x3a5058), { fold: drip });
  if (o.scarf !== undefined) {
    const c = ramp(o.scarf);
    f.paint(ell(cx + lean * 0.9, top + 10.6 * t, 5 * o.bulk, 2.6), c, { fold: drip });
    f.paint(poly([[hx - 4, top + 11 * t], [hx - 0.6, top + 11 * t], [hx - 1.6, top + 20 * t], [hx - 4.6, top + 19 * t]]), c, { fold: drip });
  }
  if (o.sash !== undefined) {
    // a soldier's cap, still on straight
    const c = ramp(o.coat!);
    f.paint(poly([[hx - 5.6 * o.bulk, hy - 3.4], [hx - 4.4 * o.bulk, hy - 6.8 * o.bulk], [hx + 4.8 * o.bulk, hy - 7.4 * o.bulk], [hx + 5.6 * o.bulk, hy - 3.4]]), c, { fold: drip });
    f.paint(cap(hx - 5.4 * o.bulk, hy - 3.6, 0.9, hx + (back ? 5.4 : 7.6) * o.bulk, hy - 3.2, 0.9), ramp(o.sash), { soft: true });
  }
  if (o.hat !== undefined) {
    const c = ramp(o.hat);
    f.paint(poly([[hx - 4.6 * o.bulk, hy - 4], [hx - 4 * o.bulk, hy - 11 * o.bulk], [hx - 1, hy - 10 * o.bulk], [hx + 3.6 * o.bulk, hy - 11.4 * o.bulk], [hx + 4.6 * o.bulk, hy - 4]]), c, { fold: drip });
    f.paint(ell(hx + 0.4, hy - 3.6, 9.4 * o.bulk, 2), c, { fold: drip });
    f.paint(cap(hx - 4.4 * o.bulk, hy - 5.6, 0.7, hx + 4.4 * o.bulk, hy - 5.6, 0.7), ramp(0x8a7040), { soft: true });
  }
  if (!back) {
    for (const e of [-1.4, 2.4]) f.px(hx + e, hy, 0x10242c), f.px(hx + e, hy + 1, 0x10242c), f.px(hx + e, hy - 0, 0x1a3844);
    for (const e of [-1.4, 2.4]) f.light(hx + e, hy, 0x90f0e8, 0.75);
    if (k === 'strike' || k === 'cast1') f.px(hx + 0.6, hy + 3.4, 0x10242c), f.px(hx + 0.6, hy + 4.4, 0x10242c);
  }
  return f;
}

const MAKE: Record<string, { draw: (k: Frame, back: boolean) => Fig; ppu: number; tall: number }> = {
  'mon:wolf': { draw: (k, b) => quad(k, b, { fur: 0x6a7078, belly: 0xb4b0a8, eye: 0xf0d050, size: 0.95, thick: 0.92 }), ppu: 41, tall: 1.05 },
  'mon:alpha': { draw: (k, b) => quad(k, b, { fur: 0x9a9c9c, belly: 0xdcd8d0, eye: 0xf08040, size: 1.22, mane: 0xc4c4c0, thick: 1.02 }), ppu: 41, tall: 1.3 },
  'mon:boar': { draw: (k, b) => quad(k, b, { fur: 0x6a4a38, belly: 0x8a6a54, eye: 0xf06040, size: 1.05, mane: 0x3a5a34, tusk: true, thick: 1.28 }), ppu: 41, tall: 1.1 },
  'mon:hound': { draw: (k, b) => quad(k, b, { fur: 0x8a6240, belly: 0x3a2a28, eye: 0xf0c860, size: 1.1, thick: 0.98, coat: 0x9c3038 }), ppu: 41, tall: 1.1 },
  'mon:sallow': { draw: (k, b) => sallow(k, b, { tall: 1, bulk: 1, arm: 1, tone: 0xa8ccc8 }), ppu: 40, tall: 1.4 },
  'mon:sallowtall': { draw: (k, b) => sallow(k, b, { tall: 1.42, bulk: 1.05, arm: 1.5, tone: 0x9cc0c4 }), ppu: 38, tall: 1.8 },
  'mon:sallowsmall': { draw: (k, b) => sallow(k, b, { tall: 0.7, bulk: 0.8, arm: 0.8, tone: 0xc0dcd4 }), ppu: 42, tall: 1.05 },
  'mon:coat': { draw: (k, b) => sallow(k, b, { tall: 1.36, bulk: 1.3, arm: 1.3, tone: 0x9cc0c4, coat: 0x4a4a42 }), ppu: 35, tall: 2 },
  'mon:sergeant': { draw: (k, b) => sallow(k, b, { tall: 1.3, bulk: 1.36, arm: 1.15, tone: 0x98bcc4, coat: 0x5a3038, sash: 0x9c8a5c }), ppu: 35, tall: 2 },
  'mon:passenger': { draw: (k, b) => sallow(k, b, { tall: 1.42, bulk: 1.12, arm: 1.35, tone: 0xa8c4cc, coat: 0x2c3450, hat: 0x3a3440, scarf: 0x9a9468 }), ppu: 35, tall: 2.1 },
  /** once it has taken off its hat */
  'mon:passenger2': { draw: (k, b) => sallow(k, b, { tall: 1.42, bulk: 1.12, arm: 1.35, tone: 0xa8c4cc, coat: 0x2c3450, scarf: 0x9a9468 }), ppu: 35, tall: 2.1 },
};

export function beastFrames(look: string): Out {
  if (look in RIDERS) return rider(look);
  const m = MAKE[look] ?? MAKE['mon:sallow'];
  const frames: PixelCanvas[] = [];
  for (const back of [false, true])
    for (const k of FRAMES) {
      const c = m.draw(k === 'ko' ? 'hurt' : k, back).render();
      frames.push(k === 'ko' ? flat(c) : c);
    }
  return { frames, ppu: m.ppu, foot: 9, tall: m.tall };
}
function rider(look: string): Out {
  const under = RIDERS[look].under ?? 10;
  const all = [false, true].flatMap((back) => FRAMES.map((k) => {
    const d = mounted(look, k === 'ko' ? 'hurt' : k, back);
    return k === 'ko' ? { canvas: flat(d.canvas, under), glow: d.glow && flat(d.glow, under) } : d;
  }));
  const [hx, hy] = mounted(look, 'idle0', false).head;
  // a rider down to the saddle, a beast with its horns
  const [l, t, n] = RIDERS[look].look ? [17, 15, 38] : look === 'mon:stag' ? [27, 38, 56] : [24, 18, 44];
  return { face: [Math.round(hx) - l, Math.round(hy) - t, n], frames: all.map((d) => d.canvas), glow: all[0].glow && all.map((d) => d.glow!), ppu: 41, foot: under - 1, tall: RIDERS[look].tall };
}
/** Fallen: sunk down to a heap. */
function flat(c: PixelCanvas, under = 10) {
  const [W, H] = [c.w, c.h];
  const GY = H - under;
  const o = new PixelCanvas(W, H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const sy = Math.round(GY + 2 - (GY + 2 - y) / 0.42);
      if (sy < 0 || sy >= H) continue;
      for (let k = 0; k < 4; k++) o.data[(y * W + x) * 4 + k] = c.data[(sy * W + x) * 4 + k];
    }
  return o;
}
