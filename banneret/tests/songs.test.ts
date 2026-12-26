import { expect, it } from 'vitest';
import { SONGS } from '../src/audio/songs.ts';
import { parse } from '../src/audio/engine.ts';
for (const [id, s] of Object.entries(SONGS)) it(`${id}: every part fits the song`, () => {
  const long = s.parts.map((p) => parse(p.notes).len), all = Math.max(...long);
  expect(long.filter((l) => all % l !== 0), long.join()).toEqual([]); expect(all % 8).toBe(0);
  for (const p of s.parts) if (p.inst !== 'drum') for (const n of parse(p.notes).notes) for (const w of n.what) expect(w).toMatch(/^[a-g][#b]?\d$/);
});
