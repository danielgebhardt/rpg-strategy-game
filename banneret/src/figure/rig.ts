/**
 * People are puppets. Every puppet stands at rest with its arms down, facing +z, one unit tall; shapes are modelled around that.
 * A pose only says where hips, hands and feet are and where the weapon points; elbows and knees follow by themselves.
 */
import * as THREE from 'three';
import type { V3 } from '../gfx/mesh.ts';

export const BONE = {
  root: 0, hips: 1, chest: 2, neck: 3, head: 4, armR: 5, foreR: 6, handR: 7, armL: 8, foreL: 9, handL: 10, thighR: 11, shinR: 12, footR: 13, thighL: 14, shinL: 15, footL: 16,
  cape0: 17, cape1: 18, cape2: 19, cape3: 20, tail0: 21, tail1: 22, tail2: 23, flapF: 24, flapB: 25, tool: 26, shield: 27, extra: 28,
} as const;
export type Bone = keyof typeof BONE;
/** beasts have their own bones after the rider's */
export const BEAST = { body: 28, neck: 29, head: 30, jaw: 31, tail0: 32, tail1: 33, fl0: 34, fl1: 35, fl2: 36, fr0: 37, fr1: 38, fr2: 39, bl0: 40, bl1: 41, bl2: 42, br0: 43, br1: 44, br2: 45, wl0: 46, wl1: 47, wl2: 48, wr0: 49, wr1: 50, wr2: 51 } as const;
export const BONES = 52;

/** how somebody is built: heights and widths as parts of the whole */
export type Build = {
  hip: number; knee: number; ankle: number; waist: number; chest: number; shoulder: number; neck: number; head: number; headR: number; headH: number;
  shoulderW: number; hipW: number; elbow: number; wrist: number; bulk: number; limb: number; hand: number;
};
/** a grown person as seen in a battle */
export const TALL: Build = { hip: 0.5, knee: 0.27, ankle: 0.045, waist: 0.57, chest: 0.6, shoulder: 0.785, neck: 0.8, head: 0.918, headR: 0.079, headH: 0.1, shoulderW: 0.1, hipW: 0.046, elbow: 0.625, wrist: 0.475, bulk: 1, limb: 1, hand: 0.032 };
/** the small figure on the map: a big head on a short body */
export const SMALL: Build = { hip: 0.27, knee: 0.15, ankle: 0.035, waist: 0.32, chest: 0.33, shoulder: 0.5, neck: 0.52, head: 0.715, headR: 0.2, headH: 0.215, shoulderW: 0.135, hipW: 0.068, elbow: 0.39, wrist: 0.285, bulk: 1.62, limb: 1.75, hand: 0.05 };

/** where each bone turns, at rest */
export function pivots(b: Build): V3[] {
  const p: V3[] = Array.from({ length: BONES }, () => [0, 0, 0]);
  const set = (n: Bone, v: V3) => (p[BONE[n]] = v);
  set('hips', [0, b.hip, 0]); set('chest', [0, b.waist, 0]); set('neck', [0, b.neck, 0]); set('head', [0, b.neck + (b.head - b.neck) * 0.25, 0]);
  for (const [s, k] of [['R', -1], ['L', 1]] as const) {
    set(`arm${s}`, [k * b.shoulderW, b.shoulder, 0]); set(`fore${s}`, [k * b.shoulderW, b.elbow, 0]); set(`hand${s}`, [k * b.shoulderW, b.wrist, 0]);
    set(`thigh${s}`, [k * b.hipW, b.hip, 0]); set(`shin${s}`, [k * b.hipW, b.knee, 0]); set(`foot${s}`, [k * b.hipW, b.ankle, 0]);
  }
  p[BONE.shield] = p[BONE.handL]!; p[BONE.flapF] = p[BONE.flapB] = p[BONE.hips]!;
  return p;
}

export type Foot = [number, number, number, number?, number?]; // where the ankle is, how far the toe points down, how far it turns out
export type Pose = {
  /** hips: moved from rest, and how the body turns */
  hip: V3; turn: number; lean: number; tilt: number;
  /** the chest against the hips */
  twist: number; bend: number; side: number;
  head: V3; // turn, nod, tilt
  /** hands from the middle of the shoulders, as a part of an arm's length: right, up, forward */
  rh: V3; lh: V3;
  /** the weapon: where its tip points, and where its edge looks */
  dir: V3; edge: V3;
  /** the other hand holds the weapon too, so far down (or up) its shaft; NaN: free */
  grip: number;
  rf: Foot; lf: Foot;
  /** where elbows point */
  re: V3; le: V3;
};
export const REST: Pose = {
  hip: [0, 0, 0], turn: 0, lean: 0, tilt: 0, twist: 0, bend: 0, side: 0, head: [0, 0, 0], rh: [-0.35, -0.9, 0.12], lh: [0.35, -0.9, 0.12], dir: [0, 1, 0.2], edge: [0, 0, 1], grip: NaN,
  rf: [0, 0, 0], lf: [0, 0, 0], re: [-0.6, -0.3, -1], le: [0.6, -0.3, -1],
};
export const pose = (p: Partial<Pose>, from: Pose = REST): Pose => ({ ...from, ...p });

