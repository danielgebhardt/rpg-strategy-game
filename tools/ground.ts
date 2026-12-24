/** `npx tsx tools/ground.ts [battle]`: what each map has to offer: ledges to be pushed off, water, steps up and down, and where the company starts. */
import { fieldOf } from '../src/data/fields';
import { LEDGE } from '../src/rules/battle';
import { footing } from '../src/rules/grid';
import { STEP } from '../src/rules/types';
import { BATTLES } from '../src/story/battles';

for (const d of BATTLES) {
  if (process.argv[2] && process.argv[2] !== d.id) continue;
  const f = fieldOf(d.map);
  const n = { floor: 0, ledge: 0, water: 0 };
  const zs: number[] = [];
  for (let y = 0; y < f.h; y++)
    for (let x = 0; x < f.w; x++) {
      if (!footing(f, x, y)) continue;
      const z = f.z[y * f.w + x];
      const round = STEP.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, c]) => a >= 0 && c >= 0 && a < f.w && c < f.h);
      n.floor++;
      zs.push(z);
      if (round.some(([a, c]) => footing(f, a, c) && z - f.z[c * f.w + a] >= LEDGE)) n.ledge++;
      if (round.some(([a, c]) => f.t[c * f.w + a] === 'deep')) n.water++;
    }
  console.log(d.id.padEnd(9), `${f.w}×${f.h}, ${n.floor} tiles to stand on, heights ${Math.min(...zs)} to ${Math.max(...zs)}, ${n.ledge} on a ledge, ${n.water} beside deep water, the company starts at ${[...new Set((f.marks.d ?? []).map(([x, y]) => f.z[y * f.w + x]))].join(' and ')}`);
}
