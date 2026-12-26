/** The pieces people are put together from. Everything is modelled at rest: arms down, facing +z, one unit tall. */
import { Mesh, norm, type Paint, type V3 } from '../gfx/mesh.ts';
import type { Ramp } from '../gfx/palette.ts';
import { BONE, type Bone, type Build } from './rig.ts';

export type Ring = { y: number; rx: number; rz: number; x?: number; z?: number; bone: Bone | number; sq?: number };
const boneOf = (b: Bone | number) => (typeof b === 'number' ? b : BONE[b]);

/** a body of level rings, each carried by a bone of its own, so that it bends where bones meet */
export function loft(m: Mesh, rings: Ring[], pa: Paint, seg = 12, o: { capTop?: boolean; capBottom?: boolean; from?: number; to?: number } = {}) {
  const a0 = o.from ?? 0, a1 = o.to ?? 1, open = a1 - a0 < 0.999;
  const at = (r: Ring, i: number): [V3, V3] => {
    const a = (a0 + ((a1 - a0) * i) / seg) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), e = r.sq ? 1 / Math.max(Math.abs(s), Math.abs(c)) ** r.sq : 1;
    return [[(r.x ?? 0) + s * r.rx * e, r.y, (r.z ?? 0) + c * r.rz * e], [s / Math.max(r.rx, 0.004), 0, c / Math.max(r.rz, 0.004)]];
  };
  const idx = rings.map((r, k) => {
    const up = rings[Math.min(k + 1, rings.length - 1)]!, dn = rings[Math.max(k - 1, 0)]!;
    const dr = (up.rx + up.rz - dn.rx - dn.rz) / 2, dy = up.y - dn.y || 1e-4, slope = -dr / dy;
    return Array.from({ length: seg + 1 }, (_, i) => { const [p, n] = at(r, i), f = norm(n); return m.vert(p, norm([f[0], slope * Math.sign(1), f[2]]), [(i / seg) * 6.28 * Math.max(r.rx, r.rz), r.y], { ...pa, bone: boneOf(r.bone) }); });
  });
  const upward = rings[rings.length - 1]!.y > rings[0]!.y;
  for (let k = 1; k < rings.length; k++) for (let i = 0; i < seg; i++) { const a = idx[k - 1]![i]!, b = idx[k - 1]![i + 1]!, c = idx[k]![i + 1]!, d = idx[k]![i]!; if (upward) { m.tri(a, b, c); m.tri(a, c, d); } else { m.tri(a, c, b); m.tri(a, d, c); } }
  if (open) return;
  for (const [k, on, dir] of [[0, o.capBottom, upward ? -1 : 1], [rings.length - 1, o.capTop, upward ? 1 : -1]] as const) if (on !== false) {
    const r = rings[k]!, c = m.vert([r.x ?? 0, r.y, r.z ?? 0], [0, dir, 0], [0, 0], { ...pa, bone: boneOf(r.bone) }), row = idx[k]!;
    for (let i = 0; i < seg; i++) m.tri(c, row[i]!, row[i + 1]!);
  }
}

/** a lock of hair, a horn, a feather: bends from a over b to c and thins out */
export function lock(m: Mesh, a: V3, b: V3, c: V3, r: number, pa: Paint, o: { flat?: number; seg?: number; end?: number; n?: number; up?: V3; bones?: number[] } = {}) {
  const n = o.n ?? 5, ps: V3[] = [], rs: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    ps.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1], u * u * a[2] + 2 * u * t * b[2] + t * t * c[2]]);
    const w = r * (t < 0.25 ? 0.8 + t * 0.8 : 1 - ((t - 0.25) / 0.75) ** 1.6 * (1 - (o.end ?? 0.06)));
    rs.push([w, w * (o.flat ?? 0.55)]);
  }
  m.tube(ps, rs, pa, { seg: o.seg ?? 6, up: o.up ?? [0, 0, 1], caps: false });
}

/** an arm or a leg: a tube that follows two bones */
export function limb(m: Mesh, x: number, tops: { y: number; r: number; bone: Bone; z?: number; rz?: number }[], pa: Paint, seg = 8) {
  loft(m, tops.map((t) => ({ y: t.y, rx: t.r, rz: t.rz ?? t.r, x, z: t.z ?? 0, bone: t.bone })), pa, seg);
}

const metal = (r: Ramp, tone = 0): Paint => ({ ramp: r, tone });

