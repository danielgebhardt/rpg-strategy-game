/**
 * The rules of a battle. Pure: every function takes the battle, changes it and returns what happened as events, which the screen
 * plays back. Nothing here draws or waits, so tests and the computer's own thinking use the same code.
 */
import { SKILLS } from '../data/skills';
import { BREAKS, alive, at, byId, covers, dirTo, dist, footing, friends, has, hasSt, inRange, inside, pathTo, sideOf, solid, unitAt } from './grid';
import { STEP, type Battle, type Dir, type Ev, type Hit, type Skill, type StatusId, type Unit } from './types';

/** clock ticks to a round: about how long someone of ordinary speed waits for their next turn */
export const ROUND = 10;
export const FULL = 100;
/** what a turn costs on the clock: doing less brings the next one sooner */
export const COST = { both: 100, one: 80, none: 60 };
/** what a step of height is worth to a blow, and to someone with the High Ground perk; it counts up to four steps */
const HIGH = { usual: 0.08, perk: 0.14 };
/** pushed down this many steps or more is a fall */
export const LEDGE = 2;
/** The most of somebody's full health that a foe's blow can take if nothing announced it. */
export const SUDDEN = 0.75;
/** what a fall costs, as a share of full health */
export const fallOf = (t: Unit, drop: number) => (drop < LEDGE ? 0 : Math.min(0.4, 0.08 * drop) * (t.boss ? 0.35 : 1));
/** what a fall costs on the clock */
const TUMBLE = 20;
/** how much of a setback a boss feels. It has to have had a turn before it can be put off again. */
const BOSS_LATE = 0.5;

const BAD: ReadonlySet<StatusId> = new Set<StatusId>(['poison', 'slow', 'stun', 'pinned', 'blind', 'hush', 'weak', 'open', 'taunt', 'doom']);
export const isBad = (s: StatusId) => BAD.has(s);
export const roundOf = (b: Battle) => Math.floor(b.now / ROUND) + 1;

export const ATTACK: Skill = { id: 'attack', name: 'Attack', desc: 'Strike with the weapon in hand.', mp: 0, range: [1, 1], shape: { kind: 'one' }, on: 'foe', kind: 'phys', power: 1, weapon: true };
export const skillOf = (id: string): Skill => (id === 'attack' ? ATTACK : SKILLS[id]);

