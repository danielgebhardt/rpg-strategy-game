/** What stands on the tiles: trees, houses, crates, and the few things the battles are about. */
import * as THREE from 'three';
import { flame, flat, lampPost, limb, PROPS, tree, W, bush, type At, type Ctx3 } from '../gfx/props';
import { hash2 } from '../gfx/noise';
import type { Field, Obj } from '../rules/types';
import { bedOf, HS, topOf } from './space';

const HALF = Math.PI / 2;

/** Draws everything on the map except what `skip` says no to. */
export function buildThings(f: Field, c: Ctx3, pick: (o: Obj) => boolean) {
  const done = new Set<number>();
  for (let y = 0; y < f.h; y++)
    for (let x = 0; x < f.w; x++) {
      const i = y * f.w + x;
      const o = f.o[i];
      if (!o || !pick(o) || done.has(i)) continue;
      if (o === 'house') {
        // a block of house tiles is one house
        let w = 1;
        let h = 1;
        while (x + w < f.w && f.o[i + w] === 'house' && !done.has(i + w)) w++;
        while (y + h < f.h && f.o[i + h * f.w] === 'house') h++;
        for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) done.add(i + b * f.w + a);
        house(c, x, y, w, h, f.z[i] * HS, hash2(x, y, 91));
        continue;
      }
      const at: At = {
        x: x + 0.5, z: y + 0.5, tx: x, ty: y, seed: Math.floor(hash2(x, y, 90) * 1000), map: '',
        same: (dx, dy) => x + dx >= 0 && x + dx < f.w && y + dy >= 0 && y + dy < f.h && f.o[i + dy * f.w + dx] === o,
        open: (dx, dy) => x + dx >= 0 && x + dx < f.w && y + dy >= 0 && y + dy < f.h && !f.o[i + dy * f.w + dx],
      };
      draw(o, c, at, f);
    }
}

