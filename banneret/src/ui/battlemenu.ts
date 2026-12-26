/** The menu during a battle: how it stands, who is here, settings, leaving. */
import type { Fight } from '../game/fight.ts';
import { button, el } from './dom.ts';
import { sheet } from './pages.ts';
import { ask } from './ask.ts';
import { settingsList } from './settings.ts';
import { unitCard, unitPage } from './cards.ts';
import { sfx } from '../audio/sfx.ts';
export function battleMenu(f: Fight) {
  const b = f.b, d = f.def, alive = (s: string) => b.units.filter((u) => u.side === s && u.hp > 0), body = el('div', 'bmenu');
  const team = el('div', 'list cards', ...alive('player').map((u) => { const c = unitCard(u); c.classList.toggle('spent', u.done); c.addEventListener('click', () => { sfx('open'); f.page(unitPage(b, u)); }); return c; }));
  body.append(el('div', 'goalbox', el('b', {}, d.goalText), el('span', {}, d.how ?? ''), el('span', {}, 'Lost if Tamsin falls.')),
    el('div', 'tally', el('span', {}, el('b', {}, b.turn), 'turn'), el('span', 'p', el('b', {}, alive('player').length), 'yours'), alive('ally').length ? el('span', 'a', el('b', {}, alive('ally').length), 'allies') : '', el('span', 'e', el('b', {}, alive('enemy').length), 'foes'), el('span', {}, el('b', {}, b.gold.toLocaleString('en-US')), 'gold')),
    el('h3', {}, 'Your people'), team, el('h3', {}, 'Settings'), settingsList(),
    el('div', 'keys', button('Start over', () => void ask(f.app, 'Begin this battle again from the start?', 'Start over', 'Go on').then((ok) => { if (ok) { page.close(); f.leave('again'); } }), { id: 'again' }), button('Save and leave', () => { page.close(); f.leave('title'); }, { id: 'leave' })));
  const page = sheet(f.app, d.name, body, () => {});
}
