/**
 * Shapes are collected into one big buffer: a whole map is a single draw. Each corner carries where it is, which way it faces,
 * what it is made of (ramp, tone, pattern) and how it moves (wind, bone).
 */
import * as THREE from 'three';
import { row, type Ramp } from './palette.ts';

export type V3 = [number, number, number];
/** patterns a surface can have; the numbers are the ones the shader knows */
export const PAT = {
  none: 0, ground: 1, leaf: 2, blade: 3, rock: 4, masonry: 5, planks: 6, tiles: 7, thatch: 8, bark: 9, needle: 10, flower: 11, cobble: 12, timber: 13,
  water: 14, flag: 15, floor: 16, glow: 17, bush: 18, brick: 19, cloth: 20, mail: 21, face: 22, plate: 23, hair: 24, grain: 25, reed: 26, carpet: 27, wave: 28, feather: 29, scales: 30, crag: 31,
} as const;
export type Pat = keyof typeof PAT;
export type Paint = { ramp: Ramp; tone?: number; pat?: Pat; id?: number; sway?: number; bone?: number };

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const mix3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

let ids = 0;
/** a new number for one thing, so that its edge against the next thing can be found */
export const newId = () => (ids = (ids % 250) + 1);

export class Mesh {
  pos: number[] = [];
  nor: number[] = [];
  uv: number[] = [];
  mat: number[] = [];
  ext: number[] = [];
  idx: number[] = [];
  /** where shapes are put: a matrix on a stack */
  m = new THREE.Matrix4();
  private stack: THREE.Matrix4[] = [];
  private nm = new THREE.Matrix3();
  private t = new THREE.Vector3();

  get count() { return this.pos.length / 3; }

