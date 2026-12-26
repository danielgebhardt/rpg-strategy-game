import { describe, expect, it } from 'vitest';
import { aid, begin, canRescue, canSteal, drop, expFor, fight, forecast, gain, item, promote, reach, rescue, triangle, verdict } from '../src/rules/battle.ts';
import { CLASSES, ITEMS } from '../src/rules/data.ts';
import { foe, hero, start, type Company } from '../src/rules/setup.ts';
import type { Battle, Unit } from '../src/rules/types.ts';
import { BATTLES } from '../src/story/battles.ts';
import { fresh, homecoming, repair } from '../src/game/save.ts';

const field = (units: Unit[], rows = Array(9).fill('.........')): Battle => ({ id: 'p0', rows: [...rows], turn: 1, phase: 'player', units, gone: [], gold: 0, seed: 5, goal: { kind: 'rout' }, flags: {}, bonds: {}, ranks: {}, convoy: [], casual: false, found: [] });
const at = (u: Unit, x: number, y: number) => Object.assign(u, { x, y, side: 'player' as const });
const bad = (cls: string, items: string[], x: number, y: number, lv = 3) => foe({ cls, lv, items } as never, x, y, `${cls}${x}`);
const give = (u: Unit, id: string) => { const c = { id, uses: ITEMS[id]!.uses }; u.items.unshift(c); return c; };

describe('a fight', () => {
  it('goes by the weapon triangle, both ways', () => {
    const t = (a: string, d: string) => triangle(ITEMS[a], ITEMS[d]);
    for (const [a, d] of [['ironsword', 'ironaxe'], ['ironaxe', 'ironlance'], ['ironlance', 'ironsword'], ['ember', 'gleam'], ['gleam', 'gloom'], ['gloom', 'ember']] as const) { expect(t(a, d)).toBe(1); expect(t(d, a)).toBe(-1); }
    expect(t('ironbow', 'ironsword')).toBe(0); expect(t('lancesword', 'ironlance')).toBe(1); expect(t('lancesword', 'ironaxe')).toBe(-1);
  });
  it('is worth 15 to hit and 1 damage', () => {
    const a = at(hero('corbin'), 4, 4), w = give(a, 'ironsword'); a.stats.skl = 0; const f = (k: string) => forecast(field([a]), a, w, bad('fighter', [k], 4, 5)).a, axe = f('ironaxe');
    const bow = (() => { const d = bad('fighter', ['ironaxe'], 4, 5); d.items = []; return forecast(field([a, d]), a, w, d).a; })();
    expect(axe.dmg - bow.dmg).toBe(1); expect(axe.hit - bow.hit).toBe(15);
  });
  it('doubles from four speed on, and three times the might against what a weapon is made for', () => {
    const a = at(hero('tamsin'), 4, 4), w = a.items[0]!, d = bad('knight', ['ironlance'], 4, 5), b = field([a, d]);
    a.stats.spd = 9; d.stats.spd = 6; d.stats.con = 20; expect(forecast(b, a, w, d).a.times).toBe(1);
    a.stats.spd = 10; expect(forecast(b, a, w, d).a.times).toBe(2);
    const f = forecast(b, a, w, d).a; expect(f.eff).toBe(true); expect(f.dmg).toBe(Math.max(0, a.stats.pow + (7 - 1) * 3 - d.stats.def));
  });
  it('lets a bow strike from two tiles away only, without an answer from a sword', () => {
    const a = at(hero('edda'), 4, 4), near = bad('mercenary', ['ironsword'], 4, 5), far = bad('mercenary', ['ironsword'], 4, 6), b = field([a, near, far]);
    expect(forecast(b, a, a.items[0]!, near).a.can).toBe(false); const f = forecast(b, a, a.items[0]!, far); expect(f.a.can).toBe(true); expect(f.d.can).toBe(false);
  });
  it('plays out as the forecast says, and wears the weapon', () => {
    const a = at(hero('garrick'), 4, 4), d = bad('soldier', ['ironlance'], 4, 5, 1), b = field([a, d]), w = a.items[0]!, uses = w.uses, f = forecast(b, a, w, d), r = fight(b, a, w, d);
    for (const q of r.blows) if (q.hit) expect(q.dmg).toBe((q.by === 'a' ? f.a : f.d).dmg * (q.crit ? 3 : 1));
    expect(uses - w.uses).toBe(r.blows.filter((q) => q.by === 'a' && q.hit).length); expect(r.blows[0]!.by).toBe('a');
  });
  it('ends for a weapon that breaks', () => {
    for (let s = 1; s < 40; s++) { const a = at(hero('garrick'), 4, 4), d = bad('knight', ['ironlance'], 4, 5, 9), b = field([a, d]), w = a.items[0]!; w.uses = 1; b.seed = s; const r = fight(b, a, w, d), mine = r.blows.filter((q) => q.by === 'a'); if (mine[0]!.hit) { expect(mine.length).toBe(1); expect(a.items.includes(w)).toBe(false); expect(mine[0]!.broke).toBe(item(w).name); return; } }
    throw new Error('never hit');
  });
  it('lands about as often as two averaged dice say', () => {
    let n = 0; const N = 3000, a = at(hero('edda'), 4, 4), d = bad('soldier', ['ironlance'], 4, 6), b = field([a, d]), w = a.items[0]!; d.stats.hp = 9999; d.stats.spd = 20; d.stats.lck = 40 - 0; b.seed = 9;
    const odds = forecast(b, a, w, d).a.hit; expect(odds).toBeGreaterThan(5); expect(odds).toBeLessThan(95);
    for (let i = 0; i < N; i++) { a.level = 20; a.stats.skl = 7; w.uses = 45; d.hp = 9999; n += fight(b, a, w, d).blows[0]!.hit ? 1 : 0; if (!a.items.includes(w)) a.items.unshift(w); }
    const p = odds / 100, want = p <= 0.5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2; expect(Math.abs(n / N - want)).toBeLessThan(0.04);
  });
});

