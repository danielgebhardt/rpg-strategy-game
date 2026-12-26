/** The company between battles: levels, classes, gear, and turning all that into someone who can stand on a battlefield. */
import { CAST } from '../data/cast';
import { CLASSES, PROMOTE_AT, type Klass } from '../data/classes';
import { FOES } from '../data/foes';
import { GEARS, HEAVY, type Gear } from '../data/items';
import { REACTIONS } from '../data/perks';
import type { Dir, Side, Unit, WeaponKind } from './types';

export interface Hero {
  id: string;
  klass: string;
  level: number;
  xp: number;
  talents: string[];
  gear: { weapon?: string; armor?: string; charm?: string };
  /** too badly wounded ever to fight again (only when the game was started with lasting losses) */
  lost?: boolean;
  /** counted for the last page */
  felled: number;
  battles: number;
}

export const XP_LEVEL = 100;
export const newHero = (id: string, level = 1): Hero => {
  const p = CAST[id];
  return { id, klass: p.klass, level, xp: 0, talents: [], gear: { weapon: p.weapon, armor: p.armor }, felled: 0, battles: 0 };
};

const REACH: Partial<Record<WeaponKind, [number, number]>> = { bow: [2, 5], spear: [1, 2] };
const g = (v: readonly [number, number], lv: number) => v[0] + v[1] * (lv - 1);

export interface Sheet {
  mhp: number;
  mmp: number;
  atk: number;
  mag: number;
  def: number;
  res: number;
  spd: number;
  move: number;
  jump: number;
  eva: number;
  skills: string[];
  perks: string[];
  reaction?: string;
  weapon: WeaponKind;
}
/** Everything about a hero as they stand, or as they would be with other gear or another class. */
export function sheet(h: Hero, o: { gear?: Hero['gear']; klass?: string; level?: number } = {}): Sheet {
  const k: Klass = CLASSES[o.klass ?? h.klass];
  const p = CAST[h.id];
  const lv = o.level ?? h.level;
  const gear = o.gear ?? h.gear;
  const worn = [gear.weapon, gear.armor, gear.charm].map((id) => (id ? GEARS[id] : undefined)).filter((x): x is Gear => !!x);
  const sum = (f: 'atk' | 'mag' | 'def' | 'res' | 'hp' | 'spd' | 'move' | 'jump' | 'eva') => worn.reduce((a, q) => a + (q[f] ?? 0), 0) + (k.bonus?.[f] ?? 0) + (f in (p.tweak ?? {}) ? (p.tweak as Record<string, number>)[f] : 0);
  const chosen = h.talents.filter((t) => !REACTIONS.has(t));
  return {
    mhp: Math.round(g(k.hp, lv) + sum('hp')), mmp: Math.round(g(k.mp, lv) + (k.bonus?.mp ?? 0)), atk: Math.round(g(k.atk, lv) + sum('atk')), mag: Math.round(g(k.mag, lv) + sum('mag')),
    def: Math.round(g(k.def, lv) + sum('def')), res: Math.round(g(k.res, lv) + sum('res')), spd: Math.round((g(k.spd, lv) + sum('spd')) * 10) / 10,
    move: k.move + sum('move'), jump: k.jump + sum('jump'), eva: k.eva + sum('eva'),
    skills: k.skills.filter(([at]) => at <= lv).map(([, id]) => id),
    perks: [...new Set([...k.perks, p.own, ...chosen, ...worn.flatMap((q) => q.perks ?? [])])],
    reaction: h.talents.find((t) => REACTIONS.has(t)) ?? k.reaction,
    weapon: k.weapon,
  };
}

