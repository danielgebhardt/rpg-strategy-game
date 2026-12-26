/** People talking: a strip of parchment along the foot of the window, with whoever speaks beside it. */
import { CAST } from '../data/cast';
import type { Line } from '../rules/setup';
import { settings } from '../game/settings';
import { sfx } from '../audio';
import { button, h, set } from './dom';
import { portrait } from './portrait';
import { VOICES } from '../data/voices';

export const nameFor = (who: string, as?: string) => as ?? CAST[who]?.name ?? VOICES[who]?.name ?? '';

export class Talk {
  el = h('div', 'talk');
  private open = false;
  private go: (() => void) | null = null;
  private skipAll = false;
  /** the last talk was cut short */
  get skipped() {
    return this.skipAll;
  }
  /** ms left until all of a line is there */
  private left = 0;
  private full: () => void = () => {};
  onSpeak: (who: string) => void = () => {};
  /** everything that is said, also what is skipped */
  onSaid: (lines: [name: string, text: string][]) => void = () => {};
  /** what someone looks like by now: a promotion changes their clothes */
  look: (who: string) => string = (who) => who;

  constructor(root: HTMLElement) {
    root.append(this.el);
    this.el.addEventListener('click', () => this.next());
    window.addEventListener('keydown', (e) => {
      if (!this.open || e.repeat) return;
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.next();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.skip();
      }
    }, { capture: true });
  }
  get busy() {
    return this.open;
  }
  /** Lines that were skipped before anybody saw them: they are kept all the same. */
  heard(lines: Line[]) {
    if (lines.length) this.onSaid(lines.map((l) => [nameFor(l.who, l.as), l.text]));
  }
  next() {
    if (this.left > 0) return this.full();
    this.go?.();
  }
  skip() {
    this.skipAll = true;
    this.left = 0;
    this.go?.();
  }
  /** Shows the lines one after another. */
  async say(lines: Line[]) {
    if (!lines.length) return;
    this.heard(lines);
    this.skipAll = false;
    this.open = true;
    this.el.classList.add('on');
    document.body.classList.add('talking');
    let side = 0;
    const sides = new Map<string, number>();
    for (const l of lines) {
      if (this.skipAll) break;
      const name = nameFor(l.who, l.as);
      if (l.who && !sides.has(l.who)) sides.set(l.who, side++ % 2);
      const text = h('p', 'words');
      const face = l.who ? portrait(this.look(l.who), l.mood ?? 'plain') : null;
      set(
        this.el,
        h('div', `sheet ${l.who ? (sides.get(l.who) ? 'right' : 'left') : 'narr'}`,
          face && h('div', 'who', face),
          h('div', 'body', name && h('div', 'name', name), text),
          h('div', 'keys', button('skip', (e) => (e.stopPropagation(), this.skip()), 'Skip', h('kbd', '', 'Esc')), h('span', 'more', '▼')),
        ),
      );
      this.onSpeak(l.who);
      sfx('page');
      await new Promise<void>((done) => {
        this.go = done;
        const letters = [...l.text];
        const per = settings.text ? 1000 / settings.text : 0;
        const rest = h('span', 'rest', l.text);
        const shown = h('span');
        set(text, shown, rest);
        this.full = () => {
          this.left = 0;
          shown.textContent = l.text;
          rest.textContent = '';
          this.el.classList.add('done');
        };
        this.el.classList.remove('done');
        if (!per) return this.full();
        this.left = letters.length * per;
        let was = performance.now();
        const step = () => {
          if (this.go !== done || this.left <= 0) return;
          const now = performance.now();
          this.left -= now - was;
          was = now;
          const n = letters.length - Math.max(0, Math.ceil(this.left / per));
          shown.textContent = letters.slice(0, n).join('');
          rest.textContent = letters.slice(n).join('');
          if (this.left <= 0) this.full();
          else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }
    this.go = null;
    this.open = false;
    this.el.classList.remove('on');
    document.body.classList.remove('talking');
    set(this.el);
  }
}
