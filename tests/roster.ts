import type { BattleDef } from '../src/rules/setup';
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
export { outfit } from '../src/rules/outfit';
