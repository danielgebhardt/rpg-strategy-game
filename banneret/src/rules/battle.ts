/** The rules of a battle: moving, fighting, helping. Changes the battle it is given and says what happened. */
import { CLASSES, ITEMS, need, rankOf, STATS, TERRAIN, type Item, type Kind, type Stat, type Stats, type Terrain } from './data.ts';
import type { Battle, Carried, Side, Unit } from './types.ts';

export const cls = (u: Unit) => CLASSES[u.cls]!;
export const item = (c: Carried | string): Item => { const i = ITEMS[typeof c === 'string' ? c : c.id]; if (!i) throw new Error(`no item ${JSON.stringify(c)}`); return i; };
export const isWeapon = (i: Item) => i.kind !== 'use' && i.kind !== 'key' && i.kind !== 'staff';
export const has = (u: Unit, t: string) => !!cls(u).traits?.includes(t as never) || (t === 'sworn' && !!u.sworn);
export const letter = (b: Battle, x: number, y: number) => b.rows[y]?.[x] ?? '#';
export const terrain = (b: Battle, x: number, y: number): Terrain => TERRAIN[letter(b, x, y)] ?? TERRAIN['.']!;
export const setLetter = (b: Battle, x: number, y: number, c: string) => { b.rows[y] = b.rows[y]!.slice(0, x) + c + b.rows[y]!.slice(x + 1); };
export const inside = (b: Battle, x: number, y: number) => y >= 0 && y < b.rows.length && x >= 0 && x < b.rows[0]!.length;
export const unitAt = (b: Battle, x: number, y: number) => b.units.find((u) => u.x === x && u.y === y && !u.carriedBy && u.hp > 0);
export const byId = (b: Battle, id: string) => b.units.find((u) => u.id === id);
export const foes = (a: Unit | Side, c: Unit | Side) => { const p = typeof a === 'string' ? a : a.side, q = typeof c === 'string' ? c : c.side; return (p === 'enemy') !== (q === 'enemy'); };
export const dist = (a: { x: number; y: number }, c: { x: number; y: number }) => Math.abs(a.x - c.x) + Math.abs(a.y - c.y);
export const movement = (u: Unit) => cls(u).move + (u.mov ?? 0);
export const stat = (u: Unit, s: Stat) => { const v = u.stats[s]; return (s === 'skl' || s === 'spd') && u.carries ? Math.floor(v / 2) : s === 'res' && u.status?.some((q) => q.kind === 'ward') ? v + Math.max(1, u.status.find((q) => q.kind === 'ward')!.turns) : v; };

export function roll(b: Battle, n = 100): number {
  b.seed = (b.seed + 0x6d2b79f5) >>> 0;
  let t = Math.imul(b.seed ^ (b.seed >>> 15), 1 | b.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n);
}

// ------------------------------------------------------------------ moving
export type Reach = Map<number, { cost: number; from: number | null }>;
export const key = (b: Battle, x: number, y: number) => y * b.rows[0]!.length + x;
export const unkey = (b: Battle, k: number): [number, number] => [k % b.rows[0]!.length, Math.floor(k / b.rows[0]!.length)];
/** every tile a unit can get to, and how; tiles where a friend stands are in `through` only */
export function reach(b: Battle, u: Unit, o: { steps?: number; ignore?: boolean } = {}): { stop: Reach; all: Reach } {
  const type = cls(u).type, max = o.steps ?? movement(u) - u.spent, all: Reach = new Map([[key(b, u.x, u.y), { cost: 0, from: null }]]), open: [number, number, number][] = [[0, u.x, u.y]];
  const who = new Map<number, Unit>();
  for (const v of b.units) if (v.hp > 0 && !v.carriedBy) who.set(key(b, v.x, v.y), v);
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (open[i]![0] < open[bi]![0]) bi = i;
    const [c, x, y] = open.splice(bi, 1)[0]!;
    if (c > all.get(key(b, x, y))!.cost) continue;
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]] as const) {
      const nx = x + dx, ny = y + dy;
      if (!inside(b, nx, ny)) continue;
      const k = key(b, nx, ny), v = who.get(k);
      if (v && foes(u, v) && !o.ignore) continue;
      const nc = c + terrain(b, nx, ny).cost[type];
      if (nc > max || (all.get(k)?.cost ?? Infinity) <= nc) continue;
      all.set(k, { cost: nc, from: key(b, x, y) }); open.push([nc, nx, ny]);
    }
  }
  const stop: Reach = new Map();
  for (const [k, v] of all) { const w = who.get(k); if (!w || w === u) stop.set(k, v); }
  return { stop, all };
}
export function path(b: Battle, r: Reach, x: number, y: number): [number, number][] {
  const out: [number, number][] = [];
  for (let k: number | null = key(b, x, y); k !== null; k = r.get(k)?.from ?? null) out.unshift(unkey(b, k));
  return out;
}