// ------------------------------------------------------------------ weapons, tip up (+y), edge to +z, held at the origin of the `tool` bone
export type Tool = 'sword' | 'rapier' | 'greatsword' | 'lance' | 'spear' | 'javelin' | 'axe' | 'handaxe' | 'greataxe' | 'bow' | 'tome' | 'staff' | 'dagger' | 'club' | 'banner' | 'none' | 'claw';
export type ToolLook = { blade?: Ramp; grip?: Ramp; trim?: Ramp; glow?: Ramp; size?: number };
/** `at` is where the hand is at rest; the tool turns about it */
export function tool(m: Mesh, kind: Tool, at: V3, k: number, L: ToolLook, thick = 1) {
  const blade = metal(L.blade ?? 'steel', 0.7), grip: Paint = { ramp: L.grip ?? 'leather' }, trim = metal(L.trim ?? 'gold'), wood: Paint = { ramp: L.grip ?? 'wood', pat: 'none' };
  const B = { bone: BONE.tool }, s = k * (L.size ?? 1), T = s * thick;
  const P = (x: number, y: number, z: number): V3 => [at[0] + x * s, at[1] + y * s, at[2] + z * s];
  /** a blade: a flat diamond through these places, [y, half width, middle z] */
  const edge = (st: [number, number, number?][], pa: Paint, t = 0.009) => {
    const rows = st.map(([y, w, z = 0]) => [P(0, y, z - w * 0.8), [at[0] + t * T, at[1] + y * s, at[2] + z * s], P(0, y, z + w), [at[0] - t * T, at[1] + y * s, at[2] + z * s]] as V3[]);
    for (let i = 1; i < rows.length; i++) for (let j = 0; j < 4; j++) { const a = rows[i - 1]!, b = rows[i]!, q = (j + 1) % 4; m.face([a[j]!, a[q]!, b[q]!, b[j]!], { ...pa, ...B, tone: j === 1 || j === 2 ? 0.6 : 0 }); }
  };
  const rod = (y0: number, y1: number, r: number, pa: Paint, r1 = r) => m.tube([P(0, y0, 0), P(0, y1, 0)], [r * T, r1 * T], { ...pa, ...B }, { seg: 6 });
  const knob = (y: number, r: number, pa: Paint) => m.ball(...P(0, y, 0), r * T, r * T, r * T, { ...pa, ...B }, 7, 5);
  switch (kind) {
    case 'sword': case 'greatsword': case 'dagger': {
      const len = kind === 'sword' ? 0.46 : kind === 'dagger' ? 0.2 : 0.62, w = kind === 'greatsword' ? 0.042 : kind === 'dagger' ? 0.022 : 0.029, g = kind === 'greatsword' ? 0.09 : 0.035;
      rod(-g, 0.035, 0.009, grip); knob(-g - 0.012, 0.014, trim);
      m.box(...P(0, 0.034, 0), 0.02 * T, 0.018 * s, (kind === 'dagger' ? 0.05 : 0.105) * s * Math.sqrt(thick), { ...trim, ...B });
      edge([[0.05, w], [0.08, w * 0.92], [len * 0.78, w * 0.84], [len * 0.92, w * 0.6], [len + 0.03, 0.001]], blade); break;
    }
    case 'rapier': {
      rod(-0.03, 0.03, 0.008, grip); knob(-0.038, 0.011, trim); m.ball(...P(0, 0.03, 0.004), 0.034 * T, 0.017 * T, 0.034 * T, { ...trim, ...B }, 8, 4);
      m.tube([P(0, 0.03, 0.035), P(0, -0.004, 0.044), P(0, -0.03, 0.012)], [0.005 * T, 0.005 * T, 0.004 * T], { ...trim, ...B }, { seg: 5 });
      edge([[0.045, 0.012], [0.4, 0.0085], [0.53, 0.001]], blade, 0.007); break;
    }
    case 'lance': case 'spear': case 'javelin': {
      const lo = kind === 'javelin' ? -0.24 : -0.34, hi = kind === 'javelin' ? 0.34 : 0.5;
      rod(lo, hi, 0.0095, wood); rod(hi - 0.03, hi + 0.012, 0.014, trim); knob(lo, 0.013, trim);
      if (kind === 'lance') { edge([[hi, 0.014], [hi + 0.03, 0.03], [hi + 0.15, 0.001]], blade, 0.011); m.box(...P(0, hi - 0.02, 0), 0.014 * T, 0.014 * s, 0.085 * s, { ...blade, ...B }); }
      else edge([[hi, 0.01], [hi + 0.03, 0.022], [hi + 0.12, 0.001]], blade); break;
    }
    case 'axe': case 'handaxe': case 'greataxe': {
      const lo = kind === 'greataxe' ? -0.22 : kind === 'axe' ? -0.12 : -0.07, hi = kind === 'greataxe' ? 0.42 : kind === 'axe' ? 0.33 : 0.22, q = kind === 'greataxe' ? 1.35 : kind === 'axe' ? 1.1 : 0.85;
      rod(lo, hi + 0.02, 0.0105, wood); knob(lo, 0.014, trim); rod(hi - 0.075 * q, hi + 0.005, 0.017, trim);
      const c = hi - 0.035 * q, half = (z: number) => {
        const a: V3[] = [P(0, c + 0.024 * q, 0.012 * z), P(0, c - 0.024 * q, 0.012 * z), P(0, c - 0.072 * q, 0.088 * q * z), P(0, c - 0.03 * q, 0.112 * q * z), P(0, c + 0.034 * q, 0.114 * q * z), P(0, c + 0.078 * q, 0.084 * q * z)];
        for (const sd of [1, -1]) {
          const o = a.map((p, i) => [p[0] + (i < 2 ? 0.013 : 0.004) * T * sd, p[1], p[2]] as V3);
          m.face(sd > 0 ? o : [...o].reverse(), { ...blade, ...B }, undefined, norm([sd, 0.25, 0.4 * z]));
          m.face([o[2]!, o[3]!, o[4]!, o[5]!, [o[4]![0], (o[4]![1] + o[5]![1]) / 2 - 0.02 * s * q, o[4]![2] - 0.022 * s * q * z], [o[3]![0], o[3]![1] - 0.0 * s, o[3]![2] - 0.022 * s * q * z]].map((p) => [p[0]! + 0.002 * sd * T, p[1]!, p[2]!] as V3), { ...blade, ...B, tone: 1 }, undefined, norm([sd, 0.3, 0.3]));
        }
      };
      half(1); if (kind === 'greataxe') half(-1); else edge([[c - 0.018, 0.012, -0.03], [c, 0.02, -0.04], [c + 0.018, 0.012, -0.03]], blade);
      edge([[hi, 0.01], [hi + 0.05, 0.001]], blade); break;
    }
    case 'club': rod(-0.05, 0.1, 0.012, grip); m.tube([P(0, 0.08, 0), P(0, 0.2, 0), P(0, 0.33, 0), P(0, 0.36, 0)], [0.014 * T, 0.03 * T, 0.042 * T, 0.03 * T], { ...wood, ...B }, { seg: 7 }); break;
    case 'bow': {
      const up: V3[] = [[0, 0, 0.012], [0, 0.07, 0.022], [0, 0.17, 0.0], [0, 0.26, -0.055], [0, 0.3, -0.05]], w = [0.013, 0.012, 0.011, 0.008, 0.005].map((q) => q * T);
      m.tube(up.map((p) => P(...p)), w, { ...wood, ...B }, { seg: 6 }); m.tube(up.map((p) => P(p[0], -p[1], p[2])), w, { ...wood, ...B }, { seg: 6 }); rod(-0.03, 0.03, 0.015, grip); break;
    }
    case 'staff': {
      rod(-0.34, 0.36, 0.0095, wood); rod(0.3, 0.34, 0.014, trim); knob(-0.34, 0.012, trim);
      m.tube([P(0, 0.34, 0), P(0, 0.38, 0.05), P(0, 0.45, 0.055), P(0, 0.5, 0.0), P(0, 0.47, -0.045), P(0, 0.41, -0.035)], [0.01 * T, 0.012 * T, 0.012 * T, 0.011 * T, 0.008 * T, 0.003 * T], { ...trim, ...B }, { seg: 6 });
      m.ball(...P(0, 0.425, 0.005), 0.024 * T, 0.026 * T, 0.024 * T, { ramp: L.glow ?? 'light', pat: 'glow', ...B }, 7, 5); break;
    }
    case 'banner': {
      rod(-0.4, 0.72, 0.01, wood); edge([[0.72, 0.012], [0.75, 0.022], [0.84, 0.001]], trim); m.box(...P(0, 0.67, 0), 0.012 * T, 0.012 * s, 0.32 * s, { ...trim, ...B }); break;
    }
    case 'tome': {
      const pg: Paint = { ramp: 'linen', ...B }, cv: Paint = { ramp: L.grip ?? 'crimson', ...B };
      for (const sd of [1, -1]) { m.face([P(0, 0, -0.045), P(0, 0, 0.045), P(0.058 * sd, 0.016, 0.045), P(0.058 * sd, 0.016, -0.045)], pg, undefined, [-0.2 * sd, 1, 0.2]); m.face([P(0, -0.012, -0.05), P(0, -0.012, 0.05), P(0.064 * sd, 0.006, 0.05), P(0.064 * sd, 0.006, -0.05)], cv, undefined, [0.3 * sd, -0.4, 0.8]); m.box(at[0] + 0.03 * sd * s, at[1] - 0.004 * s, at[2] + 0.046 * s, 0.06 * s, 0.014 * s, 0.008 * s, { ...cv, tone: 0.4 }); }
      break;
    }
    case 'claw': case 'none': break;
  }
}

