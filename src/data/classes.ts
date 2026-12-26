/**
 * The classes. Everyone has one of their own and keeps it; at level 8 they are promoted into one of two others, for good.
 * Stats are what the class gives at level 1, and what each level adds.
 */
import type { WeaponKind } from '../rules/types';

export type Grown = [base: number, perLevel: number];
export interface Klass {
  id: string;
  name: string;
  /** one line for the class page */
  desc: string;
  weapon: WeaponKind;
  hp: Grown;
  mp: Grown;
  atk: Grown;
  mag: Grown;
  def: Grown;
  res: Grown;
  spd: Grown;
  move: number;
  jump: number;
  eva: number;
  /** learned at these levels */
  skills: [level: number, id: string][];
  perks: string[];
  reaction?: string;
  /** a choice of one of two, at these levels */
  talents: [level: number, a: string, b: string][];
  /** at PROMOTE_AT, one of these */
  into?: [string, string];
  /** what a promotion adds at once */
  bonus?: Partial<Record<'hp' | 'mp' | 'atk' | 'mag' | 'def' | 'res' | 'spd' | 'move' | 'jump' | 'eva', number>>;
  from?: string;
}
export const PROMOTE_AT = 8;

const base = (k: Omit<Klass, 'talents'> & { talents?: Klass['talents'] }): Klass => ({ talents: [], ...k });
const BASE: Klass[] = [
  base({
    id: 'tollwarden', name: 'Tollwarden', desc: 'A soldier who thinks for the others. Opens foes up and hurries friends along.', weapon: 'sword',
    hp: [34, 4], mp: [14, 1.1], atk: [11, 1.05], mag: [7, 0.6], def: [9, 0.85], res: [6, 0.6], spd: [10, 0.1], move: 4, jump: 2, eva: 10,
    skills: [[1, 'toll'], [1, 'stepup'], [3, 'holdline'], [5, 'sweep'], [17, 'paidinfull']], perks: [], reaction: 'counter', talents: [[4, 'firstblood', 'underdog'], [11, 'laststand', 'bloodrush'], [15, 'thrift', 'duelist']], into: ['marshal', 'reckoner'],
  }),
  base({
    id: 'shieldman', name: 'Shieldman', desc: 'A wall with a sense of humor. Takes blows meant for others and shoves people off things.', weapon: 'hammer',
    hp: [42, 5], mp: [10, 0.8], atk: [11, 1.05], mag: [3, 0.3], def: [12, 1.1], res: [4, 0.5], spd: [9, 0.08], move: 4, jump: 2, eva: 8,
    skills: [[1, 'bash'], [1, 'goad'], [3, 'rampart'], [6, 'quake'], [17, 'mountain']], perks: ['cover'], reaction: 'brace', talents: [[4, 'stout', 'rested'], [11, 'secondwind', 'laststand'], [15, 'shover', 'hearth']], into: ['bulwark', 'breaker'],
  }),
  base({
    id: 'hunter', name: 'Hunter', desc: 'A bow and a bad attitude. Much worse to deal with from high ground.', weapon: 'bow',
    hp: [29, 3.3], mp: [12, 0.9], atk: [11, 1.05], mag: [5, 0.4], def: [6, 0.6], res: [6, 0.6], spd: [10.5, 0.12], move: 4, jump: 3, eva: 12,
    skills: [[1, 'pin'], [1, 'snare'], [3, 'firearrow'], [6, 'volley'], [17, 'longgoodbye']], perks: [], talents: [[4, 'highground', 'firstblood'], [11, 'bloodrush', 'finisher'], [15, 'evenkeel', 'duelist']], into: ['deadeye', 'trapper'],
  }),
  base({
    id: 'hedgewitch', name: 'Hedge Witch', desc: 'Fire, frost and lightning, and a talent for using whatever is lying around.', weapon: 'rod',
    hp: [24, 2.7], mp: [20, 1.7], atk: [6, 0.4], mag: [12, 1.15], def: [4, 0.45], res: [9, 0.85], spd: [9.5, 0.09], move: 4, jump: 2, eva: 6,
    skills: [[1, 'ember'], [1, 'spark'], [3, 'frost'], [6, 'bonfire'], [17, 'hedgefire']], perks: [], talents: [[4, 'quickcast', 'clearspring'], [11, 'fireproof', 'crueltide'], [15, 'longarm', 'thrift']], into: ['stormcaller', 'thornwitch'],
  }),
  base({
    id: 'friar', name: 'Friar', desc: 'Mends people, and carries a candle against the dark.', weapon: 'staff',
    hp: [28, 3], mp: [20, 1.6], atk: [8, 0.6], mag: [10, 1], def: [6, 0.6], res: [10, 0.95], spd: [9, 0.08], move: 4, jump: 2, eva: 8,
    skills: [[1, 'mend'], [1, 'censure'], [3, 'bless'], [5, 'raise'], [17, 'nottoday']], perks: [], talents: [[4, 'watchful', 'mend'], [11, 'bulwark', 'clearhead'], [15, 'hearth', 'longarm']], into: ['almoner', 'lampbearer'],
  }),
  base({
    id: 'lancer', name: 'Lancer', desc: 'A long reach and a high jump. Goes over what others go round.', weapon: 'spear',
    hp: [36, 4.2], mp: [12, 0.9], atk: [12, 1.1], mag: [4, 0.4], def: [9, 0.85], res: [5, 0.55], spd: [10, 0.1], move: 4, jump: 3, eva: 10,
    skills: [[1, 'thrust'], [1, 'vault'], [3, 'brace'], [6, 'skewer'], [17, 'ninespears']], perks: [], reaction: 'counter', talents: [[4, 'charge', 'watchful'], [11, 'pierce', 'laststand'], [15, 'duelist', 'evenkeel']], into: ['skylance', 'banneret'],
  }),
  base({
    id: 'cutpurse', name: 'Cutpurse', desc: 'Fast, rude and usually behind you.', weapon: 'dagger',
    hp: [28, 3.2], mp: [12, 1], atk: [11, 1.05], mag: [5, 0.5], def: [6, 0.6], res: [6, 0.6], spd: [12, 0.14], move: 5, jump: 4, eva: 20,
    skills: [[1, 'lift'], [1, 'sidestep'], [3, 'dust'], [6, 'gut'], [17, 'mustgo']], perks: ['backstab'], reaction: 'slip', talents: [[4, 'loner', 'packhunter'], [11, 'slipby', 'bloodrush'], [15, 'evenkeel', 'thrift']], into: ['shade', 'trickster'],
  }),
  base({
    id: 'cutter', name: 'Cutter', desc: 'Chops wood for a living and people for a hobby.', weapon: 'axe',
    hp: [40, 4.6], mp: [10, 0.8], atk: [13, 1.2], mag: [3, 0.3], def: [7, 0.7], res: [4, 0.45], spd: [9.5, 0.09], move: 4, jump: 3, eva: 6,
    skills: [[1, 'hew'], [1, 'roar'], [3, 'whirl'], [6, 'fell'], [17, 'oldgrowth']], perks: [], reaction: 'counter', talents: [[4, 'underdog', 'gather'], [11, 'charge', 'secondwind'], [15, 'shover', 'duelist']], into: ['reaver', 'woodward'],
  }),
  base({
    id: 'riverman', name: 'Riverman', desc: 'Forty years on the water. Hooks, nets, and a long pole.', weapon: 'spear',
    hp: [38, 4.4], mp: [12, 1], atk: [11, 1.05], mag: [7, 0.7], def: [8, 0.8], res: [7, 0.7], spd: [9.5, 0.09], move: 4, jump: 2, eva: 8,
    skills: [[1, 'gaff'], [1, 'polesweep'], [3, 'longpull'], [6, 'cast'], [17, 'wholeriver']], perks: ['swim', 'surefoot'], reaction: 'brace', talents: [[4, 'watchful', 'mend'], [11, 'rooted', 'laststand'], [15, 'hearth', 'shover']], into: ['tidewalker', 'undertow'],
  }),
  base({
    id: 'princess', name: 'Princess', desc: 'Was taught to ride, to fence and to stand up straight. Is good at all three.', weapon: 'sword',
    hp: [32, 4], mp: [16, 1.2], atk: [11, 1.05], mag: [9, 0.9], def: [8, 0.8], res: [8, 0.8], spd: [11, 0.12], move: 5, jump: 3, eva: 15,
    skills: [[1, 'oldcut'], [1, 'stepup'], [1, 'takeheart']], perks: ['duelist'], reaction: 'counter',
  }),
  base({
    id: 'captain', name: 'Captain', desc: 'Has done this before.', weapon: 'sword',
    hp: [48, 4], mp: [16, 1], atk: [13, 1], mag: [8, 0.5], def: [12, 0.8], res: [9, 0.6], spd: [10.5, 0.1], move: 4, jump: 2, eva: 15,
    skills: [[1, 'oldcut'], [1, 'drill'], [1, 'holdline']], perks: ['cover', 'steady'], reaction: 'counter',
  }),
];