// ------------------------------------------------------------------ weapons
export const canUse = (u: Unit, i: Item) => {
  if (i.only && i.only !== u.id && !(i.only === 'thief' && cls(u).lock)) return false;
  if (i.kind === 'use' || i.kind === 'key') return true;
  return cls(u).kinds[i.kind] !== undefined && (u.wexp[i.kind] ?? 0) >= need(i.rank!) && !(u.status?.some((s) => s.kind === 'silence') && (i.magic || i.kind === 'staff'));
};
export const weapons = (u: Unit) => u.items.filter((c) => isWeapon(item(c)) && canUse(u, item(c)));
export const staves = (u: Unit) => u.items.filter((c) => item(c).kind === 'staff' && canUse(u, item(c)));
/** what somebody fights back with */
export const armed = (u: Unit) => weapons(u)[0];
export const inRange = (i: Item, d: number) => !!i.range && d >= i.range[0] && d <= i.range[1];
export const ranges = (u: Unit): [number, number] | null => { const w = weapons(u).map((c) => item(c).range!); return w.length ? [Math.min(...w.map((r) => r[0])), Math.max(...w.map((r) => r[1]))] : null; };
export const speed = (u: Unit, i: Item | undefined) => Math.max(0, stat(u, 'spd') - Math.max(0, (i?.wt ?? 0) - stat(u, 'con')));
const BEATS: Partial<Record<Kind, Kind>> = { sword: 'axe', axe: 'lance', lance: 'sword', anima: 'light', light: 'dark', dark: 'anima' };
export function triangle(a?: Item, d?: Item): -1 | 0 | 1 {
  if (!a || !d || a.kind === 'use' || d.kind === 'use' || a.kind === 'key' || d.kind === 'key') return 0;
  const r = BEATS[a.kind] === d.kind ? 1 : BEATS[d.kind] === a.kind ? -1 : 0;
  return (r === 0 ? 0 : !!a.reverse !== !!d.reverse ? (-r as -1 | 1) : r);
}
export const effective = (i: Item | undefined, d: Unit) => !!i?.eff?.some((t) => has(d, t)) || (i?.kind === 'light' && !!d.sworn);

// ------------------------------------------------------------------ bonds: friends near by make each other better
export const pair = (a: string, c: string) => (a < c ? `${a}+${c}` : `${c}+${a}`);
export type Aid = { hit: number; avo: number; crit: number; dodge: number; atk: number; def: number };
export function aid(b: Battle, u: Unit, x = u.x, y = u.y): Aid {
  const a: Aid = { hit: 0, avo: 0, crit: 0, dodge: 0, atk: 0, def: 0 };
  for (const v of b.units) {
    if (v === u || v.hp <= 0 || v.carriedBy || foes(u, v) || dist(v, { x, y }) > 3) continue;
    const r = b.ranks[pair(u.id, v.id)] ?? 0;
    if (r) { a.hit += 5 * r; a.avo += 5 * r; a.crit += 3 * r; a.dodge += 4 * r; if (r >= 2) a.atk += r - 1; if (r >= 2) a.def += r - 1; }
    // whoever stands near the banner fights better
    if (v.lead && v.side === u.side && dist(v, { x, y }) <= 2) { a.hit += 10; a.avo += 5; }
  }
  return a;
}

