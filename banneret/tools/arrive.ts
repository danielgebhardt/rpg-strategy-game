/** The company as it really arrives at a battle: everything before it is played on paper once per seed. */
import { hero, type Company } from '../src/rules/setup.ts';
import { carryOver, play } from '../tests/sim.ts';
const JOIN: Record<string, string[]> = { p0: ['tamsin', 'garrick', 'edda'], c1: ['hob', 'corbin', 'wystan'], c2: ['linnet', 'finch', 'magnus'], c3: ['nadira'], c4: ['lucan', 'signe'], c5: ['emeric'], c6: [] };
const LONG = ['p0', 'c1', 's1', 'c2', 'c3', 's2', 'c4', 's3', 'c5', 'c6'], kept = new Map<string, Company>();
export function company(id: string, side: boolean, seed: number): Company {
  const k = `${id}${side}${seed}`, had = kept.get(k); if (had) return structuredClone(had);
  let co: Company = { units: [], bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false };
  for (const b of side || id.startsWith('s') ? LONG : LONG.filter((q) => !q.startsWith('s'))) { for (const h of JOIN[b] ?? []) co.units.push(hero(h)); if (b === 'c5') co.units = co.units.filter((u) => u.id !== 'garrick'); if (b === id) break; co = carryOver(co, play(b, co, seed * 7919)); }
  kept.set(k, co); return structuredClone(co);
}
