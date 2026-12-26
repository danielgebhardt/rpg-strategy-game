/** Weapons, armor, charms and what goes in the bag. Weapons and armor come in one big step a chapter. From chapter 2 on every weapon has a rule of its own, and there are two to choose from in chapter 2. Charms are rules, never small numbers. */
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
  /** the shop doesn't have it any more, but somebody may still own one */
  old?: boolean;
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
  w('marchblade', 'March Blade', 'sword', 5, 0, 300, 2, 'Carried by soldiers who walk a lot.'),
  w('officersword', 'Officer’s Sword', 'sword', 8, 1, 900, 6, 'Someone kept this very clean.', { perks: ['drill'] }),
  w('riverglass', 'Riverglass Sword', 'sword', 8, 1, 900, 6, 'Green, and never quite dry.', { perks: ['wetedge'] }),
  w('knightsword', 'Knight’s Sword', 'sword', 11, 2, 2000, 12, 'A white stag on the hilt. The stag looks worried.', { perks: ['neverkneel'] }),
  w('roadsword', 'King’s Road Sword', 'sword', 14, 3, 3400, 18, 'From before there were two sides to carry it on. Whoever wears it walks one tile further.', { move: 1 }),
  // hammers
  w('mallet', 'Post Mallet', 'hammer', 2, 0, 60, 0, 'For fence posts, officially.'),
  w('ironmaul', 'Iron Maul', 'hammer', 6, 0, 320, 2, 'Heavy at one end.'),
  w('piledriver', 'Pile Driver', 'hammer', 9, 0, 920, 6, 'They build bridges with these.', { perks: ['piledriver'] }),
  w('bellhammer', 'Bell Hammer', 'hammer', 9, 0, 920, 6, 'Rings when it lands.', { perks: ['echo'] }),
  w('tourneyhammer', 'Tourney Hammer', 'hammer', 12, 0, 2050, 12, 'Blunt, by the rules. It doesn’t help.', { perks: ['topple'] }),
  w('millhammer', 'Mill Hammer', 'hammer', 15, 0, 3450, 18, 'For driving the wedge that stops the sails.', { perks: ['knockback'] }),
  // bows
  w('huntingbow', 'Hunting Bow', 'bow', 2, 0, 60, 0, 'Technically evidence.'),
  w('yewbow', 'Yew Bow', 'bow', 5, 0, 310, 2, 'Pulls like a stubborn door.'),
  w('scoutbow', 'Scout’s Bow', 'bow', 8, 0, 910, 6, 'Short, quick, eastern.', { perks: ['quickdraw'] }),
  w('heronbow', 'Heronwing Bow', 'bow', 8, 0, 910, 6, 'As tall as a man, and lighter than it looks.', { perks: ['farsight'] }),
  w('stagbow', 'Stagmere Bow', 'bow', 11, 0, 2000, 12, 'White ash. Hums when it is let go.', { perks: ['trueflight'] }),
  w('crowbow', 'Scarecrow Bow', 'bow', 14, 0, 3400, 18, 'Kept a whole field clear for years.', { perks: ['knockback'] }),
  // rods
  w('hazelrod', 'Hazel Switch', 'rod', 0, 2, 60, 0, 'Cut from a hedge, by a hedge witch.'),
  w('charredrod', 'Charred Rod', 'rod', 0, 5, 310, 2, 'Still warm.'),
  w('stormrod', 'Weathervane Rod', 'rod', 1, 8, 910, 6, 'Always points at the nearest cloud.', { perks: ['stormcatch'] }),
  w('blackthorn', 'Blackthorn Rod', 'rod', 1, 8, 910, 6, 'Grows back if you break it.', { perks: ['harvest'] }),
  w('frostrod', 'Icicle Rod', 'rod', 1, 11, 2050, 12, 'It has not melted yet.', { perks: ['frostbite'] }),
  w('sailrod', 'Broken Sail Spar', 'rod', 2, 14, 3450, 18, 'The wind still knows it.', { perks: ['crosswind'] }),
  // staves
  w('begstaff', 'Begging Staff', 'staff', 1, 1, 60, 0, 'With a bowl on the end.'),
  w('pilgrimstaff', 'Pilgrim’s Staff', 'staff', 2, 4, 300, 2, 'Worn smooth by somebody else’s hands.'),
  w('lampstaff', 'Lamp Staff', 'staff', 4, 7, 900, 6, 'The lamp has never gone out. Nobody fills it.', { perks: ['kindlight'] }),
  w('spanstaff', 'Staff of the Span', 'staff', 4, 7, 900, 6, 'Nine notches down the side. One is new.', { perks: ['sharedcup'] }),
  w('courtstaff', 'Chaplain’s Staff', 'staff', 5, 10, 2000, 12, 'Gilded, but not on the end that matters.', { perks: ['shelter'] }),
  w('ladder', 'Lamplighter’s Pole', 'staff', 7, 13, 3400, 18, 'Reaches the high ones.', { perks: ['highreach'] }),
  // spears
  w('trainingspear', 'Plain Spear', 'spear', 2, 0, 60, 0, 'Pointed at one end. That is the whole idea.'),
  w('squirelance', 'Squire’s Lance', 'spear', 6, 0, 320, 2, 'Longer than its owner.'),
  w('staglance', 'Stag Lance', 'spear', 9, 0, 920, 6, 'White wood, with a white stag burned into it.', { perks: ['fullreach'] }),
  w('eelspear', 'Eel Spear', 'spear', 9, 0, 920, 6, 'Three points, all of them mean.', { perks: ['barbs'] }),
  w('lists', 'Lance of the Lists', 'spear', 12, 0, 2050, 12, 'Has a ribbon on it from somebody’s sister.', { perks: ['favor'] }),
  w('pitchfork', 'The Good Pitchfork', 'spear', 15, 0, 3450, 18, 'Nobody is allowed to use the good pitchfork.', { perks: ['turnabout'] }),
  // daggers
  w('kitchenknife', 'Kitchen Knife', 'dagger', 2, 0, 50, 0, 'Somebody is missing this.'),
  w('stiletto', 'Stiletto', 'dagger', 6, 0, 320, 2, 'Fits anywhere.'),
  w('letteropener', 'Letter Opener', 'dagger', 9, 0, 910, 6, 'Engraved with a name that isn’t Tibb’s.', { perks: ['opener'] }),
  w('silverfang', 'Silver Fang', 'dagger', 9, 0, 910, 6, 'Also not Tibb’s.', { perks: ['cleancut'] }),
  w('hatpin', 'Court Hatpin', 'dagger', 12, 0, 2000, 12, 'For holding hats on, and conversations short.', { perks: ['hushpin'] }),
  w('wickknife', 'Wick Knife', 'dagger', 15, 0, 3400, 18, 'Trims candles, ropes and sleeves.', { perks: ['sidecut'] }),
  // axes
  w('hatchet', 'Hatchet', 'axe', 2, 0, 60, 0, 'For kindling.'),
  w('fellingaxe', 'Felling Axe', 'axe', 6, 0, 320, 2, 'For trees, and things about that size.'),
  w('bearded', 'Bearded Axe', 'axe', 10, 0, 930, 6, 'Hooks shields, coats and door frames.', { perks: ['shieldhook'] }),
  w('widowoak', 'Widow Oak', 'axe', 10, 0, 930, 6, 'Took down the tree it is made of.', { perks: ['crowded'] }),
  w('halberdaxe', 'Halved Halberd', 'axe', 13, 0, 2100, 12, 'The better half.', { perks: ['longhaft'] }),
  w('millaxe', 'Bridge Axe', 'axe', 16, 0, 3500, 18, 'Hung on every bridge, in case.', { perks: ['level'] }),
  // armor
  a('coat', 'Garrison Coat', 'light', 1, 1, 50, 0, 'Wool. Smells of river.'),
  a('leathers', 'Boiled Leathers', 'light', 4, 1, 200, 2, 'Creaks.'),
  a('wardedcloak', 'Warded Cloak', 'light', 2, 5, 220, 2, 'Prayers sewn into the hem.'),
  a('scoutjack', 'Scout’s Jack', 'light', 7, 4, 850, 6, 'Padded where it counts.'),
  a('orderrobe', 'Order Robe', 'light', 5, 8, 850, 6, 'White once.'),
  a('mail', 'Old Mail', 'heavy', 4, 0, 200, 0, 'More holes than it was made with.'),
  a('breastplate', 'Breastplate', 'heavy', 7, 1, 450, 2, 'Dented by someone’s last attempt.'),
  a('bridgeplate', 'Bridge Plate', 'heavy', 11, 4, 1200, 6, 'Riveted like the thing it is named for.'),
  a('courtcoat', 'Court Riding Coat', 'light', 10, 7, 1900, 12, 'Green and white, with room for a sword.'),
  a('snowplate', 'Winter Plate', 'heavy', 14, 6, 2200, 12, 'Lined with something that used to be a bear.'),
  a('pilgrimcoat', 'Pilgrim’s Oilskin', 'light', 13, 10, 3200, 18, 'Keeps out rain and questions.'),
  a('gateplate', 'Gatehouse Plate', 'heavy', 18, 8, 3700, 18, 'Has hinges. Nobody knows what for.'),
  // not for sale any more: only in games that bought them before the steps were fewer
  a('knightplate', 'Knight’s Plate', 'heavy', 8, 2, 800, 6, 'Made to measure, for somebody else.', { old: true }),
  a('rivermail', 'Fishscale Mail', 'light', 7, 5, 1000, 9, 'Light, and cold in every season.', { old: true }),
  // charms: one each, from people, deeds and bosses
  c('oldboots', 'Ingram’s Old Boots', 'Mud, water and rubble don’t slow the wearer, who also walks one tile further.', { perks: ['surefoot'], move: 1 }),
  c('luckycoin', 'Two-Headed Coin', 'Survives one blow that should have been the end, once a battle.', { perks: ['laststand'] }),
  c('millstone', 'Chip of Millstone', 'Can’t be shoved or pulled. A little slower.', { perks: ['rooted'], spd: -0.5 }),
  c('waxseal', 'Broken Seal', 'Hits 20% harder against a foe that hasn’t been hurt yet.', { perks: ['firstblood'] }),
  c('cellarkey', 'Cellar Key', 'Can’t be blinded, hushed or weakened.', { perks: ['clearhead'] }),
  c('snarewire', 'Bett’s Snare Wire', 'Weapon blows poison for three turns.', { perks: ['venom'] }),
  c('beaconash', 'Beacon Ash', 'Slow spells land much sooner, and standing in fire does no harm.', { perks: ['quickcast', 'fireproof'] }),
  c('bellclapper', 'Bell Clapper', 'Felling a foe brings the next turn a quarter closer.', { perks: ['bloodrush'] }),
  c('heronfeather', 'Heron Feather', 'Jumps three steps higher.', { jump: 3 }),
  c('witchapple', 'Dried Apple', 'Heals a little at the start of every turn.', { perks: ['mend'] }),
  c('ferrytoken', 'Ferry Token', 'Can cross and stand in deep water.', { perks: ['swim'] }),
  c('mourningring', 'Mourning Ring', 'Hits 25% harder below half health.', { perks: ['underdog'] }),
  c('stagribbon', 'Princess’s Ribbon', 'The wearer has the first turn of every battle.', { perks: ['ready'] }),
  c('blankshield', 'Blank Badge', 'Hits 20% harder against a foe with no friend on the next tile.', { perks: ['duelist'] }),
  c('plumbline', 'Plumb Line', 'Blows from the side or from behind do no more than blows from the front, and can be dodged.', { perks: ['evenkeel'] }),
  c('ponybell', 'Harness Bell', 'Allies on the next tiles heal a little at the start of the wearer’s turns.', { perks: ['hearth'] }),
  c('antler', 'Shed Antler', 'Everything that shoves, shoves one tile further.', { perks: ['shover'] }),
  c('jackdawglass', 'Jackdaw’s Spyglass', 'Spells, healing and bows reach one tile further.', { perks: ['longarm', 'longshot'] }),
  c('orderkey', 'Key to No Door', 'Walks past foes as if they were friends.', { perks: ['slipby'] }),
  c('callalamp', 'Calla’s Lamp', 'Beside a fire, the wearer hits 30% harder and takes 40% less.', { perks: ['kindled'] }),
  c('shortfuse', 'Kell’s Spare Fuse', 'Blows hit 20% harder after a walk of four tiles or more.', { perks: ['charge'] }),
  c('gatelatch', 'New Gate Latch', 'Can’t be stunned or pinned.', { perks: ['steady'] }),
  c('diary', 'Somebody’s Diary', 'Skills and spells cost about a third less MP.', { perks: ['thrift'] }),
  c('secondcup', 'The Second Cup', 'Felling a foe heals 20%.', { perks: ['gather'] }),
];
export const GEARS: Record<string, Gear> = Object.fromEntries(GEAR.map((g) => [g.id, g]));