export function rand(b: Battle) {
  b.rng = (b.rng + 0x6d2b79f5) >>> 0;
  let t = b.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
/** a blow at one foe */
const single = (s: Skill) => s.kind === 'phys' && s.shape.kind === 'one';
/** A skill as this one uses it on somebody: what the weapon in hand adds to it. The previews go through here too. */
export function arm(u: Unit, s: Skill, t: Unit): Skill {
  if (friends(u, t) || t.thing) return s;
  if (s.elem === 'ice' && has(u, 'frostbite')) return { ...s, give: [...(s.give ?? []).filter((g) => g.id !== 'slow'), { id: 'slow', turns: 2 }] };
  if (s.kind === 'mag') return s.shape.kind === 'one' && !s.item && !s.push && !s.pull && has(u, 'crosswind') ? { ...s, push: 1 } : s;
  if (!single(s)) return s;
  // what moves people about comes with the plain attack only, so that it can be chosen; the rest comes with every blow at one foe
  const plain = s.id === 'attack';
  const give = [...(s.give ?? [])];
  if (has(u, 'opener') && !has(t, 'evenkeel') && sideOf(t, u.x, u.y) === 'back') give.push({ id: 'open', turns: 1 });
  if (has(u, 'hushpin') && !t.boss) give.push({ id: 'hush', turns: 1 });
  return {
    ...s, give,
    ...(plain && has(u, 'knockback') ? { push: 1 } : {}),
    ...(plain && has(u, 'barbs') && dist(u.x, u.y, t.x, t.y) === 2 ? { pull: 1 } : {}),
    ...(has(u, 'echo') ? { ct: (s.ct ?? 0) - 10 } : {}),
  };
}

const chance = (b: Battle, pct: number) => (pct >= 100 ? true : pct <= 0 ? false : b.sure ? true : rand(b) * 100 < pct);

// ------------------------------------------------------------------ numbers

export const speedOf = (u: Unit) => Math.max(1, u.spd * (hasSt(u, 'haste') ? 1.4 : 1) * (hasSt(u, 'slow') ? 0.65 : 1));
const lift = (u: Unit) => (hasSt(u, 'brave') ? 1.25 : 1) * (hasSt(u, 'weak') ? 0.75 : 1);
export const atkOf = (u: Unit) => u.atk * lift(u);
export const magOf = (u: Unit) => u.mag * lift(u);
/** What a skill costs this one. */
export const mpOf = (u: Unit, s: Skill) => (has(u, 'thrift') ? Math.ceil(s.mp * 0.7) : s.mp);

/** Who is beside this one, on their side. */
export const beside = (b: Battle, u: Unit) => b.units.filter((o) => o !== u && alive(o) && !o.thing && friends(o, u) && dist(o.x, o.y, u.x, u.y) === 1);
const zAt = (b: Battle, x: number, y: number) => b.field.z[at(b.field, x, y)];
const wet = (b: Battle, x: number, y: number) => {
  const i = at(b.field, x, y);
  return (b.field.t[i] === 'shallow' || b.field.t[i] === 'deep') && b.field.fx[i]?.id !== 'ice';
};
/** Water, ice on it, or mud. */
const soaked = (b: Battle, x: number, y: number) => inside(b.field, x, y) && ['shallow', 'deep', 'mud'].includes(b.field.t[at(b.field, x, y)]);

export interface Calc {
  amount: number;
  chance: number;
  side: 'front' | 'side' | 'back';
  notes: string[];
}

/** What one blow or spell does to one target, before luck. Negative amounts heal. */
export function calc(b: Battle, u: Unit, s: Skill, t: Unit, share = 1): Calc {
  const notes: string[] = [];
  const side = has(t, 'evenkeel') ? 'front' : sideOf(t, u.x, u.y);
  if (s.kind === 'heal') {
    const n = Math.round((s.flat ?? (s.power ?? 1) * (magOf(u) * 1.3 + 4)) * (has(u, 'kindhands') ? 1.25 : 1));
    return { amount: -Math.min(n, t.mhp - t.hp), chance: 100, side, notes };
  }
  if (s.kind === 'aid') return { amount: 0, chance: s.hit ?? 100, side, notes };
  const phys = s.kind === 'phys';
  const a = phys ? atkOf(u) : magOf(u);
  let d = phys ? t.def : t.res;
  if (has(u, 'pierce') && phys) d *= 0.75;
  let n = s.flat ?? (s.power ?? 1) * ((2 * a * a) / (a + 2 * d));
  if (s.rule === 'fell') n *= 1 + 0.7 * (1 - t.hp / t.mhp);
  if (s.rule === 'debts') n *= 1 + 0.15 * t.st.filter((q) => isBad(q.id)).length;
  let ch = s.hit ?? 100;
  if (phys) {
    if (side === 'back') {
      n *= has(u, 'backstab') ? 1.6 : 1.3;
      notes.push('from behind');
    } else if (side === 'side') {
      n *= 1.1;
      notes.push('from the side');
    }
    let dz = Math.max(-4, Math.min(4, zAt(b, u.x, u.y) - zAt(b, t.x, t.y)));
    if (has(u, 'level')) dz = Math.max(0, dz);
    if (dz) {
      n *= 1 + dz * (has(u, 'highground') && dz > 0 ? HIGH.perk : HIGH.usual);
      notes.push(dz > 0 ? 'from above' : 'uphill');
    }
    if (!s.sure && !has(u, 'trueflight')) ch -= t.eva * (side === 'front' ? 1 : side === 'side' ? 0.5 : 0) * (hasSt(t, 'pinned') || hasSt(t, 'stun') ? 0 : 1);
    if (hasSt(u, 'blind')) ch -= 35;
    if (hasSt(t, 'guard') && !has(u, 'shieldhook')) n *= 0.65;
    if (has(t, 'shieldfront') && side === 'front') {
      n *= has(u, 'shieldhook') ? 0.6 : 0.25;
      notes.push('shield');
    }
  } else if (hasSt(t, 'ward')) n *= 0.65;
  if (s.elem) {
    const k = t.aff?.[s.elem] ?? 1;
    if (k !== 1) notes.push(k > 1 ? 'weak to it' : k <= 0 ? 'no effect' : 'resists');
    n *= k;
    if (wet(b, t.x, t.y)) {
      if (s.elem === 'bolt') {
        n *= 1.3;
        notes.push('in water');
      } else if (s.elem === 'fire') n *= 0.7;
    }
  }
  if (hasSt(t, 'open')) n *= 1.25;
  // passives of the one who strikes
  if (has(u, 'duelist') && !beside(b, t).length) n *= 1.2;
  if (has(u, 'loner') && !beside(b, u).length) n *= 1.15;
  if (has(u, 'comrade') && beside(b, u).length) n *= 1.12;
  if (has(u, 'underdog') && u.hp * 2 < u.mhp) n *= 1.25;
  if (has(u, 'firstblood') && t.hp >= t.mhp) n *= 1.2;
  if (has(u, 'finisher') && t.hp * 2 < t.mhp) n *= 1.2;
  if (has(u, 'crueltide') && t.st.some((q) => isBad(q.id))) n *= 1.2;
  if (has(u, 'charge') && phys && (u.moved ?? 0) >= 4) n *= 1.2;
  if (has(u, 'rested') && !(u.moved ?? 0) && phys) n *= 1.15;
  // ... and of the weapon
  const far = dist(u.x, u.y, t.x, t.y);
  if (has(u, 'wetedge') && (soaked(b, t.x, t.y) || STEP.some(([dx, dy]) => soaked(b, t.x + dx, t.y + dy)))) n *= 1.2;
  if (has(u, 'neverkneel') && t.hp > u.hp) n *= 1.15;
  if (has(u, 'topple') && t.heavy) n *= 1.25;
  if (has(u, 'farsight') && far >= 4) n *= 1.2;
  if (has(u, 'stormcatch') && s.elem === 'bolt') n *= 1.2;
  if (has(u, 'fullreach') && phys && far === 2) n *= 1.15;
  if (has(u, 'favor') && u.hp >= u.mhp) n *= 1.15;
  if (has(u, 'sidecut') && phys && side === 'side') n *= 1.2;
  if (has(u, 'crowded') && b.units.filter((o) => alive(o) && !o.thing && !friends(o, u) && dist(o.x, o.y, u.x, u.y) === 1).length > 1) n *= 1.15;
  if (beside(b, u).some((o) => has(o, 'drill'))) n *= 1.1;
  // ... and of the one who is struck
  if (has(t, 'bulwark') && beside(b, t).length) n *= 0.85;
  if (has(t, 'stout')) n *= 0.9;
  if (has(t, 'thinair') && !phys) n *= 0.7;
  if (has(t, 'farproof') && dist(u.x, u.y, t.x, t.y) > 1) {
    n = 0;
    notes.push('passes it by');
  }
  if (has(t, 'mason') && walled(b, t)) {
    n *= 0.5;
    notes.push('walled in');
  }
  if ((has(u, 'kindled') || has(t, 'kindled')) && !friends(u, t)) {
    if (has(u, 'kindled') && warm(b, u)) n *= 1.3;
    if (has(t, 'kindled') && warm(b, t)) {
      n *= 0.6;
      notes.push('by the fire');
    }
  }
  if (t.thing) ch = 100;
  n *= share;
  // nothing a foe does without a warning fells somebody in good health: only what is announced a while ahead can
  if (u.side === 'foe' && t.side !== 'foe' && !t.thing && !s.wait) n = Math.min(n, (t.mhp * SUDDEN) / (s.hits ?? 1));
  return { amount: n > 0 ? Math.max(1, Math.round(n)) : 0, chance: Math.max(5, Math.min(100, Math.round(ch))), side, notes };
}

const around = (b: Battle, u: Unit, id: string) => STEP.some(([dx, dy]) => inside(b.field, u.x + dx, u.y + dy) && b.field.fx[at(b.field, u.x + dx, u.y + dy)]?.id === id);
/** Is there a wall right beside this one? */
export const walled = (b: Battle, u: Unit) => around(b, u, 'wall');
/** ... or a fire, or one under their feet? */
export const warm = (b: Battle, u: Unit) => b.field.fx[at(b.field, u.x, u.y)]?.id === 'fire' || around(b, u, 'fire');

/** Whom a skill aimed at (tx, ty) touches. */
export function targets(b: Battle, u: Unit, s: Skill, tx: number, ty: number): Unit[] {
  const tiles = covers(b, s.shape, tx, ty, u.x, u.y);
  const hit = (o: Unit) => {
    if (s.on === 'fallen') return o.hp <= 0 && friends(o, u) && !o.thing;
    if (o.hp <= 0) return false;
    if (s.rule === 'swap') return o !== u && !o.heavy && !o.thing && footing(b.field, u.x, u.y, o) && footing(b.field, o.x, o.y, u);
    if (s.on === 'any') return s.shape.kind === 'one' || o !== u;
    if (s.on === 'self') return s.shape.kind === 'one' ? o === u : true;
    if (s.on === 'tile') return s.kind === 'phys' || s.kind === 'mag' ? !friends(o, u) : false;
    return s.on === 'ally' ? friends(o, u) && !o.thing : !friends(o, u);
  };
  const out: Unit[] = [];
  for (const [x, y] of tiles) for (const o of b.units) if (o.x === x && o.y === y && hit(o) && !out.includes(o)) out.push(o);
  // lightning runs through water
  if (s.elem === 'bolt') for (const o of conducted(b, u, tiles)) if (!out.includes(o)) out.push(o);
  return out;
}
function conducted(b: Battle, u: Unit, tiles: [number, number][]): Unit[] {
  const seen = new Set<number>();
  let ring = tiles.filter(([x, y]) => wet(b, x, y) && unitAt(b, x, y));
  for (const [x, y] of ring) seen.add(at(b.field, x, y));
  const out: Unit[] = [];
  for (let n = 0; n < 2; n++) {
    const next: [number, number][] = [];
    for (const [x, y] of ring)
      for (const [dx, dy] of STEP) {
        const [a, c] = [x + dx, y + dy];
        if (!inside(b.field, a, c) || !wet(b, a, c) || seen.has(at(b.field, a, c))) continue;
        seen.add(at(b.field, a, c));
        next.push([a, c]);
        const o = unitAt(b, a, c);
        if (o && !friends(o, u)) out.push(o);
      }
    ring = next;
  }
  return out;
}

/** Friends who join in: anyone standing right across the target from the one who strikes. */
export function flankers(b: Battle, u: Unit, s: Skill, t: Unit): Unit[] {
  if (s.kind !== 'phys' || (s.shape.kind !== 'one' && s.id !== 'attack') || dist(u.x, u.y, t.x, t.y) !== 1 || t.thing) return [];
  const o = unitAt(b, t.x * 2 - u.x, t.y * 2 - u.y);
  if (!o || o === u || o.thing || !friends(o, u) || hasSt(o, 'stun') || o.reach[0] > 1 || o.ai === 'still' || atkOf(o) <= 0) return [];
  return Math.abs(zAt(b, o.x, o.y) - zAt(b, t.x, t.y)) <= 3 ? [o] : [];
}
/** What one who joins in hits with, as a share of a plain attack. */
const follow = (o: Unit) => (has(o, 'packhunter') ? 0.8 : 0.5);

/** Someone beside the target who takes blows meant for it. */
function coverer(b: Battle, u: Unit, s: Skill, t: Unit): Unit | undefined {
  if (s.kind !== 'phys' || s.shape.kind !== 'one' || has(t, 'cover')) return undefined;
  return b.units.find((o) => o !== t && o !== u && alive(o) && friends(o, t) && !friends(o, u) && has(o, 'cover') && !hasSt(o, 'stun') && !o.used?.includes('cover') && dist(o.x, o.y, t.x, t.y) === 1 && o.hp * 4 > o.mhp);
}

export const usable = (b: Battle, u: Unit, s: Skill): string | null => {
  if (s.item && !(b.bag[s.item] > 0)) return 'None left';
  if (u.mp < mpOf(u, s)) return 'Not enough MP';
  if (s.needs && !s.needs.includes(u.weapon)) return `Needs a ${s.needs.join(' or ')}`;
  if (s.kind !== 'phys' && !s.item && hasSt(u, 'hush')) return 'Hushed: no spells';
  if ((s.leap || s.rule === 'swap') && hasSt(u, 'pinned')) return 'Pinned in place';
  return null;
};

/** May this be ordered: in range, with somebody (or a tile) to use it on? */
export function legal(b: Battle, u: Unit, s: Skill, tx: number, ty: number): boolean {
  if (usable(b, u, s) || !inRange(b, u, s, tx, ty)) return false;
  const i = at(b.field, tx, ty);
  if (s.leap) return footing(b.field, tx, ty, u) && !unitAt(b, tx, ty);
  if (s.on === 'tile') {
    if (s.rule === 'trap' || s.rule === 'wall' || s.rule === 'stone') return footing(b.field, tx, ty) && !unitAt(b, tx, ty) && !b.field.fx[i];
    return true;
  }
  if (targets(b, u, s, tx, ty).length) return true;
  // crates and the like
  if (s.kind === 'phys' && s.shape.kind === 'one') return (!!b.field.o[i] && BREAKS.has(b.field.o[i]!)) || b.field.fx[i]?.id === 'wall';
  if (s.kind === 'mag' && (s.elem === 'fire' || s.elem === 'ice')) return true;
  return false;
}

/** What would come of it: shown before an order is confirmed, and what the computer goes by. */
export function forecast(b: Battle, u: Unit, s0: Skill, tx: number, ty: number): Hit[] {
  const out: Hit[] = [];
  for (const t0 of targets(b, u, s0, tx, ty)) {
    const guard = coverer(b, u, s0, t0);
    const t = guard ?? t0;
    const s = arm(u, s0, t);
    const c = calc(b, u, s, t, guard ? 0.7 : shareOf(b, u, s, t, tx, ty));
    const h: Hit = { id: t.id, amount: c.amount * (s.hits ?? 1), chance: c.chance, fell: false, notes: guard ? [`takes it for ${t0.name}`, ...c.notes] : c.notes, give: [] };
    if (s.rule === 'raise') h.amount = -Math.round(t.mhp * (s.power ?? 0.3));
    if (s.rule === 'mpheal') h.amount = 0;
    const fl = flankers(b, u, s, t);
    if (fl.length) h.flank = fl.map((o) => ({ by: o.id, amount: calc(b, o, ATTACK, t, follow(o)).amount }));
    const sum = h.amount + (h.flank?.reduce((a, q) => a + q.amount, 0) ?? 0);
    h.fell = h.amount > 0 && sum >= t.hp;
    for (const g of s.give ?? []) if (!immune(t, g.id)) h.give.push(g.id);
    if (single(s) && !t.thing && !t.heavy && has(u, 'turnabout')) h.notes = [...h.notes, 'turns its back'];
    if ((s.push || s.pull) && !t.heavy && !t.thing) {
      const to = whereTo(b, u, t, s);
      if (to.x !== t.x || to.y !== t.y) h.pushTo = [to.x, to.y];
      if (to.into) h.into = to.into;
    }
    out.push(h);
  }
  return out;
}
/** A battle of its own to try things out in: nothing in it is shared with the real one. */
const copyOf = (b: Battle): Battle => JSON.parse(JSON.stringify({ ...b, tally: {}, flags: [] }));

export interface Outlook {
  hits: Hit[];
  /** what those who are struck do about it */
  back: Back[];
  /** the battle as it would be then, with the turn not yet over */
  after: Battle;
}
/** What someone who is struck does in return: strikes back (`amount`, `chance`), or something else (`how`). */
export interface Back {
  id: string;
  name: string;
  amount: number;
  chance: number;
  how?: 'thorns' | 'slow' | 'away' | 'guard' | 'decoy';
}
/**
 * An order as it would really go, for the player to look at before giving it: it is played on a copy where every blow lands. `stand` is
 * where it is given from. A foe that might still dodge the blow that fells it stays in the turn order.
 */
export function rehearse(b: Battle, id: string, s: string, tx: number, ty: number, stand?: [number, number]): Outlook {
  const c = copyOf(b);
  c.sure = true;
  c.active = id;
  c.acted = false;
  const u = byId(c, id)!;
  if (stand && (stand[0] !== u.x || stand[1] !== u.y)) {
    const way = pathTo(c, u, ...stand) ?? [];
    [u.x, u.y] = stand;
    u.moved = way.length;
    c.moved = true;
  }
  const k = skillOf(s);
  const hits = k.leap ? whatIf(c, u, k, tx, ty) : forecast(c, u, k, tx, ty);
  const back: Back[] = [];
  if (k.wait) {
    act(c, s, tx, ty);
    return { hits, back, after: c };
  }
  const maybe = new Set(hits.filter((h) => h.chance < 100).map((h) => h.id));
  const odds = new Map(hits.map((h) => [h.id, byId(c, h.id)!]).map(([i, t]) => [i as string, calc(c, t as Unit, ATTACK, u).chance]));
  const ct = new Map(c.units.map((q) => [q.id, q.ct]));
  const ev = act(c, s, tx, ty);
  // read the numbers off what has happened
  const of = (i: string) => hits.find((h) => h.id === i);
  let turn: { kind: 'use' | 'follow' | 'counter'; by: string } = { kind: 'use', by: id };
  const sums = new Map<string, number>();
  const joined = new Map<string, { by: string; amount: number }[]>();
  let last: Back | undefined;
  for (const e of ev) {
    if (e.t === 'follow') turn = { kind: 'follow', by: e.id };
    else if (e.t === 'counter') {
      turn = { kind: 'counter', by: e.id };
      last = { id: e.id, name: e.name, amount: 0, chance: odds.get(e.id) ?? 100, ...(e.name === 'Slip Away' ? { how: 'away' as const } : e.name === 'Decoy' ? { how: 'decoy' as const } : {}) };
      back.push(last);
    } else if (e.t === 'dmg' && !e.how) {
      if (turn.kind === 'counter' && e.id === id) last!.amount += e.n;
      else if (turn.kind === 'follow') joined.set(e.id, [...(joined.get(e.id) ?? []), { by: turn.by, amount: e.n }]);
      else sums.set(e.id, (sums.get(e.id) ?? 0) + e.n);
    } else if (e.t === 'dmg' && e.how === 'thorns') back.push({ id: e.by ?? '', name: 'Thorns', amount: e.n, chance: 100, how: 'thorns' });
    else if (e.t === 'dmg' && of(e.id)) of(e.id)!.also = [...(of(e.id)!.also ?? []), { how: e.how!, amount: e.n }];
    else if (e.t === 'dmg') hits.push({ id: e.id, amount: 0, chance: 100, fell: e.hp <= 0, notes: [], give: [], also: [{ how: e.how!, amount: e.n }] });
    // the next one struck: whoever answered before is done
    if (e.t === 'cover' || e.t === 'shove') turn = { kind: 'use', by: id };
    if (e.t === 'st' && e.on && e.id === id && e.st === 'slow') {
      const by = hits.map((h) => byId(c, h.id)!).find((t) => t.reaction === 'chill');
      if (by) back.push({ id: by.id, name: 'Cold Shoulder', amount: 0, chance: 100, how: 'slow' });
    }
    if (e.t === 'st' && e.on && e.st === 'guard' && byId(c, e.id)?.reaction === 'brace' && !friends(byId(c, e.id)!, u)) back.push({ id: e.id, name: 'Brace', amount: 0, chance: 100, how: 'guard' });
  }
  for (const h of hits) {
    if (sums.has(h.id)) h.amount = sums.get(h.id)!;
    if (h.flank || joined.has(h.id)) h.flank = joined.get(h.id);
    h.fell = !alive(byId(c, h.id)!) && alive(byId(b, h.id)!);
  }
  // whoever may yet be missed is still in the order of turns
  for (const q of c.units) if (!alive(q) && alive(byId(b, q.id) ?? q) && (maybe.has(q.id) || (q === u && back.some((r) => r.chance < 100)))) (q.hp = 1), (q.ct = ct.get(q.id) ?? 0);
  return { hits, back, after: c };
}
/** The blows of a leap, as they would fall once landed at (tx, ty). */
export function whatIf(b: Battle, u: Unit, s: Skill, tx: number, ty: number): Hit[] {
  const [x, y] = [u.x, u.y];
  [u.x, u.y] = [tx, ty];
  const out = landing(b, u, s).map((t): Hit => {
    const c = calc(b, u, s, t);
    return { id: t.id, amount: c.amount, chance: c.chance, fell: c.amount >= t.hp, notes: c.notes, give: [] };
  });
  [u.x, u.y] = [x, y];
  return out;
}
/** Lightning loses some of its bite on its way through the water. */
const shareOf = (b: Battle, u: Unit, s: Skill, t: Unit, tx: number, ty: number) => (s.elem === 'bolt' && !covers(b, s.shape, tx, ty, u.x, u.y).some(([x, y]) => x === t.x && y === t.y) ? 0.6 : 1);

interface Slide {
  /** every tile on the way, and how far down it is from the one before */
  way: { x: number; y: number; drop: number }[];
  x: number;
  y: number;
  /** what stops it: a person's id, or 'wall' for anything else */
  into?: string;
  /** the tile that is in the way */
  at?: [number, number];
}
/** Where someone who is shoved ends up, tile by tile: up against others, off ledges, into the river. A friend who is pulled is set down before they run into anything. */
function slide(b: Battle, t: Unit, d: Dir, n: number, soft = false): Slide {
  const f = b.field;
  const out: Slide = { way: [], x: t.x, y: t.y };
  let more = 0;
  for (let i = 0; i < n + more; i++) {
    const [x, y] = [out.x + STEP[d][0], out.y + STEP[d][1]];
    if (!inside(f, x, y)) break;
    const j = at(f, x, y);
    const o = b.units.find((q) => q !== t && alive(q) && q.x === x && q.y === y);
    const up = f.z[j] - zAt(b, out.x, out.y);
    if (o || solid(f.o[j]) || f.fx[j]?.id === 'wall' || up > 2) {
      if (!soft) (out.into = o ? o.id : 'wall'), (out.at = [x, y]);
      break;
    }
    const drop = Math.max(0, -up);
    out.way.push({ x, y, drop });
    [out.x, out.y] = [x, y];
    if (!footing(f, x, y, t) || drop >= LEDGE) break;
    if (f.fx[j]?.id === 'ice' && more < 3) more++;
  }
  return out;
}
/** Which way a skill moves its target, and how far. Whoever is pulled comes no nearer than the next tile. */
function tug(u: Unit, t: Unit, s: Skill): { d: Dir; n: number; soft: boolean } {
  const away = pushDir(u, t);
  if (s.push) return { d: away, n: s.push + (has(u, 'shover') ? 1 : 0) + (has(u, 'piledriver') ? 1 : 0), soft: false };
  const [dx, dy] = [Math.abs(t.x - u.x), Math.abs(t.y - u.y)];
  const room = away % 2 ? dx - (dy ? 0 : 1) : dy - (dx ? 0 : 1);
  return { d: ((away + 2) % 4) as Dir, n: Math.max(0, Math.min(s.pull ?? 0, room)), soft: friends(u, t) };
}
function whereTo(b: Battle, u: Unit, t: Unit, s: Skill): Slide {
  if (has(t, 'rooted')) return { way: [], x: t.x, y: t.y };
  const { d, n, soft } = tug(u, t, s);
  return slide(b, t, d, n, soft);
}
const pushDir = (u: Unit, t: Unit): Dir => dirTo(u.x, u.y, t.x, t.y, u.dir);

const immune = (t: Unit, id: StatusId) => t.thing || (t.boss && (id === 'stun' || id === 'doom' || id === 'pinned' || id === 'taunt')) || (has(t, 'steady') && (id === 'stun' || id === 'pinned')) || (has(t, 'clearhead') && (id === 'blind' || id === 'hush' || id === 'weak'));

// ------------------------------------------------------------------ changes

function setSt(u: Unit, id: StatusId, turns: number, ev: Ev[], by?: string) {
  if (!alive(u) || immune(u, id)) return;
  // opposites wipe each other out
  const anti: Partial<Record<StatusId, StatusId>> = { haste: 'slow', slow: 'haste', brave: 'weak', weak: 'brave', poison: 'regen', regen: 'poison' };
  const no = anti[id];
  if (no && hasSt(u, no)) {
    u.st = u.st.filter((s) => s.id !== no);
    ev.push({ t: 'st', id: u.id, st: no, on: false });
    return;
  }
  const old = u.st.find((s) => s.id === id);
  if (old) {
    old.turns = Math.max(old.turns, turns);
    old.by = by ?? old.by;
  } else {
    u.st.push({ id, turns, by });
    ev.push({ t: 'st', id: u.id, st: id, on: true });
  }
}
export const giveStatus = setSt;
/** Brings someone's next turn closer, or puts it off. */
function hurry(t: Unit, n: number) {
  if (n < 0 && t.boss) {
    if (t.used?.includes('late')) return;
    (t.used ??= []).push('late');
    n *= BOSS_LATE;
  }
  t.ct = Math.max(0, t.ct + n);
}
function dropSt(u: Unit, id: StatusId, ev: Ev[]) {
  if (!hasSt(u, id)) return;
  u.st = u.st.filter((s) => s.id !== id);
  ev.push({ t: 'st', id: u.id, st: id, on: false });
}

const bump = (b: Battle, k: string, n = 1) => (b.tally[k] = (b.tally[k] ?? 0) + n);

function hurt(b: Battle, t: Unit, n: number, ev: Ev[], by?: Unit, o: { how?: string; side?: 'back' | 'side' } = {}) {
  if (!alive(t)) return;
  n = Math.max(0, Math.round(n));
  const once = (k: string) => {
    if (t.used?.includes(k)) return false;
    (t.used ??= []).push(k);
    return true;
  };
  if (n >= t.hp && has(t, 'laststand') && t.hp > 1 && once('laststand')) n = t.hp - 1;
  t.hp = Math.max(0, t.hp - n);
  t.asleep = undefined;
  ev.push({ t: 'dmg', id: t.id, n, by: by?.id, how: o.how, hp: t.hp, side: o.side });
  if (t.side !== 'foe') bump(b, 'hurt', n);
  if (t.hp <= 0) return fell(b, t, ev, by, o.how);
  if (has(t, 'secondwind') && t.hp * 2 < t.mhp && once('secondwind')) heal(t, Math.round(t.mhp * 0.3), ev);
  dropSt(t, 'hidden', ev);
}
function heal(t: Unit, n: number, ev: Ev[]) {
  n = Math.min(Math.round(n), t.mhp - t.hp);
  if (n <= 0 || !alive(t)) return;
  t.hp += n;
  ev.push({ t: 'heal', id: t.id, n, hp: t.hp });
}
function fell(b: Battle, t: Unit, ev: Ev[], by?: Unit, how?: string) {
  t.st = [];
  t.ct = 0;
  b.pending = b.pending.filter((p) => p.by !== t.id);
  ev.push({ t: 'fall', id: t.id });
  if (t.side === 'foe' && !t.thing) {
    bump(b, 'felled');
    if (by) bump(b, `by:${by.id}`);
    if (how) bump(b, `felled:${how}`);
    b.gold += t.worth?.gold ?? 0;
    if (t.worth?.drop) b.drops.push(t.worth.drop);
  } else if (t.side === 'hero') bump(b, 'lost');
  t.down = roundOf(b);
  bump(b, `dead:${t.id}`);
  if (by) bump(b, `dead:${t.id}:${by.id}`);
  if (has(t, 'powder')) {
    // whatever grows on the tile goes with it
    b.field.o[at(b.field, t.x, t.y)] = 'oil';
    smash(b, t.x, t.y, ev, by);
  }
  if (by && has(by, 'bloodrush') && alive(by)) by.ct += 25;
  if (by && has(by, 'harvest') && alive(by) && by.mp < by.mmp && !friends(by, t)) {
    const n = Math.min(6, by.mmp - by.mp);
    by.mp += n;
    ev.push({ t: 'mp', id: by.id, n });
  }
  if (by && has(by, 'gather') && alive(by)) heal(by, Math.round(by.mhp * 0.2), ev);
}

function gainXp(b: Battle, u: Unit, n: number, ev: Ev[]) {
  if (u.side !== 'hero' || n <= 0) return;
  b.xp[u.id] = (b.xp[u.id] ?? 0) + n;
  ev.push({ t: 'xp', id: u.id, n });
}
/** XP for touching someone: more for the stronger, less for the weaker, three times over for the last blow. */
export const xpFor = (u: Unit, t: Unit, fell: boolean) => {
  const base = Math.max(2, Math.min(30, 12 + 4 * (t.level - u.level)));
  return Math.round(base * (fell ? 3 : 1) * (t.boss ? 1.6 : 1));
};

/** The nearest free place to stand near a tile. */
export function shore(b: Battle, x: number, y: number, u?: Unit): [number, number] | null {
  for (let r = 0; r < b.field.w + b.field.h; r++) {
    let best: [number, number] | null = null;
    let low = Infinity;
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) !== r) continue;
        const [a, c] = [x + dx, y + dy];
        if (!footing(b.field, a, c, u) || unitAt(b, a, c)) continue;
        const z = zAt(b, a, c);
        if (z < low) [low, best] = [z, [a, c]];
      }
    if (best) return best;
  }
  return null;
}

