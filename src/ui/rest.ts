/** A stop on the way to a chapter's first battle, which comes before the first camp: gear, the merchant and the saves. It says nothing about where the company is, because the story hasn't yet. */
import type { App, Board } from '../game/app';
import { fade } from '../game/stage';
import { goHome, NUMBER, room } from '../game/hire';
import { write, type Game } from '../game/save';
import { playMusic, sfx } from '../audio';
import { openCompany, waiting } from './company';
import { button, h, set } from './dom';
import { openHire } from './hire';
import { openHelp, openSettings } from './pages';
import { openSaid } from './said';
import { openSaves } from './saves';
import { openShop } from './shop';
import { Win } from './window';

export type RestEnd = 'on' | 'title' | 'load';
export interface RestOpts {
  chapter: number;
  /** the battle they have just left, if they come from one */
  again: string | null;
  tier: number;
}

export class Rest implements Board {
  el = h('div', 'ready');
  readonly timed = false;
  readonly moving = false;
  private leaving = false;
  private done: (e: RestEnd) => void = () => {};

  constructor(private app: App, private g: Game, private o: RestOpts) {}

  async run(): Promise<RestEnd> {
    const { app } = this;
    goHome(this.g);
    this.draw();
    app.ui.append(this.el);
    app.fight = this;
    playMusic('camp');
    const end = new Promise<RestEnd>((r) => (this.done = r));
    await fade(false);
    const e = await end;
    // nothing opens any more while the page goes dark
    this.leaving = true;
    this.el.style.pointerEvents = 'none';
    await fade(true);
    app.fight = null;
    this.el.remove();
    return e;
  }
  private draw() {
    const { g, o } = this;
    const wait = g.party.filter(waiting).length;
    const nav = (label: string, key: string, run: () => void, note: string, mark = 0) => button('nav', run, h('b', '', label), h('kbd', '', key), h('small', '', note), !!mark && h('i', 'dot', String(mark)));
    set(
      this.el,
      h('div', 'purse2', h('b', '', `${g.gold}`), ' gold', g.lasting && h('small', '', 'Lasting losses')),
      h('div', 'restbox',
        h('small', '', o.again ? `Before “${o.again}”` : `Before chapter ${o.chapter}`),
        h('h1', '', 'Time to get ready'),
        h('p', '', o.again ? 'See to your gear, and then try again.' : 'The next chapter begins with a battle, and there is no camp before it.'),
        h('div', 'navs',
          nav('Company', 'C', () => this.company(), wait ? 'Someone has a choice to make' : 'Gear, skills, promotions', wait),
          nav('Merchant', 'M', () => this.shop(), 'Supplies, weapons, armor'),
          room(g) > 0 && nav('Hire', 'H', () => this.hire(), `Room for ${NUMBER[room(g)]} more`, room(g)),
          nav('Save', 'V', () => void this.saves(), 'The game also autosaves'),
          button('nav', () => void this.menu(), h('b', '', 'Menu'), h('kbd', '', 'Esc'), h('small', '', 'Settings, help, title')),
          button('btn main setout', () => this.go(), 'Go on', h('kbd', '', 'Enter')),
        ),
      ),
    );
  }
  private changed = () => {
    write('auto', this.g);
    this.draw();
  };
  private go() {
    sfx('ok');
    this.done('on');
  }
  private company() {
    sfx('page');
    openCompany(this.g, this.g.party.find(waiting)?.id, this.changed);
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
    if ((await openSaves(this.g)) === 'load') this.done('load');
  }
  move() {}
  tap() {}
  back() {
    return false;
  }
  key(e: KeyboardEvent): boolean {
    if (this.leaving) return true;
    const k = e.key.toLowerCase();
    if (k === 'c') return this.company(), true;
    if (k === 'm') return this.shop(), true;
    if (k === 'h') return this.hire(), true;
    if (k === 'v') return void this.saves(), true;
    if (k === 'enter') return this.go(), true;
    return false;
  }
  async menu() {
    if (this.leaving) return;
    const w = new Win('Menu', 'menu');
    const go = (f: () => void) => () => (w.close(), f());
    set(
      w.body,
      button('btn main', go(() => {}), 'Back'),
      button('btn', go(() => void this.saves()), 'Save or load'),
      button('btn', () => openSaid(this.g), 'What was said'),
      button('btn', () => openSettings(), 'Settings'),
      button('btn', () => openHelp(), 'How to play'),
      button('btn', go(() => this.done('title')), 'Back to the title'),
    );
    await w.closed;
  }
  frame() {}
}
