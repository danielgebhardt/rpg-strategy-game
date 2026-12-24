/** `npx tsx tools/sims.ts [battle] [level]`: how the battles go when the computer plays both sides. */
import { BATTLES } from '../src/story/battles';
import { company, many } from '../tests/sim';
import { ROSTER } from '../tests/roster';

const [only, lv] = process.argv.slice(2);
for (const d of BATTLES) {
  if (only && only !== d.id) continue;
  const level = Number(lv) || d.level;
  const t = Date.now();
  const r = many(d, () => company(ROSTER(d), level), 20);
  console.log(d.id.padEnd(12), `L${level}`, Object.entries(r).map(([k, v]) => `${k} ${v.toFixed(2)}`).join('  '), `${((Date.now() - t) / 20).toFixed(0)}ms`);
}
