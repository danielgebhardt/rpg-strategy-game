import { expect, it } from 'vitest';
import { allBeasts, beastFrames } from '../src/art/beasts';
import { FOOT, FRAMES, personFrames } from '../src/art/figure';
import { allLooks, lookFor } from '../src/art/people';
import type { PixelCanvas } from '../src/art/pixel';

const key = (c: PixelCanvas) => Buffer.from(c.data).toString('base64');
const solid = (c: PixelCanvas, x: number, y: number) => c.data[(y * c.w + x) * 4 + 3] > 0;

function check(id: string, frames: PixelCanvas[], foot: number) {
  expect(frames.length, id).toBe(FRAMES.length * 2);
  frames.forEach((c, k) => {
    const name = `${id}: ${FRAMES[k % FRAMES.length]}${k < FRAMES.length ? '' : ' from behind'}`;
    expect([c.w, c.h], name).toEqual([frames[0].w, frames[0].h]);
    for (let y = 0; y < c.h; y++) expect(solid(c, 0, y) || solid(c, c.w - 1, y), `${name}: cut off at the side`).toBe(false);
    for (let x = 0; x < c.w; x++) expect(solid(c, x, 0) || solid(c, x, c.h - 1), `${name}: cut off above or below`).toBe(false);
  });
  // it stands on its tile (a big one has hooves nearer the viewer)
  let low = 0;
  for (let y = 0; y < frames[0].h; y++) for (let x = 0; x < frames[0].w; x++) if (solid(frames[0], x, y)) low = y;
  expect(Math.abs(frames[0].h - 1 - low - foot), `${id}: feet`).toBeLessThan(Math.max(6, frames[0].h / 15));
  for (const at of [0, FRAMES.length]) {
    const poses = (['idle0', 'idle1', 'walk0', 'walk2', 'wind', 'strike', 'cast1', 'hurt', 'ko'] as const).map((k) => key(frames[at + FRAMES.indexOf(k)]));
    expect(new Set(poses).size, `${id}: poses`).toBe(poses.length);
  }
}
it('draws every creature and rider whole, in every pose', { timeout: 60_000 }, () => {
  for (const id of allBeasts()) {
    const b = beastFrames(id);
    check(id, b.frames, b.foot);
    if (b.glow) expect(b.glow.length, id).toBe(b.frames.length);
  }
});
it('draws every person whole, in every pose', { timeout: 60_000 }, () => {
  for (const id of allLooks()) check(id, personFrames(...lookFor(id)), FOOT);
});
it('gives everyone a look of their own', { timeout: 60_000 }, () => {
  // two that are one person in different clothes would still differ
  const seen = new Map<string, string>();
  for (const id of allLooks()) {
    const k = key(personFrames(...lookFor(id))[0]);
    expect(seen.get(k), id).toBeUndefined();
    seen.set(k, id);
  }
});
