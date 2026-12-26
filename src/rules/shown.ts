/** What the screen shows about a battle as it stands: the words of the goal, the tiles that matter for it, and what the foes could hit next. */
import { ATTACK, graceEnds, skillOf, usable } from './battle';
import { alive, at, byId, covers, inRange, inside, reach } from './grid';
import { CAST } from '../data/cast';
import { newBattle, type BattleDef, type Line } from './setup';
import { STEP, type Battle, type Unit } from './types';

/** Two of a kind in one battle are told apart by a letter: the first Archer is A. None for anyone whose name is theirs alone. */
export function letterOf(b: Battle, u: Unit): string {
  if (u.side === 'hero') return '';
  const same = b.units.filter((q) => q.name === u.name && q.side !== 'hero');
  return same.length < 2 ? '' : String.fromCharCode(65 + (same.indexOf(u) % 26));
}
export const named = (b: Battle, u: Unit) => [u.name, letterOf(b, u)].filter(Boolean).join(' ');

/**
 * What is really said in a battle: whoever stayed in camp or has fallen says nothing. A hero's line goes to somebody who is there, Joss if he can.
 * Voices that aren't on the field (a herald, the people on the bank) are always heard.
 */
export function heard(b: Battle, lines: Line[]): Line[] {
  const up = (id: string) => b.units.some((u) => u.id === id && alive(u));
  const other = up('joss') ? 'joss' : b.units.find((u) => u.side === 'hero' && alive(u))?.id;
  return lines.flatMap((l) => {
    if (l.needs?.some((n) => (n[0] === '!' ? up(n.slice(1)) : !up(n)))) return [];
    if (!l.who || up(l.who)) return [l];
    if (b.units.some((u) => u.id === l.who && u.side !== 'hero')) return [];
    if (!CAST[l.who]) return [l];
    return other ? [{ ...l, who: other, text: l.or ?? l.text }] : [];
  });
}

/** The goal, what loses the battle and the music, after everything that has happened so far. Goes by the flags, so it is right after a line is struck out and in a save, too. */
export function wordsOf(b: Battle, d: BattleDef): { goal: string; loss: string; music: string } {
  const out = { goal: d.goalText, loss: d.lossText ?? '', music: d.music };
  for (const f of b.flags) {
    const q = d.beats?.find((x) => x.id === f);
    if (!q) continue;
    out.goal = q.goalText ?? out.goal;
    out.loss = q.lossText ?? out.loss;
    out.music = q.music ?? out.music;
  }
  // somebody who must live is down, and can still be brought back
  for (const l of b.losses) {
    const u = l.kind === 'dead' && l.grace ? byId(b, l.id) : undefined;
    if (u && !alive(u) && l.kind === 'dead') out.loss = `${u.name} is down. Bring ${u.name} back before the end of round ${graceEnds(b, u, l.grace!)}, or the battle is lost.`;
  }
  return out;
}

export interface Place {
  /** `go`: where the company (or whoever it looks after) has to get to; `keep`: where the foes must not; `deed`: worth a visit */
  kind: 'go' | 'keep' | 'deed';
  tiles: [number, number][];
  note: string;
}
/** Tiles that decide the battle, to be marked on the ground. */
export function placesOf(b: Battle, d: BattleDef): Place[] {
  const out: Place[] = [];
  const add = (kind: Place['kind'], mark: string | undefined, note: string) => {
    const tiles = b.field.marks[mark ?? ''] ?? [];
    if (tiles.length) out.push({ kind, tiles, note });
  };
  for (const g of b.goals) {
    if (g.kind === 'reach') add('go', g.mark, 'This is where you have to get to');
    if (g.kind === 'saved') add('go', b.flee, 'The way out');
  }
  for (const l of b.losses) if (l.kind === 'reach') add('keep', l.mark, 'Keep the foes away from here');
  for (const q of d.beats ?? []) if ('enter' in q.when && q.shown && !b.flags.includes(q.id)) add('deed', q.when.enter, q.shown);
  return out;
}

/** What all foes could hit on their next turns: every such tile, and who could hit one of them. */
export function reached(b: Battle): { all: [number, number][]; by: (x: number, y: number) => Unit[] } {
  const all = new Map<number, [number, number]>();
  const who = b.units.filter((u) => u.side === 'foe' && alive(u) && !u.thing).map((u) => {
    const tiles = threat(b, u);
    for (const [x, y] of tiles) all.set(at(b.field, x, y), [x, y]);
    return { u, on: new Set(tiles.map(([x, y]) => at(b.field, x, y))) };
  });
  return { all: [...all.values()], by: (x, y) => who.filter((q) => q.on.has(at(b.field, x, y))).map((q) => q.u) };
}
/** Every tile a foe could hit on its next turn, with its weapon or any skill it has the MP for. */
export function threat(b: Battle, u: Unit): [number, number][] {
  if (u.ai === 'still') return [];
  const f = b.field;
  const out = new Map<number, [number, number]>();
  const add = (x: number, y: number) => {
    if (!inside(f, x, y)) return;
    const i = at(f, x, y);
    if (f.t[i] !== 'void' && (f.t[i] !== 'deep' || f.fx[i]?.id === 'ice')) out.set(i, [x, y]);
  };
  const skills = [ATTACK, ...u.skills.map(skillOf)].filter((s) => s && (s.kind === 'phys' || s.kind === 'mag') && s.on !== 'fallen' && !usable(b, u, s));
  const stands = [...reach(b, u).values()];
  for (const s of skills) {
    if (s.on === 'self' || s.shape.kind === 'round') {
      for (const q of stands) for (const [x, y] of covers(b, s.shape, q.x, q.y, q.x, q.y)) if (x !== q.x || y !== q.y) add(x, y);
      continue;
    }
    const far = (s.weapon ? u.reach[1] : s.range[1]) + 3;
    const wide = s.shape.kind !== 'one';
    for (const q of stands)
      for (let dy = -far; dy <= far; dy++)
        for (let dx = Math.abs(dy) - far; dx <= far - Math.abs(dy); dx++) {
          const [x, y] = [q.x + dx, q.y + dy];
          if (!inside(f, x, y) || (!wide && !s.leap && out.has(at(f, x, y))) || !inRange(b, u, s, x, y, q.x, q.y)) continue;
          if (s.leap) for (const [a, c] of STEP) add(x + a, y + c);
          else if (wide) for (const [a, c] of covers(b, s.shape, x, y, q.x, q.y)) add(a, c);
          else add(x, y);
        }
  }
  return [...out.values()];
}

/** Which deeds can't be managed any more: they were fine before anything happened, and would not be even with everyone healed. */
export function missedOf(d: BattleDef): (b: Battle) => boolean[] {
  const fresh = newBattle(d, []);
  const was = d.deeds.map((q) => q.ok(fresh));
  return (b) => {
    const well = { ...b, units: b.units.map((u) => (alive(u) ? { ...u, hp: u.mhp } : u)) };
    return d.deeds.map((q, i) => was[i] && !q.ok(well));
  };
}