export type Odds = { dmg: number; hit: number; crit: number; times: number; can: boolean; tri: -1 | 0 | 1; eff: boolean; as: number; weapon?: Carried };
export type Forecast = { a: Odds; d: Odds; dist: number };
function odds(b: Battle, u: Unit, w: Carried | undefined, v: Unit, vw: Carried | undefined, d: number, ux: number, uy: number): Odds {
  const i = w && item(w), vi = vw && item(vw), can = !!i && inRange(i, d), tri = triangle(i, vi), eff = effective(i, v), as = speed(u, i), vas = speed(v, vi);
  if (!i || !can) return { dmg: 0, hit: 0, crit: 0, times: 0, can: false, tri: 0, eff: false, as, weapon: w };
  const at = { x: ux, y: uy }, h = aid(b, u, at.x, at.y), g = aid(b, v), t = has(v, 'fly') ? { def: 0, avo: 0 } : terrain(b, v.x, v.y);
  const near = !!i.magic && !(i.kind === 'sword' && d === 1), wrank = i.kind !== 'use' && i.kind !== 'key' && rankOf(u.wexp[i.kind] ?? 0) === 'S';
  const atk = stat(u, 'pow') + (i.mt! + tri) * (eff ? 3 : 1) + h.atk, def = (near ? stat(v, 'res') : stat(v, 'def')) + t.def + g.def;
  const hit = i.hit! + stat(u, 'skl') * 2 + Math.floor(stat(u, 'lck') / 2) + tri * 15 + h.hit + (wrank ? 5 : 0), avo = vas * 2 + stat(v, 'lck') + t.avo + g.avo;
  const crit = i.crit! + Math.floor(stat(u, 'skl') / 2) + (cls(u).crit ?? 0) + h.crit + (wrank ? 5 : 0) - stat(v, 'lck') - g.dodge;
  const asleep = v.status?.some((s) => s.kind === 'sleep');
  return { dmg: Math.max(0, atk - def), hit: asleep ? 100 : Math.min(100, Math.max(0, hit - avo)), crit: Math.min(100, Math.max(0, crit)), times: (as - vas >= 4 ? 2 : 1) * (i.brave ? 2 : 1), can, tri, eff, as, weapon: w };
}
/** what a fight would look like, from a given tile */
export function forecast(b: Battle, a: Unit, w: Carried, d: Unit, x = a.x, y = a.y): Forecast {
  const n = dist({ x, y }, d), dw = d.status?.some((s) => s.kind === 'sleep') ? undefined : armed(d) && inRange(item(armed(d)!), n) ? armed(d) : weapons(d).find((c) => inRange(item(c), n)) && d.side === 'enemy' ? weapons(d).find((c) => inRange(item(c), n)) : armed(d);
  const A = odds(b, a, w, d, dw, n, x, y);
  // the defender's own ground counts for them, the attacker's for the attacker
  const px = a.x, py = a.y; a.x = x; a.y = y;
  const D = odds(b, d, dw, a, w, n, d.x, d.y);
  a.x = px; a.y = py;
  return { a: A, d: D, dist: n };
}

export type Blow = { by: 'a' | 'd'; hit: boolean; crit: boolean; dmg: number; hpA: number; hpD: number; broke?: string; heal?: number };
export type LevelUp = { id: string; level: number; gains: Partial<Record<Stat, number>> };
export type Fight = { a: string; d: string; blows: Blow[]; exp: { id: string; n: number }[]; ups: LevelUp[]; dead: string[]; far: boolean; dist: number; wa?: string; wd?: string; hpA0: number; hpD0: number; ranks: { id: string; kind: Kind; rank: string }[]; drop?: { to: string; item: string } };

/** two dice averaged: what is likely gets likelier, as in the old games */
const lands = (b: Battle, chance: number) => (roll(b) + roll(b)) / 2 < chance;
function wear(b: Battle, u: Unit, c: Carried): string | undefined {
  void b;
  if (--c.uses > 0) return;
  u.items.splice(u.items.indexOf(c), 1);
  return item(c).name;
}
export function train(u: Unit, kind: Kind, n: number): string | undefined {
  const was = u.wexp[kind] ?? 0, before = rankOf(was);
  u.wexp[kind] = Math.min(251, was + n);
  const now = rankOf(u.wexp[kind]!);
  return now !== before ? now! : undefined;
}

