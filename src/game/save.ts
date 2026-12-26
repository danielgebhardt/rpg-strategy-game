/** The campaign as it is kept: who is in the company, what they own and how far the story has come. Four places to keep it: the autosave, and three the player fills. */
import { CAST } from '../data/cast';
import { CLASSES } from '../data/classes';
import { GEARS, THINGS } from '../data/items';
import { SKILLS } from '../data/skills';
import type { Battle, Unit } from '../rules/types';
import { newHero, type Hero } from '../rules/party';
import type { Entry } from './fight';

export interface Game {
  v: 1;
  /** when it was begun: tells two games apart */
  born: number;
  saved: number;
  /** ms played */
  played: number;
  /** those who fall don't come back: chosen at the start, for good */
  lasting: boolean;
  party: Hero[];
  /** things to use, and gear nobody wears */
  bag: Record<string, number>;
  gold: number;
  flags: string[];
  /** where the story stands: an index into ROUTE */
  step: number;
  /** battles won: what was managed in them */
  done: Record<string, { deeds: string[]; rounds: number }>;
  /** lines struck out, all told. The story asks for this later. */
  strikes: number;
  /** the last things people said, one list for each time they talked */
  said: Said[];
  /** a battle in the middle */
  fight?: { id: string; b: Battle; book: Entry[] };
  /** a battle was being fought, but what was kept of it can't be played: its id. Never written down. */
  broken?: string;
}
/** one talk: who said what, by the name that was shown ('' = told, not said) */
export type Said = [name: string, text: string][];
export const SLOTS = ['auto', '1', '2', '3'] as const;
export type Slot = (typeof SLOTS)[number];
const key = (s: Slot) => `ninthbridge.save.${s}.v1`;

export function newGame(lasting: boolean): Game {
  return { v: 1, born: Date.now(), saved: Date.now(), played: 0, lasting, party: ['joss', 'dunstan', 'petra'].map((id) => newHero(id)), bag: { salve: 3 }, gold: 150, flags: [], step: 0, done: {}, strikes: 0, said: [] };
}

const num = (n: unknown, or: number) => (typeof n === 'number' && Number.isFinite(n) ? n : or);
const list = <T,>(x: T[] | undefined, ok: (q: T) => boolean = () => true) => (Array.isArray(x) ? x.filter((q) => q !== null && q !== undefined && ok(q)) : []);
const dict = <T extends object>(x: T | undefined): T => (x && typeof x === 'object' && !Array.isArray(x) ? x : ({} as T));
/** A battle in the middle, as the rules expect one: fills in what an older version didn't write down. Null if it can't be played any more. */
export function mendBattle(x: unknown): Battle | null {
  const b = x as Battle;
  const f = b?.field;
  if (!f || !(f.w > 0) || !(f.h > 0) || [f.z, f.t, f.o].some((a) => !Array.isArray(a) || a.length !== f.w * f.h)) return null;
  f.marks = dict(f.marks);
  f.fx = dict(f.fx);
  b.units = list(b.units, (u) => typeof u.id === 'string' && [u.x, u.y, u.hp, u.mhp, u.atk, u.mag, u.def, u.res, u.spd, u.move].every(Number.isFinite) && typeof u.look === 'string');
  for (const u of b.units as Unit[]) {
    u.st = list(u.st, (q) => typeof q.id === 'string');
    u.perks = list(u.perks);
    u.skills = list(u.skills, (k) => !!SKILLS[k]);
    if (u.shown) u.shown = list(u.shown, (k) => !!SKILLS[k]);
    u.reach = Array.isArray(u.reach) && u.reach.length === 2 ? u.reach : [1, 1];
    u.name = typeof u.name === 'string' ? u.name : '';
    for (const [k, or] of [['ct', 0], ['mp', 0], ['mmp', 0], ['jump', 2], ['eva', 0], ['level', 1], ['dir', 2]] as const) (u[k] as number) = num(u[k], or);
  }
  if (!Array.isArray(b.goals) || !b.goals.length || !b.units.some((u) => u.side === 'hero' && (u.hp > 0 || b.over))) return null;
  b.losses = list(b.losses);
  b.pending = list(b.pending, (p) => !!SKILLS[p.skill] && b.units.some((u) => u.id === p.by));
  b.flags = list(b.flags);
  b.drops = list(b.drops);
  for (const k of ['tally', 'bag', 'xp'] as const) b[k] = dict(b[k]);
  for (const [k, or] of [['now', 0], ['turn', 0], ['rng', 1], ['strikes', 0], ['gold', 0], ['n', 1000]] as const) b[k] = num(b[k], or);
  b.round = num(b.round, Math.floor(b.now / 10) + 1);
  if (b.active && !b.units.some((u) => u.id === b.active && u.hp > 0)) b.active = null;
  b.active ??= null;
  b.from ??= null;
  b.over ??= null;
  if (!b.active) b.moved = b.acted = false;
  delete b.sure;
  return b;
}

