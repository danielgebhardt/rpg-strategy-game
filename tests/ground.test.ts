import { describe, expect, it } from 'vitest';
import { fieldOf } from '../src/data/fields';
import { TRIALS } from '../src/data/trials';
import { think } from '../src/rules/ai';
import { ATTACK, LEDGE, act, calc, legal, order, shove, skillOf } from '../src/rules/battle';
import { footing } from '../src/rules/grid';
import { foeUnit, heroUnit, newHero } from '../src/rules/party';
import { easeFor, newBattle, startTiles } from '../src/rules/setup';
import { STEP, type Battle, type Terrain, type Unit } from '../src/rules/types';
import { battleOf, BATTLES } from '../src/story/battles';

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
describe('the maps', () => {
  it('have a ledge to push someone off wherever a deed asks for one', () => {
    for (const d of [...BATTLES, ...TRIALS.map((t) => t.def)]) {
      if (!d.deeds.some((q) => q.id === 'fall')) continue;
      const f = fieldOf(d.map);
      let n = 0;
      for (let y = 0; y < f.h; y++)
        for (let x = 0; x < f.w; x++)
          if (footing(f, x, y) && STEP.some(([dx, dy]) => footing(f, x + dx, y + dy) && f.z[y * f.w + x] - f.z[(y + dy) * f.w + x + dx] >= LEDGE)) n++;
      expect(n, d.id).toBeGreaterThan(8);
    }
  });
});
describe('a company that has lost people for good', () => {
  const party = (n: number, lost: number) => Array.from({ length: n }, (_, i) => ({ ...newHero('joss', 6), lost: i < lost }));
  const d = { ...battleOf('bells'), ease: undefined };
  it('meets weaker foes only once it can’t fill its places', () => {
    expect(easeFor(d, party(6, 0))).toBe(1);
    expect(easeFor(d, party(8, 2))).toBe(1);
    expect(easeFor(d, party(6, 1))).toBeCloseTo(0.87, 2);
    expect(easeFor(battleOf('mill'), party(3, 0))).toBe(1);
  });
  it('and they are weaker in health and blows, but worth the same', () => {
    const [a, b] = [1, 0.8].map((ease) => foeUnit('westsword', 'x', 6, 0, 0, 0, 'foe', ease));
    expect(b.mhp / a.mhp).toBeCloseTo(0.8, 1);
    expect(b.atk / a.atk).toBeCloseTo(0.8, 1);
    expect([b.level, b.worth?.gold]).toEqual([a.level, a.worth?.gold]);
  });
});
it('a guest at a post never walks', () => {
  const d = battleOf('ferry');
  const party = ['joss', 'dunstan'].map((id) => newHero(id, 11));
  const b = newBattle(d, party.map((hero, i) => ({ hero, x: startTiles(d)[i][0], y: startTiles(d)[i][1] })), { seed: 5 });
  const u = b.units.find((q) => q.id === 'osric')!;
  const at = [u.x, u.y];
  b.active = 'osric';
  for (const foe of b.units.filter((q) => q.side === 'foe')) foe.asleep = undefined;
  expect(think(b).move).toBeUndefined();
  expect([u.x, u.y]).toEqual(at);
});
it('help that lasts two turns covers two turns of one’s own', () => {
  for (const id of ['allhands', 'vigil', 'secondhelping', 'brace', 'banner', 'roar'])
    for (const g of skillOf(id).give ?? []) if (g.id === 'brave' || g.id === 'haste') expect(g.turns, id).toBe(3);
});
