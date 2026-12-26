/** Small helpers for the panels, which are ordinary HTML above the picture. */
import { sfx, type Sound } from '../audio/sfx.ts';
export type Kid = Node | string | number | null | undefined | false;
type Props = Record<string, unknown> & { class?: string; on?: (e: MouseEvent) => void };
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, p: Props | string = {}, ...kids: (Kid | Kid[])[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag), q: Props = typeof p === 'string' ? { class: p } : p;
  for (const [k, v] of Object.entries(q)) {
    if (v === undefined || v === false || v === null) continue;
    if (k === 'class') e.className = String(v); else if (k === 'on') e.addEventListener('click', v as EventListener); else if (k === 'style') e.style.cssText = String(v); else if (k === 'html') e.innerHTML = String(v); else e.setAttribute(k, v === true ? '' : String(v));
  }
  add(e, ...kids); return e;
}
export function add(e: Element, ...kids: (Kid | Kid[])[]) { for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : String(k)); return e; }
/** a button that says what happens and makes a sound; `off` = grey, but it still answers a tap, so that it can say why not */
export const button = (label: Kid | Kid[], on: () => void, o: { class?: string; off?: boolean; id?: string; sound?: Sound } = {}) => {
  const b = el('button', { class: `btn ${o.class ?? ''}`, id: o.id, type: 'button', 'aria-disabled': o.off ? 'true' : undefined }, label as Kid);
  b.addEventListener('click', (e) => { e.stopPropagation(); sfx(o.off ? 'warn' : o.sound ?? 'tap'); on(); });
  return b;
};
/** puts something on the screen; coming and going take a moment */
export function show<T extends HTMLElement>(parent: Element, e: T): T { parent.append(e); void e.offsetWidth; e.classList.add('in'); return e; }
export function hide(e: HTMLElement | null | undefined, now = false) { if (!e) return; e.classList.remove('in'); e.classList.add('out'); e.style.pointerEvents = 'none'; if (now) e.remove(); else setTimeout(() => e.remove(), 220); }
/** the straight quotes of a text as real ones */
export const quotes = (s: string) => s.replace(/(^|[\s([])"/g, '$1\u201c').replace(/"/g, '\u201d').replace(/(^|[\s([\u201c])'/g, '$1\u2018').replace(/'/g, '\u2019').replace(/\.\.\./g, '\u2026');