export function fight(b: Battle, a: Unit, w: Carried, d: Unit): Fight {
  const f = forecast(b, a, w, d), out: Fight = { a: a.id, d: d.id, blows: [], exp: [], ups: [], dead: [], far: f.dist > 1, dist: f.dist, wa: w.id, wd: f.d.can ? f.d.weapon!.id : armed(d)?.id, hpA0: a.hp, hpD0: d.hp, ranks: [] };
  const dw = f.d.can ? f.d.weapon : undefined;
  if (dw && d.items[0] !== dw) { d.items.splice(d.items.indexOf(dw), 1); d.items.unshift(dw); }
  a.items.splice(a.items.indexOf(w), 1); a.items.unshift(w);
  const order: ('a' | 'd')[] = ['a'], brave = (o: Odds) => !!o.weapon && !!item(o.weapon).brave;
  if (brave(f.a)) order.push('a');
  if (f.d.can) { order.push('d'); if (brave(f.d)) order.push('d'); }
  if (f.a.times >= 2 && (!brave(f.a) || f.a.times === 4)) { order.push('a'); if (brave(f.a)) order.push('a'); }
  else if (f.d.can && f.d.times >= 2 && (!brave(f.d) || f.d.times === 4)) { order.push('d'); if (brave(f.d)) order.push('d'); }
  let dealtA = 0, dealtD = 0, broken: Record<string, boolean> = {};
  const learned: Record<string, number> = {};
  for (const by of order) {
    if (a.hp <= 0 || d.hp <= 0 || broken[by]) continue;
    const [u, v, o] = by === 'a' ? [a, d, f.a] : [d, a, f.d], i = item(o.weapon!), hit = lands(b, o.hit), crit = hit && roll(b) < o.crit, dmg = hit ? Math.min(v.hp, o.dmg * (crit ? 3 : 1)) : 0;
    const blow: Blow = { by, hit, crit, dmg: hit ? o.dmg * (crit ? 3 : 1) : 0, hpA: 0, hpD: 0 };
    v.hp -= dmg;
    if (i.drain && dmg) { blow.heal = Math.min(dmg, u.stats.hp - u.hp); u.hp += blow.heal; }
    if (i.poison && dmg && v.hp > 0) (v.status ??= []).push({ kind: 'poison', turns: 4 });
    if (by === 'a') dealtA += dmg; else dealtD += dmg;
    // a weapon only wears out when it hits, magic always
    if (hit || i.magic) { const x = wear(b, u, o.weapon!); if (x) { blow.broke = x; broken[by] = true; } if (hit) learned[u.id] = (learned[u.id] ?? 0) + (i.wexp ?? 1); }
    blow.hpA = a.hp; blow.hpD = d.hp;
    out.blows.push(blow);
  }
  a.fights = (a.fights ?? 0) + 1; d.fights = (d.fights ?? 0) + 1;
  for (const [u, v, dealt, x] of [[a, d, dealtA, w], [d, a, dealtD, dw]] as const) {
    if (u.hp <= 0) continue;
    const kind = x ? item(x).kind : undefined;
    if (kind && kind !== 'use' && kind !== 'key' && learned[u.id]) { const r = train(u, kind, learned[u.id]!); if (r) out.ranks.push({ id: u.id, kind, rank: r }); }
    if (v.hp <= 0) u.wins = (u.wins ?? 0) + 1;
    if (u.side !== 'player') continue;
    const n = x ? expFor(u, v, dealt > 0, v.hp <= 0) : 0;
    if (n) { out.exp.push({ id: u.id, n }); const up = gain(b, u, n); if (up) out.ups.push(up); }
  }
  for (const u of [a, d]) if (u.hp <= 0) {
    out.dead.push(u.id);
    const by = u === a ? d : a, loot = u.items.find((c) => c.drop);
    if (loot && by.side === 'player') { const c = { id: loot.id, uses: loot.uses }; if (by.items.length < 5) by.items.push(c); else b.convoy.push(c); out.drop = { to: by.id, item: loot.id }; }
    fell(b, u);
  }
  if (a.side === 'player' && d.side !== 'player') for (const v of b.units) if (v !== a && v.side === 'player' && v.hp > 0 && !v.carriedBy && dist(v, a) <= 1) grow(b, a.id, v.id, 1);
  return out;
}
export function fell(b: Battle, u: Unit) {
  if (u.carries) { const c = byId(b, u.carries); if (c) { c.carriedBy = undefined; c.x = u.x; c.y = u.y; } u.carries = undefined; }
  b.gone.push(u.id);
}

