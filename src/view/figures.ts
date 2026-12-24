/** Turns a look into a sheet for the scene, made the first time it is needed. */
import { FOOT, FRAMES, personFrames, type Frame } from '../art/figure';
import { isPerson, lookFor } from '../art/people';
import { beastFrames, isBeast } from '../art/beasts';
import { makeSheet, type Sheet } from '../gfx/sprite';
import type { PixelCanvas } from '../art/pixel';

export interface Figure {
  sheet: Sheet;
  /** its frames, for faces and cards */
  frames: PixelCanvas[];
  /** world height of the head, for bars and numbers */
  tall: number;
  face?: [number, number, number];
}
const PPU = 41;
const made = new Map<string, Figure>();
export function figure(look: string): Figure {
  let f = made.get(look);
  if (!f) {
    if (isBeast(look)) {
      const b = beastFrames(look);
      f = { sheet: makeSheet(b.frames, b.ppu, b.foot, b.glow), frames: b.frames, tall: b.tall, face: b.face };
    } else {
      const frames = personFrames(...lookFor(look));
      f = { sheet: makeSheet(frames, PPU, FOOT), frames, tall: 1.5 };
    }
    made.set(look, f);
  }
  return f;
}
export const frameAt = (k: Frame, back: boolean) => FRAMES.indexOf(k) + (back ? FRAMES.length : 0);

const faces = new Map<string, string>();
/** A head-and-shoulders picture for lists, as a data URL: the sprite's own pixels. */
export function faceUrl(look: string, flip = false): string {
  const key = look + flip;
  let u = faces.get(key);
  if (!u) {
    const beast = isBeast(look);
    const c = figure(look).frames[beast ? 0 : 0];
    // find the top of the head
    let top = 0;
    const [mid, half] = beast ? [c.w / 2, c.w * 0.3] : [c.w / 2 - 1, 5];
    search: for (; top < c.h; top++) for (let x = Math.floor(mid - half); x < mid + half; x++) if (c.data[(top * c.w + x) * 4 + 3] > 200) break search;
    const own = figure(look).face;
    const n = own ? own[2] : beast ? Math.min(c.w, Math.round(c.w * 0.62)) : 26;
    const [x0, y0] = own ?? [Math.round(mid - n / 2) + (beast ? Math.round(c.w * 0.1) : 1), Math.max(0, top - 2)];
    const cv = document.createElement('canvas');
    cv.width = cv.height = n;
    const g = cv.getContext('2d')!;
    const img = g.createImageData(n, n);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const sx = x0 + (flip ? n - 1 - x : x);
        const sy = y0 + y;
        if (sx < 0 || sy < 0 || sx >= c.w || sy >= c.h) continue;
        for (let k = 0; k < 4; k++) img.data[(y * n + x) * 4 + k] = c.data[(sy * c.w + sx) * 4 + k];
      }
    g.putImageData(img, 0, 0);
    u = cv.toDataURL();
    faces.set(key, u);
  }
  return u;
}
const bodies = new Map<string, string>();
/** The whole figure, standing, as a data URL. */
export function bodyUrl(look: string): string {
  let u = bodies.get(look);
  if (!u) {
    const c = figure(look).frames[0];
    const [x0, w] = c.w > 50 ? [Math.round(c.w / 2) - 25, 50] : [0, c.w];
    const cv = document.createElement('canvas');
    const h = Math.min(c.h, 72);
    const y0 = c.h - h;
    cv.width = w;
    cv.height = h;
    const g = cv.getContext('2d')!;
    const img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) img.data[(y * w + x) * 4 + k] = c.data[((y + y0) * c.w + x + x0) * 4 + k];
    g.putImageData(img, 0, 0);
    u = cv.toDataURL();
    bodies.set(look, u);
  }
  return u;
}
export { isPerson };
