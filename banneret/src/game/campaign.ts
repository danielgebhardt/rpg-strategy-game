/** The whole game from the title to the last battle there is: who comes next, what is told, what is kept. */
import type { App, Scene } from './app.ts';
import { Atlas } from './atlas.ts';
import { Fight, type Outcome } from './fight.ts';
import { frame } from './duel.ts';
import { MOODS } from './moods.ts';
import { company, talk } from './talk.ts';
import { erase, fresh, homecoming, keep, load, newest, SLOTS, type Game } from './save.ts';
import { hero, start } from '../rules/setup.ts';
import { BATTLES } from '../story/battles.ts';
import { CAST } from '../story/cast.ts';
import { byBattle, nextOf, place } from '../story/route.ts';
import { nameOf } from '../story/people.ts';
import { button, el, hide, show } from '../ui/dom.ts';
import { sheet } from '../ui/pages.ts';
import { ask } from '../ui/ask.ts';
import { notice } from '../ui/notes.ts';
import { settingsList } from '../ui/settings.ts';
import { itemIcon, sign } from '../art/icons.ts';
import { face } from '../art/faces.ts';
import { play } from '../audio/music.ts';
import { GAME_NAME } from '../name.ts';
import { arena, LINE, MIDDLE } from '../world/arena.ts';
import type { Field } from '../world/field.ts';
import { Stage } from '../gfx/stage.ts';
import { Figure } from '../figure/figure.ts';
import { pose } from '../figure/rig.ts';
import { lookOf } from '../story/looks.ts';
import { Standard } from '../world/standard.ts';
import { DZ } from '../gfx/stage.ts';

class TitleScene implements Scene {
  busy = false; t = 0; field: Field; private flag: Standard; private who: Figure;
  constructor(private app: App) { const s = app.stage; s.fresh(0); this.field = arena(s, 'K', 'green', 'morning', 8, 4); s.mood = { ...MOODS.morning!, vignette: 0.2 }; s.dirty();
    const up = (x: number, y: number) => this.field.land.height(x, y), x = MIDDLE - 0.98, y = 6.7;
    // she stands with one hand on the pole and looks out over the country, and the wind blows from behind her
    this.who = new Figure(s, lookOf(hero('tamsin')), false, 1.72); this.who.yaw = 0.62; this.who.wind.set(8.5, 0.6, 0); this.who.at.set(x, up(x, y), y * DZ); this.who.pose = pose({ rh: [0.62, 0.34, 0.5], lh: [-0.42, -0.62, 0.34], head: [0.16, -0.05, 0], rf: [-0.05, 0, 0.1], lf: [0.07, 0, -0.08], twist: -0.12 }); for (let i = 0; i < 40; i++) this.who.update(1 / 30);
    const h = this.who.hand(); this.flag = new Standard(s, h.x, up(h.x, y) - 0.02, (h.z - 0.03) / DZ);
    app.scene = this; this.resize(); }
  resize() { const s = this.app.stage; const wide = innerWidth > innerHeight; frame(s, wide ? 5.07 : 3.9); s.height += wide ? 1.05 : 0.62; this.aside = wide ? s.w / s.ppt / 2 - 1.9 : 0; s.cx = MIDDLE + this.aside; }
  private aside = 0;
  step(dt: number) { this.t += dt; this.app.stage.cx = MIDDLE + this.aside + Math.sin(this.t * 0.07) * 0.2; this.field.step(this.app.stage.time); this.flag.step(dt); this.who.gait.breath = Math.sin(this.t * 1.8) * 0.5 + 0.5; this.who.wind.x = 8.5 + Math.sin(this.t * 1.3) * 3 + Math.sin(this.t * 0.47) * 1.5; this.who.update(dt); }
  close() { const s = this.app.stage, was = s.leave(); s.fresh(0); Stage.discard(was); }
}
export class Campaign {
  g: Game | null = null; fight: Fight | null = null; atlas: Atlas | null = null;
  constructor(public app: App) { setInterval(() => { if (this.g && !document.hidden && !app.manual) this.g.seconds++; }, 1000); }
  /** goes straight into a given game (for looking at things) */
  async from(g: Game) { this.g = g; await this.play(g); await this.run(); }
  async run() { for (;;) { this.g = await this.title(); await this.play(this.g); this.g = null; } }

