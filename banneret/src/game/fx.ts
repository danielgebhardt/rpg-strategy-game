/** Sparks, flames, light and numbers: everything that lives for a moment. Drawn over the lit picture in the same small pixels as the rest, in the same few tones. */
import * as THREE from 'three';
import { DZ, type Stage } from '../gfx/stage.ts';
import { row, tones, type Ramp } from '../gfx/palette.ts';
import { ITEMS } from '../rules/data.ts';

/** what a speck looks like */
export const SHAPE = { square: 0, disc: 1, ring: 2, star: 3, streak: 4, slash: 5, flame: 6, puff: 7, shard: 8, beam: 9, line: 10, arrow: 11, rune: 12, pyre: 13, maw: 14 } as const;
type Speck = { p: THREE.Vector3; v: THREE.Vector3; g: number; drag: number; age: number; life: number; w: number; h: number; w1: number; h1: number; rot: number; spin: number; ramp: number; from: number; to: number; shape: number; add: number; seed: number; wait: number; behind: boolean };
export type V = [number, number, number];
const N = 900;
/** `add`: 0 covers what is behind it, 1 only adds light to it; `behind`: people stand in front of it; `from`, `to`: its tone on its ramp as it ages */
export type Opts = Partial<{ v: V; spread: number; g: number; drag: number; life: number; w: number; h: number; w1: number; h1: number; rot: number; spin: number; ramp: Ramp; from: number; to: number; shape: keyof typeof SHAPE; add: number; wait: number; box: V; behind: boolean; seed: number }>;
type Digit = { text: string; at: V; age: number; kind: string };

