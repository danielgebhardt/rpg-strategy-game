import { describe, expect, it } from 'vitest';
import { GEARS } from '../src/data/items';
import { best, better, changes, options, swap, wear, worn } from '../src/game/gear';
import { apart, give, mend, newGame } from '../src/game/save';
import { pack, unpack } from '../src/game/transfer';
import { canWear, newHero } from '../src/rules/party';
import { saveAt } from '../tools/saves';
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
