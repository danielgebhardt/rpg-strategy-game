/** From a battle as it is written down to a battle that can be played. */
import { BATTLES, type Def, type Foe } from '../story/battles.ts';
import { CAST } from '../story/cast.ts';
import { CLASSES, ITEMS, STATS, type Kind } from './data.ts';
import type { Battle, Carried, Unit } from './types.ts';

export const carried = (id: string): Carried => { const drop = id.startsWith('!'), k = drop ? id.slice(1) : id, i = ITEMS[k]; if (!i) throw new Error(`no item ${k}`); return drop ? { id: k, uses: i.uses, drop } : { id: k, uses: i.uses }; };
export function hero(id: string): Unit {
  const h = CAST[id]; if (!h) throw new Error(`no hero ${id}`);
  return { id, name: h.name, cls: h.cls, level: h.level, exp: 0, stats: { ...h.stats }, hp: h.stats.hp, grow: h.grow, items: h.items.map((i) => ({ ...i })), wexp: { ...h.wexp }, side: 'player', x: 0, y: 0, done: false, spent: 0, lead: h.lead, face: id };
}
let n = 0;
const small = (a: number) => { let t = (a + 0x6d2b79f5) >>> 0; t = Math.imul(t ^ (t >>> 15), 1 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export function foe(f: Foe, x: number, y: number, key: string): Unit {
  if (f.hero) { const h = hero(f.hero); return { ...h, side: f.side ?? 'enemy', x, y, ai: f.ai, sight: f.sight }; }
  const c = CLASSES[f.cls]; if (!c) throw new Error(`no class ${f.cls}`);
  const s = { ...c.base }, up = f.lv - 1 + (c.tier === 2 ? 0 : 0);
  // foes of one kind are not all the same: a little more of this, a little less of that
  STATS.forEach((k, i) => { const g = (c.grow[k] * up) / 100; s[k] = Math.min(c.cap[k], Math.max(0, Math.floor(g + small(x * 31 + y * 17 + i * 7)) + s[k] + (f.plus?.[k] ?? 0))); });
  if (c.tier === 2) { const t = 9; STATS.forEach((k) => { s[k] = Math.min(c.cap[k], s[k] + Math.floor((c.grow[k] * t) / 100 * 0.35)); }); }
  s.lck = Math.min(s.lck, f.boss ? 8 : 3) + (f.plus?.lck ?? 0);
  const items = f.items.map(carried), wexp: Unit['wexp'] = {};
  for (const [k, v] of Object.entries(c.kinds) as [Kind, number][]) wexp[k] = v;
  for (const it of items) { const i = ITEMS[it.id]!; if (i.kind !== 'use' && i.kind !== 'key' && c.kinds[i.kind] !== undefined) wexp[i.kind] = Math.max(wexp[i.kind] ?? 0, { E: 1, D: 31, C: 71, B: 121, A: 181, S: 251 }[i.rank!]); }
  return { id: f.id ?? `${key}${++n}`, name: f.name ?? c.name, cls: f.cls, level: f.lv, exp: 0, stats: s, hp: s.hp, items, wexp, side: f.side ?? 'enemy', x, y, done: false, spent: 0, ai: f.ai ?? 'charge', sight: f.sight, boss: f.boss, face: f.face, look: f.look, sworn: f.sworn };
}
export type Company = { units: Unit[]; bonds: Record<string, number>; ranks: Record<string, number>; gold: number; convoy: Carried[]; casual: boolean };
/** the places where people may stand at the start: the fixed ones and the free ones */
export function places(d: Def): { fixed: Record<string, [number, number]>; free: [number, number][] } {
  const fixed: Record<string, [number, number]> = {}, free: [number, number][] = [];
  d.marks.forEach((r, y) => [...r].forEach((c, x) => { if (c === '+') free.push([x, y]); else if (d.start[c]) fixed[d.start[c]!] = [x, y]; }));
  return { fixed, free };
}
/** those who only come along in the course of this battle */
export const joins = (d: Def) => new Set([...(d.waves ?? []).filter((w) => w.side === 'player').flatMap((w) => w.who.map((q) => q[0])), ...Object.values(d.houses ?? {}).map((h) => h.join), ...Object.values(d.foes).map((f) => f.hero)].filter((x): x is string => !!x));
export function start(id: string, co: Company, picked: string[] | null, seed = 1, spots?: Record<string, [number, number]>, /** who has fallen for good and doesn't come back, whatever the plan says */ lost: string[] = []): Battle {
  const d = BATTLES[id]; if (!d) throw new Error(`no battle ${id}`);
  n = 0;
  const { fixed, free } = places(d), units: Unit[] = [];
  const put = (u: Unit, x: number, y: number) => { u.x = x; u.y = y; u.hp = u.stats.hp; u.done = false; u.spent = 0; u.status = undefined; u.carries = u.carriedBy = undefined; u.side = 'player'; u.ai = undefined; units.push(u); };
  for (const [h, [x, y]] of Object.entries(fixed)) if (!lost.includes(h)) put(structuredClone(co.units.find((u) => u.id === h) ?? hero(h)), x, y);
  const later = joins(d), rest = co.units.filter((u) => !fixed[u.id] && !later.has(u.id) && (!picked || picked.includes(u.id))).slice(0, Math.max(0, (d.slots ?? 99) - Object.keys(fixed).length));
  const open = [...free].filter((p) => !Object.values(spots ?? {}).some((q) => q[0] === p[0] && q[1] === p[1]));
  for (const u of rest) { const p = spots?.[u.id] ?? open.shift(); if (p) put(structuredClone(u), ...p); }
  d.marks.forEach((r, y) => [...r].forEach((c, x) => { if (c !== ' ' && c !== '+' && !d.start[c]) { const f = d.foes[c]; if (!f) throw new Error(`${id}: no foe ${c}`); units.push(foe(f, x, y, c)); } }));
  const b: Battle = { id, rows: [...d.rows], levels: d.levels, turn: 1, phase: 'player', units, gone: [], gold: co.gold, seed: seed >>> 0, goal: d.goal, flags: {}, bonds: { ...co.bonds }, ranks: { ...co.ranks }, convoy: co.convoy.map((c) => ({ ...c })), casual: co.casual, found: [] };
  if (d.waves?.some((w) => w.side !== 'player')) b.flags.more = true;
  return b;
}
/** who arrives on this turn; those whose place is taken stand beside it */
export function arrivals(b: Battle, side: 'enemy' | 'player', co?: Company): { units: Unit[]; note?: string; scene?: string }[] {
  const d = BATTLES[b.id]!, out: { units: Unit[]; note?: string; scene?: string }[] = [];
  for (const w of d.waves ?? []) {
    if (w.turn !== b.turn || (w.side ?? 'enemy') !== side) continue;
    const units: Unit[] = [];
    for (const [k, x0, y0] of w.who) {
      const free = (x: number, y: number) => y >= 0 && y < b.rows.length && x >= 0 && x < b.rows[0]!.length && !b.units.some((u) => u.hp > 0 && !u.carriedBy && u.x === x && u.y === y) && !'~^#Kvc'.includes(b.rows[y]![x]!);
      let at: [number, number] | null = null;
      for (let r = 0; r < 4 && !at; r++) for (let dx = -r; dx <= r && !at; dx++) for (let dy = -(r - Math.abs(dx)); dy <= r - Math.abs(dx) && !at; dy++) if (free(x0 + dx, y0 + dy)) at = [x0 + dx, y0 + dy];
      if (!at && !'~^'.includes(b.rows[y0]![x0]!)) continue;
      const [x, y] = at ?? [x0, y0], u = side === 'player' ? { ...(co?.units.find((q) => q.id === k) ?? hero(k)), x, y } : foe(d.foes[k]!, x, y, `${k}w${b.turn}`);
      b.units.push(u); units.push(u);
    }
    out.push({ units, note: w.note, scene: w.scene });
  }
  if (!(d.waves ?? []).some((w) => (w.side ?? 'enemy') === 'enemy' && w.turn > b.turn)) b.flags.more = false;
  return out;
}
