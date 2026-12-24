/** `npx tsx tools/sims.ts [battle|all] [level] [talents 0|1]`: how the battles go when the computer plays both sides. */
import { BATTLES } from '../src/story/battles';
import { many } from '../tests/sim';
import { outfit, ROSTER, TIER } from '../tests/roster';

const [only = 'all', lv, pick] = process.argv.slice(2);
for (const d of BATTLES) {
  if (only !== 'all' && only !== d.id) continue;
  const level = Number(lv) || d.level;
  const t = Date.now();
  const r = many(d, () => ROSTER(d).map((id) => outfit(id, level, TIER(d), pick === '1' ? 1 : 0)), 20);
  console.log(d.id.padEnd(9), `L${level}`, `${ROSTER(d).length} heroes `, Object.entries(r).filter(([, v]) => typeof v === 'number').map(([k, v]) => `${k} ${(v as number).toFixed(2)}`).join('  '), `${((Date.now() - t) / 20).toFixed(0)}ms`, r.why);
}