  at(x: number, y: number, z: number, turn = 0, scale: number | V3 = 1, body: () => void = () => {}) {
    this.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, 0)), typeof scale === 'number' ? new THREE.Vector3(scale, scale, scale) : new THREE.Vector3(...scale)), body);
  }
  push(m: THREE.Matrix4, body: () => void) {
    this.stack.push(this.m.clone());
    this.m.multiply(m);
    this.nm.getNormalMatrix(this.m);
    body();
    this.m = this.stack.pop()!;
    this.nm.getNormalMatrix(this.m);
  }

  /** how fine the patterns on a thing are: a thing that is made bigger keeps its tiles and stones the size they were */
  grain = 1;
  vert(p: V3, n: V3, uv: [number, number], pa: Paint, corner: [number, number] = [0, 0]): number {
    this.t.set(...p).applyMatrix4(this.m);
    this.pos.push(this.t.x, this.t.y, this.t.z);
    this.t.set(...n).applyMatrix3(this.nm).normalize();
    this.nor.push(this.t.x, this.t.y, this.t.z);
    this.uv.push(uv[0] * this.grain, uv[1] * this.grain);
    this.mat.push(row(pa.ramp), pa.tone ?? 0, PAT[pa.pat ?? 'none'], pa.id ?? 0);
    this.ext.push(corner[0], corner[1], pa.sway ?? 0, pa.bone ?? 0);
    return this.count - 1;
  }
  tri(a: number, b: number, c: number) { this.idx.push(a, b, c); }

  /** a flat face through its corners, counter-clockwise as seen from outside */
  face(ps: V3[], pa: Paint, uvs?: [number, number][], n?: V3) {
    const nn = n ?? norm(cross(sub(ps[1]!, ps[0]!), sub(ps[ps.length - 1]!, ps[0]!)));
    const e = norm(sub(ps[1]!, ps[0]!)), f = cross(nn, e);
    const is = ps.map((p, i) => {
      const d = sub(p, ps[0]!);
      return this.vert(p, nn, uvs?.[i] ?? [d[0] * e[0] + d[1] * e[1] + d[2] * e[2], d[0] * f[0] + d[1] * f[1] + d[2] * f[2]], pa);
    });
    for (let i = 2; i < is.length; i++) this.tri(is[0]!, is[i - 1]!, is[i]!);
  }

  /** a box standing on y, centred on x and z; faces can have their own paint */
  box(x: number, y: number, z: number, w: number, h: number, d: number, pa: Paint, o: { top?: Paint; taper?: number; noTop?: boolean; noBottom?: boolean } = {}) {
    const a = w / 2, b = d / 2, k = o.taper ?? 1, y1 = y + h;
    const lo: V3[] = [[x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b], [x - a, y, z - b]];
    const hi: V3[] = [[x - a * k, y1, z + b * k], [x + a * k, y1, z + b * k], [x + a * k, y1, z - b * k], [x - a * k, y1, z - b * k]];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const u0 = i % 2 ? z : x, len = i % 2 ? d : w;
      this.face([lo[i]!, lo[j]!, hi[j]!, hi[i]!], pa, [[u0, y], [u0 + len, y], [u0 + len, y1], [u0, y1]]);
    }
    if (!o.noTop) this.face([hi[0]!, hi[1]!, hi[2]!, hi[3]!], o.top ?? pa, hi.map((p) => [p[0], p[2]] as [number, number]));
    if (!o.noBottom) this.face([lo[3]!, lo[2]!, lo[1]!, lo[0]!], pa);
  }

  /** a shape turned about its own axis: pairs of radius and height, from the bottom up */
  lathe(x: number, y: number, z: number, prof: [number, number][], pa: Paint, o: { seg?: number; flat?: boolean; sx?: number; sz?: number; cap?: boolean } = {}) {
    const seg = o.seg ?? 10, sx = o.sx ?? 1, sz = o.sz ?? 1;
    const ring = (r: number, h: number, i: number): V3 => {
      const a = (i / seg) * Math.PI * 2;
      return [x + Math.sin(a) * r * sx, y + h, z + Math.cos(a) * r * sz];
    };
    let along = 0;
    for (let k = 1; k < prof.length; k++) {
      const [r0, h0] = prof[k - 1]!, [r1, h1] = prof[k]!;
      const dl = Math.hypot(r1 - r0, h1 - h0) || 1e-6, ny = -(r1 - r0) / dl, nr = (h1 - h0) / dl;
      for (let i = 0; i < seg; i++) {
        const n = (q: number): V3 => {
          const a = (q / seg) * Math.PI * 2;
          return norm([(Math.sin(a) * nr) / sx, ny, (Math.cos(a) * nr) / sz]);
        };
        const [na, nb] = o.flat ? [n(i + 0.5), n(i + 0.5)] : [n(i), n(i + 1)];
        const c = Math.PI * 2 * Math.max(r0, r1);
        const a = this.vert(ring(r0, h0, i), na, [(i / seg) * c, along], pa), b = this.vert(ring(r0, h0, i + 1), nb, [((i + 1) / seg) * c, along], pa);
        const d = this.vert(ring(r1, h1, i + 1), nb, [((i + 1) / seg) * c, along + dl], pa), e = this.vert(ring(r1, h1, i), na, [(i / seg) * c, along + dl], pa);
        this.tri(a, b, d); this.tri(a, d, e);
      }
      along += dl;
    }
    if (o.cap !== false && prof[prof.length - 1]![0] > 0.001) {
      const [r, h] = prof[prof.length - 1]!;
      this.face(Array.from({ length: seg }, (_, i) => ring(r, h, i)), pa, undefined, [0, 1, 0]);
    }
  }

  ball(x: number, y: number, z: number, rx: number, ry: number, rz: number, pa: Paint, seg = 10, rings = 6) {
    const base = this.count;
    for (let j = 0; j <= rings; j++)
      for (let i = 0; i <= seg; i++) {
        const t = (j / rings) * Math.PI, a = (i / seg) * Math.PI * 2;
        const n: V3 = [Math.sin(t) * Math.sin(a), -Math.cos(t), Math.sin(t) * Math.cos(a)];
        this.vert([x + n[0] * rx, y + n[1] * ry, z + n[2] * rz], norm([n[0] / rx, n[1] / ry, n[2] / rz]), [(i / seg) * 6.28 * rx, (j / rings) * 3.14 * ry], pa);
      }
    for (let j = 0; j < rings; j++)
      for (let i = 0; i < seg; i++) {
        const a = base + j * (seg + 1) + i, b = a + 1, c = a + seg + 1, d = c + 1;
        this.tri(a, b, d); this.tri(a, d, c);
      }
  }

  /** a tube along points, each with its own width (and depth) */
  tube(ps: V3[], rs: (number | [number, number])[], pa: Paint, o: { seg?: number; caps?: boolean; up?: V3 } = {}) {
    const seg = o.seg ?? 8;
    let up: V3 = o.up ?? [0, 0, 1];
    const rings: number[][] = [];
    let along = 0;
    for (let k = 0; k < ps.length; k++) {
      const d = norm(sub(ps[Math.min(k + 1, ps.length - 1)]!, ps[Math.max(k - 1, 0)]!));
      if (Math.abs(d[0] * up[0] + d[1] * up[1] + d[2] * up[2]) > 0.98) up = Math.abs(d[0]) > 0.5 ? [0, 1, 0] : [1, 0, 0];
      const s = norm(cross(up, d)), u = cross(d, s);
      const r = rs[k]!, [ra, rb] = typeof r === 'number' ? [r, r] : r;
      if (k) along += Math.hypot(...sub(ps[k]!, ps[k - 1]!));
      const is: number[] = [];
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a);
        const off = add([s[0] * c * ra, s[1] * c * ra, s[2] * c * ra], u, q * rb);
        const n = norm(add([(s[0] * c) / Math.max(ra, 1e-3), (s[1] * c) / Math.max(ra, 1e-3), (s[2] * c) / Math.max(ra, 1e-3)], u, q / Math.max(rb, 1e-3)));
        is.push(this.vert(add(ps[k]!, off), n, [(i / seg) * 6.28 * Math.max(ra, rb), along], pa));
      }
      rings.push(is);
    }
    for (let k = 1; k < rings.length; k++)
      for (let i = 0; i < seg; i++) {
        const a = rings[k - 1]![i]!, b = rings[k - 1]![i + 1]!, c = rings[k]![i + 1]!, d = rings[k]![i]!;
        this.tri(a, b, c); this.tri(a, c, d);
      }
    if (o.caps !== false)
      for (const [k, s] of [[0, -1], [ps.length - 1, 1]] as const) {
        const q = ps[k]!, d = norm(sub(ps[Math.min(k + 1, ps.length - 1)]!, ps[Math.max(k - 1, 0)]!));
        const c = this.vert(q, [d[0] * s, d[1] * s, d[2] * s], [0, 0], pa);
        const is = rings[k]!;
        for (let i = 0; i < seg; i++) s < 0 ? this.tri(c, is[i + 1]!, is[i]!) : this.tri(c, is[i]!, is[i + 1]!);
      }
  }

  /** a card that always faces the camera; it is lit as if it faced `n` */
  card(p: V3, n: V3, w: number, h: number, pa: Paint) {
    const a = this.vert(p, n, [-1, -1], pa, [-w / 2, -h / 2]), b = this.vert(p, n, [1, -1], pa, [w / 2, -h / 2]);
    const c = this.vert(p, n, [1, 1], pa, [w / 2, h / 2]), d = this.vert(p, n, [-1, 1], pa, [-w / 2, h / 2]);
    this.tri(a, b, c); this.tri(a, c, d);
  }

  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.nor), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.uv), 2));
    g.setAttribute('mat', new THREE.BufferAttribute(new Float32Array(this.mat), 4));
    g.setAttribute('ext', new THREE.BufferAttribute(new Float32Array(this.ext), 4));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.idx), 1));
    return g;
  }
}
