/**
 * The pen behind the portraits: shapes with an ink line round them, a flat colour and one flat shadow, light from the top left.
 * The picture is an SVG of 200 × 200 units, so it is sharp at any size.
 */
import type { Ramp } from './charfig';
import { mix, type RGB } from './pixel';

export const SIZE = 200;
export const INK = 0x2a1a22;
/** x, y, x, y, ... of a smooth line */
export type Line = number[];
export interface Shape {
  d: string;
  /** cut out of it */
  holes?: string[];
  /** only the part inside these */
  within?: Shape[];
  /** its smaller side, for the weight of its line */
  thin: number;
}
/**
 * What the numbers of a drawing mean. `raw`: units of the picture. `head` and `body`: a grid of 96 × 96 on which hats, clothes and most
 * hair are laid out; it is stretched to where the features sit.
 */
export type Grid = 'raw' | 'head' | 'body';

const n1 = (v: number) => (Math.round(v * 10) / 10).toString();
export const hex = (c: RGB) => `#${c.toString(16).padStart(6, '0')}`;
export function tone(r: Ramp, t: number): RGB {
  t = Math.max(0, Math.min(r.length - 1, t));
  const i = Math.floor(t);
  return i === t ? r[i] : mix(r[i], r[i + 1], t - i);
}
/** A lock of hair: full at its root, then running out in a point. */
export const TAPER = (t: number) => (t < 0.18 ? 0.82 + t : 1 - ((t - 0.18) / 0.82) ** 1.35);
/** A stroke of the brush: thin, full, thin. */
export const SWELL = (t: number) => Math.sin(Math.PI * (0.08 + t * 0.84));

