/**
 * The brush behind the portraits. Shapes are laid down flat, tone by tone, on a canvas four times too big, and then every four by four
 * become one pixel: the colour most of them have, or a mix where two share it. So edges are clean, and there is never a colour off the ramps but for those mixes.
 */
import { tone, type Ramp } from '../../gfx/palette.ts';

export const N = 160;
const S = 4;
export type Pt = [number, number];
export type Shape = Path2D;
/** a closed shape from points: "x,y" is passed smoothly, "x,y!" is a corner */
export function shape(text: string, open = false): Shape {
  const p = text.trim().split(/\s+/).map((q) => { const [x, y] = q.replace('!', '').split(',').map(Number); return { x: x!, y: y!, hard: q.endsWith('!') }; });
  return curve(p.map((q) => [q.x, q.y] as Pt), p.map((q) => q.hard), open);
}
/** bends everything that is drawn while it is set, so that a head of another build keeps its hair, hat and beard fitting */
let bent: ((x: number, y: number) => Pt) | null = null;
export const bend = (f: typeof bent) => { bent = f; };
const B = (p: Pt[]) => (bent ? p.map(([x, y]) => bent!(x, y)) : p);
export function curve(p0: Pt[], hard: boolean[] = [], open = false): Shape {
  const p = B(p0);
  const s = new Path2D(), n = p.length, at = (i: number) => p[open ? Math.max(0, Math.min(n - 1, i)) : (i + n) % n]!, k = 1 / 6;
  s.moveTo(...p[0]!);
  for (let i = 0; i < (open ? n - 1 : n); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), hb = hard[i], hc = hard[(i + 1) % n];
    const o: Pt = hb ? [b[0] + (c[0] - b[0]) / 3, b[1] + (c[1] - b[1]) / 3] : [b[0] + (c[0] - a[0]) * k, b[1] + (c[1] - a[1]) * k], q: Pt = hc ? [c[0] - (c[0] - b[0]) / 3, c[1] - (c[1] - b[1]) / 3] : [c[0] - (d[0] - b[0]) * k, c[1] - (d[1] - b[1]) * k];
    s.bezierCurveTo(...o, ...q, ...c);
  }
  if (!open) s.closePath(); return s;
}
export const oval = (x0: number, y0: number, rx: number, ry: number, turn = 0) => { const s = new Path2D(), [[x, y]] = B([[x0, y0]]) as [Pt]; s.ellipse(x, y, rx, ry, turn, 0, 7); return s; };
/** a line that swells and runs out: widths along the way, 0 to 1 */
export function brush(p0: Pt[], w: (t: number) => number): Shape {
  const p = B(p0), way: Pt[] = [], n = p.length, at = (i: number) => p[Math.max(0, Math.min(n - 1, i))]!, M = 9;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < M; j++) { const t = j / M, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); way.push([f(0), f(1)]); }
  way.push(p[n - 1]!);
  const L: Pt[] = [], R: Pt[] = [], m = way.length;
  way.forEach((q, i) => { const a = way[Math.max(0, i - 1)]!, b = way[Math.min(m - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = w(i / (m - 1)), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([q[0] + nx * r, q[1] + ny * r]); R.push([q[0] - nx * r, q[1] - ny * r]); });
  const s = new Path2D(); [...L, ...R.reverse()].forEach((q, i) => (i ? s.lineTo(...q) : s.moveTo(...q))); s.closePath(); return s;
}
export type Form = { /** tone of the lit side */ t?: number; /** how far the shade comes in from the right and from below */ sh?: Pt; shade?: number; /** how far the bright part keeps from the edge */ li?: Pt; light?: number; /** weight of the line round it, 0 = none */ line?: number; ink?: number };

export class Pen {
  c: OffscreenCanvas; g: OffscreenCanvasRenderingContext2D;
  constructor() { this.c = new OffscreenCanvas(N * S, N * S); this.g = this.c.getContext('2d', { willReadFrequently: true })!; this.g.scale(S, S); this.g.lineJoin = 'round'; this.g.lineCap = 'round'; }
  fill(s: Shape, r: Ramp, t: number) { this.g.fillStyle = tone(r, t); this.g.fill(s); }
  line(s: Shape, r: Ramp, t: number, w = 0.9) { this.g.strokeStyle = tone(r, t); this.g.lineWidth = w; this.g.stroke(s); }
  /** draws only inside a shape */
  inside(s: Shape, f: () => void) { this.g.save(); this.g.clip(s); f(); this.g.restore(); }
  move(dx: number, dy: number, f: () => void) { this.g.save(); this.g.translate(dx, dy); f(); this.g.restore(); }
  /** a round thing: shade on its lower right, light towards the upper left, a thin line round it in its own darkest tone */
  form(s: Shape, r: Ramp, o: Form = {}) {
    const t = o.t ?? 3, sh = o.sh ?? [2, 2];
    this.inside(s, () => {
      this.fill(s, r, o.shade ?? t - 1); this.move(-sh[0], -sh[1], () => this.fill(s, r, t));
      if (o.li) { const [x, y] = o.li; this.g.save(); this.g.clip(offset(s, x, y)); this.move(-x, -y, () => this.fill(s, r, o.light ?? t + 1)); this.g.restore(); }
    });
    if (o.line !== 0) this.line(s, r, o.ink ?? 0, o.line ?? 0.9);
  }
  /** the finished picture, a dark line round the whole */
  done(outline = '#17101f'): HTMLCanvasElement {
    const out = document.createElement('canvas'); out.width = out.height = N;
    const src = new Uint32Array(this.g.getImageData(0, 0, N * S, N * S).data.buffer), g = out.getContext('2d')!, im = g.createImageData(N, N), d = new Uint32Array(im.data.buffer), mix = (a: number, b: number) => (((a & 255) + (b & 255)) >> 1) | ((((a >> 8) & 255) + ((b >> 8) & 255) >> 1) << 8) | ((((a >> 16) & 255) + ((b >> 16) & 255) >> 1) << 16) | (255 << 24);
    const seen = new Map<number, number>();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      seen.clear(); let no = 0;
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const v = src[(y * S + j) * N * S + x * S + i]!; if (v >>> 24 < 128) no++; else seen.set(v, (seen.get(v) ?? 0) + (this.known.has(v >>> 0) ? 1 : 0.4)); }
      if (no > 8) continue;
      let a = 0, na = 0, b = 0, nb = 0; for (const [v, k] of seen) if (k > na) { b = a; nb = na; a = v; na = k; } else if (k > nb) { b = v; nb = k; }
      d[y * N + x] = ((nb > na * 0.62 && no === 0 ? mix(a, b) : a) | (255 << 24)) >>> 0;
    }
    const ink = parseInt(outline.slice(5, 7) + outline.slice(3, 5) + outline.slice(1, 3), 16) | (255 << 24), edge: number[] = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!d[y * N + x]) { const o = (i: number, j: number) => x + i >= 0 && x + i < N && y + j >= 0 && y + j < N && d[(y + j) * N + x + i]! !== 0; if (o(1, 0) || o(-1, 0) || o(0, 1) || o(0, -1)) edge.push(y * N + x); }
    for (const i of edge) d[i] = ink >>> 0;
    g.putImageData(im, 0, 0); return out;
  }
  known = KNOWN;
}
function offset(s: Shape, x: number, y: number) { const p = new Path2D(); p.addPath(s, new DOMMatrix([1, 0, 0, 1, x * 0.55, y * 0.55])); return p; }
import { RAMPS } from '../../gfx/palette.ts';
const KNOWN = new Set<number>(RAMPS.flatMap((r) => [0, 1, 2, 3, 4, 5].map((t) => { const h = tone(r, t); return (parseInt(h.slice(5, 7) + h.slice(3, 5) + h.slice(1, 3), 16) | (255 << 24)) >>> 0; })));
