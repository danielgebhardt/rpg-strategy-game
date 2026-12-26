import { describe, expect, it } from 'vitest';
import { GEARS } from '../src/data/items';
import { best, better, changes, options, swap, wear, worn } from '../src/game/gear';
import { apart, give, mend, newGame } from '../src/game/save';
import { pack, unpack } from '../src/game/transfer';
import { canWear, newHero } from '../src/rules/party';
import { saveAt } from '../tools/saves';
import { goHome, hire, lostSoFar, offers, room } from '../src/game/hire';
import { standing } from '../src/game/standing';
import { fieldOf } from '../src/data/fields';
import { PLACES } from '../src/story/places';
import mill from '../e2e/kept/mill.json';

const everything = (g: ReturnType<typeof newGame>) => {
  const all: Record<string, number> = { ...g.bag };
  for (const p of g.party) for (const id of Object.values(p.gear)) if (id) all[id] = (all[id] ?? 0) + 1;
  return all;
};

describe('gear in camp', () => {
  it('takes a charm from somebody else without losing anything', () => {
    const g = newGame(false);
    const [a, b] = g.party;
    const [one, two] = Object.values(GEARS).filter((q) => q.slot === 'charm');
    give(g, one.id), give(g, two.id);
    wear(g, a, 'charm', one.id);
    wear(g, b, 'charm', two.id);
    const all = everything(g);
    expect(worn(g, b, 'charm').map((q) => [q.who.id, q.it.id])).toEqual([[a.id, one.id]]);
    swap(g, b, 'charm', a);
    expect([a.gear.charm, b.gear.charm]).toEqual([two.id, one.id]);
    expect(everything(g)).toEqual(all);
  });
  it('puts what somebody can’t wear in the wagon, and dresses nobody who is lost', () => {
    const g = newGame(false);
    g.party.push(newHero('sorrel'), newHero('oswin'), newHero('averil'));
    for (const x of g.party) for (const from of g.party) for (const slot of ['weapon', 'armor'] as const) {
      if (x === from || !worn(g, x, slot).some((q) => q.who === from)) continue;
      const all = everything(g);
      swap(g, x, slot, from);
      expect(everything(g)).toEqual(all);
      for (const p of g.party) if (p.gear[slot]) expect(canWear(p, GEARS[p.gear[slot]!])).toBe(true);
    }
    const [a, b] = g.party;
    const [one, two] = Object.values(GEARS).filter((q) => q.slot === 'charm');
    a.gear.charm = one.id;
    b.gear.charm = two.id;
    a.lost = true;
    swap(g, b, 'charm', a);
    expect(a.gear.charm).toBeUndefined();
    expect(g.bag[two.id]).toBe(1);
  });
  it('counts only what is better, and says who got what', () => {
    const g = saveAt(30, 10);
    const count = g.party.flatMap((p) => (['weapon', 'armor'] as const).filter((s) => better(g, p, s).length));
    expect(count.length).toBeGreaterThan(0);
    const got = best(g);
    expect(got.length).toBeGreaterThan(0);
    for (const q of got) expect(Object.values(q.who.gear)).toContain(q.it.id);
    expect(best(g)).toEqual([]);
    for (const p of g.party) for (const s of ['weapon', 'armor'] as const) expect(better(g, p, s)).toEqual([]);
    expect(g.party.some((p) => options(g, p, 'weapon').length || options(g, p, 'armor').length)).toBe(true);
  });
  it('says number by number what changes', () => {
    const g = newGame(false);
    const p = g.party[0];
    const q = Object.values(GEARS).find((x) => x.slot === 'weapon' && canWear(p, x) && (x.atk ?? 0) > (GEARS[p.gear.weapon!].atk ?? 0))!;
    expect(changes(p, 'weapon', q.id).find((c) => c.name === 'ATK')!.n).toBeGreaterThan(0);
    expect(changes(p, 'weapon', p.gear.weapon)).toEqual([]);
  });
});

