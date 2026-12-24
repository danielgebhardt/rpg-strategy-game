/** The little explanations that follow the mouse: anything with a `data-tip` has one. The first line is its title. */
import { h, set } from './dom';

const box = h('div', 'tip');
let on: Element | null = null;
export function startTips(root: HTMLElement) {
  root.append(box);
  const hide = () => {
    on = null;
    box.classList.remove('on');
  };
  document.addEventListener('pointermove', (ev) => {
    const t = (ev.target as Element | null)?.closest?.('[data-tip]') ?? null;
    if (!t) return on ? hide() : undefined;
    if (t !== on) {
      on = t;
      const [a, ...rest] = t.getAttribute('data-tip')!.split('\n');
      set(box, h('b', '', a), ...rest.map((r) => h('p', r.startsWith('·') ? 'fact' : '', r.replace(/^·\s*/, ''))));
      box.classList.add('on');
    }
    const [w, q] = [box.offsetWidth, box.offsetHeight];
    const x = Math.min(innerWidth - w - 10, Math.max(10, ev.clientX - w / 2));
    const up = ev.clientY > innerHeight * 0.5;
    box.style.left = `${x}px`;
    box.style.top = `${up ? Math.max(8, ev.clientY - q - 18) : ev.clientY + 22}px`;
  });
  document.addEventListener('pointerdown', hide);
  document.addEventListener('keydown', hide);
}
export const tip = <T extends Element>(e: T, text: string | null | undefined): T => {
  if (text) e.setAttribute('data-tip', text);
  else e.removeAttribute('data-tip');
  return e;
};
