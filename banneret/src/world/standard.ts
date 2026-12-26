/** The banner on the first page: a great square of cloth on a pole, that waves in a loop of shapes made once. */
import * as THREE from 'three';
import { Prop } from '../figure/prop.ts';
import type { Ramp } from '../gfx/palette.ts';
import type { Stage } from '../gfx/stage.ts';
import { Mesh, newId, type V3 } from '../gfx/mesh.ts';
import { DZ } from '../gfx/stage.ts';

/** what the cloth shows, square by square: a hem, and a swallow that flies up across the field */
const W = 38, H = 32;
function arms(i: number, j: number): [Ramp, number] {
  if (i < 1 || j < 1 || i >= W - 2 || j >= H - 1) return ['gold', 0.2];
  const x = (i + 0.5 - W * 0.5) / 13.2, y = (H * 0.5 - j - 0.5) / 13.2, c = Math.cos(0.72), n = Math.sin(0.72), v = x * n + y * c, u = Math.abs(x * c - y * n);
  const lead = 0.36 + 0.3 * u - 1.02 * u * u, back = lead - 0.44 * (1 - u) ** 0.75 - 0.03, t = (-0.18 - v) / 0.92;
  const wing = u < 1.02 && v < lead && v > back, body = (u / 0.15) ** 2 + ((v - 0.12) / 0.56) ** 2 < 1, tail = t > 0 && t < 1 && Math.abs(u - 0.04 - 0.34 * t ** 1.4) < 0.1 * (1 - t) + 0.035;
  return body && v > 0.45 ? ['white', -0.6] : wing || body || tail ? ['white', 0] : ['crimson', 0];
}
const BEATS = 20;
const WIDE = 1.5, HIGH = 1.28, POLE = 2.95;

function cloth(t: number): THREE.BufferGeometry {
  const m = new Mesh(), id = newId();
  const at = (i: number, j: number): V3 => {
    const u = i / W, v = j / H, a = u * 7.2 - t * 6.283 + v * 1.1, k = u ** 0.8;
    return [0.03 + u * WIDE * (0.965 + 0.02 * Math.cos(a)), POLE - 0.1 - v * HIGH - k * 0.055 * Math.sin(a - 0.7) - u * u * 0.07, Math.sin(a) * 0.13 * k];
  };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const [ramp, tone] = arms(i, j), s = Math.cos((i / W) * 7.2 - t * 6.283 + (j / H) * 1.1 + 0.5) * Math.min(1, (i / W) * 1.6);
    m.face([at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)], { ramp, id, tone: tone + s * 0.95, pat: 'cloth' }, undefined, [0, 0.35, 1]);
  }
  // ribbons tied below the cloth
  const rib: Ramp[] = ['blue', 'white', 'green', 'gold']; rib.forEach((r, n) => { const y0 = POLE - 0.2 - HIGH - n * 0.055, L = 0.42 + (n % 3) * 0.1, q = 7; const p = (i: number): [number, number, number] => { const u = i / q, a = u * 5 - t * 6.283 + n * 1.7; return [0.02 + u * L, y0 - u * u * 0.22 - u * 0.05 + Math.sin(a) * 0.045 * u, 0.03 + Math.cos(a) * 0.05 * u]; }; const w = 0.026; for (let i = 0; i < q; i++) { const a = p(i), b = p(i + 1); m.face([[a[0], a[1] - w, a[2]], [b[0], b[1] - w, b[2]], [b[0], b[1] + w, b[2]], [a[0], a[1] + w, a[2]]], { ramp: r, id: id + 1 + n, tone: Math.sin(i * 1.4 - t * 6.283 + n) * 0.5, pat: 'cloth' }, undefined, [0, 0.35, 1]); } });
  const pole = newId(); m.tube([[0, -0.1, 0], [0, POLE, 0]], [0.036, 0.028], { ramp: 'wood', id: pole, tone: 0.2 }, { seg: 7 }); m.lathe(0, POLE, 0, [[0.028, 0], [0.06, 0.03], [0.03, 0.07], [0.055, 0.14], [0, 0.32]], { ramp: 'gold', id: newId(), tone: 0.4 }, { seg: 8 });
  return m.build();
}
let loop: THREE.BufferGeometry[] | null = null;
export class Standard extends Prop {
  private t = 0;
  constructor(stage: Stage, x: number, y: number, z: number) { loop ??= Array.from({ length: BEATS }, (_, i) => cloth(i / BEATS)); super(stage, loop[0]!); this.at.set(x, y, z * DZ); this.update(); }
  step(dt: number) { this.t += dt * 0.62; this.mesh.geometry = loop![Math.floor((this.t % 1) * BEATS)]!; }
}
