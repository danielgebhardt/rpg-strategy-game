/** The place a fight is shown in: a strip of the same country the map shows, seen from the side, chosen by the ground the two stand on. */
import type { Sky, Stage } from '../gfx/stage.ts';
import { DZ } from '../gfx/stage.ts';
import { Field, type MapPicture } from './field.ts';
import { noise2, rng } from '../gfx/noise.ts';
import { bush, pine, tree } from './plants.ts';
import { camp, cave, crags, goods, hall, hay, home, pavilion, rampart } from './rooms.ts';

const W = 19, H = 21;
/** the row the fighters stand on */
export const LINE = 6.1;
export const MIDDLE = W / 2;
type Deco = NonNullable<MapPicture['decor']>;
/** how things shrink towards the horizon: the rows behind the fighters stand for ground that is much farther away */
const far = (y: number) => (y < 0.9 ? 0.4 : y < 1.9 ? 0.55 : y < 2.9 ? 0.75 : 1);
/** what lies behind and before the two who fight, by the ground they stand on */
export function backdrop(c: string, ground: string, seed: number): MapPicture {
  const m = Array.from({ length: H }, () => Array(W).fill('.') as string[]), r = rng(seed * 977 + c.charCodeAt(0) * 31), deco: Deco[] = [], pick = Math.floor(r() * 97);
  const put = (y: number, s: string | ((x: number) => string)) => { for (let x = 0; x < W; x++) m[y]![x] = typeof s === 'string' ? s : s(x); }, some = (y: number, s: string, p: number) => { for (let x = 0; x < W; x++) if (r() < p) m[y]![x] = s; };
  const done = (): MapPicture => ({ rows: m.map((q) => q.join('')), margin: [6, 1], far, decor: (mesh, at) => deco.forEach((d) => d(mesh, at)) });
  if (ground === 'keep') { for (let y = 0; y < H; y++) put(y, 'i'); if (c === 'S') m[2]![9] = 'S'; else if (c === 'X' || c === 'x') m[3]![12] = c; deco.push((q, a) => hall(q, 1.4 * DZ, a.style, a.lamps)); return done(); }
  if (ground === 'cave') { for (let y = 0; y < H; y++) put(y, 'i'); if ('~w=|'.includes(c)) { put(3, '~'); put(4, (x) => (x % 7 > 1 ? '~' : 'i')); } else { put(3, (x) => (x > 11 && x < 17 ? '~' : 'i')); put(4, (x) => (x > 12 && x < 16 ? '~' : 'i')); } deco.push((q, a) => cave(q, 0.6 * DZ, a.style, a.lamps, rng(seed + 5))); return done(); }
  const up = (a: { land: { height: (x: number, y: number) => number } }, x: number, y: number) => a.land.height(x, y);
  /** a far line of woods along the horizon, open in places */
  const line = (open: number) => deco.push((q, a) => { const n = rng(seed + 3); for (let i = 0; i < 58; i++) { const x = -5.5 + i * 0.52 + n() * 0.3, y = -0.75 + n() * 0.35; if (noise2(x * 0.42, seed * 1.7, 13) < open) continue; const s = 0.3 + n() * 0.16; if (noise2(x * 0.3, seed, 19) > 0.5 || a.snow) pine(q, n, x, up(a, x, y), y * DZ, s, a.pine, a.snow); else tree(q, n, x, up(a, x, y), y * DZ, s * 1.15, a.leaf[Math.floor(n() * a.leaf.length)]!); } });
  /** bushes and grass close to the eye, in the corners, never before the fighters */
  const near = () => deco.push((q, a) => { const n = rng(seed + 9); for (const [x, y, k] of [[7.15, 11.3, 1.15], [11.95, 10.7, 1], [7.9, 12.6, 1.3], [11.2, 12.9, 1.3], [4.4, 8.9, 1], [14.9, 9.1, 1.05], [2, 9.6, 1.2], [17.4, 8.8, 1]] as const) { const px = x + (n() - 0.5) * 0.4, py = y + (n() - 0.5) * 0.4, h = up(a, px, py); if (h < -0.05) continue; if (n() > 0.7) for (let i = 0; i < 3; i++) q.ball(px + (i - 1) * 0.26, h + 0.06, (py + n() * 0.3) * DZ, 0.13 + n() * 0.12, 0.1 + n() * 0.1, 0.12, { ramp: a.snow ? 'snow' : 'rockwarm', pat: a.snow ? 'none' : 'rock', id: 228 }, 7, 5); else bush(q, n, px, h, py * DZ, k, a.snow ? 'snow' : a.leaf[0], !a.snow && n() > 0.5 ? (n() > 0.5 ? 'blossom' : 'white') : undefined); } });
  if (ground === 'tourney') {
    put(3, 'e'); for (let y = 5; y < 9; y++) put(y, 's'); line(0.3); near();
    deco.push((q, a) => { const n = rng(seed); [-1.5, 2, 5.4, 8.9, 12.4, 15.9, 19.4].forEach((x, i) => { const px = x + n() * 0.5, py = 1 + (i % 2) * 0.7; pavilion(q, px, up(a, px, py), py * DZ, (['crimson', 'blue', 'yellow', 'green', 'violet'] as const)[(i * 2 + seed) % 5]!, 0.8 + n() * 0.16); }); }); return done();
  }
  near();
  if (c === 'f' || c === 'F') { put(0, 'f'); put(1, 'f'); put(2, 'f'); some(3, 'f', 0.5); some(10, 'f', 0.2); for (let x = 7; x < 12; x++) m[10]![x] = '.'; }
  else if (c === '^' || c === 'h' || c === 'K') { line(0.55); put(2, (x) => (x % 5 === 1 ? 'h' : '.')); some(1, 'f', 0.15); deco.push((q, a) => crags(q, a.snow ? 'rock' : 'rockwarm', a.snow, seed, 0.75, 1.9)); }
  else if (c === ':') { put(6, ':'); line(0.42); some(1, 'f', 0.16); deco.push((q, a) => { const n = rng(seed + 2), x = pick % 2 ? 12.1 : 6.8; home(q, x, up(a, x, 1.6), 1.6 * DZ, 0.78, a.roof, false, n, a.lamps, seed); hay(q, x + 2, up(a, x + 2, 2.3), 2.3 * DZ, 0.8); }); }
  else if (c === '=' || c === '|') { for (let y = 3; y < H; y++) put(y, '~'); put(6, '='); some(1, 'f', 0.3); line(0.36); }
  else if (c === '~' || c === 'w') { for (let y = 2; y < 5; y++) put(y, '~'); put(5, (x) => (x % 3 ? 's' : '~')); put(6, 's'); put(7, 's'); for (let y = 8; y < H; y++) put(y, '~'); line(0.3); }
  else if (c === 's') { line(0.3); for (let y = 1; y < 4; y++) put(y, '~'); for (let y = 4; y < 9; y++) put(y, 's'); }
  else if (c === 'k') { put(1, 'k'); put(2, 'k'); put(3, 'k'); put(4, 'k'); line(0.4); deco.push((q, a) => { for (const x of [3.4, 14.8]) hay(q, x, up(a, x, 4.6), 4.6 * DZ, 0.9); }); }
  else if (c === 'g') { some(3, 'g', 0.5); some(4, 'g', 0.4); some(1, 'f', 0.4); line(0.3); }
  else if ('HVaorM'.includes(c)) { put(5, ':'); put(6, ':'); line(0.35); some(0, 'f', 0.3); const smoke = seed < 0; deco.push((q, a) => { const n = rng(Math.abs(seed)); [[-1.2, 1.1, 0.9], [2.4, 1.7, 1], [6.2, 1.0, 0.86], [9.7, 1.9, 1], [13.2, 1.1, 0.9], [16.8, 1.7, 1], [20.4, 1.1, 0.9]].forEach(([x, y, k], i) => home(q, x!, up(a, x!, y!), y! * DZ, k!, (['roofred', a.roof === 'roofred' ? 'roofblue' : a.roof, 'thatch'] as const)[(i + Math.abs(seed)) % 3]!, smoke && i % 2 === 1, n, a.lamps, i + Math.abs(seed))); for (const x of [4.6, 11.6]) goods(q, x, up(a, x, 3.1), 3.1 * DZ, n); }); }
  else if ('TCc#iXxSuD'.includes(c)) { put(5, ':'); put(6, ':'); deco.push((q, a) => rampart(q, 1.9 * DZ, a.style.wall, a.style.banner === 'slate' ? 'violet' : a.style.banner, up(a, 9.5, 2))); }
  else if (c === 'L') { line(0.3); some(1, 'f', 0.2); deco.push((q, a) => { const n = rng(seed); for (const [x, y, k, b] of [[3.2, 2, 1, 'blue'], [7.2, 1.2, 0.8, 'crimson'], [12.3, 1.5, 0.86, 'teal'], [16, 2.1, 1, 'blue']] as const) pavilion(q, x, up(a, x, y), y * DZ, b, k * 0.95); camp(q, 9.6, up(a, 9.6, 4), 4 * DZ, a.lamps); goods(q, 5.6, up(a, 5.6, 3.4), 3.4 * DZ, n); goods(q, 13.6, up(a, 13.6, 3.2), 3.2 * DZ, n); }); }
  else if (pick % 4 === 0) { line(0.32); some(1, 'f', 0.3); some(2, 'f', 0.1); }
  else if (pick % 4 === 1) { line(0.45); some(2, 'h', 0.4); some(1, 'f', 0.14); deco.push((q, a) => crags(q, a.snow ? 'rock' : 'rockwarm', a.snow, seed, 0.2, 1.1)); }
  else if (pick % 4 === 2) { put(1, '~'); put(2, (x) => (x > 3 && x < 16 ? '~' : '.')); line(0.25); }
  else { line(0.4); put(3, (x) => (x < 7 || x > 12 ? 'e' : '.')); some(1, 'f', 0.18); }
  return done();
}
export const SKIES: Record<string, Sky> = {
  day: { top: '#3f7fc8', mid: '#7fb8e4', low: '#d6ecf0', cloud: '#eef4f6', clouds: 0.9, hills: ['#4f8f86', '#86b3cc'], rise: 0.1 }, morning: { top: '#5a7ec4', mid: '#a9bfe4', low: '#ffe9cf', cloud: '#fdeee6', clouds: 0.8, hills: ['#5b8d8c', '#a3b2d0'], rise: 0.1 }, gold: { top: '#5b78bd', mid: '#c3b7d2', low: '#ffdca6', cloud: '#fff0d8', clouds: 0.8, hills: ['#7c8a78', '#b79fb0'], rise: 0.1 },
  smoke: { top: '#5a5f86', mid: '#a08d9c', low: '#e5b795', cloud: '#b7a2a6', clouds: 1.5, hills: ['#5e5a6c', '#94808f'], rise: 0.1 }, dusk: { top: '#3a3570', mid: '#a4567c', low: '#ffae76', cloud: '#e98f7e', clouds: 0.9, hills: ['#4b3a62', '#7c4a72'], rise: 0.1 }, night: { top: '#0a1030', mid: '#1a2858', low: '#39508a', cloud: '#2b3b70', clouds: 0.6, stars: 1, hills: ['#141f44', '#22336a'], rise: 0.1 },
  snow: { top: '#8fa6cc', mid: '#bccbe2', low: '#eef3f8', cloud: '#f4f7fb', clouds: 1.2, hills: ['#8298b8', '#b6c6dc'], rise: 0.1 }, hall: { top: '#0a0812', mid: '#0a0812', low: '#0a0812', cloud: '#0a0812', clouds: 0 }, cave: { top: '#070a14', mid: '#070a14', low: '#070a14', cloud: '#070a14', clouds: 0 },
};
export function arena(stage: Stage, c: string, ground: string, mood: string, seed = 3, front = 1): Field {
  const back = backdrop(c, ground, seed); for (let i = 1; i < front; i++) back.rows.push(back.rows[back.rows.length - 1]!); const f = new Field(stage, { ...back, ground, seed: Math.abs(seed) + 11 });
  stage.sky = SKIES[mood] ?? SKIES.day!; return f;
}
