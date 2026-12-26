/** What people have built, and hills. */
import { hash2, noise2, rng, type Rnd } from '../gfx/noise.ts';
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

/**
 * Mountains are one range, not a crowd of cones: a surface over all their tiles that is as high as the highest peak around says, with ridges
 * and gullies running down from every tip, cut into flat facets so that light and shade meet along clean lines.
 */
export function mountains(m: Mesh, g: Grid, land: Land, [M, L]: [number, number], ramp: Ramp = 'rockwarm', snow = false, tree?: (x: number, y: number, s: number) => void) {
  const is = (x: number, y: number) => g.at(x, y) === '^', id = newId(), N = 5;
  /** how far inside the range a place is, in tiles */
  const inside = (x: number, y: number) => {
    const tx = Math.floor(x), ty = Math.floor(y); if (!is(tx, ty)) return 0;
    let d = 2; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (!is(tx + i, ty + j)) d = Math.min(d, Math.hypot(Math.max(tx + i - x, x - tx - i - 1, 0), Math.max(ty + j - y, y - ty - j - 1, 0)));
    return d;
  };
  const CX = 1.8, CY = 1.4, tips = new Map<string, [number, number, number, number, number] | null>();
  const tip = (i: number, j: number) => {
    const k = `${i},${j}`; let t = tips.get(k);
    if (t === undefined) { const r = rng(i * 7919 + j * 104729 + 31), x = (i + 0.5 + (j & 1) * 0.5 + (r() - 0.5) * 0.55) * CX, y = (j + 0.5 + (r() - 0.5) * 0.5) * CY, d = inside(x, y), big = 0.72 + Math.max(0, noise2(x * 0.17, y * 0.24, 61) - 0.36) * 1.9; t = d < 0.16 ? null : [x, y, (0.8 + r() ** 2 * 0.95) * (0.5 + Math.min(1, d) * 0.95) * (1 + (big - 1) * Math.min(1, d / 1.4)), 3 + Math.floor(r() * 2), r() * 6.283]; tips.set(k, t); }
    return t;
  };
  const high = (x: number, y: number) => {
    const e = inside(x, y) - noise2(x * 1.9, y * 1.9, 12) * 0.2; if (e <= 0) return -0.05;
    const j0 = Math.floor(y / CY); let h = 0;
    for (let j = j0 - 2; j <= j0 + 2; j++) { const i0 = Math.floor(x / CX - (j & 1) * 0.5); for (let i = i0 - 2; i <= i0 + 2; i++) {
      const t = tip(i, j); if (!t) continue; const [px, py, H, n, ph] = t, dx = x - px, dy = (y - py) * 1.12, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + d * 0.35;
      const fold = Math.abs((((a + ph) / 6.283) * n * 2 + 64) % 2 - 1); h = Math.max(h, H - H ** 0.4 * d ** 0.8 * (1.02 + fold * 0.3) * 1.12);
    } }
    return Math.max(h, 0.06 + noise2(x * 2.2, y * 2.2, 9) * 0.12) * Math.min(1, e * 2.1) - 0.05;
  };
  const W = (g.w + 2 * M) * N, V = (g.h + 2 * L) * N, pts: V3[] = [], hs: number[] = [];
  for (let j = 0; j <= V; j++) for (let i = 0; i <= W; i++) {
    const x = i / N - M + (hash2(i, j, 3) - 0.5) * 0.06, y = j / N - L + (hash2(i, j, 4) - 0.5) * 0.06, near = is(Math.floor(x), Math.floor(y)), h = near ? high(x, y) : -0.06;
    hs.push(h); pts.push([x, near ? land.height(x, y) + h : 0, y * DZ]); if (!near) pts[pts.length - 1]![1] = NaN;
  }
  const low = (p: V3): V3 => (Number.isNaN(p[1]) ? [p[0], land.height(p[0], p[2] / DZ) - 0.06, p[2]] : p);
  for (let j = 0; j < V; j++) for (let i = 0; i < W; i++) {
    const q = [j * (W + 1) + i, j * (W + 1) + i + 1, (j + 1) * (W + 1) + i + 1, (j + 1) * (W + 1) + i], c = q.map((k) => pts[k]!); if (c.every((p) => Number.isNaN(p[1]))) continue;
    const v = c.map(low), tri = (a: number, b: number, e: number) => {
      const top = (hs[q[a]!]! + hs[q[b]!]! + hs[q[e]!]!) / 3, white = snow && top > 0.42 + hash2(i, j, 6) * 0.22;
      m.face([v[a]!, v[b]!, v[e]!], { ramp: white ? 'snow' : ramp, pat: white ? 'none' : 'crag', id, tone: white ? -0.1 : -0.55 + Math.min(0.95, top * 0.75) });
    };
    // cut along the diagonal that follows the ridge
    if (Math.abs(hs[q[0]!]! - hs[q[2]!]!) < Math.abs(hs[q[1]!]! - hs[q[3]!]!)) { tri(3, 2, 0); tri(2, 1, 0); } else { tri(3, 2, 1); tri(3, 1, 0); }
  }
  for (let y = -L; y < g.h + L; y++) for (let x = -M; x < g.w + M; x++) if (is(x, y)) {
    const rnd = rng(x * 131 + y * 7919 + 17), edge = !is(x, y + 1) || !is(x - 1, y) || !is(x + 1, y);
    if (!is(x, y + 1)) for (let i = 0; i < 3; i++) { const px = x + rnd(), py = y + 0.95 + rnd() * 0.12, r = 0.05 + rnd() * 0.06; m.ball(px, land.height(px, py) + r * 0.35, py * DZ, r * 1.2, r, r, { ramp, pat: 'rock', id: 229 }, 6, 4); }
    if (tree && edge && noise2(x * 0.7, y * 0.7, 88) > 0.45) for (let i = 0; i < 2; i++) { const px = x + 0.15 + rnd() * 0.7, py = y + 0.25 + rnd() * 0.65; if (high(px, py) < 0.5) tree(px, py, 0.42 + rnd() * 0.16); }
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
