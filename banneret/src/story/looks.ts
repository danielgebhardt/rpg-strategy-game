/** How everybody looks who isn't one of the heroes: by class, side and a little chance. Bosses have looks of their own. */
import type { Look } from '../figure/body.ts';
import type { Ramp } from '../gfx/palette.ts';
import type { Tool, ToolLook } from '../figure/parts.ts';
import type { Mount } from '../figure/beast.ts';
import { ITEMS, type Item } from '../rules/data.ts';
import type { Unit } from '../rules/types.ts';
import { CAST } from './cast.ts';

type Team = { main: Ramp; second: Ramp; trim: Ramp; cape: Ramp; metal: Ramp };
const TEAM: Record<string, Team> = {
  enemy: { main: 'crimson', second: 'black', trim: 'bronze', cape: 'crimson', metal: 'iron' }, brigand: { main: 'leather', second: 'olive', trim: 'crimson', cape: 'hide', metal: 'iron' }, sworn: { main: 'slate', second: 'black', trim: 'steel', cape: 'slate', metal: 'iron' },
  ally: { main: 'green', second: 'linen', trim: 'gold', cape: 'green', metal: 'steel' }, player: { main: 'blue', second: 'cloth', trim: 'gold', cape: 'blue', metal: 'steel' }, tourney: { main: 'orange', second: 'white', trim: 'gold', cape: 'orange', metal: 'steel' },
};
const horse = (coat: Ramp, cloth: Ramp, trim: Ramp, mane: Ramp = 'hairblack', barding?: Ramp): Mount => ({ kind: 'horse', coat, cloth, trim, mane, barding });
const pick = <T,>(a: readonly T[], n: number): T => a[Math.abs(n) % a.length]!;
const SKIN: Ramp[] = ['skin', 'skintan', 'skin', 'skindark', 'skintan'], HAIR: Ramp[] = ['hairbrown', 'hairblack', 'hairred', 'hairblond', 'hairbrown'];