function draw(o: Obj, c: Ctx3, a: At, f: Field) {
  const { g } = c;
  const { x, z } = a;
  const y = c.h(x, z);
  const r = (k: number) => hash2(a.tx, a.ty, 100 + k);
  const cold = f.t[a.ty * f.w + a.tx] === 'snow';
  switch (o) {
    case 'tree':
      return tree(c, 'tree', x, z, 0.8 + r(1) * 0.22, a.seed);
    case 'pine':
      return tree(c, cold ? 'snowpine' : 'pine', x, z, 0.72 + r(1) * 0.25, a.seed);
    case 'dead':
      return tree(c, 'deadtree', x, z, 0.8 + r(1) * 0.2, a.seed);
    case 'bush':
      return bush(c, x, z, 0.95, a.seed);
    case 'reeds':
      for (let k = 0; k < 9; k++) reed(c, x - 0.4 + r(k) * 0.8, z - 0.4 + r(k + 20) * 0.8, y, 0.6 + r(k + 40) * 0.5);
      return;
    case 'stump':
      g.lathe(W('bark'), x, y - 0.05, z, [[0.36, 0], [0.27, 0.12], [0.25, 0.36]], 9);
      return void g.lathe(W('lumber'), x, y + 0.31, z, [[0.25, 0], [0.01, 0.01]], 9);
    case 'hay':
      g.push(x, y, z, r(1) * 0.8);
      g.lathe(W('thatch'), 0, 0, 0, [[0.44, 0], [0.47, 0.2], [0.4, 0.46], [0.22, 0.68], [0.02, 0.8]], 10, { uvW: 3 });
      return void g.pop();
    case 'oil':
      for (const [dx, dz, s] of [[-0.18, 0.1, 0.8], [0.2, -0.12, 0.85]]) {
        g.lathe(W('metal', { color: 0x6a5a54 }), x + dx, y, z + dz, [[0.22 * s, 0], [0.31 * s, 0.14 * s], [0.31 * s, 0.4 * s], [0.18 * s, 0.6 * s], [0.12 * s, 0.7 * s], [0.02, 0.71 * s]], 11, { uvW: 2 });
        g.lathe(flat(0xb8401c), x + dx, y + 0.22 * s, z + dz, [[0.318 * s, 0], [0.32 * s, 0.12 * s]], 11);
        g.box(flat(0x201008, 0xd06018), x + dx, y + 0.7 * s, z + dz, 0.05, 0.09, 0.05);
      }
      return;
    case 'lamp':
      return lampPost(c, x, z);
    case 'post':
      g.box(W('timber'), x, y, z, 0.12, 1.25, 0.12);
      g.box(W('lumber'), x + 0.2, y + 0.85, z, 0.62, 0.24, 0.06);
      return;
    case 'wall':
      return wall(c, a, y);
    case 'cart':
      return cart(c, x, y, z, r(1) < 0.5 ? 0.25 : HALF + 0.2);
    case 'tent':
      return tent(c, x, y, z, r(1) < 0.5 ? 0 : HALF);
    case 'stall':
      return stall(c, x, y, z, a.seed);
    case 'boat':
      return boat(c, x, y, z, r(1) * 3);
    case 'bell':
      return bell(c, x, y, z);
    case 'beacon':
      return beacon(c, x, y, z);
    case 'mill':
      return mill(c, x, y, z, r(1) < 0.5 ? 0 : HALF, r(2));
    case 'blaze':
      mill(c, x, y, z, r(1) < 0.5 ? 0 : HALF, r(2));
      for (const [dx, dy, dz, s] of [[0.34, 0.5, 0.2, 1.7], [-0.3, 1.1, 0.26, 1.5], [0.1, 1.9, 0.3, 1.8], [0, 2.4, 0, 2.2]]) flame(c, x + dx, y + dy, z + dz, s);
      c.glow(x, y + 1.6, z, 6, 0xff8028, 0.55);
      return c.emit({ x, y: y + 1.7, z, color: 0xff8838, power: 16, range: 9, flicker: 0.5 });
    case 'ruin':
      // what a fire leaves of a mill: its foot, and black posts
      g.lathe(W('brick', { color: 0x6a5a54 }), x, y - 0.2, z, [[0.47, 0], [0.45, 0.4], [0.41, 0.95], [0.3, 0.85]], 8, { uvW: 3 });
      for (let k = 0; k < 4; k++) {
        const t = ((k + r(k + 9) * 0.7) / 4) * Math.PI * 2;
        limb(g, W('timber', { color: 0x2a2220 }), [x + Math.cos(t) * 0.36, y + 0.4, z + Math.sin(t) * 0.36], [x + Math.cos(t) * 0.3, y + 1 + r(k) * 0.9, z + Math.sin(t) * 0.18], 0.06, 0.03, 4);
      }
      return limb(g, W('timber', { color: 0x2a2220 }), [x - 0.3, y + 0.5, z + 0.3], [x + 0.6, y + 0.05, z + 0.75], 0.05, 0.03, 4);
    case 'tea':
      // two cups, and nothing else
      g.box(W('lumberH'), x, y + 0.5, z, 0.9, 0.08, 0.7);
      for (const [dx, dz] of [[-0.36, -0.26], [0.36, -0.26], [-0.36, 0.26], [0.36, 0.26]]) g.box(W('timber'), x + dx, y, z + dz, 0.09, 0.5, 0.09);
      for (const [dx, dz] of [[-0.22, 0.12], [0.22, -0.1]]) {
        g.lathe(flat(0xe8e0d0), x + dx, y + 0.58, z + dz, [[0.06, 0], [0.11, 0.05], [0.12, 0.17], [0.1, 0.17], [0.09, 0.13]], 10);
        g.box(flat(0x6a3a1c), x + dx, y + 0.69, z + dz, 0.13, 0.02, 0.13);
      }
      return;
    case 'picture':
      return picture(c, a, y);
    case 'winch':
    case 'brace':
      return;
    default:
      PROPS[o]?.(c, a);
  }
}

function reed(c: Ctx3, x: number, z: number, y: number, h: number) {
  limb(c.g, W('barkPale', { color: 0x9ab060 }), [x, y - 0.1, z], [x + (h - 0.8) * 0.2, y + h, z], 0.022, 0.01, 3);
  c.g.box(W('bark', { color: 0xa06838 }), x + (h - 0.8) * 0.18, y + h * 0.86, z, 0.05, 0.16, 0.05);
}

