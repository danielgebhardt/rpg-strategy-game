/** A page laid over everything: the menu, the ledger, results, the shop. Escape and the cross close it (unless it has to be answered). */
import { button, h } from './dom';

const open: Win[] = [];
export class Win {
  back = h('div', 'shade');
  el: HTMLElement;
  body = h('div', 'wbody');
  private done!: () => void;
  closed: Promise<void>;
  constructor(title: string | null, cls = '', private must = false) {
    this.el = h('div', `win ${cls}`, title !== null && h('div', 'wtitle', h('h2', '', title), !must && button('x', () => this.close(), '✕')), this.body);
    this.back.append(this.el);
    if (!must) this.back.addEventListener('pointerdown', (e) => e.target === this.back && this.close());
    document.getElementById('ui')!.append(this.back);
    this.closed = new Promise((r) => (this.done = r));
    open.push(this);
    requestAnimationFrame(() => this.back.classList.add('on'));
  }
  close() {
    const i = open.indexOf(this);
    if (i < 0) return;
    open.splice(i, 1);
    this.back.remove();
    this.done();
  }
  /** Escape was pressed: true if there was a window for it. */
  static escape(): boolean {
    const w = open.at(-1);
    if (!w) return false;
    if (!w.must) w.close();
    return true;
  }
  static get any() {
    return open.length > 0;
  }
  static closeAll() {
    for (const w of [...open]) w.close();
  }
}
/** A question with a few answers. Resolves to the number of the answer. */
export function ask(title: string, text: string | Node, answers: string[], must = false): Promise<number> {
  return new Promise((r) => {
    const w = new Win(title, 'ask', must);
    let got = -1;
    w.body.append(typeof text === 'string' ? h('p', '', text) : text, h('div', 'row', answers.map((a, i) => button(i === 0 ? 'btn main' : 'btn', () => ((got = i), w.close()), a))));
    (w.body.querySelector('.btn.main') as HTMLElement).focus();
    void w.closed.then(() => r(got));
  });
}
