/** Everyone's face (SPOILERS), and the pictures of them that have been painted already. */
import type { Sitter, Mood } from './portrait/index.ts';
import { portrait } from './portrait/index.ts';
import { CAST } from '../story/cast.ts';
import { BOSSES, lookOf } from '../story/looks.ts';
import { PEOPLE, villager } from '../story/people.ts';
import type { Look } from '../figure/body.ts';
export type { Mood } from './portrait/index.ts';
export const SITTERS: Record<string, Sitter> = {
  tamsin: { iris: 'green', eye: 0.3, smile: 0.4, brow: 0.3 }, garrick: { iris: 'slate', age: 3, stern: 0.6, brow: 0.8, jaw: 0.6, nose: 0.6 }, edda: { iris: 'teal', eye: 0.2, slant: 0.6, freckles: true, stern: 0.4, smile: 0.1 },
  hob: { iris: 'bark', jaw: 1.2, brow: 0.6, stern: -0.6, smile: 0.7, nose: 0.4 }, corbin: { iris: 'orange', slant: 0.8, stern: 0.6, smile: 0.9, brow: 0.5 }, wystan: { iris: 'green', lids: 0.6, stern: 0.2, smile: -0.1, gaunt: 0.3 },
  linnet: { iris: 'teal', eye: 0.4, stern: -0.6, smile: 0.5, blush: 0.8 }, finch: { iris: 'orange', age: 0.6, eye: 0.7, slant: 0.7, smile: 0.7, size: 0.93, dy: 4, chin: -0.6 }, magnus: { iris: 'teal', age: 2, jaw: 1.4, brow: 1, nose: 0.8, smile: 0.6 },
  nadira: { iris: 'yellow', slant: 1.1, lids: 0.4, stern: 0.6, lips: 0.6, smile: 0, blush: 0.2 }, lucan: { iris: 'blue', stern: 0.5, smile: -0.2, slant: 0.3, gaunt: 0.2 }, signe: { iris: 'ice', slant: 0.6, smile: 0.7, brow: 0.2, eye: 0.1 }, emeric: { iris: 'violet', lids: 0.2, stern: -0.9, gaunt: 0.8, smile: -0.2, jaw: -0.6 },
  grubb: { iris: 'bark', jaw: 1.6, brow: 1, stern: 1.2, nose: 1, age: 2, size: 1.05 }, madoc: { iris: 'yellow', jaw: 0.8, stern: 1.2, slant: 0.8, scar: 'cheek', smile: 0.8, brow: 0.7 }, rusk: { iris: 'slate', age: 2, jaw: 2, lids: 0.6, nose: 0.8, brow: 0.5, smile: -0.8, size: 1.04 },
  pomfret: { iris: 'bark', age: 2, jaw: 2, chin: -0.6, nose: 0.6, stern: 0.4, lids: 0.4, smile: -0.6 }, vole: { iris: 'crimson', age: 2, slant: 1, stern: 1, lids: 0.4, lips: 1, smile: 0.4, gaunt: 0.6, blush: 0 }, joram: { iris: 'ice', tin: true, age: 2, gaunt: 1, stern: 0.6, smile: -0.8 },
  ferrers: { iris: 'ice', tin: true, age: 3, stern: -0.8, brow: 0.8, gaunt: 0.6, smile: -1 }, bettany: { iris: 'green', age: 2, jaw: 1, stern: 0.6, brow: 1, freckles: true, smile: 0.4 }, percival: { iris: 'blue', smile: 1, brow: 0.2, chin: 1, jaw: 0.6, slant: 0.2 }, philippa: { iris: 'slate', age: 3, stern: 0.4, lids: 0.3, smile: 0.7, jaw: 0.4, lips: 0.6 },
};
const kept = new Map<string, HTMLCanvasElement>();
const who = (id: string): [Look, Sitter] => {
  if (id.startsWith('villager')) { const v = villager(id); return [v.look, v.face]; }
  if (PEOPLE[id]) return [PEOPLE[id]!.look, PEOPLE[id]!.face];
  const [side, cls, uid] = id.split(':'), L = CAST[id] ? { ...CAST[id]!.look, mount: undefined } : BOSSES[id] ?? lookOf({ id: uid ?? id, cls: cls ?? 'soldier', side: side === 'ally' ? 'ally' : side === 'player' ? 'player' : 'enemy', sworn: side === 'sworn' });
  return [L, SITTERS[id] ?? (side === 'sworn' ? { tin: true, iris: 'ice', stern: -0.4 } : {})];
};
/** somebody's picture, painted once and kept */
export function picture(id: string, mood: Mood = 'plain', life: { blink?: number; talk?: number } = {}): HTMLCanvasElement {
  const key = `${id}/${mood}/${life.blink ?? 0}/${life.talk ?? 0}`; let c = kept.get(key);
  if (c) kept.delete(key); else { const [L, s] = who(id); c = portrait(L, s, mood, life); }
  kept.set(key, c); if (kept.size > 90) kept.delete(kept.keys().next().value!); return c;
}
/** the head alone, for the small frames of cards */
export function face(id: string, mood: Mood = 'plain'): HTMLCanvasElement {
  const o = document.createElement('canvas'); o.width = o.height = 80; o.className = 'px face'; o.getContext('2d')!.drawImage(picture(id, mood), -40, -27); return o;
}
