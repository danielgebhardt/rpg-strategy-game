/** Heads: face, ears, hair and what is worn on them. Measured in head sizes: x and z in half widths, y in half heights, face to +z. */
import { Mesh, norm, type Paint, type V3 } from '../gfx/mesh.ts';
import type { Ramp } from '../gfx/palette.ts';
import { BONE, type Build } from './rig.ts';
import { lock } from './parts.ts';

export type HairStyle = 'short' | 'swept' | 'spiky' | 'messy' | 'long' | 'flowing' | 'pony' | 'bob' | 'braids' | 'bun' | 'bald' | 'crop' | 'curly' | 'tail' | 'topknot';
export type Beard = 'none' | 'full' | 'goatee' | 'mustache' | 'stubble' | 'long';
export type Hat = 'none' | 'open' | 'full' | 'hood' | 'circlet' | 'plume' | 'horned' | 'band' | 'wizard' | 'cap' | 'winged' | 'crown' | 'bandana' | 'veil' | 'skull';
export type HeadLook = { skin: Ramp; hair: Ramp; style: HairStyle; beard?: Beard; beardRamp?: Ramp; hat?: Hat; hatRamp?: Ramp; hatTrim?: Ramp; eyes?: Ramp; female?: boolean; ears?: boolean; patch?: boolean };