describe('people', () => {
  it('fight better beside friends and near the banner', () => {
    const t = at(hero('tamsin'), 4, 4), e = at(hero('edda'), 4, 6), b = field([t, e]); expect(aid(b, e).hit).toBe(10); b.ranks['edda+tamsin'] = 1; expect(aid(b, e).hit).toBe(15); e.y = 8; expect(aid(b, e).hit).toBe(0);
  });
  it('carry each other, and put each other down', () => {
    const g = at(hero('garrick'), 4, 4), e = at(hero('edda'), 4, 5), b = field([g, e]); expect(canRescue(g, e)).toBe(true); expect(canRescue(e, g)).toBe(false);
    rescue(g, e); expect(reach(b, g).stop.has(4 * 9 + 5)).toBe(true); expect(e.carriedBy).toBe('garrick'); drop(b, g, 5, 4); expect([e.x, e.y, e.carriedBy]).toEqual([5, 4, undefined]);
  });
  it('are let go when whoever carries them falls', () => {
    const g = at(hero('garrick'), 4, 4), e = at(hero('edda'), 4, 5), d = bad('fighter', ['ironaxe'], 4, 3, 9), b = field([g, e, d]); rescue(g, e); g.hp = 1; g.stats.spd = 0; g.stats.lck = 0; d.stats.skl = 60;
    fight(b, d, d.items[0]!, g); expect(g.hp).toBe(0); expect(e.carriedBy).toBeUndefined(); expect([e.x, e.y]).toEqual([4, 4]);
  });
  it('gain a level at 100, and always something with it', () => {
    for (let s = 1; s < 60; s++) { const u = at(hero('hob'), 0, 0), b = field([u]); b.seed = s; const up = gain(b, u, 120)!; expect(up.level).toBe(hero('hob').level + 1); expect(u.exp).toBe(20); expect(Object.keys(up.gains).length).toBeGreaterThan(0); }
  });
  it('learn less from weak foes, more from kills and from bosses', () => {
    const u = hero('edda'), weak = bad('soldier', ['ironlance'], 0, 0, 1), strong = bad('soldier', ['ironlance'], 0, 0, 12); expect(expFor(u, strong, true, false)).toBeGreaterThan(expFor(u, weak, true, false)); expect(expFor(u, weak, true, true)).toBeGreaterThan(expFor(u, weak, true, false));
    u.level = 19; expect(expFor(u, weak, true, false)).toBeLessThan(10);
  });
  it('may choose between two classes, and never pass what a class allows', () => {
    for (const c of Object.values(CLASSES)) { if (c.tier === 1 && c.to) expect(c.to.length, c.id).toBeGreaterThanOrEqual(1); for (const t of c.to ?? []) { const u = hero('hob'); u.cls = c.id; u.level = 10; u.stats = { ...c.cap }; promote(u, t); expect(u.cls).toBe(t); for (const [k, v] of Object.entries(u.stats)) expect(v, `${t} ${k}`).toBeLessThanOrEqual(Math.max(CLASSES[t]!.cap[k as 'hp'], c.cap[k as 'hp'])); } }
  });
  it('only steal what is not in somebody\'s hand, and only from the slower', () => {
    const f = at(hero('finch'), 4, 4), d = bad('fighter', ['ironaxe'], 4, 5); d.stats.spd = 1; expect(canSteal(f, d)).toBe(false); d.items.push({ id: 'vulnerary', uses: 3 }); expect(canSteal(f, d)).toBe(true); d.stats.spd = 30; expect(canSteal(f, d)).toBe(false);
  });
});

