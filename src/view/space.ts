/** Where things of the battle stand in the scene: a tile is one unit wide, a step of height is HS. */
import type { Field } from '../rules/types';

export const HS = 0.4;
/** how far the diorama goes down below step 0 */
export const FLOOR = -1.5;

export const isWater = (f: Field, i: number) => f.t[i] === 'deep' || f.t[i] === 'shallow';
/** The height people stand at. */
export function topOf(f: Field, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= f.w || y >= f.h) return 0;
  const i = y * f.w + x;
  const z = f.z[i] * HS;
  if (f.fx[i]?.id === 'ice') return z + 0.03;
  return f.t[i] === 'shallow' ? z - 0.1 : f.t[i] === 'deep' ? z - 0.35 : z;
}
/** ... and that of the ground itself, under the water. */
export function bedOf(f: Field, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= f.w || y >= f.h) return FLOOR;
  const i = y * f.w + x;
  if (f.t[i] === 'void') return FLOOR;
  const z = f.z[i] * HS;
  return f.t[i] === 'deep' ? z - 0.75 : f.t[i] === 'shallow' ? z - 0.2 : z;
}
export const surfaceOf = (f: Field, i: number) => f.z[i] * HS - 0.06;
