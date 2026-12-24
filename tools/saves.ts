/** Made-up saves for looking at any step of the route. */
import { newHero } from '../src/rules/party';
import { newGame } from '../src/game/save';
import { ROUTE } from '../src/story/route';
import { outfit } from '../tests/roster';

/** `dressed`: with what the merchant has sold by then, talents and promotions */
export function saveAt(step: number, level = Number(process.env.LV ?? 0), dressed = false) {
  const g = newGame(false);
  let won = 0;
  for (const s of ROUTE.slice(0, step)) {
    if (s.k === 'join') g.party.push(newHero(s.who));
    if (s.k === 'battle') (g.done[s.id] = { deeds: [], rounds: 6 }), won++;
  }
  for (const p of g.party) Object.assign(p, dressed ? outfit(p.id, level || won + 1, won) : newHero(p.id, level || won + 1), { xp: 40 });
  if (process.env.PARTY) g.party = process.env.PARTY.split(',').map((id) => newHero(id, level || won + 1));
  g.step = step;
  g.gold = 900;
  g.bag = { salve: 4, tonic: 2, salts: 1, millstone: 1, oldboots: 1, marchblade: 1, leathers: 1 };
  return g;
}