  // ------------------------------------------------------------------ the first page
  private title(): Promise<Game> {
    const app = this.app, scene = new TitleScene(app), last = newest(); play('title'); app.stage.fade = 1; void app.fade(0, 1);
    return new Promise((done) => {
      const box = show(app.ui, el('div', 'title')), go = async (g: Game) => { hide(box); await app.fade(1, 0.5); scene.close(); done(g); };
      const keys = el('div', 'tkeys');
      if (last) keys.append(button(el('span', {}, el('b', {}, 'Continue'), el('small', {}, about(last))), () => void go(last), { class: 'main tall', id: 'continue' }));
      keys.append(button('New game', () => (last ? this.books('new', go) : this.mode(1, go)), { class: last ? '' : 'main tall', id: 'new' }), ...(last ? [button('Load a game', () => this.books('load', go), { id: 'load' })] : []), button('Settings', () => { sheet(app, 'Settings', settingsList(), () => {}); }, { id: 'settings' }));
      box.append(el('div', 'logo', el('i', 'pole'), el('h1', {}, GAME_NAME), el('p', {}, 'A tale of the Marches')), keys);
    });
  }
  private books(why: 'new' | 'load', go: (g: Game) => void) {
    const app = this.app, body = el('div', 'list'), paint = () => body.replaceChildren(...SLOTS.map((n) => {
      const g = load(n), e = el('button', { class: `row book${g ? '' : ' none'}`, type: 'button' }, el('b', 'no', String(n)), el('span', 'label', el('b', {}, g ? where(g) : 'Empty'), g ? el('small', {}, about(g)) : null), g ? el('span', 'heads', ...g.co.units.slice(0, 4).map((u) => el('span', 'mug', face(u.id)))) : null);
      e.addEventListener('click', () => void (async () => { if (why === 'load') { if (g) { page.close(); go(g); } return; } if (g && !(await ask(app, `Slot ${n} already has a game (${where(g)}). Replace it?`, 'Replace it', 'Keep it'))) return; page.close(); this.mode(n, go); })());
      const row = el('div', 'bookrow', e); if (g && why === 'load') row.append(button(sign('close'), () => void ask(app, `Erase the game in slot ${n} for good?`, 'Erase it', 'Keep it').then((ok) => { if (ok) { erase(n); paint(); } }), { class: 'x' })); return row;
    }));
    const page = sheet(app, why === 'new' ? 'Choose a slot' : 'Load a game', body, () => {}); paint();
  }
  private mode(slot: number, go: (g: Game) => void) {
    const pick = (casual: boolean) => { page.close(); const g = fresh(slot, casual); keep(g); go(g); };
    const way = (name: string, text: string, casual: boolean, id: string) => { const e = el('button', { class: 'path', type: 'button', id }, el('h3', {}, name), el('p', {}, text)); e.addEventListener('click', () => pick(casual)); return e; };
    const page = sheet(this.app, 'What if somebody falls?', el('div', 'paths', way('Classic', 'Whoever falls in battle is gone for the rest of the story.', false, 'classic'), way('Casual', 'Whoever falls sits out the battle and is back for the next one.', true, 'casual'), el('p', 'dim', 'This can\'t be changed later. The battle is lost if Tamsin falls, either way.')), () => {});
  }

