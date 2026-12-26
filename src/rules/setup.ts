/** A battle as it is written down, and getting from there to one that can be played. Things that happen on the way (`beats`) are data too. */
import { FOES } from '../data/foes';
import { fieldOf, type MapDef } from '../data/fields';
import { act, advance, check, end, giveStatus, move, ROUND, roundOf, shore } from './battle';
import { alive, byId, dist, footing, unitAt } from './grid';
import { foeUnit, heroUnit, newHero, sheet, type Hero } from './party';
import type { AiKind, Battle, Dir, Ev, Goal, Loss, Unit } from './types';

export interface Place {
  foe: string;
  /** a mark (the next free tile of it) or a tile */
  at: string | [number, number];
  /** levels above or below the battle's own */
  lv?: number;
  id?: string;
  dir?: Dir;
  ai?: AiKind;
  /** stands still until someone is this near */
  asleep?: number;
  drop?: string;
  name?: string;
  side?: 'foe' | 'guest';
  /** has only this share of the usual health */
  hp?: number;
}
export interface Line {
  /** a cast id, a unit id, or '' for the narrator */
  who: string;
  text: string;
  /** the face they make */
  mood?: 'plain' | 'happy' | 'sad' | 'angry' | 'shock' | 'shut';
  /** shown instead of the speaker's name */
  as?: string;
  /** In a battle: only said while these are standing (`!averil`: only while she isn't). */
  needs?: string[];
  /** In a battle: what somebody else says when this hero stayed in camp or has fallen. The same words, unless it is given. */
  or?: string;
}
export type When =
  | { round: number }
  /** this one falls */
  | { fell: string }
  /** this many foes have fallen */
  | { felled: number }
  /** this one is at or below a share of its health */
  | { hp: string; below: number }
  /** a hero stands on a mark, or within so many tiles of someone */
  | { enter: string }
  | { near: string; tiles: number; who?: string }
  | { broke: string }
  | { done: string };
export interface Beat {
  id: string;
  when: When;
  say?: Line[];
  /** for `enter`: marks the tiles on the ground until it has happened, with this note */
  shown?: string;
  come?: Place[];
  /** heroes or guests who arrive, by cast id; `lv` is above the company's average */
  join?: { who: string; at: string | [number, number]; dir?: Dir; side?: 'hero' | 'guest' }[];
  goals?: Goal[];
  goalText?: string;
  losses?: Loss[];
  /** takes the place of the battle's own; '' if there is nothing left to lose it by */
  lossText?: string;
  /** whom `goal` foes go for from now on */
  prey?: string;
  wake?: string[];
  /** wins at once */
  win?: boolean;
  leave?: string[];
  /** foes who are on the company's side from now on */
  turn?: string[];
  /** everyone waiting in the wings comes in */
  wings?: boolean;
  music?: string;
}
export interface DeedDef {
  id: string;
  text: string;
  ok: (b: Battle) => boolean;
  gold?: number;
  item?: string;
}
export interface BattleDef {
  id: string;
  name: string;
  chapter: number;
  /** the level it is made for */
  level: number;
  /** foes at this share of their health and strength: under 1 for battles that ask a lot besides the fighting (`easeFor`) */
  ease?: number;
  map: MapDef;
  mood: string;
  music: string;
  /** how many may go, and who has to */
  max: number;
  must?: string[];
  /** not here for this one */
  without?: string[];
  /** which way the company faces */
  dir?: Dir;
  /** one of the company goes in alone; the others who were placed wait in the wings for a beat to call them */
  alone?: string;
  /** people along for this battle only; `lead`: the player gives them their orders */
  guests?: { who: string; at: string | [number, number]; dir?: Dir; level?: number; ai?: AiKind; lead?: boolean }[];
  foes: Place[];
  goals: Goal[];
  goalText: string;
  losses?: Loss[];
  lossText?: string;
  deeds: DeedDef[];
  beats?: Beat[];
  flee?: string;
  prey?: string;
  /** water that comes and goes on the tiles marked `~`; `up`: it starts high */
  tide?: { every: number; up?: boolean };
  /** ground that falls away, a mark at a time, one a round */
  crumble?: { marks: string; from: number };
  gold?: number;
  items?: string[];
  /** said on the way in and after */
  hint?: string;
}

const spot = (b: Battle, p: string | [number, number], u?: Unit): [number, number] => {
  // nobody arrives inside somebody else, in a wall that was raised since, or in open water
  const ok = (x: number, y: number) => !unitAt(b, x, y) && (footing(b.field, x, y, u) || (b.round === 1 && !b.field.fx[y * b.field.w + x]));
  if (typeof p !== 'string') return ok(...p) ? p : (shore(b, p[0], p[1], u) ?? p);
  const all = b.field.marks[p] ?? [];
  const free = all.find(([x, y]) => ok(x, y));
  if (free) return free;
  const [x, y] = all[0] ?? [0, 0];
  return shore(b, x, y, u) ?? [x, y];
};

