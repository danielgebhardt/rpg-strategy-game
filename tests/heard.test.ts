/** What is said in a battle has to make sense whoever is standing: nobody speaks who isn't there, and with everybody there nothing is left out. */
import { describe, expect, it } from 'vitest';
import { CAST } from '../src/data/cast';
import { VOICES } from '../src/data/voices';
import { alive } from '../src/rules/grid';
import { newHero } from '../src/rules/party';
import { beats, newBattle, startTiles, type BattleDef } from '../src/rules/setup';
import { heard } from '../src/rules/shown';
import type { Battle } from '../src/rules/types';
import { BATTLES } from '../src/story/battles';
import { ROSTER } from './roster';

const begin = (d: BattleDef) => {
  const party = ROSTER(d).map((h) => newHero(h, d.level));
  const ts = startTiles(d);
  return { party, b: newBattle(d, party.map((hero, i) => ({ hero, x: ts[i][0], y: ts[i][1] })), { seed: 7 }) };
};
/** Every beat of a battle, one after another, as the field stands once it has happened. */
function each(d: BattleDef, look: (b: Battle, q: NonNullable<BattleDef['beats']>[number]) => void, before: (b: Battle) => void = () => {}) {
  const { b, party } = begin(d);
  for (const q of d.beats ?? []) {
    beats(b, { ...d, beats: [{ ...q, when: { round: 0 }, win: undefined }] }, party);
    before(b);
    look(b, q);
  }
}

describe('lines in a battle', () => {
  for (const d of BATTLES.filter((x) => x.beats?.some((q) => q.say))) {
    it(`${d.id}: with everybody there, nothing is left out`, () => {
      each(d, (b, q) => {
        const got = heard(b, q.say ?? []);
        for (const l of q.say ?? []) {
          if (l.who) expect(l.as || CAST[l.who] || VOICES[l.who] || b.units.some((u) => u.id === l.who), `${q.id}: ${l.who} has no name`).toBeTruthy();
          // (somebody it asks for may have stayed in camp)
          if (l.needs?.some((n) => n[0] === '!' || !b.units.some((u) => u.id === n))) continue;
          expect(got.some((g) => g.text === l.text || g.text === l.or), `${q.id}: “${l.text}”`).toBe(true);
        }
      });
    });
    it(`${d.id}: nobody speaks who isn’t standing`, () => {
      for (const gone of [...new Set((d.beats ?? []).flatMap((q) => (q.say ?? []).map((l) => l.who)))].filter((w) => CAST[w]))
        each(d, (b, q) => {
          for (const l of heard(b, q.say ?? [])) expect(l.who, `${q.id} without ${gone}`).not.toBe(gone);
        }, (b) => b.units.forEach((u) => u.id === gone && (u.hp = 0)));
      each(d, (b, q) => {
        for (const l of heard(b, q.say ?? [])) if (CAST[l.who]) expect(b.units.some((u) => u.id === l.who && alive(u)), `${q.id}: ${l.who}`).toBe(true);
      }, (b) => b.units.forEach((u) => u.side === 'hero' && u.id !== 'joss' && (u.hp = 0)));
    });
  }
});