function wash(b: Battle, u: Unit, ev: Ev[], by?: Unit) {
  const to = shore(b, u.x, u.y, u);
  if (!to) return;
  [u.x, u.y] = to;
  u.ct = Math.min(u.ct, 0);
  ev.push({ t: 'shove', id: u.id, to, drop: 0, wash: true });
  bump(b, u.side === 'foe' ? 'washed' : 'swept');
  hurt(b, u, u.mhp * (u.boss ? 0.08 : 0.2), ev, by, { how: 'river' });
}

/** Shoves someone, tile by tile: into others, off ledges, into the river. */
export function shove(b: Battle, t: Unit, d: Dir, n: number, ev: Ev[], by?: Unit, soft = false) {
  if (t.heavy || t.thing || !alive(t) || has(t, 'rooted')) return;
  const go = slide(b, t, d, n, soft);
  for (const { x, y, drop } of go.way) {
    [t.x, t.y] = [x, y];
    ev.push({ t: 'shove', id: t.id, to: [x, y], drop });
    if (!footing(b.field, x, y, t)) return wash(b, t, ev, by);
    if (drop >= LEDGE) {
      bump(b, t.side === 'foe' ? 'dropped' : 'fell');
      if (!t.boss) t.ct = Math.max(0, t.ct - TUMBLE);
      return hurt(b, t, t.mhp * fallOf(t, drop), ev, by, { how: 'fall' });
    }
    spring(b, t, ev);
    if (!alive(t)) return;
  }
  if (!go.into || !go.at) return;
  ev.push({ t: 'shove', id: t.id, to: [t.x, t.y], drop: 0, bump: true });
  const o = unitAt(b, ...go.at);
  const thing = b.field.o[at(b.field, ...go.at)];
  if (thing && BREAKS.has(thing)) smash(b, ...go.at, ev, by);
  hurt(b, t, t.mhp * (t.boss ? 0.05 : 0.12), ev, by, { how: 'bump' });
  if (o && !o.thing) hurt(b, o, o.mhp * (o.boss ? 0.05 : 0.12), ev, by, { how: 'bump' });
}

