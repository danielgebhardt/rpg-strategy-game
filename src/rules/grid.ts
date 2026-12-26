/** The ground: who can stand and walk where, and which tiles a skill reaches. */
import { STEP, type Battle, type Dir, type Field, type Obj, type Shape, type Skill, type Terrain, type Unit } from './types';

export const at = (f: Field, x: number, y: number) => y * f.w + x;
export const inside = (f: Field, x: number, y: number) => x >= 0 && y >= 0 && x < f.w && y < f.h;
export const dist = (ax: number, ay: number, bx: number, by: number) => Math.abs(ax - bx) + Math.abs(ay - by);

/** Things one can't stand on or walk through. */
const SOLID: ReadonlySet<Obj> = new Set<Obj>(['tree', 'pine', 'dead', 'rock', 'wall', 'fence', 'crate', 'barrel', 'oil', 'pillar', 'well', 'cart', 'hay', 'stump', 'lamp', 'grave', 'statue', 'table', 'tent', 'bell', 'shelf', 'post', 'boat', 'stall', 'brace', 'winch', 'beacon', 'house', 'mill', 'blaze', 'ruin', 'tea', 'picture']);
/** How tall they are, for what they block: arrows and spells fly over anything lower than two steps. */
export const solid = (o: Obj | null) => o !== null && SOLID.has(o);
/** Things a blow can break. */
export const BREAKS: ReadonlySet<Obj> = new Set<Obj>(['crate', 'barrel', 'oil', 'hay', 'fence', 'stall']);

const COST: Partial<Record<Terrain, number>> = { mud: 2, shallow: 2, rubble: 2, snow: 1.5 };

export const alive = (u: Unit) => u.hp > 0;
export const unitAt = (b: Battle, x: number, y: number) => b.units.find((u) => u.hp > 0 && u.x === x && u.y === y);
export const byId = (b: Battle, id: string) => b.units.find((u) => u.id === id);
export const friends = (a: Unit, c: Unit) => (a.side === 'foe') === (c.side === 'foe');
export const has = (u: Unit, perk: string) => u.perks.includes(perk);
export const hasSt = (u: Unit, id: string) => u.st.some((s) => s.id === id);

/** Can anyone stand here at all (leaving out who is there)? */
export function footing(f: Field, x: number, y: number, u?: Unit) {
  if (!inside(f, x, y)) return false;
  const i = at(f, x, y);
  if (solid(f.o[i]) || f.fx[i]?.id === 'wall') return false;
  if (f.t[i] === 'void') return false;
  if (f.t[i] === 'deep') return f.fx[i]?.id === 'ice' || (!!u && has(u, 'swim'));
  return true;
}

export const dirTo = (ax: number, ay: number, bx: number, by: number, or: Dir = 2): Dir => {
  const dx = bx - ax;
  const dy = by - ay;
  if (!dx && !dy) return or;
  // on the exact diagonal keep facing the way that turns least
  if (Math.abs(dx) === Math.abs(dy)) {
    const h: Dir = dx > 0 ? 1 : 3;
    const v: Dir = dy > 0 ? 2 : 0;
    return or === h || or === v ? or : h;
  }
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
};

export interface Step {
  x: number;
  y: number;
  cost: number;
  from: number;
}

