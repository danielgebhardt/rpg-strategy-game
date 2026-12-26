/** What stands on special tiles: villages, castles, walls, doors, chests, thrones, fences, a mill. */
import { hash2, noise2, type Rnd } from '../gfx/noise.ts';
import { DZ, type Lamp } from '../gfx/stage.ts';
import { Mesh, newId, type Paint, type V3 } from '../gfx/mesh.ts';
import type { Ramp } from '../gfx/palette.ts';
import type { Grid } from './land.ts';
import { gable, home } from './houses.ts';

type Smoke = [number, number, number][];
const D = DZ; // how deep a tile is
/** little teeth along the top of a wall */
const teeth = (m: Mesh, x0: number, x1: number, y: number, z: number, ramp: Ramp, id: number, n: number) => { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) m.box(x0 + (i + 0.5) * w, y, z, w * 0.6, 0.1, 0.09, { ramp, tone: 0.35, id }); };
/** a steep roof on a round tower: flat faces, so that one side of it is bright and the other dark, and a knob on top */
const cone = (m: Mesh, x: number, y: number, z: number, r: number, h: number, ramp: Ramp, id: number) => { m.lathe(x, y, z, [[r * 1.2, -0.05], [r * 1.2, 0], [r * 0.5, h * 0.62], [0.012, h * 1.25]], { ramp, pat: 'tiles', id }, { seg: 8, flat: true, cap: false }); m.ball(x, y + h * 1.25, z, r * 0.09 + 0.012, r * 0.12 + 0.016, r * 0.09 + 0.012, { ramp: 'gold', tone: 0.6, id }, 6, 4); };
const spire = (m: Mesh, x: number, y: number, z: number, r: number, h: number, ramp: Ramp, id: number) => m.at(x, y, z, Math.PI / 4, 1, () => m.lathe(0, 0, 0, [[r, 0], [0.01, h]], { ramp, pat: 'tiles', id }, { seg: 4, flat: true, cap: false }));
/** the top of a round tower that people can stand on: a parapet with teeth around a floor */
const crownOf = (m: Mesh, x: number, y: number, z: number, r: number, ramp: Ramp, top: Ramp, id: number) => { m.lathe(x, y - 0.1, z, [[r, 0], [r * 1.12, 0.07], [r * 1.12, 0.17]], { ramp, tone: 0.3, id }, { seg: 14, cap: false }); m.lathe(x, y + 0.02, z, [[r * 0.98, 0], [r * 0.98, 0.012]], { ramp: top, tone: 0.2, id }, { seg: 14 }); m.lathe(x, y + 0.02, z, [[r * 0.94, 0.05], [r * 0.94, 0]], { ramp, tone: -1.4, id }, { seg: 14, cap: false }); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + 0.2; m.at(x + Math.sin(a) * r * 1.03, y + 0.07, z + Math.cos(a) * r * 1.03, a, 1, () => m.box(0, 0, 0, r * 0.42, 0.13, 0.08, { ramp, tone: 0.5, id })); } };
const flag = (m: Mesh, x: number, y: number, z: number, ramp: Ramp, id: number, k = 1) => { m.tube([[x, y, z], [x, y + 0.42 * k, z]], [0.022, 0.018], { ramp: 'wood', id }, { seg: 5 }); m.face([[x, y + 0.4 * k, z], [x, y + 0.2 * k, z], [x + 0.14 * k, y + 0.23 * k, z], [x + 0.28 * k, y + 0.21 * k, z], [x + 0.22 * k, y + 0.3 * k, z], [x + 0.28 * k, y + 0.39 * k, z], [x + 0.14 * k, y + 0.37 * k, z]], { ramp, id, sway: 0.5 }, undefined, [-0.3, 0.5, 0.8]); };

