/** `npx tsx tools/campaign.ts [sides 0|1]`: the whole route with the levels a company would really have, and the gold it would have made. */
import { battleOf } from '../src/story/battles';
import { ROUTE, SIDES } from '../src/story/route';
import { levelFor } from '../src/rules/setup';
import { BEHIND, catchUp, gain, meanLevel } from '../src/rules/party';
import { many, sim } from '../tests/sim';
import { outfit, ROSTER, TIER } from '../tests/roster';

const sides = process.argv[2] !== '0';
const lv: Record<string, { level: number; xp: number }> = {};
let gold = 150;
const go = (id: string) => {
  let d = battleOf(id);
  const ids = ROSTER(d);
  const seen = Object.values(lv);
  const mean = seen.length ? Math.round(seen.reduce((a, q) => a + q.level, 0) / seen.length) : 1;
  for (const i of ids) lv[i] ??= { level: mean, xp: 0 };
  const party = () => ids.map((i) => outfit(i, lv[i].level, TIER(d)));
  const made = d.level;
  d = { ...d, level: levelFor(d, Object.values(lv) as never) };
  const r = many(d, party, 12);
  const o = sim(d, party(), 5);
  gold += o.b.gold + (d.gold ?? 0) + d.deeds.reduce((a, q) => a + (q.ok(o.b) ? (q.gold ?? 0) : 0), 0);
  const lvs = ids.map((i) => lv[i].level);
  console.log(id.padEnd(9), `made for ${made}, fought at ${d.level}, met at ${lvs.join(' ')}`.padEnd(52), `win ${r.win.toFixed(2)} low ${r.low.toFixed(2)} down ${r.down.toFixed(1)} rounds ${r.rounds.toFixed(1)} xp ${r.xp.toFixed(0)}  gold so far ${gold}  ${r.why}`);
  for (const [i, h] of Object.entries(lv)) gain(h as never, Math.round(ids.includes(i) ? r.xp + 15 : r.xp * 0.6 + 10));
  const went = meanLevel(ids.map((i) => lv[i]) as never);
  for (const [i, h] of Object.entries(lv)) if (!ids.includes(i)) catchUp(h as never, went - BEHIND);
};
for (const s of ROUTE) {
  if (s.k !== 'battle') continue;
  go(s.id);
  if (sides) for (const q of SIDES) if (q.after === s.id) go(q.battle);
}
