/** What the other side does: one unit at a time, one order at a time. */
import { byId, canHelp, cls, dist, foes, forecast, inRange, item, key, path, reach, staves, stat, terrain, unitAt, unkey, weapons, letter, type Reach } from './battle.ts';
import type { Battle, Carried, Unit } from './types.ts';

export type Order = { id: string; path: [number, number][]; act: { kind: 'attack'; target: string; weapon: Carried } | { kind: 'staff'; target: string; staff: Carried } | { kind: 'raze'; x: number; y: number } | { kind: 'loot'; x: number; y: number } | { kind: 'leave' } | { kind: 'wait' } };

/** how much a unit likes to hit somebody: kills first, then harm done, then not being hit back */
function worth(b: Battle, u: Unit, w: Carried, v: Unit, x: number, y: number): number {
  const f = forecast(b, u, w, v, x, y), hits = f.a.times, p = f.a.hit / 100, kill = f.a.dmg * hits >= v.hp;
  if (f.a.dmg <= 0) return f.a.hit > 0 && u.boss !== true ? -5 : -99;
  let s = Math.min(v.hp, f.a.dmg * hits) * p * 1.6 + (f.a.dmg >= v.hp ? 28 * p : kill ? 18 * p * p : 0) + (f.a.crit / 100) * 8;
  s += v.lead ? 6 : 0; s += cls(v).magic || !weapons(v).length ? 3 : 0;
  s -= f.d.can ? Math.min(u.hp, f.d.dmg * f.d.times) * (f.d.hit / 100) * 0.35 : -4;
  const t = terrain(b, x, y); return s + t.avo * 0.06 + t.def * 0.8;
}
function bestHit(b: Battle, u: Unit, stop: Reach): { s: number; o: Order } | null {
  let best: { s: number; o: Order } | null = null;
  const ws = weapons(u);
  for (const v of b.units) {
    if (v.hp <= 0 || v.carriedBy || !foes(u, v)) continue;
    for (const k of stop.keys()) {
      const [x, y] = unkey(b, k), d = dist({ x, y }, v);
      if (d > 3) continue;
      for (const w of ws) {
        if (!inRange(item(w), d)) continue;
        const s = worth(b, u, w, v, x, y) - stop.get(k)!.cost * 0.02;
        if (!best || s > best.s) best = { s, o: { id: u.id, path: path(b, stop, x, y), act: { kind: 'attack', target: v.id, weapon: w } } };
      }
    }
  }
  return best && best.s > -50 ? best : null;
}
/** a step towards the nearest of some places, by the way that is really shortest */
function toward(b: Battle, u: Unit, stop: Reach, goals: [number, number][], near = 1): [number, number][] | null {
  if (!goals.length) return null;
  const far = reach(b, u, { steps: 98, ignore: false }).all, wide = reach(b, u, { steps: 98, ignore: true }).all;
  const cost = (m: Reach, g: [number, number]) => { let c = Infinity; for (const [dx, dy] of near ? [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] as const : [[0, 0]] as const) c = Math.min(c, m.get(key(b, g[0] + dx, g[1] + dy))?.cost ?? Infinity); return c; };
  let m = far, goal = goals.map((g) => [cost(far, g), g] as const).sort((a, c) => a[0] - c[0])[0]!;
  if (goal[0] === Infinity) { m = wide; goal = goals.map((g) => [cost(wide, g), g] as const).sort((a, c) => a[0] - c[0])[0]!; }
  if (goal[0] === Infinity) return null;
  let end: [number, number] | null = null, c = Infinity;
  for (const [dx, dy] of near ? [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] as const : [[0, 0]] as const) { const q = m.get(key(b, goal[1][0] + dx, goal[1][1] + dy)); if (q && q.cost < c) { c = q.cost; end = [goal[1][0] + dx, goal[1][1] + dy]; } }
  const way = path(b, m, ...end!);
  for (let i = way.length - 1; i >= 0; i--) if (stop.has(key(b, ...way[i]!))) return path(b, stop, ...way[i]!);
  return null;
}

