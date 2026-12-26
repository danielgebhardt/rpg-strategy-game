/** A question with two answers. */
import type { App } from '../game/app.ts';
import { button, el, hide, quotes, show } from './dom.ts';
export const ask = (app: App, text: string, yes: string, no: string): Promise<boolean> => new Promise((r) => { const veil = show(app.ui, el('div', 'veil top')), end = (v: boolean) => { hide(veil); r(v); }; veil.append(el('div', 'ask', el('p', {}, quotes(text)), el('div', 'keys', button(no, () => end(false), { id: 'no', sound: 'back' }), button(yes, () => end(true), { class: 'main', id: 'yes' })))); });