/** A promoted class: the one it grows out of, with more of some things. */
const up = (from: string, k: Pick<Klass, 'id' | 'name' | 'desc' | 'skills' | 'perks'> & Partial<Klass> & { bonus: NonNullable<Klass['bonus']> }): Klass => {
  const b = BASE.find((q) => q.id === from)!;
  return { ...b, into: undefined, ...k, from, perks: [...b.perks, ...k.perks], skills: [...b.skills, ...k.skills].sort((p, q) => p[0] - q[0]) };
};
const PROMOTED: Klass[] = [
  up('tollwarden', { id: 'marshal', name: 'Marshal', desc: 'Leads from the middle. The whole line moves faster and hits harder.', skills: [[8, 'allhands'], [10, 'onmymark'], [13, 'doubletime']], perks: ['bulwark'], bonus: { hp: 6, mp: 5, def: 2, res: 2, mag: 1 } }),
  up('tollwarden', { id: 'reckoner', name: 'Reckoner', desc: 'Remembers what everyone owes. Deadly against anyone already in trouble.', skills: [[8, 'settle'], [10, 'collect'], [13, 'finalnotice']], perks: ['crueltide'], bonus: { hp: 4, mp: 3, atk: 3, spd: 0.6, eva: 5 } }),
  up('shieldman', { id: 'bulwark', name: 'Bulwark', desc: 'Nothing gets past, and whoever stands close by hardly feels a thing.', skills: [[8, 'bastion'], [10, 'anvil'], [13, 'barricade']], perks: ['rooted'], bonus: { hp: 9, def: 3, res: 3 } }),
  up('shieldman', { id: 'breaker', name: 'Breaker', desc: 'Has stopped waiting for them to come closer.', skills: [[8, 'sunder'], [10, 'ram'], [13, 'landslide']], perks: ['pierce'], bonus: { hp: 6, atk: 3, spd: 0.6, move: 1 } }),
  up('hunter', { id: 'deadeye', name: 'Deadeye', desc: 'Shoots a tile farther than any other bow, and needs fewer arrows.', skills: [[8, 'trueshot'], [10, 'pinhail'], [13, 'twoarrows']], perks: ['longshot'], reaction: 'returnfire', bonus: { hp: 4, mp: 3, atk: 3, eva: 3 } }),
  up('hunter', { id: 'trapper', name: 'Trapper', desc: 'Decides where the fight happens, and then who gets to leave.', skills: [[8, 'bramblesnare'], [10, 'venomshot'], [13, 'weightednet']], perks: ['crueltide'], reaction: 'slip', bonus: { hp: 6, mp: 4, atk: 2, def: 2, move: 1 } }),
  up('hedgewitch', { id: 'stormcaller', name: 'Stormcaller', desc: 'Bigger spells, over more ground.', skills: [[8, 'gale'], [10, 'thunderhead'], [13, 'skybreak']], perks: [], bonus: { hp: 3, mp: 7, mag: 3, res: 2 } }),
  up('hedgewitch', { id: 'thornwitch', name: 'Thornwitch', desc: 'Grows walls, drinks strength, and is hard to be rid of.', skills: [[8, 'thornwall'], [10, 'wither'], [13, 'brambles']], perks: ['mend'], reaction: 'thorns', bonus: { hp: 8, mp: 4, mag: 2, def: 3, res: 2 } }),
  up('friar', { id: 'almoner', name: 'Almoner', desc: 'Nobody goes without. Heals many at once, and lifts what ails them.', skills: [[8, 'absolve'], [10, 'almsall'], [13, 'secondhelping']], perks: ['kindhands'], bonus: { hp: 5, mp: 7, mag: 2, res: 2 } }),
  up('friar', { id: 'lampbearer', name: 'Lampbearer', desc: 'Carries the light toward the trouble.', skills: [[8, 'lantern'], [10, 'vigil'], [13, 'longlight']], perks: ['fireproof'], bonus: { hp: 7, mp: 4, mag: 3, def: 2, move: 1 } }),
  up('lancer', { id: 'skylance', name: 'Skylance', desc: 'Spends most of the battle in the air.', skills: [[8, 'comet'], [10, 'hook'], [13, 'stoop']], perks: ['quickcast'], bonus: { hp: 5, mp: 4, atk: 3, jump: 2, spd: 0.6 } }),
  up('lancer', { id: 'banneret', name: 'Banneret', desc: 'Carries the colors. People stand up straighter near them.', skills: [[8, 'banner'], [10, 'charge'], [13, 'takeheart']], perks: ['comrade'], bonus: { hp: 7, mp: 4, atk: 2, def: 2, res: 2 } }),
  up('cutpurse', { id: 'shade', name: 'Shade', desc: 'One moment there, the next moment behind you.', skills: [[8, 'vanish'], [10, 'throat'], [13, 'stepbehind']], perks: ['finisher'], bonus: { hp: 3, mp: 3, atk: 3, spd: 0.6, eva: 8 } }),
  up('cutpurse', { id: 'trickster', name: 'Trickster', desc: 'Never fair, often loud.', skills: [[8, 'firecracker'], [10, 'shellgame'], [13, 'smokepot']], perks: ['clearhead'], bonus: { hp: 5, mp: 6, atk: 2, def: 1, move: 1 } }),
  up('cutter', { id: 'reaver', name: 'Reaver', desc: 'Jumps in first and asks nothing later.', skills: [[8, 'leapchop'], [10, 'axethrow'], [13, 'bigwhirl']], perks: ['bloodrush'], bonus: { hp: 6, atk: 3, spd: 0.6, jump: 1 } }),
  up('cutter', { id: 'woodward', name: 'Woodward', desc: 'Knows every root and mushroom in the wood, and which ones help.', skills: [[8, 'poultice'], [10, 'axethrow'], [13, 'soup']], perks: ['mend', 'surefoot'], bonus: { hp: 9, mp: 5, mag: 4, def: 2, res: 2 } }),
  up('riverman', { id: 'tidewalker', name: 'Tidewalker', desc: 'The river does as it is asked. Mostly.', skills: [[8, 'flood'], [10, 'bless'], [13, 'stillwater']], perks: ['clearspring'], bonus: { hp: 5, mp: 7, mag: 4, res: 2 } }),
  up('riverman', { id: 'undertow', name: 'Undertow', desc: 'Pulls them in and doesn’t let go.', skills: [[8, 'drown'], [10, 'hook'], [13, 'haulin']], perks: ['crueltide'], bonus: { hp: 7, atk: 3, def: 2 } }),
];

export const CLASSES: Record<string, Klass> = Object.fromEntries([...BASE, ...PROMOTED].map((k) => [k.id, k]));