/** Every tile a unit can end its move on, with the way there. Key: y * w + x. */
export function reach(b: Battle, u: Unit, move = moveOf(u)): Map<number, Step> {
  const f = b.field;
  const seen = new Map<number, Step>();
  const start = at(f, u.x, u.y);
  seen.set(start, { x: u.x, y: u.y, cost: 0, from: -1 });
  const open: number[] = [start];
  const occupied = new Map<number, Unit>();
  for (const o of b.units) if (alive(o) && o !== u) occupied.set(at(f, o.x, o.y), o);
  while (open.length) {
    let k = 0;
    for (let i = 1; i < open.length; i++) if (seen.get(open[i])!.cost < seen.get(open[k])!.cost) k = i;
    const i = open.splice(k, 1)[0];
    const s = seen.get(i)!;
    for (const [dx, dy] of STEP) {
      const x = s.x + dx;
      const y = s.y + dy;
      if (!footing(f, x, y, u)) continue;
      const j = at(f, x, y);
      const up = f.z[j] - f.z[i];
      if (up > u.jump || -up > u.jump + 3) continue;
      const o = occupied.get(j);
      if (o && !friends(o, u) && !has(u, 'slipby')) continue;
      const iced = f.fx[j]?.id === 'ice';
      const c = s.cost + (iced || has(u, 'surefoot') ? 1 : (COST[f.t[j]] ?? 1));
      if (c > move + 0.01) continue;
      const old = seen.get(j);
      if (old && old.cost <= c) continue;
      seen.set(j, { x, y, cost: c, from: i });
      if (!open.includes(j)) open.push(j);
    }
  }
  for (const [i] of occupied) seen.delete(i);
  return seen;
}

/** The tiles walked from where the unit stands (not included) to (x, y). */
export function pathTo(b: Battle, u: Unit, x: number, y: number): [number, number][] | null {
  const f = b.field;
  // allies in between were dropped as places to stop, so look the way up again without that
  const r = reachAll(b, u);
  let s = r.get(at(f, x, y));
  if (!s) return null;
  const out: [number, number][] = [];
  while (s && s.from >= 0) {
    out.unshift([s.x, s.y]);
    s = r.get(s.from);
  }
  return out;
}
function reachAll(b: Battle, u: Unit) {
  const f = b.field;
  const seen = new Map<number, Step>();
  const start = at(f, u.x, u.y);
  const move = moveOf(u);
  seen.set(start, { x: u.x, y: u.y, cost: 0, from: -1 });
  const open: number[] = [start];
  while (open.length) {
    let k = 0;
    for (let i = 1; i < open.length; i++) if (seen.get(open[i])!.cost < seen.get(open[k])!.cost) k = i;
    const i = open.splice(k, 1)[0];
    const s = seen.get(i)!;
    for (const [dx, dy] of STEP) {
      const [x, y] = [s.x + dx, s.y + dy];
      if (!footing(f, x, y, u)) continue;
      const j = at(f, x, y);
      const up = f.z[j] - f.z[i];
      if (up > u.jump || -up > u.jump + 3) continue;
      const o = unitAt(b, x, y);
      if (o && o !== u && !friends(o, u) && !has(u, 'slipby')) continue;
      const c = s.cost + (f.fx[j]?.id === 'ice' || has(u, 'surefoot') ? 1 : (COST[f.t[j]] ?? 1));
      if (c > move + 0.01) continue;
      const old = seen.get(j);
      if (old && old.cost <= c) continue;
      seen.set(j, { x, y, cost: c, from: i });
      if (!open.includes(j)) open.push(j);
    }
  }
  return seen;
}

export function moveOf(u: Unit) {
  if (u.st.some((s) => s.id === 'pinned')) return 0;
  return Math.max(0, u.move);
}

/** Steps on foot from (x, y) to everywhere, walking round nobody: for a foe on its way to someone out of reach. */
export function distances(b: Battle, u: Unit, x: number, y: number): Map<number, number> {
  const f = b.field;
  const d = new Map<number, number>([[at(f, x, y), 0]]);
  let ring: [number, number][] = [[x, y]];
  let n = 0;
  while (ring.length && n < 80) {
    n++;
    const next: [number, number][] = [];
    for (const [cx, cy] of ring)
      for (const [dx, dy] of STEP) {
        const [nx, ny] = [cx + dx, cy + dy];
        if (!footing(f, nx, ny, u)) continue;
        const j = at(f, nx, ny);
        // walked the other way round: from there to here
        const up = f.z[at(f, cx, cy)] - f.z[j];
        if (d.has(j) || up > u.jump || -up > u.jump + 3) continue;
        const o = unitAt(b, nx, ny);
        const jam = o && o !== u && !friends(o, u) ? 3 : 0;
        d.set(j, n + jam);
        next.push([nx, ny]);
      }
    ring = next;
  }
  return d;
}

