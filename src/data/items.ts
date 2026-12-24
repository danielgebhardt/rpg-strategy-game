/** Weapons, armor, charms and what goes in the bag. Weapons and armor come in steps, a few of them odd ones; charms are rules, never small numbers. */
import type { WeaponKind } from '../rules/types';

export interface Gear {
  id: string;
  name: string;
  desc: string;
  price: number;
  slot: 'weapon' | 'armor' | 'charm';
  kind?: WeaponKind;
  /** 'light' for anyone, 'heavy' for those who can carry it */
  weight?: 'light' | 'heavy';
  atk?: number;
  mag?: number;
  def?: number;
  res?: number;
  hp?: number;
  spd?: number;
  move?: number;
  jump?: number;
  eva?: number;
  perks?: string[];
  /** the shop has it from this point of the story on */
  from?: number;
}
export interface Thing {
  id: string;
  name: string;
  desc: string;
  price: number;
  /** what using it in battle does */
  skill?: string;
  from?: number;
}

const w = (id: string, name: string, kind: WeaponKind, atk: number, mag: number, price: number, from: number, desc: string, o: Partial<Gear> = {}): Gear => ({ id, name, kind, slot: 'weapon', atk, mag, price, from, desc, ...o });
const a = (id: string, name: string, weight: 'light' | 'heavy', def: number, res: number, price: number, from: number, desc: string, o: Partial<Gear> = {}): Gear => ({ id, name, weight, slot: 'armor', def, res, price, from, desc, ...o });
const c = (id: string, name: string, desc: string, o: Partial<Gear>): Gear => ({ id, name, slot: 'charm', price: 0, desc, ...o });

