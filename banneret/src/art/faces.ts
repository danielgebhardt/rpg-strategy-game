/** Everyone's face (SPOILERS), and the pictures of them that have been painted already. */
import type { Sitter, Mood } from './portrait/index.ts';
import { portrait } from './portrait/index.ts';
import { CAST } from '../story/cast.ts';
import { BOSSES, lookOf } from '../story/looks.ts';
import { PEOPLE, villager } from '../story/people.ts';
import type { Look } from '../figure/body.ts';
export type { Mood } from './portrait/index.ts';
export const SITTERS: Record<string, Sitter> = {
  tamsin: { skull: { top: 0.3, cheek: 0.2, low: -0.5, long: -0.3 }, beak: 'straight', iris: 'green', eye: 0.3, smile: 0.4, brow: 0.3 }, garrick: { skull: { top: -0.3, cheek: 0.4, low: 0.7, long: 0.7, high: 0.2 }, beak: 'hook', neck: 0.6, iris: 'slate', age: 3, stern: 0.6, brow: 0.8, jaw: 0.6, nose: 0.6 }, edda: { skull: { top: -0.3, cheek: -0.3, low: -0.4, long: 0.6 }, beak: 'straight', iris: 'teal', eye: 0.2, slant: 0.6, freckles: true, stern: 0.4, smile: 0.1 },
  hob: { skull: { top: 0.2, cheek: 0.9, low: 1.3, long: 0.1, high: -0.4 }, beak: 'broad', neck: 1.4, iris: 'bark', jaw: 1.2, brow: 0.6, stern: -0.6, smile: 0.7, nose: 0.4 }, corbin: { skull: { top: 0.1, cheek: 0.1, low: -0.1, long: 0.1 }, beak: 'snub', apart: 0.3, iris: 'orange', slant: 0.8, stern: 0.6, smile: 0.9, brow: 0.5 }, wystan: { skull: { top: -0.6, cheek: -0.7, low: -0.5, long: 0.9, high: 0.2 }, beak: 'hook', nose: 0.2, iris: 'green', lids: 0.6, stern: 0.2, smile: -0.1, gaunt: 0.3 },
  linnet: { skull: { top: 0.5, cheek: 0.7, low: -0.1, long: -0.7 }, beak: 'snub', apart: 0.5, iris: 'teal', eye: 0.4, stern: -0.6, smile: 0.5, blush: 0.8 }, finch: { skull: { top: 0.7, cheek: 0.6, low: -0.7, long: -0.9, high: 0.3 }, beak: 'snub', neck: -0.5, iris: 'orange', age: 0.6, eye: 0.7, slant: 0.7, smile: 0.7, size: 0.93, dy: 4, chin: -0.6 }, magnus: { skull: { top: -0.2, cheek: 0.8, low: 1.5, long: 0.5, high: -0.2 }, beak: 'broken', neck: 2, iris: 'teal', age: 2, jaw: 1.4, brow: 1, nose: 0.8, smile: 0.6 },
  nadira: { skull: { top: 0, cheek: 0.3, low: -0.7, long: 0.5, high: 0.2 }, beak: 'broad', iris: 'yellow', slant: 1.1, lids: 0.4, stern: 0.6, lips: 0.6, smile: 0, blush: 0.2 }, lucan: { skull: { top: 0, cheek: -0.3, low: 0.1, long: 0.4 }, iris: 'blue', stern: 0.5, smile: -0.2, slant: 0.3, gaunt: 0.2 }, signe: { skull: { top: 0.1, cheek: 0.4, low: 0.1, long: 0 }, beak: 'straight', nose: 0.5, neck: 0.4, iris: 'ice', slant: 0.6, smile: 0.7, brow: 0.2, eye: 0.1 }, emeric: { skull: { top: 0.1, cheek: -0.8, low: -1, long: 1, high: 0.5 }, nose: 0.6, iris: 'violet', lids: 0.2, stern: -0.9, gaunt: 0.8, smile: -0.2, jaw: -0.6 },
  grubb: { skull: { top: -0.4, cheek: 1, low: 1.8, long: 0.1, high: -0.7 }, beak: 'broken', neck: 2.4, iris: 'bark', jaw: 1.6, brow: 1, stern: 1.2, nose: 1, age: 2, size: 1.05 }, madoc: { skull: { top: 0, cheek: 0.4, low: 0.3, long: 0.6 }, beak: 'hook', neck: 1, iris: 'yellow', jaw: 0.8, stern: 1.2, slant: 0.8, scar: 'cheek', smile: 0.8, brow: 0.7 }, rusk: { skull: { top: 0, cheek: 1.2, low: 2, long: 0.2, high: 0.3 }, beak: 'broad', neck: 2.4, iris: 'slate', age: 2, jaw: 2, lids: 0.6, nose: 0.8, brow: 0.5, smile: -0.8, size: 1.04 },
  pomfret: { skull: { top: 0.2, cheek: 1.5, low: 1.7, long: -0.5, high: -0.3 }, beak: 'snub', neck: 1.8, blush: 0.8, iris: 'bark', age: 2, jaw: 2, chin: -0.6, nose: 0.6, stern: 0.4, lids: 0.4, smile: -0.6 }, vole: { skull: { top: -0.2, cheek: 0.1, low: -0.9, long: 0.7, high: 0.2 }, beak: 'hook', iris: 'crimson', age: 2, slant: 1, stern: 1, lids: 0.4, lips: 1, smile: 0.4, gaunt: 0.6, blush: 0 }, joram: { skull: { top: -0.3, cheek: -0.1, low: 0.2, long: 1, high: 0.1 }, beak: 'broad', nose: 0.6, iris: 'ice', tin: true, age: 2, gaunt: 1, stern: 0.6, smile: -0.8 },
  ferrers: { skull: { top: -0.2, cheek: 0, low: 0.4, long: 0.8 }, nose: 0.7, iris: 'ice', tin: true, age: 3, stern: -0.8, brow: 0.8, gaunt: 0.6, smile: -1 }, bettany: { skull: { top: 0.1, cheek: 1, low: 0.9, long: -0.2 }, beak: 'snub', neck: 1, iris: 'green', age: 2, jaw: 1, stern: 0.6, brow: 1, freckles: true, smile: 0.4 }, percival: { skull: { top: 0, cheek: 0.1, low: 0.9, long: 0.6 }, neck: 0.6, iris: 'blue', smile: 1, brow: 0.2, chin: 1, jaw: 0.6, slant: 0.2 }, philippa: { skull: { top: 0, cheek: 0.5, low: 0, long: 0.2 }, nose: 0.4, iris: 'slate', age: 3, stern: 0.4, lids: 0.3, smile: 0.7, jaw: 0.4, lips: 0.6 },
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
