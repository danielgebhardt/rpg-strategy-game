/** What must hold in any battle, whatever anybody orders. The computer's own play is too sensible to find most of what goes wrong here. */
import { describe, expect, it } from 'vitest';
import { think } from '../src/rules/ai';
import { act, advance, end, legal, move, order, rand, rehearse, skillOf } from '../src/rules/battle';
import { alive, at, byId, dist, footing, reach, unitAt } from '../src/rules/grid';
import { autoTurn } from '../src/rules/play';
import { outfit } from '../src/rules/outfit';
import { foeUnit, heroUnit, newHero, type Hero } from '../src/rules/party';
import { beats, newBattle, startTiles, type BattleDef } from '../src/rules/setup';
import type { Battle, Dir, Ev, Terrain, Unit } from '../src/rules/types';
import { BATTLES, battleOf } from '../src/story/battles';
import { TRIALS } from '../src/data/trials';

const ALL = [...BATTLES, ...TRIALS.map((t) => t.def)];
const JOINS: [number, string[]][] = [[1, ['joss', 'dunstan', 'petra']], [2, ['sorrel']], [4, ['oswin']], [5, ['averil']], [6, ['tibb', 'bett', 'osric']]];
/** The company as it might be at a battle, everybody promoted one way or the other. */
const company = (d: BattleDef, tier: 0 | 1): Hero[] => JOINS.flatMap(([lv, who]) => (d.level >= lv ? who : [])).filter((id) => !d.without?.includes(id)).map((id) => outfit(id, d.level, tier));
const start = (d: BattleDef, party: Hero[], seed: number) => {
  const ts = startTiles(d);
  const must = [...party].sort((p, q) => +!!d.must?.includes(q.id) - +!!d.must?.includes(p.id));
  return newBattle(d, must.slice(0, Math.min(d.max, ts.length)).map((hero, i) => ({ hero, x: ts[i][0], y: ts[i][1] })), { seed, bag: { salve: 2, firepot: 2, salts: 1 } });
};

/** Everybody somewhere they can be, one to a tile, with a sensible amount of health. */
function sound(b: Battle, what: string) {
  const seen = new Map<number, string>();
  for (const u of b.units) {
    expect(u.hp >= 0 && u.hp <= u.mhp && Number.isFinite(u.ct), `${what}: ${u.id} has ${u.hp} of ${u.mhp}`).toBe(true);
    if (!alive(u)) continue;
    const i = at(b.field, u.x, u.y);
    expect(seen.has(i), `${what}: ${u.id} and ${seen.get(i)} on one tile`).toBe(false);
    seen.set(i, u.id);
    if (!u.thing) expect(footing(b.field, u.x, u.y, u), `${what}: ${u.id} stands on ${b.field.t[i]} ${b.field.o[i]} ${b.field.fx[i]?.id}`).toBe(true);
  }
}
/** Nobody does anything after falling, unless they are brought back up. */
function living(b0: Unit[], evs: Ev[], what: string) {
  const down = new Set(b0.filter((u) => u.hp <= 0).map((u) => u.id));
  for (const e of evs) {
    if (e.t === 'rise') down.delete(e.id);
    if ((e.t === 'use' || e.t === 'walk' || e.t === 'counter' || e.t === 'follow') && down.has(e.id)) throw new Error(`${what}: ${e.id} ${e.t} after falling`);
    if (e.t === 'fall') down.add(e.id);
  }
}

/** Every order that is allowed right now, by a tile and a skill at random. */
function wild(b: Battle, u: Unit, pick: () => number): { skill: string; x: number; y: number } | null {
  const skills = ['attack', ...u.skills, ...(u.side === 'hero' ? Object.keys(b.bag).filter((k) => b.bag[k] > 0).map((k) => `i_${k}`) : [])].filter((s) => skillOf(s));
  for (let n = 0; n < 30; n++) {
    const s = skills[Math.floor(pick() * skills.length)];
    const [x, y] = [u.x + Math.floor(pick() * 13) - 6, u.y + Math.floor(pick() * 13) - 6];
    if (legal(b, u, skillOf(s), x, y)) return { skill: s, x, y };
  }
  return null;
}

