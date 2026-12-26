/** What a newcomer needs to know, told once, when it first matters. Kept for all games together, so nobody is told twice. */
import type { App } from '../game/app.ts';
import { KEY } from '../name.ts';
import { settings } from '../game/settings.ts';
import { kindIcon, sign } from '../art/icons.ts';
import { button, el, hide, quotes, show, type Kid } from './dom.ts';
import { sfx } from '../audio/sfx.ts';

const swatch = (c: string, t: string) => el('span', 'swatch', el('i', c), t);
const wheel = (...k: [string, string, string][]) => k.map(([a, say, b]) => el('p', 'wheel', kindIcon(a), say, kindIcon(b)));
export const LESSONS: Record<string, { sign: string; title: string; text: () => Kid[] }> = {
  move: { sign: 'visit', title: 'Moving', text: () => [el('p', {}, 'Tap a blue tile to walk there. You can always go back, as long as nothing has been done yet.'), el('p', 'keysof', swatch('blue', 'can walk here'), swatch('red', 'can attack here')), el('p', {}, 'Tap a foe on a red tile to walk up and attack right away.')] },
  odds: { sign: 'attack', title: 'Before a fight', text: () => [el('p', {}, el('b', {}, 'Damage'), ' is what one blow takes away. ', el('b', {}, 'Hit'), ' is the chance that it lands, and ', el('b', {}, 'Crit'), ' the chance that it does three times as much.'), el('p', {}, 'Whoever is faster by 4 or more strikes twice, shown as ×2. Nothing is final until you tap the big button.')] },
  wheel: { sign: 'fight', title: 'Which weapon wins', text: () => [...wheel(['sword', 'beats', 'axe'], ['axe', 'beats', 'lance'], ['lance', 'beats', 'sword']), el('p', {}, 'The better weapon hits more often and a little harder. A green arrow in the forecast means that it\'s yours.')] },
  danger: { sign: 'danger', title: 'Danger', text: () => [el('p', {}, 'The Danger button marks every tile the foes can reach on their next turn.'), el('p', {}, 'Tap a single foe to see only where that one can go.')] },
  ground: { sign: 'visit', title: 'Good ground', text: () => [el('p', {}, 'People in a forest are harder to hit. A fort protects even better, and it heals whoever starts a turn there.'), el('p', {}, 'Tap an empty tile to see what it does.')] },
  rescue: { sign: 'rescue', title: 'Rescuing', text: () => [el('p', {}, 'Somebody strong can pick up a lighter friend and carry them out of danger.'), el('p', {}, 'Nobody can hurt the friend on the way, but the carrier is slower and clumsier until they set them down.')] },
  wear: { sign: 'attack', title: 'Weapons wear out', text: () => [el('p', {}, 'The small number beside a weapon says how many more blows it lasts.'), el('p', {}, 'Buy a new one in time, or carry a second. Shops wait on the map between the battles, and some battlefields have one, too.')] },
  friends: { sign: 'talk', title: 'Friends', text: () => [el('p', {}, 'People who end their turns side by side grow close. When a talk is ready, you find it under Friends.'), el('p', {}, 'Friends who stay within three tiles of each other fight better.')] },
};
const k = `${KEY}.taught.v1`; let told = new Set<string>();
try { told = new Set(JSON.parse(localStorage.getItem(k) ?? '[]') as string[]); } catch { /* everything is new */ }
/** forget it all, so that it's told again */
export const again = () => { told.clear(); try { localStorage.removeItem(k); } catch { /* as it is */ } };
export const untold = (id: string) => settings.lessons && !told.has(id);
export function teach(app: App, id: string): Promise<void> {
  if (!untold(id)) return Promise.resolve();
  told.add(id); try { localStorage.setItem(k, JSON.stringify([...told])); } catch { /* told again next time */ }
  const L = LESSONS[id]!; sfx('open'); app.wake();
  return new Promise((r) => {
    const veil = show(app.ui, el('div', `veil low${id === 'odds' || id === 'wheel' ? ' high' : ''}`)), end = () => { hide(veil); r(); };
    veil.append(el('div', 'ask lesson', el('h3', {}, sign(L.sign), L.title), ...L.text(), el('div', 'keys', button('Got it', end, { class: 'main', id: 'got' }))));
    for (const p of veil.querySelectorAll('p')) for (const n of p.childNodes) if (n.nodeType === 3) n.textContent = quotes(n.textContent ?? '');
  });
}
