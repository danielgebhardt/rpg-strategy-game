/** What people have built, and hills. */
import { hash2, noise2, rng, type Rnd } from '../gfx/noise.ts';
import { DZ } from '../gfx/stage.ts';
import { Mesh, newId, type Paint, type V3 } from '../gfx/mesh.ts';
import type { Ramp } from '../gfx/palette.ts';
import type { Grid, Land } from './land.ts';

/** a roof with two slopes: ridge along x, eaves in front and behind */
export function gable(m: Mesh, x: number, y: number, z: number, w: number, d: number, rise: number, ramp: Ramp, id: number, o: { over?: number; thick?: number; pat?: 'tiles' | 'thatch' | 'none' } = {}) {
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

export type Plan = 'gable' | 'long' | 'ell' | 'hall';
type Home = { w: number; d: number; h: number; roof: Ramp; plan?: Plan; thatch?: boolean; snow?: boolean; id?: number; door?: boolean; flip?: boolean };

/** snow that has slid a little way down both slopes and left the lowest rows of tiles bare */
const snowed = (m: Mesh, x: number, y: number, z: number, w: number, d: number, rise: number, id: number) => gable(m, x, y + rise * 0.24 + 0.05, z, w - 0.02, d * 0.76, rise * 0.76, 'snow', id, { over: 0.07, thick: 0.05, pat: 'none' });

/** a part of a house whose gable looks at the viewer: the ridge runs away from the eye, one slope lies in the light and one in the shade */
function gabled(m: Mesh, x: number, y: number, z: number, w: number, d: number, h: number, rise: number, o: Home, id: number) {
  const f = z + d / 2, t = y + h, wood: Paint = { ramp: 'timber', id };
  m.box(x, y, z, w, h, d, { ramp: 'plaster', id }, { noTop: true });
  for (const s of [1, -1] as const) m.face(s > 0 ? [[x - w / 2, t, f], [x + w / 2, t, f], [x, t + rise, f]] : [[x + w / 2, t, z - d / 2], [x - w / 2, t, z - d / 2], [x, t + rise, z - d / 2]], { ramp: 'plaster', id, tone: 0.2 });
  // the frame: posts, a tie beam, a king post and two braces
  for (const s of [-1, 1]) { m.box(x + s * (w / 2 - 0.02), y, f, 0.045, h, 0.03, wood); m.tube([[x + s * w * 0.27, t, f + 0.012], [x, t + rise * 0.5, f + 0.012]], [0.018, 0.018], wood, { seg: 4 }); }
  m.box(x, t - 0.025, f, w, 0.05, 0.035, wood); m.box(x, t, f, 0.04, rise * 0.9, 0.03, wood);
  m.at(x, t, z, Math.PI / 2, 1, () => { gable(m, 0, 0, 0, d, w, rise, o.roof, id, { over: 0.08, pat: o.thatch ? 'thatch' : 'tiles' }); if (o.snow) snowed(m, 0, 0, 0, d, w, rise, id); });
  // barge boards along the edge of the roof
  const dy = (rise * 0.08) / (w / 2); for (const s of [-1, 1]) m.tube([[x + s * (w / 2 + 0.08), t - dy + 0.02, f + 0.085], [x, t + rise + 0.03, f + 0.085]], [0.024, 0.024], { ramp: o.thatch ? 'thatch' : 'wood', tone: 0.7, id }, { seg: 4 });
}
/** a part of a house whose ridge runs from left to right */
function lying(m: Mesh, x: number, y: number, z: number, w: number, d: number, h: number, rise: number, o: Home, id: number) {
  const t = y + h, f = z + d / 2; m.box(x, y, z, w, h, d, { ramp: 'plaster', id }, { noTop: true });
  for (const s of [1, -1] as const) m.face(s > 0 ? [[x + w / 2, t, z + d / 2], [x + w / 2, t, z - d / 2], [x + w / 2, t + rise, z]] : [[x - w / 2, t, z - d / 2], [x - w / 2, t, z + d / 2], [x - w / 2, t + rise, z]], { ramp: 'plaster', id });
  for (const s of [-1, 1]) m.box(x + s * (w / 2 - 0.02), y, f, 0.045, h, 0.03, { ramp: 'timber', id }); m.box(x, t - 0.04, f, w, 0.05, 0.03, { ramp: 'timber', id });
  gable(m, x, t, z, w, d, rise, o.roof, id, { over: 0.075, pat: o.thatch ? 'thatch' : 'tiles' }); if (o.snow) snowed(m, x, t, z, w, d, rise, id);
}
const window_ = (m: Mesh, x: number, y: number, f: number, id: number, k = 1) => { m.box(x, y, f + 0.005, 0.15 * k, 0.16 * k, 0.03, { ramp: 'timber', id }); m.box(x, y + 0.025 * k, f + 0.012, 0.1 * k, 0.11 * k, 0.03, { ramp: 'glow', pat: 'glow', tone: -0.9, id }); for (const s of [-1, 1]) m.box(x + s * 0.1 * k, y + 0.01, f + 0.014, 0.045 * k, 0.14 * k, 0.02, { ramp: 'teal', tone: -0.2, id }); };
const entry = (m: Mesh, x: number, y: number, f: number, id: number, k = 1) => { m.box(x, y - 0.01, f + 0.01, 0.2 * k, 0.36 * k, 0.03, { ramp: 'timber', id }); m.box(x, y - 0.01, f + 0.02, 0.145 * k, 0.32 * k, 0.03, { ramp: 'wood', pat: 'planks', tone: -0.7, id }); m.box(x, y - 0.06, f + 0.07, 0.24 * k, 0.07, 0.12, { ramp: 'stone', tone: 0.3, id }); };

/** a dwelling, front to the viewer, after one of four plans; returns where its smoke comes out */
export function home(m: Mesh, x: number, y: number, z: number, o: Home): [number, number, number] {
  const id = o.id ?? newId(), { w, d, h } = o, plan = o.plan ?? 'gable', s = o.flip ? -1 : 1, base = (bx: number, bz: number, bw: number, bd: number) => m.box(bx, y - 0.06, bz, bw + 0.05, 0.13, bd + 0.05, { ramp: 'stone', pat: 'masonry', id });
  const pot = (px: number, pz: number, top: number): [number, number, number] => { m.box(px, y + h, pz, 0.13, top - h, 0.13, { ramp: 'brick', pat: 'brick', id }); m.box(px, y + top, pz, 0.16, 0.05, 0.16, { ramp: 'brick', tone: 0.3, id }, { top: { ramp: 'brick', tone: -1.6, id } }); return [px, y + top, pz]; };
  y += 0.02;
  if (plan === 'gable') {
    const rise = w * 0.52; base(x, z, w, d); gabled(m, x, y, z, w, d, h, rise, o, id);
    if (o.door !== false) entry(m, x - s * w * 0.18, y, z + d / 2, id, w); window_(m, x + s * w * 0.22, y + h * 0.36, z + d / 2, id, w * 1.1); window_(m, x, y + h + rise * 0.1, z + d / 2 + 0.012, id, w * 0.72);
    return pot(x + s * w * 0.27, z - d * 0.2, h + rise * 1.02);
  }
  if (plan === 'long') {
    const rise = d * 0.6; base(x, z, w, d); lying(m, x, y, z, w, d, h, rise, o, id);
    entry(m, x, y, z + d / 2, id, 0.9); for (const q of [-1, 1]) window_(m, x + q * w * 0.31, y + h * 0.36, z + d / 2, id, 0.8);
    return pot(x + s * w * 0.3, z - 0.02, h + rise * 1.35);
  }
  if (plan === 'ell') {
    // the main body lies across, a wing comes forward with its gable
    const db = d * 0.58, zb = z - d / 2 + db / 2, rise = db * 0.6, wg = w * 0.48, xg = x - s * (w / 2 - wg / 2); base(x, zb, w, db); base(xg, z, wg, d);
    lying(m, x, y, zb, w, db, h, rise, o, id); gabled(m, xg, y, z + d * 0.12, wg, d * 0.76, h * 0.96, wg * 0.56, o, id);
    window_(m, xg, y + h * 0.34, z + d / 2, id, 0.85); entry(m, x + s * w * 0.2, y, zb + db / 2, id, 0.85);
    return pot(x + s * w * 0.33, zb - 0.03, h + rise * 1.4);
  }
  // a hall: long, with a porch in the middle
  const rise = d * 0.58; base(x, z, w, d); lying(m, x, y, z, w, d, h, rise, o, id); gabled(m, x, y, z + d * 0.42, w * 0.36, d * 0.36, h * 0.9, w * 0.2, o, id); entry(m, x, y, z + d * 0.6, id, 0.8); for (const q of [-1, 1]) window_(m, x + q * w * 0.34, y + h * 0.36, z + d / 2, id, 0.75);
  return pot(x + s * w * 0.36, z - 0.03, h + rise * 1.35);
}

export function house(m: Mesh, rnd: Rnd, x: number, y: number, z: number, smoke: [number, number, number][], roof?: Ramp, snow = false) {
  // which plan a house has goes by where it stands, so that two of them on one map rarely look alike
  const k = Math.floor(hash2(Math.floor(x), Math.floor(z), 17) * 4), r = roof ?? (['roofred', 'roofblue', 'thatch', 'roofred'] as const)[Math.floor(hash2(Math.floor(z), Math.floor(x), 5) * 4)]!, flip = rnd() > 0.5;
  const o: Home = { ...([{ plan: 'ell', w: 0.94, d: 0.86, h: 0.44 }, { plan: 'gable', w: 0.76, d: 0.84, h: 0.46 }, { plan: 'ell', w: 0.92, d: 0.88, h: 0.46 }, { plan: 'hall', w: 0.96, d: 0.62, h: 0.44 }] as const)[k]!, roof: r, thatch: r === 'thatch', snow, flip };
  smoke.push(home(m, x, y, z - 0.03, o));
  // a wood pile, a barrel or a patch of herbs by the wall
  const id = newId(), side = flip ? -1 : 1; if (k !== 2) for (let i = 0; i < 5; i++) m.tube([[x + side * 0.36, y + 0.04 + Math.floor(i / 3) * 0.07, z + 0.42 + (i % 3) * 0.075], [x + side * 0.36 + 0.16, y + 0.04 + Math.floor(i / 3) * 0.07, z + 0.42 + (i % 3) * 0.075]], [0.038, 0.038], { ramp: 'wood', tone: (i % 2) * 0.6, id }, { seg: 6 });
  else for (const [bx, bz] of [[0.32, 0.42], [0.42, 0.34]] as const) m.lathe(x + side * bx, y, z + bz, [[0.05, 0], [0.066, 0.07], [0.052, 0.15]], { ramp: 'wood', id }, { seg: 8 });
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

/** the peaks of a range: big ones first, then smaller ones where there is still room */
function peaks(m: Mesh, g: Grid, land: Land, [M, L]: [number, number], inside: (x: number, y: number) => number, ramp: Ramp, snow: boolean) {
  const stand: [number, number, number][] = [];
  for (const [size, gap, tries, salt] of [[1.45, 0.95, 4, 1], [1.05, 0.86, 5, 2], [0.7, 0.84, 5, 3]] as const)
    for (let ty = -L; ty < g.h + L; ty++) for (let tx = -M; tx < g.w + M; tx++) {
      if (g.at(tx, ty) !== '^') continue;
      const r = rng(tx * 7919 + ty * 104729 + salt * 31);
      for (let i = 0; i < tries; i++) {
        const x = tx + r(), y = ty + r(), R = size * (0.8 + r() * 0.4), d = inside(x, y); if (d < Math.min(1.2, R * 0.5)) continue;
        if (stand.some(([a, b, q]) => Math.hypot(a - x, (b - y) * 1.15) < (q + R) * gap * 0.62)) continue;
        stand.push([x, y, R]); peak(m, x, land.height(x, y), y * DZ, R, r, ramp, snow);
      }
    }
}
function peak(m: Mesh, x: number, y: number, z: number, R: number, r: Rnd, ramp: Ramp, snow: boolean) {
  // rays go out from the tip, ridge and gully by turns; the ridge that comes toward the viewer always parts light from shade
  const id = newId(), H = R * (1.35 + r() * 0.45), n = 5, turn = -0.12 + (r() - 0.5) * 0.5, steps = [0, 0.16, 0.36, 0.62, 1], line = 0.4 + r() * 0.16, rays: V3[][] = [];
  for (let k = 0; k < n * 2; k++) {
    const ridge = k % 2 === 0, a0 = Math.PI / 2 + turn + (k / (n * 2)) * 6.283 + (k ? (r() - 0.5) * 0.3 : 0), long = R * (ridge ? 0.94 + r() * 0.24 : 0.78 + r() * 0.12), ray: V3[] = []; let a = a0;
    for (let q = 0; q < steps.length; q++) {
      const t = steps[q]!, zig = ridge ? (q % 2 ? 1 : -1) * (0.14 + r() * 0.16) : (r() - 0.5) * 0.1; a = a0 + zig * (q > 0 ? 1 : 0);
      const fall = ridge ? (1 - t) ** 1.2 : (1 - t) ** 1.5 * 0.98; ray.push([x + Math.cos(a) * long * t, y - 0.08 + (q ? H * fall * (0.95 + r() * 0.1) : H), z + Math.sin(a) * long * t * 1.12]);
    }
    rays.push(ray);
  }
  const caps = rays.map(() => line + (r() - 0.5) * 0.24);
  for (let k = 0; k < rays.length; k++) {
    const A = rays[k]!, B = rays[(k + 1) % rays.length]!, side = -(A[3]![0] + B[3]![0] - 2 * x) / R, sun = side > 0 ? 0.25 : -0.55, cap = (caps[k]! + caps[(k + 1) % rays.length]!) / 2;
    for (let q = 0; q < steps.length - 1; q++) {
      const white = snow && steps[q]! < cap - (q > 1 && r() > 0.72 ? 0.3 : 0) + (q === 3 && r() > 0.6 ? 0.2 : 0), low = q === steps.length - 2, p: Paint = { ramp: white ? 'snow' : ramp, pat: white ? 'none' : 'crag', id, tone: (white ? -0.1 : 0.3 - steps[q]! * 0.6 - (low ? 0.1 : 0)) + sun };
      if (q === 0) { m.face([A[0]!, B[1]!, A[1]!], p); continue; }
      if ((k + q) % 2) { m.face([A[q]!, B[q]!, A[q + 1]!], p); m.face([B[q]!, B[q + 1]!, A[q + 1]!], p); } else { m.face([A[q]!, B[q]!, B[q + 1]!], p); m.face([A[q]!, B[q + 1]!, A[q + 1]!], p); }
    }
  }
  // scree at its foot
  for (let i = 0; i < 4; i++) { const a = r() * 3.4 - 0.13, q = R * (0.86 + r() * 0.2), s = 0.04 + r() * 0.05; m.ball(x + Math.cos(a) * q, y + s * 0.6, z + Math.sin(a) * q * 1.12, s * 1.2, s, s, { ramp, pat: 'rock', id: 229 }, 6, 4); }
}

/**
 * Mountains: a rough foot over all their tiles, and out of it peaks, each with ridges that zigzag down from its tip and gullies between them.
 * Every face is flat, so that the side toward the sun and the one away from it meet along clean lines.
 */
export function mountains(m: Mesh, g: Grid, land: Land, [M, L]: [number, number], ramp: Ramp = 'rockwarm', snow = false, tree?: (x: number, y: number, s: number) => void) {
  const is = (x: number, y: number) => g.at(x, y) === '^', id = newId(), N = 4;
  /** how far inside the range a place is, in tiles */
  const inside = (x: number, y: number) => {
    const tx = Math.floor(x), ty = Math.floor(y); if (!is(tx, ty)) return 0;
    let d = 2; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (!is(tx + i, ty + j)) d = Math.min(d, Math.hypot(Math.max(tx + i - x, x - tx - i - 1, 0), Math.max(ty + j - y, y - ty - j - 1, 0)));
    return d;
  };
  const high = (x: number, y: number) => { const e = inside(x, y) - noise2(x * 1.9, y * 1.9, 12) * 0.2; return e <= 0 ? -0.05 : (0.1 + noise2(x * 1.7, y * 1.7, 9) * 0.3) * Math.min(1, e * 2.1) - 0.05; };
  peaks(m, g, land, [M, L], inside, ramp, snow);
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
