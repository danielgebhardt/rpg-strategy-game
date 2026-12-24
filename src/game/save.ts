/** The campaign as it is kept: who is in the company, what they own and how far the story has come. Four places to keep it: the autosave, and three the player fills. */
import { CAST } from '../data/cast';
import { CLASSES } from '../data/classes';
import { GEARS, THINGS } from '../data/items';
import type { Battle } from '../rules/types';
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
  /** a battle in the middle */
  fight?: { id: string; b: Battle; book: Entry[] };
}
export const SLOTS = ['auto', '1', '2', '3'] as const;
export type Slot = (typeof SLOTS)[number];
const key = (s: Slot) => `ninthbridge.save.${s}.v1`;

export function newGame(lasting: boolean): Game {
  return { v: 1, born: Date.now(), saved: Date.now(), played: 0, lasting, party: ['joss', 'dunstan', 'petra'].map((id) => newHero(id)), bag: { salve: 3 }, gold: 150, flags: [], step: 0, done: {}, strikes: 0 };
}

/** Reads a save and puts right whatever is wrong with it. Null if there is nothing to be done with it. */
export function mend(x: unknown): Game | null {
  if (!x || typeof x !== 'object') return null;
  const g = x as Partial<Game>;
  if (g.v !== 1 || !Array.isArray(g.party)) return null;
  const num = (n: unknown, or: number) => (typeof n === 'number' && Number.isFinite(n) ? n : or);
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
  const fight = g.fight && typeof g.fight.id === 'string' && g.fight.b?.units?.length && Array.isArray(g.fight.book) ? g.fight : undefined;
  return {
    v: 1, born: num(g.born, 0), saved: num(g.saved, 0), played: num(g.played, 0), lasting: !!g.lasting, party, bag, gold: Math.max(0, Math.round(num(g.gold, 0))),
    flags: Array.isArray(g.flags) ? [...new Set(g.flags.filter((f) => typeof f === 'string'))] : [], step: Math.max(0, Math.round(num(g.step, 0))), done: g.done && typeof g.done === 'object' ? g.done : {}, strikes: Math.max(0, num(g.strikes, 0)), fight,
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
/** False if the browser wouldn't have it. */
export function write(s: Slot, g: Game): boolean {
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