/** a village: two tiles wide and two deep, with a gate at the lower right tile (`V`); `x`, `z` = its upper left corner */
export function village(m: Mesh, _rnd: Rnd, x: number, y: number, z: number, smoke: Smoke, burnt = false) {
  const id = newId(), W: Paint = { ramp: 'stonewarm', pat: 'masonry', id }, zf = z + 2 * D - 0.2, h = 0.3, r = (a: Ramp): Ramp => (burnt ? 'black' : a);
  if (burnt) {
    // what a fire leaves: chimneys, blackened walls of uneven height, beams that fell across them, and ash
    const q = newId(), wallAt = (cx: number, cz: number, w: number, d: number, k: number) => { for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5, hh = 0.07 + _rnd() * 0.24; m.box(x + cx - w / 2 + t * w, y, z + cz - d / 2, w / 5 + 0.004, hh, 0.06, { ramp: 'rock', pat: 'masonry', tone: -0.7, id: q + k }); if (i !== 2) m.box(x + cx - w / 2 + t * w, y, z + cz + d / 2, w / 5 + 0.004, hh * 0.6, 0.06, { ramp: 'rock', pat: 'masonry', tone: -0.4, id: q + k }); } for (const s of [-1, 1]) m.box(x + cx + (s * w) / 2, y, z + cz, 0.06, 0.12 + _rnd() * 0.12, d, { ramp: 'rock', tone: -0.5, id: q + k }); m.box(x + cx + w * 0.28, y, z + cz - d * 0.3, 0.12, 0.42 + _rnd() * 0.12, 0.12, { ramp: 'brick', pat: 'brick', tone: -0.9, id: q + k }); m.tube([[x + cx - w * 0.4, y + 0.03, z + cz + d * 0.35], [x + cx + w * 0.3, y + 0.22, z + cz - d * 0.4]], [0.03, 0.025], { ramp: 'black', id: q + k }, { seg: 5 }); };
    m.face([[x + 0.12, y + 0.014, zf], [x + 1.88, y + 0.014, zf], [x + 1.88, y + 0.014, z + 0.16], [x + 0.12, y + 0.014, z + 0.16]], { ramp: 'black', id: 0, tone: 0.6, pat: 'rock' }, undefined, [0, 1, 0]);
    wallAt(0.55, 0.62, 0.62, 0.5, 0); wallAt(1.4, 0.6, 0.7, 0.52, 1); wallAt(0.46, 1.5, 0.56, 0.5, 2); wallAt(1.3, 1.42, 0.6, 0.44, 3);
    smoke.push([x + 0.6, y + 0.3, z + 0.6], [x + 1.4, y + 0.3, z + 1.3]);
  } else {
  // houses, back to front: no two after the same plan, with lanes between them
  smoke.push(home(m, x + 0.52, y, z + 0.6, { plan: 'gable', w: 0.56, d: 0.66, h: 0.38, roof: 'roofblue' }), home(m, x + 1.42, y, z + 0.56, { plan: 'ell', w: 0.78, d: 0.7, h: 0.4, roof: 'roofred', flip: true }));
  home(m, x + 0.44, y, z + 1.56, { plan: 'long', w: 0.54, d: 0.42, h: 0.28, roof: 'thatch', thatch: true, door: false }); home(m, x + 1.6, y, z + 1.5, { plan: 'gable', w: 0.44, d: 0.5, h: 0.32, roof: 'roofblue', flip: true });
  // the chapel tower in the middle, with its spire
  const tid = newId(), cx = x + 0.99, cz = z + 0.86; m.box(cx, y, cz, 0.27, 0.92, 0.27, { ramp: 'stonewarm', pat: 'masonry', id: tid }); m.box(cx, y + 0.92, cz, 0.32, 0.05, 0.32, { ramp: 'stonewarm', tone: 0.6, id: tid }); m.box(cx, y + 0.64, cz + 0.135, 0.1, 0.17, 0.02, { ramp: 'black', id: tid }); spire(m, cx, y + 0.97, cz, 0.21, 0.72, 'slate', tid); m.box(cx, y + 1.7, cz, 0.02, 0.13, 0.02, { ramp: 'gold', id: tid }); m.box(cx, y + 1.76, cz, 0.08, 0.022, 0.02, { ramp: 'gold', id: tid });
  }
  // the wall around, low enough to look over
  const wall = (x0: number, x1: number, zz: number) => { m.box((x0 + x1) / 2, y - 0.05, zz, x1 - x0, h + 0.05, 0.14, W, { top: { ramp: 'stonewarm', tone: 0.6, id } }); teeth(m, x0, x1, y + h, zz + 0.04, 'stonewarm', id, Math.round((x1 - x0) / 0.15)); };
  wall(x + 0.08, x + 1.92, z + 0.12); for (const s of [0.1, 1.9]) m.box(x + s, y - 0.05, z + D, 0.13, h + 0.05, 2 * D - 0.3, W, { top: { ramp: 'stonewarm', tone: 0.6, id } });
  wall(x + 0.08, x + 1.22, zf); wall(x + 1.78, x + 1.92, zf);
  for (const [cx, cz] of [[0.1, 0.12], [1.9, 0.12], [0.1, 2 * D - 0.2]] as const) { m.lathe(x + cx, y - 0.05, z + cz, [[0.13, 0], [0.12, h + 0.2]], W, { seg: 10 }); cone(m, x + cx, y + h + 0.16, z + cz, 0.13, 0.24, r('roofred'), id); }
  // the yard: trodden ground, a well under its little roof, barrels and a load of hay
  const yz = z + 2 * D - 0.62; if (!burnt) m.face([[x + 0.16, y + 0.012, zf], [x + 1.84, y + 0.012, zf], [x + 1.84, y + 0.012, z + 1.3], [x + 0.16, y + 0.012, z + 1.3]], { ramp: 'dirt', id: 0, tone: -0.1 }, undefined, [0, 1, 0]);
  if (!burnt) {
    const q = newId(); m.lathe(x + 0.92, y, yz, [[0.11, 0], [0.11, 0.13]], { ramp: 'stone', pat: 'masonry', id: q }, { seg: 9 }); m.lathe(x + 0.92, y + 0.13, yz, [[0.075, 0.004], [0.075, 0.005]], { ramp: 'black', id: q }, { seg: 9 }); for (const s of [-1, 1]) m.box(x + 0.92 + s * 0.11, y + 0.1, yz, 0.03, 0.26, 0.03, { ramp: 'timber', id: q }); gable(m, x + 0.92, y + 0.34, yz, 0.26, 0.2, 0.1, 'slate', q, { over: 0.03, thick: 0.03 });
    const b = newId(); for (const [bx, bz] of [[0.28, 0.06], [0.4, 0.12]] as const) m.lathe(x + bx, y, yz + bz, [[0.055, 0], [0.068, 0.07], [0.055, 0.14]], { ramp: 'wood', id: b }, { seg: 8 });
    m.ball(x + 1.7, y + 0.05, yz - 0.1, 0.13, 0.13, 0.13, { ramp: 'thatch', pat: 'thatch', id: b }, 8, 5);
  }
  // the gate
  for (const s of [-1, 1]) { m.box(x + 1.5 + s * 0.25, y - 0.05, zf, 0.16, 0.68, 0.24, W); cone(m, x + 1.5 + s * 0.25, y + 0.63, zf, 0.12, 0.24, r('roofred'), id); }
  m.box(x + 1.5, y + 0.4, zf, 0.36, 0.2, 0.2, W); m.box(x + 1.5, y - 0.04, zf + 0.02, 0.32, burnt ? 0.1 : 0.42, 0.06, { ramp: 'wood', pat: 'planks', tone: -0.7, id }); m.box(x + 1.5, y + 0.2, zf + 0.06, 0.32, 0.03, 0.02, { ramp: 'iron', id }); m.box(x + 1.5, y + 0.4, zf + 0.115, 0.34, 0.035, 0.03, { ramp: 'gold', id });
}