describe('saves', () => {
  it('asks before one point of a game is written over another far from it', () => {
    const [old, now] = [saveAt(3), saveAt(30)];
    expect(apart(old, now)).toMatch(/battles ago/);
    expect(apart(now, old)).toMatch(/further on/);
    expect(apart(now, saveAt(30))).toBeNull();
  });
  it('carries a game to another device as text', async () => {
    const g = saveAt(30, 9);
    const text = await pack(g);
    expect(await unpack(`Here it is:\n${text.replace(/(.{60})/g, '$1\n')}\nBye!`)).toEqual(mend(JSON.parse(JSON.stringify(g))));
    expect(await unpack(text.slice(0, -5))).toBeNull();
    expect(await unpack('hello')).toBeNull();
    expect(await unpack(text.replace('NINTH1.', 'DAWN1.'))).toBeNull();
  });
  it('carries a battle in the middle too', async () => {
    const g = mend(JSON.parse(JSON.stringify(mill)))!;
    const back = (await unpack(await pack(g)))!;
    expect(back.fight!.b).toEqual(g.fight!.b);
    expect(back.fight!.book.length).toBe(g.fight!.book.length);
    expect((await pack(g)).length).toBeLessThan(60_000);
  });
});

describe('people for hire', () => {
  const lose = (g: ReturnType<typeof newGame>, n: number) => g.party.filter((p) => !p.lost && p.id !== 'joss').slice(-n).forEach((p) => (p.lost = true));
  it('are only there once somebody is lost for good and fewer than five are left', () => {
    const free = saveAt(30, 9);
    lose(free, 6);
    expect(room(free)).toBe(0);
    const g = newGame(true);
    expect(room(g)).toBe(0);
    lose(g, 1);
    // three began, so three is all there can be
    expect(room(g)).toBe(1);
    const h = { ...saveAt(30, 9), lasting: true };
    const n = h.party.length;
    lose(h, n - 5);
    expect(room(h)).toBe(0);
    lose(h, 2);
    expect(room(h)).toBe(2);
  });
  it('cost more than their gear brings, come at the level of the company, and can’t come twice', () => {
    for (const [step, level, tier] of [[8, 3, 2], [30, 9, 12], [60, 15, 22]]) {
      const g = { ...saveAt(step, level), lasting: true, gold: 1e6 };
      lose(g, g.party.length - 2);
      const all = offers(g, tier);
      expect(all.length).toBe(10);
      for (const { hero, price } of all) {
        expect(hero.level).toBe(level);
        const sale = [hero.gear.weapon!, hero.gear.armor!].reduce((a, id) => a + Math.floor(GEARS[id].price / 2), 0);
        expect(price, hero.id).toBeGreaterThan(sale);
        for (const id of [hero.gear.weapon!, hero.gear.armor!]) expect(canWear(hero, GEARS[id])).toBe(true);
      }
      const n = room(g);
      for (let i = 0; i < n; i++) expect(hire(g, all[i].hero.id, tier)).toBe(true);
      expect(room(g)).toBe(0);
      expect(hire(g, all[n].hero.id, tier)).toBe(false);
      const back = mend(JSON.parse(JSON.stringify(g)))!;
      expect(back.party).toMatchObject(g.party);
      const was = lostSoFar(g);
      const p = g.party.at(-1)!;
      p.lost = true;
      goHome(g);
      expect(g.party).not.toContain(p);
      expect(lostSoFar(g)).toBe(was + 1);
      expect(room(g)).toBe(1);
      expect(offers(g, tier).some((q) => q.hero.id === p.id)).toBe(false);
      g.gold = 0;
      expect(hire(g, offers(g, tier)[0].hero.id, tier)).toBe(false);
    }
  });
  it('find a place of their own in every camp', () => {
    for (const [id, p] of Object.entries(PLACES)) {
      const at = standing(fieldOf(p.map), 15);
      expect(at.length, id).toBe(15);
      expect(new Set(at.map(String)).size, id).toBe(15);
    }
  });
});