const VERT = `precision highp float; in vec3 position, at; in vec4 size, col, kind; uniform mat4 vp; uniform vec3 r, u; uniform float ppt; out vec2 q; flat out vec4 c; flat out vec4 k; flat out vec3 px;
void main(){ float s = sin(size.z), o = cos(size.z); vec2 a = position.xy * size.xy; vec2 b = vec2(a.x * o - a.y * s, a.x * s + a.y * o); q = position.xy * 2.; c = col; k = kind; px = vec3(size.xy * ppt, size.w); gl_Position = vp * vec4(at + r * b.x + u * b.y, 1.); }`;
const FRAG = `precision highp float; in vec2 q; flat in vec4 c; flat in vec4 k; flat in vec3 px; out vec4 o; uniform sampler2D ramps, crowd;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
vec3 tone(float d){ return texelFetch(ramps, ivec2(int(clamp(floor(c.y + d + .5), 0., 5.)), int(c.x)), 0).rgb; }
void main(){
  float d = length(q), age = k.y, sd = k.z, a = 1.; int s = int(k.x + .5); vec3 col = tone(0.); float beat = floor(px.z * 15.) / 15.;
  if (c.w > .5 && texelFetch(crowd, ivec2(gl_FragCoord.xy), 0).a > .5) discard;
  if (s == 1) { a = d < 1. ? 1. : 0.; col = d < .5 ? tone(1.) : d < .8 ? tone(0.) : tone(-1.); }
  else if (s == 2) { float w = max(mix(.3, .04, age), 2.5 / px.x); a = d < 1. && d > 1. - w ? 1. : 0.; if (d > 1. - w * .4) col = tone(-1.); }
  else if (s == 3) { vec2 z = abs(q); float e = sqrt(z.x) + sqrt(z.y); a = e < 1. ? 1. : 0.; col = e < .62 ? vec3(1.) : e < .82 ? tone(0.) : tone(-1.4); }
  else if (s == 4) { float e = abs(q.y) / max(1. - q.x * q.x, .001); a = e < 1. ? 1. : 0.; col = e < .5 ? tone(1.) : tone(-1.); }
  else if (s == 5) { vec2 z = q + vec2(0., .55); float r = length(z), i = mix(.98, 1.32, abs(q.x)); a = r < 1.35 && r > i && abs(q.x) < 1. ? 1. : 0.; if (r > 1.25) col = tone(1.); }
  else if (s == 6) { float y = q.y * .5 + .5, w = (1. - y) * (.5 + .5 * smoothstep(0., .3, y)), e = n(vec2(q.x * 2. + sd * 9., y * 2.5 - beat * 6. + sd * 31.)); w *= .55 + e; a = abs(q.x) < w ? 1. : 0.; col = abs(q.x) < w * .45 && y < .6 ? tone(1.) : tone(-1.); }
  else if (s == 7) {                        // a little cloud of three lobes, lit from the upper left
    float g = 1. - age * age * .75; vec2 z = q * 1.08; float m = 9.; for (int i = 0; i < 3; i++) { float fi = float(i); vec2 at = vec2((fi - 1.) * .42 + (h(vec2(sd, fi)) - .5) * .25, (h(vec2(sd + 3., fi)) - .5) * .5 - .12); m = min(m, length(z - at) - (.34 + .22 * h(vec2(sd + 7., fi))) * g); }
    a = m < 0. ? 1. : 0.; float l = q.y - q.x * .35; col = l > .12 ? tone(1.) : l > -.38 ? tone(0.) : tone(-1.); }
  else if (s == 8) { a = abs(q.x) + max(q.y, -q.y * .55) < 1. ? 1. : 0.; col = q.x < -.12 ? tone(1.) : q.x < .3 ? tone(-.6) : tone(-1.8); if (abs(q.x) + max(q.y, -q.y * .55) > .86) col = tone(-2.4); }
  else if (s == 9) { float w = sin(min(1., age * 1.25 + .12) * 3.14159), e = abs(q.x) + (n(vec2(q.y * 9., beat * 9. + sd * 9.)) - .5) * .12; a = e < w ? 1. : 0.; col = e < w * .42 ? vec3(1.) : e < w * .74 ? tone(0.) : tone(-1.); if (q.y < -.9 && e > w * (.6 + (q.y + 1.) * 4.)) a = 0.; }
  else if (s == 10) { a = abs(q.y) < 1. ? 1. : 0.; }
  else if (s == 11) { a = abs(q.y) < .13 && q.x < .72 ? 1. : 0.; if (q.x > .56 && abs(q.y) < (1. - q.x) * 1.5) { a = 1.; col = vec3(.8, .86, .92); } if (q.x < -.66 && abs(q.y) < .7 && abs(q.y) > .1 && abs(q.y) < (-q.x - .55) * 2.2) { a = 1.; col = vec3(.93, .9, .82); } }
  else if (s == 12) {                       // a circle written on the ground: two rings and turning letters between them
    float w = 2.2 / px.y, t = atan(q.y, q.x) / 6.28318 + beat * .12, open = clamp(age * 5., 0., 1.); a = 0.; if (fract(t + .25) > open) discard;
    if (abs(d - .96) < w * 1.1 || abs(d - .62) < w * .8) a = 1.;
    float g = fract(t * 12.), id = floor(t * 12.); vec2 e = vec2((g - .5) * 6., (d - .79) * 26.); if (abs(e.x) < 1.6 && abs(e.y) < 2.5 && h(floor(vec2(abs(e.x) + .5, e.y + 3.)) + mod(id, 12.) * 7.) > .42) { a = 1.; col = tone(1.); }
    if (age > .8) a *= step(h(floor(q * px.xy * .25)), (1. - age) * 5.); }
  else if (s == 13) {                       // one standing fire: tongues that climb, in four flat tones
    float y = q.y * .5 + .5, up = clamp(age * 5., 0., 1.), out2 = smoothstep(.55, 1., age); float e = n(vec2(q.x * 2.6 + sd * 20., y * 3.2 - beat * 5.)) * .62 + n(vec2(q.x * 6. + sd * 9., y * 7. - beat * 9.)) * .38;
    float w = .92 * pow(max(0., 1. - y / max(up, .01)), .55) * smoothstep(-.12, .16, y), v = w - abs(q.x + (n(vec2(y * 2.5 - beat * 4., sd * 7.)) - .5) * .5 * y) + (e - .55) * .95 - out2 * 1.05; if (y > up) v = -1.;
    a = v > 0. ? 1. : 0.; col = v < .13 ? tone(-2.) : v < .34 ? tone(-1.) : v < .62 ? tone(0.) : tone(1.); }
  else if (s == 14) {                       // darkness that closes: a ragged ball, light only at its rim
    float e = n(vec2(atan(q.y, q.x) * 2.5 + sd * 9., d * 3. + beat * 6.)), m = d + e * .42; a = m < 1.05 ? 1. : 0.; col = m > .92 ? tone(2.6) : m > .78 ? tone(1.) : m > .5 ? tone(0.) : tone(-1.); }
  a *= c.z; if (a < .02) discard; o = vec4(col * a, a * (1. - k.w));
}`;

