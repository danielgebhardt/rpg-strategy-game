/** What the battles teach, each thing once: the first battle by the player's turns in it, the rest when it first comes up. */
import { FOES } from '../data/foes';
import { REACTIONS } from '../data/perks';
import { skillOf } from '../rules/battle';
import { alive } from '../rules/grid';
import type { Battle, Unit } from '../rules/types';
import type { Place } from '../rules/shown';
import type { HelpPage } from '../ui/pages';

interface Words {
  id: string;
  title: string;
  text: string;
  /** said to somebody without a mouse */
  finger?: string;
  /** the key of the button at the top it is about */
  points?: string;
  /** the page of How to play that says more */
  page: HelpPage;
}
type When = (b: Battle, u: Unit, threats: () => [number, number][], places: Place[]) => boolean;
export type Lesson = Words & ({ at: number; when?: undefined } | { at?: undefined; when: When });

/** the first battle, by the player's turns */
export const FIRST: Lesson[] = [
  { id: 'turns', page: 'Turns', at: 1, title: 'Whose turn is it?', text: 'The bar along the top shows who acts next. Click a blue tile to walk there. Point at a foe in red to see what an attack would do, and click them to attack.', finger: 'The bar along the top shows who acts next. Tap a blue tile to see the way there, and tap it again to walk. Tap a foe in red to see what an attack would do, and tap them again to attack.' },
  { id: 'backs', page: 'Fighting', at: 2, title: 'Mind their backs', text: 'The arrow at someone’s feet shows which way they face. From behind, a blow hurts a third more and can’t be dodged. If a friend stands right across from you, they join in.' },
  { id: 'edge', page: 'The ground', at: 3, title: 'Mind the edge', text: 'Dunstan’s Shield Bash pushes a foe back two tiles. On a bridge, that is worth thinking about.' },
  { id: 'ledger', page: 'The Ledger', at: 5, title: 'The Ledger', text: 'Did something go badly? Press L. Three times in a battle, Joss can strike out a line, and it never happened.', finger: 'Did something go badly? Tap Ledger at the top. Three times in a battle, Joss can strike out a line, and it never happened.', points: 'L' },
];
const frail = (b: Battle) => b.units.filter((q) => q.side === 'hero' && alive(q)).sort((p, q) => p.mhp - q.mhp)[0];
/** later ones, most important first */
export const LATER: Lesson[] = [
  { id: 'danger', page: 'The buttons', points: 'G', when: (b, _u, threats) => { const f = frail(b); return !!f && threats().some(([x, y]) => x === f.x && y === f.y); }, title: 'Where can they reach?', text: 'A foe can reach someone fragile on its next turn. Press G to mark every tile some foe could hit. The tiles you could walk to and be hit on turn pink and striped, and the plain blue ones are safe. It works while you place people, too.', finger: 'A foe can reach someone fragile on its next turn. Tap Danger to mark every tile some foe could hit. Tiles where you could walk and be hit turn pink and striped. Plain blue ones are safe.' },
  { id: 'answer', page: 'Fighting', when: (b) => b.units.some((q) => q.side === 'foe' && alive(q) && !!q.reaction && REACTIONS.has(q.reaction)), title: 'Some foes answer a blow', text: 'Somebody here strikes back when they are hit, or does something else about it. The box with the damage says so before you attack.' },
  { id: 'marked', page: 'The buttons', when: (_b, _u, _t, places) => places.length > 0, title: 'Marked ground', text: 'Some tiles matter in this battle. Gold is where you have to get to, orange is where no foe may get to, and pale tiles are worth a visit. Point at one to read what it is.', finger: 'Some tiles matter in this battle. Gold is where you have to get to, orange is where no foe may get to, and pale tiles are worth a visit. Hold a finger on one to read what it is.' },
  { id: 'asleep', page: 'Turns', when: (b) => b.units.some((q) => q.side === 'foe' && alive(q) && q.asleep !== undefined), title: 'A “z” over a head', text: 'They are asleep, or not paying attention. They do nothing until somebody comes close or hits them.' },
  { id: 'casting', page: 'Turns', when: (b) => b.pending.length > 0, title: 'Three dots over a head', text: 'A slow spell is on its way. Its place in the bar along the top, the round one, shows when it lands. It lands on the tiles it was aimed at, whoever stands there by then.' },
  { id: 'mp', page: 'Growing stronger', when: (_b, u) => u.mp < u.mmp && u.mmp > 0, title: 'MP comes back', text: 'Everyone gets 2 MP back at the start of each of their turns. A cheap skill now and then costs almost nothing.' },
  { id: 'facing', page: 'Turns', when: (b) => b.round > 2, title: 'Which way to face', text: 'Choosing a way to face matters most when a foe can get behind you. If you would rather not be asked every turn, set “Facing” to “Toward the danger” in the settings.' },
  { id: 'friends', page: 'Fighting', when: (b, u) => u.skills.some((k) => skillOf(k).kind === 'mag' && skillOf(k).shape.kind === 'area') && b.round > 1, title: 'Spells know your friends', text: 'A spell that covers several tiles only hurts foes. You can aim it at a crowd with your own people in it.' },
  { id: 'xp', page: 'Growing stronger', when: (b, u) => b.units.some((q) => q.side === 'foe' && alive(q) && !FOES[q.kind]?.thing && q.hp * 3 < q.mhp) && !!u, title: 'The last blow', text: 'Whoever strikes the last blow learns three times as much from it. If somebody has fallen behind, let them finish a foe.' },
  { id: 'pace', page: 'The buttons', points: 'F', when: (b) => b.round > 2, title: 'Faster, or by itself', text: 'Speed shows walking and fighting faster. Auto plays the company’s turns by itself until you turn it off. It plays with less care than you would.' },
];
export const LESSONS = [...FIRST, ...LATER];
