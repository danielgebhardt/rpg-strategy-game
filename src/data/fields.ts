/** Battlefields as text: heights, ground and what stands on it, and marked places. */
import type { Field, Obj, Terrain } from '../rules/types';

/** One letter for the ground and what stands there. */
export const LEGEND: Record<string, [Terrain, Obj | null]> = {
  '.': ['grass', null], ',': ['dirt', null], '=': ['road', null], '#': ['stone', null], '"': ['wheat', null], ':': ['mud', null], s: ['sand', null], _: ['planks', null], f: ['floor', null], r: ['roof', null], '*': ['snow', null], '%': ['rubble', null], k: ['carpet', null],
  '~': ['shallow', null], w: ['deep', null], ' ': ['void', null],
  T: ['grass', 'tree'], P: ['grass', 'pine'], D: ['grass', 'dead'], B: ['grass', 'bush'], R: ['grass', 'rock'], S: ['grass', 'stump'], F: ['grass', 'fence'], G: ['grass', 'grave'], h: ['grass', 'hay'], E: ['shallow', 'reeds'], V: ['mud', 'reeds'], X: ['mud', 'dead'],
  c: ['dirt', 'crate'], b: ['dirt', 'barrel'], o: ['dirt', 'oil'], A: ['dirt', 'cart'], L: ['road', 'lamp'], O: ['stone', 'well'], a: ['dirt', 'tent'], M: ['road', 'stall'], y: ['dirt', 'boat'], q: ['grass', 'post'],
  W: ['stone', 'wall'], I: ['stone', 'pillar'], U: ['stone', 'statue'], H: ['stone', 'house'], C: ['floor', 'crate'], K: ['floor', 'barrel'], Q: ['floor', 'oil'], t: ['floor', 'table'], z: ['floor', 'shelf'], i: ['floor', 'pillar'], l: ['floor', 'lamp'], g: ['stone', 'lamp'], j: ['stone', 'crate'], e: ['stone', 'beacon'], x: ['planks', 'crate'], u: ['planks', 'oil'], p: ['planks', 'lamp'], n: ['stone', 'bell'], m: ['grass', 'mill'],
  // only in scenes
  J: ['dirt', 'table'], N: ['dirt', 'tea'], Y: ['stone', 'picture'], Z: ['grass', 'ruin'], d: ['grass', 'blaze'],
};

export interface MapDef {
  /** ground and things, a letter each */
  t: string[];
  /** heights: 0-9, then a-z; '.' is the usual one for the ground there */
  z: string[];
  /** the usual height of dry land (2) */
  base?: number;
  /** marked places: any letter but '.' and space; a letter may stand on many tiles, and `~` is where the water comes and goes */
  m?: string[];
  /** which side the camera starts on: 0 looks north */
  view?: number;
}

/** One tile that is different: where, its letter, and its height if that changes too. */
export type Edit = [x: number, y: number, tile: string, height?: string];
/** A copy of a map with some tiles changed. */
export function edited(m: MapDef, list: Edit[]): MapDef {
  const put = (rows: string[], x: number, y: number, c: string) => rows.map((r, i) => (i === y ? r.slice(0, x) + c + r.slice(x + 1) : r));
  let { t, z } = m;
  for (const [x, y, c, high] of list) {
    t = put(t, x, y, c);
    if (high) z = put(z, x, y, high);
  }
  return { ...m, t, z };
}

const usual = (t: Terrain, base: number) => (t === 'deep' || t === 'shallow' ? 0 : t === 'mud' || t === 'sand' ? 1 : base);

export function fieldOf(d: MapDef): Field {
  const h = d.t.length;
  const w = d.t[0].length;
  const f: Field = { w, h, z: [], t: [], o: [], marks: {}, fx: {} };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [t, o] = LEGEND[d.t[y][x]] ?? LEGEND['.'];
      f.t.push(t);
      f.o.push(o);
      const z = d.z[y]?.[x] ?? '.';
      f.z.push(z === '.' ? usual(t, d.base ?? 2) : parseInt(z, 36) || 0);
      const m = d.m?.[y]?.[x];
      if (m && m !== '.' && m !== ' ') (f.marks[m === '~' ? 'tide' : m] ??= []).push([x, y]);
    }
  // what grows or lies about in the snow has snow under it
  if (f.t.includes('snow')) {
    const open = f.t.map((t, i) => t === 'grass' && !f.o[i]);
    if (!open.includes(true)) f.t = f.t.map((t) => (t === 'grass' ? 'snow' : t));
  }
  return f;
}
