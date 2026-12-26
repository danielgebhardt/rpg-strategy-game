/** A game as it might look after some battles, for looking at any part of it: `?done=p0,c1&next=c2`. Never kept in one of the player's books. */
import { fresh, type Game } from './save.ts';
import { hero } from '../rules/setup.ts';
import { gain } from '../rules/battle.ts';
import type { Battle } from '../rules/types.ts';
import { PLACES, byBattle } from '../story/route.ts';
import { ITEMS } from '../rules/data.ts';
import { BONDS } from '../story/cast.ts';
export const JOIN: Record<string, string[]> = { p0: [], c1: ['hob', 'corbin', 'wystan'], c2: ['linnet', 'finch', 'magnus'], c3: ['nadira'], c4: ['lucan', 'signe'], c5: ['emeric'] };
export function trial(done: string[], next?: string): Game {
  const g = fresh(0, true), b = { seed: 77 } as Battle; g.done = done; g.next = next ? { id: next, part: 'before', picked: null } : undefined; g.co.gold = 1500 * done.length;
  for (const d of done) { for (const h of JOIN[d] ?? []) if (!g.co.units.some((u) => u.id === h)) g.co.units.push(hero(h)); for (const u of g.co.units) for (let i = 0; i < 2; i++) gain(b, u, u.id === 'garrick' ? 15 : 70); const p = PLACES.find((q) => q.battle === d)!; if (p.leaves) g.co.units = g.co.units.filter((u) => !p.leaves!.includes(u.id)); g.at = p.id; }
  for (const k of Object.keys(BONDS)) g.co.bonds[k] = 5 * done.length; if (done.length) g.co.convoy = ['ironsword', 'vulnerary', 'steellance', 'swiftband'].map((id) => ({ id, uses: ITEMS[id]!.uses })); void byBattle; return g;
}
