/** Trees, bushes, grass and flowers: a core that holds the shape together and hundreds of small cards of leaves around it. */
import type { Rnd } from '../gfx/noise.ts';
import { Mesh, newId, norm, type V3 } from '../gfx/mesh.ts';
import type { Ramp } from '../gfx/palette.ts';

type Clump = { p: V3; r: number };

/** a round head of leaves made of several clumps */
function crown(m: Mesh, rnd: Rnd, clumps: Clump[], ramp: Ramp, id: number, leaf: number, density: number, mid: V3) {
  // the whole crown in three values: light on its upper left, its own green, and dark under the lowest boughs
  const ys = clumps.map((c) => c.p[1]), lo = Math.min(...ys) - 0.12, hi = Math.max(...ys) + 0.14, own = (rnd() - 0.5) * 0.35;
  for (const c of clumps) m.ball(...c.p, c.r * 0.8, c.r * 0.74, c.r * 0.8, { ramp, tone: -1.1, id }, 8, 5);
  for (const c of clumps) {
    const n = Math.round(density * c.r * c.r);
    for (let i = 0; i < n; i++) {
      // evenly spread over a ball, a little uneven
      const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + rnd() * 0.7, q = Math.sqrt(1 - y * y);
      const d: V3 = [Math.cos(a) * q, y, Math.sin(a) * q];
      if (d[1] < -0.75) continue;
      const r = c.r * (0.88 + rnd() * 0.2);
      const p: V3 = [c.p[0] + d[0] * r, c.p[1] + d[1] * r * 0.9, c.p[2] + d[2] * r];
      // lit partly as its clump, partly as the whole crown
      const w = norm([p[0] - mid[0], (p[1] - mid[1]) * 1.1, p[2] - mid[2]]);
      const nn = norm([d[0] * 0.62 + w[0] * 0.55, d[1] * 0.62 + w[1] * 0.55 + 0.12, d[2] * 0.62 + w[2] * 0.55]);
      const s = leaf * (0.85 + rnd() * 0.4);
      m.card(p, nn, s, s, { ramp, pat: 'leaf', id, sway: 0.35 + p[1] * 0.5, tone: own + (d[1] < -0.2 ? -0.75 : 0) + Math.min(0.35, ((p[1] - lo) / (hi - lo) - 0.62) * 1.5) });
    }
  }
}

export function tree(m: Mesh, rnd: Rnd, x: number, y: number, z: number, size: number, ramp: Ramp = 'leaf') {
  const id = newId(), H = size * (1.05 + rnd() * 0.2), lean = (rnd() - 0.5) * 0.12;
  m.tube([[x, y - 0.05, z], [x + lean * 0.4, y + H * 0.28, z], [x + lean, y + H * 0.6, z]], [size * 0.1, size * 0.065, size * 0.04], { ramp: 'bark', pat: 'bark', id }, { seg: 6 });
  for (let i = 0; i < 3; i++) { const a = rnd() * 6.28; m.tube([[x, y + 0.05 * size, z], [x + Math.cos(a) * size * 0.2, y - 0.03, z + Math.sin(a) * size * 0.2]], [size * 0.05, size * 0.015], { ramp: 'bark', pat: 'bark', id }, { seg: 5 }); }
  const mid: V3 = [x + lean, y + H * 0.7, z];
  const clumps: Clump[] = [{ p: [mid[0], y + H * 0.86, mid[2]], r: size * 0.3 }];
  const n = 5 + Math.floor(rnd() * 2), a0 = rnd() * 6.28;
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * 6.28 + (rnd() - 0.5) * 0.5, r = size * (0.27 + rnd() * 0.07);
    clumps.push({ p: [mid[0] + Math.cos(a) * r, y + H * (0.56 + rnd() * 0.13), mid[2] + Math.sin(a) * r], r: size * (0.21 + rnd() * 0.06) });
  }
  crown(m, rnd, clumps, ramp, id, 0.26, 330, mid);
}