const mixN = (a: number, b: number, t: number) => (Number.isNaN(a) || Number.isNaN(b) ? (t < 0.5 ? a : b) : a + (b - a) * t);
const mixA = <T extends (number | undefined)[]>(a: T, b: T, t: number): T => a.map((v, i) => mixN(v ?? 0, b[i] ?? 0, t)) as T;
export function blend(a: Pose, b: Pose, t: number): Pose {
  if (t <= 0) return a;
  if (t >= 1) return b;
  return {
    hip: mixA(a.hip, b.hip, t), turn: mixN(a.turn, b.turn, t), lean: mixN(a.lean, b.lean, t), tilt: mixN(a.tilt, b.tilt, t), twist: mixN(a.twist, b.twist, t), bend: mixN(a.bend, b.bend, t), side: mixN(a.side, b.side, t),
    head: mixA(a.head, b.head, t), rh: mixA(a.rh, b.rh, t), lh: mixA(a.lh, b.lh, t), dir: arc(a.dir, b.dir, t), edge: arc(a.edge, b.edge, t), grip: mixN(a.grip, b.grip, t),
    rf: footMix(a.rf, b.rf, t), lf: footMix(a.lf, b.lf, t), re: mixA(a.re, b.re, t), le: mixA(a.le, b.le, t),
  };
}
const footMix = (a: Foot, b: Foot, t: number): Foot => [mixN(a[0], b[0], t), mixN(a[1], b[1], t), mixN(a[2], b[2], t), mixN(a[3] ?? 0, b[3] ?? 0, t), mixN(a[4] ?? 0, b[4] ?? 0, t)];
/** a direction swings round instead of cutting through the middle */
function arc(a: V3, b: V3, t: number): V3 {
  const A = new THREE.Vector3(...a).normalize(), B = new THREE.Vector3(...b).normalize();
  const w = Math.acos(Math.min(1, Math.max(-1, A.dot(B))));
  if (w < 1e-3) return b;
  if (w > 3.1) B.x += 0.01;
  const s = Math.sin(w);
  return A.multiplyScalar(Math.sin((1 - t) * w) / s).addScaledVector(B, Math.sin(t * w) / s).toArray() as V3;
}

