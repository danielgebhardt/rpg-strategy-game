import type { BattleDef } from '../src/rules/setup';
import { CLASSES } from '../src/data/classes';
import { GEARS, HEAVY } from '../src/data/items';
import { newHero, type Hero } from '../src/rules/party';
import { ROUTE, SIDES } from '../src/story/route';

/** Who would be along by then, the ones who have to go first. */
export const ROSTER = (d: BattleDef): string[] => {
  const all = ['joss', 'dunstan', 'petra'];
  const at = SIDES.find((s) => s.battle === d.id);
  for (const s of ROUTE) {
    if (s.k === 'join') all.push(s.who);
    if (s.k === 'battle' && s.id === (at?.after ?? d.id)) break;
  }
  return [...new Set([...(d.must ?? []), ...all.filter((x) => !d.without?.includes(x))])].slice(0, d.max);
};
/** How many main battles have been won before this one: what the merchant has by then. */
export const TIER = (d: BattleDef) => {
  const main = ROUTE.flatMap((s) => (s.k === 'battle' ? [s.id] : []));
  const at = SIDES.find((s) => s.battle === d.id);
  return at ? main.indexOf(at.after) + 1 : Math.max(0, main.indexOf(d.id));
};
/** Someone at this level with what they could have bought one battle ago, the first talent of each pair and a promotion once it is time. */
export function outfit(id: string, level: number, tier: number, pick: 0 | 1 = 0): Hero {
  const h = newHero(id, level);
  const from = CLASSES[h.klass];
  if (from.into && level >= 8) h.klass = from.into[pick];
  const own = (slot: 'weapon' | 'armor') =>
    Object.values(GEARS).filter((g) => g.slot === slot && (g.from ?? 0) <= tier - 1 && g.price && (slot === 'weapon' ? g.kind === CLASSES[h.klass].weapon : g.weight !== 'heavy' || HEAVY.has(from.id))).sort((a, b) => b.price - a.price)[0];
  for (const s of ['weapon', 'armor'] as const) {
    const g = own(s);
    if (g && g.price > (GEARS[h.gear[s] ?? '']?.price ?? 0)) h.gear[s] = g.id;
  }
  h.talents = [...from.talents, ...CLASSES[h.klass].talents].filter(([at]) => at <= level).map((t) => t[1 + pick] as string).filter((t, i, a) => a.indexOf(t) === i);
  return h;
}