describe('any order that is allowed', () => {
  // more of them on request: GAMES=40 npx vitest run tests/rules.test.ts
  const GAMES = Number(process.env.GAMES ?? 2);
  for (const d of ALL)
    it(`leaves ${d.id} in good order, and does what was shown`, () => {
      for (let g = 0; g < GAMES; g++) {
        const luck = { rng: g * 7717 + 5 } as Battle;
        const pick = () => rand(luck);
        const party = company(d, (g % 2) as 0 | 1);
        const b = start(d, party, g * 101 + 3);
        sound(b, `${d.id} at the start`);
        for (let n = 0; n < 160 && !b.over; n++) {
          const was = b.units.map((u) => ({ ...u }));
          const evs = [...advance(b), ...beats(b, d, party)];
          living(was, evs, d.id);
          sound(b, `${d.id} turn ${b.turn}`);
          if (b.over || !b.active) continue;
          const u = byId(b, b.active)!;
          if (u.side === 'foe' || pick() < 0.25) {
            living(b.units.map((q) => ({ ...q })), autoTurn(b, d, party), d.id);
            sound(b, `${d.id} turn ${b.turn}, played`);
            continue;
          }
          const ways = [...reach(b, u).values()];
          const to = ways[Math.floor(pick() * ways.length)];
          const evs2: Ev[] = [];
          const mine = b.units.map((q) => ({ ...q }));
          if (pick() < 0.7 && to && (to.x !== u.x || to.y !== u.y)) evs2.push(...move(b, to.x, to.y));
          const o = alive(u) && !b.over ? wild(b, u, pick) : null;
          if (o) {
            // nothing left to luck: then what is shown beforehand is what happens, to the last point and place
            const s = skillOf(o.skill);
            const seen = rehearse(b, u.id, o.skill, o.x, o.y);
            const sure = seen.hits.every((h) => h.chance >= 100) && seen.back.every((q) => q.chance >= 100) && !s.give?.some((q) => (q.chance ?? 100) < 100) && s.hit === undefined;
            const hp = new Map(b.units.map((q) => [q.id, q.hp]));
            const now = act(b, o.skill, o.x, o.y);
            evs2.push(...now);
            if (sure) {
              const [p, q] = [seen.after, b].map((x) => x.units.map((v) => `${v.id} ${v.x},${v.y} ${v.hp} ${Math.round(v.ct)}`));
              expect(p, `${d.id}: ${o.skill} by ${u.id}`).toEqual(q);
              if (!b.over) expect(order(seen.after, 8).map((z) => z.id)).toEqual(order(b, 8).map((z) => z.id));
              for (const h of seen.hits) {
                const t = byId(b, h.id)!;
                if (h.amount < 0 || s.rule === 'raise' || s.wait || t.used?.includes('secondwind')) continue;
                const cost = h.amount + (h.flank?.reduce((a, c) => a + c.amount, 0) ?? 0) + (h.also?.reduce((a, c) => a + c.amount, 0) ?? 0);
                const lost = now.reduce((a, e) => a + (e.t === 'dmg' && e.id === h.id ? e.n : 0), 0) - (h.id === u.id ? seen.back.reduce((a, c) => a + c.amount, 0) : 0);
                expect(cost, `${d.id}: ${o.skill} by ${u.id} on ${h.id}, who had ${hp.get(h.id)}`).toBe(lost);
              }
            }
          }
          living(mine, evs2, d.id);
          evs2.length = 0;
          beats(b, d, party);
          sound(b, `${d.id} turn ${b.turn}, ${o?.skill}`);
          if (!b.over && b.active === u.id) end(b, Math.floor(pick() * 4) as Dir);
          sound(b, `${d.id} turn ${b.turn}, over`);
        }
      }
    });
});

describe('a battle left to the computer', () => {
  for (const d of ALL)
    it(`${d.id} comes to an end`, () => {
      for (let g = 0; g < 3; g++) {
        const party = company(d, 0);
        const b = start(d, party, g * 7919 + 11);
        while (!b.over && b.round <= 40) {
          advance(b);
          beats(b, d, party);
          if (!b.over && b.active) autoTurn(b, d, party);
        }
        expect(b.over, `${d.id}: still going in round ${b.round}`).toBeTruthy();
      }
    });
});

describe('a stated way to lose', () => {
  for (const d of ALL)
    for (const [i, l] of [...(d.losses ?? []), ...(d.beats ?? []).flatMap((q) => q.losses ?? [])].entries())
      it(`${d.id}: ${l.kind} ${i} does lose it`, () => {
        const b = start(d, company(d, 0), 5);
        b.losses = [l];
        advance(b);
        if (l.kind === 'dead') {
          if (!byId(b, l.id)) b.units.push(foeUnit('miller', l.id, 3, 0, 0, 0, 'guest'));
          byId(b, l.id)!.hp = 0;
          // some can be brought back for a while
          if (l.grace) Object.assign(byId(b, l.id)!, { down: 1 }), (b.now = (l.grace + 1) * 10);
        } else if (l.kind === 'late') b.now = l.rounds * 10;
        else {
          // whoever is meant to get there: the foes that go for it or run for it
          const u = b.units.find((q) => q.side === 'foe' && (q.ai === 'goal' || q.ai === 'runner')) ?? (d.beats ?? []).flatMap((q) => q.come ?? []).map((p) => foeUnit(p.foe, 'late', d.level, 0, 0, 0)).find((q) => q.ai === 'goal' || q.ai === 'runner')!;
          expect(u, 'nobody goes there').toBeTruthy();
          if (!b.units.includes(u)) b.units.push(u);
          const [x, y] = b.field.marks[l.mark][0];
          const o = unitAt(b, x, y);
          if (o) o.hp = 0;
          [u.x, u.y] = [x, y];
        }
        if (!b.active) b.active = b.units.find((u) => u.side === 'hero' && alive(u))?.id ?? null;
        end(b);
        expect(b.over).toBe('lost');
      });
});