/** The level a battle is fought at: the one it is made for, a level less for a company that is behind, and half of the levels more that the company is ahead, so that training pays. Fought again, it keeps up with them. */
export const levelFor = (d: BattleDef, party: Hero[], again = false) => {
  const up = party.filter((p) => !p.lost);
  const mean = up.reduce((a, p) => a + p.level, 0) / Math.max(1, up.length);
  if (mean < d.level - 0.5) return Math.max(1, d.level - 1);
  const ahead = Math.max(0, Math.round(mean) - d.level);
  return d.level + (again ? ahead : Math.floor(ahead / 2));
};

/** How strong foes are: the battle's own share, and less against a company that has lost people for good and can't fill its places any more: two of three meet foes at about three quarters of their health and strength. */
export const easeFor = (d: BattleDef, party: Hero[]) => {
  const full = Math.min(d.max, party.length);
  return (d.ease ?? 1) * Math.min(1, party.filter((p) => !p.lost).length / Math.max(1, full)) ** 0.75;
};

export function place(b: Battle, d: { level: number; ease?: number }, p: Place): string {
  const id = p.id ?? `${p.foe}${b.n++}`;
  const u = foeUnit(p.foe, id, Math.max(1, d.level + (p.lv ?? 0)), -1, -1, p.dir ?? 2, p.side ?? 'foe', p.side && p.side !== 'foe' ? 1 : d.ease);
  if (p.ai) u.ai = p.ai;
  if (p.asleep !== undefined) u.asleep = p.asleep;
  if (p.drop && u.worth) u.worth.drop = p.drop;
  if (p.name) u.name = p.name;
  if (p.hp) u.hp = u.mhp = Math.round(u.mhp * p.hp);
  [u.x, u.y] = spot(b, p.at, u);
  b.units.push(u);
  return id;
}

export interface Going {
  hero: Hero;
  x: number;
  y: number;
}
export function newBattle(d: BattleDef, going: Going[], o: { seed?: number; bag?: Record<string, number>; strikes?: number } = {}): Battle {
  const b: Battle = {
    id: d.id, field: fieldOf(d.map), units: [], now: 0, turn: 0, active: null, moved: false, acted: false, from: null, pending: [], goals: structuredClone(d.goals), losses: structuredClone(d.losses ?? []), flags: [], tally: {}, bag: { ...(o.bag ?? {}) },
    rng: (o.seed ?? 1) >>> 0, over: null, flee: d.flee, prey: d.prey, strikes: o.strikes ?? 3, gold: 0, drops: [], xp: {}, tide: d.tide ? { every: d.tide.every, up: !!d.tide.up } : undefined, round: 1, n: 1,
  };
  if (d.tide?.up) for (const [x, y] of b.field.marks.tide ?? []) b.field.t[y * b.field.w + x] = 'deep';
  if (d.crumble) b.crumble = { ...d.crumble };
  // the first piece shows that it is going, like all the others: a round ahead
  if (d.crumble?.from === 2) for (const [x, y] of b.field.marks[d.crumble.marks[0]] ?? []) b.field.fx[y * b.field.w + x] = { id: 'crack', until: ROUND };
  // (someone else has to do it if the one it is meant for is wounded for good)
  const alone = d.alone && (going.some((g) => g.hero.id === d.alone) ? d.alone : going[0]?.hero.id);
  for (const g of going)
    if (!alone || g.hero.id === alone) {
      const [x, y] = alone ? (b.field.marks.a?.[0] ?? [g.x, g.y]) : [g.x, g.y];
      b.units.push(heroUnit(g.hero, x, y, d.dir ?? 0));
    } else (b.wings ??= []).push({ id: g.hero.id, x: g.x, y: g.y });
  for (const g of d.guests ?? []) {
    const [x, y] = spot(b, g.at);
    if (byId(b, g.who)) continue;
    const u = heroUnit(newHero(g.who, Math.max(g.level ?? 1, d.level)), x, y, g.dir ?? d.dir ?? 0, g.lead ? 'hero' : 'guest');
    if (!g.lead) u.ai = g.ai ?? 'bold';
    b.units.push(u);
  }
  for (const p of d.foes) place(b, d, p);
  // a small head start for each, by speed, so that a line of equals doesn't all move at once
  b.units.forEach((u, i) => (u.ct = u.thing ? 0 : Math.round(u.spd * 2 + ((i * 37) % 11) + (u.side === 'hero' ? 14 : 0)) + (u.perks.includes('ready') ? 200 : 0)));
  return b;
}

/** Tiles where the company may be placed. */
export const startTiles = (d: BattleDef): [number, number][] => fieldOf(d.map).marks.d ?? [];

