/** A battle as it is played: what a tap does, what is lit, whose turn it is. The rules are in rules/, the picture in mapview.ts. */
import type { App, Scene } from './app.ts';
import { HEIGHT, MapView, type Tint } from './mapview.ts';
import { button, el, hide, quotes, show, type Kid } from '../ui/dom.ts';
import { act, faceOf, forecastCard, groundCard, itemRow, unitCard, unitPage, weaponFacts } from '../ui/cards.ts';
import { itemIcon, sign } from '../art/icons.ts';
import { sfx } from '../audio/sfx.ts';
import { play } from '../audio/music.ts';
import { BATTLES, type Def, type Gift } from '../story/battles.ts';
import * as R from '../rules/battle.ts';
import { think, threat, type Order } from '../rules/ai.ts';
import { arrivals, carried, places, start, type Company } from '../rules/setup.ts';
import type { Battle, Carried, Unit } from '../rules/types.ts';
import { CAST } from '../story/cast.ts';
import { settings } from './settings.ts';
import { clearArenas, duel } from './duel.ts';
import { DZ } from '../gfx/stage.ts';
import { Fx } from './fx.ts';
import { talk } from './talk.ts';
import { teach } from '../ui/teach.ts';
import { gained, levelUp, notice } from '../ui/notes.ts';
import { itemsPage, shopPage, tradePage } from '../ui/pages.ts';

type State = 'busy' | 'idle' | 'picked' | 'menu' | 'aim' | 'place' | 'drop';
export type Outcome = { won: boolean; b: Battle };
type Plan = { u: Unit; reach: R.Reach; from: [number, number]; spent: number; canto: boolean; foes: Set<string>; friends: Set<string> };

export class Fight implements Scene {
  view: MapView; fx: Fx; def: Def; state: State = 'busy'; danger = false;
  private dock = el('div', 'dock'); private bar = el('div', 'bar'); private plan: Plan | null = null; private aim: { d: Unit; w: Carried; kind: 'attack' | 'staff' | 'steal'; list: Unit[] } | null = null; private watched: string | null = null;
  private left = false; private hurry = false; private quoted = new Set<string>();
  constructor(public app: App, public b: Battle, public co: Company, private done: (o: Outcome) => void, private keep: (b: Battle | null) => void) {
    this.def = BATTLES[b.id]!; app.stage.fade = 1; app.haste = 1;
    this.view = new MapView(app.stage, this.def, b.rows); this.view.sync(b.units); this.fx = new Fx(app.stage);
    app.scene = this; app.ui.replaceChildren(this.bar, this.dock); this.resize(); this.top();
    const s = b.units.find((u) => u.lead) ?? b.units[0]!; this.view.look(s.x, s.y, true);
    const press = (on: boolean) => () => { this.hurry = on && this.state === 'busy' && this.b.phase !== 'player'; };
    app.top.onpointerdown = press(true); app.top.onpointerup = app.top.onpointercancel = press(false);
  }

