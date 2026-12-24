import { describe, expect, it } from 'vitest';
import { ATTACK, act, calc, legal, order, shove, skillOf } from '../src/rules/battle';
import { foeUnit, heroUnit, newHero } from '../src/rules/party';
import type { Battle, Terrain, Unit } from '../src/rules/types';

/** A strip of ground with the heights given, and a hero to act on it. */
function strip(z: number[], us: Unit[], t: Terrain[] = z.map(() => 'stone')): Battle {
  const w = z.length;
  return {
    id: 't', field: { w, h: 1, z, t, o: z.map(() => null), marks: {}, fx: {} }, units: us, now: 0, turn: 1, active: us[0].id, moved: false, acted: false, from: null, pending: [], goals: [], losses: [], flags: [], tally: {}, bag: {},
    rng: 1, over: null, strikes: 3, gold: 0, drops: [], xp: {}, round: 1, n: 1,
  };
}
const hero = (id: string, x: number, level = 10, klass?: string) => heroUnit({ ...newHero(id, level), ...(klass ? { klass } : {}) }, x, 0, 1);
const foe = (kind: string, x: number) => foeUnit(kind, kind, 10, x, 0, 3);

describe('the ground', () => {
  it('makes height worth 8% a step, up to four', () => {
    const at = (dz: number) => calc(strip([4 + dz, 4], [hero('joss', 0), foe('westsword', 1)]), hero('joss', 0), ATTACK, foe('westsword', 1)).amount;
    expect(at(2) / at(0)).toBeCloseTo(1.16, 1);
    expect(at(-2) / at(0)).toBeCloseTo(0.84, 1);
    expect(at(4)).toBe(at(9));
  });
  it('hurts and delays whoever is pushed down two steps, and not one', () => {
    for (const [drop, hurt] of [[1, false], [2, true], [4, true]] as const) {
      const f = foe('westsword', 1);
      f.ct = 50;
      const b = strip([4, 4, 4 - drop, 4 - drop], [hero('dunstan', 0), f]);
      shove(b, f, 1, 2, [], b.units[0]);
      expect(f.x).toBe(hurt ? 2 : 3);
      expect(f.hp < f.mhp).toBe(hurt);
      expect(f.ct).toBe(hurt ? 30 : 50);
    }
  });
});
describe('orders with a catch', () => {
  it('put a boss off by half, and only once between its turns', () => {
    const f = foe('corvin', 2);
    f.ct = 90;
    const b = strip([2, 2, 2], [hero('tibb', 0, 10, 'trickster'), f]);
    b.rng = 5;
    for (const want of [60, 60]) {
      b.acted = false;
      b.units[0].mp = 20;
      act(b, 'shellgame', 2, 0);
      expect(f.ct).toBe(want);
    }
    expect(order(b, 6).some((s) => s.id === f.id)).toBe(true);
  });
  it('make Settle Up stronger for each weakness', () => {
    const [u, f] = [hero('joss', 0, 10, 'reckoner'), foe('westsword', 1)];
    u.perks = [];
    const b = strip([2, 2], [u, f]);
    const plain = calc(b, u, skillOf('settle'), f).amount;
    f.st = [{ id: 'poison', turns: 2 }, { id: 'blind', turns: 2 }];
    // 30% more, give or take the rounding of a small number
    expect(Math.abs(calc(b, u, skillOf('settle'), f).amount - plain * 1.3)).toBeLessThanOrEqual(1);
  });
  it('never swap places with things, or into water that would drown somebody', () => {
    const u = hero('tibb', 0);
    const s = skillOf('sidestep');
    expect(legal(strip([2, 2, 2], [u, foe('westsword', 2)]), u, s, 2, 0)).toBe(true);
    expect(legal(strip([2, 2, 2], [u, foe('chapel', 2)]), u, s, 2, 0)).toBe(false);
    expect(legal(strip([2, 2, 0], [u, foe('sallowling', 2)], ['stone', 'stone', 'deep']), u, s, 2, 0)).toBe(false);
  });
});