const met = (b: Battle, w: When): boolean => {
  if ('round' in w) return roundOf(b) >= w.round;
  if ('fell' in w) return (b.tally[`dead:${w.fell}`] ?? 0) > 0;
  if ('felled' in w) return (b.tally.felled ?? 0) >= w.felled;
  if ('hp' in w) {
    const u = byId(b, w.hp);
    return !!u && u.hp <= u.mhp * w.below;
  }
  if ('enter' in w) return b.units.some((u) => u.side === 'hero' && alive(u) && (b.field.marks[w.enter] ?? []).some(([x, y]) => x === u.x && y === u.y));
  if ('near' in w) {
    const t = byId(b, w.near);
    return !!t && alive(t) && b.units.some((u) => u.side === 'hero' && (!w.who || u.id === w.who) && alive(u) && dist(u.x, u.y, t.x, t.y) <= w.tiles);
  }
  if ('broke' in w) return (b.tally[`broke:${w.broke}`] ?? 0) > 0;
  return b.flags.includes(w.done);
};

/** What the story and the bosses have to add at this moment. Call after anything has happened. */
export function beats(b: Battle, d: BattleDef, party: Hero[] = []): Ev[] {
  const ev: Ev[] = [];
  for (const u of [...b.units]) {
    const ph = FOES[u.kind]?.phases?.[u.phase ?? 0];
    if (!ph || !alive(u) || u.hp > u.mhp * ph.below) continue;
    u.phase = (u.phase ?? 0) + 1;
    if (ph.skills) u.skills = [...ph.skills];
    if (ph.sheds) u.perks = u.perks.filter((p) => !ph.sheds!.includes(p));
    if (ph.perks) u.perks = [...new Set([...u.perks, ...ph.perks])];
    if (ph.reaction) u.reaction = ph.reaction;
    if (ph.atk) (u.atk = Math.round(u.atk * ph.atk)), (u.mag = Math.round(u.mag * ph.atk));
    if (ph.spd) u.spd *= ph.spd;
    if (ph.move) u.move += ph.move;
    if (ph.ai) u.ai = ph.ai;
    if (ph.look) u.look = ph.look;
    ev.push({ t: 'phase', id: u.id, n: u.phase }, { t: 'say', text: ph.text, id: u.id });
    if (ph.calls) {
      const ids: string[] = [];
      for (let i = 0; i < ph.calls.n; i++) ids.push(place(b, d, { foe: ph.calls.foe, at: ph.calls.mark, lv: ph.calls.level ?? -1 }));
      ev.push({ t: 'come', ids });
    }
  }
  if (b.over === 'lost') return ev;
  for (const q of d.beats ?? []) {
    if (b.flags.includes(q.id) || !met(b, q.when)) continue;
    if (b.over && !('fell' in q.when) && !('hp' in q.when)) continue;
    b.flags.push(q.id);
    b.tally[`at:${q.id}`] = b.round;
    ev.push({ t: 'beat', id: q.id });
    const ids: string[] = [];
    for (const p of q.come ?? []) ids.push(place(b, d, p));
    for (const j of q.join ?? []) {
      if (byId(b, j.who)) continue;
      const h = party.find((x) => x.id === j.who) ?? newHero(j.who, Math.max(d.level, 1));
      if (h.lost) continue;
      const [x, y] = spot(b, j.at);
      const u = heroUnit(h, x, y, j.dir ?? 0, j.side ?? 'hero');
      // one of the company who comes to help acts next, before anybody can strike them down
      if (u.side === 'hero') u.ct = Math.max(100, ...b.units.filter((o) => alive(o) && o.id !== b.active).map((o) => o.ct + 1));
      b.units.push(u);
      if (j.side === 'guest') byId(b, j.who)!.ai = 'bold';
      ids.push(j.who);
    }
    if (q.wings) {
      if (b.units.some((u) => u.side === 'hero' && u.hp * 2 >= u.mhp)) b.flags.push('clean');
      for (const g of b.wings ?? []) {
        const h = party.find((x) => x.id === g.id);
        if (!h || byId(b, g.id)) continue;
        const [x, y] = spot(b, [g.x, g.y]);
        const u = heroUnit(h, x, y, d.dir ?? 0);
        u.ct = 60;
        b.units.push(u);
        ids.push(g.id);
      }
      b.wings = undefined;
    }
    if (ids.length) ev.push({ t: 'come', ids });
    for (const id of q.turn ?? []) {
      const u = byId(b, id);
      if (!u || !alive(u)) continue;
      Object.assign(u, { side: 'guest', ai: 'bold', st: [], worth: undefined, asleep: undefined });
      b.pending = b.pending.filter((p) => p.by !== id);
      ev.push({ t: 'side', id });
    }
    for (const id of q.leave ?? []) {
      if (!byId(b, id)) continue;
      b.units = b.units.filter((u) => u.id !== id);
      b.pending = b.pending.filter((p) => p.by !== id);
      if (b.active === id) b.active = null;
      ev.push({ t: 'gone', id });
    }
    for (const id of q.wake ?? []) {
      const u = byId(b, id);
      if (u) u.asleep = undefined;
    }
    if (q.goals) (b.goals = structuredClone(q.goals)), (b.over = null);
    if (q.losses) b.losses = structuredClone(q.losses);
    if (q.prey) b.prey = q.prey;
    if (q.win) {
      b.over = 'won';
      ev.push({ t: 'over', how: 'won' });
    } else check(b, ev);
  }
  return ev;
}

export { act, advance, end, giveStatus, move, sheet };