const tierUp = (u: Unit) => (cls(u).tier === 2 ? 20 : 0);
export function expFor(u: Unit, v: Unit, hurt: boolean, killed: boolean): number {
  if (!hurt && !killed) return 1;
  const p = cls(u).power, base = Math.max(1, Math.floor((36 + (v.level + tierUp(v)) - (u.level + tierUp(u))) / p));
  if (!killed) return Math.min(100, base);
  const q = cls(v).power, score = v.level * q + (cls(v).tier === 2 ? 60 : 0) - (u.level * p + (cls(u).tier === 2 ? 60 : 0));
  return Math.min(100, Math.max(1, base + Math.max(0, score + 34) + (v.boss ? 40 : 0) + (cls(v).steal ? 20 : 0)));
}
/** adds experience; a level gained says what grew */
export function gain(b: Battle, u: Unit, n: number): LevelUp | undefined {
  if (u.level >= 20) { u.exp = 0; return; }
  u.exp += n;
  if (u.exp < 100) return;
  u.exp -= 100; u.level++;
  if (u.level >= 20) u.exp = 0;
  const g: LevelUp = { id: u.id, level: u.level, gains: {} }, cap = cls(u).cap, G = u.grow ?? cls(u).grow;
  const tryAll = () => { for (const s of STATS) { let p = G[s], up = 0; while (p > 100) { up++; p -= 100; } if (roll(b) < p) up++; up = Math.min(up, cap[s] - u.stats[s] - (g.gains[s] ?? 0)); if (up > 0) g.gains[s] = (g.gains[s] ?? 0) + up; } };
  tryAll();
  // a level that gave nothing at all is rolled once more, then one thing grows for sure
  if (Object.keys(g.gains).length < 2) tryAll();
  if (!Object.keys(g.gains).length) { const s = [...STATS].filter((q) => u.stats[q] < cap[q]).sort((x, y) => G[y] - G[x])[0]; if (s) g.gains[s] = 1; }
  for (const s of STATS) if (g.gains[s]) { u.stats[s] += g.gains[s]!; if (s === 'hp') u.hp += g.gains[s]!; }
  return g;
}
export function promote(u: Unit, to: string): Partial<Stats> {
  const c = CLASSES[to]!, g = c.gain!, out: Partial<Stats> = {};
  for (const s of STATS) { const n = Math.min(g[s], c.cap[s] - u.stats[s]); if (n > 0) { u.stats[s] += n; out[s] = n; } }
  u.hp += out.hp ?? 0;
  u.cls = to; u.level = 1; u.exp = 0;
  for (const [k, n] of Object.entries(c.kinds) as [Kind, number][]) u.wexp[k] = Math.max(u.wexp[k] ?? 0, 0) + (u.wexp[k] ? 40 : n >= 71 ? 71 : n);
  return out;
}
export const grow = (b: Battle, a: string, c: string, n: number) => { const k = pair(a, c); b.bonds[k] = (b.bonds[k] ?? 0) + n; };

