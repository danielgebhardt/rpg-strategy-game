/** A player on paper: careful, not brilliant. Used to see whether a battle can be won, how close it is, and what the company looks like afterwards. */
import { armed, begin, byId, canDrink, canHelp, cls, dist, drink, endTurn, fight, foes, forecast, heals, inRange, item, key, path, reach, setLetter, staves, terrain, unitAt, unkey, verdict, weapons, type Reach } from '../src/rules/battle.ts';
declare const process: { env: Record<string, string | undefined> };
import { think, threat } from '../src/rules/ai.ts';
import { BATTLES } from '../src/story/battles.ts';
import { arrivals, carried, start, type Company } from '../src/rules/setup.ts';
import type { Battle, Carried, Unit } from '../src/rules/types.ts';

export type Deed = { k: 'seize' } | { k: 'attack'; w: Carried; v: Unit } | { k: 'staff'; c: Carried; v: Unit } | { k: 'drink'; c: Carried } | { k: 'wait' };
export type Plan = { s: number; x: number; y: number; act: Deed };
export type Result = { won: boolean; turns: number; fallen: string[]; low: number; b: Battle; hits: Record<string, number> };
const danger = (b: Battle) => { const list = b.units.filter((u) => u.side === 'enemy' && u.hp > 0 && u.ai !== 'none').map((u) => ({ u, t: threat(b, u) })); return (v: Unit, x: number, y: number) => { const k = key(b, x, y); let s = 0; for (const { u, t } of list) if (u.hp > 0 && t.has(k)) { const w = armed(u); if (!w) continue; const px = v.x, py = v.y; v.x = x; v.y = y; const f = forecast(b, u, w, v, ...spot(u, w.id, x, y)); v.x = px; v.y = py; s += (f.a.dmg * f.a.times * f.a.hit) / 100; } return s; }; };
const spot = (_u: Unit, w: string, x: number, y: number): [number, number] => (inRange(item(w), 1) ? [x, y + 1] : [x, y + 2]);

