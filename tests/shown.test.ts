import { describe, expect, it } from 'vitest';
import { act, advance, canUndo, move, undo } from '../src/rules/battle';
import { byId, reach } from '../src/rules/grid';
import { newHero } from '../src/rules/party';
import { newBattle, startTiles } from '../src/rules/setup';
import { placesOf, reached, threat, wordsOf } from '../src/rules/shown';
import { battleOf, BATTLES } from '../src/story/battles';

const begin = (id: string, who = ['joss', 'dunstan', 'petra']) => {
  const d = battleOf(id);
  const ts = startTiles(d);
  return { d, b: newBattle(d, who.map((h, i) => ({ hero: newHero(h, d.level), x: ts[i][0], y: ts[i][1] })), { seed: 7 }) };
};

describe('what a battle is about', () => {
  it('follows what has happened, and goes back with it', () => {
    const { d, b } = begin('signal');
    const first = wordsOf(b, d);
    expect(first.loss).toContain('round 12');
    b.flags.push('knighted');
    expect(wordsOf(b, d).goal).not.toBe(first.goal);
    expect(wordsOf(b, d).loss).toBe('');
    b.flags = [];
    expect(wordsOf(b, d)).toEqual(first);
  });
  it('is marked on the ground wherever a place decides it', () => {
    for (const d of BATTLES) {
      const { b } = begin(d.id);
      const kinds = placesOf(b, d).map((p) => p.kind);
      const goals = [d.goals, ...(d.beats ?? []).map((q) => q.goals ?? [])].flat();
      if (d.goals.some((g) => g.kind === 'reach' || g.kind === 'saved')) expect(kinds, d.id).toContain('go');
      if (d.losses?.some((l) => l.kind === 'reach')) expect(kinds, d.id).toContain('keep');
      for (const g of goals) if (g.kind === 'reach') expect(b.field.marks[g.mark]?.length, d.id).toBeGreaterThan(0);
    }
  });
});
it('shows every tile a foe could hit, skills and all', () => {
  const { b } = begin('banners');
  const high = (q: { x: number; y: number }) => b.field.z[q.y * b.field.w + q.x];
  for (const u of b.units.filter((q) => q.side === 'foe')) {
    const all = new Set(threat(b, u).map((t) => t.join()));
    expect(all.size).toBeGreaterThan(0);
    if (u.reach[0] > 1) continue;
    // whoever it can walk up to can be hit
    for (const q of reach(b, u).values())
      for (const o of b.units) if (o.side !== 'foe' && Math.abs(o.x - q.x) + Math.abs(o.y - q.y) === 1 && high(o) === high(q)) expect(all.has(`${o.x},${o.y}`), `${u.id} at ${o.id}`).toBe(true);
  }
});
it('takes a walk back before and after a blow, but never the blow', () => {
  const { b } = begin('bridge');
  while (byId(b, b.active ?? '')?.side !== 'hero') (b.active = null), advance(b);
  const u = byId(b, b.active!)!;
  const from = [u.x, u.y, u.dir];
  const far = () => [...reach(b, u).values()].find((q) => q.x !== u.x || q.y !== u.y)!;
  const to = far();
  move(b, to.x, to.y);
  expect(canUndo(b) && undo(b)).toBe(true);
  expect([u.x, u.y, u.dir]).toEqual(from);
  // walked, then acted: that is final
  move(b, to.x, to.y);
  b.bag.salve = 2;
  u.hp = 5;
  act(b, 'i_salve', u.x, u.y);
  expect(b.acted).toBe(true);
  expect(canUndo(b)).toBe(false);
  // acted, then walked: only the walk comes back
  b.moved = false;
  const at = [u.x, u.y];
  const hp = u.hp;
  const next = far();
  move(b, next.x, next.y);
  expect(undo(b)).toBe(true);
  expect([u.x, u.y]).toEqual(at);
  expect([u.hp, b.acted, b.moved]).toEqual([hp, true, false]);
});

const three = (d: (typeof BATTLES)[number], level: number) => newBattle(d, ['joss', 'dunstan', 'petra'].map((id, i) => ({ hero: newHero(id, level), x: startTiles(d)[i][0], y: startTiles(d)[i][1] })), { seed: 3 });
it('says who could hit a tile, the same as each foe’s own reach', () => {
  for (const d of BATTLES.slice(0, 12)) {
    const b = three(d, d.level);
    const r = reached(b);
    const foes = b.units.filter((u) => u.side === 'foe' && !u.thing);
    for (const u of foes) for (const [x, y] of threat(b, u)) expect(r.by(x, y)).toContain(u);
    for (const [x, y] of r.all) expect(r.by(x, y).length).toBeGreaterThan(0);
  }
});
it('a boss’s card tells of a skill once it has been used, and not before', () => {
  const d = battleOf('banners');
  const b = three(d, d.level);
  const boss = b.units.find((u) => u.boss)!;
  expect(boss.shown).toBeUndefined();
  const hero = b.units.find((u) => u.side === 'hero')!;
  [boss.x, boss.y] = [hero.x + 1, hero.y];
  boss.mp = 99;
  const used: string[] = [];
  for (const id of boss.skills) {
    Object.assign(b, { active: boss.id, acted: false, moved: false });
    for (const u of [hero, boss]) if (!b.acted && act(b, id, u.x, u.y).length) used.push(id);
  }
  expect(used.length).toBeGreaterThan(0);
  expect(boss.shown).toEqual(used);
});
