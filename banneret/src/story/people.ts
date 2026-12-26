/** Those who speak but never fight, or not yet (SPOILERS). */
import type { Look } from '../figure/body.ts';
import type { Ramp } from '../gfx/palette.ts';
import type { Sitter } from '../art/portrait/index.ts';
import { BATTLES } from './battles.ts';
import { CAST } from './cast.ts';
export const PEOPLE: Record<string, { name: string; look: Look; face: Sitter }> = {
  crane: { name: 'General Crane', look: { skin: 'skindark', hair: 'hairblack', style: 'crop', female: true, main: 'black', second: 'slate', trim: 'steel', metal: 'iron', armor: 3, cape: 'slate' }, face: { skull: { top: -0.2, cheek: 0.6, low: 0.5, long: 0.6 }, beak: 'broad', neck: 0.8, iris: 'yellow', age: 2, stern: 0.7, slant: 0.7, gaunt: 0.4, lids: 0.3, smile: -0.5, blush: 0, scar: 'cheek' } },
  mayor: { name: 'Mayor Pell', look: { skin: 'skin', hair: 'hairsilver', style: 'curly', beard: 'mustache', main: 'olive', second: 'linen', trim: 'gold', skirt: 'coat', broad: 1.2 }, face: { skull: { top: 0.3, cheek: 1.4, low: 1.3, long: -0.4 }, beak: 'broad', neck: 1, iris: 'bark', age: 3, stern: -0.8, jaw: 1, blush: 0.6 } },
  miller: { name: 'Miller', look: { skin: 'skintan', hair: 'hairbrown', style: 'short', beard: 'full', main: 'linen', second: 'brick', trim: 'leather', skirt: 'tunic', hat: 'cap', hatRamp: 'linen', broad: 1.15 }, face: { skull: { top: 0, cheek: 1, low: 1.4, long: 0 }, beak: 'broad', nose: 0.8, neck: 1.6, iris: 'bark', age: 2, stern: -0.4, smile: 0.5, jaw: 1 } },
  herald: { name: 'Herald', look: { skin: 'skin', hair: 'hairblond', style: 'bob', main: 'orange', second: 'white', trim: 'gold', skirt: 'coat', hat: 'cap', hatRamp: 'orange' }, face: { skull: { top: 0, cheek: -0.4, low: -0.6, long: 0.8 }, beak: 'snub', iris: 'blue', smile: 0.8, chin: 0.6, brow: -0.4 } },
  rosamund: { name: 'Rosamund', look: { skin: 'skin', hair: 'hairred', style: 'long', female: true, main: 'crimson', second: 'cloth', trim: 'gold', metal: 'steel', armor: 2, cape: 'white' }, face: { skull: { top: 0.1, cheek: 0.1, low: -0.4, long: 0.4 }, iris: 'green', age: 2, smile: 0.4, stern: 0.2 } },
  guard: { name: 'Guard', look: { skin: 'skintan', hair: 'hairbrown', style: 'crop', main: 'violet', second: 'black', trim: 'gold', metal: 'iron', armor: 1, hat: 'open' }, face: { skull: { top: 0, cheek: 0.6, low: 0.9, long: 0 }, beak: 'broken', neck: 1, iris: 'bark', stern: -0.3, jaw: 0.6, stubble: true } },
  tin: { name: 'Sworn soldier', look: { skin: 'skin', hair: 'hairbrown', style: 'crop', main: 'slate', second: 'black', trim: 'steel', metal: 'iron', armor: 1, hat: 'open' }, face: { iris: 'ice', tin: true, stern: -1, smile: -0.8 } },
};
/** a townsperson, always the same one for the same key */
export function villager(key: string): { look: Look; face: Sitter } {
  let h = 11; for (const c of key) h = (h * 33 + c.charCodeAt(0)) >>> 0; const n = (k: number) => { h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0; return h % k; }, pick = <T,>(a: readonly T[]) => a[n(a.length)]!;
  const female = n(2) === 0, age = [1, 2, 3, 0.6][n(4)]!, skin = pick(['skin', 'skintan', 'skindark', 'skin'] as Ramp[]), fair = skin === 'skin';
  return { look: { skin, hair: age >= 3 ? 'hairsilver' : pick((fair ? ['hairbrown', 'hairblack', 'hairred', 'hairblond'] : ['hairblack', 'hairbrown']) as Ramp[]), style: female ? pick(['bun', 'braids', 'bob', 'pony'] as const) : pick(['short', 'crop', 'messy', 'curly'] as const), female, main: pick(['olive', 'brick', 'teal', 'leather', 'roofgreen'] as Ramp[]), second: 'linen', trim: 'leather', skirt: 'tunic', beard: female || age < 1 ? 'none' : pick(['none', 'full', 'mustache', 'stubble'] as const), scarf: n(5) === 0 ? 'orange' : undefined, broad: female ? 1 : 1.08 },
    face: { iris: pick((fair ? ['bark', 'green', 'blue', 'teal'] : ['bark', 'bark', 'green']) as Ramp[]), age, stern: -0.4, smile: 0.3, jaw: n(3) / 3, nose: n(3) / 3, freckles: n(4) === 0, size: age < 1 ? 0.92 : 1, dy: age < 1 ? 5 : 0 } };
}
const bosses = new Map<string, string>();
export function nameOf(id: string): string {
  if (id.startsWith('villager')) return 'Villager';
  if (!bosses.size) for (const d of Object.values(BATTLES)) for (const f of Object.values(d.foes)) if (f.id && f.name) bosses.set(f.id, f.name);
  return CAST[id]?.name ?? PEOPLE[id]?.name ?? bosses.get(id) ?? id;
}