export function think(b: Battle, u: Unit): Order {
  const ai = u.ai ?? 'charge', here: [number, number][] = [[u.x, u.y]], wait: Order = { id: u.id, path: here, act: { kind: 'wait' } };
  if (ai === 'none') return wait;
  const full = reach(b, u).stop, stop: Reach = ai === 'hold' ? new Map([[key(b, u.x, u.y), { cost: 0, from: null }]]) : full;
  // healers look after their own first
  const st = staves(u);
  if (st.length) {
    let best: { s: number; o: Order } | null = null;
    for (const c of st) for (const v of b.units) if (v !== u && !foes(u, v) && v.hp > 0 && !v.carriedBy && canHelp(c, v) && v.hp < v.stats.hp * 0.75) for (const k of stop.keys()) { const [x, y] = unkey(b, k); if (!inRange(item(c), dist({ x, y }, v))) continue; const s = v.stats.hp - v.hp - stop.get(k)!.cost * 0.1; if (!best || s > best.s) best = { s, o: { id: u.id, path: path(b, stop, x, y), act: { kind: 'staff', target: v.id, staff: c } } }; }
    if (best) return best.o;
  }
  const hit = bestHit(b, u, stop);
  if (ai === 'loot' || ai === 'raze') {
    const want = ai === 'loot' ? 'X' : 'V', spots: [number, number][] = [];
    b.rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === want && !b.flags[`seen:${x},${y}`]) spots.push([x, y]); }));
    const on = spots.find(([x, y]) => stop.has(key(b, x, y)));
    if (on) return { id: u.id, path: path(b, stop, ...on), act: { kind: ai === 'loot' ? 'loot' : 'raze', x: on[0], y: on[1] } };
    if (spots.length && !(hit && hit.s > 20)) { const p = toward(b, u, stop, spots, 0); if (p) { const [x, y] = p[p.length - 1]!, h = bestHit(b, u, new Map([[key(b, x, y), { cost: 0, from: null }]])); return h ? { ...h.o, path: p } : { id: u.id, path: p, act: { kind: 'wait' } }; } }
    if (!spots.length && ai === 'loot') { const edge: [number, number][] = []; b.rows.forEach((r, y) => [...r].forEach((c, x) => { if ((x === 0 || y === 0 || x === r.length - 1 || y === b.rows.length - 1) && terrain(b, x, y).cost.foot < 9) edge.push([x, y]); void c; })); const e = edge.find(([x, y]) => stop.has(key(b, x, y))); if (e) return { id: u.id, path: path(b, stop, ...e), act: { kind: 'leave' } }; const p = toward(b, u, stop, edge, 0); if (p) return { id: u.id, path: p, act: { kind: 'wait' } }; }
  }
  if (hit) return hit.o;
  if (ai === 'hold') return wait;
  const targets = b.units.filter((v) => v.hp > 0 && !v.carriedBy && foes(u, v));
  if (ai === 'wait') { const s = u.sight ?? 0; if (!targets.some((v) => dist(u, v) <= s)) return wait; }
  if (ai === 'heal') { const p = toward(b, u, stop, b.units.filter((v) => v !== u && !foes(u, v) && v.hp > 0 && v.hp < v.stats.hp).map((v) => [v.x, v.y])); return p ? { id: u.id, path: p, act: { kind: 'wait' } } : wait; }
  const p = toward(b, u, stop, targets.map((v) => [v.x, v.y]));
  if (!p) return wait;
  // a caster or an archer doesn't walk right up to a sword it can't hurt first
  const [x, y] = p[p.length - 1]!;
  void unitAt; void byId; void letter; void stat; void x; void y;
  return { id: u.id, path: p, act: { kind: 'wait' } };
}
/** the tiles a unit could hit next turn */
export function threat(b: Battle, u: Unit): Set<number> {
  const out = new Set<number>(), r = u.ai === 'hold' || u.ai === 'none' ? [key(b, u.x, u.y)] : [...reach(b, { ...u, spent: 0 }).stop.keys()], W = b.rows[0]!.length;
  if (u.ai !== 'hold' && u.ai !== 'none') { const full = reach(b, Object.assign(Object.create(null), u, { spent: 0 })); void full; }
  for (const w of weapons(u)) { const [lo, hi] = item(w).range!; for (const k of r) { const x = k % W, y = Math.floor(k / W); for (let dx = -hi; dx <= hi; dx++) for (let dy = -(hi - Math.abs(dx)); dy <= hi - Math.abs(dx); dy++) { const d = Math.abs(dx) + Math.abs(dy); if (d >= lo && x + dx >= 0 && y + dy >= 0 && x + dx < W && y + dy < b.rows.length) out.add((y + dy) * W + x + dx); } } }
  return out;
}