const THING: Thing[] = [
  { id: 'salve', name: 'Salve', desc: 'Heals 25 HP.', price: 20, skill: 'i_salve', from: 0 },
  { id: 'draught', name: 'Strong Salve', desc: 'Heals 55 HP.', price: 70, skill: 'i_draught', from: 5 },
  { id: 'tonic', name: 'Tonic', desc: 'Gives back 12 MP.', price: 60, skill: 'i_tonic', from: 0 },
  { id: 'salts', name: 'Smelling Salts', desc: 'Brings a fallen ally back with a quarter of their health.', price: 90, skill: 'i_salts', from: 0 },
  { id: 'cureall', name: 'Cure-All', desc: 'Cures poison, blindness and every other weakness.', price: 30, skill: 'i_cureall', from: 0 },
  { id: 'firepot', name: 'Fire Pot', desc: 'Thrown: about 20 damage on five tiles, and sets fire to what burns.', price: 45, skill: 'i_firepot', from: 2 },
  { id: 'cordial', name: 'Court Cordial', desc: 'Heals 100 HP.', price: 180, skill: 'i_cordial', from: 13 },
];
export const THINGS: Record<string, Thing> = Object.fromEntries(THING.map((t) => [t.id, t]));

/** Who can wear heavy armor. */
export const HEAVY = new Set(['tollwarden', 'shieldman', 'lancer', 'cutter', 'captain', 'princess']);
export const nameOf = (id: string) => GEARS[id]?.name ?? THINGS[id]?.name ?? id;
