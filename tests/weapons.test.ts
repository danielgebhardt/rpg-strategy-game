import { describe, expect, it } from 'vitest';
import { GEARS } from '../src/data/items';
import { PERKS, WEAPON_RULES } from '../src/data/perks';
import { facts, skillTip } from '../src/data/facts';
import { ATTACK, act, calc, forecast, rehearse, skillOf } from '../src/rules/battle';
import { inRange } from '../src/rules/grid';
import { foeUnit, heroUnit, newHero } from '../src/rules/party';
import type { Battle, Terrain, Unit } from '../src/rules/types';

/** A strip of even ground, and those who stand on it. The first has the turn. */
function strip(n: number, us: Unit[], t: Terrain[] = []): Battle {
  return {
    id: 't', field: { w: n, h: 1, z: Array(n).fill(2), t: Array.from({ length: n }, (_, i) => t[i] ?? 'stone'), o: Array(n).fill(null), marks: {}, fx: {} }, units: us, now: 0, turn: 1, active: us[0].id, moved: false, acted: false, from: null,
    pending: [], goals: [], losses: [], flags: [], tally: {}, bag: {}, rng: 1, over: null, strikes: 3, gold: 0, drops: [], xp: {}, round: 1, n: 1,
  };
}
const OWNER: Record<string, string> = { sword: 'joss', hammer: 'dunstan', bow: 'petra', rod: 'sorrel', staff: 'oswin', spear: 'averil', dagger: 'tibb', axe: 'bett' };
/** the owner of such a weapon, with nothing about them but what it does */
const armed = (id: string, x: number, rule = true): Unit => {
  const g = GEARS[id];
  const h = newHero(OWNER[g.kind!], 10);
  h.gear.weapon = id;
  const u = heroUnit(h, x, 0, 1);
  u.perks = rule ? (g.perks ?? []) : [];
  if (!rule) u.reach = heroUnit(newHero(h.id, 10), x, 0, 1).reach;
  u.mp = u.mmp = 30;
  return u;
};
/** faces west, toward the one who strikes */
const foe = (x: number, kind = 'westsword') => {
  const f = foeUnit(kind, `${kind}${x}`, 14, x, 0, 3);
  f.eva = 0;
  f.hp = f.mhp = 400;
  f.reaction = undefined;
  return f;
};
/** how much harder a weapon hits for its rule */
const gain = (id: string, make: (u: Unit) => Battle, skill = ATTACK, on = 1) => {
  const [a, b] = [true, false].map((r) => {
    const c = make(armed(id, 0, r));
    return calc(c, c.units[0], skill, c.units[on]).amount;
  });
  return a / b;
};
const weapons = Object.values(GEARS).filter((g) => g.slot === 'weapon');

describe('weapons', () => {
  it('come in one step a chapter, each a good deal better than the last', () => {
    for (const kind of Object.keys(OWNER)) {
      const all = weapons.filter((g) => g.kind === kind);
      const steps = [...new Set(all.map((g) => g.from ?? 0))].sort((a, b) => a - b);
      expect(steps, kind).toEqual([0, 2, 6, 12, 18]);
      const power = steps.map((s) => Math.max(...all.filter((g) => g.from === s).map((g) => Math.max(g.atk ?? 0, g.mag ?? 0))));
      for (let i = 1; i < power.length; i++) expect(power[i] - power[i - 1], `${kind} ${i}`).toBeGreaterThanOrEqual(3);
      // the two of chapter 2 differ in nothing but what they do
      const [p, q] = all.filter((g) => g.from === 6);
      expect([p.atk, p.mag, p.price]).toEqual([q.atk, q.mag, q.price]);
      expect(p.perks).not.toEqual(q.perks);
    }
  });
  it('have a rule from chapter 2 on, said in words', () => {
    for (const g of weapons) {
      if ((g.from ?? 0) < 6) expect(g.perks, g.id).toBeUndefined();
      else expect(g.move || g.perks?.length === 1, g.id).toBeTruthy();
      for (const p of g.perks ?? []) expect(WEAPON_RULES.has(p) && PERKS[p], `${g.id}: ${p}`).toBeTruthy();
    }
    const worn = new Set(weapons.flatMap((g) => g.perks ?? []));
    for (const p of WEAPON_RULES) expect(worn.has(p), p).toBe(true);
    expect(skillTip(ATTACK, armed('bellhammer', 0))).toContain('Long Echo');
    expect(facts(ATTACK, armed('halberdaxe', 0))).toContain('Range 1 to 2');
  });
});

