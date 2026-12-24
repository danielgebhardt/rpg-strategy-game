/**
 * The painter behind the portraits. Shapes are masks with soft edges (how much of each pixel they cover); a shape is
 * filled in a few flat tones, picked by pretending it is a rounded body lit from the top left. Seams between shapes are drawn
 * one pixel wide in the darkest tone of what they go round, and the figure gets a hard outline at the end.
 */
import type { Ramp } from './charfig';
import { mix, PixelCanvas, type RGB } from './pixel';

export const SIZE = 96;
export type Mask = Float32Array;
/** x, y, x, y, ... of a smooth line */
export type Line = number[];

const at = (x: number, y: number) => y * SIZE + x;
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

/** A tone of a ramp, also between two of them. */
export function tone(r: Ramp, t: number): RGB {
  t = clamp(t, 0, r.length - 1);
  const i = Math.floor(t);
  return i === t ? r[i] : mix(r[i], r[i + 1], t - i);
}

/** Points along a smooth line through the ones given. */
function smooth(l: Line, closed: boolean, step = 6): [number, number][] {
  const n = l.length / 2;
  const p = (i: number): [number, number] => {
    const k = closed ? (i + n) % n : clamp(i, 0, n - 1);
    return [l[k * 2], l[k * 2 + 1]];
  };
  const out: [number, number][] = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    for (let s = 0; s < step; s++) {
      const t = s / step;
      const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  if (!closed) out.push(p(n - 1));
  return out;
}

export interface FillOpts {
  /** the tone where the light neither falls nor fails (3 = the colour itself) */
  t?: number;
  /** how round it is: pixels from its edge to where it is flat */
  round?: number;
  /** how many tones the light adds and takes */
  amp?: number;
  /** only where this mask is */
  clip?: Mask;
  /** the dark line at its rim, 0 to 1 */
  edge?: number;
  max?: number;
  min?: number;
  /** changes the tone at a pixel */
  fold?: (x: number, y: number) => number;
}

export class Painter {
  private rgb = new Float32Array(SIZE * SIZE * 3);
  private a = new Float32Array(SIZE * SIZE);
  /** the shape is moved, turned and grown by this (the head) */
  private m = [1, 0, 0, 1, 0, 0];
  private scale = 1;

  /** Everything painted in `f` is grown by `s` and turned by `turn` round (cx, cy), then moved. */
  within(cx: number, cy: number, s: number, turn: number, dx: number, dy: number, f: () => void) {
    const [m, k] = [this.m, this.scale];
    const [c, q] = [Math.cos(turn) * s, Math.sin(turn) * s];
    this.m = [c, q, -q, c, cx + dx - c * cx + q * cy, cy + dy - q * cx - c * cy];
    this.scale = s;
    f();
    this.m = m;
    this.scale = k;
  }
  private put(l: Line): Line {
    const [a, b, c, d, e, f] = this.m;
    const o: Line = [];
    for (let i = 0; i < l.length; i += 2) o.push(a * l[i] + c * l[i + 1] + e, b * l[i] + d * l[i + 1] + f);
    return o;
  }

  // ------------------------------------------------------------------ shapes
  /** Inside a closed line, smooth unless `sharp`. */
  blob(l: Line, sharp = false): Mask {
    const q = this.put(l);
    const pts = sharp ? q.reduce<[number, number][]>((o, v, i) => (i % 2 ? o : [...o, [v, q[i + 1]]]), []) : smooth(q, true);
    const out = new Float32Array(SIZE * SIZE);
    const ROWS = 4;
    const ys = pts.map((q) => q[1]);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(SIZE, Math.max(...ys)); y++)
      for (let r = 0; r < ROWS; r++) {
        const sy = y + (r + 0.5) / ROWS;
        const xs: number[] = [];
        for (let i = 0; i < pts.length; i++) {
          const [ax, ay] = pts[i];
          const [bx, by] = pts[(i + 1) % pts.length];
          if ((ay <= sy && by > sy) || (by <= sy && ay > sy)) xs.push(ax + ((sy - ay) / (by - ay)) * (bx - ax));
        }
        xs.sort((u, v) => u - v);
        for (let i = 0; i + 1 < xs.length; i += 2) {
          const [x0, x1] = [Math.max(0, xs[i]), Math.min(SIZE, xs[i + 1])];
          for (let x = Math.floor(x0); x < x1; x++) out[at(x, y)] += Math.max(0, Math.min(x + 1, x1) - Math.max(x, x0)) / ROWS;
        }
      }
    return out;
  }
  oval(cx: number, cy: number, rx: number, ry: number, turn = 0): Mask {
    const l: Line = [];
    for (let i = 0; i < 12; i++) {
      const [c, s] = [Math.cos((i / 12) * Math.PI * 2) * rx, Math.sin((i / 12) * Math.PI * 2) * ry];
      l.push(cx + c * Math.cos(turn) - s * Math.sin(turn), cy + c * Math.sin(turn) + s * Math.cos(turn));
    }
    return this.blob(l);
  }
  /** A brush stroke; `wide` gives its width from its start (0) to its end (1). */
  stroke(l: Line, wide: number | ((t: number) => number)): Mask {
    const pts = smooth(this.put(l), false, 8);
    const out = new Float32Array(SIZE * SIZE);
    const w = (t: number) => (typeof wide === 'number' ? wide : wide(t)) * this.scale;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      const [r0, r1] = [w(i / (pts.length - 1)) / 2, w((i + 1) / (pts.length - 1)) / 2];
      const m = Math.max(r0, r1) + 1;
      const len = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
      for (let y = Math.max(0, Math.floor(Math.min(ay, by) - m)); y < Math.min(SIZE, Math.max(ay, by) + m); y++)
        for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - m)); x < Math.min(SIZE, Math.max(ax, bx) + m); x++) {
          const u = clamp(((x + 0.5 - ax) * (bx - ax) + (y + 0.5 - ay) * (by - ay)) / len);
          const r = r0 + (r1 - r0) * u;
          const d = Math.hypot(x + 0.5 - ax - (bx - ax) * u, y + 0.5 - ay - (by - ay) * u);
          // a line thinner than a pixel is a fainter pixel
          const v = clamp(r - d + 0.5) * Math.min(1, r * 2.2);
          if (v > out[at(x, y)]) out[at(x, y)] = v;
        }
    }
    return out;
  }
  both(a: Mask, b: Mask): Mask {
    return a.map((v, i) => Math.max(v, b[i]));
  }
  inside(a: Mask, b: Mask): Mask {
    return a.map((v, i) => v * b[i]);
  }
  without(a: Mask, b: Mask): Mask {
    return a.map((v, i) => v * (1 - b[i]));
  }

  // ------------------------------------------------------------------ paint
  private lay(i: number, c: RGB, v: number) {
    if (v <= 0) return;
    const a = this.a[i];
    const n = v + a * (1 - v);
    for (let k = 0; k < 3; k++) {
      const s = (c >> (16 - 8 * k)) & 255;
      this.rgb[i * 3 + k] = (s * v + this.rgb[i * 3 + k] * a * (1 - v)) / n;
    }
    this.a[i] = n;
  }
  /** One flat colour; `a` = how strongly. */
  flat(m: Mask, c: RGB, a = 1, clip?: Mask) {
    for (let i = 0; i < m.length; i++) if (m[i] > 0.02) this.lay(i, c, m[i] * a * (clip ? clip[i] : 1));
  }
  /** A shape as a rounded body in the tones of its colour. Returns the mask, to paint more within it. */
  fill(m: Mask, r: Ramp, o: FillOpts = {}): Mask {
    const { t = 3, round = 5, amp = 1.2, edge = 0.8, max = 5, min = 1 } = o;
    const k = Math.max(1, Math.round(round * this.scale));
    const box = bounds(m, k * 2 + 2);
    const h = blur(blur(m, k, box), Math.max(1, k >> 1), box);
    for (let y = box[1]; y <= box[3]; y++)
      for (let x = box[0]; x <= box[2]; x++) {
        const i = at(x, y);
        const v = m[i] * (o.clip ? o.clip[i] : 1);
        if (v <= 0.02) continue;
        const g = (a: number, b: number) => h[at(clamp(a, 0, SIZE - 1), clamp(b, 0, SIZE - 1))];
        const lit = ((g(x + 1, y) - g(x - 1, y)) * 0.62 + (g(x, y + 1) - g(x, y - 1)) * 0.78) * k * 1.5;
        const q = Math.round(clamp(t + lit * amp + (o.fold ? o.fold(x, y) : 0), min, max));
        let c = tone(r, q);
        if (edge) {
          // the rim: strong on the side away from the light, faint toward it
          const n = (a: number, b: number) => (a < 0 || b < 0 || a >= SIZE || b >= SIZE ? 1 : m[at(a, b)]);
          const dark = n(x + 1, y) < 0.45 || n(x, y + 1) < 0.45;
          const light = n(x - 1, y) < 0.45 || n(x, y - 1) < 0.45;
          if (dark || light) c = mix(c, r[0], edge * (dark ? 0.9 : 0.55));
        }
        this.lay(i, c, v);
      }
    return m;
  }

  /** The finished picture: hard edges, a dark outline, and nothing see-through. */
  render(): PixelCanvas {
    const p = new PixelCanvas(SIZE, SIZE);
    const on = (x: number, y: number) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && this.a[at(x, y)] >= 0.5;
    const col = (i: number): RGB => (Math.round(this.rgb[i * 3]) << 16) | (Math.round(this.rgb[i * 3 + 1]) << 8) | Math.round(this.rgb[i * 3 + 2]);
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        if (on(x, y)) p.px(x, y, col(at(x, y)));
        else
          for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]])
            if (on(x + dx, y + dy)) {
              p.px(x, y, mix(mix(col(at(x + dx, y + dy)), 0x1c1228, 0.72), 0x1c1228, 0.3));
              break;
            }
      }
    return p;
  }
}

