import { describe, expect, it } from 'vitest';
import { SCENES } from '../src/story/scenes.ts';
import { BATTLES } from '../src/story/battles.ts';
import { BONDS, CAST } from '../src/story/cast.ts';
import { PEOPLE, nameOf } from '../src/story/people.ts';
import { LAND, PLACES } from '../src/story/route.ts';
const bosses = new Set(Object.values(BATTLES).flatMap((d) => Object.values(d.foes).flatMap((f) => (f.id ? [f.id] : [])))), known = (id: string) => !!CAST[id] || !!PEOPLE[id] || bosses.has(id);
const GROUNDS = ['green', 'snow', 'keep', 'cave', 'tourney', 'hall'], MOODS = ['plain', 'glad', 'sad', 'angry', 'shock', 'shut'];
describe('scenes', () => {
  it('has every scene that a battle asks for', () => {
    const want = Object.values(BATTLES).flatMap((d) => [d.before, d.after, d.opening, ...(d.waves ?? []).map((w) => w.scene), ...(d.talks ?? []).map((t) => t.scene), ...Object.values(d.houses ?? {}).map((h) => h.scene), ...(d.events ?? []).map((e) => e.scene)]).filter((x): x is string => !!x);
    expect(want.filter((w) => !SCENES[w])).toEqual([]);
  });
  it('has a first talk for every pair of friends', () => { expect(Object.keys(BONDS).filter((k) => !SCENES[`${k}:1`])).toEqual([]); expect(Object.keys(SCENES).filter((k) => k.includes('+') && !BONDS[k.split(':')[0]!])).toEqual([]); });
  for (const [id, text] of Object.entries(SCENES)) it(`${id} reads well`, () => {
    let open = 0; const on: string[] = [];
    for (const l of text.split('\n').map((q) => q.trim()).filter(Boolean)) {
      const [k, ...r] = l.split(' ') as [string, ...string[]];
      if (k === 'bg') { expect(GROUNDS.includes(r[1] ?? 'green') || r[1] === 'green', l).toBe(true); on.length = 0; continue; }
      if (k === 'left' || k === 'right') { expect(known(r[0]!), l).toBe(true); expect(r.length < 2 || MOODS.includes(r[1]!), l).toBe(true); continue; }
      if (k === 'out') { for (const q of r) expect(q === 'all' || known(q), l).toBe(true); continue; }
      if (k === 'if') { open++; expect(known(r[0]!.replace('new:', '')), l).toBe(true); continue; } if (k === 'fi') { open--; continue; } if (['else', 'song', 'sfx', 'wait', 'shake', 'black'].includes(k)) continue;
      if (k === '>') { expect(l.length, l).toBeLessThan(215); continue; }
      const m = /^([\w:]+)(?:\((\w+)\))?: (.*)$/.exec(l); expect(m, l).toBeTruthy(); expect(known(m![1]!), l).toBe(true); if (m![2]) expect(MOODS.includes(m![2]), l).toBe(true); expect(m![3]!.length, `${l} (${m![3]!.length})`).toBeLessThan(185); expect(nameOf(m![1]!)).not.toBe(m![1]);
    }
    expect(open).toBe(0);
  });
  it('has last words for everybody', () => { for (const h of Object.values(CAST)) { expect(h.hurts, h.id).toBeTruthy(); expect(!!h.dies || !!h.plot || !!h.lead, h.id).toBe(true); } });
});
describe('the country', () => {
  it('is even, and every place stands on a road', () => { const w = Math.max(...LAND.map((r) => r.length)); expect(LAND.map((r, i) => [i, r.length]).filter(([, n]) => n !== w)).toEqual([]); for (const p of PLACES) expect(':C|HT='.includes(LAND[p.at[1]]![p.at[0]]!), p.id).toBe(true); });
});