// ------------------------------------------------------------------ helping and other deeds
export function heals(b: Battle, u: Unit, c: Carried, v: Unit): { n: number; exp: number; up?: LevelUp; rank?: string; broke?: string } {
  const i = item(c), before = v.hp;
  if (i.staff === 'heal' || i.staff === 'mend' || i.staff === 'physic') v.hp = Math.min(v.stats.hp, v.hp + i.heal! + stat(u, 'pow'));
  if (i.staff === 'cure') v.status = v.status?.filter((s) => s.kind === 'ward');
  if (i.staff === 'barrier') v.status = [...(v.status ?? []).filter((s) => s.kind !== 'ward'), { kind: 'ward', turns: 7 }];
  const rank = train(u, 'staff', i.wexp ?? 2), broke = wear(b, u, c), exp = u.side === 'player' ? Math.min(100, 10 + Math.floor(i.price / i.uses / 20) + (cls(u).tier === 1 ? 1 : 0)) : 0;
  grow(b, u.id, v.id, 2);
  return { n: v.hp - before, exp, up: exp ? gain(b, u, exp) : undefined, rank, broke };
}
export const canHelp = (c: Carried, v: Unit) => { const i = item(c); return i.staff === 'cure' ? !!v.status?.some((s) => s.kind !== 'ward') : i.staff === 'barrier' ? !v.status?.some((s) => s.kind === 'ward' && s.turns > 4) : v.hp < v.stats.hp; };
export const canDrink = (u: Unit, i: Item) => i.kind === 'use' && canUse(u, i) && (i.use === 'heal' ? u.hp < u.stats.hp : i.use === 'cure' ? !!u.status?.some((s) => s.kind === 'poison') : i.use === 'boost' ? true : i.use === 'promote' ? cls(u).tier === 1 && u.level >= 10 && !!cls(u).to?.length && !u.lead : false);
export function drink(b: Battle, u: Unit, c: Carried): { hp: number; stat?: string; n?: number } {
  const i = item(c), was = u.hp; let r: { hp: number; stat?: string; n?: number } = { hp: 0 };
  if (i.use === 'heal') u.hp = Math.min(u.stats.hp, u.hp + i.amount!);
  if (i.use === 'cure') u.status = u.status?.filter((s) => s.kind !== 'poison');
  if (i.use === 'boost') { if (i.stat === 'mov') u.mov = (u.mov ?? 0) + i.amount!; else { const s = i.stat as Stat; u.stats[s] = Math.min(cls(u).cap[s], u.stats[s] + i.amount!); if (s === 'hp') u.hp += i.amount!; } r = { hp: 0, stat: i.stat, n: i.amount }; }
  r.hp = u.hp - was;
  if (i.use !== 'promote') wear(b, u, c); else wear(b, u, c);
  return r;
}
/** how heavy a person somebody can carry */
export const strength = (u: Unit) => (cls(u).traits?.some((t) => t === 'horse' || t === 'fly') ? 25 - u.stats.con : u.stats.con - 1);
export const canRescue = (u: Unit, v: Unit) => u !== v && !u.carries && !v.carries && !v.carriedBy && !foes(u, v) && strength(u) >= v.stats.con;
export function rescue(u: Unit, v: Unit) { u.carries = v.id; v.carriedBy = u.id; v.x = u.x; v.y = u.y; }
export function drop(b: Battle, u: Unit, x: number, y: number) { const v = byId(b, u.carries!)!; u.carries = undefined; v.carriedBy = undefined; v.x = x; v.y = y; v.done = true; return v; }
export const canSteal = (u: Unit, v: Unit) => !!cls(u).steal && foes(u, v) && stat(u, 'spd') >= stat(v, 'spd') && u.items.length < 5 && v.items.some((c) => !isWeapon(item(c)) && item(c).kind !== 'staff');

// ------------------------------------------------------------------ turns
export type Dawn = { id: string; heal?: number; hurt?: number }[];
/** a side's turn begins: forts heal, poison bites, sleepers wake */
export function begin(b: Battle, side: Side): Dawn {
  const out: Dawn = [];
  b.phase = side;
  for (const u of b.units) {
    if (u.side !== side || u.hp <= 0) continue;
    u.done = false; u.spent = 0;
    const t = terrain(b, u.x, u.y);
    if (t.heal && u.hp < u.stats.hp && !u.carriedBy) { const n = Math.min(u.stats.hp - u.hp, Math.max(1, Math.floor((u.stats.hp * t.heal) / 100))); u.hp += n; out.push({ id: u.id, heal: n }); }
    if (u.status) {
      if (u.status.some((s) => s.kind === 'poison')) { const n = Math.min(u.hp - 1, 1 + roll(b, 3)); if (n > 0) { u.hp -= n; out.push({ id: u.id, hurt: n }); } }
      for (const s of u.status) s.turns--;
      if (u.status.some((s) => s.kind === 'sleep' && s.turns > 0)) u.done = true;
      u.status = u.status.filter((s) => s.turns > 0);
    }
    if (u.carriedBy) u.done = true;
  }
  return out;
}
/** at the end of the player's turn, those who stand side by side come to know each other */
export function endTurn(b: Battle) {
  const p = b.units.filter((u) => u.side === 'player' && u.hp > 0);
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[i]!.carriedBy === p[j]!.id || p[j]!.carriedBy === p[i]!.id || (!p[i]!.carriedBy && !p[j]!.carriedBy && dist(p[i]!, p[j]!) <= 1)) grow(b, p[i]!.id, p[j]!.id, 1);
}
export function verdict(b: Battle): 'won' | 'lost' | undefined {
  if (b.units.some((u) => u.lead && u.hp <= 0) || b.flags.lost) return 'lost';
  const g = b.goal, foesLeft = b.units.filter((u) => u.side === 'enemy' && u.hp > 0);
  if (g.kind === 'rout' && !foesLeft.length && !b.flags.more) return 'won';
  if (g.kind === 'boss' && !foesLeft.some((u) => u.boss)) return 'won';
  if (g.kind === 'hold' && (b.turn > g.turns || (!foesLeft.length && !b.flags.more))) return 'won';
  if (b.flags.seized || b.flags.escaped) return 'won';
  return;
}