/** Reads a save and puts right whatever is wrong with it. Null if there is nothing to be done with it. */
export function mend(x: unknown): Game | null {
  if (!x || typeof x !== 'object') return null;
  const g = x as Partial<Game>;
  if (g.v !== 1 || !Array.isArray(g.party)) return null;
  const party: Hero[] = [];
  for (const h of g.party as Partial<Hero>[]) {
    if (!h || typeof h.id !== 'string' || !CAST[h.id] || party.some((p) => p.id === h.id)) continue;
    const fresh = newHero(h.id);
    const base = CAST[h.id].klass;
    const klass = typeof h.klass === 'string' && (h.klass === base || CLASSES[h.klass]?.from === base) ? h.klass : base;
    const gear = { ...(h.gear ?? {}) } as Hero['gear'];
    for (const s of ['weapon', 'armor', 'charm'] as const) if (gear[s] && GEARS[gear[s]!]?.slot !== s) delete gear[s];
    party.push({ ...fresh, klass, level: Math.min(99, Math.max(1, Math.round(num(h.level, 1)))), xp: Math.min(99, Math.max(0, num(h.xp, 0))), talents: Array.isArray(h.talents) ? h.talents.filter((t) => typeof t === 'string') : [], gear, lost: !!h.lost, felled: num(h.felled, 0), battles: num(h.battles, 0) });
  }
  if (!party.some((p) => p.id === 'joss')) return null;
  const bag: Record<string, number> = {};
  for (const [k, n] of Object.entries(g.bag ?? {})) if ((GEARS[k] || THINGS[k]) && num(n, 0) > 0) bag[k] = Math.floor(num(n, 0));
  const b = g.fight && mendBattle(g.fight.b);
  const fight = b && typeof g.fight!.id === 'string' ? { id: g.fight!.id, b, book: list(g.fight!.book, (e) => Array.isArray(e.lines)) } : undefined;
  const broken = g.fight && !fight ? String(g.fight.id ?? '') : undefined;
  return {
    v: 1, born: num(g.born, 0), saved: num(g.saved, 0), played: num(g.played, 0), lasting: !!g.lasting, party, bag, gold: Math.max(0, Math.round(num(g.gold, 0))),
    flags: Array.isArray(g.flags) ? [...new Set(g.flags.filter((f) => typeof f === 'string'))] : [], step: Math.max(0, Math.round(num(g.step, 0))), done: g.done && typeof g.done === 'object' ? g.done : {}, strikes: Math.max(0, num(g.strikes, 0)),
    said: list(g.said, (t) => Array.isArray(t) && t.length > 0 && t.every((l) => Array.isArray(l) && typeof l[0] === 'string' && typeof l[1] === 'string')), fight, ...(broken !== undefined ? { broken } : {}),
  };
}
export function read(s: Slot): Game | null {
  try {
    const t = localStorage.getItem(key(s));
    return t ? mend(JSON.parse(t)) : null;
  } catch {
    return null;
  }
}
/** Something is kept here, but it can't be read. */
export function damaged(s: Slot): boolean {
  try {
    return !!localStorage.getItem(key(s)) && !read(s);
  } catch {
    return false;
  }
}
const seen = new Set<Slot>();
/** Puts a save that can't be read aside before it is written over, so that it isn't lost for good. */
function putAside(s: Slot) {
  if (seen.has(s)) return;
  seen.add(s);
  try {
    if (damaged(s)) localStorage.setItem(`ninthbridge.damaged.${s}.v1`, localStorage.getItem(key(s))!);
  } catch {
    /* no room for it */
  }
}
/** False if the browser wouldn't have it. */
export function write(s: Slot, g: Game): boolean {
  putAside(s);
  g.saved = Date.now();
  try {
    localStorage.setItem(key(s), JSON.stringify(g));
    return true;
  } catch {
    // too big with every turn of a battle in it: the last few will do
    if (g.fight && g.fight.book.length) {
      const slim = { ...g, fight: { ...g.fight, book: g.fight.book.map((e, i) => (i < g.fight!.book.length - 8 ? { ...e, snap: undefined } : e)) } };
      try {
        localStorage.setItem(key(s), JSON.stringify(slim));
        return true;
      } catch {
        /* no room at all */
      }
    }
    return false;
  }
}
/** Is there a save of the player's own that is as far along as this game? (Loading one takes a moment, which doesn't count.) */
export const keptByHand = (g: Game, own: (Game | null)[] = SLOTS.filter((s) => s !== 'auto').map(read)) => own.some((q) => q?.born === g.born && q.played >= g.played - 5000);
export const latest = (): { slot: Slot; g: Game } | null =>
  SLOTS.map((slot) => ({ slot, g: read(slot) })).filter((q): q is { slot: Slot; g: Game } => !!q.g).sort((a, b) => b.g.saved - a.g.saved)[0] ?? null;

export const has = (g: Game, f: string) => g.flags.includes(f);
export const flag = (g: Game, f: string) => void (g.flags.includes(f) || g.flags.push(f));
export function give(g: Game, id: string, n = 1) {
  g.bag[id] = (g.bag[id] ?? 0) + n;
  if (g.bag[id] <= 0) delete g.bag[id];
}
export const clock = (ms: number) => `${Math.floor(ms / 3600000)}:${String(Math.floor(ms / 60000) % 60).padStart(2, '0')}`;
/** How far apart two points of the same game are, in words; null if it is no loss to write one over the other. */
export function apart(old: Game, now: Game): string | null {
  const [a, b] = [old, now].map((g) => Object.keys(g.done).length);
  if (a > b) return `This save is ${a - b === 1 ? 'one battle' : `${a - b} battles`} further on than where you are now.`;
  return b - a > 1 ? `This save is from ${b - a} battles ago.` : null;
}

/** how many lines are kept: about the last scene or two and a battle */
const LINES = 90;
/** Keeps what was said, to be read again later. A talk that is heard once more (a battle begun again, a scene after the page was closed) takes the place of the first time. */
export function hear(g: Pick<Game, 'said'>, t: Said) {
  if (!t.length) return;
  const same = JSON.stringify(t);
  g.said = [...g.said.filter((q) => JSON.stringify(q) !== same), t];
  let n = g.said.reduce((a, q) => a + q.length, 0);
  while (g.said.length > 1 && n > LINES) n -= g.said.shift()!.length;
}