export function head(m: Mesh, b: Build, L: HeadLook, small: boolean) {
  const R = b.headR, H = b.headH, cy = b.head, B = BONE.head;
  const P = (x: number, y: number, z: number): V3 => [x * R, cy + y * H, z * R];
  const sk: Paint = { ramp: L.skin, bone: B }, hr: Paint = { ramp: L.hair, bone: B };
  // skull and jaw: rings from the chin up; the face looks a little ahead
  const seg = 14, jaw = L.female ? 0.86 : 1;
  const rings: [number, number, number, number][] = small
    ? [[-0.86, 0.3 * jaw, 0.32, 0.3], [-0.7, 0.62 * jaw, 0.62, 0.2], [-0.42, 0.86 * jaw, 0.84, 0.08], [-0.05, 0.97, 0.94, 0.02], [0.35, 0.98, 0.98, 0], [0.7, 0.76, 0.78, 0], [0.92, 0.42, 0.44, 0], [1.0, 0.02, 0.02, 0]]
    : [[-1.0, 0.2 * jaw, 0.2, 0.56], [-0.92, 0.42 * jaw, 0.4, 0.44], [-0.62, 0.72 * jaw, 0.72, 0.2], [-0.25, 0.88 * (jaw * 0.3 + 0.7), 0.9, 0.08], [0.1, 0.93, 0.97, 0.02], [0.45, 0.93, 0.98, 0], [0.76, 0.72, 0.78, -0.02], [0.95, 0.4, 0.44, -0.02], [1.02, 0.02, 0.02, 0]];
  const ix = rings.map(([y, rx, rz, z]) => Array.from({ length: seg + 1 }, (_, i) => { const a = (i / seg) * 6.2832, s = Math.sin(a), c = Math.cos(a); return m.vert(P(s * rx, y, c * rz + z), norm([s, y * 0.5 + 0.12, c]), [0, 0], sk); }));
  for (let k = 1; k < rings.length; k++) for (let i = 0; i < seg; i++) { const a = ix[k - 1]![i]!, d = ix[k - 1]![i + 1]!, c = ix[k]![i + 1]!, e = ix[k]![i]!; m.tri(a, d, c); m.tri(a, c, e); }
  // neck
  m.tube([[0, b.shoulder - 0.02, -0.004], P(0, -0.5, -0.12)], [R * (small ? 0.42 : 0.5), R * (small ? 0.4 : 0.46)], { ...sk, tone: -0.6 }, { seg: 8, caps: false });
  const dot = (x: number, y: number, z: number, w: number, h: number, ramp: Ramp, tone: number) => { const c = P(x, y, z), a = (w / 2) * R, d = (h / 2) * H, t = -x * 0.32; m.face([[c[0] - a, c[1] - d, c[2] + t * -a], [c[0] + a, c[1] - d, c[2] + t * a], [c[0] + a, c[1] + d, c[2] + t * a], [c[0] - a, c[1] + d, c[2] + t * -a]], { ramp, tone: tone - 3.6, pat: 'glow', bone: B }, undefined, [0, 0, 1]); };
  if (small) {
    for (const s of [-1, 1]) {
      if (L.patch && s < 0) { dot(s * 0.4, -0.1, 0.97, 0.42, 0.42, 'black', 1); continue; }
      dot(s * 0.4, -0.12, 0.93, 0.26, L.female ? 0.42 : 0.36, L.eyes ?? 'hairblack', 0.6); dot(s * 0.4 - 0.02, 0.0, 0.955, 0.26, 0.14, 'black', 0);
    }
  } else {
    for (const s of [-1, 1]) {
      if (L.patch && s < 0) { dot(s * 0.4, -0.02, 1.0, 0.44, 0.34, 'black', 1); continue; }
      dot(s * 0.4, -0.06, 0.965, 0.3, 0.2, 'white', 2.4); dot(s * 0.38, -0.05, 0.99, 0.17, 0.24, L.eyes ?? 'hairblack', 1); dot(s * 0.41, 0.09, 0.985, 0.36, 0.1, L.style === 'bald' ? 'hairbrown' : L.hair, 0);
    }
    m.face([P(0, 0.02, 0.96), P(-0.12, -0.3, 1.0), P(0, -0.32, 1.17)], sk, undefined, [-0.5, 0.1, 0.8]); m.face([P(0, 0.02, 0.96), P(0, -0.32, 1.17), P(0.12, -0.3, 1.0)], { ...sk, tone: -0.7 }, undefined, [0.6, 0, 0.7]);
    dot(0, -0.58, 0.95, 0.32, 0.07, L.skin, 1);
  }
  if (L.ears !== false) for (const s of [-1, 1]) m.ball(...P(s * 0.96, -0.12, 0.02), R * 0.12, H * 0.2, R * 0.17, sk, 6, 4);

  const hat = L.hat ?? 'none', covered = hat === 'full' || hat === 'hood' || hat === 'veil';
  // ---- hair
  const lk = (a: V3, c: V3, e: V3, r: number, o: { flat?: number; end?: number; tone?: number; bones?: number } = {}) => lock(m, P(...a), P(...c), P(...e), r * R, { ...hr, tone: o.tone ?? 0, bone: o.bones ?? B }, { flat: o.flat ?? 0.5, end: o.end ?? 0.08, seg: 5, n: 4 });
  const cap = (grow: number, front: number, low: number, tone = 0) => { // hair lying on the skull, open where the face is
    const n = 14, k = 8, v = (i: number, j: number): V3 => { const t = (j / k) * Math.PI * 0.72, a = (i / n) * 6.2832; return [Math.sin(t) * Math.sin(a) * grow, Math.cos(t) * grow, Math.sin(t) * Math.cos(a) * grow]; };
    for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) {
      const q = [v(i, j + 1), v(i + 1, j + 1), v(i + 1, j), v(i, j)], c: V3 = [(q[0]![0] + q[2]![0]) / 2, (q[0]![1] + q[2]![1]) / 2, (q[0]![2] + q[2]![2]) / 2];
      if ((c[2] > 0.35 && c[1] < front) || c[1] < low || (Math.abs(c[0]) > 0.7 && c[2] > 0.15 && c[1] < front - 0.25)) continue;
      const is = q.map((p) => m.vert(P(...p), norm([p[0], p[1] * 0.9 + 0.1, p[2]]), [0, 0], { ...hr, tone })); m.tri(is[0]!, is[1]!, is[2]!); m.tri(is[0]!, is[2]!, is[3]!);
    }
  };
  const fringe = (n: number, len: number, part: number, r = 0.3, sweep = 0.25) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = -0.86 + t * 1.72, away = Math.sign(x - part) || 1, d = Math.abs(x - part); lk([part * 0.6 + x * 0.35, 0.98 - Math.abs(x) * 0.1, 0.42], [x * 0.95, 0.86 - Math.abs(x) * 0.2, 0.98 - Math.abs(x) * 0.34], [x + away * sweep * (0.4 + d * 0.5), 0.42 - len * (0.55 + 0.45 * ((i * 7) % 3) / 2) - Math.abs(x) * 0.24, 1.1 - Math.abs(x) * 0.46], r); } };
  const sides = (len: number, r = 0.28) => { for (const s of [-1, 1]) { lk([s * 0.8, 0.5, 0.4], [s * 1.12, 0.1, 0.5], [s * 0.96, 0.2 - len, 0.56], r); lk([s * 0.9, 0.5, 0.05], [s * 1.2, 0, 0.1], [s * 1.02, 0.1 - len * 0.9, 0.16], r); } };
  const nape = (len: number, r = 0.34, n = 5) => { for (let i = 0; i < n; i++) { const a = ((i / (n - 1)) - 0.5) * 2.5, x = Math.sin(a), z = -Math.cos(a); lk([x * 0.9, 0.35, z * 0.9], [x * 1.16, -0.2, z * 1.16], [x * 1.02, -0.35 - len * (0.8 + 0.2 * (i % 2)), z * 1.08], r); } };
  if (!covered) switch (L.style) {
    case 'bald': break;
    case 'crop': cap(1.06, 0.5, -0.35); break;
    case 'short': cap(1.09, 0.5, -0.35); fringe(6, 0.18, 0.3); sides(0.25, 0.24); nape(0.18); break;
    case 'swept': cap(1.09, 0.55, -0.35); for (let i = 0; i < 6; i++) { const x = -0.75 + i * 0.3; lk([x * 0.7 - 0.1, 0.72, 0.72], [x - 0.12, 1.42 - Math.abs(x) * 0.25, 0.42], [x * 1.05 - 0.3, 1.02 - Math.abs(x) * 0.2, -0.75], 0.32); } sides(0.2, 0.22); nape(0.3); lk([-0.3, 0.9, 0.75], [-0.75, 0.95, 1.05], [-0.8, 0.2, 0.92], 0.18); break;
    case 'spiky': cap(1.08, 0.5, -0.35); fringe(5, 0.24, -0.25, 0.3); for (let i = 0; i < 11; i++) { const a = i * 2.4, q = 0.28 + (i / 11) * 0.72, x = Math.cos(a) * q, z = Math.sin(a) * q - 0.22; if (z > 0.55) continue; lk([x * 0.75, 0.86 - q * 0.3, z * 0.75], [x * 1.05, 1.3 - q * 0.4, z * 1.1], [x * 1.5, 1.52 - q * 0.65, z * 1.55 - 0.12], 0.3); } sides(0.22, 0.24); nape(0.28); break;
    case 'messy': cap(1.1, 0.5, -0.4); fringe(7, 0.34, 0.15, 0.3, 0.32); for (let i = 0; i < 9; i++) { const a = i * 2.4 + 1, q = 0.4 + (i / 9) * 0.6, x = Math.cos(a) * q, z = Math.sin(a) * q - 0.3; if (z > 0.5) continue; lk([x * 0.7, 0.9 - q * 0.2, z * 0.7], [x * 1.1, 1.18 - q * 0.3, z * 1.1], [x * 1.42, 0.95 - q * 0.6, z * 1.4], 0.32); } sides(0.42, 0.27); nape(0.42); break;
    case 'curly': cap(1.12, 0.5, -0.4); for (let i = 0; i < 40; i++) { const y = 1 - (i / 40) * 1.35, a = i * 2.4, q = Math.sqrt(Math.max(0, 1 - y * y)), x = Math.cos(a) * q, z = Math.sin(a) * q; if (z > 0.45 && y < 0.42) continue; m.ball(...P(x * 1.08, y * 1.1, z * 1.08), R * 0.3, H * 0.27, R * 0.3, hr, 6, 4); } break;
    case 'bob': cap(1.1, 0.5, -0.4); fringe(7, 0.26, 0, 0.27, 0.05); sides(0.95, 0.34); nape(0.5, 0.42, 6); break;
    case 'long': case 'flowing': case 'braids': cap(1.1, 0.5, -0.45); fringe(6, 0.3, 0.22, 0.28, 0.3); sides(L.style === 'braids' ? 0.6 : 1.15, 0.27); nape(0.2, 0.4, 6); break;
    case 'pony': case 'tail': case 'topknot': cap(1.08, 0.55, -0.45); fringe(6, 0.28, 0.25, 0.26, 0.3); sides(0.7, 0.2); if (L.style === 'topknot') m.ball(...P(0, 1.3, -0.35), R * 0.36, H * 0.34, R * 0.36, hr, 8, 5); else { m.ball(...P(0, 0.35, -1.1), R * 0.3, H * 0.26, R * 0.26, { ...hr, tone: 0.3 }, 7, 4); m.tube([P(-0.2, 0.36, -1.22), P(0.2, 0.36, -1.22)], [R * 0.16, R * 0.16], { ramp: 'gold', bone: B }, { seg: 6 }); } break;
    case 'bun': cap(1.08, 0.55, -0.45); fringe(6, 0.24, -0.2, 0.25, 0.3); sides(0.6, 0.18); m.ball(...P(0, 0.62, -1.05), R * 0.46, H * 0.42, R * 0.42, hr, 9, 6); break;
  }
  // ---- beards
  const br: Paint = { ramp: L.beardRamp ?? L.hair, bone: B };
  const bl = (a: V3, c: V3, e: V3, r: number) => lock(m, P(...a), P(...c), P(...e), r * R, br, { flat: 0.6, seg: 5, n: 4, end: 0.15 });
  if (L.beard && L.beard !== 'none' && L.beard !== 'stubble' && hat !== 'full') {
    if (L.beard !== 'goatee') for (const s of [-1, 1]) bl([0, -0.4, 1.06], [s * 0.35, -0.42, 1.1], [s * 0.52, -0.72, 0.86], 0.13);
    if (L.beard === 'full' || L.beard === 'long') { for (let i = 0; i < 7; i++) { const x = -0.78 + i * 0.26; bl([x, -0.42 + Math.abs(x) * 0.35, 0.92 - Math.abs(x) * 0.42], [x * 1.05, -0.9, 1.04 - Math.abs(x) * 0.4], [x * 0.6, L.beard === 'long' ? -2 : -1.32, 0.86 - Math.abs(x) * 0.2], 0.28); } }
    if (L.beard === 'goatee') bl([0, -0.7, 0.96], [0, -1.0, 1.06], [0, -1.35, 0.9], 0.2);
  }
  // ---- what is worn on the head
  const hm: Paint = { ramp: L.hatRamp ?? 'steel', bone: B }, tr: Paint = { ramp: L.hatTrim ?? 'gold', bone: B };
  const shell = (grow: number, keep: (c: V3) => boolean, pa: Paint, bottom = 0.75) => { const n = 16, k = 9, v = (i: number, j: number): V3 => { const t = (j / k) * Math.PI * bottom, a = (i / n) * 6.2832; return [Math.sin(t) * Math.sin(a) * grow, Math.cos(t) * grow * 1.03, Math.sin(t) * Math.cos(a) * grow]; };
    for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { const q = [v(i, j + 1), v(i + 1, j + 1), v(i + 1, j), v(i, j)], c: V3 = [(q[0]![0] + q[2]![0]) / 2, (q[0]![1] + q[2]![1]) / 2, (q[0]![2] + q[2]![2]) / 2]; if (!keep(c)) continue; const is = q.map((p) => m.vert(P(...p), norm(p), [0, 0], pa)); m.tri(is[0]!, is[1]!, is[2]!); m.tri(is[0]!, is[2]!, is[3]!); } };
  const plume = (ramp: Ramp, back = 1) => { for (let i = 0; i < 5; i++) lock(m, P(0, 1.1, 0.3 - i * 0.16), P(0, 1.95 - i * 0.12, -0.1 - i * 0.2 * back), P(0, 1.25 - i * 0.35, -1.1 - i * 0.22 * back), 0.24 * R, { ramp, bone: B, tone: i % 2 ? 0.3 : -0.2 }, { flat: 0.6, seg: 5, n: 5, end: 0.25 }); };
  switch (hat) {
    case 'open': case 'plume': case 'horned': case 'winged':
      shell(1.2, (c) => c[1] > 0.42 || (c[2] < 0.35 && c[1] > -0.62), hm);
      m.tube(Array.from({ length: 9 }, (_, i) => { const a = ((i / 8) - 0.5) * 3.5; return P(Math.sin(a) * 1.22, 0.44, Math.cos(a) * 1.22); }), Array(9).fill(R * 0.09), tr, { seg: 5 });
      m.tube([P(0, 1.24, 0.1), P(0, 0.95, 0.86), P(0, 0.42, 1.24)], [R * 0.08, R * 0.1, R * 0.08], tr, { seg: 5 });
      if (hat === 'plume') plume(L.hatTrim ?? 'red');
      if (hat === 'horned') for (const s of [-1, 1]) lock(m, P(s * 1.05, 0.7, 0), P(s * 1.95, 0.8, 0.1), P(s * 1.9, 1.85, 0.25), R * 0.28, { ramp: 'linen', bone: B }, { flat: 1, seg: 6 });
      if (hat === 'winged') for (const s of [-1, 1]) for (let i = 0; i < 3; i++) lock(m, P(s * 1.12, 0.35 + i * 0.12, 0.1), P(s * 1.42, 0.9 + i * 0.1, -0.35), P(s * 1.38, 1.65 - i * 0.32, -0.95 - i * 0.1), R * 0.2, { ramp: 'white', bone: B, tone: -i * 0.3 }, { flat: 0.4, seg: 5 });
      break;
    case 'full':
      shell(1.2, () => true, hm, 0.8); m.tube([P(0, -0.35, 0.62), P(0, -0.95, 0.5)], [[R * 0.86, R * 0.7], [R * 0.62, R * 0.55]], hm, { seg: 10 });
      dot(0, 0.02, 1.235, 1.35, 0.17, 'black', 0); dot(0, -0.42, 1.23, 0.1, 0.62, 'black', 0.5); m.tube([P(0, 1.26, -0.6), P(0, 1.3, 0.2), P(0, 0.8, 1.02), P(0, 0.18, 1.26)], [R * 0.07, R * 0.12, R * 0.1, R * 0.06], tr, { seg: 5 }); if (L.hatTrim) plume(L.hatTrim); break;
    case 'hood': shell(1.24, (c) => !(c[2] > 0.5 && c[1] < 0.55), hm, 0.86); m.tube(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * 4.4 - 2.2; return P(Math.sin(a) * 0.92, 0.02 + Math.cos(a) * 0.86, 0.86 - (1 - Math.cos(a)) * 0.08); }), Array(11).fill(R * 0.13), { ...hm, tone: 0.4 }, { seg: 5 }); lk([-0.3, 0.6, 0.9], [-0.5, 0.45, 1.1], [-0.62, -0.05, 0.98], 0.2); lk([0.2, 0.62, 0.9], [0.45, 0.45, 1.1], [0.6, 0.05, 0.98], 0.2); lock(m, P(0, 0.9, -0.7), P(0, 0.7, -1.5), P(0, 0.0, -1.55), R * 0.4, hm, { flat: 0.8 }); break;
    case 'veil': shell(1.2, (c) => !(c[2] > 0.42 && c[1] < 0.6), hm, 0.85); m.tube(Array.from({ length: 9 }, (_, i) => { const a = ((i / 8) - 0.5) * 2.8; return P(Math.sin(a) * 1.18, 0.56, Math.cos(a) * 1.18); }), Array(9).fill(R * 0.1), tr, { seg: 5 }); fringe(4, 0.1, 0.1, 0.2); break;
    case 'circlet': case 'crown': case 'band': case 'bandana': {
      const y = hat === 'crown' ? 0.62 : 0.5, pa = hat === 'band' || hat === 'bandana' ? hm : tr;
      m.tube(Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * 6.2832; return P(Math.sin(a) * 1.16, y - Math.cos(a) * 0.02, Math.cos(a) * 1.16); }), Array(15).fill(0).map(() => [R * 0.05, H * 0.1] as [number, number]), pa, { seg: 6, up: [0, 1, 0] });
      if (hat === 'crown') for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.2832; lock(m, P(Math.sin(a) * 1.14, 0.66, Math.cos(a) * 1.14), P(Math.sin(a) * 1.2, 0.95, Math.cos(a) * 1.2), P(Math.sin(a) * 1.24, 1.28, Math.cos(a) * 1.24), R * 0.16, tr, { flat: 0.6, seg: 5 }); }
      if (hat === 'circlet') m.ball(...P(0, 0.5, 1.2), R * 0.13, H * 0.13, R * 0.1, { ramp: L.hatRamp ?? 'blue', bone: B, tone: 0.8 }, 6, 4);
      if (hat === 'bandana') { shell(1.15, (c) => c[1] > 0.46, hm, 0.6); for (const s of [-1, 1]) lock(m, P(0, 0.4, -1.1), P(s * 0.4, 0.2, -1.5), P(s * 0.5 + 0.2, -0.5, -1.6), R * 0.22, hm, { flat: 0.4 }); }
      if (hat === 'band') for (const s of [0, 1]) lock(m, P(0, 0.45, -1.12), P(0.2 + s * 0.3, 0.3, -1.6), P(0.1 + s * 0.5, -0.4 - s * 0.3, -1.9), R * 0.16, hm, { flat: 0.35 }); break;
    }
    case 'wizard': { m.lathe(0, cy + 0.42 * H, 0, [[R * 2.1, -0.06 * H], [R * 2.05, 0.02 * H], [R * 1.2, 0.16 * H], [R * 1.1, 0.5 * H], [R * 0.72, 1.2 * H], [R * 0.3, 1.9 * H]], hm, { seg: 14 }); lock(m, P(0, 2.2, 0), P(0, 2.7, -0.1), P(0.35, 2.95, -0.75), R * 0.32, hm, { flat: 1 }); m.lathe(0, cy + 0.58 * H, 0, [[R * 1.22, 0], [R * 1.15, 0.2 * H]], tr, { seg: 14, cap: false }); break; }
    case 'cap': shell(1.17, (c) => c[1] > 0.4, hm, 0.6); lock(m, P(0.3, 1.0, 0.1), P(1.0, 1.7, -0.3), P(0.9, 1.5, -1.5), R * 0.16, { ramp: L.hatTrim ?? 'red', bone: B }, { flat: 0.5 }); m.lathe(0, cy + 0.42 * H, 0, [[R * 1.4, -0.03 * H], [R * 1.24, 0.14 * H]], { ...hm, tone: 0.4 }, { seg: 14, cap: false }); break;
    case 'skull': shell(1.14, (c) => c[1] > 0.3, { ramp: 'linen', bone: B }, 0.6); break;
    case 'none': break;
  }
}