describe('a turn', () => {
  it('heals on a fort, and poison never kills', () => {
    const u = at(hero('hob'), 1, 0), p = at(hero('edda'), 3, 0), b = field([u, p], ['.T.......', ...Array(8).fill('.........')]); u.hp = 1; p.hp = 1; p.status = [{ kind: 'poison', turns: 3 }]; begin(b, 'player'); expect(u.hp).toBeGreaterThan(1); expect(p.hp).toBe(1);
  });
  it('is won and lost by the right things', () => {
    const t = at(hero('tamsin'), 0, 0), d = bad('soldier', ['ironlance'], 4, 4), b = field([t, d]); expect(verdict(b)).toBeUndefined(); d.hp = 0; expect(verdict(b)).toBe('won'); b.flags.more = true; expect(verdict(b)).toBeUndefined(); t.hp = 0; expect(verdict(b)).toBe('lost');
  });
});

describe('from battle to battle', () => {
  const after = (casual: boolean) => { const g = fresh(1, casual), b = start('c1', g.co, null, 3); b.units.find((u) => u.id === 'edda')!.hp = 0; return { g, b, r: homecoming(g, b) }; };
  it('Classic loses whoever fell and keeps what they carried', () => { const { g, r } = after(false); expect(r.fell).toEqual(['edda']); expect(g.lost).toEqual(['edda']); expect(g.co.units.some((u) => u.id === 'edda')).toBe(false); expect(g.co.convoy.some((c) => c.id === 'ironbow')).toBe(true); });
  it('Casual brings them back whole', () => { const { g, r } = after(true); expect(r.fell).toEqual([]); const e = g.co.units.find((u) => u.id === 'edda')!; expect(e.hp).toBe(e.stats.hp); });
  it('nobody who fell for good stands in a later battle, even with a place of their own', () => {
    const g = fresh(1, false); g.co.units = g.co.units.filter((u) => u.id !== 'garrick'); g.lost = ['garrick'];
    for (const id of Object.keys(BATTLES)) if (id !== 'p0') expect(start(id, g.co, null, 1, undefined, g.lost).units.some((u) => u.id === 'garrick'), id).toBe(false);
  });
  it('everybody who was picked has a place', () => {
    const co: Company = { ...fresh(1, true).co, units: ['tamsin', 'garrick', 'edda', 'hob', 'corbin', 'wystan', 'finch', 'linnet', 'magnus', 'nadira', 'lucan', 'signe', 'emeric'].map(hero) };
    for (const d of Object.values(BATTLES)) { const b = start(d.id, co, null, 1), mine = b.units.filter((u) => u.side === 'player' && co.units.some((q) => q.id === u.id)); expect(mine.length, d.id).toBe(Math.min(d.slots ?? 3, co.units.length)); }
  });
  it('a game survives being written down, also in the middle of a battle', () => {
    const g = fresh(2, false); g.battle = start('p0', g.co, null, 3); g.next = undefined; const r = repair(JSON.parse(JSON.stringify(g)), 2)!; expect(r.battle!.units.length).toBe(g.battle.units.length); expect(r.co.units.length).toBe(3);
    for (const junk of [null, 3, {}, { v: 1 }, { v: 1, co: {} }, { v: 1, co: { units: [] } }]) expect(repair(junk, 1)).toBeNull();
    const odd = JSON.parse(JSON.stringify(g)); odd.co.units[0].items.push({ id: 'nothing', uses: 1 }); odd.battle.units[0].items.push({ id: 'nothing', uses: 1 }); odd.at = 'nowhere'; odd.next = { id: 'zz' }; const m = repair(odd, 2)!; expect(m.at).toBe('larkmoor'); expect(m.next).toBeUndefined(); expect(m.battle!.units[0]!.items.every((i) => ITEMS[i.id])).toBe(true);
  });
});
