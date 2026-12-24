import { advance } from '../src/rules/battle';
import { beats, newBattle, startTiles, type BattleDef } from '../src/rules/setup';
import { autoTurn } from '../src/rules/play';
import { newHero, type Hero } from '../src/rules/party';
import { alive } from '../src/rules/grid';
import type { Battle } from '../src/rules/types';

export function company(ids: string[], level: number, each: (h: Hero) => void = () => {}): Hero[] {
  return ids.map((id) => {
    const h = newHero(id, level);
    each(h);
    return h;
  });
}
export interface Out {
  b: Battle;
  won: boolean;
  rounds: number;
  /** heroes down at the end */
  down: number;
  /** the company's share of health at its worst moment */
  low: number;
  turns: number;
}
/** The computer plays both sides. It neither plans ahead nor strikes lines out, so a person does better. */
export function sim(d: BattleDef, party: Hero[], seed: number, bag: Record<string, number> = { salve: 3 }): Out {
  const tiles = startTiles(d);
  const b = newBattle(d, party.slice(0, d.max).map((hero, i) => ({ hero, x: tiles[i][0], y: tiles[i][1] })), { seed, bag });
  let low = 1;
  let turns = 0;
  while (!b.over && b.turn < 600) {
    advance(b);
    beats(b, d, party);
    if (b.over) break;
    if (!b.active) continue;
    autoTurn(b, d, party);
    turns++;
    const hs = b.units.filter((u) => u.side === 'hero');
    low = Math.min(low, hs.reduce((a, u) => a + u.hp, 0) / hs.reduce((a, u) => a + u.mhp, 0));
  }
  return { b, won: b.over === 'won', rounds: b.round, down: b.units.filter((u) => u.side === 'hero' && !alive(u)).length, low, turns };
}
export function many(d: BattleDef, party: () => Hero[], n = 20, bag?: Record<string, number>) {
  const outs = Array.from({ length: n }, (_, i) => sim(d, party(), i * 7919 + 1, bag));
  const why: Record<string, number> = {};
  for (const o of outs) if (!o.won) { const k = o.b.units.filter((u) => u.side !== 'foe' && !alive(u)).map((u) => u.id).sort().join('+') || 'time'; why[k] = (why[k] ?? 0) + 1; }
  const avg = (f: (o: Out) => number) => outs.reduce((a, o) => a + f(o), 0) / n;
  return { why: Object.entries(why).map(([k, n]) => `${k} ×${n}`).join(', '), win: avg((o) => +o.won), rounds: avg((o) => o.rounds), down: avg((o) => o.down), low: avg((o) => o.low), turns: avg((o) => o.turns), xp: avg((o) => Object.values(o.b.xp).reduce((a, c) => a + c, 0) / Math.max(1, Object.keys(o.b.xp).length)) };
}