type Box = [x0: number, y0: number, x1: number, y1: number];
/** Where a mask has anything, and `by` pixels round that. */
function bounds(m: Mask, by: number): Box {
  let [x0, y0, x1, y1] = [SIZE, SIZE, -1, -1];
  for (let i = 0; i < m.length; i++)
    if (m[i] > 0) {
      const x = i % SIZE;
      const y = (i / SIZE) | 0;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      y1 = y;
    }
  return [Math.max(0, x0 - by), Math.max(0, y0 - by), Math.min(SIZE - 1, x1 + by), Math.min(SIZE - 1, y1 + by)];
}
function blur(m: Mask, r: number, [x0, y0, x1, y1]: Box): Mask {
  const n = 2 * r + 1;
  const [a, b] = [new Float32Array(m.length), new Float32Array(m.length)];
  // the picture's own rim is not an edge: what is cut off there goes on
  const e = (v: number) => (v < 0 ? 0 : v >= SIZE ? SIZE - 1 : v);
  for (let y = y0; y <= y1; y++) {
    let s = 0;
    for (let x = x0 - r; x <= x0 + r; x++) s += m[at(e(x), y)];
    for (let x = x0; x <= x1; x++) {
      a[at(x, y)] = s / n;
      s += m[at(e(x + r + 1), y)] - m[at(e(x - r), y)];
    }
  }
  for (let x = x0; x <= x1; x++) {
    let s = 0;
    for (let y = y0 - r; y <= y0 + r; y++) s += a[at(x, e(y))];
    for (let y = y0; y <= y1; y++) {
      b[at(x, y)] = s / n;
      s += a[at(x, e(y + r + 1))] - a[at(x, e(y - r))];
    }
  }
  return b;
}