export function heroUnit(h: Hero, x: number, y: number, dir: Dir, side: Side = 'hero'): Unit {
  const s = sheet(h);
  const p = CAST[h.id];
  return { ...s, id: h.id, name: p.name, side, level: h.level, kind: h.klass, look: lookOf(h), portrait: h.id, x, y, dir, hp: s.mhp, mp: s.mmp, ct: 0, reach: reachOf(s), st: [] };
}
/** How far a plain attack goes. */
export const reachOf = (s: Sheet): [number, number] => {
  const [lo, hi] = REACH[s.weapon] ?? [1, 1];
  return [s.perks.includes('quickdraw') ? 1 : lo, s.perks.includes('longhaft') ? Math.max(2, hi) : hi];
};
/** People are drawn as themselves until they are promoted, and then a little grander. */
export const lookOf = (h: Hero) => (CLASSES[h.klass].from ? `${h.id}:${h.klass}` : h.id);

export function foeUnit(kind: string, id: string, level: number, x: number, y: number, dir: Dir, side: Side = 'foe', ease = 1): Unit {
  const e = FOES[kind];
  const n = (v: readonly [number, number] | undefined) => (v ? Math.round(g(v, level)) : 0);
  // the company grows by gear and talents as well as by levels, so foes make up for it from level 6 on
  const more = side === 'foe' && !e.thing ? Math.max(0, level - 5) : 0;
  const hp = Math.round(n(e.hp) * (1 + (e.boss ? 0.02 : 0.065) * more) * (e.thing ? 1 : ease));
  const hard = (1 + 0.032 * more + 0.05 * Math.min(4, more)) * ease;
  return {
    id, name: e.name, side, level, kind, look: e.look, portrait: e.portrait, x, y, dir, hp, mhp: hp, mp: e.mp ?? 0, mmp: e.mp ?? 0, ct: 0,
    atk: Math.round(n(e.atk) * hard), mag: Math.round(n(e.mag) * hard), def: n(e.def), res: n(e.res), spd: e.spd ? Math.round((e.spd + level * 0.08) * 10) / 10 : 0, move: e.move, jump: e.jump, eva: e.eva,
    weapon: e.weapon, reach: e.reach ?? REACH[e.weapon] ?? [1, 1], skills: [...e.skills], reaction: e.reaction, perks: [...(e.perks ?? [])], st: [], ai: e.ai, boss: e.boss, heavy: e.heavy, thing: e.thing, aff: e.aff,
    worth: { xp: 0, gold: e.thing || side !== 'foe' ? 0 : Math.round((e.gold ?? 0) * (1 + level * 0.12)), drop: e.drop },
  };
}

// ------------------------------------------------------------------ growing

/** Adds XP. Returns the levels gained. */
export function gain(h: Hero, xp: number, cap = 40): number {
  let n = 0;
  h.xp += Math.max(0, Math.round(xp));
  while (h.xp >= XP_LEVEL && h.level < cap) {
    h.xp -= XP_LEVEL;
    h.level++;
    n++;
  }
  if (h.level >= cap) h.xp = Math.min(h.xp, XP_LEVEL - 1);
  return n;
}
/** Lifts somebody who has fallen behind to a level. Returns the levels gained. */
export function catchUp(h: Hero, level: number): number {
  const n = Math.max(0, Math.min(40, level) - h.level);
  if (n) (h.level += n), (h.xp = 0);
  return n;
}
/** How far those who stay behind may fall back. */
export const BEHIND = 2;
/** The level of a company as a whole. */
export const meanLevel = (party: Hero[]) => {
  const up = party.filter((p) => !p.lost);
  return Math.round(up.reduce((a, p) => a + p.level, 0) / Math.max(1, up.length));
};
export const canPromote = (h: Hero) => h.level >= PROMOTE_AT && !!CLASSES[h.klass].into;
/** Choices waiting: talents at levels already reached. */
export function openTalent(h: Hero): [string, string] | null {
  const t = CLASSES[h.klass].talents.filter(([at]) => at <= h.level)[h.talents.length];
  return t ? [t[1], t[2]] : null;
}
export const canWear = (h: Hero, it: Gear) => (it.slot === 'weapon' ? it.kind === CLASSES[h.klass].weapon : it.slot === 'armor' ? it.weight !== 'heavy' || HEAVY.has(CLASSES[h.klass].from ?? h.klass) : true);
