/** People talking: over the map, or in a place of their own. */
import type { App } from './app.ts';
import { el, hide, quotes, show } from '../ui/dom.ts';
import { face, type Mood } from '../art/faces.ts';
export type Line = [who: string, text: string, mood?: Mood];
export async function talk(app: App, what: string | Line[], _over?: unknown) {
  if (typeof what === 'string') return;
  for (const [who, text, mood] of what) { const v = show(app.ui, el('div', 'veil clear')); v.append(el('div', 'say', el('div', 'mug big', face(who, mood)), el('p', {}, quotes(text)))); await new Promise<void>((r) => { v.addEventListener('click', () => r()); }); hide(v); }
}