/** Town and castle walls: as high as three steps, with battlements. */
function wall(c: Ctx3, a: At, y: number) {
  const h = 1.35;
  c.g.box({ side: W('brick'), top: W('stone') }, a.x, y - 0.3, a.z, 1, h + 0.3, 1, { uvJ: a.tx + a.ty });
  for (const [dx, dz] of [[-0.3, -0.3], [0.3, 0.3], [0.3, -0.3], [-0.3, 0.3]]) c.g.box(W('stone'), a.x + dx, y + h, a.z + dz, 0.36, 0.22, 0.36);
}

/** A wall with a painting on it, seen from the south: a child on a gray pony, in a field. */
function picture(c: Ctx3, a: At, y: number) {
  wall(c, a, y);
  const { g } = c;
  const [x, z, low] = [a.x, a.z + 0.5, y - 0.22];
  const at = (color: number, dx: number, dy: number, w: number, h: number, out = 0.055) => g.box(flat(0x000000, color), x + dx, low + dy, z + out, w, h, 0.03);
  g.box(W('timber', { color: 0xc89a48 }), x, low - 0.08, z, 0.98, 1.2, 0.09);
  at(0x718d9b, 0, 0, 0.82, 1.04, 0.04);
  at(0x576e3f, 0, 0, 0.82, 0.34, 0.05);
  // the pony: legs, body, neck, head, tail
  for (const dx of [-0.17, -0.1, 0.09, 0.16]) at(0x5c5f64, dx, 0.14, 0.045, 0.2, 0.06);
  at(0x6d7076, 0, 0.32, 0.42, 0.19, 0.06);
  at(0x6d7076, 0.2, 0.42, 0.1, 0.2, 0.06);
  at(0x6d7076, 0.26, 0.53, 0.17, 0.1, 0.06);
  at(0x42454a, -0.24, 0.3, 0.05, 0.19, 0.06);
  // and who sits on it
  at(0x842e1f, -0.02, 0.47, 0.14, 0.2, 0.07);
  at(0xac9073, -0.02, 0.67, 0.11, 0.11, 0.07);
  at(0xa17e39, -0.03, 0.75, 0.14, 0.06, 0.075);
}

