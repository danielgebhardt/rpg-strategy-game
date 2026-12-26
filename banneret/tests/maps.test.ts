import { describe, expect, it } from 'vitest';
import { BATTLES } from '../src/story/battles.ts';
import { ITEMS, TERRAIN } from '../src/rules/data.ts';
import { hero, start, type Company } from '../src/rules/setup.ts';
import { CAST } from '../src/story/cast.ts';
import { canUse, cls, isWeapon, item, key, reach, terrain, weapons } from '../src/rules/battle.ts';
import { think } from '../src/rules/ai.ts';

export const everyone = (): Company => ({ units: Object.keys(CAST).map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false });
describe('maps', () => {
  for (const d of Object.values(BATTLES)) it(`${d.id} ${d.name}`, () => {
    const w = d.rows[0]!.length;
    d.rows.forEach((r, y) => expect(r.length, `row ${y} ${r}`).toBe(w));
    d.marks.forEach((r, y) => expect(r.length, `marks ${y}`).toBe(w));
    expect(d.marks.length).toBe(d.rows.length);
    for (const r of d.rows) for (const c of r) expect(TERRAIN[c], c).toBeTruthy();
    const b = start(d.id, everyone(), null), lead = b.units.find((u) => u.lead)!;
    for (const u of b.units) {
      expect(terrain(b, u.x, u.y).cost[cls(u).type], `${u.name} at ${u.x},${u.y} on ${d.rows[u.y]![u.x]}`).toBeLessThan(9);
      for (const c of u.items) if (isWeapon(item(c)) && !c.drop) expect(canUse(u, item(c)), `${u.name} ${c.id}`).toBe(true);
      think(b, u);
    }
    for (const u of b.units) if (u.side === 'enemy' && !['heal'].includes(u.ai ?? '')) expect(weapons(u).length, u.name).toBeGreaterThan(0);
    // open every door: the leader must be able to get to everything
    const open = { ...b, rows: b.rows.map((r) => r.replaceAll('D', 'i')), units: [lead] }, r = reach(open, { ...lead }, { steps: 98 }).all, get = (at: string) => { const [x, y] = at.split(',').map(Number) as [number, number]; expect(r.has(key(b, x, y)), `${at} out of reach`).toBe(true); return d.rows[y]![x]!; };
    if ('x' in d.goal) get(`${d.goal.x},${d.goal.y}`);
    for (const k of Object.keys(d.houses ?? {})) expect(get(k)).toBe('H');
    for (const k of Object.keys(d.villages ?? {})) expect(get(k)).toBe('V');
    for (const k of Object.keys(d.chests ?? {})) expect(get(k)).toBe('X');
    for (const k of Object.keys(d.shops ?? {})) expect('ao').toContain(get(k));
    d.rows.forEach((row, y) => [...row].forEach((c, x) => { const k = `${x},${y}`; if (c === 'H') expect(d.houses?.[k], `house ${k}`).toBeTruthy(); if (c === 'V') expect(d.villages?.[k], `village ${k}`).toBeTruthy(); if (c === 'X') expect(d.chests?.[k], `chest ${k}`).toBeTruthy(); }));
    for (const id of [...Object.values(d.chests ?? {}), ...Object.values(d.shops ?? {}).flat(), ...Object.values(d.houses ?? {}).map((h) => h.item), ...Object.values(d.villages ?? {}).map((h) => h.item)]) if (id) expect(ITEMS[id], id).toBeTruthy();
    for (const x of d.waves ?? []) for (const [k] of x.who) expect(x.side === 'player' ? CAST[k] : d.foes[k], k).toBeTruthy();
  });
});
