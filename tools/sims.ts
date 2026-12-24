/** `npx tsx tools/sims.ts [battle|all|trials] [level] [talents 0|1]`: how the battles go when the computer plays both sides. */
import { BATTLES } from '../src/story/battles';
import { levelFor } from '../src/rules/setup';
import { many } from '../tests/sim';
import { TRIALS } from '../src/data/trials';
import { outfit, ROSTER, TIER } from '../tests/roster';

const [only = 'all', lv, pick] = process.argv.slice(2);
for (const d of BATTLES) {
  if (only !== 'all' && only !== d.id) continue;
  const level = Number(lv) || d.level;
  const t = Date.now();
  const company = () => ROSTER(d).map((id) => outfit(id, level, TIER(d), pick === '1' ? 1 : 0));
  const r = many({ ...d, level: levelFor(d, company()) }, company, 20);
  console.log(d.id.padEnd(9), `L${level}`, `${ROSTER(d).length} heroes `, Object.entries(r).filter(([, v]) => typeof v === 'number').map(([k, v]) => `${k} ${(v as number).toFixed(2)}`).join('  '), `${((Date.now() - t) / 20).toFixed(0)}ms`, r.why);
}
for (const { def: d, who, tier } of TRIALS) {
  if (only !== 'all' && only !== 'trials' && only !== d.id) continue;
  const level = Number(lv) || d.level;
  const r = many(d, () => who.slice(0, d.max).map((id) => outfit(id, level, tier, pick === '1' ? 1 : 0)), 20);
  console.log(d.id.padEnd(11), `L${level}`, Object.entries(r).filter(([, v]) => typeof v === 'number').map(([k, v]) => `${k} ${(v as number).toFixed(2)}`).join('  '), r.why);
}