function curve(l: Line, closed: boolean): string {
  const n = l.length / 2;
  const p = (i: number) => {
    const k = closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i));
    return [l[k * 2], l[k * 2 + 1]];
  };
  let d = `M${n1(l[0])} ${n1(l[1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    d += `C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)} ${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])} ${n1(c[1])}`;
  }
  return closed ? `${d}Z` : d;
}
const straight = (l: Line) => `M${l.map((v, i) => n1(v) + (i % 2 && i < l.length - 1 ? 'L' : ' ')).join('')}Z`;
const thinOf = (l: Line) => {
  const [xs, ys] = [l.filter((_, i) => i % 2 === 0), l.filter((_, i) => i % 2 === 1)];
  return Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
};

export interface FillOpts {
  /** the tone of its lit side (3 = the colour itself) */
  t?: number;
  /** how far the shadow comes in from the right and from below */
  round?: number;
  /** weight of the ink line against the usual; 0 = none */
  edge?: number;
  clip?: Shape;
}

export class Pen {
  private out: string[] = [];
  private ids = 0;
  grid: Grid = 'raw';

  on(grid: Grid, f: () => void) {
    const was = this.grid;
    this.grid = grid;
    f();
    this.grid = was;
  }
  put(l: Line): Line {
    if (this.grid === 'raw') return l;
    const head = this.grid === 'head';
    return l.map((v, i) =>
      head
        ? i % 2 ? 86 + (v - 39.6) * (v < 39.6 ? 1.93 : 2.47) : 89 + (v - 44) * (v < 44 ? 2.5 : 2.16)
        : i % 2 ? 200 - (96 - v) * 1.8 : 96 + (v - 50) * 2);
  }
  /** Everything drawn in `f`, grown by `s`, turned round (cx, cy) by so many degrees and moved. */
  within(cx: number, cy: number, s: number, deg: number, dx: number, dy: number, f: () => void) {
    this.out.push(`<g transform="translate(${n1(dx)} ${n1(dy)}) rotate(${n1(deg)} ${cx} ${cy}) translate(${n1(cx * (1 - s))} ${n1(cy * (1 - s))}) scale(${s})">`);
    f();
    this.out.push('</g>');
  }

  // ------------------------------------------------------------------ shapes
  blob(l: Line, sharp = false): Shape {
    const q = this.put(l);
    return { d: sharp ? straight(q) : curve(q, true), thin: thinOf(q) };
  }
  oval(cx: number, cy: number, rx: number, ry: number, turn = 0): Shape {
    const l: Line = [];
    for (let i = 0; i < 12; i++) {
      const [c, s] = [Math.cos((i / 12) * Math.PI * 2) * rx, Math.sin((i / 12) * Math.PI * 2) * ry];
      l.push(cx + c * Math.cos(turn) - s * Math.sin(turn), cy + c * Math.sin(turn) + s * Math.cos(turn));
    }
    return this.blob(l);
  }
  /** A line with a width that may change from its start (0) to its end (1). */
  stroke(l: Line, wide: number | ((t: number) => number)): Shape {
    const q = this.put(l);
    const k = this.grid === 'raw' ? 1 : 2;
    const n = q.length / 2;
    const g = (i: number) => {
      i = Math.max(0, Math.min(n - 1, i));
      return [q[i * 2], q[i * 2 + 1]];
    };
    const pts: [number, number][] = [];
    const STEPS = n > 2 ? 6 : 8;
    for (let i = 0; i < n - 1; i++)
      for (let s = 0; s < STEPS + (i === n - 2 ? 1 : 0); s++) {
        const t = s / STEPS;
        const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
        const f = (e: 0 | 1) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t);
        pts.push([f(0), f(1)]);
      }
    const [left, right]: Line[] = [[], []];
    let most = 0;
    pts.forEach(([x, y], i) => {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(pts.length - 1, i + 1)];
      const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const u = i / (pts.length - 1);
      const w = Math.max(0, ((typeof wide === 'number' ? wide : wide(u)) * k) / 2);
      most = Math.max(most, w * 2);
      const [nx, ny] = [(-(b[1] - a[1]) / m) * w, ((b[0] - a[0]) / m) * w];
      left.push(x + nx, y + ny);
      right.unshift(x - nx, y - ny);
    });
    return { d: straight([...left, ...right]), thin: most };
  }
  both(a: Shape, b: Shape): Shape {
    return { ...a, d: a.d + b.d };
  }
  inside(a: Shape, b: Shape): Shape {
    return { ...a, within: [...(a.within ?? []), b] };
  }
  without(a: Shape, b: Shape): Shape {
    return { ...a, holes: [...(a.holes ?? []), b.d] };
  }

  // ------------------------------------------------------------------ drawing
  /** Draws `body` only where the shape is; `own` = also cut by its own outline. */
  private cut(s: Shape, own: boolean, body: string): string {
    if (own) {
      const id = `c${this.ids++}`;
      this.out.push(`<clipPath id="${id}"><path d="${s.d}"/></clipPath>`);
      body = `<g clip-path="url(#${id})">${body}</g>`;
    }
    if (s.holes) {
      const id = `m${this.ids++}`;
      this.out.push(`<mask id="${id}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="320" height="320"><path d="M-60-60H260V260H-60Z" fill="#fff"/>${s.holes.map((d) => `<path d="${d}" fill="#000"/>`).join('')}</mask>`);
      body = `<g mask="url(#${id})">${body}</g>`;
    }
    for (const w of s.within ?? []) body = this.cut(w, true, body);
    return body;
  }
  flat(s: Shape, c: RGB, a = 1, clip?: Shape) {
    let body = this.cut(s, false, `<path d="${s.d}" fill="${hex(c)}"${a < 1 ? ` opacity="${n1(a * 10) === '10' ? 1 : Math.round(a * 100) / 100}"` : ''}/>`);
    if (clip) body = this.cut(clip, true, body);
    this.out.push(body);
  }
  fill(s: Shape, r: Ramp, o: FillOpts = {}): Shape {
    const { t = 3, round = 5, edge = 1 } = o;
    const by = Math.min(round * 1.5, s.thin * 0.24);
    const lit = tone(r, Math.min(3.4, t));
    const dark = tone(r, Math.min(3.4, t) - 1);
    let body = `<path d="${s.d}" fill="${hex(dark)}"/><path d="${s.d}" fill="${hex(lit)}" transform="translate(${n1(-by)} ${n1(-by * 0.7)})"/>`;
    body = this.cut(s, true, body);
    const w = edge ? (s.thin < 9 ? 1.5 : s.thin < 22 ? 1.9 : 2.3) : 0;
    if (w) {
      const line = (d: string) => `<path d="${d}" fill="none" stroke="${hex(INK)}" stroke-width="${w}" stroke-linejoin="round"/>`;
      body += this.cut({ ...s, d: s.d }, false, line(s.d));
      for (const h of s.holes ?? []) body += this.cut({ d: s.d, thin: 0 }, true, line(h));
    }
    if (o.clip) body = this.cut(o.clip, true, body);
    this.out.push(body);
    return s;
  }
  /** A stroke of ink. */
  ink(l: Line, w: number, c: RGB = INK, prof: (t: number) => number = SWELL, a = 1, clip?: Shape) {
    this.flat(this.stroke(l, (t) => w * prof(t)), c, a, clip);
  }

  svg(): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE * 2}" height="${SIZE * 2}" viewBox="0 0 ${SIZE} ${SIZE}">${this.out.join('')}</svg>`;
  }
}