export class Fx {
  specks: Speck[] = []; private mesh: THREE.InstancedMesh | THREE.Mesh; private a: Record<string, THREE.InstancedBufferAttribute> = {}; private geo: THREE.InstancedBufferGeometry; private digits: Digit[] = []; private rnd = Math.random;
  /** a light that a spell throws on the ground */
  lamp = { x: 0, y: 0, z: 0, r: 0, color: '#ffffff' }; private lampLeft = 0; private lampLong = 1; private lampR = 0; private lampOn = false;
  constructor(public stage: Stage) {
    const g = (this.geo = new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const [k, n] of [['at', 3], ['size', 4], ['col', 4], ['kind', 4]] as const) { const at = new THREE.InstancedBufferAttribute(new Float32Array(N * n), n); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at); this.a[k] = at; }
    const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { vp: stage.u.viewProj, r: stage.u.camRight, u: stage.u.camUp, ppt: stage.u.ppt, ramps: stage.ramps, crowd: stage.people }, vertexShader: VERT, fragmentShader: FRAG });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; g.instanceCount = 0; stage.over.add(this.mesh);
  }
  get busy() { return this.specks.some((s) => s.life < 2) || this.digits.length > 0; }
  add(at: V, o: Opts = {}) {
    if (this.specks.length >= N) return; const R = () => this.rnd() - 0.5, s = o.spread ?? 0, v = o.v ?? [0, 0, 0], b = o.box ?? [0, 0, 0];
    this.specks.push({ p: new THREE.Vector3(at[0] + R() * b[0], at[1] + R() * b[1], at[2] * DZ + R() * b[2] * DZ), v: new THREE.Vector3(v[0] + R() * s * 2, v[1] + R() * s * 2, v[2] + R() * s * 1.2), g: o.g ?? 0, drag: o.drag ?? 0, age: 0, life: o.life ?? 0.5, w: o.w ?? 0.08, h: o.h ?? o.w ?? 0.08, w1: o.w1 ?? o.w ?? 0.08, h1: o.h1 ?? o.w1 ?? o.h ?? o.w ?? 0.08, rot: o.rot ?? 0, spin: o.spin ?? 0, ramp: row(o.ramp ?? 'light'), from: o.from ?? 5, to: o.to ?? 2, shape: SHAPE[o.shape ?? 'square'], add: o.add ?? 0, seed: o.seed ?? this.rnd(), wait: o.wait ?? 0, behind: !!o.behind });
  }
  many(n: number, at: V, o: Opts | ((i: number) => Opts)) { for (let i = 0; i < n; i++) this.add(at, typeof o === 'function' ? o(i) : o); }
  flash(at: V, r: number, color: string, long: number) { this.lamp.x = at[0]; this.lamp.y = at[1] + 0.5; this.lamp.z = at[2] * DZ; this.lamp.color = color; this.lampR = r; this.lampLeft = this.lampLong = long; if (!this.lampOn) { this.stage.lamps.unshift(this.lamp); this.lampOn = true; } }
  step(dt: number) {
    if (this.lampLeft > 0) { this.lampLeft -= dt; this.lamp.r = this.lampR * Math.max(0, Math.min(1, (this.lampLeft / this.lampLong) * 1.6)); if (this.lampLeft <= 0) this.dark(); }
    for (const d of this.digits) d.age += dt; this.digits = this.digits.filter((d) => d.age < 0.95);
    let n = 0; const { at, size, col, kind } = this.a as Record<string, THREE.InstancedBufferAttribute>;
    this.specks = this.specks.filter((s) => { if (s.wait > 0) { s.wait -= dt; return true; } s.age += dt; if (s.age >= s.life) return false; s.v.y -= s.g * dt; if (s.drag) s.v.multiplyScalar(Math.max(0, 1 - s.drag * dt)); s.p.addScaledVector(s.v, dt); s.rot += s.spin * dt; return true; });
    for (const s of this.specks) { if (s.wait > 0) continue; const k = s.age / s.life, e = 1 - (1 - k) * (1 - k); at!.setXYZ(n, s.p.x, s.p.y, s.p.z); size!.setXYZW(n, s.w + (s.w1 - s.w) * e, s.h + (s.h1 - s.h) * e, s.rot, s.age); col!.setXYZW(n, s.ramp, s.from + (s.to - s.from) * k, 1, s.behind ? 1 : 0); kind!.setXYZW(n, s.shape, k, s.seed, s.add); n++; }
    this.geo.instanceCount = n; this.mesh.visible = n > 0; for (const k of Object.values(this.a)) k.needsUpdate = true;
  }
  private dark() { const i = this.stage.lamps.indexOf(this.lamp); if (i >= 0) this.stage.lamps.splice(i, 1); this.lampOn = false; this.lampLeft = 0; }
  dispose() { this.dark(); this.mesh.removeFromParent(); this.geo.dispose(); (this.mesh.material as THREE.Material).dispose(); }

  // ------------------------------------------------------------------ what happens, `k` = how big the people are here
  /** steel meets somebody at `c`; `slant` = which way the blow went */
  hit(c: V, crit: boolean, k = 1, dir = 0, slant = 0.4) {
    const K = crit ? 1.55 : 1; this.add(c, { shape: 'streak', w: 0.7 * K * k, h: 0.1 * K * k, w1: 1.9 * K * k, h1: 0.03 * k, rot: slant, life: crit ? 0.2 : 0.14, ramp: 'light', from: 4, to: 2 });
    this.add(c, { shape: 'star', w: 0.55 * K * k, w1: 0.95 * K * k, life: crit ? 0.15 : 0.1, ramp: 'light', from: 4, to: 2, rot: 0.25 });
    if (crit) { this.add(c, { shape: 'streak', w: 0.6 * k, h: 0.13 * k, w1: 2.5 * k, h1: 0.03 * k, rot: slant + 1.35, wait: 0.04, life: 0.2, ramp: 'orange', from: 5, to: 3 }); }
    this.many(crit ? 14 : 7, c, () => { const a = (Math.random() - 0.5) * 2.4 + (dir < 0 ? Math.PI : 0), s = (2.2 + Math.random() * 3) * k * K; return { shape: 'streak', v: [Math.cos(a) * s, Math.sin(a) * s + 0.6, 0], rot: a, w: 0.2 * k * K, h: 0.045 * k, w1: 0.07 * k, h1: 0.03 * k, drag: 5, life: 0.16 + Math.random() * 0.14, ramp: 'orange', from: 5, to: 3 }; });
  }
  clang(c: V, k = 1) { this.add(c, { shape: 'star', w: 0.4 * k, w1: 0.6 * k, life: 0.09, ramp: 'steel', from: 4, to: 3 }); this.many(6, c, () => ({ v: [(Math.random() - 0.5) * 4, 1 + Math.random() * 2, 0], g: 9, life: 0.3, w: 0.045 * k, ramp: 'yellow', from: 5, to: 3 })); }
  heal(p: V, k = 1) {
    this.flash(p, 2.4 * k, '#9ff5b0', 0.9); this.add([p[0], p[1] + 0.04, p[2]], { shape: 'rune', behind: true, w: 1.35 * k, h: 0.42 * k, life: 1, ramp: 'green', from: 4, to: 4 });
    this.many(18, [p[0], p[1] + 0.1, p[2]], () => ({ box: [0.9 * k, 0.1, 0.3 * k], v: [0, (0.7 + Math.random() * 0.8) * k, 0], life: 0.6 + Math.random() * 0.5, wait: Math.random() * 0.4, w: 0.05 * k, ...(Math.random() > 0.6 ? { shape: 'star' as const, w: 0.17 * k, w1: 0.1 * k } : {}), ramp: 'green', from: 5, to: 3 }));
    for (let i = 0; i < 5; i++) this.add([p[0] + (i - 2) * 0.17 * k, p[1] + (0.55 + 0.2 * (i % 2)) * k, p[2]], { shape: 'streak', w: 0.5 * k, h: 0.05 * k, w1: 1.3 * k, h1: 0.03 * k, rot: Math.PI / 2, v: [0, 1.1 * k, 0], life: 0.5, wait: 0.08 + i * 0.06, ramp: 'green', from: 4, to: 3 });
  }
  /** light gathers on somebody who is about to cast, and a circle writes itself under them */
  cast(p: V, k = 1, r: Ramp = 'light') {
    this.flash(p, 2.1 * k, tones(r)[4]!, 0.9); this.add([p[0], p[1] + 0.03, p[2]], { shape: 'rune', behind: true, w: 1.7 * k, h: 0.52 * k, life: 1.05, ramp: r, from: 3, to: 3 });
    for (let i = 0; i < 20; i++) { const a = i * 2.4, q = (0.75 + 0.35 * Math.random()) * k, T = 0.45; this.add([p[0] + Math.cos(a) * q, p[1] + 0.62 * k + Math.sin(a) * q, p[2]], { v: [(-Math.cos(a) * q) / T, (-Math.sin(a) * q) / T, 0], shape: 'streak', rot: a, w: 0.16 * k, h: 0.04 * k, w1: 0.06 * k, h1: 0.03 * k, life: T, wait: i * 0.022, ramp: r, from: 3, to: 5 }); }
    this.many(12, [p[0], p[1] + 0.05, p[2]], () => ({ box: [1.3 * k, 0.05, 0.2], v: [0, (0.5 + Math.random() * 0.7) * k, 0], w: 0.045 * k, life: 0.6, wait: 0.2 + Math.random() * 0.4, ramp: r, from: 5, to: 3 }));
  }
  /** something on the map is set alight */
  fire(p: V, k = 1) { this.flash(p, 3 * k, '#ff9a4a', 0.9); for (const [x, w, t] of [[-0.22, 0.6, 0.1], [0.24, 0.55, 0.18], [0, 0.95, 0]] as const) this.add([p[0] + x * k, p[1] + w * 0.75 * k, p[2]], { shape: 'pyre', w: w * k, h: w * 1.7 * k, life: 1.1, wait: t, ramp: 'fire', from: 4, to: 4 }); this.embers(p, 12, k); this.smoke(p, 8, k); }
  private embers(p: V, n: number, k: number, r: Ramp = 'fire') { this.many(n, [p[0], p[1] + 0.3 * k, p[2]], () => ({ wait: 0.1 + Math.random() * 0.5, box: [0.8 * k, 0.5 * k, 0], v: [(Math.random() - 0.5) * 1.4, 1 + Math.random() * 1.8, 0], g: -0.4, w: 0.04 * k + 0.01, life: 0.5 + Math.random() * 0.5, ramp: r, from: 5, to: 2 })); }
  smoke(p: V, n: number, k = 1, r: Ramp = 'slate') { this.many(n, [p[0], p[1] + 0.3 * k, p[2]], () => ({ box: [0.5 * k, 0.2, 0], shape: 'puff', v: [(Math.random() - 0.5) * 0.4, (0.6 + Math.random() * 0.5) * k, 0], w: 0.18 * k, w1: 0.42 * k, life: 0.6 + Math.random() * 0.4, wait: 0.3 + Math.random() * 0.5, ramp: r, from: 2, to: 3 })); }
  /** a breath of smoke from a chimney; it lives on its own and keeps nothing waiting */
  wisp(p: V, dark = false) { this.many(dark ? 2 : 1, p, () => ({ box: [0.03, 0, 0], shape: 'puff', add: 0.25, v: [0.1 + Math.random() * 0.08, 0.26 + Math.random() * 0.1, 0], w: 0.09, w1: dark ? 0.42 : 0.3, life: 2.2 + Math.random() * 0.8, ramp: dark ? 'black' : 'cloth', from: dark ? 3 : 3, to: dark ? 2 : 4 })); }
  /** kicked up by a foot, in the color of the ground, and gone at once */
  dust(p: V, dir: number, k = 1, r: Ramp = 'dirt') { for (let i = 0; i < 4; i++) this.add([p[0] + dir * i * 0.07 * k, p[1] + (0.05 + (i % 2) * 0.03) * k, p[2] + 0.05], { shape: 'puff', v: [dir * (0.5 + i * 0.55), 0.18 + (i % 2) * 0.22, 0], drag: 4, w: (0.2 - i * 0.025) * k, h: (0.15 - i * 0.02) * k, w1: (0.3 - i * 0.03) * k, h1: (0.2 - i * 0.02) * k, life: 0.2 + i * 0.03, ramp: r, from: 3, to: 3 }); }
  /** lightning from one place to another: a white core one texel wide in a coat of violet, with a few branches */
  arc(a: V, b: V, o: { wait?: number; life?: number; k?: number; branches?: number } = {}) {
    const k = o.k ?? 1, life = o.life ?? 0.05, wait = o.wait ?? 0, halo: Opts[] = [], core: Opts[] = [], at: V[] = [];
    const run = (p: V, q: V, n: number, rough: number, w: number, kids: number) => {
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / len, ny = (q[0] - p[0]) / len, pts: V[] = [p]; for (let i = 1; i < n; i++) { const t = i / n, j = (Math.random() - 0.5) * rough * len * 0.16; pts.push([p[0] + (q[0] - p[0]) * t + nx * j, p[1] + (q[1] - p[1]) * t + ny * j, p[2]]); } pts.push(q);
      for (let i = 1; i < pts.length; i++) { const u = pts[i - 1]!, v = pts[i]!, l = Math.hypot(v[0] - u[0], v[1] - u[1]) + 0.02, rot = Math.atan2(v[1] - u[1], v[0] - u[0]), m: V = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2, p[2]], z = w * (kids ? 1 : 1 - i / pts.length / 1.6); at.push(m); halo.push({ shape: 'line', w: l + 0.03, h: 0.105 * z * k, rot, life, wait, ramp: 'magic', from: 2, to: 1 }); core.push({ shape: 'line', w: l, h: 0.036 * z * k, rot, life, wait, ramp: 'magic', from: 5, to: 5 }); }
      for (let i = 0; i < kids; i++) { const s = pts[2 + Math.floor(Math.random() * (pts.length - 5))]!, sd = Math.random() > 0.5 ? 1 : -1, l = len * (0.12 + Math.random() * 0.16), g = Math.atan2(q[1] - p[1], q[0] - p[0]) + sd * (0.45 + Math.random() * 0.5); run(s, [s[0] + Math.cos(g) * l, s[1] + Math.sin(g) * l, s[2]], 4, 1.4, w * 0.6, 0); }
    };
    run(a, b, 19, 0.62, 1, o.branches ?? 4); at.forEach((m, i) => this.add(m, halo[i]!)); at.forEach((m, i) => this.add(m, core[i]!));
  }
  /** what a spell does where it lands; returns how long until it hurts */
  spell(p: V, id: string, k = 1): number {
    const L = ITEMS[id]?.look, big = ['blaze', 'dawnray', 'leech', 'frost'].includes(id) ? 1.3 : 1, K = k * big;
    if (L === 'fire') {
      this.flash(p, 3.4 * K, '#ffa04a', 1); this.add([p[0], p[1] + 0.04, p[2]], { shape: 'rune', behind: true, w: 1.3 * K, h: 0.4 * K, life: 0.9, ramp: 'fire', from: 3, to: 3 });
      if (id === 'blaze') for (const [x, t] of [[-0.42, 0.14], [0.42, 0.2]] as const) this.add([p[0] + x * K, p[1] + 0.55 * K, p[2]], { shape: 'pyre', w: 0.55 * K, h: 1.2 * K, life: 0.7, wait: t, ramp: 'fire', from: 4, to: 4 });
      this.add([p[0], p[1] + 0.92 * K, p[2]], { shape: 'pyre', w: 1.15 * K, h: 2 * K, life: 0.95, wait: 0.03, ramp: 'fire', from: 4, to: 4 }); this.embers(p, 20, K); this.smoke([p[0], p[1] + 0.9 * K, p[2]], 4, K); return 0.2;
    }
    if (L === 'bolt') {
      this.flash(p, 4.6 * K, '#b9c4ff', 0.6); const foot: V = [p[0], p[1] + 0.05, p[2]]; for (const [w, x] of [[0, 0.5], [0.055, 0.15], [0.11, -0.35], [0.2, 0.2], [0.25, -0.1]] as const) this.arc([p[0] + x * k, p[1] + 4.4 * k, p[2]], foot, { wait: w, life: 0.055, k: K * 1.25 });
      this.add(foot, { shape: 'ring', w: 0.3 * K, h: 0.1 * K, w1: 2 * K, h1: 0.62 * K, life: 0.26, ramp: 'magic', from: 5, to: 2 }); this.add([p[0], p[1] + 0.12, p[2]], { shape: 'star', w: 0.9 * K, w1: 0.5 * K, life: 0.12, ramp: 'magic', from: 4, to: 2 });
      this.many(12, foot, () => ({ wait: 0.02 + Math.random() * 0.2, v: [(Math.random() - 0.5) * 5, 1 + Math.random() * 2.6, 0], g: 10, w: 0.045 * k, life: 0.35, ramp: 'magic', from: 5, to: 2 }));
      for (let i = 0; i < 6; i++) { const a = Math.random() * 6.28, q = 0.3 * K; this.arc([p[0] + Math.cos(a) * q, p[1] + (0.6 + Math.sin(a) * 0.45) * K, p[2]], [p[0] + Math.cos(a + 1.3) * q, p[1] + (0.6 + Math.sin(a + 1.3) * 0.5) * K, p[2]], { wait: 0.28 + i * 0.06, life: 0.05, k: k * 0.8, branches: 1 }); }
      this.many(3, [p[0], p[1] + 0.1, p[2]], () => ({ shape: 'puff', box: [0.6 * K, 0, 0], wait: 0.3 + Math.random() * 0.2, v: [0, 0.5, 0], w: 0.14 * K, w1: 0.3 * K, life: 0.5, ramp: 'slate', from: 2, to: 3 })); return 0.06;
    }
    if (L === 'ice') {
      this.flash(p, 3 * K, '#bfeaff', 0.9); this.add([p[0], p[1] + 0.04, p[2]], { shape: 'rune', behind: true, w: 1.5 * K, h: 0.45 * K, life: 0.9, ramp: 'ice', from: 3, to: 3 });
      for (const [x, h, w, t] of [[-0.5, 0.6, 0.2, 0.1], [0.52, 0.7, 0.22, 0.13], [-0.27, 1.15, 0.28, 0.05], [0.3, 1.0, 0.27, 0.08], [0.02, 1.6, 0.36, 0]] as const) this.add([p[0] + x * K, p[1] + h * 0.36 * K, p[2]], { shape: 'shard', wait: t, w: w * 0.5 * K, h: h * 0.3 * K, w1: w * K, h1: h * K, rot: -x * 0.75, life: 0.5, ramp: 'ice', from: 4, to: 4 });
      this.many(20, [p[0], p[1] + 0.5 * K, p[2]], () => ({ wait: 0.5 + Math.random() * 0.06, box: [0.8 * K, 0.9 * K, 0], v: [(Math.random() - 0.5) * 3.4, 0.6 + Math.random() * 2, 0], g: 8, spin: 7, shape: 'shard', w: 0.1 * K, h: 0.18 * K, life: 0.45, ramp: 'ice', from: 4, to: 3 })); return 0.18;
    }
    if (L === 'light') {
      this.flash(p, 4 * K, '#fff2b8', 0.9); this.add([p[0], p[1] + 0.04, p[2]], { shape: 'rune', behind: true, w: 1.5 * K, h: 0.45 * K, life: 0.95, ramp: 'light', from: 3, to: 3 }); this.add([p[0], p[1] + 2.4 * k, p[2]], { shape: 'beam', wait: 0.06, w: 0.62 * K, h: 4.9 * k, life: 0.6, ramp: 'light', from: 3, to: 3 });
      if (id === 'dawnray') for (const [x, t] of [[-0.6, 0.2], [0.6, 0.27]] as const) this.add([p[0] + x * K, p[1] + 2.4 * k, p[2]], { shape: 'beam', wait: t, w: 0.26 * K, h: 4.9 * k, life: 0.45, ramp: 'light', from: 3, to: 3 });
      this.add([p[0], p[1] + 0.06, p[2]], { shape: 'ring', wait: 0.16, w: 0.5 * K, h: 0.16 * K, w1: 2.2 * K, h1: 0.68 * K, life: 0.32, ramp: 'light', from: 4, to: 2 }); this.many(18, [p[0], p[1] + 0.2 * K, p[2]], () => ({ box: [1.2 * K, 0.5 * K, 0], wait: 0.1 + Math.random() * 0.5, v: [0, 0.9 + Math.random(), 0], ...(Math.random() > 0.6 ? { shape: 'star' as const, w: 0.2 * K, w1: 0.1 * K } : { w: 0.045 * K }), life: 0.5, ramp: 'light', from: 5, to: 2 })); return 0.22;
    }
    if (L === 'dark') {
      this.flash(p, 2.6 * K, '#a06ae0', 0.9); const c: V = [p[0], p[1] + 0.62 * K, p[2]]; this.add([p[0], p[1] + 0.04, p[2]], { shape: 'rune', behind: true, w: 1.5 * K, h: 0.45 * K, life: 0.95, ramp: 'dark', from: 4, to: 4 });
      for (let i = 0; i < 26; i++) { const a = i * 2.4, q = (0.8 + 0.4 * Math.random()) * K, T = 0.26; this.add([c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q, c[2]], { wait: i * 0.007, v: [(-Math.cos(a) * q) / T, (-Math.sin(a) * q) / T, 0], shape: 'streak', rot: a, w: 0.42 * K, h: 0.09 * K, w1: 0.16 * K, h1: 0.05 * K, life: T, ramp: 'dark', from: 2, to: 4 }); }
      this.add(c, { shape: 'maw', wait: 0.12, w: 0.2 * K, w1: 1.45 * K, life: 0.36, ramp: 'dark', from: 1, to: 1 }); this.add(c, { shape: 'ring', wait: 0.46, w: 0.9 * K, w1: 1.6 * K, life: 0.14, ramp: 'dark', from: 5, to: 3 });
      this.many(14, c, () => { const a = Math.random() * 6.28, s = 2 + Math.random() * 2.4; return { wait: 0.46, shape: 'streak', rot: a, v: [Math.cos(a) * s, Math.sin(a) * s, 0], drag: 4, w: 0.34 * K, h: 0.07 * K, w1: 0.1 * K, h1: 0.03, life: 0.32, ramp: 'dark', from: 5, to: 3 }; }); return 0.4;
    }
    return 0;
  }
  /** something thrown or shot flies over in a fifth of a second (on the map) */
  shot(a: V, b: V, id: string) {
    const i = ITEMS[id]; if (!i || i.magic) { this.cast(a, 1, i?.look === 'fire' ? 'fire' : i?.look === 'dark' ? 'dark' : i?.look === 'ice' ? 'ice' : i?.look === 'bolt' ? 'magic' : 'light'); return; }
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = (b[2] - a[2]) * DZ, T = 0.2, up = 0.62; this.add([a[0], a[1] + up, a[2]], { shape: i.kind === 'axe' ? 'slash' : 'arrow', v: [dx / T, dy / T + 1.1, dz / T], g: (1.1 * 2) / T, life: T, w: i.kind === 'axe' ? 0.45 : 0.62, h: i.kind === 'axe' ? 0.45 : 0.26, rot: Math.atan2(-dz * Math.sin(this.stage.pitch) + dy, dx), spin: i.kind === 'axe' ? 22 : 0, ramp: i.kind === 'bow' ? 'wood' : 'steel', from: 4, to: 4 });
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