/** A trap goes off under someone. */
function spring(b: Battle, u: Unit, ev: Ev[]) {
  const i = at(b.field, u.x, u.y);
  const k = b.field.fx[i];
  if (k?.id !== 'trap' || (k.side === 'foe') === (u.side === 'foe')) return false;
  delete b.field.fx[i];
  ev.push({ t: 'tile', x: u.x, y: u.y, id: null });
  const by = k.by ? byId(b, k.by) : undefined;
  if (u.side === 'foe') bump(b, 'trapped');
  hurt(b, u, k.power ?? 8, ev, by, { how: 'trap' });
  setSt(u, 'pinned', 1, ev);
  return true;
}

const BURNS = new Set(['grass', 'wheat']);
/** Sets a tile alight, if it will burn. */
export function ignite(b: Battle, x: number, y: number, ev: Ev[], by?: Unit) {
  if (!inside(b.field, x, y)) return;
  const f = b.field;
  const i = at(f, x, y);
  if (f.fx[i]?.id === 'ice') {
    delete f.fx[i];
    ev.push({ t: 'tile', x, y, id: null });
    const u = unitAt(b, x, y);
    if (u && !footing(f, x, y, u)) wash(b, u, ev, by);
    return;
  }
  if (f.o[i] === 'oil') return smash(b, x, y, ev, by);
  // stone doesn't burn, and there is nothing left to burn where the ground is about to go
  if (f.fx[i]?.stone || f.fx[i]?.id === 'crack') return;
  const burns = BURNS.has(f.t[i]) || f.o[i] === 'bush' || f.o[i] === 'hay' || f.o[i] === 'reeds';
  if (!burns || f.fx[i]?.id === 'fire') return;
  if (f.fx[i]?.id === 'trap') ev.push({ t: 'ruin', x, y });
  f.fx[i] = { id: 'fire', until: b.now + ROUND * (f.t[i] === 'wheat' ? 2 : 3), by: by?.id };
  ev.push({ t: 'tile', x, y, id: 'fire' });
  bump(b, 'burnt');
}
/** Freezes water into a floor, and puts fires out. */
export function freeze(b: Battle, x: number, y: number, ev: Ev[]) {
  if (!inside(b.field, x, y)) return;
  const f = b.field;
  const i = at(f, x, y);
  if (f.fx[i]?.id === 'fire') {
    delete f.fx[i];
    ev.push({ t: 'tile', x, y, id: null });
  }
  if ((f.t[i] !== 'deep' && f.t[i] !== 'shallow') || f.fx[i]?.id === 'wall' || f.fx[i]?.id === 'crack') return;
  if (f.fx[i]?.id === 'trap') ev.push({ t: 'ruin', x, y });
  f.fx[i] = { id: 'ice', until: b.now + ROUND * 4 };
  ev.push({ t: 'tile', x, y, id: 'ice' });
}