const GEAR: Gear[] = [
  // swords
  w('garrisonsword', 'Garrison Sword', 'sword', 2, 0, 60, 0, 'Everyone at the bridge has one. The good ones are taken.'),
  w('marchblade', 'March Blade', 'sword', 4, 0, 220, 2, 'Carried by soldiers who walk a lot.'),
  w('officersword', 'Officer’s Sword', 'sword', 6, 1, 520, 5, 'Someone kept this very clean.'),
  w('riverglass', 'Riverglass Sword', 'sword', 8, 2, 1100, 9, 'Green, and never quite dry.'),
  // hammers
  w('mallet', 'Post Mallet', 'hammer', 2, 0, 60, 0, 'For fence posts, officially.'),
  w('ironmaul', 'Iron Maul', 'hammer', 5, 0, 240, 2, 'Heavy at one end.'),
  w('piledriver', 'Pile Driver', 'hammer', 7, 0, 560, 5, 'They build bridges with these.'),
  w('bellhammer', 'Bell Hammer', 'hammer', 9, 0, 1150, 9, 'Rings when it lands.'),
  // bows
  w('huntingbow', 'Hunting Bow', 'bow', 2, 0, 60, 0, 'Technically evidence.'),
  w('yewbow', 'Yew Bow', 'bow', 4, 0, 230, 2, 'Pulls like a stubborn door.'),
  w('scoutbow', 'Scout’s Bow', 'bow', 6, 0, 540, 5, 'Short, quick, eastern.', { spd: 0.5 }),
  w('heronbow', 'Heronwing Bow', 'bow', 8, 0, 1120, 9, 'As tall as a man, and lighter than it looks.'),
  // rods
  w('hazelrod', 'Hazel Switch', 'rod', 0, 2, 60, 0, 'Cut from a hedge, by a hedge witch.'),
  w('charredrod', 'Charred Rod', 'rod', 0, 4, 230, 2, 'Still warm.'),
  w('stormrod', 'Weathervane Rod', 'rod', 1, 6, 550, 5, 'Always points at the nearest cloud.'),
  w('blackthorn', 'Blackthorn Rod', 'rod', 1, 8, 1150, 9, 'Grows back if you break it.'),
  // staves
  w('begstaff', 'Begging Staff', 'staff', 1, 1, 60, 0, 'With a bowl on the end.'),
  w('pilgrimstaff', 'Pilgrim’s Staff', 'staff', 2, 3, 220, 2, 'Worn smooth by somebody else’s hands.'),
  w('lampstaff', 'Lamp Staff', 'staff', 3, 5, 520, 5, 'The lamp has never gone out. Nobody fills it.'),
  w('spanstaff', 'Staff of the Span', 'staff', 4, 7, 1100, 9, 'Nine notches down the side. One is new.'),
  // spears
  w('trainingspear', 'Plain Spear', 'spear', 2, 0, 60, 0, 'Pointed at one end. That is the whole idea.'),
  w('squirelance', 'Squire’s Lance', 'spear', 5, 0, 250, 2, 'Longer than its owner.'),
  w('staglance', 'Stag Lance', 'spear', 7, 0, 570, 5, 'White wood, with a white stag burned into it.'),
  w('eelspear', 'Eel Spear', 'spear', 9, 0, 1150, 9, 'Three points, all of them mean.'),
  // daggers
  w('kitchenknife', 'Kitchen Knife', 'dagger', 2, 0, 50, 0, 'Somebody is missing this.'),
  w('stiletto', 'Stiletto', 'dagger', 5, 0, 260, 4, 'Fits anywhere.'),
  w('letteropener', 'Letter Opener', 'dagger', 7, 0, 560, 6, 'Engraved with a name that isn’t Tibb’s.'),
  w('silverfang', 'Silver Fang', 'dagger', 9, 0, 1120, 9, 'Also not Tibb’s.'),
  // axes
  w('hatchet', 'Hatchet', 'axe', 2, 0, 60, 0, 'For kindling.'),
  w('fellingaxe', 'Felling Axe', 'axe', 5, 0, 250, 2, 'For trees, and things about that size.'),
  w('bearded', 'Bearded Axe', 'axe', 7, 0, 570, 5, 'Hooks shields, coats and door frames.'),
  w('widowoak', 'Widow Oak', 'axe', 10, 0, 1200, 9, 'Took down the tree it is made of.'),
  // armor
  a('coat', 'Garrison Coat', 'light', 1, 1, 50, 0, 'Wool. Smells of river.'),
  a('leathers', 'Boiled Leathers', 'light', 3, 1, 180, 2, 'Creaks.'),
  a('wardedcloak', 'Warded Cloak', 'light', 2, 4, 220, 3, 'Prayers sewn into the hem.'),
  a('scoutjack', 'Scout’s Jack', 'light', 5, 3, 460, 5, 'Padded where it counts.'),
  a('orderrobe', 'Order Robe', 'light', 4, 7, 520, 6, 'White once.'),
  a('mail', 'Old Mail', 'heavy', 4, 0, 200, 0, 'More holes than it was made with.'),
  a('breastplate', 'Breastplate', 'heavy', 6, 1, 420, 3, 'Dented by someone’s last attempt.'),
  a('knightplate', 'Knight’s Plate', 'heavy', 8, 2, 800, 6, 'Made to measure, for somebody else.'),
  a('rivermail', 'Fishscale Mail', 'light', 7, 5, 1000, 9, 'Light, and cold in every season.'),
  a('bridgeplate', 'Bridge Plate', 'heavy', 11, 4, 1250, 9, 'Riveted like the thing it is named for.'),
  // charms: one each, from people, deeds and bosses
  c('oldboots', 'Ingram’s Old Boots', 'Mud, water and rubble don’t slow the wearer, who also walks one tile further.', { perks: ['surefoot'], move: 1 }),
  c('luckycoin', 'Two-Headed Coin', 'Survives one blow that should have been the end, once a battle.', { perks: ['laststand'] }),
  c('millstone', 'Chip of Millstone', 'Can’t be shoved or pulled. A little slower.', { perks: ['rooted'], spd: -0.5 }),
  c('waxseal', 'Broken Seal', 'Hits 20% harder against a foe that hasn’t been hurt yet.', { perks: ['firstblood'] }),
  c('cellarkey', 'Cellar Key', 'Can’t be blinded, hushed or weakened.', { perks: ['clearhead'] }),
  c('snarewire', 'Bett’s Snare Wire', 'Weapon blows poison for three turns.', { perks: ['venom'] }),
  c('beaconash', 'Beacon Ash', 'Slow spells land much sooner, and standing in fire does no harm.', { perks: ['quickcast', 'fireproof'] }),
  c('bellclapper', 'Bell Clapper', 'Felling a foe brings the next turn a quarter closer.', { perks: ['bloodrush'] }),
  c('heronfeather', 'Heron Feather', 'Jumps three steps higher and falls lightly.', { jump: 3 }),
  c('witchapple', 'Dried Apple', 'Heals a little at the start of every turn.', { perks: ['mend'] }),
  c('ferrytoken', 'Ferry Token', 'Can cross and stand in deep water.', { perks: ['swim'] }),
  c('mourningring', 'Mourning Ring', 'Hits 25% harder below half health.', { perks: ['underdog'] }),
  c('orderkey', 'Key to No Door', 'Walks past foes as if they were friends.', { perks: ['slipby'] }),
];
export const GEARS: Record<string, Gear> = Object.fromEntries(GEAR.map((g) => [g.id, g]));

const THING: Thing[] = [
  { id: 'salve', name: 'Salve', desc: 'Heals 25 HP.', price: 20, skill: 'i_salve', from: 0 },
  { id: 'draught', name: 'Strong Salve', desc: 'Heals 55 HP.', price: 70, skill: 'i_draught', from: 5 },
  { id: 'tonic', name: 'Tonic', desc: 'Gives back 12 MP.', price: 60, skill: 'i_tonic', from: 0 },
  { id: 'salts', name: 'Smelling Salts', desc: 'Brings a fallen ally back with a quarter of their health.', price: 90, skill: 'i_salts', from: 0 },
  { id: 'cureall', name: 'Cure-All', desc: 'Cures poison, blindness and every other weakness.', price: 30, skill: 'i_cureall', from: 0 },
  { id: 'firepot', name: 'Fire Pot', desc: 'Thrown: about 20 damage on five tiles, and sets fire to what burns.', price: 45, skill: 'i_firepot', from: 2 },
];
export const THINGS: Record<string, Thing> = Object.fromEntries(THING.map((t) => [t.id, t]));

/** Who can wear heavy armor. */
export const HEAVY = new Set(['tollwarden', 'shieldman', 'lancer', 'cutter', 'captain']);
export const nameOf = (id: string) => GEARS[id]?.name ?? THINGS[id]?.name ?? id;