  // ------------------------------------------------------------------ from battle to battle
  /** tells the scenes who is there and who is gone */
  private tell(g: Game) { company.here = new Set([...g.co.units.map((u) => u.id), ...g.lost.filter((id) => CAST[id]?.plot), ...Object.keys(CAST).filter((id) => !g.lost.includes(id) && !g.co.units.some((u) => u.id === id)).map((id) => `new:${id}`)]); company.gone = new Set(g.lost.filter((id) => !CAST[id]?.plot)); }
  private async play(g: Game) {
    for (;;) {
      if (g.battle) { if ((await this.battle(g, true)) === 'title') return; continue; }
      if (g.next) {
        this.tell(g); const { id, part, picked } = g.next, d = BATTLES[id]!, p = byBattle(id);
        if (part === 'before') { for (const h of p.joins ?? []) if (!g.co.units.some((u) => u.id === h) && !g.lost.includes(h)) g.co.units.push(hero(h)); if (d.before) await talk(this.app, d.before); if ((await this.battle(g, false, picked)) === 'title') return; continue; }
        if (d.after) await talk(this.app, d.after); await this.settle(g, id); continue;
      }
      const a = (this.atlas = new Atlas(this.app, g)), way = await (async () => { const r = a.choose(); await this.news(g); return r; })();
      await this.app.fade(1, 0.45); a.close(); this.atlas = null;
      if (way === 'title') return; g.next = { id: way.go, part: 'before', picked: way.picked }; keep(g);
    }
  }
  /** the end of a chapter: who leaves, what was earned */
  private async settle(g: Game, id: string) {
    const p = byBattle(id);
    for (const h of p.then ?? []) if (!g.co.units.some((u) => u.id === h) && !g.lost.includes(h)) { g.co.units.push(hero(h)); this.came = h; }
    for (const h of p.leaves ?? []) { const i = g.co.units.findIndex((u) => u.id === h); if (i >= 0) { g.co.convoy.push(...g.co.units[i]!.items); g.co.units.splice(i, 1); } }
    if (!g.done.includes(id)) g.done.push(id); g.next = undefined; if (p.at) g.at = p.id; keep(g);
    this.told = id;
  }
  private told: string | null = null; private came: string | null = null;
  private async news(g: Game) {
    const id = this.told; this.told = null; if (!id) return; await this.app.wait(0.8); const d = BATTLES[id]!, p = byBattle(id);
    if (d.gold) await notice(this.app, `The company earned ${d.gold.toLocaleString('en-US')} gold.`);
    if (this.came) { await notice(this.app, `${nameOf(this.came)} is with the company now.`); this.came = null; }
    const gone = (p.leaves ?? []).filter((h) => CAST[h]); for (const h of gone) await notice(this.app, `${nameOf(h)} is no longer with the company. The things they carried are in the wagon.`);
    if (p.goods) await notice(this.app, `The shops of ${place(p.id).name} are open to you now.`);
    if (!nextOf(g.done)) await notice(this.app, 'This is as far as the road goes for now. The story continues in the next part.');
  }
  private battle(g: Game, resume: boolean, picked: string[] | null = null): Promise<'on' | 'title'> {
    this.tell(g); return new Promise((done) => {
      const id = resume ? g.battle!.id : g.next!.id, who = resume ? g.picked ?? null : picked, b = resume ? g.battle! : start(id, g.co, who, (Math.random() * 2 ** 31) | 0, undefined, g.lost);
      g.picked = who; g.next = undefined;
      const over = async (o: Outcome) => {
        this.fight = null; g.battle = undefined;
        if (!o.won) { g.next = undefined; if (g.done.length === 0) g.next = { id, part: 'before', picked: who }; keep(g); done(await this.lost(g, id, who)); return; }
        const { came } = homecoming(g, o.b); g.next = { id, part: 'after', picked: null }; keep(g); void came; done('on');
      };
      const f = (this.fight = new Fight(this.app, b, g.co, (o) => void over(o), (q) => { if (q) { g.battle = q; keep(g); } }));
      f.onLeave = (why) => { this.fight = null; if (why === 'title') { g.battle = f.b; keep(g); done('title'); } else { g.battle = undefined; g.next = { id, part: 'before', picked: who }; void this.battle(g, false, who).then(done); } };
      void f.run(!resume);
    });
  }
  private lost(g: Game, id: string, picked: string[] | null): Promise<'on' | 'title'> {
    this.app.stage.fade = 1; return new Promise((done) => { const v = show(this.app.ui, el('div', 'veil')), end = (f: () => void) => { hide(v); f(); };
      v.append(el('div', 'ask', el('p', {}, 'The banner has fallen. This isn\'t how it was meant to end.'), el('div', 'keys col', button('Try again', () => end(() => { g.next = { id, part: 'before', picked }; void this.battle(g, false, picked).then(done); }), { class: 'main', id: 'retry' }), g.done.length ? button('Back to the map', () => end(() => done('on')), { id: 'tomap' }) : null as never, button('Title', () => end(() => done('title')), { id: 'totitle' })))); });
  }
}
const where = (g: Game) => { const id = g.battle?.id ?? g.next?.id ?? nextOf(g.done)?.battle; return id ? `${BATTLES[id]!.no}: ${BATTLES[id]!.name}` : 'The road so far'; };
const about = (g: Game) => `${where(g)} · ${Math.floor(g.seconds / 3600)}:${String(Math.floor(g.seconds / 60) % 60).padStart(2, '0')}${g.co.casual ? ' · Casual' : ''}`;
export { Figure, itemIcon, LINE, DZ };