/** Breaks what stands on a tile. Oil goes up in a ball of fire. */
export function smash(b: Battle, x: number, y: number, ev: Ev[], by?: Unit) {
  const f = b.field;
  const i = at(f, x, y);
  const o = f.o[i];
  if (!o) return;
  f.o[i] = null;
  bump(b, `broke:${o}`);
  ev.push({ t: 'obj', x, y, o: null, bang: o === 'oil' });
  if (o !== 'oil') return;
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dy) > 1 || !inside(f, x + dx, y + dy)) continue;
      const u = unitAt(b, x + dx, y + dy);
      if (u) {
        hurt(b, u, u.mhp * (u.boss ? 0.1 : 0.3), ev, by, { how: 'blast' });
        if (alive(u) && (dx || dy)) shove(b, u, dirTo(x, y, u.x, u.y), 1, ev, by);
      }
      const j = at(f, x + dx, y + dy);
      if (f.o[j] === 'oil') smash(b, x + dx, y + dy, ev, by);
      else ignite(b, x + dx, y + dy, ev, by);
      if ((dx || dy) && f.o[j] && BREAKS.has(f.o[j]!)) smash(b, x + dx, y + dy, ev, by);
    }
}

/** Mends field ground whose spell has worn off. */
function expire(b: Battle, ev: Ev[]) {
  const f = b.field;
  const thaw: [number, number][] = [];
  for (const [k, v] of Object.entries(f.fx)) {
    if (v.until > b.now) continue;
    const i = Number(k);
    const [x, y] = [i % f.w, Math.floor(i / f.w)];
    delete f.fx[i];
    if (v.id === 'fire') {
      if (f.t[i] === 'wheat') f.t[i] = 'dirt';
      if (f.o[i] === 'bush' || f.o[i] === 'hay' || f.o[i] === 'reeds') f.o[i] = null;
    }
    ev.push({ t: 'tile', x, y, id: null });
    if (v.id === 'ice') thaw.push([x, y]);
  }
  // all the ice that melts is gone before anyone is washed ashore, or they might land on the next piece of it
  const wet = thaw.map(([x, y]) => unitAt(b, x, y)).filter((u): u is Unit => !!u && !footing(f, u.x, u.y, u));
  for (const u of wet) wash(b, u, ev);
}
/** Fire runs through standing wheat. */
function spread(b: Battle, ev: Ev[]) {
  const f = b.field;
  const now = Object.entries(f.fx).filter(([, v]) => v.id === 'fire').map(([k]) => Number(k));
  for (const i of now)
    for (const [dx, dy] of STEP) {
      const [x, y] = [(i % f.w) + dx, Math.floor(i / f.w) + dy];
      if (!inside(f, x, y)) continue;
      const j = at(f, x, y);
      if (f.t[j] === 'wheat' || f.o[j] === 'hay' || f.o[j] === 'oil') ignite(b, x, y, ev, f.fx[i]?.by ? byId(b, f.fx[i].by!) : undefined);
    }
}

// ------------------------------------------------------------------ the clock

const fights = (u: Unit) => alive(u) && !u.thing && u.ai !== 'still';

export interface Slot {
  /** a unit, or a spell on its way */
  id: string;
  skill?: string;
  at: number;
}
/**
 * Who comes next, as far ahead as asked. `spend` is what the one whose turn it is will have used up on the clock
 * (the strip along the top shows how doing less brings them back sooner).
 */
