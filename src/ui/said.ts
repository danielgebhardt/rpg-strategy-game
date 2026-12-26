/** What people have said lately, word for word, and what has happened so far in a few sentences. */
import { soFar } from '../story/recap';
import type { Game } from '../game/save';
import { sfx } from '../audio';
import { button, h, set } from './dom';
import { Win } from './window';

/** `back`: the player has been away for a while, so it opens at the story and leads on into the game */
export function openSaid(g: Game, back = false): Win {
  const w = new Win(back ? 'The story so far' : 'What was said', 'said');
  const words = () => {
    const box = h('div', 'page', g.said.length
      ? g.said.map((t) => h('div', 'once', t.map(([name, text]) => (name ? h('p', '', h('b', '', name), ' ', text) : h('p', 'told', text)))))
      : h('p', 'told', 'Nobody has said anything yet since this page was added. From now on, the last conversations are kept here.'));
    // the newest is what somebody comes for
    requestAnimationFrame(() => (box.scrollTop = box.scrollHeight));
    return box;
  };
  const story = () => {
    const c = soFar(g);
    return h('div', 'page', c.length ? c.map((q) => [h('h3', '', `Chapter ${q.n}: ${q.title}`), ...q.text.map((t) => h('p', '', t))]).flat() : h('p', 'told', 'The story has only just begun.'));
  };
  const draw = (at: 0 | 1) =>
    set(
      w.body,
      h('div', 'tabs', ['Conversations', 'The story so far'].map((n, i) => button(`tab${i === at ? ' on' : ''}`, () => (sfx('tick'), draw(i as 0 | 1)), n))),
      at ? story() : words(),
      back && h('div', 'row', button('btn main', () => w.close(), 'Go on')),
    );
  draw(back ? 1 : 0);
  if (back) (w.body.querySelector('.btn.main') as HTMLElement).focus();
  return w;
}