function house(c: Ctx3, x: number, y: number, w: number, d: number, y0: number, seed: number) {
  const { g } = c;
  const stone = seed < 0.3;
  const cx = x + w / 2;
  const cz = y + d / 2;
  const [W2, D2] = [w - 0.16, d - 0.16];
  const h = 1.15 + (seed * 7 % 1) * 0.35;
  g.box(W('base'), cx, y0 - 0.1, cz, W2 + 0.1, 0.34, D2 + 0.1);
  g.box(W(stone ? 'brick' : 'plaster'), cx, y0 + 0.24, cz, W2, h, D2);
  if (!stone) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(W('timber'), cx + (sx * W2) / 2, y0 + 0.2, cz + (sz * D2) / 2, 0.13, h + 0.05, 0.13);
    for (const sz of [-1, 1]) for (const yy of [0.24, h * 0.55, h + 0.12]) g.box(W('timberH'), cx, y0 + yy, cz + (sz * D2) / 2, W2, 0.1, 0.07);
    for (const sx of [-1, 1]) for (const yy of [0.24, h * 0.55, h + 0.12]) g.box(W('timberH'), cx + (sx * W2) / 2, y0 + yy, cz, 0.07, 0.1, D2);
  }
  const top = y0 + 0.24 + h;
  // ridge along the longer side
  const along = w >= d;
  const [L, S] = along ? [w, d] : [d, w];
  const roof = W(['roofRed', 'thatch', 'roofSlate', 'roofRed'][Math.floor(seed * 40) % 4]);
  const rh = S * 0.44;
  g.push(cx, top, cz, along ? 0 : HALF);
  const e = 0.17;
  const [l, s] = [L / 2 + e, S / 2 + e];
  const lo = -0.12;
  g.quad(roof, [-l, rh, 0], [l, rh, 0], [l, lo, s], [-l, lo, s]);
  g.quad(roof, [l, rh, 0], [-l, rh, 0], [-l, lo, -s], [l, lo, -s]);
  const eave = W('timber');
  g.quad(eave, [-l, lo - 0.02, s], [l, lo - 0.02, s], [l, rh - 0.06, 0], [-l, rh - 0.06, 0], { shade: 0.5 });
  g.quad(eave, [l, lo - 0.02, -s], [-l, lo - 0.02, -s], [-l, rh - 0.06, 0], [l, rh - 0.06, 0], { shade: 0.5 });
  const gable = W(stone ? 'brick' : 'plaster');
  const q = (S - 0.16) / 2;
  const p = (L - 0.16) / 2;
  for (const k of [-1, 1]) {
    const b = g.buf(gable);
    const P: [number, number, number][] = k > 0 ? [[p, 0, q], [p, 0, -q], [p, rh * 0.9, 0]] : [[-p, 0, -q], [-p, 0, q], [-p, rh * 0.9, 0]];
    g.tri(b, P, [k, 0, 0], [[0, 1], [q, 1], [q / 2, 0]], [0.9, 0.9, 0.9]);
    // barge boards
    for (const v of [-1, 1]) g.quad(eave, [k * (l + 0.01), rh + 0.05, 0], [k * (l + 0.01), lo + 0.05, v * s], [k * (l + 0.01), lo - 0.08, v * s], [k * (l + 0.01), rh - 0.1, 0], { shade: 0.9 }), g.quad(eave, [k * (l + 0.01), lo + 0.05, v * s], [k * (l + 0.01), rh + 0.05, 0], [k * (l + 0.01), rh - 0.1, 0], [k * (l + 0.01), lo - 0.08, v * s], { shade: 0.9 });
  }
  g.pop();
  // doors and windows, one on every side that shows
  const lit = c.night;
  const win = (px: number, py: number, pz: number, ry: number) => {
    g.push(px, py, pz, ry);
    g.box(W('timber'), 0, -0.04, 0, 0.44, 0.48, 0.06);
    g.box(flat(lit ? 0x503010 : 0x2c3a4c, lit ? 0xe89038 : 0x10202c), 0, 0, 0.02, 0.34, 0.38, 0.05);
    g.box(W('timber'), 0, 0, 0.04, 0.03, 0.38, 0.03);
    g.box(W('timber'), 0, 0.17, 0.04, 0.34, 0.03, 0.03);
    g.pop();
  };
  const door = (px: number, pz: number, ry: number) => {
    g.push(px, y0, pz, ry);
    g.box(W('timber'), 0, 0, 0, 0.6, 1.02, 0.07);
    g.box(W('lumber'), 0, 0, 0.03, 0.46, 0.94, 0.06);
    g.box(W('gold'), 0.15, 0.45, 0.07, 0.05, 0.05, 0.04);
    g.box(W('base'), 0, -0.02, 0.2, 0.7, 0.1, 0.34);
    g.pop();
  };
  const wy = y0 + 0.62;
  door(cx - W2 * 0.18, cz + D2 / 2 + 0.03, 0);
  if (w > 1) win(cx + W2 * 0.26, wy, cz + D2 / 2 + 0.03, 0);
  win(cx + W2 / 2 + 0.03, wy, cz, HALF);
  win(cx - W2 / 2 - 0.03, wy, cz, -HALF);
  win(cx, wy, cz - D2 / 2 - 0.03, Math.PI);
  if (seed > 0.4) {
    g.box(W('brick'), cx + W2 * 0.28, top, cz - D2 * 0.12, 0.3, rh + 0.35, 0.3);
    g.box(W('base'), cx + W2 * 0.28, top + rh + 0.33, cz - D2 * 0.12, 0.38, 0.09, 0.38);
  }
}

