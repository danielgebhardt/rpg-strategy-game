/** The country between battles: a small landscape the company walks through, with a flag at every place that is open. */
import type { App, Scene } from './app.ts';
import { MapView } from './mapview.ts';
import { LAND, open, place, PLACES, nextOf, type Place } from '../story/route.ts';
import { BATTLES, type Def } from '../story/battles.ts';
import type { Game } from './save.ts';
import { button, el } from '../ui/dom.ts';
import { sign } from '../art/icons.ts';
import { sfx } from '../audio/sfx.ts';
import { play } from '../audio/music.ts';
import { shopPage } from '../ui/pages.ts';
import { campMenu, companyPage, friendsPage, prepare, talksOpen } from '../ui/camp.ts';
import { quotes } from '../ui/dom.ts';
import { keep } from './save.ts';
import { teach } from '../ui/teach.ts';

const LANDDEF: Def = { id: 'world', no: '', name: '', place: '', rows: LAND, marks: [], foes: {}, goal: { kind: 'rout' }, goalText: '', start: {}, mood: 'day', song: 'road' };
const FLAG = ['.oooooo.', 'oaaaabbo', 'oaaaaabo', 'oaaaabo.', 'oaaaaabo', 'oaaaabbo', 'oooooo..', 'op......', 'op......', 'op......', 'op......', 'op......', 'op......', 'oo......'];
type Pick = { go: string; picked: string[] | null } | 'title';
export class Atlas implements Scene {
  view: MapView; private at: Place; private sel: Place; private walking = false; private dock = el('div', 'dock'); private bar = el('div', 'bar'); private done!: (p: Pick) => void; busyNow = false;
  constructor(private app: App, private g: Game) {
    app.haste = 1; this.view = new MapView(app.stage, LANDDEF, LAND, 22); this.at = this.sel = place(g.at);
    const L = g.co.units.find((u) => u.lead)!; this.view.sync([{ ...L, x: this.at.at[0], y: this.at.at[1], done: false }]); const p = this.view.pieces.get(L.id)!; p.keen = false;
    app.scene = this; app.ui.replaceChildren(this.bar, this.dock); this.resize(); this.view.look(...this.at.at, true); play('road');
  }
  get busy() { return this.view.busy || this.walking; }
  resize() { const wide = innerWidth > innerHeight * 1.05; this.view.pad = wide ? { top: 40, bottom: 12 } : { top: 50, bottom: 210 }; this.view.padRight = wide ? 330 : 0; this.view.settle(); }
  step(dt: number) { this.view.haste = 1; this.view.step(dt); const p = [...this.view.pieces.values()][0]; if (this.walking && p) this.view.look(p.x, p.y); }
  drag(dx: number, dy: number) { if (!this.walking) this.view.drag(dx, dy); }
  private flags() { return PLACES.filter((p) => open(p, this.g.done)); }
  tap(sx: number, sy: number) {
    if (this.walking) return; const [x, y] = this.view.tile(sx, sy); let best: Place | null = null, d = 2.4;
    for (const p of this.flags()) { const q = Math.min(Math.hypot(p.at[0] - x, p.at[1] - y), Math.hypot(p.at[0] - x, p.at[1] - 1 - y)); if (q < d) { d = q; best = p; } }
    if (best) { sfx('pick'); this.sel = best; this.view.look(...best.at); this.paint(); }
  }
  over(c: CanvasRenderingContext2D, k: number) {
    const s = this.app.stage, z = s.zoom, next = nextOf(this.g.done), t = s.time;
    for (const p of this.flags()) {
      const [px, py] = p.at, [x, y] = s.screenAt(px + 0.5, py + 0.55, this.view.field.land.height(px + 0.5, py + 0.55)), won = !p.battle || this.g.done.includes(p.battle), fresh = p === next, hop = fresh ? Math.round(Math.abs(Math.sin(t * 3)) * 3) : 0;
      const X = Math.round((x * k) / z) * z + 9 * z, Y = Math.round((y * k) / z) * z - (14 + hop) * z, C: Record<string, string> = { o: '#1b1428', p: '#d9b070', a: won ? '#7f8cb0' : p.side ? '#4fae72' : '#e0475a', b: won ? '#5d6890' : p.side ? '#2f8258' : '#a82a4b' };
      if (this.walking || p !== this.at || p === next) FLAG.forEach((r, j) => [...r].forEach((q, i) => { if (q !== '.') { const w = j < 7 ? Math.round(Math.sin(t * 4 + i * 0.7) * 0.6 * (i / 7)) : 0; c.fillStyle = C[q]!; c.fillRect(X + i * z, Y + (j + w) * z, z, z); } }));
      if (p === this.sel || fresh) { const f = Math.round(15 * k); c.font = `700 ${f}px "Alegreya Sans"`; c.textAlign = 'center'; c.lineJoin = 'round'; const ty = Math.round((y * k) / z) * z + 15 * z; c.lineWidth = 4 * k; c.strokeStyle = '#171226'; const n = quotes(p.name); c.strokeText(n, x * k, ty); c.fillStyle = p === this.sel ? '#ffe9ad' : '#f3eee0'; c.fillText(n, x * k, ty); }
    }
  }
  /** along the roads from one place to another */
  private way(a: Place, b: Place): [number, number][] {
    const k = (x: number, y: number) => y * 100 + x, from = new Map<number, number>([[k(...a.at), -1]]), q: [number, number][] = [a.at];
    for (let i = 0; i < q.length; i++) { const [x, y] = q[i]!; if (x === b.at[0] && y === b.at[1]) break; for (const [i2, j2] of [[0, 1], [0, -1], [1, 0], [-1, 0]] as const) { const u = x + i2, v = y + j2; if (':|=C'.includes(LAND[v]?.[u] ?? '#') && !from.has(k(u, v)) && !(LAND[v]![u] === 'C' && !(u === 9 && v === 6))) { from.set(k(u, v), k(x, y)); q.push([u, v]); } } }
    const out: [number, number][] = []; let c = k(...b.at); while (c >= 0 && from.has(c)) { out.unshift([c % 100, Math.floor(c / 100)]); c = from.get(c)!; } return out;
  }
  private async travel(to: Place) {
    if (to === this.at) return; this.walking = true; this.paint(); const w = this.way(this.at, to), p = [...this.view.pieces.values()][0]!; if (w.length > 1) await p.walk(w); this.at = to; this.g.at = to.id; this.walking = false; keep(this.g);
  }
  choose(): Promise<Pick> { const n = nextOf(this.g.done); void this.app.fade(0, 0.5); if (n) void this.app.wait(0.5).then(() => { this.sel = n; this.view.look(...n.at); this.paint(); return this.app.wait(0.8); }).then(() => teach(this.app, 'wear')).then(() => (this.g.done.length > 1 ? teach(this.app, 'friends') : undefined)); else this.paint(); return new Promise((r) => { this.done = r; }); }
  private end(p: Pick) { this.done(p); }
  private paint() {
    const g = this.g, p = this.sel, d = p.battle && !g.done.includes(p.battle) ? BATTLES[p.battle]! : null, shut = this.walking, talks = talksOpen(g).length;
    this.bar.replaceChildren(el('div', 'goal', el('b', {}, 'Estmark'), el('span', {}, `${g.co.gold.toLocaleString('en-US')} gold`)), button(sign('menu'), () => { if (!shut) campMenu(this.app, g, () => this.end('title')); }, { class: 'round', id: 'menu' }));
    if (shut) { this.dock.replaceChildren(); this.dock.classList.add('empty'); return; } this.dock.classList.remove('empty');
    const here = p === this.at, keys: HTMLElement[] = [];
    if (d) keys.push(button([sign('attack'), 'March'], () => void this.travel(p).then(() => { this.paint(); prepare(this.app, g, d, (picked) => this.end({ go: d.id, picked }), () => this.paint()); }), { class: 'red go', id: 'march' }));
    else if (p.goods) keys.push(button([sign('shop'), here ? 'Shop' : 'Go and shop'], () => void this.travel(p).then(() => { this.paint(); shopPage(this.app, g.co, null, p.goods!, () => { keep(g); this.paint(); }); }), { class: 'main go', id: 'shop' }));
    else if (!here) keys.push(button('Go there', () => void this.travel(p).then(() => this.paint()), { class: 'go', id: 'walk' }));
    this.dock.replaceChildren(el('div', 'card spot', el('div', 'line', el('b', 'name', quotes(d ? d.name : p.name)), el('span', 'cls', d ? d.no : 'Safe')), el('span', {}, quotes(p.text)), d ? el('div', 'line facts', el('span', {}, el('b', {}, d.goalText)), d.friendly ? el('span', {}, 'Nobody gets hurt for good') : null) : null),
      ...(keys.length ? [el('div', 'keys', ...keys)] : []), el('div', 'keys', button('Company', () => companyPage(this.app, g, () => this.paint()), { id: 'company' }), button(['Friends', talks ? el('em', 'count', talks) : null], () => friendsPage(this.app, g, () => this.paint()), { id: 'friends', class: talks ? 'pulse' : '' })));
  }
  close() { this.app.ui.replaceChildren(); this.view.dispose(); const s = this.app.stage, was = s.leave(); s.fresh(0); (s.constructor as typeof import('../gfx/stage.ts').Stage).discard(was); }
}
