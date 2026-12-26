/** Sparks, flames, light and numbers: everything that lives for a moment. Drawn over the lit picture in the same small pixels as the rest. */
import * as THREE from 'three';
import { DZ, type Stage } from '../gfx/stage.ts';
import { tones, type Ramp } from '../gfx/palette.ts';
import { ITEMS } from '../rules/data.ts';

/** what a speck looks like */
export const SHAPE = { square: 0, disc: 1, ring: 2, star: 3, streak: 4, slash: 5, flame: 6, puff: 7, shard: 8, beam: 9, bolt: 10, arrow: 11 } as const;
type Speck = { p: THREE.Vector3; v: THREE.Vector3; g: number; drag: number; age: number; life: number; w: number; h: number; w1: number; h1: number; rot: number; spin: number; ramp: number[][]; from: number; to: number; shape: number; add: number; seed: number; wait: number };
export type V = [number, number, number];
const N = 700;
const rgb = (r: Ramp) => tones(r).map((h) => { const v = parseInt(h.slice(1), 16); return [(v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255]; });
const kept = new Map<Ramp, number[][]>();
const ramp = (r: Ramp) => { let k = kept.get(r); if (!k) kept.set(r, (k = rgb(r))); return k; };
export type Opts = Partial<{ v: V; spread: number; g: number; drag: number; life: number; w: number; h: number; w1: number; h1: number; rot: number; spin: number; ramp: Ramp; from: number; to: number; shape: keyof typeof SHAPE; add: number; wait: number; box: V }>;
type Digit = { text: string; at: V; age: number; kind: string };

export class Fx {
  specks: Speck[] = []; private mesh: THREE.InstancedMesh | THREE.Mesh; private a: Record<string, THREE.InstancedBufferAttribute> = {}; private geo: THREE.InstancedBufferGeometry; private digits: Digit[] = []; private rnd = Math.random;
  /** a light that a spell throws on the ground */
  lamp = { x: 0, y: 0, z: 0, r: 0, color: '#ffffff' }; private lampLeft = 0; private lampLong = 1; private lampR = 0; private lampOn = false;
  constructor(public stage: Stage) {
    const g = (this.geo = new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const [k, n] of [['at', 3], ['size', 4], ['col', 4], ['kind', 4]] as const) { const at = new THREE.InstancedBufferAttribute(new Float32Array(N * n), n); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at); this.a[k] = at; }
    const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { vp: stage.u.viewProj, r: stage.u.camRight, u: stage.u.camUp, ppt: stage.u.ppt },
      vertexShader: `precision highp float; in vec3 position, at; in vec4 size, col, kind; uniform mat4 vp; uniform vec3 r, u; uniform float ppt; out vec2 q; out vec4 c; flat out vec4 k; out vec2 px;
        void main(){ float s = sin(size.z), o = cos(size.z); vec2 a = position.xy * size.xy; vec2 b = vec2(a.x * o - a.y * s, a.x * s + a.y * o); q = position.xy * 2.; c = col; k = kind; px = size.xy * ppt; gl_Position = vp * vec4(at + r * b.x + u * b.y, 1.); }`,
      fragmentShader: `precision highp float; in vec2 q; in vec4 c; flat in vec4 k; in vec2 px; out vec4 o;
        float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main(){ float a = 1., d = length(q); int s = int(k.x + .5); float age = k.y, sd = k.z; vec3 col = c.rgb;
          if (s == 1) { a = d < .62 ? 1. : d < .82 ? .55 : d < 1. ? .25 : 0.; }
          else if (s == 2) { float w = mix(.34, .03, age); a = d < 1. && d > 1. - w ? 1. - age * .5 : 0.; }
          else if (s == 3) { vec2 z = abs(q); float e = z.x * z.y; a = (z.x < .06 || z.y < .06) && d < 1. ? 1. : e < .018 && d < .9 ? 1. : d < .3 ? 1. : 0.; }
          else if (s == 4) { a = abs(q.y) < 1. - abs(q.x) * abs(q.x) ? 1. : 0.; if (abs(q.y) < .35) col = mix(col, vec3(1.), .6); }
          else if (s == 5) { vec2 z = q + vec2(0., .55); float r = length(z); float e = 1.35, i = mix(.98, 1.32, abs(q.x)) ; a = r < e && r > i - (1. - age) * .16 && abs(q.x) < 1. ? 1. : 0.; if (r > e - .1) col = mix(col, vec3(1.), .7); a *= step(age * 1.6 - .8, (q.x + 1.) * .5 + n(q * 9. + sd) * .2 ); }
          else if (s == 6) { float y = q.y * .5 + .5; float w = (1. - y) * (.55 + .45 * smoothstep(0., .3, y)); float e = n(vec2(q.x * 3. + sd * 9., q.y * 2.5 - age * 7. + sd * 31.)); a = abs(q.x) < w * (.6 + e * .8) && y > .02 ? 1. : 0.; if (abs(q.x) < w * .38 * (.5 + e)) col = min(col * 1.25 + .16, vec3(1.)); }
          else if (s == 7) { float e = n(q * 2.6 + sd * 17.) * .5; a = d + e * .7 < 1.05 - age * .35 ? 1. : 0.; if (q.y + q.x * -.4 > .25 - e) col = min(col * 1.16 + .03, vec3(1.)); a *= k.w; }
          else if (s == 8) { a = abs(q.x) + abs(q.y) < 1. ? 1. : 0.; col = q.x < 0. ? min(col * 1.2 + .1, vec3(1.)) : col * .82; }
          else if (s == 9) { float w = 1. - age * age; a = abs(q.x) < w ? 1. : 0.; col = abs(q.x) < w * .45 ? vec3(1.) : col; if (abs(q.x) > w * .8) a *= .55; }
          else if (s == 10) { float y = q.y * 5. + sd * 40.; float x = (n(vec2(floor(y * 1.6) * 3.1, sd * 7.)) - .5) * 1.5 * (1. - abs(q.y) * .35); float x2 = (n(vec2((floor(y * 1.6) + 1.) * 3.1, sd * 7.)) - .5) * 1.5 * (1. - abs(q.y) * .35); float t = fract(y * 1.6); float l = abs(q.x - mix(x, x2, t)); a = l < .13 ? 1. : l < .26 ? .5 : 0.; if (l < .07) col = vec3(1.); }
          else if (s == 11) { a = abs(q.y) < .13 && q.x < .72 ? 1. : 0.; if (q.x > .56 && abs(q.y) < (1. - q.x) * 1.5) { a = 1.; col = vec3(.8, .86, .92); } if (q.x < -.66 && abs(q.y) < .7 && abs(q.y) > .1 && abs(q.y) < (-q.x - .55) * 2.2) { a = 1.; col = vec3(.93, .9, .82); } }
          a *= c.a; if (a < .02) discard; o = vec4(col * a, a * (1. - k.w * (s == 7 ? 0. : 1.))); }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; g.instanceCount = 0; stage.over.add(this.mesh);
  }
  get busy() { return this.specks.some((s) => s.life < 2) || this.digits.length > 0; }
  add(at: V, o: Opts = {}) {
    if (this.specks.length >= N) return; const R = () => this.rnd() - 0.5, s = o.spread ?? 0, v = o.v ?? [0, 0, 0], b = o.box ?? [0, 0, 0];
    this.specks.push({ p: new THREE.Vector3(at[0] + R() * b[0], at[1] + R() * b[1], at[2] * DZ + R() * b[2] * DZ), v: new THREE.Vector3(v[0] + R() * s * 2, v[1] + R() * s * 2, v[2] + R() * s * 1.2), g: o.g ?? 0, drag: o.drag ?? 0, age: 0, life: o.life ?? 0.5, w: o.w ?? 0.08, h: o.h ?? o.w ?? 0.08, w1: o.w1 ?? o.w ?? 0.08, h1: o.h1 ?? o.w1 ?? o.h ?? o.w ?? 0.08, rot: o.rot ?? 0, spin: o.spin ?? 0, ramp: ramp(o.ramp ?? 'light'), from: o.from ?? 5, to: o.to ?? 2, shape: SHAPE[o.shape ?? 'square'], add: o.add ?? 1, seed: this.rnd(), wait: o.wait ?? 0 });
  }
  many(n: number, at: V, o: Opts | ((i: number) => Opts)) { for (let i = 0; i < n; i++) this.add(at, typeof o === 'function' ? o(i) : o); }
  flash(at: V, r: number, color: string, long: number) { this.lamp.x = at[0]; this.lamp.y = at[1] + 0.5; this.lamp.z = at[2] * DZ; this.lamp.color = color; this.lampR = r; this.lampLeft = this.lampLong = long; if (!this.lampOn) { this.stage.lamps.unshift(this.lamp); this.lampOn = true; } }
  step(dt: number) {
    if (this.lampLeft > 0) { this.lampLeft -= dt; this.lamp.r = this.lampR * Math.max(0, Math.min(1, (this.lampLeft / this.lampLong) * 1.6)); if (this.lampLeft <= 0) this.dark(); }
    for (const d of this.digits) d.age += dt; this.digits = this.digits.filter((d) => d.age < 0.95);
    let n = 0; const { at, size, col, kind } = this.a as Record<string, THREE.InstancedBufferAttribute>;
    for (let i = this.specks.length - 1; i >= 0; i--) { const s = this.specks[i]!; if (s.wait > 0) { s.wait -= dt; continue; } s.age += dt; if (s.age >= s.life) { this.specks.splice(i, 1); continue; } s.v.y -= s.g * dt; if (s.drag) s.v.multiplyScalar(Math.max(0, 1 - s.drag * dt)); s.p.addScaledVector(s.v, dt); s.rot += s.spin * dt; }
    for (const s of this.specks) { if (s.wait > 0) continue; const k = s.age / s.life, t = Math.round(s.from + (s.to - s.from) * k), c = s.ramp[Math.max(0, Math.min(5, t))]!, e = 1 - (1 - k) * (1 - k); at!.setXYZ(n, s.p.x, s.p.y, s.p.z); size!.setXYZW(n, s.w + (s.w1 - s.w) * e, s.h + (s.h1 - s.h) * e, s.rot, 0); col!.setXYZW(n, c[0]!, c[1]!, c[2]!, s.shape === 7 ? 1 : k > 0.8 ? 0.6 : 1); kind!.setXYZW(n, s.shape, k, s.seed, s.shape === 7 ? s.add : s.add); n++; }
    this.geo.instanceCount = n; this.mesh.visible = n > 0; for (const k of Object.values(this.a)) k.needsUpdate = true;
  }
  private dark() { const i = this.stage.lamps.indexOf(this.lamp); if (i >= 0) this.stage.lamps.splice(i, 1); this.lampOn = false; this.lampLeft = 0; }
  dispose() { this.dark(); this.mesh.removeFromParent(); this.geo.dispose(); (this.mesh.material as THREE.Material).dispose(); }

  // ------------------------------------------------------------------ what happens, `k` = how big the people are here
  hit(p: V, crit: boolean, _w: string, k = 1, dir = 0) {
    const c: V = [p[0], p[1] + 0.62 * k, p[2] + 0.12];
    this.add(c, { shape: 'star', w: 0.35 * k, w1: (crit ? 1.9 : 0.95) * k, life: crit ? 0.18 : 0.1, rot: 0.5, ramp: 'light', from: 5, to: 4 }); this.add(c, { shape: 'disc', w: (crit ? 0.7 : 0.42) * k, w1: 0.15 * k, life: 0.1, ramp: 'light', from: 5, to: 5, add: 0.7 });
    if (crit) this.add(c, { shape: 'ring', w: 0.3 * k, w1: 2.2 * k, life: 0.26, ramp: 'orange', from: 5, to: 3 });
    this.many(crit ? 26 : 12, c, () => { const a = Math.random() * 6.283, s = (1.6 + Math.random() * (crit ? 4.2 : 2.6)) * k; return { v: [Math.cos(a) * s + dir * 1.6 * k, Math.sin(a) * s + 0.8, 0], g: 5 * k, drag: 2.2, life: 0.25 + Math.random() * 0.3, w: 0.09 * k, w1: 0.03 * k, ramp: Math.random() > 0.5 ? 'light' : 'orange', from: 5, to: 2 }; });
    this.many(crit ? 9 : 4, c, () => { const a = Math.random() * 6.283, s = 3.6 * k; return { shape: 'streak', v: [Math.cos(a) * s, Math.sin(a) * s, 0], rot: a, w: 0.5 * k, h: 0.07 * k, w1: 0.15 * k, h1: 0.02 * k, drag: 4, life: 0.2, ramp: 'white', from: 5, to: 4 }; });
  }
  clang(p: V, k = 1) { const c: V = [p[0], p[1] + 0.62 * k, p[2] + 0.12]; this.add(c, { shape: 'ring', w: 0.1 * k, w1: 0.8 * k, life: 0.18, ramp: 'steel', from: 5, to: 3 }); this.many(8, c, () => ({ v: [(Math.random() - 0.5) * 4, 1 + Math.random() * 2, 0], g: 7, life: 0.35, w: 0.06 * k, ramp: 'steel', from: 5, to: 3 })); }
  heal(p: V, k = 1) {
    this.flash(p, 2.4 * k, '#9ff5b0', 0.9); this.add([p[0], p[1] + 0.06, p[2]], { shape: 'ring', w: 0.3 * k, h: 0.16 * k, w1: 1.5 * k, h1: 0.7 * k, life: 0.6, ramp: 'green', from: 5, to: 3 });
    this.many(20, [p[0], p[1] + 0.1, p[2]], () => { const a = Math.random() * 6.283; return { box: [0.9 * k, 0.1, 0.4 * k], v: [Math.cos(a) * 0.1, (0.8 + Math.random() * 0.9) * k, 0], life: 0.6 + Math.random() * 0.5, wait: Math.random() * 0.35, w: 0.075 * k, w1: 0.03 * k, shape: Math.random() > 0.65 ? 'star' : 'square', ramp: Math.random() > 0.4 ? 'green' : 'light', from: 5, to: 3 }; });
    for (let i = 0; i < 5; i++) this.add([p[0] + (i - 2) * 0.16 * k, p[1] + 0.8 * k, p[2]], { shape: 'beam', w: 0.09 * k, h: 1.7 * k, w1: 0.03 * k, h1: 2.1 * k, life: 0.55, wait: i * 0.05, ramp: 'green', from: 5, to: 4 });
  }
  cast(p: V, k = 1, r: Ramp = 'light') { this.flash(p, 1.9 * k, tones(r)[4]!, 0.6); this.many(18, [p[0], p[1] + 0.6 * k, p[2]], (i) => { const a = (i / 18) * 6.283, q = 0.85 * k; void q; return { v: [-Math.cos(a) * 1.7 * k, -Math.sin(a) * 1.7 * k, 0], box: [0, 0, 0], life: 0.42, wait: (i % 6) * 0.04, w: 0.08 * k, w1: 0.03 * k, ramp: r, from: 5, to: 3 }; }); this.specks.slice(-18).forEach((s, i) => { const a = (i / 18) * 6.283; s.p.x += Math.cos(a) * 0.8 * k; s.p.y += Math.sin(a) * 0.8 * k; }); this.add([p[0], p[1] + 0.05, p[2]], { shape: 'ring', w: 1.6 * k, h: 0.75 * k, w1: 0.5 * k, h1: 0.22 * k, life: 0.5, ramp: r, from: 4, to: 5 }); }
  fire(p: V, k = 1) { this.flash(p, 3 * k, '#ff9a4a', 0.9); this.many(26, p, () => ({ box: [0.7 * k, 0.1, 0.3 * k], shape: 'flame', v: [(Math.random() - 0.5) * 0.3, (0.7 + Math.random()) * k, 0], w: 0.34 * k, h: 0.62 * k, w1: 0.1 * k, h1: 0.3 * k, life: 0.4 + Math.random() * 0.3, wait: Math.random() * 0.4, ramp: 'fire', from: 4, to: 1, add: 0.35 })); this.smoke(p, 8, k); }
  smoke(p: V, n: number, k = 1, r: Ramp = 'slate') { this.many(n, [p[0], p[1] + 0.3 * k, p[2]], () => ({ box: [0.5 * k, 0.2, 0], shape: 'puff', add: 0.55, v: [(Math.random() - 0.5) * 0.5, (0.6 + Math.random() * 0.5) * k, 0], w: 0.2 * k, w1: 0.6 * k, life: 0.7 + Math.random() * 0.5, wait: 0.15 + Math.random() * 0.4, ramp: r, from: 2, to: 3 })); }
  /** a breath of smoke from a chimney; it lives on its own and keeps nothing waiting */
  wisp(p: V, dark = false) { this.many(dark ? 2 : 1, p, () => ({ box: [0.03, 0, 0], shape: 'puff', add: 0.8, v: [0.1 + Math.random() * 0.08, 0.26 + Math.random() * 0.1, 0], w: 0.09, w1: dark ? 0.42 : 0.3, life: 2.2 + Math.random() * 0.8, ramp: dark ? 'black' : 'cloth', from: dark ? 3 : 3, to: dark ? 2 : 4 })); }
  dust(p: V, dir: number, k = 1) { this.many(5, [p[0], p[1] + 0.06, p[2] + 0.05], () => ({ box: [0.2, 0.02, 0.1], shape: 'puff', add: 0.7, v: [dir * (0.4 + Math.random() * 0.9), 0.25 + Math.random() * 0.3, 0], drag: 2.5, w: 0.1 * k, w1: 0.3 * k, life: 0.35 + Math.random() * 0.2, ramp: 'dirt', from: 4, to: 4 })); }
  /** what a spell does where it lands; returns how long until it hurts */
  spell(p: V, id: string, k = 1): number {
    const L = ITEMS[id]?.look, big = ['blaze', 'dawnray', 'leech', 'frost'].includes(id) ? 1.35 : 1, K = k * big;
    if (L === 'fire') {
      this.flash(p, 3.4 * K, '#ffa04a', 1); this.many(14, p, (i) => ({ box: [0.5 * K, 0.05, 0.2], shape: 'flame', wait: i * 0.018, v: [0, 0.6 * K, 0], w: 0.5 * K, h: 0.8 * K, w1: 0.2 * K, h1: 1.1 * K, life: 0.45, ramp: 'fire', from: 5, to: 2, add: 0.4 }));
      this.many(id === 'blaze' ? 34 : 14, [p[0], p[1] + 0.35 * K, p[2]], () => ({ box: [0.45 * K, 1.0 * K, 0.1], shape: 'flame', wait: 0.12 + Math.random() * 0.3, v: [(Math.random() - 0.5) * 0.5, 1.7 * K, 0], w: 0.42 * K, h: 0.75 * K, w1: 0.08 * K, h1: 0.3 * K, life: 0.35 + Math.random() * 0.2, ramp: 'fire', from: 5, to: 1, add: 0.35 }));
      this.many(16, [p[0], p[1] + 0.4 * K, p[2]], () => ({ wait: 0.15 + Math.random() * 0.3, box: [0.7 * K, 0.6 * K, 0], v: [(Math.random() - 0.5) * 2, 1.5 + Math.random() * 2, 0], g: 1, w: 0.06 * k, life: 0.7, ramp: 'fire', from: 5, to: 2 })); this.smoke([p[0], p[1] + 0.8 * K, p[2]], 5, K); return 0.16;
    }
    if (L === 'bolt') {
      this.flash(p, 5 * K, '#cfe2ff', 0.55); for (const [w, x] of [[0, 0], [0.09, 0.08], [0.2, -0.06]] as const) this.add([p[0] + x, p[1] + 2.6 * k, p[2]], { shape: 'bolt', w: 0.9 * K, h: 5.2 * k, life: 0.1, wait: w, ramp: 'yellow', from: 5, to: 5, add: 0.6 });
      this.add([p[0], p[1] + 0.12, p[2]], { shape: 'ring', w: 0.2 * K, h: 0.1 * K, w1: 2.1 * K, h1: 0.9 * K, life: 0.3, ramp: 'yellow', from: 5, to: 4 }); this.many(18, [p[0], p[1] + 0.2, p[2]], () => ({ wait: 0.05, v: [(Math.random() - 0.5) * 6, 1 + Math.random() * 3.5, 0], g: 9, w: 0.07 * k, life: 0.4, ramp: 'yellow', from: 5, to: 3 })); this.add([p[0], p[1] + 0.6 * k, p[2]], { shape: 'disc', w: 1.6 * K, w1: 0.4 * K, life: 0.16, ramp: 'white', from: 5, to: 5, add: 0.9 }); return 0.05;
    }
    if (L === 'ice') {
      this.flash(p, 3 * K, '#bfeaff', 0.9); for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.17 * K; this.add([p[0] + x, p[1] + (0.32 + 0.24 * Math.cos(i * 1.9)) * K, p[2]], { shape: 'shard', wait: i * 0.03, w: 0.05 * K, h: 0.1 * K, w1: 0.26 * K, h1: (1.1 + 0.5 * Math.cos(i * 2.2)) * K, rot: -x * 0.7, life: 0.55, ramp: 'ice', from: 4, to: 4, add: 0.25 }); }
      this.many(24, [p[0], p[1] + 0.5 * K, p[2]], () => ({ wait: 0.42 + Math.random() * 0.08, box: [0.7 * K, 0.9 * K, 0], v: [(Math.random() - 0.5) * 3.4, 0.6 + Math.random() * 2, 0], g: 6, spin: 8, shape: 'shard', w: 0.1 * K, h: 0.17 * K, life: 0.5, ramp: 'ice', from: 5, to: 3, add: 0.3 })); return 0.2;
    }
    if (L === 'light') {
      this.flash(p, 4 * K, '#fff2b8', 0.9); this.add([p[0], p[1] + 2.5 * k, p[2]], { shape: 'beam', w: 0.12 * K, h: 5.2 * k, w1: 0.95 * K, h1: 5.2 * k, life: 0.55, ramp: 'light', from: 4, to: 5, add: 0.8 }); for (let i = 0; i < 6; i++) this.add([p[0] + (i - 2.5) * 0.24 * K, p[1] + 1.6 * k, p[2]], { shape: 'beam', wait: 0.08 + i * 0.03, w: 0.05 * K, h: 3.2 * k, w1: 0.12 * K, h1: 3.2 * k, life: 0.4, ramp: 'light', from: 5, to: 4 });
      this.add([p[0], p[1] + 0.1, p[2]], { shape: 'ring', wait: 0.12, w: 0.3 * K, h: 0.14 * K, w1: 2.4 * K, h1: 1.05 * K, life: 0.45, ramp: 'light', from: 5, to: 4 }); this.many(20, [p[0], p[1] + 0.3 * K, p[2]], () => ({ box: [1.1 * K, 0.6 * K, 0], wait: Math.random() * 0.4, v: [0, 1.2 + Math.random(), 0], shape: Math.random() > 0.6 ? 'star' : 'square', w: 0.09 * K, life: 0.6, ramp: 'light', from: 5, to: 3 })); return 0.16;
    }
    if (L === 'dark') {
      this.flash(p, 2.6 * K, '#a06ae0', 0.9); this.many(30, [p[0], p[1] + 0.6 * K, p[2]], (i) => { const a = (i / 30) * 12.57, q = 1.25 * K; return { wait: i * 0.006, v: [-Math.cos(a) * 2.8 * K, -Math.sin(a) * 2.8 * K, 0], box: [0, 0, 0], shape: 'puff', add: 0.8, w: 0.3 * K, w1: 0.12 * K, life: q * 0.3, ramp: 'dark', from: 2, to: 4 }; }); this.specks.slice(-30).forEach((s, i) => { const a = (i / 30) * 12.57; s.p.x += Math.cos(a) * 1.05 * K; s.p.y += Math.sin(a) * 1.05 * K; });
      this.add([p[0], p[1] + 0.6 * K, p[2]], { shape: 'disc', wait: 0.28, w: 0.2 * K, w1: 1.5 * K, life: 0.26, ramp: 'dark', from: 1, to: 3, add: 0 }); this.add([p[0], p[1] + 0.6 * K, p[2]], { shape: 'ring', wait: 0.36, w: 0.3 * K, w1: 2.2 * K, life: 0.3, ramp: 'dark', from: 5, to: 4 }); this.many(14, [p[0], p[1] + 0.6 * K, p[2]], () => ({ wait: 0.36, shape: 'flame', v: [(Math.random() - 0.5) * 3, (Math.random() - 0.2) * 2.6, 0], w: 0.2 * K, h: 0.36 * K, w1: 0.05, life: 0.4, ramp: 'dark', from: 5, to: 2, add: 0.3 })); return 0.34;
    }
    return 0;
  }
  /** something thrown or shot flies over in a fifth of a second (on the map) */
  shot(a: V, b: V, id: string) {
    const i = ITEMS[id]; if (!i || i.magic) { this.cast(a, 1, i?.look === 'fire' ? 'fire' : i?.look === 'dark' ? 'dark' : i?.look === 'ice' ? 'ice' : 'light'); return; }
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = (b[2] - a[2]) * DZ, T = 0.2, up = 0.62; this.add([a[0], a[1] + up, a[2]], { shape: i.kind === 'axe' ? 'slash' : 'arrow', v: [dx / T, dy / T + 1.1, dz / T], g: (1.1 * 2) / T, life: T, w: i.kind === 'axe' ? 0.45 : 0.62, h: i.kind === 'axe' ? 0.45 : 0.26, rot: Math.atan2(-dz * Math.sin(this.stage.pitch) + dy, dx), spin: i.kind === 'axe' ? 22 : 0, ramp: i.kind === 'bow' ? 'wood' : 'steel', from: 4, to: 4, add: 0 });
  }

  // ------------------------------------------------------------------ numbers
  number(at: V, text: string, kind: 'hurt' | 'crit' | 'heal' | 'miss') { this.digits.push({ text, at, age: 0, kind }); }
  over(c: CanvasRenderingContext2D, k: number, up = 1.15) {
    const s = this.stage;
    for (const d of this.digits) {
      const z = s.zoom * (d.kind === 'crit' ? 2 : 1) + (up > 1.2 ? s.zoom * (d.kind === 'miss' ? 1 : 2) : 0), [x, y] = s.screenAt(d.at[0], d.at[2], d.at[1] + up), col = { hurt: ['#ffffff', '#ffd9c2'], crit: ['#ffe066', '#ff9a3c'], heal: ['#d6ffd0', '#76e08a'], miss: ['#d3dcf5', '#9fb0da'] }[d.kind]!;
      const w = width(d.text), X = Math.round((x * k) / s.zoom) * s.zoom - Math.round((w * z) / 2), Y = Math.round((y * k) / s.zoom) * s.zoom;
      let q = 0; [...d.text].forEach((ch, i) => { const g = GLYPH[ch] ?? GLYPH['?']!, t = Math.max(0, d.age - i * 0.045), hop = t < 0.34 ? Math.sin(Math.min(1, t / 0.34) * Math.PI) * 11 : t < 0.5 ? Math.sin(((t - 0.34) / 0.16) * Math.PI) * 3 : 0; if (t > 0 || i === 0) glyph(c, g, X + q * z, Y - Math.round(hop) * z, z, col, d.age > 0.8 ? 1 - (d.age - 0.8) / 0.15 : 1); q += g[0]!.length + 1; });
    }
  }
}
const GLYPH: Record<string, string[]> = {
  0: [' ### ', '## ##', '## ##', '## ##', '## ##', '## ##', ' ### '], 1: [' ## ', '### ', ' ## ', ' ## ', ' ## ', ' ## ', '####'], 2: [' ### ', '## ##', '   ##', '  ## ', ' ##  ', '##   ', '#####'], 3: ['#### ', '   ##', '   ##', ' ### ', '   ##', '   ##', '#### '], 4: ['  ###', ' ####', '## ##', '## ##', '#####', '   ##', '   ##'], 5: ['#####', '##   ', '#### ', '   ##', '   ##', '## ##', ' ### '], 6: [' ### ', '##   ', '#### ', '## ##', '## ##', '## ##', ' ### '], 7: ['#####', '   ##', '   ##', '  ## ', '  ## ', ' ##  ', ' ##  '], 8: [' ### ', '## ##', '## ##', ' ### ', '## ##', '## ##', ' ### '], 9: [' ### ', '## ##', '## ##', '## ##', ' ####', '   ##', ' ### '],
  M: ['##   ##', '### ###', '#######', '## # ##', '##   ##', '##   ##', '##   ##'], i: ['##', '  ', '##', '##', '##', '##', '##'], s: ['     ', '     ', ' ####', '##   ', ' ### ', '   ##', '#### '], '+': ['      ', '  ##  ', '  ##  ', '######', '  ##  ', '  ##  ', '      '], '?': [' ### ', '## ##', '   ##', '  ## ', '  ## ', '     ', '  ## '],
};
const width = (t: string) => [...t].reduce((n, ch) => n + (GLYPH[ch] ?? GLYPH['?']!)[0]!.length + 1, -1);
function glyph(c: CanvasRenderingContext2D, g: string[], x: number, y: number, z: number, col: string[], a: number) {
  c.globalAlpha = a; const at = (i: number, j: number) => g[j]?.[i] === '#';
  c.fillStyle = '#1a0d1c'; for (let j = -1; j <= g.length + 1; j++) for (let i = -1; i <= g[0]!.length; i++) if (!at(i, j) && [[-1, 0], [1, 0], [0, -1], [0, 1], [0, -2], [-1, -1], [1, -1], [-1, 1], [1, 1]].some(([p, q]) => at(i + p!, j + q!))) c.fillRect(x + i * z, y + j * z, z, z);
  for (let j = 0; j < g.length; j++) for (let i = 0; i < g[0]!.length; i++) if (at(i, j)) { c.fillStyle = j < 4 ? col[0]! : col[1]!; c.fillRect(x + i * z, y + j * z, z, z); }
  c.globalAlpha = 1;
}
