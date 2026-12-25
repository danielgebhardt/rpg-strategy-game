/** The little explanations that follow the mouse: anything with a `data-tip` has one. The first line is its title. On a phone a finger held down on the thing shows it, and lifting the finger then doesn't press anything. */
import { h, set } from './dom';

/** ms a finger has to stay down before it is reading, not tapping */
export const HOLD = 380;
const box = h('div', 'tip');
let on: Element | null = null;
export function startTips(root: HTMLElement) {
  root.append(box);
  const hide = () => {
    on = null;
    box.classList.remove('on');
  };
  const show = (t: Element, px: number, py: number, off = 22) => {
    if (t !== on) {
      on = t;
      const [a, ...rest] = t.getAttribute('data-tip')!.split('\n');
      set(box, h('b', '', a), ...rest.map((r) => h('p', r.startsWith('·') ? 'fact' : '', r.replace(/^·\s*/, ''))));
      box.classList.add('on');
    }
    const [w, q] = [box.offsetWidth, box.offsetHeight];
    const x = Math.min(innerWidth - w - 10, Math.max(10, px - w / 2));
    const up = py > innerHeight * 0.5;
    box.style.left = `${x}px`;
    box.style.top = `${up ? Math.max(8, py - q - off + 4) : Math.min(py + off, Math.max(8, innerHeight - q - 8))}px`;
  };
  const tipOf = (ev: Event) => (ev.target as Element | null)?.closest?.('[data-tip]') ?? null;
  document.addEventListener('pointermove', (ev) => {
    if (ev.pointerType === 'touch') return;
    const t = tipOf(ev);
    if (!t) return on ? hide() : undefined;
    show(t, ev.clientX, ev.clientY);
  });
  // a finger
  let wait = 0;
  let from = { x: 0, y: 0 };
  let read = false;
  document.addEventListener('pointerdown', (ev) => {
    hide();
    clearTimeout(wait);
    read = false;
    const t = ev.pointerType === 'touch' ? tipOf(ev) : null;
    if (!t) return;
    from = { x: ev.clientX, y: ev.clientY };
    wait = window.setTimeout(() => {
      read = true;
      show(t, from.x, from.y, 44);
    }, HOLD);
  });
  document.addEventListener('pointermove', (ev) => {
    if (!read && Math.hypot(ev.clientX - from.x, ev.clientY - from.y) > 10) clearTimeout(wait);
  });
  for (const n of ['pointerup', 'pointercancel'] as const)
    document.addEventListener(n, () => {
      clearTimeout(wait);
      if (read) hide();
    });
  document.addEventListener('click', (ev) => {
    if (!read) return;
    read = false;
    ev.preventDefault();
    ev.stopPropagation();
  }, true);
  document.addEventListener('keydown', hide);
}
export const tip = <T extends Element>(e: T, text: string | null | undefined): T => {
  if (text) e.setAttribute('data-tip', text);
  else e.removeAttribute('data-tip');
  return e;
};
