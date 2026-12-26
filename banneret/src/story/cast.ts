/** The people who can fight for Tamsin: numbers, belongings and looks. */
import { stats, type Kind, type Stats } from '../rules/data.ts';
import type { Carried } from '../rules/types.ts';
import type { Look } from '../figure/body.ts';
import type { Tool, ToolLook } from '../figure/parts.ts';

export type Hero = { id: string; name: string; full: string; cls: string; level: number; stats: Stats; grow: Stats; wexp: Partial<Record<Kind, number>>; items: Carried[]; text: string; look: Look; lead?: boolean; /** last words, and what is said by whoever will be back */ dies?: string; hurts?: string; tool?: Partial<Record<Kind, [Tool, ToolLook]>> };
const s = stats;
const it = (id: string, uses: number): Carried => ({ id, uses });
export const CAST: Record<string, Hero> = {
  tamsin: { id: 'tamsin', name: 'Tamsin', full: 'Tamsin Hale', cls: 'squire', level: 1, lead: true, stats: s(18, 5, 6, 8, 6, 4, 2, 6), grow: s(75, 45, 55, 60, 55, 30, 30, 0), wexp: { sword: 1 }, items: [it('pennon', 40), it('vulnerary', 3)], text: 'Heir of House Hale, and a banneret sooner than anyone planned.',
    look: { skin: 'skin', hair: 'hairred', style: 'pony', female: true, main: 'crimson', second: 'cloth', trim: 'gold', metal: 'steel', armor: 1, cape: 'white', capeLen: 0.62, skirt: 'coat', boots: 'leather', gloves: 'leather', legs: 'linen', tall: 0.95 } },
  garrick: { id: 'garrick', name: 'Garrick', full: 'Sir Garrick Thorne', cls: 'paladin', level: 3, stats: s(29, 10, 11, 9, 5, 10, 7, 11), grow: s(50, 20, 25, 20, 15, 15, 20, 0), wexp: { sword: 121, lance: 181 }, items: [it('silverlance', 20), it('javelin', 20), it('vulnerary', 3)], text: 'Carried her mother\'s banner for twenty years.',
    look: { skin: 'skin', hair: 'hairsilver', style: 'crop', beard: 'full', main: 'navy', second: 'black', trim: 'gold', metal: 'iron', armor: 2, cape: 'navy', skirt: 'tabard', boots: 'black', tall: 1.03, broad: 1.12 } },
  edda: { id: 'edda', name: 'Edda', full: 'Edda Marsh', cls: 'archer', level: 1, stats: s(18, 5, 6, 6, 4, 3, 1, 7), grow: s(70, 45, 55, 50, 35, 20, 20, 0), wexp: { bow: 1 }, items: [it('ironbow', 45), it('vulnerary', 3)], text: 'A gamekeeper\'s daughter who says what others think.',
    look: { skin: 'skin', hair: 'hairblond', style: 'braids', female: true, main: 'green', second: 'linen', trim: 'gold', armor: 1, metal: 'leather', skirt: 'tunic', legs: 'linen', quiver: true, gloves: 'leather', tall: 0.97 } },
  hob: { id: 'hob', name: 'Hob', full: 'Hob Tallow', cls: 'knight', level: 2, stats: s(23, 7, 4, 2, 4, 11, 1, 14), grow: s(90, 45, 35, 25, 35, 45, 20, 0), wexp: { lance: 31 }, items: [it('ironlance', 45), it('javelin', 20)], text: 'A candle maker\'s son. Counts everybody twice after a battle.',
    look: { skin: 'skin', hair: 'hairbrown', style: 'crop', main: 'blue', second: 'navy', trim: 'yellow', metal: 'steel', armor: 3, broad: 1.28, tall: 1.07, skirt: 'tassets', hat: 'cap', shield: 'tower', shieldRamp: 'blue' } },
  corbin: { id: 'corbin', name: 'Corbin', full: 'Corbin Vale', cls: 'cavalier', level: 3, stats: s(21, 8, 6, 6, 3, 6, 1, 9), grow: s(80, 50, 40, 40, 25, 25, 15, 0), wexp: { sword: 1, lance: 31 }, items: [it('ironlance', 45), it('ironsword', 46)], text: 'Rides first and thinks about it afterwards.',
    look: { skin: 'skin', hair: 'hairred', style: 'messy', main: 'red', second: 'linen', trim: 'gold', metal: 'steel', armor: 2, skirt: 'tabard', boots: 'leather', cape: 'red', capeLen: 0.5 } },
  wystan: { id: 'wystan', name: 'Wystan', full: 'Wystan Fell', cls: 'cavalier', level: 3, stats: s(20, 6, 8, 8, 4, 6, 1, 9), grow: s(75, 35, 50, 50, 35, 25, 20, 0), wexp: { sword: 31, lance: 1 }, items: [it('ironsword', 46), it('ironlance', 45)], text: 'Careful, dry, and always one step behind Corbin on purpose.',
    look: { skin: 'skintan', hair: 'hairbrown', style: 'short', main: 'green', second: 'linen', trim: 'gold', metal: 'steel', armor: 2, skirt: 'tabard', boots: 'leather', cape: 'green', capeLen: 0.5 } },
  linnet: { id: 'linnet', name: 'Linnet', full: 'Sister Linnet', cls: 'cleric', level: 3, stats: s(18, 4, 4, 7, 9, 2, 8, 4), grow: s(55, 50, 40, 50, 65, 15, 55, 0), wexp: { staff: 1 }, items: [it('heal', 30), it('vulnerary', 3)], text: 'Raised at Saint Avis, where every foundling is named for a bird.',
    look: { skin: 'skin', hair: 'hairbrown', style: 'bob', female: true, main: 'white', second: 'teal', trim: 'gold', skirt: 'robe', cape: 'teal', capeLen: 0.5, tall: 0.94 } },
  finch: { id: 'finch', name: 'Finch', full: 'Finch', cls: 'thief', level: 3, stats: s(18, 5, 6, 13, 9, 4, 2, 6), grow: s(65, 35, 50, 65, 55, 15, 20, 0), wexp: { sword: 1 }, items: [it('slimsword', 30), it('lockpick', 15)], text: 'Fifteen, light-fingered, and Linnet\'s self-appointed guardian.',
    look: { skin: 'skin', hair: 'hairblack', style: 'messy', main: 'olive', second: 'leather', trim: 'orange', skirt: 'tunic', scarf: 'orange', gloves: 'leather', tall: 0.86, broad: 0.9 } },
  magnus: { id: 'magnus', name: 'Magnus', full: 'Magnus Holt', cls: 'fighter', level: 5, stats: s(30, 9, 6, 7, 4, 5, 0, 13), grow: s(90, 55, 35, 40, 30, 20, 10, 0), wexp: { axe: 31 }, items: [it('ironaxe', 45), it('handaxe', 20)], text: 'A ferryman without a ferry. Sings when he is afraid.',
    look: { skin: 'skintan', hair: 'hairbrown', style: 'bald', beard: 'full', main: 'teal', second: 'leather', trim: 'leather', bare: true, broad: 1.32, tall: 1.08, gloves: 'leather', skirt: 'tunic', sash: 'red' } },
  nadira: { id: 'nadira', name: 'Nadira', full: 'Nadira Sool', cls: 'duelist', level: 7, stats: s(23, 8, 14, 15, 4, 5, 3, 7), grow: s(70, 40, 55, 60, 25, 20, 25, 0), wexp: { sword: 71 }, items: [it('keensword', 20), it('ironsword', 46)], text: 'A sword for hire who reads every contract twice.',
    look: { skin: 'skindark', hair: 'hairblack', style: 'topknot', female: true, main: 'violet', second: 'cloth', trim: 'yellow', skirt: 'coat', sash: 'yellow', boots: 'leather', gloves: 'leather', tall: 1.02 } },
  lucan: { id: 'lucan', name: 'Lucan', full: 'Lucan Ferrers', cls: 'heir', level: 7, lead: false, stats: s(27, 10, 9, 8, 6, 9, 4, 9), grow: s(80, 50, 45, 40, 40, 35, 25, 0), wexp: { lance: 71 }, items: [it('steellance', 30), it('javelin', 20), it('vulnerary', 3)], text: 'Heir of House Ferrers. He ran once, and will not again.',
    look: { skin: 'skin', hair: 'hairblond', style: 'swept', main: 'blue', second: 'white', trim: 'gold', metal: 'steel', armor: 2, cape: 'blue', skirt: 'coat', boots: 'leather', gloves: 'white', tall: 1.03 } },
  signe: { id: 'signe', name: 'Signe', full: 'Signe Arvid', cls: 'gryphon', level: 7, stats: s(23, 8, 11, 13, 8, 7, 7, 6), grow: s(65, 40, 50, 55, 45, 20, 35, 0), wexp: { lance: 31 }, items: [it('slimlance', 30), it('ironlance', 45), it('vulnerary', 3)], text: 'Lost a bet, followed Lucan, and stayed because she wanted to.',
    look: { skin: 'skin', hair: 'hairsilver', style: 'short', female: true, main: 'ice', second: 'navy', trim: 'gold', metal: 'steel', armor: 1, skirt: 'tunic', boots: 'leather', gloves: 'leather', scarf: 'blue', tall: 0.98 } },
  emeric: { id: 'emeric', name: 'Emeric', full: 'Emeric Quill', cls: 'mage', level: 9, stats: s(22, 11, 9, 10, 5, 4, 9, 6), grow: s(55, 60, 45, 45, 25, 12, 40, 0), wexp: { anima: 71 }, items: [it('ember', 40), it('bolt', 35), it('vulnerary', 3)], text: 'A scholar of oaths. Talks when he is nervous, and is always nervous.',
    look: { skin: 'skin', hair: 'hairblack', style: 'long', main: 'mage', second: 'linen', trim: 'gold', skirt: 'robe', cape: 'mage', capeLen: 0.6, tall: 1.02, broad: 0.92 } },
};
/** how fast two people grow close: C, B and A at these numbers */
export const BONDS: Record<string, [number, number, number]> = {};
const bond = (a: string, b: string, at: [number, number, number] = [12, 32, 60]) => { BONDS[a < b ? `${a}+${b}` : `${b}+${a}`] = at; };
bond('tamsin', 'edda', [8, 26, 52]); bond('tamsin', 'garrick', [8, 26, 52]); bond('tamsin', 'lucan'); bond('tamsin', 'hob'); bond('tamsin', 'nadira');
bond('corbin', 'wystan', [8, 26, 52]); bond('linnet', 'finch', [8, 26, 52]); bond('hob', 'linnet'); bond('edda', 'wystan'); bond('magnus', 'hob'); bond('magnus', 'finch'); bond('nadira', 'corbin'); bond('nadira', 'emeric'); bond('lucan', 'signe', [8, 26, 52]); bond('emeric', 'linnet'); bond('signe', 'edda'); bond('garrick', 'magnus');