export function order(b: Battle, n: number, spend = COST.both): Slot[] {
  const us = b.units.filter(fights).map((u) => ({ id: u.id, ct: u.ct, spd: speedOf(u), k: b.units.indexOf(u) }));
  const out: Slot[] = [];
  let now = b.now;
  const casts = b.pending.map((p) => ({ ...p }));
  if (b.active) {
    out.push({ id: b.active, at: now });
    const a = us.find((u) => u.id === b.active);
    if (a) a.ct -= spend;
  }
  while (out.length < n && us.length) {
    const ready = us.filter((u) => u.ct >= FULL - 1e-6).sort((p, q) => q.ct - p.ct || p.k - q.k)[0];
    const due = casts.filter((c) => c.at <= now + 1e-6)[0];
    if (due) {
      out.push({ id: due.by, skill: due.skill, at: now });
      casts.splice(casts.indexOf(due), 1);
      continue;
    }
    if (ready) {
      out.push({ id: ready.id, at: now });
      ready.ct -= COST.both;
      continue;
    }
    let dt = Math.min(...us.map((u) => Math.ceil((FULL - u.ct) / u.spd - 1e-9)));
    for (const c of casts) dt = Math.min(dt, c.at - now);
    dt = Math.max(1, dt);
    now += dt;
    for (const u of us) u.ct += u.spd * dt;
  }
  return out;
}

/** Lets the clock run until somebody's turn begins (or the battle ends). */
export function advance(b: Battle): Ev[] {
  const ev: Ev[] = [];
  for (let guard = 0; guard < 5000 && !b.over; guard++) {
    const due = b.pending.find((p) => p.at <= b.now);
    if (due) {
      b.pending.splice(b.pending.indexOf(due), 1);
      const u = byId(b, due.by);
      if (u && alive(u)) {
        const on = due.on ? byId(b, due.on) : undefined;
        const [x, y] = on && alive(on) ? [on.x, on.y] : [due.x, due.y];
        land(b, u, skillOf(due.skill), x, y, ev);
        check(b, ev);
      }
      continue;
    }
    const next = b.units.filter((u) => fights(u) && u.ct >= FULL - 1e-6).sort((p, q) => q.ct - p.ct || b.units.indexOf(p) - b.units.indexOf(q))[0];
    if (next) {
      if (begin(b, next, ev)) return ev;
      continue;
    }
    const us = b.units.filter(fights);
    if (!us.length) return ev;
    let dt = Math.min(...us.map((u) => Math.ceil((FULL - u.ct) / speedOf(u) - 1e-9)));
    for (const p of b.pending) dt = Math.min(dt, p.at - b.now);
    // stop at each new round, for the things that happen then
    dt = Math.max(1, Math.min(dt, ROUND - (b.now % ROUND)));
    b.now += dt;
    for (const u of us) u.ct += speedOf(u) * dt;
    if (roundOf(b) !== b.round) {
      b.round = roundOf(b);
      ev.push({ t: 'round', n: b.round });
      spread(b, ev);
      if (b.tide && (b.round - 1) % b.tide.every === 0) tide(b, ev);
      if (b.crumble) crumble(b, ev);
      check(b, ev);
    }
    expire(b, ev);
    // the screen may have something to say or bring in at a new round
    if (ev.some((e) => e.t === 'round')) return ev;
  }
  return ev;
}

function tide(b: Battle, ev: Ev[]) {
  const f = b.field;
  const up = (b.tide!.up = !b.tide!.up);
  for (const [x, y] of f.marks.tide ?? []) {
    const i = at(f, x, y);
    f.t[i] = up ? 'deep' : 'mud';
    if (!up && f.fx[i]?.id === 'ice') delete f.fx[i];
  }
  ev.push({ t: 'tide', up }, { t: 'z', tiles: f.marks.tide ?? [], water: up });
  if (up) for (const u of b.units) if (alive(u) && !u.thing && !footing(f, u.x, u.y, u)) wash(b, u, ev);
}

/** A piece of the ground goes, and the next one starts to crack. */
function crumble(b: Battle, ev: Ev[]) {
  const f = b.field;
  const { marks, from } = b.crumble!;
  const k = b.round - from;
  const tiles = (n: number) => (n >= 0 && n < marks.length ? (f.marks[marks[n]] ?? []) : []);
  const gone = tiles(k);
  for (const [x, y] of gone) {
    const i = at(f, x, y);
    f.t[i] = 'deep';
    f.o[i] = null;
    f.z[i] = 0;
    delete f.fx[i];
  }
  if (gone.length) {
    ev.push({ t: 'crumble', tiles: gone });
    for (const u of [...b.units]) if (alive(u) && gone.some(([x, y]) => x === u.x && y === u.y) && !footing(f, u.x, u.y, u)) u.thing ? hurt(b, u, u.hp, ev, undefined, { how: 'river' }) : wash(b, u, ev);
  }
  for (const [x, y] of tiles(k + 1)) {
    f.fx[at(f, x, y)] = { id: 'crack', until: b.now + ROUND };
    ev.push({ t: 'tile', x, y, id: 'crack' });
  }
}

/** A turn begins. False if it is over at once (stunned, or felled by poison). */
function begin(b: Battle, u: Unit, ev: Ev[]): boolean {
  b.active = u.id;
  b.moved = b.acted = false;
  b.from = { x: u.x, y: u.y, dir: u.dir };
  u.moved = 0;
  u.piled = 0;
  b.turn++;
  ev.push({ t: 'turn', id: u.id });
  u.used = u.used?.filter((k) => k !== 'cover' && k !== 'react' && k !== 'late');
  // help wears off as one's turn begins, harm as it ends
  for (const s of [...u.st]) if (!isBad(s.id) && --s.turns <= 0) dropSt(u, s.id, ev);
  if (hasSt(u, 'regen')) heal(u, Math.round(u.mhp * 0.1), ev);
  if (has(u, 'mend') && !u.st.some((s) => isBad(s.id))) heal(u, Math.max(1, Math.round(u.mhp * 0.06)), ev);
  if (has(u, 'hearth')) for (const o of beside(b, u)) heal(o, Math.max(1, Math.round(o.mhp * 0.06)), ev);
  if (has(u, 'clearspring')) u.mp = Math.min(u.mmp, u.mp + 2);
  u.mp = Math.min(u.mmp, u.mp + 2);
  if (hasSt(u, 'poison')) hurt(b, u, Math.max(1, u.mhp * (u.boss ? 0.04 : 0.09)), ev, undefined, { how: 'poison' });
  check(b, ev);
  if (b.over) return true;
  if (!alive(u) || hasSt(u, 'stun')) {
    if (alive(u)) dropSt(u, 'stun', ev);
    finish(b, u, COST.both, ev);
    return false;
  }
  return true;
}

/** Walks the active unit to a tile. */
export function move(b: Battle, x: number, y: number): Ev[] {
  const u = byId(b, b.active!)!;
  const path = pathTo(b, u, x, y);
  const ev: Ev[] = [];
  if (!path || !path.length || b.moved) return ev;
  // a blow can't be taken back, but a walk after it can
  b.from = { x: u.x, y: u.y, dir: u.dir };
  const went: [number, number][] = [];
  for (const [px, py] of path) {
    u.dir = dirTo(u.x, u.y, px, py, u.dir);
    [u.x, u.y] = [px, py];
    went.push([px, py]);
    const k = b.field.fx[at(b.field, px, py)];
    if (k?.id === 'trap' && (k.side === 'foe') !== (u.side === 'foe') && !unitsElse(b, u)) break;
  }
  u.moved = went.length;
  b.moved = true;
  ev.push({ t: 'walk', id: u.id, path: went, dir: u.dir });
  // a trap can't be taken back
  if (spring(b, u, ev)) b.from = null;
  check(b, ev);
  return ev;
}
const unitsElse = (b: Battle, u: Unit) => b.units.some((o) => o !== u && alive(o) && o.x === u.x && o.y === u.y);

export const canUndo = (b: Battle) => b.moved && !!b.from;
/** Takes a walk back, if nothing has come of it yet. */
export function undo(b: Battle): boolean {
  const u = byId(b, b.active!);
  if (!u || !canUndo(b)) return false;
  Object.assign(u, b.from);
  u.moved = 0;
  b.moved = false;
  return true;
}