export function shop(m: Mesh, x: number, y: number, z: number, kind: 'a' | 'o', smoke: Smoke) {
  const id = newId(); smoke.push(home(m, x, y, z - 0.12, { plan: 'gable', w: 0.84, d: 0.7, h: 0.5, roof: kind === 'a' ? 'slate' : 'roofgreen', id, door: false }));
  // an awning and a sign
  for (let i = 0; i < 6; i++) m.face([[x - 0.42 + i * 0.14, y + 0.42, z + 0.24], [x - 0.42 + i * 0.14, y + 0.3, z + 0.46], [x - 0.28 + i * 0.14, y + 0.3, z + 0.46], [x - 0.28 + i * 0.14, y + 0.42, z + 0.24]], { ramp: i % 2 ? 'white' : kind === 'a' ? 'crimson' : 'teal', id }, undefined, [0, 0.8, 0.6]);
  for (const s of [-0.4, 0.4]) m.tube([[x + s, y, z + 0.45], [x + s, y + 0.31, z + 0.45]], [0.013, 0.013], { ramp: 'timber', id }, { seg: 4 });
  m.box(x + 0.36, y + 0.62, z + 0.3, 0.03, 0.03, 0.2, { ramp: 'iron', id }); m.box(x + 0.36, y + 0.4, z + 0.38, 0.17, 0.2, 0.03, { ramp: 'wood', tone: 0.4, id });
  if (kind === 'a') { m.box(x + 0.36, y + 0.42, z + 0.4, 0.03, 0.16, 0.02, { ramp: 'steel', tone: 1, id }); m.box(x + 0.36, y + 0.46, z + 0.4, 0.09, 0.025, 0.02, { ramp: 'gold', id }); } else m.ball(x + 0.36, y + 0.49, z + 0.4, 0.045, 0.055, 0.02, { ramp: 'red', tone: 0.6, id }, 7, 5);
  // barrels and crates by the door
  for (const [bx, bz] of [[-0.33, 0.36], [-0.2, 0.4]] as const) m.lathe(x + bx, y, z + bz, [[0.05, 0], [0.064, 0.06], [0.05, 0.13]], { ramp: 'wood', id }, { seg: 8 });
}

