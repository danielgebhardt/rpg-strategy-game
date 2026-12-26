/** Who wears what: what is free, what others have, what is better, and what would change. */
import { CLASSES } from '../data/classes';
import { GEARS, type Gear } from '../data/items';
import { canWear, sheet, type Hero, type Sheet } from '../rules/party';
import { give, type Game } from './save';

/** the numbers of a hero: their short name, and what they are for */
export const STATS: [keyof Sheet & string, string, string][] = [
  ['mhp', 'HP', 'Health'], ['mmp', 'MP', 'For skills. Two come back each turn.'], ['atk', 'ATK', 'How hard blows and arrows land.'], ['mag', 'MAG', 'How hard spells land, and how well healing works.'],
  ['def', 'DEF', 'Taken off every blow.'], ['res', 'RES', 'Taken off every spell.'], ['spd', 'SPD', 'How soon the next turn comes.'], ['move', 'MOVE', 'Tiles in a turn.'], ['jump', 'JUMP', 'Height steps climbed at a time.'], ['eva', 'DODGE', 'Chance to dodge a blow from the front, in percent. Half as much from the side.'],
];
export type SlotName = 'weapon' | 'armor' | 'charm';

/** Free pieces that would go in a slot, best first. */
export const options = (g: Game, x: Hero, slot: SlotName): Gear[] =>
  Object.keys(g.bag).map((id) => GEARS[id]).filter((q): q is Gear => !!q && q.slot === slot && canWear(x, q)).sort((a, b) => worth(b) - worth(a));
const worth = (q: Gear) => (q.atk ?? 0) + (q.mag ?? 0) + (q.def ?? 0) + (q.res ?? 0) * 0.7 + (q.spd ?? 0);
export function wear(g: Game, x: Hero, slot: SlotName, id: string | undefined) {
  if (x.gear[slot]) give(g, x.gear[slot]!, 1);
  delete x.gear[slot];
  if (id) {
    x.gear[slot] = id;
    give(g, id, -1);
  }
}
/** Takes a piece off somebody else. What it takes the place of goes to them, if they can wear it. */
export function swap(g: Game, x: Hero, slot: SlotName, from: Hero) {
  const id = from.gear[slot];
  if (!id) return;
  const old = GEARS[x.gear[slot] ?? ''];
  wear(g, from, slot, undefined);
  wear(g, x, slot, id);
  if (old && !from.lost && canWear(from, old)) wear(g, from, slot, old.id);
}
/** What others wear that would go in a slot. */
export const worn = (g: Game, x: Hero, slot: SlotName): { who: Hero; it: Gear }[] =>
  g.party.filter((p) => p !== x).map((who) => ({ who, it: GEARS[who.gear[slot] ?? ''] })).filter((q) => q.it && canWear(x, q.it));
/** How much a weapon or a piece of armor is worth to someone. Charms can't be compared. */
const value = (x: Hero, slot: 'weapon' | 'armor', q?: Gear) => {
  if (!q) return -1;
  const mage = CLASSES[x.klass].mag[1] > CLASSES[x.klass].atk[1];
  return slot === 'weapon' ? (mage ? (q.mag ?? 0) * 3 + (q.atk ?? 0) : (q.atk ?? 0) * 3 + (q.mag ?? 0)) : worth(q);
};
/** Free pieces that are better than what somebody wears, best first. */
export const better = (g: Game, x: Hero, slot: 'weapon' | 'armor') =>
  options(g, x, slot).filter((q) => value(x, slot, q) > value(x, slot, GEARS[x.gear[slot] ?? ''])).sort((a, b) => value(x, slot, b) - value(x, slot, a));
/** Puts the best free weapon and armor on everyone. Returns who got what. */
export function best(g: Game): { who: Hero; it: Gear }[] {
  const out: { who: Hero; it: Gear }[] = [];
  for (const who of g.party) {
    if (who.lost) continue;
    for (const s of ['weapon', 'armor'] as const) {
      const [it] = better(g, who, s);
      if (it) wear(g, who, s, it.id), out.push({ who, it });
    }
  }
  return out;
}
/** What changes for somebody who puts something on (or takes something off), number by number. */
export function changes(x: Hero, slot: SlotName, id: string | undefined): { name: string; n: number }[] {
  const [a, b] = [sheet(x), sheet(x, { gear: { ...x.gear, [slot]: id } })];
  return STATS.map(([k, name]) => ({ name, n: Math.round(((b[k] as number) - (a[k] as number)) * 10) / 10 })).filter((q) => q.n);
}
