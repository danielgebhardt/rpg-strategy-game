/**
 * `npx tsx tools/first.ts [battle|trials]`: how the frailest of the company fares at the start of each battle, however careful they are.
 * They stand on every starting tile in turn and stay there; the others play as Auto does. Shows the share of health they have left after rounds 1 and 2,
 * on the best tile, on average and on the worst one, and how often they are down by then.
 */
import { advance, end } from '../src/rules/battle';
import { autoTurn } from '../src/rules/play';
import { beats, levelFor, newBattle, startTiles } from '../src/rules/setup';
import { heroUnit } from '../src/rules/party';
import { BATTLES } from '../src/story/battles';
import { TRIALS } from '../src/data/trials';
import { outfit, ROSTER, TIER } from '../tests/roster';

const want = process.argv[2];
const all = [...TRIALS.map((t) => ({ d: t.def, who: t.who, tier: t.tier, up: 0 })), ...BATTLES.map((d) => ({ d, who: ROSTER(d), tier: TIER(d), up: d.level > 6 ? 1 : 0 }))];
for (const { d: d0, who, tier, up } of all) {
  if (want && want !== d0.id && !(want === 'trials' && !d0.chapter)) continue;
  const party = who.slice(0, d0.max).map((id) => outfit(id, d0.level + up, tier));
  const d = d0.chapter ? { ...d0, level: levelFor(d0, party) } : d0;
  const frail = [...party].sort((p, q) => heroUnit(p, 0, 0, 0).mhp - heroUnit(q, 0, 0, 0).mhp)[0];
  const tiles = startTiles(d);
  const one: number[] = [];
  const two: number[] = [];
  tiles.forEach((mine, k) => {
    const rest = tiles.filter((t) => t !== mine);
    let i = 0;
    const b = newBattle(d, party.map((hero) => { const [x, y] = hero === frail ? mine : rest[i++]; return { hero, x, y }; }), { seed: 31 + k * 101, bag: {} });
    const left = () => { const u = b.units.find((q) => q.id === frail.id); return u ? Math.max(0, u.hp) / u.mhp : 1; };
    let was = 1;
    while (!b.over && b.round < 3) {
      advance(b);
      beats(b, d, party);
      if (b.round > was) (was === 1 ? one : two).push(left()), (was = b.round);
      if (b.over || !b.active) continue;
      if (b.active === frail.id) end(b);
      else autoTurn(b, d, party);
    }
    if (one.length <= k) one.push(left());
    if (two.length <= k) two.push(left());
  });
  const say = (a: number[]) => `best ${Math.max(...a).toFixed(2)}  mean ${(a.reduce((p, q) => p + q, 0) / a.length).toFixed(2)}  worst ${Math.min(...a).toFixed(2)}  down ${Math.round((a.filter((q) => !q).length / a.length) * 100)}%`;
  console.log(d.id.padEnd(12), frail.id.padEnd(8), `round 1: ${say(one)}`.padEnd(58), `round 2: ${say(two)}`);
}
