/** The banner on the first page: a great square of cloth on a pole, that waves in a loop of shapes made once. */
import * as THREE from 'three';
import { Prop } from '../figure/prop.ts';
import type { Ramp } from '../gfx/palette.ts';
import type { Stage } from '../gfx/stage.ts';
import { Mesh, newId, type V3 } from '../gfx/mesh.ts';
import { DZ } from '../gfx/stage.ts';

/** what the cloth shows, square by square: a hem, and a swallow that flies up across the field */
const W = 66, H = 56;
/** half of the swallow, from its beak down one wing to the fork of its tail */
const HALF: [number, number][] = [[0, 0.68], [0.07, 0.6], [0.12, 0.46], [0.24, 0.47], [0.42, 0.44], [0.62, 0.34], [0.82, 0.16], [1.0, -0.12], [1.08, -0.34], [0.9, -0.14], [0.7, 0], [0.48, 0.07], [0.27, 0.07], [0.16, 0.02], [0.13, -0.16], [0.16, -0.36], [0.26, -0.62], [0.4, -0.98], [0.22, -0.74], [0.08, -0.52], [0, -0.42]];
const inHalf = (u: number, v: number) => { let on = false; for (let i = 0, j = HALF.length - 1; i < HALF.length; j = i++) { const [a, b] = HALF[i]!, [c, d] = HALF[j]!; if (b > v !== d > v && u < ((c - a) * (v - b)) / (d - b) + a) on = !on; } return on; };
function arms(i: number, j: number): [Ramp, number] {
  const e = Math.min(i, j, W - 1 - i, H - 1 - j); if (e < 2) return ['gold', e ? 0.5 : -0.5]; if (e === 3) return ['gold', -0.4];
  const x = (i + 0.5 - W * 0.49) / 23.5, y = (H * 0.49 - j - 0.5) / 23.5, c = Math.cos(0.62), n = Math.sin(0.62), v = x * n + y * c, w = x * c - y * n, u = Math.abs(w);
  return inHalf(u, v) ? ['white', (v > 0.42 && u < 0.13 ? -1.1 : -0.45) - (w > 0 ? 0.35 : 0)] : ['crimson', 0];
}
const BEATS = 16;
const WIDE = 1.62, HIGH = 1.36, POLE = 3.08;

function cloth(t: number): THREE.BufferGeometry {
  const m = new Mesh(), id = newId();
  // folds run down and outward from the upper corner at the pole, where the cloth is held
  const fold = (u: number, v: number) => (u * 6.1 + v * 2.4) * (1 + 0.12 * Math.sin(v * 3)) - t * 6.283;
  const at = (i: number, j: number): V3 => {
    const u = i / W, v = j / H, a = fold(u, v), k = u ** 0.75;
    return [0.03 + u * WIDE * (0.955 + 0.02 * Math.cos(a)) - 0.05 * u * v, POLE - 0.1 - v * HIGH * (1 - 0.03 * u) - k * 0.085 * Math.sin(a - 0.7) - u * u * 0.12, Math.sin(a) * 0.15 * k];
  };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const [ramp, tone] = arms(i, j), u = (i + 0.5) / W, v = (j + 0.5) / H, a = fold(u, v), s = (Math.cos(a + 0.5) + 0.32 * Math.cos(a * 2.3 + v * 5)) * Math.min(1, u * 2.2 + 0.15);
    m.face([at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)], { ramp, id, tone: tone + s * 0.85, pat: 'none' }, undefined, [0, 0.35, 1]);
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
