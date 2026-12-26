/** The face itself: turned a little to the right, lit from the upper left. Units are pixels of the finished picture. */
import type { Ramp } from '../../gfx/palette.ts';
import { brush, curve, oval, shape, type Pen, type Pt, type Shape } from './pen.ts';

export type Mood = 'plain' | 'glad' | 'sad' | 'angry' | 'shock' | 'shut';
/** what makes one face not another; numbers are about -1 to 1 unless it says so */
export type Face = {
  skin: Ramp; hair: Ramp; iris: Ramp; female: boolean;
  /** 0 a child, 1 grown, 2 past forty, 3 old */
  age?: number; jaw?: number; chin?: number; eye?: number; slant?: number; brow?: number; stern?: number; nose?: number; /** its kind */ beak?: 'straight' | 'hook' | 'snub' | 'broad' | 'broken'; /** how far apart the eyes are */ apart?: number; lips?: number; blush?: number; gaunt?: number; smile?: number; lids?: number;
  freckles?: boolean; scar?: 'cheek' | 'brow' | 'nose'; stubble?: boolean; patch?: boolean; tin?: boolean;
};
export type Life = { blink?: number; talk?: number };

export function outline(f: Face): Shape {
  const j = f.jaw ?? 0, c = f.chin ?? 0, m = f.female ? 0 : 1, young = (f.age ?? 1) < 0.8 ? 1 : 0, g = f.gaunt ?? 0;
  const p: [number, number, boolean?][] = [
    [52, 52], [52.6, 66], [54.5 - j * 1.4 - m * 0.4, 77 + m], [60 - j * 2.8 - m * 1.8, 88 + m * 2.6 + j * 0.8], [71 - j * 1.6 - m, 97 + m * 3 + c - young * 1.5],
    [81 - m * 0.6, 102.6 + m * 3 + c * 1.6 - young * 2.4], [88.5, 102.8 + m * 3 + c * 1.6 - young * 2.4], [94.6 + m * 0.8, 98.6 + m * 2.4 + c - young * 1.4], [99.4 + j * 0.8 - g * 0.9, 90 + m * 1.4], [103.4 + j * 0.3 - g * 0.8, 81.5], [104.9, 74.5], [103, 67.5], [104.8, 60], [104.5, 48], [97, 33], [76, 26], [58, 34]];
  return curve(p.map(([x, y]) => [x, y] as Pt));
}
export function ear(p: Pen, f: Face) {
  const e = shape('54,64 49.5,61.6 46.2,65 47,72 50.4,79 54.5,80');
  p.form(e, f.skin, { sh: [1, 1.5], ink: 0 }); p.line(shape('52.6,66 49.4,66 49.6,71 51.8,74', true), f.skin, 1, 0.9);
}
const EYE = (f: Face): { near: Pt; far: Pt; w: number; h: number } => {
  const m = !f.female, k = 1 + (f.eye ?? 0) * 0.14, kid = (f.age ?? 1) < 0.8 ? 1.07 : 1, old = (f.age ?? 1) >= 2 ? 0.86 : 1;
  const ap = (f.apart ?? 0) * 1.4; return { near: [75.5 - ap, 69.6], far: [97.3 + ap * 0.5, 69.4], w: 7.7 * k * kid * (m ? 0.95 : 1), h: (m ? 4.7 : 5.9) * k * kid * old };
};
export function face(p: Pen, f: Face, mood: Mood, life: Life) {
  const o = outline(f), sk = f.skin, age = f.age ?? 1, m = !f.female, hard = m || age >= 2;
  p.form(o, sk, { sh: [3.4, 3.2], ink: 0, line: 1 });
  p.inside(o, () => {
    // the planes of a face: the side of it under the cheekbone and along the jaw turns away from the light, more on a man and on the old
    const lean = (f.gaunt ?? 0) * 1.6 + (m ? 1 : 0) + (age >= 2 ? 0.8 : 0); if (lean > 0.5) p.fill(shape(`54,74 ${58.5 + lean * 0.5},81 ${64 + lean * 1.4},${88.5 + lean * 0.4} ${69 + lean},${95} 78,102 70,103 58,95 52,84`), sk, 2);
    if (m) p.fill(shape('98.6,72 100,80 97.4,88 95,96 101,94 106,82 106,70'), sk, 2);
    p.fill(shape('60,46 72,43.6 86,43.6 95,46 92,52 80,51 68,52.6'), sk, 4);
    // the shade that hair and brow throw on the forehead, and the side of the head towards the ear
    p.fill(shape('48,24 108,24 107,55 98,57.5 84,56 70,58 60,63 57.5,74 59.5,88 48,92'), sk, 2);
    // light on the near cheek and the bridge of the nose
    if (f.female || age < 0.8) p.fill(oval(66.5, 81.6, 3.6, 2.2, -0.3), sk, 4); p.fill(shape('87.6,68 90,66.5 92.4,76 93.4,80.4 90.6,80 88.6,74'), sk, 4);
    const b = f.blush ?? (f.female ? 0.6 : 0.15); if (b > 0.25) { p.g.globalAlpha = 1; for (const [x, y, w] of [[67.5, 82.5, 6.4], [98, 81.6, 3.6]] as const) { p.fill(oval(x, y, w, 2.8), sk, 3); p.g.save(); p.g.globalAlpha = 0.34 * b; p.g.fillStyle = '#e0604f'; p.g.fill(oval(x, y, w, 2.7)); p.g.restore(); } }
    if ((f.gaunt ?? 0) > 0.4) p.fill(shape('57.6,80 63.5,86 70.5,91 73,96 65,93.4 59,87'), sk, 2);
    if (f.stubble) { p.g.save(); p.g.globalAlpha = 0.3; p.fill(shape('57,84 66,90 76,87.5 90,85.5 99,87 101,95 90,109 74,106 60,96'), f.hair, 1); p.g.restore(); }
    if (age >= 2) { p.line(shape('83.5,83.6 80.4,87 80,90.6', true), sk, 1, 0.8); p.line(shape('96.6,84 98.2,87.4', true), sk, 1, 0.8); p.line(shape('69,79.6 74,81.4 79.6,80.2', true), sk, 2, 0.9); p.line(shape('94,79.4 99,79.8', true), sk, 2, 0.8); }
    if (age >= 3) { p.line(shape('66,51 76,49.6 88,50.6', true), sk, 1, 0.7); p.line(shape('70,46 80,45 90,46', true), sk, 1, 0.7); p.line(shape('66.4,71.6 63.4,73.6', true), sk, 1, 0.7); p.line(shape('66.6,69.6 63,69.8', true), sk, 1, 0.7); }
    if (f.freckles) for (const [x, y] of [[82, 78], [85, 80.6], [79, 81], [96.4, 78.6], [99.4, 80.4], [70, 79.4], [73.5, 82]] as const) p.fill(oval(x, y, 0.62, 0.62), sk, 2);
  });
  nose(p, f); eyes(p, f, mood, life); mouth(p, f, mood, life);
  if (f.scar === 'cheek') { p.line(shape('62.5,78 66,83.6 71,87.4', true), sk, 5, 1.2); p.line(shape('63.6,77.6 67.2,83 72,86.6', true), sk, 1, 0.8); }
  if (f.scar === 'brow') { p.line(shape('70.4,54.6 73.4,61.4', true), sk, 5, 1.4); p.line(shape('72.6,78 73.8,82', true), sk, 5, 1.2); }
  if (f.scar === 'nose') p.line(shape('84,77.4 90,75.4 95,76.4', true), sk, 1, 1);
  void hard;
}
function nose(p: Pen, f: Face) {
  const n = f.nose ?? 0, kind = f.beak ?? 'straight', y = 81.6 + (f.female ? 0 : 1.2) + n * 0.9 + (kind === 'hook' ? 1.4 : kind === 'snub' ? -1.6 : 0), x = 94.2 + n * 1.3 + (kind === 'hook' ? 0.6 : kind === 'snub' ? 0.7 : 0), sk = f.skin, wide = kind === 'broad' ? 1.6 : 0;
  // the far side of the nose lies in shade; below it a small one
  const hump = kind === 'hook' ? 1.6 : kind === 'broken' ? 1.9 : kind === 'snub' ? -1 : 0, hy = kind === 'hook' ? 74 : 72.6;
  p.fill(shape(`91.8,67 ${94.4 + hump},${hy} ${x + 0.8},${y - 1} ${x - 0.6},${y + 0.8} 92.6,${y - 1.6} ${91.8 + hump * 0.6},${hy}`), sk, 2);
  p.fill(shape(`${x - 6 - wide},${y + 0.6} ${x - 1},${y + 0.2} ${x - 1.4},${y + 2.8} ${x - 3.8 - wide * 0.6},${y + 2.4}`), sk, 2);
  if (kind === 'hook') { p.line(shape(`93.6,69 ${95.6 + n * 0.6},73.4 ${x + 1.2},${y - 1.6} ${x - 0.6},${y + 1.4}`, true), sk, 1, 1); p.fill(shape(`91,70 93.4,72.6 94.4,77 92.4,76`), sk, 4); }
  else if (kind === 'broken') { p.line(shape(`92.8,66.6 95.8,71.6 93.4,75.4 ${x + 1},${y - 1} ${x - 0.8},${y + 0.9}`, true), sk, 1, 1); }
  else if (kind === 'snub') { p.line(shape(`${x + 0.2},${y - 2.4} ${x + 1.4},${y - 0.8} ${x - 0.4},${y + 0.8}`, true), sk, 1, 0.9); p.fill(oval(x - 1.6, y - 1.6, 1.7, 1.4), sk, 4); }
  else p.line(shape(`${x + 0.4 + wide * 0.4},${y - 3.6} ${x + 1 + wide * 0.6},${y - 1} ${x - 0.8},${y + 0.9}`, true), sk, 1, 0.9);
  p.line(shape(`${x - 4.4 - wide * 0.8},${y + 0.8} ${x - 3},${y + 1.4}`, true), sk, kind === 'snub' ? 0 : 1, 1);
  if (!f.female || n > 0.4 || wide) p.line(shape(`${x - 6.2 - wide},${y - 2.4} ${x - 7.2 - wide * 1.2},${y - 0.2} ${x - 5.4 - wide},${y + 1}`, true), sk, 1, 0.8);
  if (!f.female) p.line(shape('92.6,63.6 93.8,67.6', true), sk, 1, 0.8);
}
function eyes(p: Pen, f: Face, mood: Mood, life: Life) {
  const E = EYE(f), sl = (f.slant ?? 0) * 1.1, stern = (f.stern ?? 0), sk = f.skin, hr = f.hair === 'hairsilver' && (f.age ?? 1) < 2 ? f.hair : f.hair;
  const open = mood === 'shut' ? 0 : (life.blink !== undefined ? 1 - life.blink : 1) * (mood === 'shock' ? 1.24 : mood === 'glad' ? 0.88 : mood === 'angry' ? 0.8 : mood === 'sad' ? 0.74 : 1) * (1 - (f.lids ?? 0) * 0.35);
  for (const near of [true, false]) {
    if (f.patch && !near) continue;
    const [cx, cy] = near ? E.near : E.far, w = near ? E.w : E.w * 0.72, h = E.h, out = near ? -1 : 1, X = (k: number) => cx + k * w * -out; // k: -1 the outer corner, 1 the inner one
    const top = cy - h * open, low = cy + h * (mood === 'glad' ? 0.42 : mood === 'angry' ? 0.6 : 0.72), yo = cy - 0.6 - sl, yi = cy + 1.2 + sl * 0.3;
    if (open < 0.3) {
      // closed: one bow of lashes, bent down, or up when it is a happy one
      const up = mood === 'glad', yy = cy + (up ? 0.6 : 2.2);
      p.fill(brush([[X(-1.05), yy + (up ? 1.4 : -0.8)], [X(-0.3), yy + (up ? -2.2 : 1.4)], [X(0.4), yy + (up ? -2 : 1.4)], [X(0.95), yy + (up ? 1 : -0.4)]], (t) => 0.5 + 0.75 * Math.sin(t * 3.14)), 'hairblack', 0);
      if (f.female) p.line(shape(`${X(-1)},${yy - 0.6} ${X(-1.3)},${yy + 1}`, true), 'hairblack', 0, 0.9);
    } else {
      const white = curve([[X(-1), yo + 0.6], [X(-0.62), top + 1.2], [X(-0.05), top], [X(0.55), top + 0.9], [X(0.98), yi], [X(0.5), low - 0.1], [X(-0.2), low + 0.3], [X(-0.75), low - 1]]);
      p.fill(white, 'white', 3);
      p.inside(white, () => {
        p.fill(shape(`${cx - w - 1},${top - 2} ${cx + w + 1},${top - 2} ${cx + w + 1},${top + h * 0.5} ${cx - w - 1},${top + h * 0.5}`), 'white', 2);
        const ix = cx + (near ? 0.7 : 0.9), iy = cy - h * 0.12, rx = h * (f.female ? 0.72 : 0.74) * (near ? 1 : 0.84), ry = h * (f.female ? 0.95 : 0.98), I = f.iris, small = mood === 'shock' ? 0.8 : 1;
        const ir = oval(ix, iy, rx * small, ry * small);
        p.fill(ir, I, 2); p.inside(ir, () => { p.fill(oval(ix, iy + ry * 0.62, rx * 0.95, ry * 0.62), I, 3); p.fill(oval(ix + 0.3, iy + ry * 0.78, rx * 0.62, ry * 0.36), I, f.tin ? 5 : 4); p.fill(shape(`${ix - 9},${iy - ry - 2} ${ix + 9},${iy - ry - 2} ${ix + 9},${iy - ry * 0.42} ${ix - 9},${iy - ry * 0.42}`), I, f.tin ? 2 : 1); });
        p.line(ir, I, f.tin ? 1 : 0, 0.9);
        if (!f.tin) p.fill(oval(ix, iy - ry * 0.05, rx * 0.42 * small, ry * 0.46 * small), I, 0); else p.fill(oval(ix, iy, rx * 0.5, ry * 0.5), 'light', 4);
        p.fill(oval(ix - rx * 0.42, iy - ry * 0.42, Math.max(0.95, rx * 0.34), Math.max(1.05, ry * 0.3)), 'white', 4);
      });
      // upper lashes, heaviest towards the outer corner; a thin line below
      const heavy = f.female ? 1.35 : 0.95;
      p.fill(brush([[X(-1.18), yo + (f.female ? -0.5 : 0.9)], [X(-0.7), top + 0.9], [X(-0.05), top - 0.3], [X(0.55), top + 0.7], [X(1.02), yi - 0.2]], (t) => heavy * (t < 0.12 ? 0.35 + t * 5 : 1 - (t - 0.12) * 0.72)), 'hairblack', 0);
      if (f.female) { p.fill(brush([[X(-1), yo - 0.4], [X(-1.42), yo - 1.9]], (t) => 0.8 * (1 - t) + 0.15), 'hairblack', 0); if (near) p.fill(brush([[X(-0.8), top + 1.2], [X(-1.12), top - 0.8]], (t) => 0.6 * (1 - t) + 0.1), 'hairblack', 0); }
      p.line(curve([[X(-0.86), low - 0.9], [X(-0.2), low + 0.4], [X(0.45), low]], [], true), sk, (f.age ?? 1) >= 2 || f.female ? 1 : 1, 0.8);
      if ((f.age ?? 1) >= 0.8) p.line(curve([[X(-0.9), top - 0.9], [X(-0.1), top - 2.7], [X(0.7), top - 1.2]], [], true), sk, 1, 0.75);
    }
    // brows: they say most of what a mood says
    const by = cy - h - (f.female ? 5.4 : 4.6) - (mood === 'shock' ? 3.6 : mood === 'glad' ? 1.2 : mood === 'angry' ? -1 : 0), th = (f.female ? 0.85 : 1.55) * (1 + (f.brow ?? 0) * 0.45);
    const inn = stern * 1 + (mood === 'angry' ? 4.4 : mood === 'sad' ? -3.6 : mood === 'shock' ? -1.4 : mood === 'glad' ? -0.9 : 0.3), ou = (mood === 'angry' ? -2 : mood === 'sad' ? 2.4 : mood === 'shock' ? -0.6 : 0) - sl * 0.5;
    const pts: Pt[] = [[X(-1.14), by + 2.2 + ou], [X(-0.62), by - 0.1 + ou * 0.6], [X(0.2), by + 0.3 + inn * 0.55], [X(0.98), by + 1.4 + inn]];
    p.fill(brush(pts, (t) => th * (0.22 + 0.95 * Math.min(1, t * 1.7) - (t > 0.85 ? (t - 0.85) * 2.2 : 0))), hr, hr === 'hairsilver' ? 1 : hr === 'hairblond' ? 1 : hr === 'hairblack' ? 0 : 1);
  }
  if (mood === 'angry') { p.line(shape('88.4,60 89.4,63.4', true), sk, 1, 0.9); }
  if (f.patch) { p.form(shape('91,63 104.8,62 105,73 99,78.4 92,75'), 'black', { sh: [1.4, 1.4], t: 2 }); p.line(shape('92,63 78,54 58,47', true), 'black', 0, 1.8); }
}
function mouth(p: Pen, f: Face, mood: Mood, life: Life) {
  const y = 91.4 + (f.female ? 0 : 2.2) + (f.chin ?? 0) * 0.5, x = 88.6, w = f.female ? 5 : 5.8, sk = f.skin, s = (f.smile ?? 0.2) + (mood === 'glad' ? 1.5 : mood === 'sad' ? -1.7 : mood === 'angry' ? -1.5 : 0), talk = life.talk ?? 0;
  const L: Pt = [x - w, y - s * 1.1], R: Pt = [x + w * 0.78, y - 0.2 - s * 0.95], wide = Math.max(talk, mood === 'shock' ? 0.7 : mood === 'glad' && talk === 0 ? 0.5 : mood === 'angry' && talk === 0 ? 0.16 : 0);
  if (wide > 0.05) {
    const d = 1.2 + wide * 5.6, ow = mood === 'shock' ? 0.62 : 1, o = curve([[x - w * ow, L[1]], [x - 1, y - 0.7 + s * 0.2], [x + w * 0.78 * ow, R[1]], [x + w * 0.5 * ow, y + d * 0.72], [x - 0.6, y + d], [x - w * 0.62 * ow, y + d * 0.7]], [true, false, true]);
    p.fill(o, 'crimson', 1); p.inside(o, () => { p.fill(oval(x - 0.4, y + d + 0.6, w * 0.6, d * 0.42), 'red', 3); if (mood !== 'shock') p.fill(shape(`${x - w},${y - 3} ${x + w},${y - 3} ${x + w * 0.8},${y + 0.7} ${x - w * 0.8},${y + 0.7}`), 'white', 3); });
    p.line(o, sk, 0, 0.9);
  } else {
    p.line(curve([L, [x - w * 0.4, y + 0.5 + s * 0.5], [x + w * 0.1, y - 0.1 + s * 0.4], [x + w * 0.45, y + 0.5 + s * 0.3], R], [], true), sk, 0, 1);
    p.line(curve([[L[0] - 0.4, L[1] - 0.5], [L[0] + 0.4, L[1] + 0.3]], [], true), sk, 1, 0.9);
  }
  const d = wide > 0.05 ? 1.2 + wide * 5.6 : 0;
  if ((f.lips ?? 0) > 0.2) { p.g.save(); p.g.globalAlpha = 0.55; p.fill(curve([[x - w * 0.6, y + d + 0.4], [x, y + d + 0.5], [x + w * 0.5, y + d + 0.2], [x + 0.6, y + d + 2.4], [x - w * 0.3, y + d + 2]]), 'red', 3); p.g.restore(); }
  p.fill(curve([[x - 3.6, y + d + 3], [x, y + d + 2.6], [x + 3, y + d + 3], [x + 0.6, y + d + 4.8], [x - 1.8, y + d + 4.6]]), sk, 2);
}