function wheel(c: Ctx3, x: number, y: number, z: number, r: number) {
  const { g } = c;
  g.push(x, y, z, 0, 1, HALF);
  g.lathe(W('timber'), 0, -0.03, 0, [[r, 0], [r, 0.07]], 12);
  g.lathe(W('lumber'), 0, 0.035, 0, [[r, 0], [r * 0.8, 0.01]], 12);
  g.lathe(W('metal'), 0, -0.05, 0, [[r * 0.2, 0], [r * 0.2, 0.12], [0.01, 0.13]], 8);
  for (let k = 0; k < 4; k++) g.box(W('lumber'), 0, 0.02, 0, k % 2 ? 0.06 : r * 1.8, 0.03, k % 2 ? r * 1.8 : 0.06);
  g.pop();
}
export function cart(c: Ctx3, x: number, y: number, z: number, ry: number, load = true) {
  const { g } = c;
  g.push(x, y, z, ry);
  g.box(W('lumberH'), 0, 0.3, 0, 1.0, 0.08, 0.56);
  for (const k of [-1, 1]) g.box(W('lumberH'), 0, 0.36, k * 0.27, 1.0, 0.22, 0.05);
  g.box(W('lumberH'), -0.48, 0.36, 0, 0.05, 0.22, 0.54);
  for (const k of [-1, 1]) wheel(c, 0, 0.26, k * 0.36, 0.27), limb(g, W('timber'), [0.5, 0.33, k * 0.2], [1.0, 0.12, k * 0.2], 0.035, 0.03);
  if (load) {
    g.box(W('canvas'), -0.12, 0.38, 0, 0.6, 0.26, 0.42);
    g.box(W('linen'), 0.24, 0.38, 0.05, 0.26, 0.2, 0.3);
  }
  g.pop();
}
function tent(c: Ctx3, x: number, y: number, z: number, ry: number) {
  const { g } = c;
  g.push(x, y, z, ry);
  const m = W('canvas', { double: true });
  const [w, h, d] = [0.46, 0.95, 0.46];
  g.quad(m, [-d, h, 0], [d, h, 0], [d, 0, w], [-d, 0, w]);
  g.quad(m, [d, h, 0], [-d, h, 0], [-d, 0, -w], [d, 0, -w]);
  for (const k of [-1, 1]) {
    const b = g.buf(m);
    g.tri(b, k > 0 ? [[d * 0.96, 0, w], [d * 0.96, 0, -w], [d * 0.96, h, 0]] : [[-d * 0.96, 0, -w], [-d * 0.96, 0, w], [-d * 0.96, h, 0]], [k, 0, 0], [[0, 1], [1, 1], [0.5, 0]], [0.6, 0.6, 0.75]);
    limb(g, W('timber'), [k * d, 0, 0], [k * d, h + 0.16, 0], 0.03, 0.025);
  }
  g.pop();
}
function stall(c: Ctx3, x: number, y: number, z: number, seed: number) {
  const { g } = c;
  g.box(W('lumberH'), x, y, z, 0.86, 0.44, 0.6);
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(W('timber'), x + a * 0.42, y, z + b * 0.3, 0.06, b < 0 ? 1.25 : 1.05, 0.06);
  const m = W('cloth', { color: [0xffffff, 0x8898ff, 0xe8d060][seed % 3], double: true });
  g.quad(m, [x - 0.5, y + 1.3, z - 0.38], [x + 0.5, y + 1.3, z - 0.38], [x + 0.5, y + 1.02, z + 0.46], [x - 0.5, y + 1.02, z + 0.46]);
  for (let k = 0; k < 5; k++) g.box(flat([0xc84030, 0xe0a030, 0x70a040][(seed + k) % 3]), x - 0.32 + k * 0.16, y + 0.44, z + (k % 2 ? 0.1 : -0.08), 0.12, 0.1, 0.12);
}
export function boat(c: Ctx3, x: number, y: number, z: number, ry: number) {
  const { g } = c;
  g.push(x, y + 0.02, z, ry);
  for (const k of [-1, 1]) {
    g.quad(W('lumberH', { double: true }), [-0.75, 0.36, 0], [0, 0.3, k * 0.32], [0, 0, k * 0.18], [-0.6, 0.04, 0]);
    g.quad(W('lumberH', { double: true }), [0, 0.3, k * 0.32], [0.75, 0.36, 0], [0.6, 0.04, 0], [0, 0, k * 0.18]);
  }
  g.box(W('lumber'), 0, 0.02, 0, 0.9, 0.03, 0.26);
  for (const q of [-0.3, 0.25]) g.box(W('timber'), q, 0.2, 0, 0.14, 0.04, 0.5);
  g.pop();
}
function bell(c: Ctx3, x: number, y: number, z: number) {
  const { g } = c;
  for (const k of [-1, 1]) g.box(W('timber'), x + k * 0.42, y, z, 0.13, 1.7, 0.13);
  g.box(W('timberH'), x, y + 1.6, z, 1.05, 0.16, 0.18);
  g.lathe(W('gold', { color: 0xc89858 }), x, y + 0.86, z, [[0.33, 0], [0.27, 0.08], [0.2, 0.34], [0.17, 0.52], [0.06, 0.64], [0.02, 0.66]], 12);
  g.lathe(W('metal'), x, y + 0.76, z, [[0.02, 0], [0.07, 0.05], [0.02, 0.14]], 6);
}
/** A windmill on a stone foot. The sails look along the map, never across a corner, so that they show from every side the camera stands on. */
function mill(c: Ctx3, x: number, y: number, z: number, ry: number, turn: number) {
  const { g } = c;
  g.push(x, y, z, ry);
  g.lathe(W('brick'), 0, -0.2, 0, [[0.47, 0], [0.45, 0.3], [0.41, 0.72]], 8, { uvW: 3 });
  g.lathe(W('base'), 0, 0.5, 0, [[0.46, 0], [0.46, 0.07], [0.4, 0.08]], 8);
  g.lathe(W('plaster'), 0, 0.56, 0, [[0.4, 0], [0.27, 1.5]], 8, { uvW: 3 });
  // corner posts and a belt, as on the houses
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    limb(g, W('timber'), [Math.cos(a) * 0.405, 0.56, Math.sin(a) * 0.405], [Math.cos(a) * 0.275, 2.06, Math.sin(a) * 0.275], 0.03, 0.026, 4);
  }
  g.lathe(W('timber'), 0, 1.26, 0, [[0.352, 0], [0.346, 0.07]], 8);
  g.lathe(W('timber'), 0, 2.02, 0, [[0.34, 0], [0.34, 0.08], [0.28, 0.09]], 8);
  g.lathe(W('roofRed'), 0, 2.08, 0, [[0.37, 0], [0.31, 0.2], [0.17, 0.42], [0.02, 0.55]], 10, { uvW: 2 });
  g.box(W('timber'), 0, 0, 0.43, 0.34, 0.62, 0.08);
  g.box(W('lumber'), 0, 0, 0.45, 0.25, 0.56, 0.07);
  const lit = c.night;
  for (const [q, h, d] of [[0, 1.02, 0.36], [Math.PI, 1.02, 0.36], [HALF, 1.55, 0.31], [-HALF, 1.55, 0.31]]) {
    g.push(0, h, 0, q);
    g.box(W('timber'), 0, -0.03, d, 0.22, 0.27, 0.05);
    g.box(flat(lit ? 0x503010 : 0x2c3a4c, lit ? 0xe89038 : 0x10202c), 0, 0, d + 0.02, 0.15, 0.2, 0.05);
    g.pop();
  }
  // the shaft and four sails, canvas on a lattice
  limb(g, W('timber'), [0, 2.2, 0], [0, 2.26, 0.52], 0.06, 0.055, 6);
  g.push(0, 2.26, 0.5, 0, 1, 0, 0.35 + turn * 0.9);
  g.box(W('metal'), 0, -0.08, 0, 0.16, 0.16, 0.12);
  for (let k = 0; k < 4; k++) {
    g.push(0, 0, 0, 0, 1, 0, k * HALF);
    g.box(W('timber'), 0, 0.04, 0, 0.05, 1.02, 0.045);
    g.quad(W('linen', { double: true }), [0.02, 1.02, 0.02], [0.27, 1.02, 0.05], [0.25, 0.26, 0.05], [0.02, 0.26, 0.02]);
    g.box(W('timber'), 0.27, 0.24, 0.04, 0.025, 0.8, 0.025);
    for (const q of [0.24, 0.44, 0.63, 0.82, 1.01]) g.box(W('timber'), 0.14, q, 0.055, 0.28, 0.022, 0.02);
    g.pop();
  }
  g.pop();
  g.pop();
}
function beacon(c: Ctx3, x: number, y: number, z: number) {
  const { g } = c;
  g.lathe(W('base'), x, y, z, [[0.42, 0], [0.34, 0.2], [0.3, 0.7], [0.42, 0.86], [0.44, 0.95]], 10);
  for (let k = 0; k < 5; k++) limb(g, W('bark'), [x + Math.cos(k * 1.26) * 0.3, y + 0.9, z + Math.sin(k * 1.26) * 0.3], [x - Math.cos(k * 1.26) * 0.1, y + 1.4, z - Math.sin(k * 1.26) * 0.1], 0.05, 0.03);
  flame(c, x, y + 1.35, z, 2.2);
  c.glow(x, y + 1.6, z, 4.5, 0xff9030, 0.5);
  c.emit({ x, y: y + 1.7, z, color: 0xff9040, power: 14, range: 9, flicker: 0.4 });
}
export { bedOf, topOf, THREE };
