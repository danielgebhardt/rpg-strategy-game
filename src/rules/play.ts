/** One turn played by the computer, step by step: what the screen shows for foes and for heroes on Auto, and what the tests' battles are made of. */
import { act, advance, end, move } from './battle';
import { think } from './ai';
import { beats, type BattleDef } from './setup';
import type { Hero } from './party';
import type { Battle, Ev } from './types';

export function autoTurn(b: Battle, d: BattleDef, party: Hero[] = []): Ev[] {
  const ev: Ev[] = [];
  const p = think(b);
  const who = b.active;
  if (p.move) ev.push(...move(b, ...p.move));
  if (!b.over && b.active === who && p.act) ev.push(...act(b, p.act.skill, p.act.x, p.act.y));
  // struck and still standing about? use the legs that are left
  if (!b.over && b.active === who && p.act && !b.moved) {
    const q = think(b);
    if (q.move && q.score >= 0 && !q.act && wise(b)) ev.push(...move(b, ...q.move));
  }
  ev.push(...beats(b, d, party));
  if (b.active === who && !b.over) ev.push(...end(b, p.dir));
  return ev;
}
/** Only shooters walk on after a blow: it lets them keep their distance. */
const wise = (b: Battle) => {
  const u = b.units.find((x) => x.id === b.active);
  return !!u && u.ai === 'runner';
};

export { advance };
