/** The place a fight is shown in: a strip of the same country the map shows, seen from the side, chosen by the ground the two stand on. */
import type { Sky, Stage } from '../gfx/stage.ts';
import { Field } from './field.ts';
import { rng } from '../gfx/noise.ts';

const W = 19, H = 16;
/** the row the fighters stand on */
export const LINE = 6.1;
export const MIDDLE = W / 2;
const blank = () => Array.from({ length: H }, () => Array(W).fill('.') as string[]);
export function rowsFor(c: string, ground: string, seed: number): string[] {
  const m = blank(), r = rng(seed * 977 + c.charCodeAt(0)), put = (y: number, s: string | ((x: number) => string)) => { if (m[y]) for (let x = 0; x < W; x++) m[y]![x] = typeof s === 'string' ? s : s(x); };
  const some = (y: number, s: string, p: number) => { for (let x = 0; x < W; x++) if (r() < p) m[y]![x] = s; };
  if (ground === 'keep') { put(0, '#'); put(1, '#'); put(2, (x) => (x % 5 === 2 ? 'p' : 'i')); for (let y = 3; y < H; y++) put(y, 'i'); if (c === 'S') m[2]![9] = 'S'; else if (c === 'X' || c === 'x') m[3]![12] = c; put(9, (x) => (x % 6 === 1 ? 'p' : 'i')); return m.map((q) => q.join('')); }
  if (ground === 'cave') { put(0, '#'); put(1, (x) => (r() > 0.25 || x < 3 ? '#' : 'i')); for (let y = 2; y < H; y++) put(y, 'i'); put(3, (x) => (x > 11 && x < 17 ? '~' : 'i')); put(2, (x) => (x > 12 && x < 16 ? '~' : m[2]![x]!)); return m.map((q) => q.join('')); }
  if (ground === 'tourney') { put(2, 'e'); some(0, 'f', 0.35); for (let y = 4; y < 9; y++) put(y, 's'); m[1]![4] = 'L'; m[1]![9] = 'L'; m[1]![14] = 'L'; return m.map((q) => q.join('')); }
  some(10, 'g', 0.2); some(11, 'f', 0.25); some(0, 'f', 0.55); some(1, 'f', 0.32); some(2, 'f', 0.12);
  if (c === 'f' || c === 'F') { put(0, 'f'); put(1, 'f'); put(2, 'f'); put(3, () => (r() > 0.45 ? 'f' : '.')); some(4, 'f', 0.14); some(9, 'f', 0.4); }
  else if (c === '^' || c === 'h' || c === 'K') { put(0, '^'); put(1, '^'); put(2, (x) => (x % 7 > 2 ? '^' : 'f')); put(3, (x) => (x % 5 === 1 ? 'h' : '.')); }
  else if (c === ':') { put(6, ':'); m[2]![13] = 'H'; }
  else if (c === '=' || c === '|') { for (let y = 3; y < H; y++) put(y, '~'); put(6, '='); put(2, 's'); }
  else if (c === '~' || c === 'w') { for (let y = 3; y < 5; y++) put(y, '~'); put(5, (x) => (x % 3 ? 's' : '~')); for (let y = 8; y < H; y++) put(y, '~'); put(6, 's'); put(7, 's'); }
  else if (c === 's') { put(2, '~'); put(3, '~'); for (let y = 4; y < 9; y++) put(y, 's'); }
  else if (c === 'k') { put(1, 'k'); put(2, 'k'); put(3, 'k'); put(4, 'k'); m[1]![4] = '.'; }
  else if (c === 'g') { some(3, 'g', 0.5); some(4, 'g', 0.4); }
  else if ('HVaorM'.includes(c)) { put(5, ':'); put(6, ':'); m[2]![3] = 'H'; m[1]![7] = 'H'; m[2]![11] = 'H'; m[1]![15] = 'H'; for (const x of [3, 7, 11, 15]) m[0]![x] = 'f'; }
  else if (c === 'T') { m[2]![9] = 'T'; m[2]![5] = 'f'; m[2]![13] = 'f'; }
  else if ('Cc#iXxSuD'.includes(c)) { put(0, 'f'); put(1, 'f'); put(2, '#'); put(3, (x) => (x % 6 === 1 ? 'f' : '.')); for (let y = 4; y < 9; y++) put(y, 'i'); }
  else if (c === 'L') { m[2]![5] = 'L'; m[2]![12] = 'L'; }
  else { m[2]![Math.floor(r() * 5) + 2] = 'f'; m[2]![Math.floor(r() * 5) + 12] = 'f'; }
  return m.map((q) => q.join(''));
}
export const SKIES: Record<string, Sky> = {
  day: { top: '#3f7fc8', mid: '#7fb8e4', low: '#d6ecf0', cloud: '#eef4f6', clouds: 0.9, hills: ['#4f8f86', '#86b3cc'], rise: 0.1 }, morning: { top: '#5a7ec4', mid: '#a9bfe4', low: '#ffe9cf', cloud: '#fdeee6', clouds: 0.8, hills: ['#5b8d8c', '#a3b2d0'], rise: 0.1 }, gold: { top: '#5b78bd', mid: '#c3b7d2', low: '#ffdca6', cloud: '#fff0d8', clouds: 0.8, hills: ['#7c8a78', '#b79fb0'], rise: 0.1 },
  smoke: { top: '#5a5f86', mid: '#a08d9c', low: '#e5b795', cloud: '#b7a2a6', clouds: 1.5, hills: ['#5e5a6c', '#94808f'], rise: 0.1 }, dusk: { top: '#3a3570', mid: '#a4567c', low: '#ffae76', cloud: '#e98f7e', clouds: 0.9, hills: ['#4b3a62', '#7c4a72'], rise: 0.1 }, night: { top: '#0a1030', mid: '#1a2858', low: '#39508a', cloud: '#2b3b70', clouds: 0.6, stars: 1, hills: ['#141f44', '#22336a'], rise: 0.1 },
  snow: { top: '#8fa6cc', mid: '#bccbe2', low: '#eef3f8', cloud: '#f4f7fb', clouds: 1.2, hills: ['#8298b8', '#b6c6dc'], rise: 0.1 }, hall: { top: '#0a0812', mid: '#0a0812', low: '#0a0812', cloud: '#0a0812', clouds: 0 }, cave: { top: '#070a14', mid: '#070a14', low: '#070a14', cloud: '#070a14', clouds: 0 },
};
export function arena(stage: Stage, c: string, ground: string, mood: string, seed = 3): Field {
  const f = new Field(stage, { rows: rowsFor(c, ground, seed), ground, seed: seed + 11, margin: [5, 5] });
  stage.sky = SKIES[mood] ?? SKIES.day!; return f;
}
