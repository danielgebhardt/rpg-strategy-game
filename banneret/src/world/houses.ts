/** What people have built, and hills. */
import { rng, type Rnd } from '../gfx/noise.ts';
import { DZ } from '../gfx/stage.ts';
import { Mesh, newId, type V3 } from '../gfx/mesh.ts';
import type { Ramp } from '../gfx/palette.ts';
import type { Grid, Land } from './land.ts';

/** a roof with two slopes: ridge along x, eaves in front and behind */
export function gable(m: Mesh, x: number, y: number, z: number, w: number, d: number, rise: number, ramp: Ramp, id: number, o: { over?: number; thick?: number; pat?: 'tiles' | 'thatch' } = {}) {
  const ov = o.over ?? 0.09, t = o.thick ?? 0.05, a = w / 2 + ov, b = d / 2 + ov, dy = (rise * ov) / (d / 2), pa = { ramp, pat: o.pat ?? 'tiles', id } as const, edge = { ramp, tone: -0.8, id };
  const L = Math.hypot(b, rise + dy);
  for (const s of [1, -1] as const) {
    const e: V3[] = [[x - a * s, y - dy, z + b * s], [x + a * s, y - dy, z + b * s], [x + a * s, y + rise, z], [x - a * s, y + rise, z]];
    m.face(e.map((p) => [p[0], p[1] + t, p[2]] as V3), pa, [[0, 0], [2 * a, 0], [2 * a, L], [0, L]]);
    m.face([[e[0]![0], e[0]![1] - 0.01, e[0]![2]], [e[1]![0], e[1]![1] - 0.01, e[1]![2]], [e[1]![0], e[1]![1] + t, e[1]![2]], [e[0]![0], e[0]![1] + t, e[0]![2]]], edge);
    // the ends of the roof
    m.face([[x + a * s, y - dy, z + b * s], [x + a * s, y - dy + t, z + b * s], [x + a * s, y + rise + t, z], [x + a * s, y + rise, z]], edge);
    m.face([[x + a * s, y + rise, z], [x + a * s, y + rise + t, z], [x + a * s, y - dy + t, z - b * s], [x + a * s, y - dy, z - b * s]], edge);
  }
  m.box(x, y + rise + t * 0.5, z, 2 * a, t * 1.1, 0.07, { ramp, tone: 0.5, id });
}

export function house(m: Mesh, rnd: Rnd, x: number, y: number, z: number, smoke: [number, number, number][], roof: Ramp = rnd() > 0.5 ? 'roofred' : 'roofblue', _snow = false) {
  const id = newId(), w = 0.8, d = 0.56, h = 0.56;
  m.box(x, y - 0.05, z, w + 0.06, 0.13, d + 0.06, { ramp: 'stone', pat: 'masonry', id });
  m.box(x, y + 0.08, z, w, h, d, { ramp: 'plaster', id }, { noTop: true });
  // the ends of the house up to the ridge
  const rise = 0.4;
  for (const s of [1, -1] as const) m.face(s > 0 ? [[x + w / 2, y + 0.08 + h, z + d / 2], [x + w / 2, y + 0.08 + h, z - d / 2], [x + w / 2, y + 0.08 + h + rise, z]] : [[x - w / 2, y + 0.08 + h, z - d / 2], [x - w / 2, y + 0.08 + h, z + d / 2], [x - w / 2, y + 0.08 + h + rise, z]], { ramp: 'plaster', id });
  const beam = (bx: number, by: number, bw: number, bh: number) => m.box(bx, by, z + d / 2, bw, bh, 0.035, { ramp: 'timber', pat: 'timber', id });
  for (const bx of [-w / 2 + 0.02, -0.13, 0.13, w / 2 - 0.02]) beam(x + bx, y + 0.08, 0.045, h);
  beam(x, y + 0.08 + h - 0.05, w, 0.05); beam(x - 0.23, y + 0.24, 0.2, 0.04); beam(x + 0.23, y + 0.24, 0.2, 0.04);
  // door and windows
  m.box(x, y, z + d / 2 + 0.01, 0.2, 0.42, 0.03, { ramp: 'wood', pat: 'planks', tone: -0.6, id });
  m.box(x, y + 0.42, z + d / 2 + 0.01, 0.25, 0.04, 0.05, { ramp: 'timber', id });
  for (const s of [-1, 1]) { m.box(x + s * 0.24, y + 0.3, z + d / 2 + 0.005, 0.12, 0.13, 0.03, { ramp: 'glow', pat: 'glow', tone: -0.9, id }); m.box(x + s * 0.24, y + 0.35, z + d / 2 + 0.02, 0.12, 0.02, 0.03, { ramp: 'timber', id }); }
  m.box(x, y - 0.05, z + d / 2 + 0.1, 0.26, 0.09, 0.14, { ramp: 'stone', id });
  gable(m, x, y + 0.08 + h, z, w, d, rise, roof, id);
  m.box(x + 0.2, y + 0.7, z - 0.12, 0.12, 0.46, 0.12, { ramp: 'brick', pat: 'brick', id }); m.box(x + 0.2, y + 1.16, z - 0.12, 0.15, 0.04, 0.15, { ramp: 'stone', id });
  smoke.push([x + 0.2, y + 1.1, z - 0.12]);
}