export function classLook(cls: string, t: Team, n: number): Look {
  const b = { skin: pick(SKIN, n), hair: pick(HAIR, n >> 2), style: pick(['short', 'crop', 'messy'] as const, n >> 1), main: t.main, second: t.second, trim: t.trim, metal: t.metal, boots: 'leather', gloves: 'leather' } as Look;
  const m: Record<string, Partial<Look>> = {
    soldier: { armor: 1, hat: 'open', hatTrim: t.trim, skirt: 'tunic', shield: 'round', shieldRamp: t.main }, halberdier: { armor: 2, hat: 'plume', hatTrim: t.trim, skirt: 'tabard', cape: t.cape, capeLen: 0.6 },
    knight: { armor: 3, hat: 'full', hatTrim: t.trim, broad: 1.26, tall: 1.05, skirt: 'tassets', shield: 'tower', shieldRamp: t.main }, general: { armor: 3, hat: 'horned', hatTrim: t.trim, broad: 1.4, tall: 1.1, skirt: 'tassets', shield: 'tower', shieldRamp: t.main, cape: t.cape },
    cavalier: { armor: 2, hat: 'open', hatTrim: t.trim, skirt: 'tabard', mount: horse(pick(['horsebay', 'horseblack', 'horsebay'], n), t.main, t.trim) }, paladin: { armor: 3, hat: 'plume', hatTrim: t.trim, skirt: 'tabard', cape: t.cape, mount: horse('horsewhite', t.main, t.trim, 'hairsilver', t.metal) }, greatknight: { armor: 3, hat: 'horned', hatTrim: t.trim, broad: 1.25, skirt: 'tassets', cape: t.cape, mount: horse('horseblack', t.main, t.trim, 'hairblack', t.metal) },
    fighter: { bare: true, broad: 1.28, tall: 1.05, skirt: 'tunic', hat: 'band', hatTrim: t.trim, hatRamp: t.main, beard: pick(['full', 'stubble', 'mustache'] as const, n) }, warrior: { broad: 1.34, tall: 1.08, armor: 1, fur: 'hide', skirt: 'tunic', beard: 'full', hat: 'horned', hatTrim: t.trim, cape: t.cape, capeLen: 0.5 },
    brigand: { bare: true, broad: 1.32, tall: 1.03, skirt: 'tunic', fur: 'hide', hat: 'bandana', hatRamp: pick(['crimson', 'olive', 'violet'] as const, n), beard: pick(['full', 'stubble'] as const, n >> 1) }, reaver: { bare: true, broad: 1.42, tall: 1.08, skirt: 'tunic', fur: 'hide', hat: 'horned', hatTrim: t.trim, beard: 'full', cape: 'hide', capeLen: 0.5 },
    mercenary: { armor: 1, skirt: 'tunic', hat: 'band', hatRamp: t.main, shield: 'buckler', shieldRamp: t.metal, scarf: t.main }, champion: { armor: 2, skirt: 'tabard', hat: 'winged', hatTrim: t.trim, shield: 'kite', shieldRamp: t.main, cape: t.cape, capeLen: 0.6 },
    duelist: { skirt: 'coat', style: 'topknot', sash: t.trim }, swordmaster: { skirt: 'coat', style: 'tail', sash: t.trim, cape: t.cape, capeLen: 0.5 }, thief: { skirt: 'tunic', scarf: t.main, hat: 'hood', hatRamp: t.main, tall: 0.93 }, rogue: { skirt: 'tunic', scarf: t.main, hat: 'hood', hatRamp: t.main, cape: t.cape, capeLen: 0.5 }, shade: { skirt: 'coat', scarf: t.main, hat: 'hood', hatRamp: 'black', main: 'black', cape: 'black' },
    archer: { armor: 1, metal: 'leather', skirt: 'tunic', quiver: true, hat: pick(['hood', 'cap'] as const, n), hatRamp: t.main }, marksman: { armor: 1, metal: 'leather', skirt: 'coat', quiver: true, hat: 'cap', hatRamp: t.main, cape: t.cape, capeLen: 0.5 }, ranger: { armor: 1, metal: 'leather', skirt: 'tunic', quiver: true, hat: 'hood', hatRamp: t.main, mount: horse('horsebay', t.main, t.trim) },
    gryphon: { armor: 1, skirt: 'tunic', hat: 'winged', hatTrim: t.trim, mount: { kind: 'gryphon', coat: 'horsebay', mane: 'white', cloth: t.main, trim: t.trim } }, stormrider: { armor: 2, skirt: 'tunic', hat: 'winged', hatTrim: t.trim, cape: t.cape, capeLen: 0.6, mount: { kind: 'gryphon', coat: 'hairsilver', mane: 'white', cloth: t.main, trim: t.trim } },
    wyvern: { armor: 2, hat: 'full', hatTrim: t.trim, skirt: 'tassets', mount: { kind: 'wyvern', coat: 'scalegreen', cloth: t.main, trim: t.trim } }, wyvernlord: { armor: 3, hat: 'horned', hatTrim: t.trim, skirt: 'tassets', cape: t.cape, mount: { kind: 'wyvern', coat: 'scale', cloth: t.main, trim: t.trim } }, wyvernknight: { armor: 2, hat: 'winged', hatTrim: t.trim, skirt: 'tabard', mount: { kind: 'wyvern', coat: 'scalered', cloth: t.main, trim: t.trim } },
    mage: { skirt: 'robe', cape: t.cape, capeLen: 0.5, hat: 'wizard', hatRamp: t.main }, sage: { skirt: 'robe', cape: t.cape, beard: 'long', hat: 'wizard', hatRamp: t.main }, spellknight: { armor: 1, skirt: 'coat', cape: t.cape, mount: horse('horsewhite', t.main, t.trim, 'hairsilver') },
    cleric: { skirt: 'robe', main: 'white', second: t.main, cape: t.cape, capeLen: 0.45, hat: 'veil', hatRamp: 'white' }, almoner: { skirt: 'robe', main: 'white', cape: t.cape, mount: horse('horsewhite', t.main, t.trim, 'hairsilver') }, monk: { skirt: 'robe', main: 'linen', second: t.main, hat: 'hood', hatRamp: 'linen' }, bishop: { skirt: 'robe', main: 'white', second: t.main, cape: t.cape, hat: 'crown', hatTrim: 'gold' },
    hexer: { skirt: 'robe', main: 'black', second: 'violet', cape: 'black', hat: 'hood', hatRamp: 'black' }, archhexer: { skirt: 'robe', main: 'black', second: 'violet', cape: 'violet', hat: 'skull', hatRamp: 'linen' }, warden: { armor: 3, skirt: 'tabard', cape: t.cape, hat: 'plume', hatTrim: t.trim, broad: 1.15 },
    squire: { armor: 1, skirt: 'coat', cape: t.cape }, banneret: { armor: 2, skirt: 'coat', cape: t.cape, mount: horse('horsewhite', t.main, t.trim) }, heir: { armor: 2, skirt: 'coat', cape: t.cape },
  };
  return { ...b, ...m[cls] };
}
const own = (cls: string, t: Partial<Team>, o: Partial<Look>, n = 0): Look => ({ ...classLook(cls, { ...TEAM.enemy!, ...t }, n), ...o });
export const BOSSES: Record<string, Look> = {
  grubb: own('brigand', TEAM.brigand!, { skin: 'skintan', hair: 'hairred', style: 'messy', beard: 'full', hat: 'none', broad: 1.45, tall: 1.08, cape: 'hide', capeLen: 0.5 }),
  madoc: own('fighter', { main: 'orange', trim: 'yellow' }, { skin: 'skin', hair: 'hairred', style: 'spiky', beard: 'goatee', hat: 'none', broad: 1.35, tall: 1.1, scarf: 'orange', patch: true }),
  rusk: own('knight', { main: 'violet', trim: 'gold' }, { hat: 'none', skin: 'skin', hair: 'hairbrown', style: 'bald', beard: 'mustache', broad: 1.42 }),
  pomfret: own('knight', { main: 'violet', trim: 'gold', cape: 'crimson' }, { hat: 'crown', skin: 'skin', hair: 'hairsilver', style: 'curly', beard: 'goatee', broad: 1.5, tall: 0.98, cape: 'crimson', fur: 'white' }),
  vole: own('cavalier', { main: 'black', trim: 'gold', cape: 'crimson' }, { hat: 'none', female: true, skin: 'skin', hair: 'hairblack', style: 'bun', cape: 'crimson', mount: horse('horseblack', 'crimson', 'gold', 'hairblack', 'iron') }),
  joram: own('wyvern', { main: 'black', trim: 'steel', cape: 'slate' }, { hat: 'none', skin: 'skindark', hair: 'hairsilver', style: 'long', cape: 'slate', mount: { kind: 'wyvern', coat: 'scale', cloth: 'slate', trim: 'steel' } }),
  ferrers: own('warden', { main: 'navy', trim: 'steel', cape: 'slate', metal: 'iron' }, { hat: 'none', skin: 'skin', hair: 'hairsilver', style: 'swept', beard: 'full', cape: 'slate' }),
  bettany: own('fighter', { main: 'yellow', trim: 'crimson' }, { female: true, bare: false, skin: 'skintan', hair: 'hairred', style: 'bun', beard: 'none', hat: 'none', broad: 1.2, main: 'olive', sleeves: 'linen' }),
  percival: own('champion', TEAM.tourney!, { hat: 'plume', hatTrim: 'orange', skin: 'skin', hair: 'hairblond', style: 'swept', beard: 'mustache' }),
  philippa: own('champion', { main: 'teal', trim: 'gold', cape: 'teal' }, { hat: 'none', female: true, skin: 'skin', hair: 'hairsilver', style: 'bun', broad: 1.1, tall: 0.96 }),
};
/** a hero who rides rides something of their own */
const MOUNTS: Record<string, Mount> = {
  garrick: horse('horsewhite', 'navy', 'gold', 'hairsilver', 'iron'), corbin: horse('horsebay', 'red', 'gold', 'hairred'), wystan: horse('horseblack', 'green', 'gold', 'hairblack'), signe: { kind: 'gryphon', coat: 'horsebay', mane: 'white', cloth: 'blue', trim: 'gold' }, tamsin: horse('horsewhite', 'crimson', 'gold', 'hairred'),
};
const RIDES = new Set(['cavalier', 'paladin', 'greatknight', 'banneret', 'gryphon', 'stormrider', 'wyvern', 'wyvernknight', 'wyvernlord', 'ranger', 'spellknight', 'almoner']);
const seedOf = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
export function lookOf(u: Pick<Unit, 'id' | 'cls' | 'side' | 'sworn'>, o: { tourney?: boolean } = {}): Look {
  const h = CAST[u.id];
  if (h) {
    if (!RIDES.has(u.cls)) return h.look;
    const fly = u.cls.startsWith('wyvern'), m = MOUNTS[u.id];
    return { ...h.look, skirt: h.look.skirt === 'robe' ? 'tunic' : h.look.skirt, mount: fly && m?.kind !== 'wyvern' ? { kind: 'wyvern', coat: 'scale', cloth: h.look.main, trim: h.look.trim } : m ?? horse('horsebay', h.look.main, h.look.trim) };
  }
  if (BOSSES[u.id]) return BOSSES[u.id]!;
  const t = o.tourney ? 'tourney' : u.sworn ? 'sworn' : u.side === 'ally' ? 'ally' : ['brigand', 'reaver', 'thief', 'fighter'].includes(u.cls) ? 'brigand' : 'enemy', team = u.cls === 'fighter' || u.cls === 'thief' ? { ...TEAM[t]!, main: t === 'brigand' ? 'crimson' as Ramp : TEAM[t]!.main } : TEAM[t]!, L = classLook(u.cls, team, seedOf(u.id));
  return u.sworn ? { ...L, sash: 'white', eyes: 'light' } : L;
}
/** the thing in somebody's hand, as it is drawn */
export function toolOf(id: string | undefined, cls: string): [Tool, ToolLook] {
  const i: Item | undefined = id ? ITEMS[id] : undefined;
  if (!i) return cls === 'cleric' || cls === 'almoner' || cls === 'bishop' ? ['staff', { glow: 'light' }] : ['none', {}];
  const fine: ToolLook = i.id.startsWith('silver') ? { blade: 'white', trim: 'gold' } : i.id.startsWith('steel') ? { blade: 'steel', trim: 'iron' } : i.id.startsWith('keen') ? { blade: 'ice', trim: 'violet' } : i.id.startsWith('iron') ? { blade: 'iron', trim: 'bronze' } : { blade: 'steel', trim: 'gold' };
  switch (i.kind) {
    case 'sword': return i.look === 'rapier' || i.id === 'slimsword' || i.id === 'armorsword' ? ['rapier', { ...fine, trim: 'gold' }] : i.id === 'horsesword' ? ['greatsword', fine] : ['sword', i.id === 'windsword' ? { blade: 'ice', trim: 'gold' } : fine];
    case 'lance': return i.id === 'javelin' ? ['javelin', fine] : i.id === 'slimlance' ? ['spear', fine] : ['lance', fine];
    case 'axe': return i.id === 'handaxe' ? ['handaxe', fine] : ['fighter', 'soldier'].includes(cls) ? ['axe', fine] : ['axe', fine];
    case 'bow': return ['bow', { grip: i.id.startsWith('silver') ? 'horsewhite' : i.id.startsWith('steel') ? 'iron' : 'wood' }];
    case 'staff': return ['staff', { glow: i.id === 'heal' || i.id === 'mend' ? 'light' : 'magic' }];
    case 'anima': return ['tome', { grip: i.look === 'fire' ? 'crimson' : i.look === 'ice' ? 'blue' : 'yellow' }];
    case 'light': return ['tome', { grip: 'white' }];
    case 'dark': return ['tome', { grip: 'violet' }];
    default: return ['none', {}];
  }
}