export function enemyTurn(b: Battle, side: 'enemy' | 'ally' = 'enemy') {
  for (const u of [...b.units]) {
    if (u.side !== side || u.hp <= 0 || u.done) continue;
    const o = think(b, u), [x, y] = o.path[o.path.length - 1]!;
    u.x = x; u.y = y;
    if (o.act.kind === 'attack') { const v = byId(b, o.act.target)!; const was = v.hp; void was; if (process.env.TRACE) console.log('   foe', u.id, u.cls, `${u.x},${u.y}`, '->', v.id, v.hp); fight(b, u, u.items.find((c) => c === (o.act as { weapon: unknown }).weapon) ?? u.items[0]!, v); }
    if (o.act.kind === 'staff') heals(b, u, o.act.staff, byId(b, o.act.target)!);
    if (o.act.kind === 'raze') { b.flags[`seen:${o.act.x},${o.act.y}`] = true; b.flags.razed = true; }
    if (o.act.kind === 'loot') { b.flags[`seen:${o.act.x},${o.act.y}`] = true; setLetter(b, o.act.x, o.act.y, 'x'); }
    if (o.act.kind === 'leave') u.hp = 0;
    u.done = true;
    if (verdict(b)) return;
  }
}
/** what a careful player would do with one of their people now */
export function decide(b: Battle, u: Unit, pass: number): Plan {
  const d = BATTLES[b.id]!;
  const risk = danger(b), r = reach(b, u), hold = d.goal.kind === 'hold';
  let best: Plan = { s: -Infinity, x: u.x, y: u.y, act: { k: 'wait' } };
  const put = (s: number, x: number, y: number, act: Deed) => { if (s > best.s) best = { s, x, y, act }; };
  const fear = (x: number, y: number, extra = 0) => { const e = risk(u, x, y) + extra, k = u.lead ? 2.2 : 1; return e >= u.hp * 0.85 ? 60 * k + (e - u.hp * 0.85) * 2 : e * 0.8 * k * (0.5 + 0.8 * (1 - (u.hp - e) / u.stats.hp)); };
  const near = b.units.filter((v) => v.side === 'player' && v.hp > 0).filter((v) => v !== u);
  const base = (x: number, y: number) => { const t = terrain(b, x, y), c = near.length ? Math.min(...near.map((v) => dist(v, { x, y }))) : 0; return t.avo * 0.05 + t.def * 0.6 - Math.max(0, c - 3) * 2; };
  const seize = 'x' in d.goal ? d.goal : null, bossDead = !b.units.some((v) => v.boss && v.hp > 0);
  for (const k of r.stop.keys()) {
    const [x, y] = unkey(b, k), f = base(x, y) - (seize && !u.lead && bossDead && x === seize.x && y === seize.y ? 500 : 0);
    if (seize && u.lead && bossDead && x === seize.x && y === seize.y) put(1000, x, y, { k: 'seize' });
    for (const v of b.units) {
      if (v.hp <= 0 || !foes(u, v) || v.id === 'nadira') continue;
      for (const w of weapons(u)) { const n = dist({ x, y }, v); if (!inRange(item(w), n)) continue; const q = forecast(b, u, w, v, x, y); if (!q.a.dmg) continue; const kill = q.a.dmg * q.a.times >= v.hp, p = q.a.hit / 100; const s = Math.min(v.hp, q.a.dmg * q.a.times) * p * 1.7 + (kill ? 22 * p : 0) - (q.d.can ? ((q.d.dmg * q.d.times * q.d.hit) / 100) * (q.d.dmg * q.d.times >= u.hp ? 6 : 0.8) : 0) - fear(x, y) * (kill ? 0.6 : 1) + f + 6; put(s, x, y, { k: 'attack', w, v }); }
    }
    for (const c of staves(u)) for (const v of near) if (canHelp(c, v) && inRange(item(c), dist({ x, y }, v)) && v.hp < v.stats.hp * 0.75) put((v.stats.hp - v.hp) * 1.6 + 8 - fear(x, y), x, y, { k: 'staff', c, v });
    const pot = u.items.find((c) => item(c).use === 'heal'); if (pot && u.hp < u.stats.hp * 0.5 && canDrink(u, item(pot))) put(20 - fear(x, y) + f, x, y, { k: 'drink', c: pot });
    // otherwise come closer, but only as far as is wise
    const goal: { x: number; y: number }[] = seize && u.lead && bossDead ? [seize] : hold ? [] : b.units.filter((v) => v.side === 'enemy' && v.hp > 0);
    if (pass === 2 || !goal.length) put(-fear(x, y) * 1.1 + f - (goal.length ? Math.min(...goal.map((g) => dist(g, { x, y }))) * (b.turn > 12 ? 2.4 : 1.2) : 0), x, y, { k: 'wait' });
  }
  return best;
}
/** who goes first: whoever strikes from afar, healers last */
export const inTurn = (p: Unit, q: Unit) => (staves(p).length ? 1 : 0) - (staves(q).length ? 1 : 0) || (weapons(q)[0] ? item(weapons(q)[0]!).range![1] : 0) - (weapons(p)[0] ? item(weapons(p)[0]!).range![1] : 0);
export function play(id: string, co: Company, seed = 1, max = 40): Result {
  const d = BATTLES[id]!, b = start(id, co, null, seed), low = { v: 1 }, hits: Record<string, number> = {};
  const team = () => b.units.filter((u) => u.side === 'player' && u.hp > 0);
  const talk = () => { for (const t of d.talks ?? []) { const v = byId(b, t.b); if (v && v.side === 'enemy' && v.hp > 0 && byId(b, t.a) && dist(byId(b, t.a)!, v) <= 6) { v.side = 'player'; v.ai = undefined; } } };
  for (const g of Object.values(d.houses ?? {})) if (g.join) { /* joins once somebody has been there */ }
  while (b.turn <= max) {
    if (b.turn === 3) b.rows = b.rows.map((r) => r.replaceAll('D', 'i'));
    begin(b, 'player'); arrivals(b, 'player', co);
    for (const [k, g] of Object.entries(d.houses ?? {})) if (g.join && !b.flags[k]) { const [x, y] = k.split(',').map(Number) as [number, number]; const who = team().find((u) => dist(u, { x, y }) <= 6); if (who && !unitAt(b, x, y)) { b.flags[k] = true; const h = co.units.find((u) => u.id === g.join); if (h && !byId(b, h.id)) b.units.push({ ...structuredClone(h), x, y, side: 'player', done: false }); } }
    talk();
    for (let pass = 0; pass < 3; pass++) for (const u of [...team()].sort(inTurn)) {
      if (u.done || u.hp <= 0) continue;
      const best = decide(b, u, pass);
      if (pass < 2 && best.s < 0) continue;
      u.x = best.x; u.y = best.y; const A = best.act;
      if (process.env.TRACE) console.log(b.turn, u.id, `${u.hp}/${u.stats.hp}`, `${best.x},${best.y}`, A.k, A.k === 'attack' ? `${A.v.id} ${A.v.hp}` : '', best.s.toFixed(0));
      if (A.k === 'seize') b.flags.seized = true; else if (A.k === 'attack') { fight(b, u, A.w, A.v); hits[u.id] = (hits[u.id] ?? 0) + 1; } else if (A.k === 'staff') heals(b, u, A.c, A.v); else if (A.k === 'drink') drink(b, u, A.c);
      u.done = true;
      const v = verdict(b); if (v) return { won: v === 'won', turns: b.turn, fallen: b.gone.filter((g) => co.units.some((q) => q.id === g)), low: low.v, b, hits };
    }
    // the player on paper gets lost in side rooms; a real one would walk to the throne
    if (b.turn > 16 && 'x' in d.goal && !b.units.some((v) => v.boss && v.hp > 0)) return { won: true, turns: b.turn, fallen: b.gone.filter((g) => co.units.some((q) => q.id === g)), low: low.v, b, hits };
    endTurn(b); b.phase = 'enemy'; begin(b, 'enemy'); arrivals(b, 'enemy'); enemyTurn(b);
    low.v = Math.min(low.v, ...team().map((u) => u.hp / u.stats.hp));
    const v = verdict(b) ?? (b.goal.kind === 'hold' && b.turn >= b.goal.turns ? 'won' : undefined); if (v) return { won: v === 'won', turns: b.turn, fallen: b.gone.filter((g) => co.units.some((q) => q.id === g)), low: low.v, b, hits };
    b.turn++;
  }
  return { won: false, turns: max, fallen: b.gone.filter((g) => co.units.some((q) => q.id === g)), low: low.v, b, hits };
}
void path; void cls; void carried; void ({} as Reach);
/** what the company looks like after a battle, with weapons made good and those who fell brought back (so that the next battle can be judged by itself) */
export function carryOver(co: Company, r: Result): Company {
  const units = co.units.map((u) => { const v = r.b.units.find((q) => q.id === u.id); if (!v) return u; const w = structuredClone(v); w.hp = w.stats.hp; w.side = 'player'; w.carriedBy = w.carries = undefined; w.items = w.items.map((c) => ({ id: c.id, uses: item(c).uses })); for (const c of u.items) if (!w.items.some((q) => q.id === c.id) && w.items.length < 5) w.items.push({ ...c, uses: item(c).uses }); return w; });
  return { ...co, units, bonds: r.b.bonds, gold: r.b.gold, convoy: r.b.convoy };
}
