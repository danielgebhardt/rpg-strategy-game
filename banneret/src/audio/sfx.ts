/** Sounds of things that happen. */
import { sfx as sound } from './engine.ts';
export type Sound = 'step' | 'hoof' | 'tap' | 'pick' | 'back' | 'open' | 'turn' | 'swing' | 'hit' | 'crit' | 'miss' | 'block' | 'fall' | 'fire' | 'bolt' | 'ice' | 'light' | 'dark' | 'heal' | 'arrow' | 'loose' | 'level' | 'exp' | 'gold' | 'chest' | 'door' | 'talk' | 'join' | 'burn' | 'wing' | 'leap' | 'land' | 'flash' | 'charge' | 'warn';
export const sfx = (s: Sound) => sound(s);
