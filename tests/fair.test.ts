import { describe, expect, it } from 'vitest';
import { think } from '../src/rules/ai';
import { ATTACK, SUDDEN, act, advance, calc, check, end, legal, skillOf } from '../src/rules/battle';
import { alive, byId } from '../src/rules/grid';
import { BEHIND, catchUp, heroUnit, foeUnit, meanLevel, newHero } from '../src/rules/party';
import { beats, newBattle, startTiles } from '../src/rules/setup';
import { wordsOf } from '../src/rules/shown';
import type { Battle, Unit } from '../src/rules/types';
import { battleOf, BATTLES } from '../src/story/battles';

const begin = (id: string, who: string[]) => {
  const d = battleOf(id);
  const party = who.map((h) => newHero(h, d.level));
  const ts = startTiles(d);
  return { d, party, b: newBattle(d, party.map((hero, i) => ({ hero, x: ts[i][0], y: ts[i][1] })), { seed: 7 }) };
};
/** A flat strip with these people on it. */
const strip = (us: Unit[], w = 8): Battle => ({
  id: 't', field: { w, h: 1, z: Array(w).fill(2), t: Array(w).fill('stone'), o: Array(w).fill(null), marks: {}, fx: {} }, units: us, now: 0, turn: 1, active: us[0].id, moved: false, acted: false, from: null,
  pending: [], goals: [], losses: [], flags: [], tally: {}, bag: {}, rng: 1, over: null, strikes: 3, gold: 0, drops: [], xp: {}, round: 1, n: 1,
} as Battle);

describe('a fair fight', () => {
  it('gives whoever comes to help the next turn', () => {
    for (const d0 of BATTLES)
      for (const q of (d0.beats ?? []).filter((x) => x.join?.some((j) => j.side !== 'guest') && 'round' in x.when)) {
        const { d, b, party } = begin(d0.id, ['joss', 'dunstan', 'petra']);
        for (const j of q.join!) party.some((p) => p.id === j.who) || party.push(newHero(j.who, d.level));
        for (const j of q.join!) expect(byId(b, j.who), d.id).toBeUndefined();
        const n = (q.when as { round: number }).round;
        for (let i = 0; i < 200 && b.round < n && !b.over; i++) {
          advance(b);
          if (b.round < n && b.active) end(b);
        }
        beats(b, d, party);
        expect(byId(b, q.join![0].who), d.id).toBeDefined();
        if (b.active) end(b);
        advance(b);
        expect(b.active, d.id).toBe(q.join![0].who);
      }
  });
  it('never lets a blow without a warning fell somebody in good health', () => {
    const mage = heroUnit(newHero('sorrel', 5), 1, 0, 1);
    const big = foeUnit('westsword', 'big', 30, 0, 0, 1);
    const b = strip([big, mage]);
    expect(calc(b, big, ATTACK, mage).amount).toBe(Math.round(mage.mhp * SUDDEN));
    const slow = skillOf('f_latecharge');
    expect(slow.wait).toBeGreaterThan(0);
    expect(calc(b, big, slow, mage).amount).toBeGreaterThan(mage.mhp);
    // the company's own blows know no such limit
    const joss = heroUnit(newHero('joss', 30), 0, 0, 1);
    const small = foeUnit('westsword', 'small', 1, 1, 0, 3);
    expect(calc(strip([joss, small]), joss, ATTACK, small).amount).toBeGreaterThan(small.mhp);
  });
  it('sends foes to somebody else once a person has lost much of their health since their last turn', () => {
    const [a, c] = [heroUnit(newHero('joss', 10), 0, 0, 1), heroUnit({ ...newHero('joss', 10) }, 2, 0, 3)];
    c.id = 'other';
    const f = foeUnit('westsword', 'f', 10, 1, 0, 1);
    const b = strip([f, a, c]);
    b.round = 3;
    f.move = 0;
    a.piled = 0.6;
    const p = think(b);
    expect([p.act?.x, p.act?.y]).toEqual([2, 0]);
    a.piled = 0;
    c.piled = 0.6;
    const q = think(b);
    expect([q.act?.x, q.act?.y]).toEqual([0, 0]);
  });
  it('counts that only until the next turn of whoever took them', () => {
    const f = foeUnit('westsword', 'f', 10, 1, 0, 3);
    const h = heroUnit(newHero('dunstan', 20), 0, 0, 1);
    const b = strip([f, h]);
    expect(legal(b, f, ATTACK, 0, 0)).toBe(true);
    for (let i = 0; i < 40 && !h.piled; i++) (b.acted = false), act(b, 'attack', 0, 0);
    expect(h.piled).toBeGreaterThan(0);
    f.ct = 0;
    h.ct = 100;
    b.active = null;
    advance(b);
    expect(b.active).toBe('dunstan');
    expect(h.piled).toBe(0);
  });
  it('leaves two rounds to bring back one of the company who must not be lost', () => {
    for (const [id, who] of [['wood', 'petra'], ['orchard', 'sorrel']] as const) {
      const { d, b } = begin(id, ['joss', 'dunstan', 'petra', 'sorrel', 'oswin']);
      const usual = wordsOf(b, d).loss;
      const u = byId(b, who)!;
      u.hp = 0;
      u.down = b.round;
      check(b, []);
      expect(b.over).toBeNull();
      expect(wordsOf(b, d).loss).toContain(`before the end of round ${b.round + 2}`);
      // in time
      const c: Battle = JSON.parse(JSON.stringify(b));
      const joss = byId(c, 'joss')!;
      [joss.x, joss.y] = [u.x, u.y];
      const o = c.units.find((q) => q.side === 'hero' && q.id !== 'joss' && q.id !== who)!;
      Object.assign(o, { x: u.x, y: u.y + 1 });
      Object.assign(joss, { x: u.x, y: u.y - 1 });
      c.bag = { salts: 1 };
      c.active = 'joss';
      act(c, 'i_salts', u.x, u.y);
      expect(alive(byId(c, who)!), id).toBe(true);
      expect(byId(c, who)!.down).toBeUndefined();
      expect(wordsOf(c, d).loss).toBe(usual);
      // too late
      b.now += 100 * 100;
      check(b, []);
      expect(b.over).toBe('lost');
    }
  });
  it('keeps those who stay behind within two levels, and lifts them no further', () => {
    const party = [newHero('joss', 12), newHero('petra', 10), { ...newHero('oswin', 2), lost: true }];
    expect(meanLevel(party)).toBe(11);
    const h = { ...newHero('averil', 5), xp: 40 };
    expect(catchUp(h, 11 - BEHIND)).toBe(4);
    expect(h).toMatchObject({ level: 9, xp: 0 });
    expect(catchUp(h, 3)).toBe(0);
    expect(h.level).toBe(9);
  });
});