// ------------------------------------------------------------------ one thing at a time

const field = (rows: string[], us: Unit[], z: number[] = []): Battle => {
  const [w, h] = [rows[0].length, rows.length];
  const T: Record<string, Terrain> = { '.': 'stone', ',': 'grass', '~': 'deep', '-': 'shallow' };
  return {
    id: 't', field: { w, h, z: Array.from({ length: w * h }, (_, i) => z[i] ?? 0), t: rows.join('').split('').map((c) => T[c]), o: Array(w * h).fill(null), marks: {}, fx: {} }, units: us, now: 0, turn: 1, active: us[0].id, moved: false, acted: false, from: null, pending: [], goals: [], losses: [], flags: [], tally: {}, bag: {},
    rng: 1, over: null, strikes: 3, gold: 0, drops: [], xp: {}, round: 1, n: 1,
  };
};
const hero = (id: string, x: number, y = 0, klass?: string) => heroUnit({ ...newHero(id, 12), ...(klass ? { klass } : {}) }, x, y, 1);
const foe = (kind: string, x: number, y = 0, id = kind) => foeUnit(kind, id, 10, x, y, 3);

describe('pulling', () => {
  it('sets a friend down on the next tile, and hurts nobody', () => {
    for (const far of [2, 3, 4]) {
      const [a, f] = [hero('osric', 0), hero('petra', far)];
      const b = field(['......'], [a, f]);
      f.hp -= 1;
      const evs = act(b, 'longpull', far, 0);
      expect(evs.some((e) => e.t === 'dmg'), `from ${far}`).toBe(false);
      expect([f.x, a.hp]).toEqual([1, a.mhp]);
    }
  });
  it('stops beside the one who pulls, and still runs a foe into somebody on the way', () => {
    const [a, t] = [hero('osric', 0), foe('bruiser', 2)];
    const b = field(['......'], [a, t]);
    act(b, 'gaff', 2, 0);
    expect([t.x, a.hp]).toEqual([1, a.mhp]);
    const [a2, t2, o2] = [hero('osric', 0), foe('bruiser', 3), foe('dodger', 1)];
    const b2 = field(['......'], [a2, t2, o2]);
    const evs = act(b2, 'gaff', 3, 0);
    expect(evs.some((e) => e.t === 'dmg' && e.id === 'dodger' && e.how === 'bump')).toBe(true);
    expect(t2.x).toBe(2);
  });
});
describe('what is shown before an order', () => {
  it('says what a shove runs into, and who is hurt by it', () => {
    const us = [hero('dunstan', 1), foe('bruiser', 2), hero('petra', 3)];
    const b = field(['......'], us);
    const { hits } = rehearse(b, 'dunstan', 'bash', 2, 0);
    expect(hits[0].into).toBe('petra');
    expect(hits[0].also?.[0].how).toBe('bump');
    expect(hits.find((h) => h.id === 'petra')?.also?.[0].amount).toBeGreaterThan(0);
    expect(us[2].hp).toBe(us[2].mhp);
  });
  it('says that a foe strikes back, and how hard', () => {
    const [a, t] = [hero('joss', 0), foe('eastsword', 1)];
    const b = field(['...'], [a, t]);
    const { back } = rehearse(b, 'joss', 'attack', 1, 0);
    expect(back).toHaveLength(1);
    expect([back[0].id, back[0].name]).toEqual(['eastsword', 'Counter']);
    b.sure = true;
    act(b, 'attack', 1, 0);
    expect(a.mhp - a.hp).toBe(back[0].amount);
  });
  it('keeps a foe that may still dodge in the order of turns', () => {
    const [a, t] = [hero('joss', 0), foe('eastscout', 1)];
    t.hp = 1;
    const b = field(['...'], [a, t]);
    const { hits, after } = rehearse(b, 'joss', 'attack', 1, 0);
    expect([hits[0].fell, hits[0].chance < 100]).toEqual([true, true]);
    expect(alive(byId(after, t.id)!)).toBe(true);
  });
});
it('brings a slow leap down beside whoever has walked there in the meantime', () => {
  const [a, t] = [hero('averil', 0, 0, 'skylance'), foe('dodger', 7)];
  const b = field(['........', '........'], [a, t]);
  a.skills = ['comet'];
  a.mp = a.mmp = 40;
  act(b, 'comet', 4, 0);
  end(b);
  t.x = 4;
  t.ct = -900;
  while (b.pending.length) (b.active = null), (a.ct = 0), advance(b);
  expect(dist(a.x, a.y, t.x, t.y)).toBe(1);
});
it('does nothing for someone who has just fallen into a trap', () => {
  const [a, t] = [hero('joss', 3), foe('dodger', 0)];
  const b = field(['......'], [t, a]);
  t.hp = 1;
  b.field.fx[1] = { id: 'trap', until: 1e9, side: 'hero', by: 'joss', power: 50 };
  move(b, 1, 0);
  expect(alive(t)).toBe(false);
  expect(act(b, 'attack', 2, 0)).toEqual([]);
});
it('washes nobody ashore twice when the ice melts', () => {
  const a = hero('joss', 1);
  const b = field(['.~~~~', '~~~~~'], [a]);
  for (let i = 1; i < 10; i++) if (i !== 5) b.field.fx[i] = { id: 'ice', until: 5 };
  a.ct = 0;
  a.spd = 1;
  b.active = null;
  const evs = advance(b);
  expect(evs.filter((e) => e.t === 'shove' && e.wash)).toHaveLength(1);
  expect([a.x, a.y]).toEqual([0, 0]);
});
it('finds the way out of the water from anywhere on the field', () => {
  const a = hero('joss', 21);
  const b = field([`.${'~'.repeat(24)}`], [a]);
  b.field.fx[21] = { id: 'ice', until: 5 };
  a.ct = 0;
  a.spd = 1;
  b.active = null;
  advance(b);
  expect(a.x).toBe(0);
});
it('burns traps and freezes them over with a sign, and leaves stone alone', () => {
  const a = hero('sorrel', 0);
  const b = field(['.,,-'], [a]);
  b.field.fx[1] = { id: 'trap', until: 1e9, side: 'hero', by: 'petra', power: 9 };
  b.field.fx[2] = { id: 'wall', until: 90, stone: true };
  b.field.fx[3] = { id: 'trap', until: 1e9, side: 'hero', by: 'petra', power: 9 };
  a.skills = ['bonfire', 'ember', 'frost'];
  const evs = act(b, 'ember', 1, 0);
  expect(evs.some((e) => e.t === 'ruin' && e.x === 1)).toBe(true);
  b.acted = false;
  act(b, 'ember', 2, 0);
  expect(b.field.fx[2].stone).toBe(true);
  b.acted = false;
  a.mp = 20;
  expect(act(b, 'frost', 3, 0).some((e) => e.t === 'ruin' && e.x === 3)).toBe(true);
});
it('blows up a powder carrier in a bush, too', () => {
  const [a, t] = [hero('petra', 0), foe('powdercart', 3)];
  const b = field(['.....'], [a, t]);
  b.field.o[3] = 'bush';
  t.hp = 1;
  a.reach = [1, 6];
  const evs = act(b, 'attack', 3, 0);
  expect(evs.some((e) => e.t === 'obj' && e.bang)).toBe(true);
});
it('clears the road for somebody the company looks after, once nobody is left to fight', () => {
  const [a, r] = [hero('joss', 3), foe('wagon', 0)];
  Object.assign(r, { side: 'guest', ai: 'runner' });
  const b = field(['....', '....'], [a, r]);
  b.field.marks.e = [[3, 0]];
  b.flee = 'e';
  const p = think(b);
  expect(p.move && p.move[1]).toBe(1);
});
it('brings nobody in inside a wall that was raised where they arrive', () => {
  const d = battleOf('marsh');
  const q = d.beats!.find((x) => x.come?.length)!;
  const party = company(d, 0);
  const b = start(d, party, 3);
  for (const p of q.come!) for (const [x, y] of typeof p.at === 'string' ? b.field.marks[p.at] : [p.at]) b.field.fx[at(b.field, x, y)] = { id: 'wall', until: 1e9 };
  b.round = 3;
  beats(b, { ...d, beats: [{ ...q, when: { round: 1 } }] }, party);
  sound(b, 'marsh');
});
it('shows the first piece of ground that will go before it goes', () => {
  for (const d of ALL.filter((x) => x.crumble)) {
    const b = start(d, company(d, 0), 3);
    for (const [x, y] of b.field.marks[d.crumble!.marks[0]]) expect(b.field.fx[at(b.field, x, y)]?.id, d.id).toBe('crack');
    b.active = null;
    while (b.round < 2) (b.active = null), b.units.forEach((u) => (u.ct = 0)), advance(b);
    for (const [x, y] of b.field.marks[d.crumble!.marks[0]]) expect(b.field.t[at(b.field, x, y)], d.id).toBe('deep');
  }
});
