/** Contact sheets of people: `npx tsx tools/people.ts out.png [frames <id>...]` */
import { allLooks, lookFor } from '../src/art/people';
import { person, personFrames } from '../src/art/figure';
import { sheet } from './png';

const [out, mode, ...ids] = process.argv.slice(2);
if (mode === 'frames') sheet(ids.flatMap((id) => { const f = personFrames(...lookFor(id)); return [f.slice(0, 15), f.slice(15)]; }), out, 2);
else {
  const all = mode === 'some' ? ids : allLooks();
  const cells = all.flatMap((id) => [false, true].map((b) => person(...lookFor(id), 'idle0', b).render()));
  const rows = [];
  for (let i = 0; i < cells.length; i += 12) rows.push(cells.slice(i, i + 12));
  sheet(rows, out, 2);
}
