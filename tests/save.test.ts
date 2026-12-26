import { describe, expect, it } from 'vitest';
import { hear, keptByHand, mend, mendBattle, newGame } from '../src/game/save';
import { advance, end } from '../src/rules/battle';
import { levelFor, newBattle, startTiles } from '../src/rules/setup';
import { battleOf } from '../src/story/battles';
import { newHero } from '../src/rules/party';
import { sidesOwed } from '../src/story/route';

const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
describe('a save', () => {
  it('comes back the way it was written', () => {
    const g = newGame(true);
    g.step = 9;
    g.strikes = 4;
    g.flags = ['scene:c1_morning'];
    g.party[1].lost = true;
    g.done.bridge = { deeds: ['whole'], rounds: 6 };
    // nobody has fallen for good until it says so
    const all = { ...copy(g), party: copy(g.party).map((p) => ({ ...p, lost: !!p.lost })) };
    expect(copy(mend(copy(g)))).toEqual(all);
  });
  it('is put right where something is wrong with it', () => {
    const g = copy(newGame(false)) as any;
    g.gold = 'lots';
    g.bag = { salve: 2, nosuchthing: 3, tonic: -1 };
    g.party[0].klass = 'emperor';
    g.party[0].gear.weapon = 'salve';
    g.party[1].level = 9999;
    g.party.push({ id: 'nobody' }, copy(g.party[2]));
    g.flags = ['a', 'a', 7];
    g.step = -3;
    g.fight = { id: 'bridge' };
    const m = mend(g)!;
    expect(m.gold).toBe(0);
    expect(m.bag).toEqual({ salve: 2 });
    expect(m.party.map((p) => p.id)).toEqual(['joss', 'dunstan', 'petra']);
    expect(m.party[0].klass).toBe(newHero('joss').klass);
    expect(m.party[0].gear.weapon).toBeUndefined();
    expect(m.party[1].level).toBe(99);
    expect([m.flags, m.step, m.fight]).toEqual([['a'], 0, undefined]);
  });
  it('is nothing at all when there is nothing to save', () => {
    for (const x of [null, 3, {}, { v: 2, party: [] }, { v: 1, party: [] }]) expect(mend(x)).toBeNull();
  });
});
it('knows whether the autosave is the only place that has the latest of a game', () => {
  const g = { ...newGame(false), born: 1, played: 600000 };
  expect(keptByHand(g, [null, null])).toBe(false);
  expect(keptByHand(g, [{ ...g }])).toBe(true);
  expect(keptByHand(g, [{ ...g, played: 300000 }])).toBe(false);
  expect(keptByHand(g, [{ ...g, born: 2 }])).toBe(false);
});
it('still owes the scene and the newcomer of a battle off the road until they have come', () => {
  const g = newGame(false);
  const owed = () => sidesOwed(g).map((q) => q.battle);
  expect(owed()).toEqual([]);
  const wood = { deeds: [], rounds: 5 };
  g.done.wood = wood;
  expect(owed()).toEqual(['wood']);
  g.flags.push('scene:c1_bett');
  expect(owed()).toEqual(['wood']);
  g.party.push(newHero('bett'));
  expect(owed()).toEqual([]);
  // the scene is over and done with once the company has moved on
  g.flags = [];
  expect(owed()).toEqual(['wood']);
  g.done.bells = wood;
  expect(owed()).toEqual([]);
});
it('fights a battle at its own level, or a little lower or higher to suit the company', () => {
  const d = battleOf('weir');
  const at = (n: number) => ['joss', 'dunstan'].map((id) => newHero(id, n));
  expect(levelFor(d, at(5))).toBe(d.level - 1);
  expect(levelFor(d, at(d.level))).toBe(d.level);
  expect(levelFor(d, at(d.level + 4))).toBe(d.level + 2);
  expect(levelFor(d, at(d.level + 4), true)).toBe(d.level + 4);
});

describe('a battle in the middle of a save', () => {
  const g = newGame(false);
  const kept = () => {
    const d = battleOf('mill');
    const b = newBattle(d, g.party.map((hero, i) => ({ hero, x: startTiles(d)[i][0], y: startTiles(d)[i][1] })), { seed: 3, bag: { salve: 1 } });
    return copy(b) as any;
  };
  it('comes back as it was', () => {
    const b = kept();
    const m = mend({ ...copy(g), fight: { id: 'mill', b, book: [] } })!;
    expect(m.fight!.b).toEqual(copy(b));
    expect(m.broken).toBeUndefined();
  });
  it('can be played when an older version left something out', () => {
    const b = kept();
    for (const k of ['pending', 'flags', 'drops', 'tally', 'bag', 'xp', 'from', 'round', 'strikes', 'n']) delete b[k];
    delete b.field.fx;
    for (const u of b.units) for (const k of ['st', 'perks', 'ct', 'eva', 'jump', 'dir']) delete u[k];
    b.units[0].skills.push('nosuchskill');
    b.active = 'nobody';
    const m = mendBattle(b)!;
    expect(m).not.toBeNull();
    for (let i = 0; i < 12 && !m.over; i++) {
      advance(m);
      if (m.active) end(m, 0);
    }
    expect(m.now).toBeGreaterThan(0);
  });
  it('is dropped, and nothing else is, when it can’t be played', () => {
    const cases: ((b: any) => void)[] = [(b) => delete b.units, (b) => (b.units = []), (b) => delete b.field, (b) => b.field.t.pop(), (b) => delete b.goals];
    for (const wreck of cases) {
      const b = kept();
      wreck(b);
      const m = mend({ ...copy(g), gold: 77, step: 4, fight: { id: 'mill', b, book: [] } })!;
      expect([m.fight, m.broken, m.gold, m.step]).toEqual([undefined, 'mill', 77, 4]);
    }
  });
});

describe('what people have said', () => {
  const t = (n: number, lines = 10) => Array.from({ length: lines }, (_, i): [string, string] => ['Joss', `Talk ${n}, line ${i}.`]);
  it('keeps the newest talks, and one that is heard again only once', () => {
    const g = newGame(false);
    for (let n = 0; n < 20; n++) hear(g, t(n));
    expect(g.said.at(-1)).toEqual(t(19));
    expect(g.said.flat().length).toBeLessThanOrEqual(90);
    hear(g, t(15));
    expect(g.said.filter((q) => q[0][1] === 'Talk 15, line 0.').length).toBe(1);
    expect(g.said.at(-1)).toEqual(t(15));
    hear(g, []);
    expect(g.said.at(-1)).toEqual(t(15));
  });
  it('is missing from an older save, and comes back from a new one', () => {
    const g = newGame(false);
    hear(g, t(1));
    expect(mend(JSON.parse(JSON.stringify(g)))!.said).toEqual([t(1)]);
    const { said, ...old } = JSON.parse(JSON.stringify(g));
    expect(said.length).toBe(1);
    expect(mend(old)!.said).toEqual([]);
    expect(mend({ ...old, said: [[], 'x', [['a']], t(2)] })!.said).toEqual([t(2)]);
  });
});
