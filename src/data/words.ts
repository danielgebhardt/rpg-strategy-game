/** What the screens call things. */
import type { Obj, StatusId, Terrain, WeaponKind } from '../rules/types';

export const STATUS: Record<StatusId, { name: string; desc: string; icon: string; bad: boolean }> = {
  poison: { name: 'Poisoned', desc: 'Loses health at the start of each turn.', icon: '☠', bad: true },
  slow: { name: 'Slowed', desc: 'Turns come about a third less often.', icon: '▼', bad: true },
  haste: { name: 'Quick', desc: 'Turns come sooner.', icon: '▲', bad: false },
  stun: { name: 'Stunned', desc: 'Misses its next turn.', icon: '✷', bad: true },
  pinned: { name: 'Pinned', desc: 'Can’t move, and can’t dodge.', icon: '⚓', bad: true },
  blind: { name: 'Blinded', desc: 'Attacks miss much more often.', icon: '◉', bad: true },
  hush: { name: 'Hushed', desc: 'Can’t use spells.', icon: '∅', bad: true },
  guard: { name: 'Guarded', desc: 'Takes a third less from blows.', icon: '⛨', bad: false },
  ward: { name: 'Warded', desc: 'Takes a third less from spells.', icon: '✧', bad: false },
  brave: { name: 'Bold', desc: 'Hits 25% harder.', icon: '⚔', bad: false },
  weak: { name: 'Weakened', desc: 'Hits 25% softer.', icon: '⤓', bad: true },
  open: { name: 'Open', desc: 'Takes 25% more damage.', icon: '◎', bad: true },
  regen: { name: 'Mending', desc: 'Recovers health at the start of each turn.', icon: '✚', bad: false },
  taunt: { name: 'Goaded', desc: 'Must go for whoever goaded it.', icon: '!', bad: true },
  hidden: { name: 'Hidden', desc: 'Can’t be picked out by foes.', icon: '◌', bad: false },
  doom: { name: 'Doomed', desc: 'Falls when this runs out.', icon: '✝', bad: true },
};
export const GROUND: Record<Terrain, string> = { grass: 'Grass', wheat: 'Wheat', dirt: 'Dirt', road: 'Road', stone: 'Stone', sand: 'Sand', mud: 'Mud', planks: 'Planks', floor: 'Floor', roof: 'Roof', snow: 'Snow', rubble: 'Rubble', carpet: 'Carpet', shallow: 'Shallows', deep: 'Deep water', void: '' };
export const GROUND_NOTE: Partial<Record<Terrain, string>> = { grass: 'burns', wheat: 'burns, and the fire spreads', mud: 'slow going', shallow: 'slow going, carries lightning', deep: 'sweeps people away' };
export const OBJ: Partial<Record<Obj, string>> = { crate: 'Crate (breaks)', barrel: 'Barrel (breaks)', oil: 'Lamp oil (explodes)', hay: 'Hay (burns)', fence: 'Fence (breaks)', stall: 'Stall (breaks)', bush: 'Bush (burns)', reeds: 'Reeds (burn)', tree: 'Tree', pine: 'Pine', dead: 'Dead tree', rock: 'Rock', wall: 'Wall', well: 'Well', cart: 'Cart', stump: 'Stump', lamp: 'Lamp', grave: 'Grave', statue: 'Statue', pillar: 'Pillar', table: 'Table', shelf: 'Shelf', house: 'House', tent: 'Tent', bell: 'Bell', post: 'Signpost', boat: 'Boat', beacon: 'Beacon', mill: 'Windmill' };
export const WEAPON: Record<WeaponKind, string> = { sword: 'Sword', axe: 'Axe', spear: 'Spear', bow: 'Bow', dagger: 'Dagger', staff: 'Staff', rod: 'Rod', hammer: 'Hammer', claw: 'Claws' };
export const ELEM = { fire: 'Fire', ice: 'Ice', bolt: 'Lightning', light: 'Light', dark: 'Dark' } as const;
export const DIRS = ['north', 'east', 'south', 'west'];
