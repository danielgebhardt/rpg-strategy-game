import { dist, footing } from '../rules/grid';
import type { Field } from '../rules/types';

/** Where the company stands: the places marked on the map, and once those run out, free ground near the fire. */
export function standing(f: Field, n: number): [number, number][] {
  const [fx, fy] = f.marks.f?.[0] ?? [f.w >> 1, f.h >> 1];
  const out: [number, number][] = [];
  const free = (x: number, y: number) => footing(f, x, y) && dist(x, y, fx, fy) > 1 && !Object.entries(f.marks).some(([k, m]) => /[1-9m]/.test(k) && m.some(([a, b]) => dist(a, b, x, y) < 1)) && !out.some(([a, b]) => dist(a, b, x, y) < 2);
  const more = Array.from({ length: f.w * f.h }, (_, i): [number, number] => [i % f.w, Math.floor(i / f.w)]).sort((a, b) => dist(...a, fx, fy) - dist(...b, fx, fy));
  for (let i = 0; i < n; i++) {
    const at = f.marks[String(i + 1)]?.[0] ?? more.find(([x, y]) => free(x, y));
    if (at) out.push(at);
  }
  return out;
}
