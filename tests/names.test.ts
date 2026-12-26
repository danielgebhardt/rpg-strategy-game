import { describe, expect, it } from 'vitest';
import { letterOf, missedOf, named } from '../src/rules/shown';
import { newBattle, startTiles } from '../src/rules/setup';
import { newHero } from '../src/rules/party';
import { FOES } from '../src/data/foes';
import { BATTLES, battleOf } from '../src/story/battles';
import { FIRST, LATER, LESSONS } from '../src/story/lessons';

const of = (id: string) => {
  const d = battleOf(id);
  return newBattle(d, ['joss', 'dunstan', 'petra'].map((h, i) => ({ hero: newHero(h, d.level), x: startTiles(d)[i][0], y: startTiles(d)[i][1] })));
};
describe('names in a battle', () => {
  it('tell two of a kind apart, and leave everyone else’s alone', () => {
    for (const d of BATTLES) {
      const b = of(d.id);
      const names = b.units.map((u) => named(b, u));
      expect(new Set(names).size, d.id).toBe(names.length);
      for (const u of b.units) if (u.side === 'hero') expect(letterOf(b, u)).toBe('');
    }
  });
  it('are short enough for the bar along the top', () => {
    for (const f of Object.values(FOES)) if (f.short) expect(f.short.length, f.id).toBeLessThan(10);
  });
});
describe('deeds', () => {
  it('are only crossed out once nothing can save them', () => {
    for (const d of BATTLES) {
      const b = of(d.id);
      const missed = missedOf(d);
      expect(missed(b).some(Boolean), d.id).toBe(false);
      b.tally.lost = 1;
      const i = d.deeds.findIndex((q) => /[Nn]obody in the company falls/.test(q.text));
      if (i >= 0) expect(missed(b)[i], d.id).toBe(true);
    }
  });
});
it('lessons have names of their own, and are short', () => {
  expect(new Set(LESSONS.map((l) => l.id)).size).toBe(FIRST.length + LATER.length);
  for (const l of LESSONS) expect((l.finger ?? l.text).length, l.id).toBeLessThan(260);
});
