import { describe, expect, it } from 'vitest';
import { BATTLES } from '../src/story/battles';
import { fieldOf } from '../src/data/fields';
import { FOES } from '../src/data/foes';
import { CAST } from '../src/data/cast';
import { VOICES } from '../src/data/voices';
import { newBattle, startTiles } from '../src/rules/setup';
import { newHero } from '../src/rules/party';
import { distances, footing, unitAt } from '../src/rules/grid';
import { isPerson } from '../src/art/people';
import { isBeast } from '../src/art/beasts';
import { ROSTER } from './roster';
import { TRIALS } from '../src/data/trials';

for (const d of [...BATTLES, ...TRIALS.map((t) => t.def)])
  describe(d.name, () => {
    const { t, z, m } = d.map;
    it('has a map whose three pictures are the same size', () => {
      const w = t[0].length;
      for (const p of [t, z, m ?? []]) {
        expect(p.length).toBe(t.length);
        p.forEach((r, y) => expect(r.length, `row ${y}: ${r}`).toBe(w));
      }
    });
    const f = fieldOf(d.map);
    const party = (TRIALS.find((t) => t.def === d)?.who ?? ROSTER(d)).map((id) => newHero(id, d.level));
    const tiles = startTiles(d);
    it('has room for the company', () => {
      expect(tiles.length).toBeGreaterThanOrEqual(d.max);
      for (const [x, y] of tiles) expect(footing(f, x, y), `${x},${y}`).toBe(true);
      expect(new Set(tiles.map(String)).size).toBe(tiles.length);
    });
    it('puts everyone on ground they can stand on, one to a tile', () => {
      const b = newBattle(d, party.slice(0, d.max).map((hero, i) => ({ hero, x: tiles[i][0], y: tiles[i][1] })));
      for (const u of b.units) {
        expect(footing(b.field, u.x, u.y, u), `${u.name} at ${u.x},${u.y}`).toBe(true);
        expect(unitAt(b, u.x, u.y)).toBe(u);
      }
      // everybody can be got at
      const h = b.units.find((u) => u.side === 'hero')!;
      // (at low water, where the river rises and falls)
      const free = { ...b, field: f, units: [h] };
      const far = distances(free, { ...h, jump: 3 }, h.x, h.y);
      for (const u of b.units) if (u.side === 'foe' && !u.perks.includes('swim')) expect(far.has(u.y * f.w + u.x), `${u.name} at ${u.x},${u.y} is out of reach`).toBe(true);
    });
    it('names marks, people and foes that exist', () => {
      const marks = new Set(Object.keys(f.marks));
      const places = [...d.foes, ...(d.beats ?? []).flatMap((q) => q.come ?? [])];
      for (const p of places) {
        expect(FOES[p.foe], p.foe).toBeTruthy();
        if (typeof p.at === 'string') expect(marks.has(p.at), `mark ${p.at}`).toBe(true);
        const look = FOES[p.foe].look;
        expect(look.startsWith('thing:') || isBeast(look) || isPerson(look), look).toBe(true);
      }
      for (const q of [...(d.guests ?? []), ...(d.beats ?? []).flatMap((x) => x.join ?? [])]) {
        expect(CAST[q.who], q.who).toBeTruthy();
        if (typeof q.at === 'string') expect(marks.has(q.at), `mark ${q.at}`).toBe(true);
      }
      for (const l of (d.beats ?? []).flatMap((x) => x.say ?? [])) if (l.who) expect(CAST[l.who] ?? VOICES[l.who], l.who).toBeTruthy();
      if (d.flee) expect(marks.has(d.flee)).toBe(true);
      expect(d.deeds.length).toBe(3);
    });
  });