/** Gives an order. A slow spell goes on the clock, everything else happens now. */
export function act(b: Battle, id: string, tx: number, ty: number): Ev[] {
  const u = byId(b, b.active!)!;
  const s = skillOf(id);
  const ev: Ev[] = [];
  if (b.acted || !alive(u) || !legal(b, u, s, tx, ty)) return ev;
  b.acted = true;
  b.from = null;
  u.mp -= mpOf(u, s);
  if (s.item) {
    b.bag[s.item]--;
    bump(b, 'items');
  }
  if (u.side === 'hero' && s.id !== 'attack') bump(b, `used:${s.id}`);
  if (u.boss && s.id !== 'attack' && !u.shown?.includes(s.id)) (u.shown ??= []).push(s.id);
  if (tx !== u.x || ty !== u.y) u.dir = dirTo(u.x, u.y, tx, ty, u.dir);
  dropSt(u, 'hidden', ev);
  if (s.wait) {
    const on = s.shape.kind === 'one' ? unitAt(b, tx, ty) : undefined;
    b.pending.push({ id: `c${b.n++}`, by: u.id, skill: s.id, x: tx, y: ty, at: Math.round(b.now + s.wait * (has(u, 'quickcast') ? 0.6 : 1)), on: on?.id });
    ev.push({ t: 'wind', id: u.id, skill: s.id, tiles: covers(b, s.shape, tx, ty, u.x, u.y) });
    return ev;
  }
  land(b, u, s, tx, ty, ev);
  check(b, ev);
  return ev;
}

/** The skill happens. */
function land(b: Battle, u: Unit, s: Skill, tx: number, ty: number, ev: Ev[]) {
  const tiles = covers(b, s.shape, tx, ty, u.x, u.y);
  ev.push({ t: 'use', id: u.id, skill: s.id, x: tx, y: ty, dir: u.dir, tiles });
  const f = b.field;
  if (s.leap) {
    // a slow leap may find somebody there by the time it comes down, or water
    const taken = b.units.some((o) => o !== u && alive(o) && o.x === tx && o.y === ty) || !footing(f, tx, ty, u);
    const down = taken ? (shore(b, tx, ty, u) ?? [u.x, u.y]) : [tx, ty];
    [u.x, u.y] = down as [number, number];
    ev.push({ t: 'leap', id: u.id, to: [u.x, u.y] });
    spring(b, u, ev);
  }
  // what stands about: crates break, oil goes up, dry grass catches, water freezes
  if (s.kind === 'phys' || s.kind === 'mag')
    for (const [x, y] of tiles) {
      const o = f.o[at(f, x, y)];
      if (o && BREAKS.has(o) && !unitAt(b, x, y)) smash(b, x, y, ev, u);
      // walls come down to a blow
      if (s.kind === 'phys' && f.fx[at(f, x, y)]?.id === 'wall') {
        delete f.fx[at(f, x, y)];
        ev.push({ t: 'tile', x, y, id: null });
      }
    }
  const hits = s.leap ? landing(b, u, s) : targets(b, u, s, tx, ty);
  let best = 0;
  for (const t0 of hits) {
    const guard = coverer(b, u, s, t0);
    let t = t0;
    if (guard) {
      t = guard;
      (guard.used ??= []).push('cover');
      ev.push({ t: 'cover', id: guard.id, on: t0.id });
      bump(b, 'covered');
    }
    best = Math.max(best, strike(b, u, s, t, ev, guard ? 0.7 : shareOf(b, u, s, t, tx, ty)));
    if (!alive(u)) break;
  }
  if (s.elem === 'fire') for (const [x, y] of tiles) ignite(b, x, y, ev, u);
  if (s.elem === 'ice') for (const [x, y] of tiles) freeze(b, x, y, ev);
  if (s.rule === 'trap') {
    f.fx[at(f, tx, ty)] = { id: 'trap', until: Infinity, by: u.id, side: u.side, power: Math.round(atkOf(u) * 1.1) };
    // Infinity does not survive JSON
    f.fx[at(f, tx, ty)].until = 1e9;
    ev.push({ t: 'tile', x: tx, y: ty, id: 'trap' });
  }
  if (s.rule === 'wall' || s.rule === 'stone')
    for (const [x, y] of tiles) {
      const i = at(f, x, y);
      if (unitAt(b, x, y) || !footing(f, x, y) || f.fx[i]) continue;
      f.fx[i] = { id: 'wall', until: b.now + ROUND * 3, by: u.id, ...(s.rule === 'stone' ? { stone: true } : {}) };
      ev.push({ t: 'tile', x, y, id: 'wall' });
    }
  if (best > 0) gainXp(b, u, best, ev);
  else if (s.kind === 'heal' || s.kind === 'aid') gainXp(b, u, hits.length ? 8 : 0, ev);
}
/** After a jump: everyone beside the place it came down. */
const landing = (b: Battle, u: Unit, s: Skill) => (s.power ? b.units.filter((o) => alive(o) && !friends(o, u) && dist(o.x, o.y, u.x, u.y) === 1) : []);

/** The shove or the pull that comes with a skill. */
function haul(b: Battle, u: Unit, t: Unit, s: Skill, ev: Ev[]) {
  const { d, n, soft } = tug(u, t, s);
  if (n) shove(b, t, d, n, ev, u, soft);
}

/** One target of a skill. Returns the XP it was worth. */
function strike(b: Battle, u: Unit, s0: Skill, t: Unit, ev: Ev[], share: number): number {
  const s = arm(u, s0, t);
  if (s.rule === 'raise') {
    if (alive(t)) return 0;
    const spot = unitAt(b, t.x, t.y) || !footing(b.field, t.x, t.y, t) ? shore(b, t.x, t.y, t) : [t.x, t.y];
    if (!spot) return 0;
    [t.x, t.y] = spot as [number, number];
    t.hp = Math.max(1, Math.round(t.mhp * (s.power ?? 0.3)));
    t.ct = 0;
    delete t.down;
    b.tally.lost = Math.max(0, (b.tally.lost ?? 0) - 1);
    bump(b, 'raised');
    ev.push({ t: 'rise', id: t.id }, { t: 'heal', id: t.id, n: t.hp, hp: t.hp });
    return 12;
  }
  const friend = friends(u, t);
  if (s.kind === 'heal' || s.kind === 'aid') {
    if (s.kind === 'heal' && s.rule !== 'mpheal') {
      const n = -calc(b, u, s, t).amount;
      heal(t, n, ev);
      if (!s.item && friend) {
        const ill = t.st.find((q) => isBad(q.id));
        if (has(u, 'kindlight') && ill) dropSt(t, ill.id, ev);
        if (has(u, 'sharedcup') && t !== u) heal(u, n / 4, ev);
        if (has(u, 'shelter') && !hasSt(t, 'guard')) setSt(t, 'guard', 1, ev, u.id);
      }
    }
    if (s.rule === 'mpheal') {
      const n = Math.min(t.mmp - t.mp, s.flat ?? 10);
      t.mp += n;
      ev.push({ t: 'mp', id: t.id, n });
    }
    if (s.cure) for (const q of [...t.st]) if (isBad(q.id)) dropSt(t, q.id, ev);
    if (!friend && s.hit !== undefined && !chance(b, s.hit)) {
      ev.push({ t: 'miss', id: t.id });
      return 0;
    }
    for (const g of s.give ?? []) if (chance(b, g.chance ?? 100)) setSt(t, g.id, g.turns, ev, u.id);
    if (s.ct) hurry(t, s.ct);
    if (s.rule === 'swap') {
      const [x, y] = [t.x, t.y];
      [t.x, t.y, u.x, u.y] = [u.x, u.y, x, y];
      ev.push({ t: 'swap', a: u.id, b: t.id });
    }
    if (s.pull || (s.push && !friend)) haul(b, u, t, s, ev);
    return friend ? 0 : xpFor(u, t, false);
  }
  let xp = 0;
  // who can join in is settled before anyone is knocked about
  const join = flankers(b, u, s, t);
  for (let k = 0; k < (s.hits ?? 1) && alive(t) && alive(u); k++) {
    const c = calc(b, u, s, t, share);
    if (!chance(b, c.chance)) {
      ev.push({ t: 'miss', id: t.id });
      continue;
    }
    hurt(b, t, c.amount, ev, u, { side: c.side === 'front' ? undefined : c.side });
    if (u.side === 'foe' && !t.thing) t.piled = (t.piled ?? 0) + c.amount / t.mhp;
    if (c.side === 'back' && u.side === 'hero') bump(b, 'behind');
    xp = Math.max(xp, t.thing ? 4 : xpFor(u, t, !alive(t)));
    if (s.drain && alive(u)) heal(u, c.amount * s.drain, ev);
    if (alive(t)) {
      for (const g of s.give ?? []) if (chance(b, g.chance ?? 100)) setSt(t, g.id, g.turns, ev, u.id);
      if (has(u, 'venom') && s.weapon) setSt(t, 'poison', 3, ev);
      if (s.ct) hurry(t, s.ct);
      if (single(s) && has(u, 'turnabout') && !t.heavy && !t.thing) (t.dir = pushDir(u, t)), ev.push({ t: 'face', id: t.id, dir: t.dir });
      if (s.rule === 'mug') steal(b, u, t, ev);
      if (s.rule === 'break') for (const q of ['guard', 'ward', 'brave', 'haste', 'regen'] as const) dropSt(t, q, ev);
    }
  }
  for (const o of join) {
    if (!alive(t) || !xp) break;
    o.dir = dirTo(o.x, o.y, t.x, t.y, o.dir);
    ev.push({ t: 'follow', id: o.id, on: t.id });
    if (o.side === 'hero') bump(b, 'flank');
    hurt(b, t, calc(b, o, ATTACK, t, follow(o)).amount, ev, o);
    if (o.side === 'hero') gainXp(b, o, Math.round(xpFor(o, t, !alive(t)) / 2), ev);
  }
  if (xp && (s.push || s.pull)) haul(b, u, t, s, ev);
  if (alive(t) && alive(u) && s.kind === 'phys' && !friend && !has(u, 'cleancut')) react(b, t, u, ev);
  return xp;
}

