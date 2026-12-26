/** People for hire, to take the place of the lost (only in games with lasting losses). They are in the cast with `hire`; nothing in the story counts on them. */
import { CAST } from '../data/cast';
import { CLASSES } from '../data/classes';
import { GEARS, type Gear } from '../data/items';
import { canWear, meanLevel, newHero, type Hero } from '../rules/party';
import { flag, give, has, type Game } from './save';

/** A company of fewer than this may look for somebody new. */
export const FULL = 5;
const hired = (p: Hero) => !!CAST[p.id].hire;

export const NUMBER = ['nobody', 'one', 'two', 'three', 'four', 'five'];
/** How many can still be hired: up to five on their feet, but never more than the story has brought together. */
export function room(g: Game): number {
  if (!g.lasting) return 0;
  return Math.max(0, Math.min(FULL, g.party.filter((p) => !hired(p)).length) - g.party.filter((p) => !p.lost).length);
}
/** Somebody for hire, as they would arrive: as good as the company, in gear that has not been new for a while. */
export function recruit(g: Game, id: string, tier: number): Hero {
  const h = newHero(id, meanLevel(g.party));
  for (const s of ['weapon', 'armor'] as const) {
    const now = GEARS[h.gear[s]!];
    const it = Object.values(GEARS).filter((q) => q.slot === s && !q.old && q.price > now.price && (q.from ?? 0) <= tier - 6 && canWear(h, q)).sort((a, b) => b.price - a.price)[0];
    if (it) h.gear[s] = it.id;
  }
  return h;
}
const worth = (h: Hero) => [h.gear.weapon, h.gear.armor].reduce((a, id) => a + ((id && (GEARS[id] as Gear).price) || 0), 0);
/** What they ask. Always more than their gear could be sold for. */
export const priceOf = (h: Hero) => Math.ceil((worth(h) / 2 + h.level * 20) / 10) * 10;
/** Everyone who hasn't been hired yet. What the company has nobody left for comes first. */
export function offers(g: Game, tier: number): { hero: Hero; price: number }[] {
  const base = (p: Hero) => CLASSES[p.klass].from ?? p.klass;
  const there = new Set(g.party.filter((p) => !p.lost).map(base));
  return Object.values(CAST).filter((p) => p.hire && !has(g, `hired:${p.id}`) && !g.party.some((q) => q.id === p.id)).map((p) => recruit(g, p.id, tier)).map((hero) => ({ hero, price: priceOf(hero) }))
    .sort((a, b) => +there.has(base(a.hero)) - +there.has(base(b.hero)));
}
/** False if there is no room, no gold, or nobody by that name. */
export function hire(g: Game, id: string, tier: number): boolean {
  const q = offers(g, tier).find((o) => o.hero.id === id);
  if (!q || room(g) < 1 || g.gold < q.price) return false;
  g.gold -= q.price;
  g.party.push(q.hero);
  flag(g, `hired:${id}`);
  return true;
}
/** Whoever was hired and is too badly wounded to fight goes home. (The others stay with the company: the story still needs them.) */
export function goHome(g: Game) {
  for (const p of g.party.filter((q) => q.lost && hired(q))) {
    for (const id of Object.values(p.gear)) if (id) give(g, id, 1);
    flag(g, `gone:${p.id}`);
    g.party.splice(g.party.indexOf(p), 1);
  }
}
/** How many have been lost for good, those who went home too. */
export const lostSoFar = (g: Game) => g.party.filter((p) => p.lost).length + g.flags.filter((f) => f.startsWith('gone:')).length;
