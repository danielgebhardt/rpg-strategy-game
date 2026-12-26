/** The pages that open and close a chapter. */
import { lostSoFar } from '../game/hire';
import { BATTLES } from '../story/battles';
import { clock, type Game } from '../game/save';
import { sfx } from '../audio';
import { button, h, set } from './dom';
import { Win } from './window';

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
export async function chapterStart(root: HTMLElement, n: number, title: string) {
  const el = h('div', 'chapter', h('small', '', `Chapter ${ROMAN[n]}`), h('h1', '', title));
  root.append(el);
  sfx('bell');
  let go: () => void = () => {};
  const early = new Promise<void>((r) => (go = r));
  el.addEventListener('click', () => go());
  const key = () => go();
  window.addEventListener('keydown', key);
  await Promise.race([early, new Promise((r) => setTimeout(r, 3200))]);
  window.removeEventListener('keydown', key);
  el.classList.add('off');
  await new Promise((r) => setTimeout(r, 500));
  el.remove();
}
export async function chapterEnd(_root: HTMLElement, g: Game, n: number) {
  const bs = BATTLES.filter((b) => b.chapter === n);
  const done = bs.filter((b) => g.done[b.id]);
  const deeds = done.reduce((a, b) => a + g.done[b.id].deeds.length, 0);
  const w = new Win(`Chapter ${ROMAN[n]} is written`, 'chend', true);
  const row = (k: string, v: string) => h('div', 'cerow', h('span', '', k), h('b', '', v));
  set(
    w.body,
    row('Battles won', `${done.length} of ${bs.length}`),
    row('Deeds', `${deeds} of ${bs.length * 3}`),
    row('Lines struck out so far', String(g.strikes)),
    g.lasting ? row('Wounded for good', String(lostSoFar(g))) : null,
    row('Time', clock(g.played)),
    h('div', 'row full', button('btn main', () => w.close(), 'Go on')),
  );
  (w.body.querySelector('.btn.main') as HTMLElement).focus();
  await w.closed;
}