function steal(b: Battle, u: Unit, t: Unit, ev: Ev[]) {
  if (t.thing || t.used?.includes('robbed')) return;
  (t.used ??= []).push('robbed');
  bump(b, 'stolen');
  const item = t.worth?.drop;
  if (item) {
    b.drops.push(item);
    t.worth!.drop = undefined;
    ev.push({ t: 'stolen', id: u.id, from: t.id, item });
  } else {
    const gold = 15 + t.level * 6;
    b.gold += gold;
    ev.push({ t: 'stolen', id: u.id, from: t.id, gold });
  }
}

/** What the one struck does about it. */
function react(b: Battle, t: Unit, u: Unit, ev: Ev[]) {
  if (!t.reaction || hasSt(t, 'stun') || t.used?.includes('react')) return;
  const d = dist(t.x, t.y, u.x, u.y);
  const back = (power: number, name: string) => {
    (t.used ??= []).push('react');
    t.dir = dirTo(t.x, t.y, u.x, u.y, t.dir);
    ev.push({ t: 'counter', id: t.id, on: u.id, name });
    const c = calc(b, t, ATTACK, u, power);
    if (!chance(b, c.chance)) return void ev.push({ t: 'miss', id: u.id });
    hurt(b, u, c.amount, ev, t);
    if (t.side === 'hero') bump(b, 'counter');
  };
  const inReach = d >= t.reach[0] && d <= t.reach[1] && Math.abs(zAt(b, t.x, t.y) - zAt(b, u.x, u.y)) <= (t.weapon === 'bow' ? 99 : 3);
  switch (t.reaction) {
    case 'counter':
      if (inReach && t.weapon !== 'bow') back(0.65, 'Counter');
      break;
    case 'returnfire':
      if (inReach && t.weapon === 'bow') back(0.7, 'Return Shot');
      break;
    case 'brace':
      if (!hasSt(t, 'guard')) setSt(t, 'guard', 1, ev);
      break;
    case 'decoy': {
      // changes places with a friend, who takes what comes next
      const o = b.units.filter((q) => q !== t && alive(q) && !q.thing && !q.boss && friends(q, t) && dist(q.x, q.y, t.x, t.y) <= 6 && dist(q.x, q.y, u.x, u.y) > d).sort((p, q) => q.hp - p.hp)[0];
      if (!o || !footing(b.field, o.x, o.y, t) || !footing(b.field, t.x, t.y, o)) break;
      (t.used ??= []).push('react');
      [t.x, t.y, o.x, o.y] = [o.x, o.y, t.x, t.y];
      o.dir = dirTo(o.x, o.y, u.x, u.y, o.dir);
      ev.push({ t: 'counter', id: t.id, on: t.id, name: 'Decoy' }, { t: 'swap', a: t.id, b: o.id });
      break;
    }
    case 'thorns':
      if (d === 1) hurt(b, u, Math.max(2, magOf(t) * 0.5), ev, t, { how: 'thorns' });
      break;
    case 'chill':
      if (d <= 2) setSt(u, 'slow', 1, ev);
      break;
    case 'slip':
      // a step away from the blow, if there is room
      if (d === 1 && !t.used?.includes('react')) {
        (t.used ??= []).push('react');
        const [x, y] = [t.x * 2 - u.x, t.y * 2 - u.y];
        if (footing(b.field, x, y, t) && !unitAt(b, x, y) && Math.abs(zAt(b, x, y) - zAt(b, t.x, t.y)) <= 3) {
          [t.x, t.y] = [x, y];
          ev.push({ t: 'counter', id: t.id, on: t.id, name: 'Slip Away' }, { t: 'shove', id: t.id, to: [x, y], drop: 0 });
        }
      }
  }
}

function finish(b: Battle, u: Unit, cost: number, ev: Ev[]) {
  if (alive(u)) {
    const i = at(b.field, u.x, u.y);
    if (b.field.fx[i]?.id === 'fire' && !has(u, 'fireproof')) hurt(b, u, Math.max(1, u.mhp * (u.boss ? 0.04 : 0.12)), ev, b.field.fx[i].by ? byId(b, b.field.fx[i].by!) : undefined, { how: 'fire' });
  }
  if (alive(u)) {
    const doom = u.st.find((s) => s.id === 'doom');
    if (doom && doom.turns <= 1) hurt(b, u, u.hp, ev, undefined, { how: 'doom' });
    for (const s of [...u.st]) if (isBad(s.id) && --s.turns <= 0) dropSt(u, s.id, ev);
    u.ct = Math.max(0, u.ct - cost);
  }
  b.active = null;
  b.from = null;
}

/** The active unit is done, and turns to face `dir`. */
export function end(b: Battle, dir?: Dir): Ev[] {
  const u = byId(b, b.active!)!;
  const ev: Ev[] = [];
  if (dir !== undefined) u.dir = dir;
  if (!b.acted && alive(u) && has(u, 'watchful')) setSt(u, 'guard', 1, ev);
  if (alive(u) && u.ai === 'runner' && b.flee && on(b, u, b.flee)) {
    b.units = b.units.filter((o) => o !== u);
    bump(b, u.side === 'foe' ? 'fled' : 'escaped');
    ev.push({ t: 'gone', id: u.id });
  }
  finish(b, u, b.moved && b.acted ? COST.both : b.moved || b.acted ? COST.one : COST.none, ev);
  check(b, ev);
  return ev;
}

// ------------------------------------------------------------------ winning and losing

/** The last round in which somebody who must live can still be brought back. */
export const graceEnds = (b: Battle, u: Unit, grace: number) => (u.down ?? roundOf(b)) + grace;

export function check(b: Battle, ev: Ev[]) {
  if (b.over) return;
  const heroes = b.units.filter((u) => u.side === 'hero' && alive(u));
  const lost =
    !heroes.length ||
    b.losses.some((l) => {
      if (l.kind === 'dead') {
        const u = byId(b, l.id);
        return !!u && !alive(u) && !(l.grace && roundOf(b) <= graceEnds(b, u, l.grace));
      }
      if (l.kind === 'late') return roundOf(b) > l.rounds;
      return b.units.some((u) => u.side === 'foe' && (u.ai === 'goal' || u.ai === 'runner') && alive(u) && on(b, u, l.mark));
    });
  if (lost) {
    b.over = 'lost';
    ev.push({ t: 'over', how: 'lost' });
    return;
  }
  if (b.goals.length && b.goals.every((g) => met(b, g))) {
    b.over = 'won';
    ev.push({ t: 'over', how: 'won' });
  }
}
const on = (b: Battle, u: Unit, mark: string) => (b.field.marks[mark] ?? []).some(([x, y]) => x === u.x && y === u.y);
export function met(b: Battle, g: Battle['goals'][number]): boolean {
  switch (g.kind) {
    case 'rout':
      return !b.units.some((u) => u.side === 'foe' && alive(u) && !u.thing);
    case 'kill': {
      const u = byId(b, g.id);
      return !!u && !alive(u);
    }
    case 'survive':
      return roundOf(b) > g.rounds;
    case 'saved':
      return (b.tally.escaped ?? 0) >= g.n;
    case 'break':
      return g.ids.every((id) => {
        const u = byId(b, id);
        return !!u && !alive(u);
      });
    case 'reach': {
      const hs = b.units.filter((u) => u.side === 'hero' && alive(u));
      if (g.who) {
        const w = byId(b, g.who);
        return !!w && alive(w) && on(b, w, g.mark);
      }
      return g.all ? hs.length > 0 && hs.every((u) => on(b, u, g.mark)) : hs.some((u) => on(b, u, g.mark));
    }
  }
}

