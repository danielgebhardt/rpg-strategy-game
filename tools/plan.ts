/**
 * `npx tsx tools/plan.ts <battle|trial> [level] [talents 0|1] [runs]`: a battle played by somebody who looks ahead, which is what battles are tuned by.
 * Every turn of the company tries its best few ideas out for about a round and a half, and takes the one that turns out best.
 * Aim: won at least 19 times of 20, with the company at 45 to 65% of its health at the worst moment.
 */
import { act, advance, end, move } from '../src/rules/battle';
import { facing, think, type Plan } from '../src/rules/ai';
import { alive, at, distances } from '../src/rules/grid';
import { autoTurn } from '../src/rules/play';
import { beats, levelFor, newBattle, startTiles, type BattleDef } from '../src/rules/setup';
import type { Hero } from '../src/rules/party';
import type { Battle } from '../src/rules/types';
import { BATTLES } from '../src/story/battles';
import { TRIALS } from '../src/data/trials';
import { outfit, ROSTER, TIER } from '../tests/roster';

/** How things stand for the company. */
function worth(b: Battle): number {
  if (b.over) return b.over === 'won' ? 200 : -200;
  let v = 0;
  const kill = b.goals.flatMap((g) => (g.kind === 'kill' ? [g.id] : []));
  for (const u of b.units) {
    const h = Math.max(0, u.hp) / u.mhp;
    if (u.side === 'foe') {
      if (alive(u)) v -= kill.includes(u.id) ? 5 * h + 1 : u.thing ? 0 : 0.5 + h;
    } else if (b.losses.some((l) => l.kind === 'dead' && l.id === u.id)) v += 9 * h;
    else if (u.side === 'hero') v += alive(u) ? 1 + 1.6 * h : 0;
    else v += 0.4 * h;
  }
  for (const g of b.goals) {
    if (g.kind !== 'reach') continue;
    const tiles = b.field.marks[g.mark] ?? [];
    for (const u of b.units) if (alive(u) && (g.who ? u.id === g.who : u.side === 'hero')) v -= 0.35 * Math.min(...tiles.map(([x, y]) => distances(b, u, x, y).get(at(b.field, u.x, u.y)) ?? 30));
  }
  return v;
}
function play(b: Battle, d: BattleDef, party: Hero[], p: Plan) {
  const who = b.active;
  if (p.move) move(b, ...p.move);
  if (!b.over && b.active === who && p.act) act(b, p.act.skill, p.act.x, p.act.y);
  beats(b, d, party);
  if (b.active === who && !b.over) {
    const u = b.units.find((q) => q.id === who)!;
    end(b, p.dir ?? facing(b, u, [u.x, u.y]));
  }
}
function choose(b: Battle, d: BattleDef, party: Hero[]): Plan {
  const all: Plan[] = [];
  const best = think(b, all);
  const seen = new Map<string, number>();
  const few = [best];
  for (const p of all.sort((x, y) => y.score - x.score)) {
    const k = `${p.act?.skill}@${p.act?.x},${p.act?.y}`;
    if ((seen.get(k) ?? 0) >= 2) continue;
    seen.set(k, (seen.get(k) ?? 0) + 1);
    few.push(p);
    if (few.length >= 11) break;
  }
  // or hold back
  few.push({ score: 0 });
  if (best.move) few.push({ move: best.move, score: 0 });
  let top = -Infinity;
  let pick = best;
  const long = Math.round(b.units.filter(alive).length * 1.4);
  for (const p of few) {
    let v = 0;
    for (const seed of [11, 977]) {
      const c = structuredClone(b);
      c.rng = (b.turn * 7919 + seed) >>> 0;
      play(c, d, party, p);
      for (let i = 0; i < long && !c.over; ) {
        advance(c);
        beats(c, d, party);
        if (c.over || !c.active) continue;
        autoTurn(c, d, party);
        i++;
      }
      v += worth(c);
    }
    if (v > top + 1e-6) [top, pick] = [v, p];
  }
  return pick;
}
export function planned(d: BattleDef, party: Hero[], seed: number) {
  const tiles = startTiles(d);
  const b = newBattle(d, party.slice(0, d.max).map((hero, i) => ({ hero, x: tiles[i][0], y: tiles[i][1] })), { seed, bag: { salve: 3 } });
  let low = 1;
  while (!b.over && b.turn < 500 && b.round < 40) {
    advance(b);
    beats(b, d, party);
    if (b.over) break;
    if (!b.active) continue;
    const u = b.units.find((q) => q.id === b.active)!;
    if (u.side === 'hero') play(b, d, party, choose(b, d, party));
    else autoTurn(b, d, party);
    const hs = b.units.filter((q) => q.side === 'hero');
    low = Math.min(low, hs.reduce((a, q) => a + Math.max(0, q.hp), 0) / hs.reduce((a, q) => a + q.mhp, 0));
  }
  return { b, low, won: b.over === 'won', down: b.units.filter((q) => q.side === 'hero' && !alive(q)).length };
}

const [id, lv, pick = '0', runs = '4'] = process.argv.slice(2);
const trial = TRIALS.find((t) => t.def.id === id);
const d = trial?.def ?? BATTLES.find((q) => q.id === id)!;
const level = Number(lv) || d.level + 1;
const company = () => (trial ? trial.who : ROSTER(d)).slice(0, d.max).map((q) => outfit(q, level, trial?.tier ?? TIER(d), pick === '1' ? 1 : 0));
const def = trial ? d : { ...d, level: levelFor(d, company()) };
for (let i = 0; i < Number(runs); i++) {
  const o = planned(def, company(), i * 104729 + 3);
  console.log(`${id} L${level} ${o.won ? 'won ' : 'LOST'} round ${o.b.round}  low ${o.low.toFixed(2)}  down ${o.down}  ${o.b.units.filter((u) => u.side !== 'foe' && !alive(u)).map((u) => u.id).join('+')}  deeds ${d.deeds.map((q) => (q.ok(o.b) ? 'x' : '-')).join('')}`);
}