const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const v = (a: V3) => new THREE.Vector3(...a);
/** a turned frame whose -y runs along `down` and whose +z looks as near as can be to `front` */
function frame(down: THREE.Vector3, front: THREE.Vector3): THREE.Quaternion {
  const y = down.clone().multiplyScalar(-1).normalize(), z = front.clone().addScaledVector(y, -front.dot(y));
  if (z.lengthSq() < 1e-6) z.copy(Math.abs(y.z) < 0.9 ? Z : X).addScaledVector(y, -(Math.abs(y.z) < 0.9 ? Z : X).dot(y));
  z.normalize();
  const x = new THREE.Vector3().crossVectors(y, z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}

/** chains that hang from the body and lag behind it: capes, long hair, the ends of a coat */
type Link = { bone: number; len: number };
export type Chain = { links: Link[]; from: number; at: V3; rest: V3; stiff: number; drag: number; pts: THREE.Vector3[]; was: THREE.Vector3[]; out: number };

export class Rig {
  piv: V3[];
  /** where every bone is, ready for the shader (inverse of the rest already in) */
  mats = Array.from({ length: BONES }, () => new THREE.Matrix4());
  /** the same without: position and turn in the puppet's own space */
  pos = Array.from({ length: BONES }, () => new THREE.Vector3());
  rot = Array.from({ length: BONES }, () => new THREE.Quaternion());
  chains: Chain[] = [];
  /** the puppet's seat: added to hips and feet of a rider */
  seat: V3 = [0, 0, 0];
  /** a bow is held in the other hand */
  leftHanded = false;
  /** where a shield looks, in the puppet's own space; null: outwards from the arm */
  guard: V3 | null = null;
  /** how far faces are turned out of the profile, towards the viewer */
  open = 0;
  constructor(public b: Build) { this.piv = pivots(b); }

  private set(i: number, p: THREE.Vector3, q: THREE.Quaternion) { this.pos[i]!.copy(p); this.rot[i]!.copy(q); }
  /** a point of the body at rest, carried along by a bone */
  carried(i: number, at: V3) { const r = this.piv[i]!; return new THREE.Vector3(at[0] - r[0], at[1] - r[1], at[2] - r[2]).applyQuaternion(this.rot[i]!).add(this.pos[i]!); }

  private limb(root: THREE.Vector3, to: THREE.Vector3, la: number, lb: number, pole: THREE.Vector3, bones: [number, number], front: THREE.Vector3, hinge = 1) {
    const d = to.clone().sub(root); let L = d.length(); const max = (la + lb) * 0.999;
    if (L > max) { d.multiplyScalar(max / L); L = max; to = root.clone().add(d); }
    if (L < Math.abs(la - lb) + 1e-3) L = Math.abs(la - lb) + 1e-3;
    const n = d.clone().normalize(), k = pole.clone().addScaledVector(n, -pole.dot(n));
    if (k.lengthSq() < 1e-6) k.copy(front);
    k.normalize();
    const c = (la * la + L * L - lb * lb) / (2 * la * L), s = Math.sqrt(Math.max(0, 1 - c * c));
    const mid = root.clone().addScaledVector(n, la * c).addScaledVector(k, la * s);
    // the hinge keeps front in front: for a knee it is the pole, for an elbow the other side
    const f = s > 0.12 ? k.clone().multiplyScalar(hinge) : front;
    this.set(bones[0], root, frame(mid.clone().sub(root), f)); this.set(bones[1], mid, frame(to.clone().sub(mid), f));
    return to;
  }

  solve(p: Pose) {
    const b = this.b, q = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
    const seat = v(this.seat);
    this.set(0, new THREE.Vector3(), new THREE.Quaternion());
    const hipQ = q(p.lean * 0.45, p.turn, p.tilt * 0.6), hip = new THREE.Vector3(p.hip[0], b.hip + p.hip[1], p.hip[2]).add(seat);
    this.set(BONE.hips, hip, hipQ);
    const chestQ = q(p.lean + p.bend, p.turn + p.twist, p.tilt + p.side);
    const rel = (i: number, base: number, qq: THREE.Quaternion) => { const a = this.piv[i]!, o = this.piv[base]!; return new THREE.Vector3(a[0] - o[0], a[1] - o[1], a[2] - o[2]).applyQuaternion(qq).add(this.pos[base]!); };
    this.set(BONE.chest, rel(BONE.chest, BONE.hips, hipQ), chestQ);
    this.set(BONE.neck, rel(BONE.neck, BONE.chest, chestQ), chestQ);
    const headQ = q(p.head[1] + (p.lean + p.bend) * 0.25, p.turn + p.twist * 0.5 + p.head[0] + this.open, p.head[2]);
    this.set(BONE.head, rel(BONE.head, BONE.chest, chestQ), headQ);
    // arms
    const mid = this.carried(BONE.chest, [0, b.shoulder, 0]), la = b.shoulder - b.elbow, lb = b.elbow - b.wrist, arm = la + lb;
    const place = (h: V3) => mid.clone().add(v(h).multiplyScalar(arm).applyQuaternion(chestQ));
    const dir = v(p.dir).normalize().applyQuaternion(chestQ), edge = v(p.edge).applyQuaternion(chestQ);
    const shR = this.carried(BONE.chest, [-b.shoulderW, b.shoulder, 0]), shL = this.carried(BONE.chest, [b.shoulderW, b.shoulder, 0]);
    const chestF = Z.clone().applyQuaternion(chestQ);
    const hr = this.limb(shR, place(p.rh), la, lb, v(p.re).applyQuaternion(chestQ), [BONE.armR, BONE.foreR], chestF, -1);
    const handQ = frame(dir.clone().multiplyScalar(-1), edge);
    this.set(BONE.handR, hr, this.rot[BONE.foreR]!); if (!this.leftHanded) this.set(BONE.tool, hr, handQ);
    const lt = Number.isNaN(p.grip) ? place(p.lh) : hr.clone().addScaledVector(dir, p.grip);
    const hl = this.limb(shL, lt, la, lb, v(p.le).applyQuaternion(chestQ), [BONE.armL, BONE.foreL], chestF, -1);
    this.set(BONE.handL, hl, this.rot[BONE.foreL]!); this.set(BONE.shield, hl, this.guard ? frame(new THREE.Vector3(0, -1, 0.12 + p.lean * 0.4), v(this.guard)).multiply(new THREE.Quaternion().setFromAxisAngle(Y, -Math.PI / 2)) : this.rot[BONE.foreL]!); if (this.leftHanded) this.set(BONE.tool, hl, handQ);
    // legs
    const lc = b.hip - b.knee, ld = b.knee - b.ankle;
    for (const [s, k, f] of [['R', -1, p.rf], ['L', 1, p.lf]] as const) {
      const root = this.carried(BONE.hips, [k * b.hipW, b.hip, 0]), out = (f[4] ?? 0) + p.turn * 0.35;
      const to = new THREE.Vector3(k * b.hipW + f[0], b.ankle + f[1], f[2]).add(seat);
      const toe = new THREE.Vector3(Math.sin(out), 0, Math.cos(out));
      const an = this.limb(root, to, lc, ld, toe, [BONE[`thigh${s}`], BONE[`shin${s}`]], toe, 1);
      this.set(BONE[`foot${s}`], an, new THREE.Quaternion().setFromAxisAngle(Y, out).multiply(new THREE.Quaternion().setFromAxisAngle(X, f[3] ?? 0)));
    }
    // cloth before and behind the legs is pushed out by them
    let fw = 0, bw = 0;
    for (const n of [BONE.thighR, BONE.thighL]) { const d = new THREE.Vector3(0, -1, 0).applyQuaternion(this.rot[n]!).applyQuaternion(hipQ.clone().invert()), a = Math.atan2(d.z, -d.y); fw = Math.max(fw, a); bw = Math.max(bw, -a); }
    this.set(BONE.flapF, hip, hipQ.clone().multiply(new THREE.Quaternion().setFromAxisAngle(X, -fw * 0.75))); this.set(BONE.flapB, hip, hipQ.clone().multiply(new THREE.Quaternion().setFromAxisAngle(X, bw * 0.75)));
  }

  /** lets what hangs swing on; `dt` in seconds, `force` is wind and the pull of moving about, in the puppet's own space */
  swing(dt: number, force: THREE.Vector3, turn: THREE.Quaternion) {
    const chestInv = this.rot[BONE.chest]!.clone().invert(), inv = turn.clone().invert(), down = new THREE.Vector3(0, -1, 0).applyQuaternion(inv);
    const steps = Math.min(4, Math.max(1, Math.round(dt / 0.016))), h = Math.min(dt / steps, 0.02);
    for (const c of this.chains) {
      const root = this.carried(c.from, c.at), rest = v(c.rest).applyQuaternion(this.rot[c.from]!).normalize();
      if (!c.pts.length) { let p = root.clone(); c.pts = [p.clone(), ...c.links.map((l) => (p = p.clone().addScaledVector(rest, l.len)))]; c.was = c.pts.map((x) => x.clone()); }
      for (let s = 0; s < steps; s++) {
        c.pts[0]!.copy(root); let ideal = rest.clone();
        for (let i = 1; i < c.pts.length; i++) {
          const p = c.pts[i]!, w = c.was[i]!, vel = p.clone().sub(w).multiplyScalar(1 - c.drag);
          w.copy(p);
          const len = c.links[i - 1]!.len, want = c.pts[i - 1]!.clone().addScaledVector(ideal, len);
          p.add(vel).addScaledVector(down, 2.6 * h * h * 60 * 0.25).addScaledVector(force, h * h * i).lerp(want, c.stiff / i);
          // never through the back it hangs on
          const q = p.clone().sub(this.pos[BONE.chest]!).applyQuaternion(chestInv), lim = -this.b.bulk * (0.05 + 0.012 * i);
          if (c.out < 0 && q.z > lim) { q.z = lim; p.copy(q.applyQuaternion(this.rot[BONE.chest]!).add(this.pos[BONE.chest]!)); w.lerp(p, 0.6); }
          p.sub(c.pts[i - 1]!).setLength(len).add(c.pts[i - 1]!);
          ideal = p.clone().sub(c.pts[i - 1]!).normalize().lerp(down, 0.25).normalize();
        }
      }
    }
  }

  /** the matrices for the shader */
  finish() {
    const one = new THREE.Vector3(1, 1, 1);
    for (const c of this.chains) {
      const front = new THREE.Vector3(0, 0, c.out).applyQuaternion(this.rot[c.from]!);
      let y = v(c.at);
      c.links.forEach((l, i) => {
        const a = c.pts[i]!, z = c.pts[i + 1]!;
        this.set(l.bone, a, frame(z.clone().sub(a), front)); this.piv[l.bone] = y.toArray() as V3; y = y.clone().addScaledVector(v([0, -1, 0]), l.len);
      });
    }
    for (let i = 0; i < BONES; i++) { const r = this.piv[i]!; this.mats[i]!.compose(this.pos[i]!, this.rot[i]!, one).multiply(new THREE.Matrix4().makeTranslation(-r[0], -r[1], -r[2])); }
  }
}
