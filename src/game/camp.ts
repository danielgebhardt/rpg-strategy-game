/** The company at rest: everyone stands about, and one can talk to them, look after them, shop, save and set out. */
import { PLACES } from '../story/places';
import { TALKS, type TalkDef } from '../story/talks';
import { CAST } from '../data/cast';
import { CLASSES } from '../data/classes';
import { fieldOf } from '../data/fields';
import { nameOf } from '../data/items';
import { lookOf } from '../rules/party';
import type { Dir } from '../rules/types';
import { LIGHTS } from '../view/moods';
import { unarmed } from '../art/people';
import type { Scene } from '../view/scene';
import { button, h, set } from '../ui/dom';
import { openCompany, waiting } from '../ui/company';
import { openShop } from '../ui/shop';
import { openHire } from '../ui/hire';
import { goHome, NUMBER, room } from './hire';
import { standing } from './standing';
import { openHelp, openSettings } from '../ui/pages';
import { ask, Win } from '../ui/window';
import { openSaves } from '../ui/saves';
import { openSaid } from '../ui/said';
import { sfx, playMusic } from '../audio';
import type { App, Board } from './app';
import { readScript } from '../story/script';
import { extra, fade } from './stage';
import { flag, give, has, write, type Game } from './save';

export interface CampOpts {
  at: string;
  /** how far the merchant's stock has come */
  tier: number;
  /** the next battle, in a few words */
  next: string;
  chapter: string;
  /** opens the map; true once the company has set out */
  out: () => Promise<boolean>;
  /** wins count as things that talks wait for */
  won: (battle: string) => boolean;
}
export type CampEnd = 'out' | 'title' | 'load';

export class Camp implements Board {
  el = h('div', 'camp');
  private tags = new Map<string, HTMLElement>();
  private over: string | null = null;
  private done!: (e: CampEnd) => void;
  private busy = false;
  readonly timed = false;
  private s: Scene;

  constructor(private app: App, private g: Game, private o: CampOpts) {
    this.s = app.scene;
  }
  talks(): TalkDef[] {
    return TALKS.filter((t) => !has(this.g, `talk:${t.id}`) && this.o.won(t.after) && !(t.until && this.o.won(t.until)) && (!t.need || has(this.g, `talk:${t.need}`)) && t.who.every((w) => this.g.party.some((p) => p.id === w)));
  }
  async run(): Promise<CampEnd> {
    const { g, s, app } = this;
    goHome(g);
    const p = PLACES[this.o.at];
    const f = fieldOf(p.map);
    s.load(f, p.light, [], p.map.view ?? 0);
    s.zoom = p.zoom ?? 1.2;
    const [fx, fy] = f.marks.f?.[0] ?? [f.w >> 1, f.h >> 1];
    s.look(fx + 0.5, fy + 0.2, true);
    this.fire(fx, fy);
    this.gather();
    const m = f.marks.m?.[0];
    if (m) s.add(extra('merchant', 'merchant', m[0], m[1], 2)).ring.visible = false;
    app.ui.append(this.el);
    this.draw();
    playMusic(this.song);
    app.fight = this;
    const out = new Promise<CampEnd>((r) => (this.done = r));
    await fade(false);
    const e = await out;
    await fade(true);
    app.fight = null;
    this.el.remove();
    s.zoom = 1;
    return e;
  }
  /** a camp in the dark has a song of its own */
  private get song() {
    return LIGHTS[PLACES[this.o.at].light].night ? 'night' : 'camp';
  }
  /** Everyone takes their place round the fire, also somebody who has only just been hired. */
  private gather() {
    const { s } = this;
    const f = s.field;
    const [fx, fy] = f.marks.f?.[0] ?? [f.w >> 1, f.h >> 1];
    const at = standing(f, this.g.party.length);
    this.g.party.forEach((x, i) => {
      if (s.actors.has(x.id) || !at[i]) return;
      const [a, b] = at[i];
      const dir = (Math.abs(fx - a) > Math.abs(fy - b) ? (fx > a ? 1 : 3) : fy > b ? 2 : 0) as Dir;
      s.add(extra(x.id, unarmed(lookOf(x)), a, b, dir)).ring.visible = false;
    });
  }
  /** A campfire that burns without spreading or being a rule. */
  private fire(x: number, y: number) {
    const f = this.s.field;
    f.fx[y * f.w + x] = { id: 'fire', until: 1e9 };
    this.s.effects();
  }
  private draw() {
    const { g } = this;
    const wait = g.party.filter(waiting).length;
    const talks = this.talks();
    const nav = (label: string, key: string, run: () => void, note?: string, mark?: number) => button('nav', run, h('b', '', label), h('kbd', '', key), note && h('small', '', note), !!mark && h('i', 'dot', String(mark)));
    set(
      this.el,
      h('div', 'goalbox', h('div', 'ttl', PLACES[this.o.at].name), h('div', 'want', this.o.chapter), h('div', 'deeds', h('b', '', 'Next: '), this.o.next)),
      h('div', 'purse2', h('b', '', `${g.gold}`), ' gold', g.lasting && h('small', '', 'Lasting losses')),
      button('btn campmenu', () => void this.menu(), 'Menu', h('kbd', '', 'Esc')),
      h('div', 'navs',
        nav('Company', 'C', () => this.company(), wait ? 'Someone has a choice to make' : 'Gear, skills, promotions', wait),
        nav('Talk', 'T', () => void this.talk(), talks.length ? talks[0].title : 'Nobody has news', talks.length),
        nav('Merchant', 'M', () => this.shop(), 'Supplies, weapons, armor'),
        room(g) > 0 && nav('Hire', 'H', () => this.hire(), `Room for ${NUMBER[room(g)]} more`, room(g)),
        nav('Save', 'V', () => void this.saves(), 'The game also autosaves'),
        button('btn main setout', () => void this.out(), 'Set out', h('kbd', '', 'Enter')),
      ),
      ...this.labels(talks),
    );
  }
  private labels(talks: TalkDef[]) {
    this.tags.clear();
    const out: HTMLElement[] = [];
    for (const x of [...this.g.party.map((p) => p.id), 'merchant']) {
      if (!this.s.actors.has(x)) continue;
      const p = this.g.party.find((q) => q.id === x);
      const t = talks.some((q) => q.who.includes(x));
      const e = h('div', 'ctag', (t || (p && waiting(p))) && h('span', 'excl', '!'), h('b', '', p ? CAST[x].name : 'Merchant'), h('small', '', p ? `${CLASSES[p.klass].name} ${p.level}` : ''));
      this.tags.set(x, e);
      out.push(e);
    }
    return out;
  }
  private changed = () => {
    write('auto', this.g);
    this.gather();
    for (const x of this.g.party) this.s.actors.get(x.id)?.setLook(unarmed(lookOf(x)));
    this.draw();
  };
  private company(who?: string) {
    sfx('page');
    openCompany(this.g, who ?? this.g.party.find(waiting)?.id, this.changed);
  }
  private shop() {
    sfx('page');
    openShop(this.g, this.o.tier, this.changed);
  }
  private hire() {
    if (!room(this.g)) return;
    sfx('page');
    openHire(this.g, this.o.tier, this.changed);
  }
  private async saves() {
    const r = await openSaves(this.g);
    if (r === 'load') this.done('load');
  }
  private async talk(id?: string) {
    if (this.busy) return;
    const t = this.talks().find((q) => !id || q.who.includes(id));
    if (!t) return sfx('no');
    this.busy = true;
    const talk = this.app.talk;
    talk.onSpeak = (w) => w && this.s.lookAt(w);
    this.el.classList.add('off');
    playMusic('talk');
    await talk.say(readScript(t.text).flatMap((c) => ('say' in c ? [c.say] : [])));
    this.el.classList.remove('off');
    playMusic(this.song);
    talk.onSpeak = () => {};
    flag(this.g, `talk:${t.id}`);
    if (t.gives) {
      give(this.g, t.gives);
      sfx('good');
      await ask('Something to keep', `${nameOf(t.gives)} is in the wagon now. Someone can wear it.`, ['Good']);
    }
    this.busy = false;
    const [fx, fy] = this.s.field.marks.f?.[0] ?? [5, 5];
    this.s.look(fx + 0.5, fy + 0.2);
    this.changed();
  }
  private async out() {
    if (this.busy) return;
    this.busy = true;
    sfx('page');
    playMusic('map');
    const go = await this.o.out();
    this.busy = false;
    if (!go) playMusic(this.song);
    if (go) this.done('out');
  }

