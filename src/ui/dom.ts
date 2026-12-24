/** Little helpers for building the panels. */
type Kid = Node | string | number | null | undefined | false;
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', ...kids: (Kid | Kid[])[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  put(e, ...kids);
  return e;
}
export function put(e: Element, ...kids: (Kid | Kid[])[]) {
  for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : String(k));
  return e;
}
export function set(e: Element, ...kids: (Kid | Kid[])[]) {
  e.replaceChildren();
  return put(e, ...kids);
}
export function button(cls: string, on: (ev: MouseEvent) => void, ...kids: (Kid | Kid[])[]) {
  const b = h('button', cls, ...kids);
  b.type = 'button';
  b.addEventListener('click', (ev) => {
    b.blur();
    on(ev);
  });
  return b;
}
export function img(src: string, cls = '') {
  const i = h('img', cls);
  i.src = src;
  i.draggable = false;
  i.alt = '';
  return i;
}
/** A bar: how full, and optionally how full it will be. */
export function bar(cls: string, v: number, max: number, next?: number) {
  const pc = (n: number) => `${Math.max(0, Math.min(100, (n / Math.max(1, max)) * 100))}%`;
  const b = h('div', `bar ${cls}`);
  const lo = next === undefined ? v : Math.min(v, next);
  const f = h('i', 'fill');
  f.style.width = pc(lo);
  if (next !== undefined && next !== v) {
    const g = h('i', next < v ? 'loss' : 'gain');
    g.style.left = pc(lo);
    g.style.width = pc(Math.abs(v - next));
    b.append(g);
  }
  b.append(f);
  return b;
}