export type Shield = 'round' | 'kite' | 'tower' | 'buckler';
/** on the left forearm, facing away from the arm (+x) */
export function shield(m: Mesh, kind: Shield, b: Build, k: number, face: Ramp, rim: Ramp, sign: Ramp) {
  const x = b.shoulderW + b.hand * 1.5, y = b.wrist + (b.elbow - b.wrist) * 0.4, B = { bone: BONE.shield };
  const out: Record<Shield, [number, number][]> = {
    round: Array.from({ length: 14 }, (_, i) => [Math.sin((i / 14) * 6.283) * 0.095, Math.cos((i / 14) * 6.283) * 0.095]),
    buckler: Array.from({ length: 10 }, (_, i) => [Math.sin((i / 10) * 6.283) * 0.06, Math.cos((i / 10) * 6.283) * 0.06]),
    kite: [[0, 0.115], [0.055, 0.112], [0.082, 0.09], [0.08, 0.02], [0.05, -0.07], [0, -0.14], [-0.05, -0.07], [-0.08, 0.02], [-0.082, 0.09], [-0.055, 0.112]],
    tower: [[0, 0.17], [0.07, 0.165], [0.1, 0.14], [0.1, -0.13], [0.06, -0.18], [0, -0.195], [-0.06, -0.18], [-0.1, -0.13], [-0.1, 0.14], [-0.07, 0.165]],
  };
  const c = out[kind], bulge = kind === 'tower' ? 0.035 : 0.03;
  const at = (u: number, w: number, q: number): V3 => [x + (bulge * (1 - q * q) + 0.004) * k, y + w * k * q, u * k * q];
  const rings = [0, 0.45, 0.82, 0.83, 1];
  for (let r = 1; r < rings.length; r++) for (let i = 0; i < c.length; i++) {
    const a = c[i]!, d = c[(i + 1) % c.length]!, q0 = rings[r - 1]!, q1 = rings[r]!, pa: Paint = { ramp: r >= 3 ? rim : face, ...B, tone: r >= 3 ? 0.4 : 0 };
    m.face(q0 ? [at(...a, q0), at(...d, q0), at(...d, q1), at(...a, q1)] : [at(0, 0, 0), at(...d, q1), at(...a, q1)], pa, undefined, norm([1, a[1] * q1 * 3, a[0] * q1 * 5]));
    m.face([at(...a, q1), at(...d, q1), at(...d, q0)].map((p) => [p[0] - 0.012 * k, p[1], p[2]] as V3), { ramp: 'timber', ...B }, undefined, [-1, 0, 0]);
  }
  m.ball(x + bulge * k, y, 0, 0.014 * k, 0.022 * k, 0.022 * k, { ramp: rim, ...B, tone: 0.5 }, 8, 4);
  // a charge across it
  if (kind !== 'buckler') { const h = kind === 'tower' ? 0.12 : 0.07; m.face([[0.016, h], [-0.016, h], [-0.016, -h], [0.016, -h]].map(([u, w]) => { const p = at(u! / 0.6, w! / 0.6, 0.6); return [p[0] + 0.004 * k, p[1], p[2]] as V3; }), { ramp: sign, ...B, tone: 0.2 }, undefined, [1, 0.2, 0.2]); }
}
