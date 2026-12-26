/** What a game remembers, and where it is kept: three books, each written in all the time. */
import { KEY } from '../name.ts';
import { hero, type Company } from '../rules/setup.ts';
import type { Battle } from '../rules/types.ts';
import { BATTLES } from '../story/battles.ts';
import { ITEMS, CLASSES } from '../rules/data.ts';
import { PLACES } from '../story/route.ts';
export type Game = {
  v: 1; slot: number; co: Company; /** battles won */ done: string[]; /** the place the company stands at */ at: string; seconds: number; turns: number; born: number; saved: number;
  /** on the way into or out of a battle: what has to be told next */ next?: { id: string; part: 'before' | 'after'; picked: string[] | null };
  battle?: Battle; picked?: string[] | null; /** what has been said or shown once */ seen: string[]; /** who fell for good */ lost: string[];
};
export const SLOTS = [1, 2, 3];
const key = (n: number) => `${KEY}.save${n}.v1`; // book 0 is only for trials
export const fresh = (slot: number, casual: boolean): Game => ({ v: 1, slot, co: { units: ['tamsin', 'garrick', 'edda'].map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual }, done: [], at: 'larkmoor', seconds: 0, turns: 0, born: Date.now(), saved: 0, seen: [], lost: [], next: { id: 'p0', part: 'before', picked: null } });
/** puts a kept game right, whatever version wrote it; nothing at all = it can't be read */
export function repair(q: unknown, slot: number): Game | null {
  const g = q as Game; if (!g || g.v !== 1 || !g.co || !Array.isArray(g.co.units)) return null;
  const base = fresh(slot, !!g.co.casual), out: Game = { ...base, ...g, slot, co: { ...base.co, ...g.co } };
  out.co.units = out.co.units.filter((u) => u && CLASSES[u.cls]); for (const u of out.co.units) u.items = (u.items ?? []).filter((i) => ITEMS[i.id]);
  out.co.convoy = out.co.convoy.filter((i) => ITEMS[i.id]); out.done = out.done.filter((d) => BATTLES[d]); if (!PLACES.some((p) => p.id === out.at)) out.at = 'larkmoor';
  if (!out.co.units.some((u) => u.lead)) return null;
  if (out.battle && (!BATTLES[out.battle.id] || !out.battle.units.some((u) => u.lead) || out.battle.units.some((u) => !CLASSES[u.cls]))) out.battle = undefined;
  if (out.battle) for (const u of out.battle.units) u.items = (u.items ?? []).filter((i) => ITEMS[i.id]);
  if (out.next && !BATTLES[out.next.id]) out.next = undefined; return out;
}
export function load(slot: number): Game | null { try { const t = localStorage.getItem(key(slot)); return t ? repair(JSON.parse(t), slot) : null; } catch { return null; } }
let trouble = false, tell = () => {};
export const onTrouble = (f: () => void) => { tell = f; };
export function keep(g: Game) { g.saved = Date.now(); try { localStorage.setItem(key(g.slot), JSON.stringify(g)); trouble = false; } catch { if (!trouble) tell(); trouble = true; } }
export function erase(slot: number) { try { localStorage.removeItem(key(slot)); } catch { /* nothing to be done */ } }
export const newest = () => SLOTS.map(load).filter((g): g is Game => !!g).sort((a, b) => b.saved - a.saved)[0] ?? null;
/** a battle is over: who comes home, and with what */
export function homecoming(g: Game, b: Battle): { fell: string[]; came: string[] } {
  const co = g.co, left: Company['convoy'] = [], before = new Set(co.units.map((u) => u.id)), fell: string[] = [], came: string[] = [], casual = co.casual || !!BATTLES[b.id]!.friendly;
  for (const u of b.units) {
    if (u.side !== 'player') continue;
    const v = structuredClone(u); v.hp = v.stats.hp; v.done = false; v.spent = 0; v.x = v.y = 0; v.bonus = undefined; v.status = undefined; v.carries = v.carriedBy = undefined; v.ai = undefined; v.sight = undefined;
    const i = co.units.findIndex((q) => q.id === u.id);
    if (u.hp <= 0 && !casual && !u.lead) { fell.push(u.id); if (i >= 0) co.units.splice(i, 1); left.push(...v.items); if (!g.lost.includes(u.id)) g.lost.push(u.id); continue; }
    if (i >= 0) co.units[i] = v; else co.units.push(v); if (!before.has(u.id)) came.push(u.id);
  }
  co.bonds = { ...b.bonds }; co.ranks = { ...b.ranks }; co.gold = b.gold + (BATTLES[b.id]!.gold ?? 0); co.convoy = [...b.convoy.map((c) => ({ ...c })), ...left]; g.turns += b.turn;
  return { fell, came };
}
