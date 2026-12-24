import { expect, it } from 'vitest';
import { CLASSES } from '../src/data/classes';
import { SKILLS } from '../src/data/skills';
import { PERKS } from '../src/data/perks';
import { FOES } from '../src/data/foes';
import { GEARS, THINGS } from '../src/data/items';
import { CAST } from '../src/data/cast';
import { SONGS } from '../src/songs';
import { parse } from '../src/audio';
import { CASTS, SHOTS } from '../src/view/spells';

it('names only skills and passives that exist', () => {
  for (const k of Object.values(CLASSES)) {
    for (const [, id] of k.skills) expect(SKILLS[id], `${k.id}: ${id}`).toBeTruthy();
    for (const p of [...k.perks, ...k.talents.flatMap((t) => [t[1], t[2]]), ...(k.reaction ? [k.reaction] : [])]) expect(PERKS[p], `${k.id}: ${p}`).toBeTruthy();
    for (const q of k.into ?? []) expect(CLASSES[q]?.from).toBe(k.id);
  }
  for (const e of Object.values(FOES)) {
    for (const id of [...e.skills, ...(e.phases ?? []).flatMap((p) => p.skills ?? [])]) expect(SKILLS[id], `${e.id}: ${id}`).toBeTruthy();
    for (const p of [...(e.perks ?? []), ...(e.reaction ? [e.reaction] : [])]) expect(PERKS[p], `${e.id}: ${p}`).toBeTruthy();
    if (e.drop) expect(GEARS[e.drop] ?? THINGS[e.drop], e.drop).toBeTruthy();
  }
  for (const p of Object.values(CAST)) {
    expect(CLASSES[p.klass]).toBeTruthy();
    expect(PERKS[p.own], p.own).toBeTruthy();
    expect(GEARS[p.weapon]?.kind).toBe(CLASSES[p.klass].weapon);
    expect(GEARS[p.armor]).toBeTruthy();
  }
  for (const g of Object.values(GEARS)) for (const p of g.perks ?? []) expect(PERKS[p], `${g.id}: ${p}`).toBeTruthy();
  for (const t of Object.values(THINGS)) if (t.skill) expect(SKILLS[t.skill]?.item).toBe(t.id);
});
it('offers no one a talent they already have', () => {
  for (const p of Object.values(CAST)) {
    const k = CLASSES[p.klass];
    for (const q of [k, ...(k.into ?? []).map((i) => CLASSES[i])]) for (const [, a, b] of q.talents) for (const t of [a, b]) expect([p.own, ...q.perks].includes(t), `${p.id} as ${q.id}: ${t}`).toBe(false);
  }
});
it('has a way to show every skill', () => {
  const swings = new Set(['slash', 'sweep', 'bash', 'quake', 'thrust', 'chop', 'bite', 'vault', 'comet', 'whirl']);
  for (const s of Object.values(SKILLS)) if (s.look) expect(CASTS.has(s.look) || SHOTS.has(s.look) || swings.has(s.look), `${s.id}: ${s.look}`).toBe(true);
});
it('has songs whose parts can be read and fit together', () => {
  for (const [n, s] of Object.entries(SONGS)) {
    const lens = s.parts.map((p) => parse(p.notes).len);
    const top = Math.max(...lens);
    lens.forEach((l, i) => expect(top % l, `${n}, part ${i}: ${l} of ${top}`).toBe(0));
    for (const p of s.parts) for (const q of parse(p.notes).notes) for (const w of q.what) expect(w).toMatch(p.inst === 'drum' ? /^[kshtc]$/ : /^[a-g][#b]?\d$/);
  }
});