export function fort(m: Mesh, _rnd: Rnd, x: number, y: number, z: number) {
  const id = newId(), pa = { ramp: 'stone', pat: 'masonry', id } as const, top = { ramp: 'stone', pat: 'cobble', id } as const;
  const battlements = (cx: number, by: number, cz: number, w: number, d: number, n: number) => {
    for (let i = 0; i < n; i++) for (const s of [1, -1]) { const o = -w / 2 + (w * (i + 0.5)) / n; m.box(cx + o, by, cz + (s * d) / 2 - s * 0.03, (w / n) * 0.58, 0.09, 0.06, { ramp: 'stone', tone: 0.3, id }); m.box(cx + (s * w) / 2 - s * 0.03, by, cz + (-d / 2 + (d * (i + 0.5)) / n), 0.06, 0.09, (d / n) * 0.58, { ramp: 'stone', tone: 0.3, id }); }
  };
  m.box(x, y - 0.05, z, 0.84, 0.42, 0.92, pa, { top }); battlements(x, y + 0.37, z, 0.84, 0.92, 5);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) { m.box(x + sx * 0.36, y - 0.05, z + sz * 0.38, 0.24, 0.58, 0.24, pa, { top }); battlements(x + sx * 0.36, y + 0.53, z + sz * 0.38, 0.26, 0.26, 2); }
  m.box(x, y - 0.05, z + 0.46, 0.24, 0.3, 0.04, { ramp: 'timber', pat: 'planks', tone: -0.5, id }); m.box(x, y + 0.25, z + 0.46, 0.32, 0.05, 0.07, { ramp: 'stone', tone: 0.6, id });
  m.tube([[x, y + 0.36, z - 0.1], [x, y + 1.05, z - 0.1]], [0.015, 0.012], { ramp: 'wood', id }, { seg: 5 });
  m.face([[x + 0.01, y + 1.02, z - 0.1], [x + 0.01, y + 0.8, z - 0.1], [x + 0.3, y + 0.86, z - 0.1], [x + 0.24, y + 0.92, z - 0.1], [x + 0.3, y + 1, z - 0.1]], { ramp: 'teal', id, sway: 0.4 }, undefined, [-0.3, 0.5, 0.8]);
}

