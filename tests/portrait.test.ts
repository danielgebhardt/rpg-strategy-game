import { expect, it } from 'vitest';
import { MOODS, paintPortrait, SAT } from '../src/art/portrait';
import { CAST } from '../src/data/cast';
import { CLASSES } from '../src/data/classes';
import { allLooks, isPerson } from '../src/art/people';

const key = (id: string, mood = MOODS[0]) => paintPortrait(id, mood);

it('has a face of their own for everyone in the company, and clothes for each promotion', () => {
  for (const p of Object.values(CAST)) {
    expect(SAT, p.id).toContain(p.id);
    const all = [p.id, ...(CLASSES[p.klass].into ?? []).map((k) => `${p.id}:${k}`)].map((id) => key(id));
    expect(new Set(all).size, p.id).toBe(all.length);
  }
  for (const id of SAT) expect(isPerson(id) || id === 'wren', id).toBe(true);
});
it('shows six different moods', () => {
  for (const id of SAT) expect(new Set(MOODS.map((m) => key(id, m))).size, id).toBe(MOODS.length);
});
it('draws every look of people.ts without a broken number or a part that is missing', () => {
  for (const id of new Set([...SAT, ...allLooks()]))
    for (const m of MOODS) {
      const svg = paintPortrait(id, m);
      expect(svg, `${id} ${m}`).not.toMatch(/NaN|undefined|Infinity/);
      const ids = new Set([...svg.matchAll(/ id="(\w+)"/g)].map((q) => q[1]));
      for (const [, ref] of svg.matchAll(/url\(#(\w+)\)/g)) expect(ids.has(ref), `${id}: ${ref}`).toBe(true);
      expect(svg.match(/<g[ >]/g)?.length, id).toBe(svg.match(/<\/g>/g)?.length);
    }
});