export function pine(m: Mesh, rnd: Rnd, x: number, y: number, z: number, size: number, ramp: Ramp = 'pine', snow = false) {
  // boughs hang in skirts that overlap, each narrower than the one below, so that it is a ragged cone from the side as well as from above
  const id = newId(), H = size * (1.55 + rnd() * 0.5), own = (rnd() - 0.5) * 0.4, layers = 7, lean = (rnd() - 0.5) * 0.06 * size;
  m.tube([[x, y - 0.05, z], [x, y + H * 0.3, z]], [size * 0.075, size * 0.05], { ramp: 'bark', pat: 'bark', id }, { seg: 6 });
  m.lathe(x, y + H * 0.14, z, [[size * 0.3, 0], [0.01, H * 0.82]], { ramp, tone: -1.3, id }, { seg: 8 });
  for (let l = 0; l < layers; l++) {
    const t = l / (layers - 1), r = size * (0.43 * (1 - t) ** 0.9 + 0.045), h = y + H * (0.17 + t * 0.7), n = Math.max(4, Math.round(13 * (1 - t) + 4)), up = (H * 0.7) / layers;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28 + l * 0.7 + rnd() * 0.35, long = 0.82 + rnd() * 0.32;
      for (const [k, dy] of [[1, -0.12], [0.66, 0.42], [0.36, 0.95]] as const) {
        if (k < 0.5 && i % 2) continue;
        const d: V3 = [Math.cos(a), 0.36 + (1 - k) * 0.5, Math.sin(a)], q = r * k * long, w = 0.17 + 0.13 * (1 - t);
        m.card([x + lean * t + Math.cos(a) * q, h + up * dy - (long - 0.98) * 0.1 * size, z + Math.sin(a) * q], norm(d), w, w * 0.82, { ramp: snow && (k < 1 || i % 3 === 0) ? 'snow' : ramp, pat: 'needle', id, sway: 0.25 + t * 0.6, tone: own + (1 - k) * 0.5 - (k === 1 ? 0.1 : 0) + (snow ? 0 : (t - 0.55) * 1.3 - (Math.cos(a) > 0.35 ? 0.4 : 0)) });
      }
    }
  }
  m.card([x + lean, y + H * 0.99, z], [-0.3, 0.8, 0.4], 0.1, 0.22, { ramp: snow ? 'snow' : ramp, pat: 'needle', id, sway: 0.8, tone: 0.5 });
}

export function bush(m: Mesh, rnd: Rnd, x: number, y: number, z: number, size: number, ramp: Ramp = 'leaf', flowers?: Ramp) {
  const id = newId(), mid: V3 = [x, y + size * 0.16, z];
  const clumps: Clump[] = [{ p: [x, y + size * 0.2, z], r: size * 0.26 }, { p: [x - size * 0.22, y + size * 0.13, z + 0.02], r: size * 0.19 }, { p: [x + size * 0.23, y + size * 0.13, z - 0.02], r: size * 0.2 }];
  crown(m, rnd, clumps, ramp, id, 0.2, 420, mid);
  if (flowers) for (let i = 0; i < 9; i++) { const a = rnd() * 6.28, q = rnd() * 0.36 * size; m.card([x + Math.cos(a) * q, y + size * (0.42 - q * 0.6), z + Math.abs(Math.sin(a)) * q + 0.05], [-0.4, 0.8, 0.4], 0.12, 0.12, { ramp: flowers, pat: 'flower', id, tone: 0.4, sway: 0.2 }); }
}

export const tuft = (m: Mesh, x: number, y: number, z: number, ramp: Ramp, k = 1) => m.card([x, y + 0.085 * k, z], [0, 1, 0], 0.28 * k, 0.22 * k, { ramp, pat: 'blade', id: 0, sway: 0.5, tone: 0 });
export const flower = (m: Mesh, x: number, y: number, z: number, ramp: Ramp) => m.card([x, y + 0.1, z], [-0.5, 0.75, 0.3], 0.16, 0.16, { ramp, pat: 'flower', id: 0, sway: 0.5 });
export const reeds = (m: Mesh, x: number, y: number, z: number, k = 1) => m.card([x, y + 0.2 * k, z], [-0.2, 0.9, 0.3], 0.28, 0.44 * k, { ramp: 'olive', pat: 'reed', id: 0, sway: 0.9 });