/** one peak: ridges and gullies run down from the tip, every side is flat, so light and shade meet along clean lines */
function peak(m: Mesh, rnd: Rnd, x: number, y: number, z: number, R: number, H: number, id: number, ramp: Ramp, snow: boolean) {
  const n = R > 0.4 ? 5 + Math.floor(rnd() * 2) : 4, seg = n * 2, a0 = rnd() * 6.283, T = [0, 0.3, 0.64, 1], lx = (rnd() - 0.5) * 0.16 * R, lz = (rnd() - 0.5) * 0.12 * R;
  const wob = Array.from({ length: seg }, (_, i) => (i % 2 ? 0.72 + rnd() * 0.12 : 1.08 + rnd() * 0.22)), turn = Array.from({ length: seg }, () => (rnd() - 0.5) * 0.3);
  const rings = T.map((t, k) => Array.from({ length: seg }, (_, i): V3 => {
    const a = a0 + ((i + turn[i]!) / seg) * 6.283, w = 1 + (wob[i]! - 1) * (1 - t * 0.4), r = R * (1 - t) ** 1.15 * w;
    return [x + lx * t + Math.cos(a) * r, y + H * t + (k === 1 || k === 2 ? (rnd() - 0.5) * 0.1 * H + (i % 2 ? -0.05 : 0.04) * H : 0), z + lz * t + Math.sin(a) * r];
  }));
  for (let k = 0; k < 3; k++) for (let i = 0; i < seg; i++) {
    const j = (i + 1) % seg, a = rings[k]![i]!, b = rings[k]![j]!, c = rings[k + 1]![j]!, d = rings[k + 1]![i]!;
    const pa = { ramp: snow && k === 2 ? 'snow' as const : ramp, pat: 'rock' as const, id, tone: k === 0 ? -0.15 : k === 2 ? 0.15 : 0 };
    if (k === 2) m.face([b, a, d], pa); else if (i % 2) { m.face([b, a, d], pa); m.face([b, d, c], pa); } else { m.face([b, a, c], pa); m.face([a, d, c], pa); }
  }
}
/** mountains: a few big peaks to a range, lower ones towards its edge, and boulders at the foot */
export function mountains(m: Mesh, g: Grid, land: Land, [M, L]: [number, number], ramp: Ramp = 'rockwarm', snow = false) {
  const is = (x: number, y: number) => g.at(x, y) === '^', id = newId();
  const deep = (x: number, y: number) => { let n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (is(x + i, y + j)) n++; return n / 9; };
  for (let y = -L; y < g.h + L; y++) for (let x = -M; x < g.w + M; x++) if (is(x, y)) {
    const rnd = rng(x * 131 + y * 7919 + 17), d = deep(x, y), big = (x + (y & 1)) % 2 === 0;
    const put = (dx: number, dy: number, R: number, H: number) => peak(m, rnd, x + dx, land.height(x + dx, y + dy) - 0.06, (y + dy) * DZ, R, H, id, ramp, snow);
    if (big) put(0.5 + (rnd() - 0.5) * 0.3, 0.42 + rnd() * 0.12, 0.62 + d * 0.42, 0.8 + d * 0.85 + rnd() * 0.3);
    else put(0.5 + (rnd() - 0.5) * 0.24, 0.6 + rnd() * 0.12, 0.42 + d * 0.16, 0.42 + d * 0.3 + rnd() * 0.15);
    if (!is(x, y + 1)) for (let i = 0; i < 3; i++) put(rnd(), 0.86 + rnd() * 0.18, 0.09 + rnd() * 0.08, 0.1 + rnd() * 0.09);
  }
}

/** a wooden bridge over one tile of water; ends reach onto the bank */
export function bridge(m: Mesh, tx: number, ty: number, across: boolean, g: Grid) {
  const id = 251, y = 0.02, z0 = ty * DZ, cz = z0 + DZ / 2, cx = tx + 0.5;
  if (across) {
    const l = '=~'.includes(g.at(tx - 1, ty)) ? 0 : 0.16, r = '=~'.includes(g.at(tx + 1, ty)) ? 0 : 0.16, w = 1 + l + r, x = cx + (r - l) / 2, d = DZ * 0.62;
    m.box(x, y, cz, w, 0.06, d, { ramp: 'wood', id, tone: -0.3 }, { top: { ramp: 'wood', pat: 'planks', id } });
    for (const s of [-1, 1]) {
      m.box(x, y - 0.05, cz + (s * d) / 2, w, 0.13, 0.06, { ramp: 'timber', pat: 'timber', id });
      m.box(x, y + 0.27, cz + (s * d) / 2, w, 0.04, 0.045, { ramp: 'wood', tone: 0.3, id });
      for (const q of [0.04, 0.5, 0.96]) m.box(tx + q, y + 0.05, cz + (s * d) / 2, 0.06, 0.28, 0.06, { ramp: 'timber', id });
      m.box(cx, y - 0.7, cz + s * d * 0.36, 0.1, 0.72, 0.1, { ramp: 'timber', id });
    }
  } else {
    const l = '|~'.includes(g.at(tx, ty - 1)) ? 0 : 0.2, r = '|~'.includes(g.at(tx, ty + 1)) ? 0 : 0.2, d = DZ + l + r, z = cz + (r - l) / 2, w = 0.72;
    m.push(new (m.m.constructor as typeof import('three').Matrix4)().makeRotationY(Math.PI / 2).setPosition(cx, 0, z), () => m.box(0, y, 0, d, 0.06, w, { ramp: 'wood', id, tone: -0.3 }, { top: { ramp: 'wood', pat: 'planks', id } }));
    for (const s of [-1, 1]) {
      m.box(cx + (s * w) / 2, y - 0.05, z, 0.06, 0.13, d, { ramp: 'timber', id }); m.box(cx + (s * w) / 2, y + 0.27, z, 0.045, 0.04, d, { ramp: 'wood', tone: 0.3, id });
      for (const q of [0.04, 0.5, 0.96]) m.box(cx + (s * w) / 2, y + 0.05, z0 + q * DZ, 0.06, 0.28, 0.06, { ramp: 'timber', id });
    }
  }
}
