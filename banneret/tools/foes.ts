/** The numbers of everybody on the other side: `npx tsx tools/foes.ts c3` */
import { hero, start } from '../src/rules/setup.ts';
import { CAST } from '../src/story/cast.ts';
import { BATTLES } from '../src/story/battles.ts';
for (const id of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(BATTLES)) {
  const b = start(id, { units: Object.keys(CAST).map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false }, null);
  console.log(id); for (const u of b.units.filter((q) => q.side === 'enemy')) console.log('  ', `${u.name} ${u.level}`.padEnd(16), Object.entries(u.stats).map(([k, v]) => `${k}${v}`).join(' '), u.items.map((i) => i.id).join(','));
}