  // ------------------------------------------------------------------ mouse and keys

  private who(px: number, py: number): string | null {
    // the nearest figure under the mouse, a little generous
    let got: string | null = null;
    let best = 46;
    for (const [id, a] of this.s.actors) {
      const p = this.s.stage.project(a.group.position.x, a.group.position.y + a.tall * 0.5, a.group.position.z);
      const d = Math.hypot((p.x - px) * 1.3, (p.y - py) * 0.8);
      if (d < best) (best = d), (got = id);
    }
    return got;
  }
  move(px: number, py: number) {
    const w = this.busy ? null : this.who(px, py);
    if (w === this.over) return;
    if (this.over) this.s.actors.get(this.over)?.flash(0xffffff, 0);
    this.over = w;
    if (w) this.s.actors.get(w)?.flash(0xffe8b0, 0.22);
    this.app.view.style.cursor = w ? 'pointer' : '';
  }
  tap(px: number, py: number) {
    if (this.busy) return;
    const w = this.who(px, py);
    if (!w) return;
    if (w === 'merchant') return this.shop();
    if (this.talks().some((t) => t.who.includes(w))) return void this.talk(w);
    this.company(w);
  }
  back() {
    return false;
  }
  key(e: KeyboardEvent): boolean {
    if (this.busy) return false;
    const k = e.key.toLowerCase();
    if (k === 'c') return this.company(), true;
    if (k === 't') return void this.talk(), true;
    if (k === 'm') return this.shop(), true;
    if (k === 'h') return this.hire(), true;
    if (k === 'v') return void this.saves(), true;
    if (k === 'enter') return void this.out(), true;
    return false;
  }
  async menu() {
    const w = new Win('Menu', 'menu');
    const go = (f: () => void) => () => (w.close(), f());
    set(
      w.body,
      button('btn main', go(() => {}), 'Back to camp'),
      button('btn', go(() => void this.saves()), 'Save or load'),
      button('btn', () => openSaid(this.g), 'What was said'),
      button('btn', () => openSettings(), 'Settings'),
      button('btn', () => openHelp(), 'How to play'),
      button('btn', go(() => this.done('title')), 'Back to the title'),
    );
    await w.closed;
  }
  frame() {
    for (const [id, e] of this.tags) {
      const p = this.s.project(id, 1.55);
      if (p) e.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`;
    }
  }
  get moving() {
    return true;
  }
}
