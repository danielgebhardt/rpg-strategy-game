import { expect, it } from 'vitest';
import { MOODS, paintPortrait, SAT, SIZE } from '../src/art/portrait';
import { CAST } from '../src/data/cast';
import { CLASSES } from '../src/data/classes';
import { allLooks, isPerson } from '../src/art/people';

const key = (id: string, mood = MOODS[0]) => Buffer.from(paintPortrait(id, mood).data).toString('base64');

it('has a face of their own for everyone in the company, and clothes for each promotion', { timeout: 60_000 }, () => {
  for (const p of Object.values(CAST)) {
    expect(SAT, p.id).toContain(p.id);
    const all = [p.id, ...(CLASSES[p.klass].into ?? []).map((k) => `${p.id}:${k}`)].map((id) => key(id));
    expect(new Set(all).size, p.id).toBe(all.length);
  }
  for (const id of SAT) expect(isPerson(id) || id === 'wren', id).toBe(true);
});
it('shows six different moods', { timeout: 60_000 }, () => {
  for (const id of SAT) expect(new Set(MOODS.map((m) => key(id, m))).size, id).toBe(MOODS.length);
});
it('stands on the foot of the picture, with room over the head', { timeout: 60_000 }, () => {
  for (const id of [...new Set([...SAT, ...allLooks()])]) {
    const p = paintPortrait(id);
    expect([p.w, p.h]).toEqual([SIZE, SIZE]);
    const row = (y: number) => Array.from({ length: SIZE }, (_, x) => p.get(x, y) !== null).filter(Boolean).length;
    expect(row(SIZE - 1), `${id}: foot`).toBeGreaterThan(60);
    expect(row(0), `${id}: top`).toBeLessThan(16);
  }
});
