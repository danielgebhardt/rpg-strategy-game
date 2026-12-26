import { describe, expect, it } from 'vitest';
import { SCENES } from '../src/story/scenes';
import { SCENES1 } from '../src/story/scenes1';
import { ROUTE, SIDES, SPOTS } from '../src/story/route';
import { PLACES } from '../src/story/places';
import { TALKS } from '../src/story/talks';
import { BATTLES } from '../src/story/battles';
import { DOES, readScript } from '../src/story/script';
import { soFar, TOLD } from '../src/story/recap';
import { LIVE } from '../src/story/live';
import { fieldOf } from '../src/data/fields';
import { footing } from '../src/rules/grid';
import { CAST } from '../src/data/cast';
import { VOICES } from '../src/data/voices';
import { GEARS, THINGS } from '../src/data/items';
import { LIGHTS } from '../src/view/moods';
import { isPerson } from '../src/art/people';
import { isBeast } from '../src/art/beasts';
import { FRAMES } from '../src/art/figure';

const lookOf = (w: string) => (CAST[w] ? w : (VOICES[w]?.look ?? w));
const battles = new Set(BATTLES.map((b) => b.id));
for (const d of Object.values(SCENES))
  it(`the scene ${d.id} can be played`, () => {
    let f = fieldOf(d.map);
    expect(LIGHTS[d.light]).toBeTruthy();
    const here = new Map<string, string>();
    const spot = (t: string) => {
      const [x, y] = t.split(',').map(Number);
      expect(footing(f, x, y), `${t} is solid`).toBe(true);
      expect([...here.values()].includes(t), `two people at ${t}`).toBe(false);
      return t;
    };
    const off = new Set(SIDES.flatMap((q) => (q.join ? [q.join] : [])));
    const theirs = SIDES.some((q) => q.before === d.id || q.scene === d.id);
    for (const c of readScript(d.script)) {
      // whoever may never have joined is only there if they have
      const who = 'say' in c ? c.say.who : c.a[0];
      if (!theirs && off.has(who)) expect(c.if, `${who} may not be in the company`).toBe(who);
      if ('say' in c) {
        const { who, as, text } = c.say;
        if (who) expect(as || CAST[who] || VOICES[who], `${who} has no name: ${text}`).toBeTruthy();
        if (who && !as) expect(here.has(who), `${who} isn’t there: ${text}`).toBe(true);
        continue;
      }
      const [a, b] = c.a;
      expect(DOES.has(c.do), c.do).toBe(true);
      if (c.do === 'later') {
        expect(d.later).toBeTruthy();
        f = fieldOf(d.later!);
        here.clear();
      }
      if (c.do === 'at') expect(isPerson(lookOf(a)) || isBeast(lookOf(a)), `${a} looks like nobody`).toBe(true), here.delete(a), here.set(a, spot(b));
      else if (c.do.startsWith('walk')) expect(here.has(a), `${a} walks`).toBe(true), here.set(a, spot(b));
      else if (c.do === 'gone') expect(here.delete(a), `${a} goes`).toBe(true);
      else if (c.do === 'face' || c.do === 'pose') {
        expect(here.has(a), `${a}: ${c.do}`).toBe(true);
        if (c.do === 'pose' && b) expect(FRAMES.includes(b as never), b).toBe(true);
        if (c.do === 'face') expect(here.has(b) || /^[0-3]$/.test(b), b).toBe(true);
      } else if (c.do === 'light') expect(LIGHTS[a]).toBeTruthy();
      else if (c.do === 'give') expect(GEARS[a] ?? THINGS[a]).toBeTruthy();
    }
  });
describe('the route', () => {
  it('names only things that exist, and goes to each battle from its own camp', () => {
    let camp = '';
    for (const s of ROUTE) {
      // a chapter may open with a battle, before there is any camp
      if (s.k === 'chapter') camp = '';
      if (s.k === 'scene') expect(SCENES[s.id], s.id).toBeTruthy();
      if (s.k === 'join') expect(CAST[s.who]).toBeTruthy();
      if (s.k === 'camp') {
        expect(PLACES[s.at]).toBeTruthy();
        camp = s.to;
      }
      if (s.k === 'battle') {
        expect(battles.has(s.id), s.id).toBe(true);
        if (camp) expect(camp).toBe(s.id);
        expect(SPOTS[s.id], s.id).toBeTruthy();
      }
    }
    for (const s of SIDES) {
      expect(battles.has(s.battle) && battles.has(s.after)).toBe(true);
      for (const x of [s.before, s.scene]) if (x) expect(SCENES[x], x).toBeTruthy();
      expect(SPOTS[s.battle]).toBeTruthy();
    }
  });
  it('plays every scene and every battle somewhere', () => {
    const used = new Set([...ROUTE.flatMap((s) => (s.k === 'scene' || s.k === 'battle' ? [s.id] : [])), ...SIDES.flatMap((s) => [s.battle, s.before, s.scene])]);
    for (const id of [...Object.keys(SCENES), ...battles]) expect(used.has(id), id).toBe(true);
    expect(SCENES1.length).toBeGreaterThan(5);
  });
});
it('has camps with room for everyone, and talks between people who exist', () => {
  for (const p of Object.values(PLACES)) {
    const f = fieldOf(p.map);
    for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'm', 'f']) expect(f.marks[k]?.length, k).toBe(1);
    for (const [k, v] of Object.entries(f.marks)) for (const [x, y] of v) expect(footing(f, x, y), `${p.name} ${k}`).toBe(true);
  }
  for (const t of TALKS) {
    for (const w of t.who) expect(CAST[w]).toBeTruthy();
    expect(battles.has(t.after) && (!t.until || battles.has(t.until)), t.id).toBe(true);
    for (const c of readScript(t.text)) {
      expect('say' in c).toBe(true);
      if ('say' in c) expect(t.who.includes(c.say.who) || !c.say.who, `${t.id}: ${c.say.who}`).toBe(true);
    }
    if (t.gives) expect(GEARS[t.gives]).toBeTruthy();
  }
});

describe('the story so far', () => {
  it('goes along with the route, and is told in full sentences', () => {
    for (const t of TOLD) for (const b of t.bits) expect(ROUTE.some((s) => 'id' in s && s.id === b.after), b.after).toBe(true);
    expect(soFar({ step: 0 })).toEqual([]);
    let n = 0;
    for (let step = 0; step <= ROUTE.length; step++) {
      const now = soFar({ step });
      const long = now.reduce((a, c) => a + c.text.length, 0);
      if (ROUTE[step - 1]?.k !== 'end') expect(long).toBeGreaterThanOrEqual(n);
      n = long;
      // a chapter that is over is told in one piece
      for (const c of now.slice(0, -1)) expect(c.text.length).toBe(1);
      for (const c of now) for (const x of c.text) expect(x).toMatch(/[.”]$/);
    }
    expect(soFar({ step: ROUTE.length }).map((c) => c.n)).toEqual(TOLD.map((t) => t.n).filter((q) => q <= LIVE));
  });
});