/** How far a skill reaches for this unit: bows shoot further from high ground. */
export function rangeOf(u: Unit, s: Skill): [number, number] {
  const [lo, hi] = s.weapon ? u.reach : s.range;
  const far = s.weapon && u.weapon === 'bow' && has(u, 'longshot') ? 1 : 0;
  const spell = !s.weapon && !s.item && (s.kind === 'mag' || s.kind === 'heal') && hi > 1 ? (has(u, 'longarm') ? 1 : 0) + (has(u, 'highreach') ? 1 : 0) : 0;
  return [lo, hi + far + spell];
}

/** May the skill be aimed at this tile from (x, y)? */
export function inRange(b: Battle, u: Unit, s: Skill, tx: number, ty: number, x = u.x, y = u.y) {
  const f = b.field;
  if (!inside(f, tx, ty)) return false;
  if (s.on === 'self' || s.shape.kind === 'round') return tx === x && ty === y;
  const [lo, hi] = rangeOf(u, s);
  const d = dist(x, y, tx, ty);
  const dz = f.z[at(f, x, y)] - f.z[at(f, tx, ty)];
  const bow = s.weapon ? u.weapon === 'bow' : (s.needs?.includes('bow') ?? false);
  // every two steps down an arrow flies one tile further, every two steps up one less
  const extra = bow ? Math.max(-2, Math.min(2, Math.trunc(dz / 2))) : 0;
  if (d < lo || d > hi + extra) return false;
  if (s.shape.kind === 'line') return (tx === x || ty === y) && d <= hi;
  const vert = s.vert ?? (s.weapon ? (u.weapon === 'bow' ? 99 : hi > 1 ? 4 : 3) : bow ? 99 : hi <= 1 ? 3 : 8);
  return Math.abs(dz) <= vert;
}

/** The tiles a skill covers when aimed at (tx, ty). */
export function covers(b: Battle, shape: Shape, tx: number, ty: number, x: number, y: number): [number, number][] {
  const f = b.field;
  const out: [number, number][] = [];
  const add = (a: number, c: number) => {
    if (inside(f, a, c) && f.t[at(f, a, c)] !== 'void') out.push([a, c]);
  };
  const zc = f.z[at(f, tx, ty)];
  switch (shape.kind) {
    case 'one':
      add(tx, ty);
      break;
    case 'area':
    case 'round':
      for (let dy = -shape.r; dy <= shape.r; dy++)
        for (let dx = -shape.r; dx <= shape.r; dx++) {
          if (Math.abs(dx) + Math.abs(dy) > shape.r || (shape.kind === 'round' && !dx && !dy)) continue;
          const [a, c] = [tx + dx, ty + dy];
          if (inside(f, a, c) && Math.abs(f.z[at(f, a, c)] - zc) <= 4) add(a, c);
        }
      break;
    case 'line': {
      const [dx, dy] = STEP[dirTo(x, y, tx, ty)];
      for (let i = 1; i <= shape.n; i++) {
        const [a, c] = [x + dx * i, y + dy * i];
        if (!inside(f, a, c) || f.z[at(f, a, c)] - f.z[at(f, x, y)] > 4) break;
        add(a, c);
      }
      break;
    }
    case 'wide': {
      const [dx, dy] = STEP[dirTo(x, y, tx, ty)];
      for (const k of [-1, 0, 1]) {
        const [a, c] = [tx + dy * k, ty + dx * k];
        if (inside(f, a, c) && Math.abs(f.z[at(f, a, c)] - f.z[at(f, x, y)]) <= 3) add(a, c);
      }
    }
  }
  return out;
}

/** From which side is `u` struck by someone at (x, y)? */
export function sideOf(u: Unit, x: number, y: number): 'front' | 'side' | 'back' {
  const d = dirTo(u.x, u.y, x, y, u.dir);
  const k = (d - u.dir + 4) % 4;
  return k === 0 ? 'front' : k === 2 ? 'back' : 'side';
}