const WALL = '#cCD';
export type Style = { wall: Ramp; top: Ramp; floor: Ramp; inside: boolean; cave: boolean; banner: Ramp };
/** a tower stands where a wall turns, and where one ends unless a corner is right beside it */
function towerAt(g: Grid, tx: number, ty: number) {
  const is = (x: number, y: number) => WALL.includes(g.at(x, y)), near = (x: number, y: number) => [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([i, j]) => is(x + i!, y + j!)).map(([i, j]) => [x + i!, y + j!] as const);
  const corner = (x: number, y: number) => { const n = near(x, y); return n.length === 2 && n[0]![0] !== n[1]![0] && n[0]![1] !== n[1]![1]; };
  const n = near(tx, ty); return n.length === 0 || corner(tx, ty) || (n.length === 1 && !corner(...n[0]!));
}
/** a stretch of wall on one tile */
export function wall(m: Mesh, g: Grid, tx: number, ty: number, y: number, s: Style, rnd: Rnd) {
  const z = (ty + 0.5) * D, x = tx + 0.5, id = 240, is = (i: number, j: number) => WALL.includes(g.at(tx + i, ty + j)), out = (i: number, j: number) => tx + i < 0 || ty + j < 0 || tx + i >= g.w || ty + j >= g.h;
  const h = s.cave ? 0.9 : s.inside ? 0.86 : 0.8, pa: Paint = { ramp: s.wall, pat: s.cave ? 'rock' : 'masonry', id };
  if (s.inside || s.cave) {
    // a wall below a room is cut down to its foot, one between two rooms is thin, so that whoever stands behind them is seen whole
    const face = !is(0, 1) && !out(0, 1), open = !is(0, -1) && !out(0, -1), low = open && !face, thin = open && face, H = low ? 0.1 : h, zb = z - D / 2, zf = z + D / 2, solid = [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => !is(i, j) && !out(i, j))), dark: Paint = solid && !s.cave ? { ramp: s.wall, pat: 'cobble', tone: -1.55, id } : { ramp: s.top, pat: 'glow', tone: -2.5, id };
    if (thin) { m.box(x, y - 0.4, zb + D * 0.25, 1.004, 0.5, D * 0.5, pa, { top: dark }); m.box(x, y - 0.4, zf - D * 0.25, 1.004, h + 0.4, D * 0.5 + 0.004, pa, { top: dark }); } else m.box(x, y - 0.4, z, 1.004, H + 0.4, D + 0.004, pa, { top: dark });
    if (s.cave) {
      if (face) for (let i = 0; i < 4; i++) m.ball(tx + (i + 0.5) / 4, y + rnd() * 0.5, zf - 0.03, 0.17, 0.2 + rnd() * 0.18, 0.13, { ramp: s.wall, pat: 'rock', id, tone: rnd() * 0.5 - 0.2 }, 7, 5);
      if (open) for (let i = 0; i < 5; i++) m.ball(tx + (i + 0.5) / 5, y + 0.06, zb + 0.02, 0.13 + rnd() * 0.04, 0.07 + rnd() * 0.05, 0.09, { ramp: s.wall, pat: 'rock', id, tone: rnd() * 0.5 }, 6, 4);
      return;
    }
    // a ledge along every edge that can be seen
    const L: Paint = { ramp: s.wall, tone: 0.9, id };
    if (face) { m.box(x, y + h - 0.02, zf - 0.04, 1, 0.06, 0.12, L); m.box(x, y, zf + 0.02, 1, 0.09, 0.05, { ramp: s.wall, tone: -0.4, id }); }
    if (open) { m.box(x, y + 0.08, zb + 0.04, 1, 0.05, 0.1, L); if (thin) m.box(x, y + h - 0.02, zf - D * 0.5 + 0.04, 1, 0.05, 0.08, L); }
    if (!is(-1, 0) && !out(-1, 0)) m.box(tx + 0.05, y + H - 0.02, z, 0.1, 0.05, D, L);
    if (!is(1, 0) && !out(1, 0)) m.box(tx + 0.95, y + H - 0.02, z, 0.1, 0.05, D, L);
    return;
  }
  m.box(x, y - 0.4, z, 1, h + 0.4, is(0, 1) ? D : D * 0.86, pa, { top: { ramp: s.wall, pat: 'cobble', tone: 0.9, id } });
  // a parapet along the sides, where the wall runs away from the eye
  for (const q of [-1, 1]) if (!is(q, 0)) { m.box(x + q * 0.45, y + h, z, 0.1, 0.09, D, { ramp: s.wall, tone: 0.2, id }, { top: { ramp: s.wall, tone: 1.3, id } }); for (let i = 0; i < 4; i++) m.box(x + q * 0.45, y + h + 0.09, z - D / 2 + (i + 0.5) * (D / 4), 0.1, 0.09, D * 0.13, { ramp: s.wall, tone: 0.2, id }, { top: { ramp: s.wall, tone: 1.6, id } }); }
  const top = y + h;
  if (!is(0, 1)) teeth(m, tx, tx + 1, top, z + D * 0.43 - 0.05, s.wall, id, 5);
  if (!is(0, -1)) teeth(m, tx, tx + 1, top, z - D * 0.43 + 0.05, s.wall, id, 5);
  // a tower where a wall ends or turns
  const lr = [is(-1, 0), is(1, 0)].filter(Boolean).length;
  if (towerAt(g, tx, ty)) {
    const zt = z + 0.04; m.lathe(x, y - 0.4, zt, [[0.46, 0], [0.43, 1.42]], pa, { seg: 14 }); crownOf(m, x, y + 1.06, zt, 0.43, s.wall, s.top, id);
    m.box(x, y + 0.62, zt + 0.43, 0.07, 0.2, 0.03, { ramp: 'black', id });
  }
  if (!is(0, 1) && lr === 2 && rnd() > 0.72) banner(m, x, y + 0.62, z + D * 0.43 + 0.02, s.banner, id);
}
/** a tall pole with a long flag, as they stand around a tourney */
export function pennant(m: Mesh, x: number, y: number, z: number, ramp: Ramp) { const id = newId(); m.lathe(x, y - 0.05, z, [[0.06, 0], [0.03, 0.08]], { ramp: 'stone', id }, { seg: 6 }); m.tube([[x, y, z], [x, y + 0.85, z]], [0.03, 0.024], { ramp: 'wood', tone: 0.4, id }, { seg: 5 }); flag(m, x, y + 0.84, z, ramp, id, 1.5); }
export function banner(m: Mesh, x: number, y: number, z: number, ramp: Ramp, id: number) {
  m.box(x, y + 0.1, z + 0.02, 0.3, 0.025, 0.04, { ramp: 'gold', id }); m.face([[x - 0.12, y + 0.1, z + 0.03], [x - 0.12, y - 0.4, z + 0.03], [x, y - 0.31, z + 0.03], [x + 0.12, y - 0.4, z + 0.03], [x + 0.12, y + 0.1, z + 0.03]], { ramp, id }, undefined, [0, 0.3, 1]);
  m.face([[x - 0.035, y, z + 0.035], [x, y - 0.07, z + 0.035], [x + 0.035, y, z + 0.035], [x, y + 0.05, z + 0.035]], { ramp: 'gold', id, tone: 0.5 }, undefined, [0, 0.3, 1]);
}
export function floor(m: Mesh, tx: number, ty: number, y: number, s: Style) { const a = tx, b = tx + 1, c = ty * D, d = (ty + 1) * D; m.face([[a, y, d], [b, y, d], [b, y, c], [a, y, c]], { ramp: s.floor, pat: 'floor', id: 0 }, undefined, [0, 1, 0]); }
export function carpet(m: Mesh, tx: number, ty: number, y: number) { const a = tx + 0.08, b = tx + 0.92, c = ty * D, d = (ty + 1) * D; m.face([[a, y, d], [b, y, d], [b, y, c], [a, y, c]], { ramp: 'carpet', pat: 'carpet', id: 0 }, [[-0.42, 0], [0.42, 0], [0.42, D], [-0.42, D]], [0, 1, 0]); }
export function torch(m: Mesh, x: number, y: number, z: number, lamps: Lamp[], warm = '#ff9a4a') {
  const id = newId(); m.box(x, y, z + 0.03, 0.05, 0.14, 0.05, { ramp: 'iron', id }); m.lathe(x, y + 0.12, z + 0.06, [[0.02, 0], [0.05, 0.06]], { ramp: 'iron', tone: 0.4, id }, { seg: 7 });
  for (const [k, r, t] of [[0.0, 0.11, 0], [0.04, 0.075, 1], [0.07, 0.045, 1.6]] as const) m.card([x, y + 0.28 + k, z + 0.08 + k * 0.4], [0, 0, 1], r * 2, r * 2.7, { ramp: 'fire', pat: 'glow', tone: t - 1.2, id, sway: 0.5 });
  lamps.push({ x, y: y + 0.3, z: z + 0.35, r: 3.4, color: warm, flicker: 0.05 });
}
export function pillar(m: Mesh, x: number, y: number, z: number, s: Style) {
  const id = newId(), p: Paint = { ramp: s.cave ? s.wall : 'marble', pat: s.cave ? 'rock' : 'none', id };
  if (s.cave) { m.lathe(x, y - 0.1, z, [[0.36, 0], [0.24, 0.35], [0.16, 0.7], [0.03, 1.15]], p, { seg: 7, flat: true }); m.lathe(x + 0.24, y - 0.1, z + 0.22, [[0.16, 0], [0.09, 0.25], [0.01, 0.5]], p, { seg: 6, flat: true }); return; }
  m.box(x, y, z, 0.5, 0.1, 0.5, { ...p, tone: -0.2 }); m.box(x, y + 0.1, z, 0.42, 0.06, 0.42, p); m.lathe(x, y + 0.16, z, [[0.18, 0], [0.165, 0.5], [0.155, 1.0]], p, { seg: 12 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.3; m.tube([[x + Math.sin(a) * 0.17, y + 0.2, z + Math.cos(a) * 0.17], [x + Math.sin(a) * 0.15, y + 1.12, z + Math.cos(a) * 0.15]], [0.016, 0.016], { ...p, tone: -0.7 }, { seg: 4 }); }
  m.lathe(x, y + 1.14, z, [[0.16, 0], [0.24, 0.08], [0.24, 0.12]], { ...p, tone: 0.5 }, { seg: 12 }); m.box(x, y + 1.26, z, 0.5, 0.08, 0.5, { ...p, tone: 0.4 }); m.box(x, y + 1.34, z, 0.36, 0.05, 0.36, { ...p, tone: -0.3 }, { top: { ...p, tone: -0.9 } });
}
/** what stands against the wall of a room, flat enough that people pass in front of it: a shelf of books, arms on a rack, a tapestry, casks */
export function dressing(m: Mesh, tx: number, ty: number, y: number, pick: number, s: Style, rnd: Rnd) {
  const id = newId(), x = tx + 0.5, z = ty * D + 0.02;
  if (pick === 0) {
    m.box(x, y, z + 0.08, 0.84, 0.74, 0.16, { ramp: 'timber', pat: 'timber', id }, { top: { ramp: 'wood', tone: 0.6, id } });
    for (let r = 0; r < 3; r++) { m.box(x, y + 0.06 + r * 0.22, z + 0.165, 0.76, 0.17, 0.01, { ramp: 'black', id }); for (let q = 0; q < 11; q++) if (rnd() > 0.14) m.box(x - 0.35 + q * 0.07, y + 0.06 + r * 0.22, z + 0.172, 0.055, 0.11 + rnd() * 0.05, 0.02, { ramp: (['crimson', 'teal', 'gold', 'slate', 'wood', 'violet'] as const)[Math.floor(rnd() * 6)]!, tone: rnd() * 0.5 - 0.3, id }); }
  } else if (pick === 1) {
    for (const h of [0.2, 0.56]) m.box(x, y + h, z + 0.05, 0.8, 0.05, 0.06, { ramp: 'wood', tone: 0.3, id });
    for (let q = 0; q < 4; q++) { const px = x - 0.3 + q * 0.2; m.box(px, y + 0.04, z + 0.1, 0.03, 0.66, 0.03, { ramp: 'timber', tone: 0.4, id }); m.box(px, y + 0.68, z + 0.1, 0.07, 0.14, 0.02, { ramp: 'steel', tone: 0.6, id }); }
  } else if (pick === 2) {
    m.box(x, y + 0.8, z + 0.05, 0.62, 0.03, 0.04, { ramp: 'gold', id }); m.face([[x - 0.27, y + 0.8, z + 0.06], [x - 0.27, y + 0.2, z + 0.06], [x, y + 0.08, z + 0.06], [x + 0.27, y + 0.2, z + 0.06], [x + 0.27, y + 0.8, z + 0.06]], { ramp: s.banner, id }, undefined, [0, 0.4, 1]);
    for (const q of [-0.23, 0.23]) m.box(x + q, y + 0.24, z + 0.07, 0.03, 0.55, 0.012, { ramp: 'gold', id }); m.face([[x, y + 0.64, z + 0.075], [x - 0.11, y + 0.48, z + 0.075], [x, y + 0.3, z + 0.075], [x + 0.11, y + 0.48, z + 0.075]], { ramp: 'gold', tone: 0.5, id }, undefined, [0, 0.4, 1]);
  } else {
    for (const [bx, bz, k] of [[-0.24, 0.13, 1], [0.04, 0.11, 1.1], [0.29, 0.14, 0.9]] as const) { m.lathe(x + bx, y, z + bz, [[0.1 * k, 0], [0.125 * k, 0.14 * k], [0.1 * k, 0.3 * k]], { ramp: 'wood', tone: 0.2, id }, { seg: 9 }); for (const h of [0.06, 0.22]) m.lathe(x + bx, y + h * k, z + bz, [[0.118 * k, 0], [0.118 * k, 0.03]], { ramp: 'iron', id }, { seg: 9, cap: false }); }
  }
}
export function door(m: Mesh, x: number, y: number, z: number, side: boolean, s: Style) {
  const id = newId(), w = side ? 0.22 : 0.98, d = side ? D * 0.98 : 0.22;
  m.box(x, y, z, w, 0.72, d, { ramp: 'wood', pat: 'planks', tone: -0.3, id }, { top: { ramp: 'timber', id } });
  // seen from the side a door is mostly its lintel: oak with iron bands
  if (side) { m.box(x, y + 0.72, z, 0.34, 0.12, D, { ramp: 'wood', pat: 'planks', tone: 0.2, id }); for (const q of [-0.38, 0, 0.38]) m.box(x, y + 0.72, z + q * D, 0.38, 0.14, 0.07, { ramp: 'iron', tone: 0.2, id }); m.ball(x, y + 0.86, z, 0.05, 0.04, 0.05, { ramp: 'gold', tone: 0.6, id }, 7, 4); }
  else m.box(x, y + 0.72, z, 1, 0.14, 0.34, { ramp: s.wall, tone: 0.4, id });
  if (!side) { for (const h of [0.14, 0.52]) m.box(x, y + h, z + 0.12, 0.96, 0.06, 0.03, { ramp: 'iron', tone: 0.3, id }); m.box(x, y, z + 0.115, 0.03, 0.72, 0.03, { ramp: 'black', id }); for (const q of [-0.09, 0.09]) m.ball(x + q, y + 0.36, z + 0.14, 0.03, 0.03, 0.02, { ramp: 'gold', tone: 0.6, id }, 6, 4); }
}
export function chest(m: Mesh, x: number, y: number, z: number, open: boolean) {
  const id = newId(), wd: Paint = { ramp: 'wood', id, tone: 0.1 }, gd: Paint = { ramp: 'gold', id, tone: 0.4 };
  m.box(x, y, z, 0.52, 0.22, 0.34, wd, { top: { ramp: 'black', id } }); for (const q of [-0.2, 0.2]) m.box(x + q, y, z + 0.005, 0.06, 0.225, 0.35, gd); m.box(x, y + 0.19, z + 0.005, 0.53, 0.035, 0.35, gd, { noTop: true });
  if (open) { m.box(x, y + 0.22, z - 0.2, 0.52, 0.26, 0.09, wd); for (const q of [-0.2, 0.2]) m.box(x + q, y + 0.22, z - 0.195, 0.06, 0.265, 0.1, gd); return; }
  const n = 6; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI, b = ((i + 1) / n) * Math.PI, f = (t: number): [number, number] => [y + 0.225 + Math.sin(t) * 0.15, z + Math.cos(t) * 0.17], [ya, za] = f(a), [yb, zb] = f(b); for (const [x0, x1, p] of [[-0.26, -0.23, wd], [-0.23, -0.17, gd], [-0.17, 0.17, wd], [0.17, 0.23, gd], [0.23, 0.26, wd]] as const) m.face([[x + x0, ya, za], [x + x1, ya, za], [x + x1, yb, zb], [x + x0, yb, zb]], p); }
  m.box(x, y + 0.16, z + 0.18, 0.08, 0.1, 0.03, { ...gd, tone: 1 });
}
export function throne(m: Mesh, x: number, y: number, z: number, s: Style) {
  const id = newId(), g: Paint = { ramp: 'gold', id }, r: Paint = { ramp: 'carpet', id };
  m.box(x, y, z + 0.05, 1.5, 0.08, 1.15, { ramp: s.wall, tone: 0.5, id }); m.box(x, y + 0.08, z - 0.05, 1.1, 0.08, 0.8, { ramp: s.wall, tone: 0.7, id });
  m.box(x, y + 0.16, z - 0.2, 0.44, 0.26, 0.4, g); m.box(x, y + 0.42, z - 0.18, 0.36, 0.04, 0.34, r); m.box(x, y + 0.16, z - 0.42, 0.46, 0.95, 0.09, g); m.box(x, y + 0.46, z - 0.37, 0.34, 0.54, 0.03, r);
  for (const q of [-0.23, 0.23]) { m.box(x + q, y + 0.42, z - 0.2, 0.06, 0.14, 0.38, g); m.ball(x + q, y + 0.6, z - 0.02, 0.045, 0.045, 0.045, { ...g, tone: 0.8 }, 7, 5); m.ball(x + q, y + 1.15, z - 0.42, 0.05, 0.06, 0.05, { ...g, tone: 0.8 }, 7, 5); }
  m.lathe(x, y + 1.08, z - 0.42, [[0.12, 0], [0.02, 0.2]], g, { seg: 4 });
}
export function stairs(m: Mesh, x: number, y: number, z: number, s: Style) { for (let i = 0; i < 5; i++) m.box(x, y - 0.02, z - D / 2 + (i + 0.5) * (D / 5), 0.9, 0.05 + (4 - i) * 0, D / 5 - 0.03, { ramp: s.wall, tone: 0.6 - i * 0.45, id: 230 }); }
export function castle(m: Mesh, g: Grid, tx: number, ty: number, y: number, s: Style, gate: boolean) {
  const id = 236, x = tx + 0.5, z = (ty + 0.5) * D, is = (i: number, j: number) => 'cC'.includes(g.at(tx + i, ty + j)), H = 1.25, pa: Paint = { ramp: s.wall, pat: 'masonry', id };
  m.box(x, y - 0.4, z, 1, H + 0.4, D, pa, { top: { ramp: s.top, pat: 'floor', tone: 0.8, id } });
  // behind the wall walk of the front lie the roofs of the keep, one slope after another
  if (is(0, 1)) { const h0 = y + H, h1 = h0 + 0.62, zf = z + D / 2, zb = z - D / 2, p: Paint = { ramp: 'roofblue', pat: 'tiles', id }; m.box(x, h0, z, 1, 0.14, D, pa); m.face([[tx, h0 + 0.12, zf], [tx + 1, h0 + 0.12, zf], [tx + 1, h1, zb], [tx, h1, zb]], p, [[tx, 0], [tx + 1, 0], [tx + 1, 1.4], [tx, 1.4]]); m.box(x, h1 - 0.03, zb, 1, 0.08, 0.1, { ramp: 'roofblue', tone: 0.7, id }); }
  if (!is(0, 1)) teeth(m, tx, tx + 1, y + H, z + D / 2 - 0.05, s.wall, id, 5);
  if (!is(0, -1)) teeth(m, tx, tx + 1, y + H, z - D / 2 + 0.05, s.wall, id, 5);
  if (!is(-1, 0) || !is(1, 0)) { const r = 0.42; m.lathe(x, y - 0.4, z, [[r, 0], [r * 0.95, H + 1.05]], pa, { seg: 14 }); cone(m, x, y + H + 0.62, z, r, 0.85, 'roofblue', id); m.box(x, y + H + 0.3, z + r * 0.95, 0.1, 0.18, 0.03, { ramp: 'glow', pat: 'glow', tone: -1, id }); flag(m, x, y + H + 1.42, z, s.banner, id); }
  else if (is(0, 1) && (tx + ty * 3) % 4 === 0) { m.box(x, y + H, z, 0.7, 0.5, 0.7, pa); gable(m, x, y + H + 0.5, z, 0.7, 0.7, 0.42, 'roofblue', id); m.box(x, y + H + 0.16, z + 0.36, 0.1, 0.18, 0.03, { ramp: 'glow', pat: 'glow', tone: -1, id }); }
  if (!is(0, 1) && !gate && (tx % 2 === 0)) m.box(x, y + 0.55, z + D / 2 + 0.005, 0.11, 0.24, 0.03, { ramp: 'glow', pat: 'glow', tone: -1.1, id });
  if (gate) { const zf = z + D / 2; for (const q of [-1, 1]) { m.box(x + q * 0.42, y - 0.1, zf + 0.06, 0.2, 1.5, 0.24, pa); m.lathe(x + q * 0.42, y + 1.4, zf + 0.06, [[0.17, 0], [0.01, 0.4]], { ramp: 'roofblue', pat: 'tiles', id }, { seg: 4, flat: true, cap: false }); } m.box(x, y, zf + 0.03, 0.66, 0.86, 0.05, { ramp: 'wood', pat: 'planks', tone: -0.5, id }); m.box(x, y + 0.84, zf + 0.06, 0.7, 0.1, 0.12, { ramp: 'gold', id }); for (const h of [0.2, 0.55]) m.box(x, y + h, zf + 0.07, 0.66, 0.05, 0.02, { ramp: 'iron', tone: 0.4, id }); banner(m, x, y + 1.18, zf + 0.02, s.banner, id); }
}
/** a gate in the mountains, or a gate house on its own */
export function gatehouse(m: Mesh, x: number, y: number, z: number, ramp: Ramp, roof: Ramp, ban: Ramp) {
  const id = newId(), pa: Paint = { ramp, pat: 'masonry', id };
  for (const q of [-1, 1]) { m.box(x + q * 0.38, y - 0.2, z, 0.3, 1.25, 0.6, pa); teeth(m, x + q * 0.38 - 0.16, x + q * 0.38 + 0.16, y + 1.05, z + 0.26, ramp, id, 2); m.lathe(x + q * 0.38, y + 1.05, z, [[0.2, 0], [0.01, 0.5]], { ramp: roof, pat: 'tiles', id }, { seg: 4, flat: true, cap: false }); }
  m.box(x, y + 0.6, z, 0.5, 0.34, 0.5, pa); teeth(m, x - 0.24, x + 0.24, y + 0.94, z + 0.22, ramp, id, 3); m.box(x, y - 0.05, z + 0.05, 0.46, 0.65, 0.06, { ramp: 'wood', pat: 'planks', tone: -0.6, id }); banner(m, x, y + 0.86, z + 0.26, ban, id);
}
export function fence(m: Mesh, g: Grid, tx: number, ty: number, y: number) {
  const id = 233, x = tx + 0.5, z = (ty + 0.5) * D, is = (i: number, j: number) => tx + i < g.w && ty + j < g.h && g.at(tx + i, ty + j) === 'e', w: Paint = { ramp: 'wood', id }, post = (px: number, pz: number) => { const k = hash2(Math.round(px * 2), Math.round(pz * 2), 9); m.at(px, y - 0.05, pz, k - 0.5, 1, () => m.box(0, 0, 0, 0.085, 0.38 + k * 0.1, 0.085, { ramp: 'wood', id, tone: k * 0.6 })); }, lean = (hash2(tx, ty, 4) - 0.5) * 0.07;
  post(x, z);
  if (is(1, 0)) { post(x + 0.5, z); for (const h of [0.13, 0.27]) m.tube([[x, y + h + 0.025 + lean, z + 0.03], [x + 1, y + h + 0.025 - lean, z + 0.03]], [0.03, 0.026], { ...w, tone: lean * 8 }, { seg: 5 }); }
  if (is(0, 1)) { post(x, z + D / 2); m.box(x, y + 0.25, z + D / 2, 0.05, 0.06, D, w); }
}
export function mill(m: Mesh, x: number, y: number, z: number, smoke: Smoke) {
  void smoke; const id = newId();
  m.lathe(x, y - 0.05, z, [[0.48, 0], [0.46, 0.16]], { ramp: 'stone', pat: 'masonry', id }, { seg: 10 }); m.lathe(x, y + 0.1, z, [[0.43, 0], [0.31, 1.12]], { ramp: 'plaster', id }, { seg: 10, flat: true }); m.lathe(x, y + 1.2, z, [[0.4, 0], [0.4, 0.04], [0.22, 0.26], [0.02, 0.42]], { ramp: 'thatch', pat: 'thatch', id }, { seg: 10 });
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; m.tube([[x + Math.sin(a) * 0.43, y + 0.12, z + Math.cos(a) * 0.43], [x + Math.sin(a) * 0.32, y + 1.2, z + Math.cos(a) * 0.32]], [0.022, 0.02], { ramp: 'timber', id }, { seg: 4 }); }
  m.box(x, y, z + 0.42, 0.2, 0.36, 0.06, { ramp: 'wood', tone: -0.6, id }); m.box(x, y + 0.72, z + 0.36, 0.12, 0.14, 0.03, { ramp: 'glow', pat: 'glow', tone: -0.9, id }); m.tube([[x, y + 1.18, z + 0.2], [x, y + 1.14, z + 0.52]], [0.035, 0.035], { ramp: 'timber', id }, { seg: 6 });
}
/** the sails turn, so they are a mesh of their own: made around the origin */
export function sails(m: Mesh) { for (let k = 0; k < 4; k++) { const a = (k / 4) * 6.283 + 0.3, c = Math.cos(a), s = Math.sin(a), P = (u: number, v: number, w = 0): V3 => [c * u - s * v, s * u + c * v, w]; m.tube([P(0, 0), P(0.86, 0)], [0.022, 0.014], { ramp: 'timber', id: 232 }, { seg: 4 }); m.face([P(0.16, 0.01, 0.01), P(0.84, 0.01, 0.01), P(0.84, 0.2, 0.03), P(0.16, 0.2, 0.03)], { ramp: 'cloth', id: 232, tone: 0.2 }, undefined, [-0.3, 0.6, 0.7]); for (let i = 0; i < 6; i++) m.tube([P(0.18 + i * 0.13, 0, 0.03), P(0.18 + i * 0.13, 0.2, 0.05)], [0.009, 0.009], { ramp: 'timber', id: 232 }, { seg: 3 }); m.tube([P(0.16, 0.2, 0.04), P(0.84, 0.2, 0.04)], [0.009, 0.009], { ramp: 'timber', id: 232 }, { seg: 3 }); } m.ball(0, 0, 0.02, 0.05, 0.05, 0.05, { ramp: 'iron', id: 232 }, 7, 5); }
export function crops(m: Mesh, rnd: Rnd, up: (x: number, y: number) => number, tx: number, ty: number, g?: Grid) {
  // rows with a furrow between them, ragged at the edge of the field, thin in places, and darker where the wind has laid them down
  const open = (i: number, j: number) => !!g && !'kM'.includes(g.at(tx + i, ty + j));
  for (let r = 0; r < 5; r++) for (let i = 0; i < 8; i++) {
    const u = (i + 0.5) / 8 + (rnd() - 0.5) * 0.07, v = (r + 0.5) / 5 + (rnd() - 0.5) * 0.05, x = tx + u, y = ty + v, n = noise2(x * 0.9, y * 0.9, 47), e = Math.min(open(-1, 0) ? u : 1, open(1, 0) ? 1 - u : 1, open(0, -1) ? v : 1, open(0, 1) ? 1 - v : 1);
    if (e < noise2(x * 2.6, y * 2.6, 48) * 0.42 - 0.06 || (n < 0.24 && rnd() > 0.4)) continue;
    m.card([x, up(x, y) + 0.15, y * D], [-0.3, 0.8, 0.4], 0.2, (0.28 + rnd() * 0.08) * (e < 0.2 ? 0.8 : 1), { ramp: 'yellow', pat: 'reed', id: 0, sway: 0.9, tone: -0.45 + (n > 0.62 ? 0.35 : n < 0.36 ? -0.55 : 0) - (r === 4 ? 0.25 : 0) });
  }
}
export function graves(m: Mesh, rnd: Rnd, x: number, y: number, z: number) { for (const [dx, dz] of [[-0.25, -0.3], [0.2, -0.25], [-0.05, 0.25], [0.32, 0.3]] as const) { const id = newId(), a = (rnd() - 0.5) * 0.3; m.at(x + dx, y - 0.03, z + dz, a, 1, () => { m.box(0, 0, 0, 0.19, 0.24, 0.07, { ramp: 'stone', id }); m.lathe(0, 0.24, 0, [[0.095, 0], [0.06, 0.07], [0.0, 0.09]], { ramp: 'stone', id, tone: 0.3 }, { seg: 8, sz: 0.4 }); }); } }
export function tent(m: Mesh, x: number, y: number, z: number, ramp: Ramp, k = 1) {
  const id = newId(), n = 10, r = 0.5 * k, h = 0.34 * k, H = 0.98 * k, at = (i: number, q: number, yy: number): V3 => { const a = (i / n) * 6.283; return [x + Math.sin(a) * r * q, y + yy, z + Math.cos(a) * r * q]; };
  for (let i = 0; i < n; i++) { const p: Paint = { ramp: i % 2 ? ramp : 'white', id }; if (i !== 0 && i !== n - 1) m.face([at(i, 0.94, 0), at(i + 1, 0.94, 0), at(i + 1, 1, h), at(i, 1, h)], p); m.face([at(i, 1.1, h - 0.02), at(i + 1, 1.1, h - 0.02), at(i + 1, 0.5, h + (H - h) * 0.42), at(i, 0.5, h + (H - h) * 0.42)], p); m.face([at(i, 0.5, h + (H - h) * 0.42), at(i + 1, 0.5, h + (H - h) * 0.42), [x, y + H, z]], p); }
  m.lathe(x, y, z, [[r * 0.8, 0.01], [r * 0.8, 0.02]], { ramp: 'black', id }, { seg: n }); flag(m, x, y + H, z, ramp, id, 0.8);
}
