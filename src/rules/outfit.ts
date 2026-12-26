/** Heroes made up for the occasion: for the test battles, the tools and the checks. */
import { CLASSES } from '../data/classes';
import { GEARS, HEAVY } from '../data/items';
import { newHero, type Hero } from './party';

/** Someone at this level with what they could have bought one battle ago, the first talent of each pair and a promotion once it is time. */
export function outfit(id: string, level: number, tier: number, pick: 0 | 1 = 0): Hero {
  const h = newHero(id, level);
  const from = CLASSES[h.klass];
  if (from.into && level >= 8) h.klass = from.into[pick];
  const own = (slot: 'weapon' | 'armor') => {
    const all = Object.values(GEARS).filter((g) => g.slot === slot && !g.old && (g.from ?? 0) <= tier - 1 && g.price && (slot === 'weapon' ? g.kind === CLASSES[h.klass].weapon : g.weight !== 'heavy' || HEAVY.has(from.id))).sort((a, b) => b.price - a.price);
    // where there are two of a step, the second pick takes the other one
    return slot === 'weapon' && pick && all[1]?.price === all[0]?.price ? all[1] : all[0];
  };
  for (const s of ['weapon', 'armor'] as const) {
    const g = own(s);
    if (g && g.price > (GEARS[h.gear[s] ?? '']?.price ?? 0)) h.gear[s] = g.id;
  }
  h.talents = [...from.talents, ...CLASSES[h.klass].talents].filter(([at]) => at <= level).map((t) => t[1 + pick] as string).filter((t, i, a) => a.indexOf(t) === i);
  return h;
}