describe('what a weapon does', () => {
  it('to how hard a blow lands', () => {
    const two = (u: Unit) => strip(6, [u, foe(1)]);
    expect(gain('riverglass', two)).toBe(1);
    expect(gain('riverglass', (u) => strip(6, [u, foe(1)], ['stone', 'stone', 'shallow']))).toBeCloseTo(1.2, 1);
    expect(gain('knightsword', two)).toBeCloseTo(1.15, 1);
    expect(gain('knightsword', (u) => { const b = two(u); b.units[1].hp = 1; return b; })).toBe(1);
    expect(gain('tourneyhammer', two)).toBe(1);
    expect(gain('tourneyhammer', (u) => { const b = two(u); b.units[1].heavy = true; return b; })).toBeCloseTo(1.25, 1);
    expect(gain('heronbow', (u) => strip(6, [u, foe(3)]))).toBe(1);
    expect(gain('heronbow', (u) => strip(6, [u, foe(4)]))).toBeCloseTo(1.2, 1);
    expect(gain('stormrod', two, skillOf('spark'))).toBeCloseTo(1.2, 1);
    expect(gain('stormrod', two, skillOf('ember'))).toBe(1);
    expect(gain('staglance', two)).toBe(1);
    expect(gain('staglance', (u) => strip(6, [u, foe(2)]))).toBeCloseTo(1.15, 1);
    expect(gain('lists', two)).toBeCloseTo(1.15, 1);
    expect(gain('lists', (u) => { u.hp--; return two(u); })).toBe(1);
    expect(gain('wickknife', two)).toBe(1);
    expect(gain('wickknife', (u) => { const b = two(u); b.units[1].dir = 0; return b; })).toBeCloseTo(1.2, 1);
    expect(gain('bearded', (u) => { const b = two(u); b.units[1].st.push({ id: 'guard', turns: 2 }); return b; })).toBeCloseTo(1 / 0.65, 1);
    expect(gain('widowoak', two)).toBe(1);
    expect(gain('widowoak', (u) => { u.x = 1; return strip(6, [u, foe(0), foe(2)]); })).toBeCloseTo(1.15, 1);
    const low = (u: Unit) => { const b = two(u); b.field.z[0] = 0; return b; };
    expect(gain('millaxe', low)).toBeCloseTo(1 / 0.84, 1);
    expect(gain('millaxe', (u) => { const b = two(u); b.field.z[0] = 4; return b; })).toBe(1);
  });
  it('to a friend on the next tile', () => {
    const [u, f] = [armed('huntingbow', 1), foe(4)];
    const plain = calc(strip(6, [u, f, armed('officersword', 0, false)]), u, ATTACK, f).amount;
    expect(calc(strip(6, [u, f, armed('officersword', 0)]), u, ATTACK, f).amount / plain).toBeCloseTo(1.1, 1);
  });
  it('to where somebody ends up', () => {
    const go = (id: string, skill: string, at = 1, rule = true) => {
      const b = strip(7, [armed(id, 0, rule), foe(at)]);
      const seen = rehearse(b, b.units[0].id, skill, at, 0).after.units[1].x;
      act(b, skill, at, 0);
      expect(b.units[1].x, `${id}: shown`).toBe(seen);
      return b.units[1].x;
    };
    expect(go('piledriver', 'bash')).toBe(4);
    expect(go('piledriver', 'attack')).toBe(1);
    expect(go('millhammer', 'attack')).toBe(2);
    expect(go('millhammer', 'attack', 1, false)).toBe(1);
    expect(go('crowbow', 'attack', 3)).toBe(4);
    expect(go('sailrod', 'ember', 2)).toBe(3);
    expect(go('eelspear', 'attack', 2)).toBe(1);
    expect(go('eelspear', 'attack', 1)).toBe(1);
  });
  it('to how far it reaches, and whether it can be dodged', () => {
    const near = (id: string, x: number, skill = ATTACK) => { const u = armed(id, 0); return inRange(strip(8, [u, foe(x)]), u, skill, x, 0); };
    expect([near('huntingbow', 1), near('scoutbow', 1), near('scoutbow', 5)]).toEqual([false, true, true]);
    expect([near('fellingaxe', 2), near('halberdaxe', 2), near('halberdaxe', 3)]).toEqual([false, true, false]);
    const far = skillOf('mend').range[1];
    expect([near('begstaff', far + 1, skillOf('mend')), near('ladder', far + 1, skillOf('mend'))]).toEqual([false, true]);
    const chance = (id: string) => { const f = foe(3); f.eva = 30; const u = armed(id, 0); return calc(strip(6, [u, f]), u, ATTACK, f).chance; };
    expect([chance('huntingbow'), chance('stagbow')]).toEqual([70, 100]);
  });
  it('to the state somebody is in, and shows it beforehand', () => {
    const hit = (id: string, skill = 'attack', change: (f: Unit) => void = () => {}) => {
      const f = foe(1);
      f.ct = 50;
      change(f);
      const b = strip(6, [armed(id, 0), f]);
      const give = forecast(b, b.units[0], skillOf(skill), 1, 0)[0].give;
      const back = rehearse(b, b.units[0].id, skill, 1, 0).back.length;
      act(b, skill, 1, 0);
      return { f, give, back, u: b.units[0] };
    };
    expect(hit('bellhammer').f.ct).toBe(40);
    expect(hit('hatpin').give).toEqual(['hush']);
    expect(hit('hatpin').f.st.map((s) => s.id)).toEqual(['hush']);
    expect(hit('hatpin', 'attack', (f) => (f.boss = true)).f.st).toEqual([]);
    expect(hit('letteropener').give).toEqual([]);
    expect(hit('letteropener', 'attack', (f) => (f.dir = 1)).give).toEqual(['open']);
    expect(hit('pitchfork').f.dir).toBe(1);
    expect(hit('frostrod', 'frost').f.st.map((s) => s.id)).toEqual(['slow']);
    const counter = (f: Unit) => (f.reaction = 'counter');
    expect([hit('stiletto', 'attack', counter).back, hit('silverfang', 'attack', counter).back]).toEqual([1, 0]);
    expect(hit('silverfang', 'attack', counter).u.hp).toBe(hit('silverfang').u.mhp);
    const reaped = hit('blackthorn', 'ember', (f) => (f.hp = 1)).u;
    expect(reaped.mp).toBe(Math.min(30, 30 - skillOf('ember').mp + 6));
  });
  it('to those who are healed', () => {
    const heal = (id: string) => {
      const [u, o] = [armed(id, 0), armed('garrisonsword', 1)];
      u.hp = 10;
      o.hp = 5;
      o.st.push({ id: 'blind', turns: 3 });
      const b = strip(4, [u, o]);
      act(b, 'mend', 1, 0);
      return { u, o };
    };
    const plain = heal('begstaff');
    expect([plain.u.hp, plain.o.st.map((s) => s.id)]).toEqual([10, ['blind']]);
    expect(heal('lampstaff').o.st).toEqual([]);
    const cup = heal('spanstaff');
    expect(cup.u.hp).toBe(10 + Math.round((cup.o.hp - 5) / 4));
    expect(heal('courtstaff').o.st.map((s) => s.id)).toEqual(['blind', 'guard']);
  });
});