  // ------------------------------------------------------------------ the frame of the screen
  get busy() { return this.view.busy || this.fx.busy || this.state === 'busy'; }
  step(dt: number) {
    if (this.away) return;
    this.app.haste = this.hurry ? 3 : 1; this.view.haste = (this.hurry ? 3 : 1) * settings.speed; this.view.step(dt); this.fx.step(dt * this.view.haste);
    if (this.trail) this.view.follow(this.trail);
    // chimneys smoke a little, one after the other
    const S = this.view.field.smoke; this.puff -= dt; if (S.length && this.puff < 0) { this.puff = Math.max(0.12, 1.1 / S.length); const [x, y, z] = S[Math.floor(Math.random() * S.length)]!; this.fx.wisp([x, y + 0.06, z / DZ], this.view.field.g.at(Math.floor(x), Math.floor(z / DZ)) === 'r' || this.b.rows[Math.floor(z / DZ) + 1]?.[Math.floor(x)] === 'r'); }
  }
  private puff = 0;
  private trail: string | null = null; private away = false;
  resize() { const wide = innerWidth > innerHeight * 1.05; this.view.pad = wide ? { top: 44, bottom: 12 } : { top: 54, bottom: 128 }; this.view.padRight = wide ? 300 : 0; this.view.settle(); }
  pinch(_n: number, x: number, y: number) { const [tx, ty] = this.app.stage.tileAt(x, y); this.view.look(tx - 0.5, ty - 0.5, true); }
  drag(dx: number, dy: number) { if (!this.away && this.state !== 'busy') this.view.drag(dx, dy); }
  /** health under people, and signs over them */
  over(c: CanvasRenderingContext2D, k: number) {
    if (this.away) return;
    const s = this.app.stage, z = s.zoom, T = Math.floor(s.time * 2.2) % 2;
    for (const p of this.view.pieces.values()) {
      const u = p.u; if (p.hidden || u.hp <= 0 || p.fade) continue;
      const g = this.view.field.land.height(p.x + 0.5, p.y + 0.7) + this.view.deck(p.x, p.y), [x, y] = s.screenAt(p.x + 0.5, p.y + 0.7, g), X = Math.round((x * k) / z) * z, Y = Math.round((y * k) / z) * z;
      const shown = u.hp < u.stats.hp || this.state === 'aim' || this.watched === u.id;
      if (shown && !p.moving) { const w = 20 * z, h = 2 * z, x0 = X - w / 2, y0 = Y + 4 * z, f = Math.max(z, Math.round((u.hp / u.stats.hp) * 20) * z); c.fillStyle = 'rgba(14,10,24,.92)'; c.fillRect(x0 - z, y0 - z, w + 2 * z, h + 2 * z); c.fillStyle = '#3a3050'; c.fillRect(x0, y0, w, h); c.fillStyle = u.hp / u.stats.hp <= 0.34 ? '#ff6a55' : u.side === 'enemy' ? '#f0846a' : u.side === 'ally' ? '#8fe08a' : '#7fd0ff'; c.fillRect(x0, y0, f, h); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x0, y0, f, z); }
      const top = Y - Math.round(HEIGHT * 32 * 0.86) * z - (p.flies ? 12 * z : 0);
      const badge = (bg: string, fg: string, art: string[], dx = 0, dy = 0) => { const w = art[0]!.length, x0 = X + (dx - Math.floor(w / 2)) * z, y0 = top + dy * z; for (let j = 0; j < art.length; j++) for (let i = 0; i < w; i++) { const q = art[j]![i]; if (q === ' ' || !q) continue; c.fillStyle = q === '#' ? fg : bg; c.fillRect(x0 + i * z, y0 + j * z, z, z); } };
      if (u.boss) badge('#2a1020', '#ffd864', ['.........', '.#..#..#.', '.##.#.##.', '.#######.', '.#######.', '.........'], 0, -11);
      else if (u.side === 'enemy' && u.items.some((i) => i.drop)) badge('#2a1020', '#ffe08a', ['.....', '.###.', '..#..', '.....'], 8, 2);
      if (u.carries) badge('#14203a', '#9fe0ff', ['.......', '.#...#.', '.##.##.', '..###..', '...#...', '.......'], 9, 4);
      if (u.status?.length) badge('#2b1440', '#d79bff', ['.....', '.#.#.', '..#..', '.#.#.', '.....'], -9, 4);
      if (this.talkTo.has(u.id)) badge('#fff6dc', '#3a2436', ['.........', '...#.#.#.', '.........', '  ..     '], 0, -6 - T);
    }
    this.fx.over(c, k);
  }
  private talkTo = new Set<string>();
  private top() {
    const b = this.b, g = b.goal, t = g.kind === 'hold' ? `Turn ${Math.min(b.turn, g.turns)} of ${g.turns}` : `Turn ${b.turn}`;
    this.bar.replaceChildren(el('div', 'goal', el('b', {}, t), el('span', {}, this.def.goalText)), button(sign('menu'), () => this.menu(), { class: 'round', id: 'menu' }));
  }
  private panel(...kids: (Kid | Kid[])[]) { this.dock.replaceChildren(); this.dock.className = 'dock'; for (const k of kids.flat()) if (k) this.dock.append(k as Node); this.dock.classList.toggle('empty', !this.dock.childNodes.length); }

  // ------------------------------------------------------------------ light on the tiles
  private lit = new Map<number, Tint>();
  private light(tiles: Map<number, Tint> = this.lit) { this.lit = tiles; const soft = this.danger ? this.threats() : undefined; this.view.light(tiles, soft); this.app.wake(); }
  private threats() { const s = new Set<number>(); for (const u of this.b.units) if (u.side === 'enemy' && u.hp > 0) for (const k of threat(this.b, u)) s.add(k); return s; }
  toggleDanger() { this.danger = !this.danger; this.light(); if (this.state === 'idle') this.idle(); }
  private around(x: number, y: number, r: [number, number], f: (k: number, x: number, y: number) => void) { for (let dx = -r[1]; dx <= r[1]; dx++) for (let dy = -(r[1] - Math.abs(dx)); dy <= r[1] - Math.abs(dx); dy++) if (Math.abs(dx) + Math.abs(dy) >= r[0] && R.inside(this.b, x + dx, y + dy)) f(R.key(this.b, x + dx, y + dy), x + dx, y + dy); }

  // ------------------------------------------------------------------ the story of a battle
  async run(fresh: boolean) {
    const b = this.b, d = this.def, L = b.units.find((u) => u.lead)!;
    play(d.song);
    if (fresh) {
      this.panel(); this.view.look(L.x, L.y, true);
      const card = show(this.app.ui, el('div', 'chapter', el('span', {}, d.no), el('h1', {}, d.name), el('i', {}), el('p', {}, d.goalText)));
      await this.app.wait(0.3); void this.app.fade(0, 0.9); await this.app.wait(1.9); hide(card); await this.app.wait(0.25);
      if (d.opening) await talk(this.app, d.opening, this);
      // where the foe is, once, before anybody has to decide
      const boss = b.units.find((u) => u.boss && u.hp > 0); if (boss) { await this.view.show(boss.x, boss.y); await this.app.wait(0.7); await this.view.show(L.x, L.y); }
      await this.placing();
      await this.phase('player');
    } else { await this.app.fade(0, 0.5); if (b.phase === 'player') this.idle(); else await this.others(); }
  }
  /** before the first turn: who stands where */
  private placing(): Promise<void> {
    const { free } = places(this.def), own = this.b.units.filter((u) => u.side === 'player'), spots = free.filter(([x, y]) => R.terrain(this.b, x, y).cost.foot < 99), can = new Set(spots.map(([x, y]) => R.key(this.b, x, y)));
    const movable = own.filter((u) => can.has(R.key(this.b, u.x, u.y)));
    if (movable.length < 2) return Promise.resolve();
    return new Promise((ready) => {
      let first: Unit | null = null; this.state = 'place';
      const paint = () => this.light(new Map(spots.map(([x, y]) => [R.key(this.b, x, y), 'place'] as [number, Tint])));
      const note = () => this.panel(el('div', 'card tip', el('b', 'name', 'Places'), el('span', {}, first ? `Tap where ${first.name} should stand.` : 'Tap two people or places to swap them.')), el('div', 'keys', button([sign('danger'), 'Danger'], () => { this.toggleDanger(); paint(); note(); }, { class: this.danger ? 'on' : '' }), button([sign('fight'), 'Begin'], () => { this.placeTap = null; this.view.unpoint(); this.light(new Map()); this.panel(); ready(); }, { class: 'main', id: 'begin' })));
      this.placeTap = (x, y) => {
        const k = R.key(this.b, x, y), u = R.unitAt(this.b, x, y);
        if (first) { if (can.has(k) && (u || !u) && !(u && u === first)) { const a = first; if (u) { u.x = a.x; u.y = a.y; } a.x = x; a.y = y; sfx('pick'); this.view.sync(this.b.units); } this.view.pieces.get(first.id)!.keen = false; first = null; this.view.unpoint(); note(); return; }
        if (u && u.side === 'player' && can.has(k)) { first = u; this.view.pieces.get(u.id)!.keen = true; this.view.point(x, y); sfx('pick'); note(); }
        else if (u) { this.panel(unitCard(u), el('div', 'keys', button([sign('fight'), 'Begin'], () => { this.placeTap = null; this.light(new Map()); this.panel(); ready(); }, { class: 'main' }))); this.reachOf(u); }
        else { paint(); note(); }
      };
      paint(); note();
    });
  }
  private placeTap: ((x: number, y: number) => void) | null = null;

  /** a side's turn begins */
  private async phase(side: 'player' | 'enemy' | 'ally'): Promise<void> {
    const b = this.b; this.state = 'busy'; this.panel(); this.light(new Map()); this.view.unpoint(); this.top();
    if (side !== 'player' && !b.units.some((u) => u.side === side && u.hp > 0) && side === 'ally') return this.phase('player');
    const news = R.begin(b, side); this.view.sync(b.units);
    if (side === 'player') { const L = b.units.find((u) => u.lead)!; play(this.def.song); void this.view.show(L.x, L.y); }
    const name = { player: 'Your turn', enemy: this.def.friendly ? 'Their turn' : 'Enemy turn', ally: 'Allies' }[side];
    const flag = show(this.app.ui, el('div', `phase ${side}`, el('i', {}), el('b', {}, name), el('i', {}))); sfx('turn'); await this.app.wait(0.95 / settings.speed); hide(flag);
    for (const n of news) { const u = R.byId(b, n.id)!; await this.view.show(u.x, u.y); if (n.heal) this.fx.heal(this.at(u)), sfx('heal'); this.fx.number(this.at(u), String(n.heal ?? n.hurt), n.heal ? 'heal' : 'hurt'); await this.app.wait(0.55); }
    if (side === 'player') {
      for (const a of arrivals(b, 'player', this.co)) { await this.arrive(a); }
      this.keep(b); if (b.turn === 2) await teach(this.app, 'danger'); else if (b.turn === 3) await teach(this.app, 'ground');
      this.idle();
    } else { for (const a of side === 'enemy' ? arrivals(b, 'enemy') : []) await this.arrive(a); await this.others(); }
  }
  private async arrive(a: { units: Unit[]; note?: string; scene?: string }) {
    if (!a.units.length) return;
    const [u] = a.units; await this.view.show(u!.x, u!.y);
    if (a.note) await notice(this.app, a.note);
    this.view.sync(this.b.units);
    for (const v of a.units) { const p = this.view.pieces.get(v.id)!; p.fade = 0.5; void this.app.tween(0.45, (k) => { p.fade = 0.5 * (1 - k); }); }
    sfx('join'); await this.app.wait(0.6);
    if (a.scene) await talk(this.app, a.scene, this);
  }
  /** everybody who isn't led by the player, one after the other */
  private async others() {
    const b = this.b, side = b.phase; if (side === 'player') return;
    if (side === 'enemy') play(this.def.foeSong ?? (this.def.friendly ? this.def.song : 'foe'));
    const tip = show(this.app.ui, el('div', 'hurry', 'Hold a finger down to speed this up'));
    for (const u of [...b.units]) {
      if (u.side !== side || u.hp <= 0 || u.done || u.carriedBy) continue;
      await this.carry(u, think(b, u)); u.done = true;
      if (await this.check()) { hide(tip); return; }
    }
    hide(tip); this.hurry = false;
    if (side === 'enemy') { if (b.units.some((u) => u.side === 'ally' && u.hp > 0)) return this.phase('ally'); }
    b.turn++; if (await this.check()) return;
    await this.phase('player');
  }
  private async carry(u: Unit, o: Order) {
    const b = this.b, p = this.view.pieces.get(u.id)!, end = o.path[o.path.length - 1]!, still = o.path.length < 2 && o.act.kind === 'wait'; if (still) return;
    await this.view.show(u.x, u.y, ...end);
    if (o.path.length > 1) { p.keen = true; await this.app.wait(0.12 / settings.speed); await this.go(u, o.path); p.keen = false; }
    const A = o.act;
    if (A.kind === 'attack') await this.strike(u, u.items.find((c) => c === A.weapon) ?? u.items[0]!, R.byId(b, A.target)!);
    else if (A.kind === 'staff') await this.mend(u, A.staff, R.byId(b, A.target)!);
    else if (A.kind === 'raze') { b.flags[`seen:${A.x},${A.y}`] = true; b.flags.razed = true; this.fx.fire(this.spot(A.x, A.y)); sfx('burn'); await this.app.wait(0.5); R.setLetter(b, A.x, A.y, 'r'); this.view.field.change(b.rows); await notice(this.app, 'A village has been burned down.'); }
    else if (A.kind === 'loot') { b.flags[`seen:${A.x},${A.y}`] = true; const got = this.def.chests?.[`${A.x},${A.y}`]; if (got && u.items.length < 5) u.items.push({ ...carried(got), drop: true }); R.setLetter(b, A.x, A.y, 'x'); sfx('chest'); this.view.field.change(b.rows); await notice(this.app, `${u.name} has emptied a chest.`); }
    else if (A.kind === 'leave') { await this.vanish(u); u.hp = 0; this.view.sync(b.units); await notice(this.app, `${u.name} got away.`); }
    else await this.app.wait(0.08);
  }
  private async go(u: Unit, way: [number, number][]) {
    const end = way[way.length - 1]!; this.trail = u.id; await this.view.pieces.get(u.id)!.walk(way); this.trail = null; u.x = end[0]; u.y = end[1];
    if (u.carries) { const c = R.byId(this.b, u.carries)!; c.x = u.x; c.y = u.y; }
  }
  private spot(x: number, y: number): [number, number, number] { const h = this.view.field.land.height(x + 0.5, y + 0.6); return [x + 0.5, h, (y + 0.6)]; }
  private at(u: Unit) { const p = this.view.pieces.get(u.id); return p ? ([p.x + 0.5, this.view.field.land.height(p.x + 0.5, p.y + 0.7) + this.view.deck(p.x, p.y) + (p.flies ? 0.34 : 0), p.y + 0.7] as [number, number, number]) : this.spot(u.x, u.y); }

  // ------------------------------------------------------------------ fighting
  private async strike(a: Unit, w: Carried, d: Unit) {
    const b = this.b, q = this.def.quotes ?? {}, great = [a, d].some((u) => u.boss); if (great) play('boss'); this.view.unpoint(); this.light(new Map());
    for (const u of [a, d]) if (u.boss && q[u.id]?.fight && !this.quoted.has(u.id)) { this.quoted.add(u.id); await talk(this.app, [[u.id, q[u.id]!.fight!]], this); }
    const A = structuredClone(a), D = structuredClone(d), odds = R.forecast(b, a, w, d), pa = this.view.pieces.get(a.id)!, pd = this.view.pieces.get(d.id)!;
    pa.turnTo(d.x, d.y); if (!pd.rides) pd.turnTo(a.x, a.y);
    const f = R.fight(b, a, w, d); this.keep(null);
    if (settings.scenes) {
      this.away = true; this.bar.classList.add('gone'); this.dock.classList.add('gone');
      await duel(this.app, this, { a: A, d: D, f, odds, ground: [R.letter(b, a.x, a.y), R.letter(b, d.x, d.y)] });
      this.away = false; this.bar.classList.remove('gone'); this.dock.classList.remove('gone');
    } else await this.quick(a, d, f);
    for (const id of f.dead) { const u = R.byId(b, id)!; await this.last(u); }
    this.view.sync(b.units); pa.rest(); pd.rest();
    for (const e of f.exp) { const u = R.byId(b, e.id)!; await gained(this.app, u, e.n, f.ups.find((x) => x.id === e.id)); const up = f.ups.find((x) => x.id === e.id); if (up) await levelUp(this.app, u, up); }
    for (const r of f.ranks) if (R.byId(b, r.id)!.side === 'player') await notice(this.app, `${R.byId(b, r.id)!.name} reached rank ${r.rank} with ${{ sword: 'swords', lance: 'lances', axe: 'axes', bow: 'bows', anima: 'the elements', light: 'light', dark: 'the dark', staff: 'staves' }[r.kind]}.`);
    for (const x of f.blows) if (x.broke) { const u = x.by === 'a' ? a : d; if (u.side === 'player') await notice(this.app, `${u.name}'s ${x.broke} broke.`); }
    if (great && !R.verdict(b)) play(b.phase === 'enemy' && !this.def.friendly ? this.def.foeSong ?? 'foe' : this.def.song);
    if (f.drop) await notice(this.app, [itemIcon(f.drop.item), `${R.byId(b, f.drop.to)!.name} got ${an(R.item(f.drop.item).name)}.`]);
  }
  /** last words, and gone */
  private async last(u: Unit) {
    const q = this.def.quotes?.[u.id]?.dies, own = u.side === 'player' ? (this.b.casual || this.def.friendly ? CAST[u.id]?.hurts : CAST[u.id]?.dies ?? CAST[u.id]?.hurts) : undefined;
    if (q) await talk(this.app, [[u.id, q]], this); else if (own) await talk(this.app, [[u.id, own ?? '', 'sad']], this);
    await this.vanish(u);
  }
  private async vanish(u: Unit) { const p = this.view.pieces.get(u.id); if (!p) return; sfx('fall'); p.fade = 0.7; await this.app.tween(0.6, (k) => { p.fade = 0.7 * (1 - k) + 0.01; }); p.hidden = true; p.fade = 0; this.view.sync(this.b.units.filter((v) => v !== u || v.hp > 0)); }
  /** a fight shown on the map itself */
  private async quick(a: Unit, d: Unit, f: R.Fight) {
    const pa = this.view.pieces.get(a.id)!, pd = this.view.pieces.get(d.id)!, hp = { a: f.hpA0, d: f.hpD0 }, end = { a: a.hp, d: d.hp }; a.hp = hp.a; d.hp = hp.d; this.watched = null;
    for (const x of f.blows) {
      const [p, q, v] = x.by === 'a' ? [pa, pd, d] : [pd, pa, a], dx = Math.sign(q.x - p.x), dy = Math.sign(q.y - p.y), w = x.by === 'a' ? f.wa : f.wd, far = f.far, magic = w && R.item(w).magic;
      await this.app.tween(0.14 / settings.speed, (k) => p.nudge.set(-dx * 0.12 * k, 0, -dy * 0.12 * k));
      const reach = far ? 0.12 : 0.46; const lunge = this.app.tween(0.09 / settings.speed, (k) => p.nudge.set(dx * (-0.12 + (reach + 0.12) * k), 0, dy * (-0.12 + (reach + 0.12) * k))); await lunge;
      if (far) { this.fx.shot(this.at(x.by === 'a' ? a : d), this.at(v), w!); await this.app.wait(0.22 / settings.speed); }
      if (x.hit) { this.fx.hit([this.at(v)[0], this.at(v)[1] + 0.62, this.at(v)[2]], x.crit, 0.85, dx); if (magic) this.fx.spell(this.at(v), w!); q.hurt = x.crit ? 0.4 : 0.22; v.hp = x.by === 'a' ? x.hpD : x.hpA; if (x.heal) (x.by === 'a' ? a : d).hp = x.by === 'a' ? x.hpA : x.hpD; this.fx.number(this.at(v), x.dmg ? String(x.dmg) : '0', x.crit ? 'crit' : 'hurt'); sfx(x.dmg ? (x.crit ? 'crit' : 'hit') : 'block'); if (x.crit) await this.shake(); }
      else { this.fx.number(this.at(v), 'Miss', 'miss'); sfx('miss'); const sx = q.nudge.x; await this.app.tween(0.12, (k) => { q.nudge.x = sx + dx * 0.25 * Math.sin(k * Math.PI); }); }
      await this.app.tween(0.16 / settings.speed, (k) => p.nudge.set(dx * reach * (1 - k), 0, dy * reach * (1 - k))); p.nudge.set(0, 0, 0); q.nudge.set(0, 0, 0);
      await this.app.wait(0.34 / settings.speed);
    }
    a.hp = end.a; d.hp = end.d;
  }
  private async shake() { await this.app.tween(0.22, (k) => { this.app.stage.shake = k >= 1 ? [0, 0] : [Math.round(Math.sin(k * 40) * 3 * (1 - k)), Math.round(Math.cos(k * 33) * 2 * (1 - k))]; }); }
  private async mend(u: Unit, c: Carried, v: Unit) {
    const staff = c.id, before = v.hp, r = R.heals(this.b, u, c, v), p = this.view.pieces.get(u.id)!; p.turnTo(v.x, v.y); p.keen = true; this.fx.cast(this.at(u)); sfx('charge'); await this.app.wait(0.45);
    void staff; void before; this.fx.heal(this.at(v)); sfx('heal'); this.watched = v.id; if (r.n) this.fx.number(this.at(v), String(r.n), 'heal'); await this.app.wait(0.8); this.watched = null; p.keen = false; p.rest();
    if (r.exp) { await gained(this.app, u, r.exp, r.up); if (r.up) await levelUp(this.app, u, r.up); }
    if (r.broke) await notice(this.app, `${u.name}'s ${r.broke} is used up.`);
  }

  // ------------------------------------------------------------------ the player's turn
  private idle() {
    this.state = 'idle'; this.plan = null; this.aim = null; this.watched = null; this.left = false; this.view.arrow.mesh.visible = false; this.view.unpoint(); this.light(new Map()); this.app.wake(); this.top();
    for (const p of this.view.pieces.values()) p.keen = false;
    const mine = this.b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy), open = mine.filter((u) => !u.done);
    if (!open.length && settings.autoEnd) { void this.finishTurn(true); return; }
    this.quiet(el('div', 'card tip', el('b', 'name', open.length === mine.length ? 'Your turn' : `${open.length} left to move`), el('span', {}, 'Tap one of your people, or hold a finger on anyone to read about them.')), !open.length);
  }
  /** the bottom of the screen while nobody is picked */
  private quiet(card: HTMLElement, all = !this.b.units.some((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy && !u.done)) {
    this.panel(card, el('div', 'keys', button([sign('danger'), 'Danger'], () => this.toggleDanger(), { class: this.danger ? 'on' : '', id: 'danger' }), button([sign('end'), 'End turn'], () => void this.finishTurn(), { class: all ? 'main pulse' : 'main', id: 'end' })));
  }
  private async finishTurn(sure = false) {
    if (this.state !== 'idle') return;
    const open = this.b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.carriedBy && !u.done);
    if (!sure && open.length) { this.state = 'busy'; const ok = await this.ask(`${open.length === 1 ? `${open[0]!.name} can` : `${open.length} people can`} still do something.`, 'End turn', 'Not yet'); this.state = 'idle'; if (!ok) return; }
    this.state = 'busy'; if (sure) await this.app.wait(0.25);
    R.endTurn(this.b); for (const u of this.b.units) if (u.side === 'player') u.done = false; this.view.sync(this.b.units);
    await this.phase('enemy');
  }
  ask(text: string, yes: string, no: string): Promise<boolean> { return new Promise((r) => { const veil = show(this.app.ui, el('div', 'veil')), end = (v: boolean) => { hide(veil); r(v); }; veil.append(el('div', 'ask', el('p', {}, quotes(text)), el('div', 'keys', button(no, () => end(false), { id: 'no' }), button(yes, () => end(true), { class: 'main', id: 'yes' })))); }); }

  tap(sx: number, sy: number) {
    if (this.away || this.state === 'busy') return;
    const [x, y] = this.pickTile(sx, sy); if (!R.inside(this.b, x, y)) { if (this.state === 'picked') this.unpick(); else if (this.state === 'idle') this.idle(); return; }
    if (this.placeTap) return this.placeTap(x, y);
    if (this.state === 'idle') return this.tapIdle(x, y);
    if (this.state === 'drop') return this.tapDrop(x, y);
    if (this.state === 'aim') { const v = R.unitAt(this.b, x, y); if (v && this.aim!.list.includes(v)) { if (v === this.aim!.d) return; this.aim!.d = v; sfx('pick'); this.showAim(); } else this.toMenu(); return; }
    this.tapPlan(x, y);
  }
  /** people are taller than their tile: a tap on somebody's head means them, unless something else is right there */
  private pickTile(sx: number, sy: number): [number, number] {
    const [x, y] = this.view.tile(sx, sy); const u = R.inside(this.b, x, y) && R.unitAt(this.b, x, y); if (u || !R.inside(this.b, x, y + 1)) return [x, y];
    const below = R.unitAt(this.b, x, y + 1), [, fy] = this.app.stage.tileAt(sx, sy), into = fy - Math.floor(fy);
    return below && into > 0.45 && !this.lit.has(R.key(this.b, x, y)) ? [x, y + 1] : [x, y];
  }
  private tapIdle(x: number, y: number) {
    const u = R.unitAt(this.b, x, y); this.view.point(x, y); this.watched = u?.id ?? null; this.app.wake();
    if (u && u.side === 'player' && !u.done) return this.pick(u);
    sfx('tap');
    if (u) { this.reachOf(u); this.quiet(unitCard(u)); } else { this.light(new Map()); this.quiet(groundCard(this.b, x, y)); }
  }
  /** what somebody could do next turn */
  private reachOf(u: Unit) { const m = new Map<number, Tint>(); for (const k of threat(this.b, u)) m.set(k, 'hit'); if (u.ai !== 'hold' && u.ai !== 'none') for (const k of R.reach(this.b, { ...u, spent: 0 } as Unit).stop.keys()) m.set(k, 'move'); this.light(m); }
  private pick(u: Unit, canto = false) {
    sfx('pick'); this.state = 'picked'; if (!canto) void teach(this.app, 'move');
    const { stop, all } = R.reach(this.b, u), foes = new Set<string>(), friends = new Set<string>(), m = new Map<number, Tint>(), ws = canto ? [] : R.weapons(u), st = canto ? [] : R.staves(u);
    for (const k of stop.keys()) { const [x, y] = R.unkey(this.b, k); for (const w of ws) this.around(x, y, R.item(w).range!, (q) => { if (!stop.has(q)) m.set(q, 'hit'); }); if (!ws.length) for (const s of st) this.around(x, y, R.item(s).range!, (q) => { if (!stop.has(q) && !m.has(q)) m.set(q, 'help'); }); }
    for (const v of this.b.units) { if (v.hp <= 0 || v.carriedBy) continue; const at = (r: [number, number]) => [...stop.keys()].some((k) => { const [x, y] = R.unkey(this.b, k), n = R.dist({ x, y }, v); return n >= r[0] && n <= r[1]; }); if (R.foes(u, v) && ws.some((w) => at(R.item(w).range!))) foes.add(v.id); if (v !== u && !R.foes(u, v) && st.some((s) => R.canHelp(s, v) && at(R.item(s).range!))) friends.add(v.id); }
    for (const k of all.keys()) m.set(k, 'move');
    for (const id of friends) { const v = R.byId(this.b, id)!; m.set(R.key(this.b, v.x, v.y), 'help'); }
    this.plan = { u, reach: stop, from: [u.x, u.y], spent: u.spent, canto, foes, friends }; for (const p of this.view.pieces.values()) p.keen = p.u.id === u.id;
    this.watched = u.id; this.view.point(u.x, u.y); this.light(m); this.view.arrow.mesh.visible = false;
    this.panel(unitCard(u), el('div', 'keys', button([sign('back'), canto ? 'Stay' : 'Back'], () => (canto ? this.rest() : this.unpick()), { sound: 'back', id: 'back' }), !canto && button([sign('menu'), 'Act here'], () => this.toMenu(), { id: 'here' })));
    this.talkTo = new Set(canto ? [] : (this.def.talks ?? []).filter((t) => t.a === u.id && !this.b.flags[t.scene]).map((t) => t.b));
  }
  private unpick() { sfx('back'); this.talkTo.clear(); this.idle(); }
  back() {
    if (document.querySelector('.veil')) return false;
    if (this.state === 'aim') { this.toMenu(); return true; } if (this.state === 'drop') { this.toMenu(); return true; } if (this.state === 'menu') { void this.takeBack(); return true; } if (this.state === 'picked') { if (this.plan!.canto) this.rest(); else this.unpick(); return true; }
    if (this.state === 'idle') { this.menu(); return true; } return false;
  }
  private tapPlan(x: number, y: number) {
    const P = this.plan!, u = P.u, k = R.key(this.b, x, y), v = R.unitAt(this.b, x, y);
    if (v === u && this.state === 'picked') { if (P.canto) return this.rest(); return this.toMenu(); }
    if (this.state === 'menu' && v && v !== u) { // from here
      const near = this.targets(u); if (near.foes.includes(v)) return this.toAim(v, 'attack', near.foes);
      if (near.friends.includes(v)) return this.toAim(v, 'staff', near.friends);
    }
    if (v && P.foes.has(v.id)) return void this.reachFor(v, 'attack');
    if (v && P.friends.has(v.id)) return void this.reachFor(v, 'staff');
    if (v && v.side === 'player' && v !== u && !v.done && !this.moved && !P.canto) { this.talkTo.clear(); this.view.point(v.x, v.y); return this.pick(v); }
    if (v && v !== u) { if (P.canto || this.state === 'menu') return; this.unpick(); return this.tapIdle(x, y); }
    if (P.reach.has(k)) return void this.walk(x, y);
    if (this.state === 'menu') return; if (P.canto) return;
    this.unpick();
  }
  private get moved() { const P = this.plan!; return P.u.x !== P.from[0] || P.u.y !== P.from[1]; }
  private async walk(x: number, y: number, then?: () => void) {
    const P = this.plan!, u = P.u, k = R.key(this.b, x, y); this.state = 'busy'; this.panel(); sfx('tap');
    const p = this.view.pieces.get(u.id)!, way = R.path(this.b, P.reach, x, y);
    // a second choice starts again from where the turn began
    if (this.moved) { u.x = P.from[0]; u.y = P.from[1]; p.place(u.x, u.y); }
    this.view.point(x, y); this.view.arrow.arrow(way); this.view.arrow.mesh.position.set(0, this.view.field.land.height(x + 0.5, y + 0.5), 0); p.keen = false;
    if (way.length > 1) await this.go(u, way);
    u.spent = P.spent + (P.reach.get(k)?.cost ?? 0); this.view.arrow.mesh.visible = false;
    if (P.canto) { this.rest(); return; }
    p.keen = true; if (then) then(); else this.toMenu();
  }
  private async takeBack() {
    const P = this.plan!, u = P.u; sfx('back');
    if (this.left) { this.rest(); return; }
    if (this.moved) { u.x = P.from[0]; u.y = P.from[1]; u.spent = P.spent; if (u.carries) { const c = R.byId(this.b, u.carries)!; c.x = u.x; c.y = u.y; } this.view.pieces.get(u.id)!.place(u.x, u.y); }
    void this.view.show(u.x, u.y); this.pick(u);
  }
  /** walks up to somebody as well as it can and takes aim */
  private async reachFor(v: Unit, kind: 'attack' | 'staff') {
    const P = this.plan!, u = P.u, list = kind === 'attack' ? R.weapons(u) : R.staves(u).filter((s) => R.canHelp(s, v)); let best: { s: number; x: number; y: number; w: Carried } | null = null;
    const risk = new Map<number, number>(); if (kind === 'staff') for (const f of this.b.units) if (f.side === 'enemy' && f.hp > 0) for (const k of threat(this.b, f)) risk.set(k, (risk.get(k) ?? 0) + 1);
    list.forEach((w, i) => { for (const [k, r] of P.reach) { const [x, y] = R.unkey(this.b, k); if (!R.inRange(R.item(w), R.dist({ x, y }, v))) continue; const t = R.terrain(this.b, x, y), here = x === u.x && y === u.y; let s = -i * 30 - r.cost * 1.0 + (here ? 6 : 0) + t.avo * 0.12 + t.def * 1.5 - (risk.get(k) ?? 0) * 4; if (kind === 'attack') { const f = R.forecast(this.b, u, w, v, x, y); s += f.d.can ? 0 : 14; } if (!best || s > best.s) best = { s, x, y, w }; } });
    if (!best) return; const q = best as { x: number; y: number; w: Carried };
    const then = () => { const near = this.targets(u); this.toAim(v, kind, kind === 'attack' ? near.foes : near.friends, q.w); };
    if (q.x === u.x && q.y === u.y) then(); else await this.walk(q.x, q.y, then);
  }
  private targets(u: Unit) {
    const near = (r: [number, number], v: Unit) => { const n = R.dist(u, v); return n >= r[0] && n <= r[1]; }, all = this.b.units.filter((v) => v !== u && v.hp > 0 && !v.carriedBy);
    return { foes: all.filter((v) => R.foes(u, v) && R.weapons(u).some((w) => near(R.item(w).range!, v))), friends: all.filter((v) => !R.foes(u, v) && R.staves(u).some((s) => near(R.item(s).range!, v) && R.canHelp(s, v))), beside: all.filter((v) => R.dist(u, v) === 1) };
  }

  // ---- what can be done from here
  private toMenu() {
    const P = this.plan!, u = P.u, b = this.b, near = this.targets(u); this.state = 'menu'; this.aim = null; this.watched = u.id; this.view.point(u.x, u.y);
    const m = new Map<number, Tint>(); if (!this.left) for (const k of P.reach.keys()) m.set(k, 'move'); for (const v of near.friends) m.set(R.key(b, v.x, v.y), 'help'); for (const v of near.foes) m.set(R.key(b, v.x, v.y), 'hit'); this.light(m);
    const c = R.letter(b, u.x, u.y), here = `${u.x},${u.y}`, list: HTMLElement[] = [], push = (icon: string, label: string, on: () => void, cl = '') => list.push(act(icon, label, () => { sfx('tap'); on(); }, { class: cl }));
    const g = b.goal, d = this.def;
    if (g.kind === 'seize' && u.lead && g.x === u.x && g.y === u.y) push('seize', 'Seize', () => void this.seize(), 'gold');
    if (g.kind === 'escape' && u.lead && g.x === u.x && g.y === u.y) push('escape', 'Escape', () => { b.flags.escaped = true; void this.rest(true); }, 'gold');
    if (near.foes.length) push('attack', 'Attack', () => this.toAim(near.foes[0]!, 'attack', near.foes), 'red');
    if (near.friends.length) push('staff', 'Heal', () => this.toAim(near.friends.sort((x, y) => x.hp / x.stats.hp - y.hp / y.stats.hp)[0]!, 'staff', near.friends), 'green');
    for (const t of d.talks ?? []) if (t.a === u.id && !b.flags[t.scene] && near.beside.some((v) => v.id === t.b)) push('talk', 'Talk', () => void this.chat(t), 'gold');
    const gift = d.villages?.[here] ?? d.houses?.[here]; if (gift && 'HV'.includes(c) && !b.flags[`seen:${here}`]) push('visit', 'Visit', () => void this.visit(gift, c === 'V'), 'gold');
    const pick = u.items.find((i) => i.id === 'lockpick' && R.canUse(u, R.item(i))), free = u.cls === 'rogue';
    if (c === 'X' && (pick || free || u.items.some((i) => i.id === 'chestkey'))) push('chest', 'Open', () => void this.open(u.x, u.y, 'chestkey'), 'gold');
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]] as const) if (R.inside(b, u.x + dx, u.y + dy) && R.letter(b, u.x + dx, u.y + dy) === 'D' && (pick || free || u.items.some((i) => i.id === 'doorkey'))) { push('door', 'Door', () => void this.open(u.x + dx, u.y + dy, 'doorkey')); break; }
    if (d.shops?.[here]) push('shop', c === 'a' ? 'Armory' : 'Shop', () => { shopPage(this.app, b, u, d.shops![here]!, (bought) => { if (bought) this.left = true; this.toMenu(); }); });
    const rob = near.beside.filter((v) => R.canSteal(u, v)); if (rob.length) push('steal', 'Steal', () => this.toAim(rob[0]!, 'steal', rob));
    if (u.carries) { if (this.dropSpots(u).length) push('drop', 'Set down', () => { this.state = 'drop'; this.light(new Map(this.dropSpots(u).map(([x, y]) => [R.key(b, x, y), 'help']))); this.panel(el('div', 'card tip', el('b', 'name', 'Set down'), el('span', {}, `Tap where ${R.byId(b, u.carries!)!.name} should stand.`)), el('div', 'keys', button([sign('back'), 'Back'], () => this.toMenu(), { sound: 'back' }))); }); }
    else { const lift = near.beside.filter((v) => R.canRescue(u, v) && v.side !== 'enemy'); if (lift.length) push('rescue', 'Rescue', () => void teach(this.app, 'rescue').then(() => this.lift(lift))); }
    if (u.items.length) push('item', 'Items', () => { itemsPage(this.app, b, u, { used: (say) => { this.left = true; this.view.pieces.get(u.id)!.arm(); void this.drank(u, say); }, back: () => { this.view.pieces.get(u.id)!.arm(); this.toMenu(); } }); });
    const mates = near.beside.filter((v) => v.side === 'player' && !v.carriedBy); if (mates.length) push('trade', 'Trade', () => { tradePage(this.app, u, mates, (did) => { if (did) this.left = true; for (const v of [u, ...mates]) this.view.pieces.get(v.id)?.arm(); this.toMenu(); }); });
    push('wait', 'Wait', () => void this.rest(true));
    this.panel(el('div', 'acts', ...list), el('div', 'keys', button([sign('back'), this.left ? 'Done' : 'Back'], () => void this.takeBack(), { sound: 'back', id: 'back' })));
  }
  private async seize() { this.state = 'busy'; this.panel(); sfx('join'); this.b.flags.seized = true; await this.after(); }
  private toAim(d: Unit, kind: 'attack' | 'staff' | 'steal', list: Unit[], w?: Carried) {
    const u = this.plan!.u, n = R.dist(u, d), can = kind === 'attack' ? R.weapons(u).filter((c) => R.inRange(R.item(c), n)) : kind === 'staff' ? R.staves(u).filter((c) => R.inRange(R.item(c), n) && R.canHelp(c, d)) : [];
    this.aim = { d, kind, list, w: w ?? can[0]! }; this.state = 'aim'; sfx('open'); this.showAim();
    if (kind === 'attack') void teach(this.app, 'odds').then(() => { const o = R.forecast(this.b, u, this.aim?.w ?? can[0]!, d); if (o.a.tri && this.state === 'aim') return teach(this.app, 'wheel'); });
  }
  private showAim() {
    const A = this.aim!, u = this.plan!.u, b = this.b, d = A.d, n = R.dist(u, d); this.watched = d.id;
    const m = new Map<number, Tint>(); for (const v of A.list) m.set(R.key(b, v.x, v.y), A.kind === 'staff' ? 'help' : 'hit'); m.set(R.key(b, u.x, u.y), 'move'); this.light(m); this.view.point(d.x, d.y); void this.view.show(u.x, u.y, d.x, d.y);
    this.view.pieces.get(u.id)!.turnTo(d.x, d.y);
    const more = A.list.length > 1 ? button([sign('next'), 'Next'], () => { A.d = A.list[(A.list.indexOf(d) + 1) % A.list.length]!; this.showAim(); }, { id: 'nextfoe' }) : null, back = button([sign('back'), 'Back'], () => { this.view.pieces.get(u.id)!.rest(); this.toMenu(); }, { sound: 'back', id: 'back' });
    if (A.kind === 'steal') { const goods = d.items.filter((c) => !R.isWeapon(R.item(c)) && R.item(c).kind !== 'staff'); this.panel(el('div', 'card tip', el('b', 'name', `Take from ${d.name}`)), el('div', 'list', ...goods.map((c) => itemRow(c, { on: () => void this.steal(d, c) }))), el('div', 'keys', back, more)); return; }
    const can = (A.kind === 'attack' ? R.weapons(u) : R.staves(u).filter((c) => R.canHelp(c, d))).filter((c) => R.inRange(R.item(c), n)); if (!can.includes(A.w)) A.w = can[0]!;
    const chips = el('div', 'chips', ...can.map((c) => { const e = el('button', { class: `chip${c === A.w ? ' on' : ''}`, type: 'button', title: weaponFacts(u, c) }, itemIcon(c.id), el('span', {}, R.item(c).name), el('small', {}, c.uses)); e.addEventListener('click', () => { sfx('tap'); A.w = c; this.showAim(); }); return e; }));
    if (A.kind === 'staff') { const i = R.item(A.w), heal = i.heal ? Math.min(d.stats.hp - d.hp, i.heal + R.stat(u, 'pow')) : 0; this.panel(unitCard(d, { note: heal ? [el('b', {}, d.hp), ' → ', el('b', 'upp', d.hp + heal), ' health'] as unknown as Node : i.text }), chips, el('div', 'keys', back, more, button([sign('staff'), i.name], () => void this.use(), { class: 'main go', id: 'go' }))); this.fixNote(d, heal); return; }
    this.panel(forecastCard(b, u, d, R.forecast(b, u, A.w, d)), chips, el('div', 'keys', back, more, button([sign('fight'), 'Attack'], () => void this.use(), { class: 'main go red', id: 'go' })));
  }
  private fixNote(d: Unit, heal: number) { const n = this.dock.querySelector('.note'); if (n && heal) n.replaceChildren(el('b', {}, d.hp), ' → ', el('b', 'upp', d.hp + heal), ' health'); }
  private async use() { const A = this.aim!, u = this.plan!.u; if (this.state !== 'aim') return; this.state = 'busy'; this.panel(); this.left = true; if (A.kind === 'attack') await this.strike(u, A.w, A.d); else { this.light(new Map()); this.view.unpoint(); await this.mend(u, A.w, A.d); } await this.after(); }
  private async steal(d: Unit, c: Carried) { const u = this.plan!.u; this.state = 'busy'; this.panel(); d.items.splice(d.items.indexOf(c), 1); u.items.push({ id: c.id, uses: c.uses }); sfx('gold'); await notice(this.app, [itemIcon(c.id), `${u.name} took ${an(R.item(c).name)}.`]); const up = R.gain(this.b, u, 10); await gained(this.app, u, 10, up); if (up) await levelUp(this.app, u, up); await this.after(); }
  private async chat(t: NonNullable<Def['talks']>[number]) {
    this.state = 'busy'; this.panel(); this.light(new Map()); this.b.flags[t.scene] = true; this.talkTo.clear(); await talk(this.app, t.scene, this);
    if (t.join) { const v = R.byId(this.b, t.b)!; v.side = 'player'; v.ai = undefined; v.done = true; this.view.sync(this.b.units); sfx('join'); await notice(this.app, `${v.name} joins you.`); }
    await this.after();
  }
  private async visit(g: Gift, village: boolean) {
    const u = this.plan!.u, b = this.b, k = `${u.x},${u.y}`; this.state = 'busy'; this.panel(); this.light(new Map()); b.flags[`seen:${k}`] = true;
    if (g.scene) await talk(this.app, g.scene, this); if (g.text.length) await talk(this.app, g.text.map((t) => [`villager:${this.b.id}_${u.x}_${u.y}`, t] as [string, string]), this);
    if (g.item) await this.give(u, g.item); if (g.gold) { b.gold += g.gold; sfx('gold'); await notice(this.app, `You got ${g.gold.toLocaleString('en-US')} gold.`); }
    if (g.join) { b.flags[k] = true; const h = this.co.units.find((q) => q.id === g.join) ?? (await import('../rules/setup.ts')).hero(g.join); const spot = this.free(u.x, u.y); const v = { ...structuredClone(h), x: spot[0], y: spot[1], side: 'player' as const, done: true, hp: h.stats.hp }; b.units.push(v); this.view.sync(b.units); sfx('join'); await notice(this.app, `${v.name} joins you.`); }
    void village; await this.after();
  }
  private free(x: number, y: number): [number, number] { for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const) if (R.inside(this.b, x + dx, y + dy) && !R.unitAt(this.b, x + dx, y + dy) && R.terrain(this.b, x + dx, y + dy).cost.foot < 99) return [x + dx, y + dy]; return [x, y]; }
  private async give(u: Unit, id: string) { const c = carried(id); sfx('gold'); if (u.items.length < 5) { u.items.push(c); await notice(this.app, [itemIcon(id), `${u.name} got ${an(R.item(id).name)}.`]); } else { this.b.convoy.push(c); await notice(this.app, [itemIcon(id), `${an(R.item(id).name, true)} was sent to the wagon.`]); } this.view.pieces.get(u.id)?.arm(); }
  private async open(x: number, y: number, key: string) {
    const u = this.plan!.u, b = this.b; this.state = 'busy'; this.panel(); this.light(new Map());
    if (u.cls !== 'rogue') { const c = u.items.find((i) => i.id === 'lockpick' && R.canUse(u, R.item(i))) ?? u.items.find((i) => i.id === key)!; if (--c.uses <= 0) u.items.splice(u.items.indexOf(c), 1); }
    const chest = key === 'chestkey'; R.setLetter(b, x, y, chest ? 'x' : 'i'); sfx(chest ? 'chest' : 'door'); this.view.field.change(b.rows); await this.app.wait(0.35);
    if (chest) { b.flags[`seen:${x},${y}`] = true; const got = this.def.chests?.[`${x},${y}`]; if (got) await this.give(u, got); } await this.after();
  }
  private dropSpots(u: Unit) { const v = R.byId(this.b, u.carries!)!; return ([[0, 1], [0, -1], [1, 0], [-1, 0]] as const).map(([dx, dy]) => [u.x + dx, u.y + dy] as [number, number]).filter(([x, y]) => R.inside(this.b, x, y) && !R.unitAt(this.b, x, y) && R.terrain(this.b, x, y).cost[R.cls(v).type] < 99); }
  private tapDrop(x: number, y: number) { const u = this.plan!.u; if (!this.dropSpots(u).some(([a, c]) => a === x && c === y)) return this.toMenu(); sfx('land'); R.drop(this.b, u, x, y); this.view.sync(this.b.units); this.state = 'busy'; void this.after(); }
  private async lift(list: Unit[]) {
    const u = this.plan!.u; let v = list[0]!;
    if (list.length > 1) { const p = await this.which(list, 'Who should be picked up?'); if (!p) return this.toMenu(); v = p; }
    this.state = 'busy'; this.panel(); this.light(new Map()); await this.view.pieces.get(v.id)!.walk([[v.x, v.y], [u.x, u.y]]); R.rescue(u, v); this.view.sync(this.b.units); sfx('pick'); await this.after();
  }
  private which(list: Unit[], text: string): Promise<Unit | null> { return new Promise((r) => { const veil = show(this.app.ui, el('div', 'veil')), end = (v: Unit | null) => { hide(veil); r(v); }; veil.append(el('div', 'ask', el('p', {}, text), el('div', 'list', ...list.map((v) => { const c = unitCard(v); c.addEventListener('click', () => { sfx('tap'); end(v); }); return c; })), el('div', 'keys', button('Back', () => end(null), { sound: 'back' })))); }); }
  private async drank(u: Unit, say: { hp?: number; text?: string }) { this.state = 'busy'; this.panel(); this.light(new Map()); if (say.hp) { this.fx.heal(this.at(u)); sfx('heal'); this.fx.number(this.at(u), String(say.hp), 'heal'); await this.app.wait(0.8); } if (say.text) await notice(this.app, say.text); await this.after(); }
  /** after a deed: riders may go on, everybody else has done enough */
  private async after() {
    const u = this.plan!.u; this.talkTo.clear(); if (await this.check()) return;
    if (u.hp > 0 && R.cls(u).canto && R.movement(u) - u.spent > 0 && !this.b.flags.seized) { this.left = false; const p = this.view.pieces.get(u.id); if (p) return this.pick(u, true); }
    await this.rest(true);
  }
  private async rest(_quiet = false) {
    const P = this.plan!, u = P.u; this.state = 'busy'; this.panel(); this.light(new Map()); this.view.unpoint();
    if (u.hp > 0) { u.done = true; const p = this.view.pieces.get(u.id); if (p) { p.keen = false; p.rest(); } }
    this.view.sync(this.b.units); if (await this.check()) return; this.keep(this.b); this.idle();
  }
  /** is it over? */
  private async check(): Promise<boolean> {
    const v = R.verdict(this.b); if (!v) return false;
    this.state = 'busy'; this.b.over = v; this.panel(); this.light(new Map()); this.view.unpoint(); this.view.sync(this.b.units); this.keep(null);
    await this.app.wait(0.4); play(v === 'won' ? 'won' : 'lost');
    const e = show(this.app.ui, el('div', `verdict ${v}`, el('h1', {}, v === 'won' ? 'Victory' : 'Defeat'))); await this.app.wait(v === 'won' ? 2 : 2.4); await this.app.fade(1, 0.6); hide(e); this.close();
    this.done({ won: v === 'won', b: this.b }); return true;
  }
  close() { this.app.top.onpointerdown = this.app.top.onpointerup = this.app.top.onpointercancel = null; this.app.haste = 1; this.app.ui.replaceChildren(); this.view.dispose(); this.fx.dispose(); clearArenas(this.app.stage); const s = this.app.stage.leave(); this.app.stage.fresh(0); (this.app.stage.constructor as typeof import('../gfx/stage.ts').Stage).discard(s); }

  // ------------------------------------------------------------------ reading
  hold(sx: number, sy: number) { if (this.away || this.state === 'busy') return; const [x, y] = this.pickTile(sx, sy), u = R.inside(this.b, x, y) && R.unitAt(this.b, x, y); if (!u) return; sfx('open'); this.page(unitPage(this.b, u)); }
  page(e: HTMLElement) { const v = show(this.app.ui, el('div', 'veil')); const end = () => { hide(v); }; v.addEventListener('click', (q) => { if (q.target === v) end(); }); v.append(e); e.append(button(sign('close'), end, { class: 'x', sound: 'back', id: 'close' })); return v; }
  menu() {
    if (this.away || (this.state !== 'idle' && this.state !== 'picked')) return; sfx('open');
    void import('../ui/battlemenu.ts').then((m) => m.battleMenu(this));
  }
  /** gives up on this battle */
  leave(why: 'title' | 'again') { this.close(); this.onLeave?.(why); }
  onLeave?: (why: 'title' | 'again') => void;
}
export const an = (n: string, big = false) => `${big ? (/^[aeiou]/i.test(n) ? 'An' : 'A') : /^[aeiou]/i.test(n) ? 'an' : 'a'} ${n}`;
export { start, faceOf, CAST };
