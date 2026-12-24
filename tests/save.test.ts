import { describe, expect, it } from 'vitest';
import { keptByHand, mend, newGame } from '../src/game/save';
import { levelFor } from '../src/rules/setup';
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
  expect(levelFor(d, at(d.level + 4))).toBe(d.level + 3);
  expect(levelFor(d, at(d.level + 4), true)).toBe(d.level + 4);
});
