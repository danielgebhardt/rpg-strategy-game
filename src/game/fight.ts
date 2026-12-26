/** A battle as it is played: turns the player's clicks and keys into orders, and lets the rules and the screen do the rest. */
import { act, advance, canUndo, COST, forecast, legal, move, mpOf, end, order, rehearse, skillOf, undo, usable } from '../rules/battle';
import { facing } from '../rules/ai';
import { alive, at, byId, covers, dirTo, dist, friends, inRange, pathTo, reach, unitAt } from '../rules/grid';
import { beats, newBattle, startTiles, type BattleDef, type Going } from '../rules/setup';
import { autoTurn } from '../rules/play';
import { heard, missedOf, named, placesOf, reached, threat, wordsOf, type Place } from '../rules/shown';
import type { Hero } from '../rules/party';
import { STEP, type Battle, type Dir, type Ev, type Skill, type Unit } from '../rules/types';
import { THINGS } from '../data/items';
import { skillTip } from '../data/facts';
import { GROUND, GROUND_NOTE, OBJ, DIRS } from '../data/words';
import { CLASSES } from '../data/classes';
import { CAST } from '../data/cast';
import { FOES } from '../data/foes';
import { Playback } from '../view/playback';
import type { Scene } from '../view/scene';
import { faceUrl } from '../view/figures';
import { lookOf } from '../rules/party';
import { Hud, leftOf, type Command } from '../ui/hud';
import { button, h, img, set } from '../ui/dom';
import { ask, Win } from '../ui/window';
import type { Talk } from '../ui/talk';
import { portrait } from '../ui/portrait';
import { tip } from '../ui/tips';
import { phone, said, touch } from '../ui/touch';
import { playMusic, sfx } from '../audio';
import { saveSettings, settings } from './settings';
import { writeDown } from './log';
import type { Lesson } from '../story/lessons';
import { mendBattle } from './save';
import { openSettings, openHelp } from '../ui/pages';

export interface Entry {
  who: string;
  name: string;
  side: string;
  round: number;
  lines: string[];
  /** the battle as it was when this turn began, for the company's turns */
  snap?: string;
}
export interface FightOpts {
  def: BattleDef;
  party: Hero[];
  bag: Record<string, number>;
  seed?: number;
  /** carries on from a save */
  resume?: { b: Battle; book: Entry[] };
  /** called at the start of each of the company's turns */
  keep?: (b: Battle, book: Entry[]) => void;
  /** strikes used up in this battle, whenever one is */
  struck?: () => void;
  lessons?: Lesson[];
  /** has a lesson been given? / it has now */
  taught?: (id: string) => boolean;
  learn?: (id: string) => void;
  /** opens the company's page while people are being placed, and resolves when it is closed */
  company?: () => Promise<void>;
  /** where leaving the battle leads: 'Back to camp' */
  exit: string;
  /** opens the page with what people have said */
  said?: () => void;
  /** the battle is kept, and can be left in the middle */
  kept?: boolean;
}
/** `broken`: something went wrong, and the battle can't go on from here */
export type FightEnd = { how: 'won' | 'again' | 'leave' | 'broken' | 'title'; b: Battle };

interface Aim {
  skill: string;
  x: number;
  y: number;
  /** where to stand for it */
  stand: [number, number];
}
type Mode = 'deploy' | 'idle' | 'aim' | 'bag' | 'face' | 'watch';

export class Fight {
  b: Battle;
  private def: BattleDef;
  hud: Hud;
  private pb: Playback;
  private mode: Mode = 'watch';
  private busy = false;
  private auto = false;
  private danger = settings.danger;
  private skill: string | null = null;
  private lock: Aim | null = null;
  private over: [number, number] | null = null;
  /** a tile a finger has chosen to walk to, waiting for the second tap */
  private step: [number, number] | null = null;
  private offered = '';
  private cursor: [number, number] | null = null;
  private going = new Map<string, [number, number]>();
  private picked: string | null = null;
  private doneTurn: (() => void) | null = null;
  private begun: (() => void) | null = null;
  private finish: ((e: FightEnd) => void) | null = null;
  book: Entry[] = [];
  private names = new Map<string, string>();
  private dead = false;
  private lessonEl = h('div', 'lesson');
  private heroTurns = 0;
  private places: Place[] = [];
  /** pictures of people who arrive later, painted one at a time while the company is being placed */
  private toCome: (() => void)[] = [];
  private painted = 0;
  /** what the foes could hit as things stand, worked out once */
  private threats: ReturnType<typeof reached> | null = null;
  /** where whoever has the turn can walk, or where people can be placed */
  private open: [number, number][] = [];
  /** the deeds as they stood before anything happened */
  private missed: ((b: Battle) => boolean[]) | null = null;
  private goalText = '';

  constructor(private s: Scene, root: HTMLElement, private talk: Talk, private o: FightOpts) {
    this.def = o.def;
    this.hud = new Hud(root, s);
    this.hud.onSlot = (id) => {
      this.hud.light(id);
      const u = id ? byId(this.b, id) : null;
      if (u && !this.busy) this.showOther(u);
      else if (!this.busy) this.hover(this.over);
    };
    this.hud.onPick = (id) => this.s.lookAt(id);
    root.append(this.lessonEl);
    const tiles = startTiles(this.def);
    if (o.resume) {
      this.b = o.resume.b;
      this.book = o.resume.book;
      // the turn it was kept in is written down again as it goes on
      if (this.book.at(-1)?.who === this.b.active && !this.book.at(-1)!.lines.length) this.book.pop();
      this.heroTurns = this.book.filter((e) => e.side === 'hero').length;
    } else {
      const able = o.party.filter((p) => !p.lost && !this.def.without?.includes(p.id));
      const first = [...able.filter((p) => this.def.must?.includes(p.id)), ...able.filter((p) => !this.def.must?.includes(p.id))].slice(0, Math.min(this.def.max, tiles.length));
      first.forEach((p, i) => this.going.set(p.id, tiles[i]));
      this.b = this.fresh();
    }
    this.s.battle = true;
    const small = phone();
    this.s.closest = small ? 2.6 : 1.75;
    this.s.panels = small ? { side: 16, foot: 62, top: 56 } : { side: 40, foot: 88, top: 100 };
    this.s.placing = small ? { side: 10, foot: 106, top: 58 } : { side: 40, foot: 150, top: 104 };
    this.s.reachable = [];
    this.s.load(this.b.field, this.def.mood, this.b.units, this.def.map.view ?? 0);
    this.pb = this.playback();
    this.s.warm();
    this.toCome = looksToCome(this.def, o.party, talk.look);
    this.talk.onSpeak = (who) => who && this.s.actors.has(who) && this.s.lookAt(who);
  }
  private playback() {
    return new Playback(this.s, {
      float: (id, t, c) => this.hud.float(id, t, c, settings.speed),
      banner: async (t, c, ms = 1100, under = '') => {
        this.hud.banner(t, c, under);
        await this.s.anim.wait(ms);
        this.hud.unbanner();
      },
      refresh: () => this.cards(),
      beat: async (id) => {
        const q = this.def.beats?.find((x) => x.id === id);
        this.aims();
        const lines = heard(this.b, q?.say ?? []);
        if (lines.length) await this.talk.say(lines);
      },
      statuses: (id) => byId(this.b, id)?.st.map((x) => x.id) ?? [],
    });
  }
  private fresh() {
    const going: Going[] = [...this.going].map(([id, [x, y]]) => ({ hero: this.o.party.find((p) => p.id === id)!, x, y }));
    return newBattle(this.def, going, { seed: this.o.seed ?? (Math.random() * 1e9) | 0, bag: this.o.bag });
  }

  // ------------------------------------------------------------------ the battle from start to end

  async run(): Promise<FightEnd> {
    this.toolbar();
    this.aims();
    const out = new Promise<FightEnd>((r) => (this.finish = r));
    this.loop().catch((e) => this.fail(e));
    const e = await out;
    this.dead = true;
    return e;
  }
  /** Something went wrong. Rather than a picture that stands still, the battle ends here, and the story sees what can be saved of it. */
  fail(e: unknown) {
    if (this.dead) return;
    console.error(e);
    this.end('broken');
  }
  private async loop() {
    if (!this.o.resume) await this.deploy();
    if (this.dead) return;
    this.aims();
    this.hud.banner(this.def.name, 'title', phone() ? this.goalText : '');
    sfx('come');
    await this.s.anim.wait(phone() ? 2200 : 1300);
    this.hud.unbanner();
    for (;;) {
      if (this.dead) return;
      const { b } = this;
      this.names.clear();
      for (const u of b.units) this.names.set(u.id, named(b, u));
      if (b.over === 'won') {
        await this.s.anim.wait(500);
        return this.end('won');
      }
      if (b.over === 'lost') {
        const w = await this.lost();
        if (w === 'struck') continue;
        return this.end(w);
      }
      if (!b.active) {
        const evs = [...advance(b), ...beats(b, this.def, this.o.party)];
        this.write(evs);
        this.strip();
        await this.play(evs);
        continue;
      }
      const u = byId(b, b.active)!;
      this.strip();
      this.cards();
      if (u.side === 'hero' && !this.auto) {
        this.page(u).snap = JSON.stringify(b);
        this.o.keep?.(b, this.book);
        await this.heroTurn(u);
      } else {
        const e = this.page(u);
        // nothing to wait for with someone who only stands there
        const idle = u.asleep !== undefined || u.ai === 'still';
        if (u.side === 'hero') {
          e.snap = JSON.stringify(b);
          this.o.keep?.(b, this.book);
        }
        await this.s.anim.wait(idle ? 1 : u.side === 'foe' ? 260 : 160);
        if (this.dead) return;
        const evs = autoTurn(b, this.def, this.o.party);
        this.write(evs);
        await this.play(evs);
      }
    }
  }
  /** Shows what the battle is about, on the page and on the ground. */
  private aims() {
    const { b, def } = this;
    const w = wordsOf(b, def);
    this.missed ??= missedOf(def);
    this.hud.goals(b, def, w.goal, w.loss, this.missed(b));
    // on a phone the goal is behind a tap, so a new one is called out
    const fresh = !!this.goalText && this.goalText !== w.goal && !b.over;
    this.goalText = w.goal;
    this.places = placesOf(b, def);
    for (const k of ['go', 'keep', 'deed'] as const) this.s.over.show(k, this.places.filter((p) => p.kind === k).flatMap((p) => p.tiles));
    if (!b.over) playMusic(w.music);
    return fresh;
  }
  private end(how: FightEnd['how']) {
    this.leaveModes();
    this.finish?.({ how, b: this.b });
    this.finish = null;
  }
  dispose() {
    this.dead = true;
    this.s.battle = false;
    this.s.whole(null);
    this.s.reachable = [];
    this.hud.clearTags();
    this.hud.dispose();
    this.lessonEl.remove();
    this.s.over.clear();
    this.s.over.clear('go', 'keep', 'deed');
    this.s.over.point(null);
    this.s.over.path([]);
    this.talk.onSpeak = () => {};
  }

  private async play(evs: Ev[]) {
    this.busy = true;
    this.s.over.clear();
    this.s.over.path([]);
    this.s.over.point(null);
    this.hud.commands(null);
    this.hud.say('');
    this.hud.card(this.hud.other, null);
    if (touch()) this.ground((this.over = null));
    this.dangerShow();
    const { b } = this;
    await this.pb.play(b, evs);
    if (this.dead || this.b !== b) return void (this.busy = false);
    if (this.aims() && phone()) {
      this.hud.banner(`New goal: ${this.goalText}`);
      await this.s.anim.wait(1800 * settings.speed);
      this.hud.unbanner();
    }
    this.busy = false;
    if (this.dead || this.b !== b) return;
    this.dangerShow();
  }

  // ------------------------------------------------------------------ the ledger

  private page(u: Unit): Entry {
    const e: Entry = { who: u.id, name: named(this.b, u), side: u.side, round: this.b.round, lines: [] };
    this.book.push(e);
    return e;
  }
  private write(evs: Ev[]) {
    const lines = writeDown(this.b, evs, this.names);
    if (!lines.length) return;
    if (!this.book.length) this.book.push({ who: '', name: 'The battle begins', side: '', round: 1, lines: [] });
    this.book.at(-1)!.lines.push(...lines);
  }
  /** Takes the battle back to the start of an earlier turn. */
  private strike(i: number) {
    const e = this.book[i];
    if (!e?.snap || this.b.strikes <= 0) return false;
    const left = this.b.strikes - 1;
    const was = mendBattle(JSON.parse(e.snap));
    if (!was) return false;
    this.b = was;
    this.b.strikes = left;
    this.book.length = i;
    // earlier turns remember the strike too
    for (const q of this.book) if (q.snap) q.snap = q.snap.replace(/"strikes":\d+/, `"strikes":${left}`);
    this.o.struck?.();
    // or Auto would play the same turn the same way
    if (this.auto) (this.auto = false), this.toolbar();
    this.leaveModes();
    this.hud.clearTags();
    this.s.swap(this.b.field, this.b.units);
    sfx('ink');
    this.busy = false;
    this.aims();
    const go = this.doneTurn;
    this.doneTurn = null;
    go?.();
    return true;
  }
  ledger(): Promise<boolean> {
    return new Promise((r) => {
      const w = new Win('The Ledger', 'ledger');
      let struck = false;
      /** the turn whose button has been pressed once */
      let marked = -1;
      const cross = (i: number) =>
        [...list.children].forEach((c, k) => {
          c.classList.toggle('gone', i >= 0 && k >= i);
          const q = c.querySelector('.strikeb');
          if (q) (q.textContent = k === marked ? 'Strike these out' : 'Strike out from here'), q.classList.toggle('sure', k === marked);
        });
      const list = h('div', 'lines');
      const left = this.b.strikes;
      this.book.forEach((e, i) => {
        const can = !!e.snap && left > 0 && i < this.book.length - (this.b.over ? 0 : this.b.moved || this.b.acted ? 0 : 1);
        const row = h('div', `entry ${e.side}`, h('div', 'eh', h('b', '', e.name), h('small', '', `Round ${e.round}`), can && button('strikeb', () => {
          if (marked !== i) {
            // the first press only shows what would go
            marked = i;
            sfx('tick');
            return cross(i);
          }
          struck = this.strike(i);
          w.close();
        }, 'Strike out from here')), e.lines.map((l) => h('p', '', l)));
        const b = row.querySelector('.strikeb');
        b?.addEventListener('pointerenter', (ev) => (ev as PointerEvent).pointerType !== 'touch' && cross(i));
        b?.addEventListener('pointerleave', (ev) => (ev as PointerEvent).pointerType !== 'touch' && cross(marked));
        list.append(row);
      });
      set(w.body, h('p', 'lead', left > 0 ? `Everything that happens is written here. Joss can strike out ${left === 1 ? 'one more line' : `${left} more lines`} in this battle, and what the line says did not happen.` : 'Everything that happens is written here. There are no strikes left in this battle.'), list, h('div', 'drops', Array.from({ length: 3 }, (_, k) => h('i', k < left ? 'ink' : ''))));
      list.scrollTop = list.scrollHeight;
      requestAnimationFrame(() => (list.scrollTop = list.scrollHeight));
      void w.closed.then(() => r(struck));
    });
  }
  private async lost(): Promise<'struck' | 'again' | 'leave'> {
    playMusic('defeat');
    await this.s.anim.wait(700);
    for (;;) {
      const can = this.b.strikes > 0 && this.book.some((e) => e.snap);
      const n = await ask('The battle is lost', can ? 'The ledger is still open. Joss can strike out a line, and it will not have happened.' : 'There are no strikes left in the ledger for this one.', can ? ['Open the ledger', 'Start the battle again', this.o.exit] : ['Start the battle again', this.o.exit], true);
      const k = can ? n : n + 1;
      if (k === 0) {
        if (await this.ledger()) return 'struck';
      } else return k === 1 ? 'again' : 'leave';
    }
  }

  // ------------------------------------------------------------------ before it begins

  private deploy(): Promise<void> {
    this.mode = 'deploy';
    this.hud.turns(this.b, order(this.b, 14));
    this.deployShow();
    // the company; the camera sees to it that as much of the field as fits is there too
    const ts = startTiles(this.def);
    const mid = (k: 0 | 1) => ts.reduce((a, t) => a + t[k], 0) / ts.length + 0.5;
    this.hud.goal.classList.add('brief');
    this.overview();
    this.s.look(mid(0), mid(1), true);
    playMusic(this.def.music);
    return new Promise((r) => (this.begun = r));
  }
  private deployShow() {
    const { hud } = this;
    this.open = startTiles(this.def);
    // with a finger the tiles have to be near enough to hit
    if (phone() && !!this.picked === this.wide) {
      this.wide = !this.picked;
      if (this.wide) this.overview();
      else this.s.whole(this.open);
      this.s.look(this.open.reduce((a, t) => a + t[0], 0) / this.open.length + 0.5, this.open.reduce((a, t) => a + t[1], 0) / this.open.length + 0.5);
    }
    this.marks('place');
    const able = this.o.party.filter((p) => !this.def.without?.includes(p.id) && !p.lost);
    const need = (id: string) => this.def.must?.includes(id);
    hud.bar.classList.add('on');
    set(
      hud.bar,
      h('div', 'roster', able.map((p) => {
        const in_ = this.going.has(p.id);
        return tip(button(`rc${in_ ? ' in' : ''}${this.picked === p.id ? ' on' : ''}${p.lost ? ' off' : ''}`, () => this.pickHero(p.id), img(faceUrl(lookOf(p))), h('b', '', CAST[p.id].name), h('small', '', p.lost ? 'Wounded for good' : `${CLASSES[p.klass].name} ${p.level}`)), `${CAST[p.id].full}\n${CAST[p.id].about}${need(p.id) ? '\n· Has to be in this battle' : ''}`);
      })),
      h('div', 'gos',
        button('btn main go', () => this.beginNow(), 'Begin the battle', h('kbd', '', 'Enter')),
        this.o.company && tip(button('btn small go', () => void this.company(), 'Company'), 'Company\nChange what someone wears before the battle begins.'),
      ),
    );
    hud.say(this.picked ? `Pick a blue tile for ${CAST[this.picked].name}${need(this.picked) || !this.going.has(this.picked) ? '.' : said(', or click them again to leave them out.', ', or tap them again to leave them out.')}` : `${this.going.size} of ${Math.min(this.def.max, startTiles(this.def).length)} going. ${said('Click someone and then a blue tile to move them, or look over the foes first.', 'Tap someone, then a blue tile, to move them.')}`);
  }
  private wide = true;
  /** Everybody there is, and where to go, in one picture: that is what the company is placed by. */
  private overview() {
    this.s.whole([...startTiles(this.def), ...this.b.units.filter(alive).map((u): [number, number] => [u.x, u.y]), ...this.places.filter((p) => p.kind !== 'deed').flatMap((p) => p.tiles)]);
  }
  /** Gear can still be changed while people are being placed. */
  private async company() {
    if (this.mode !== 'deploy' || !this.o.company) return;
    await this.o.company();
    if (this.dead || this.mode !== 'deploy') return;
    this.redeploy();
    this.deployShow();
  }
  private pickHero(id: string) {
    if (this.o.party.find((p) => p.id === id)?.lost) return sfx('no');
    sfx('tick');
    if (this.picked === id) {
      if (this.going.has(id) && !this.def.must?.includes(id) && this.going.size > 1) this.going.delete(id), this.redeploy();
      this.picked = null;
    } else this.picked = id;
    this.deployShow();
  }
  private deployClick(x: number, y: number) {
    const tile = startTiles(this.def).some(([a, c]) => a === x && c === y);
    const there = [...this.going].find(([, [a, c]]) => a === x && c === y)?.[0];
    if (!this.picked) {
      if (there) this.pickHero(there);
      return;
    }
    if (!tile) return sfx('no');
    const was = this.going.get(this.picked);
    if (there && there !== this.picked) {
      if (was) this.going.set(there, was);
      else if (this.def.must?.includes(there)) return sfx('no');
      else this.going.delete(there);
    } else if (!was && this.going.size >= this.def.max) {
      this.hud.say(`Only ${this.def.max} can go. Put them in someone else’s place instead.`, 'warn');
      return sfx('no');
    }
    this.going.set(this.picked, [x, y]);
    this.picked = null;
    sfx('ok');
    this.redeploy();
    this.deployShow();
  }
  private redeploy() {
    this.b = this.fresh();
    this.hud.clearTags();
    this.s.swap(this.b.field, this.b.units, false);
    this.hud.turns(this.b, order(this.b, 14));
  }
  private beginNow() {
    if (this.mode !== 'deploy') return;
    this.mode = 'watch';
    sfx('ok');
    this.s.whole(null);
    this.hud.goal.classList.remove('brief');
    this.s.over.clear();
    this.hud.commands(null);
    this.hud.say('');
    this.begun?.();
    this.begun = null;
  }

  // ------------------------------------------------------------------ a hero's turn

  private get u(): Unit | null {
    return this.b.active ? (byId(this.b, this.b.active) ?? null) : null;
  }
  private heroTurn(u: Unit): Promise<void> {
    this.s.reachable = phone() ? [...reach(this.b, u).values()].map((q) => [q.x, q.y]) : [];
    this.s.lookAt(u.id);
    sfx('turn');
    this.heroTurns++;
    this.idle();
    this.lesson();
    return new Promise((r) => (this.doneTurn = r));
  }
  private leaveModes() {
    this.mode = 'watch';
    this.glow(null);
    this.skill = null;
    this.lock = null;
    this.s.over.clear();
    this.s.over.path([]);
    this.hud.commands(null);
    this.hud.say('');
  }
  private spend(moved = this.b.moved, acted = this.b.acted) {
    return moved && acted ? COST.both : moved || acted ? COST.one : COST.none;
  }

  private idle() {
    const { b, u } = this;
    if (!u) return;
    this.mode = 'idle';
    this.threats = null;
    this.step = null;
    // a finger points at nothing once it is lifted
    if (touch()) this.over = null;
    this.skill = null;
    this.lock = null;
    const { over } = this.s;
    over.clear();
    over.path([]);
    this.open = b.moved ? [] : [...reach(b, u).values()].filter((q) => q.x !== u.x || q.y !== u.y).map((q) => [q.x, q.y]);
    if (!b.acted) over.show('reach', this.strikable(u, 'attack').map((t) => [t.x, t.y]));
    this.dangerShow();
    this.cards();
    this.strip();
    this.commands();
    this.hud.say(b.moved ? (b.acted ? '' : said('Pick someone in red to attack, or an order below. Z takes the walk back.', 'Pick someone in red to attack, or an order below.')) : b.acted ? said('You can still walk to a blue tile. Space ends the turn.', 'You can still walk to a blue tile, or end the turn.') : said('Blue: walk there. Red: attack them, walking up first if need be. Or pick an order below.', 'Blue: walk there. Red: attack. Or pick an order below.'));
    this.hover(this.over);
  }
  /** Foes a skill could get at this turn, from here or after a walk. */
  private strikable(u: Unit, skill: string): Unit[] {
    return this.b.units.filter((t) => alive(t) && !friends(t, u) && this.standFor(u, skillOf(skill), t.x, t.y));
  }
  /** Where to stand to use a skill on a tile: here if that will do, else the best place to walk to. */
  private standFor(u: Unit, s: Skill, tx: number, ty: number): [number, number] | null {
    const { b } = this;
    if (usable(b, u, s) || b.acted) return null;
    if (legal(b, u, s, tx, ty)) return [u.x, u.y];
    if (b.moved || s.on === 'self' || s.shape.kind === 'round' || s.on === 'tile' || s.leap) return null;
    const [x0, y0, d0, m0] = [u.x, u.y, u.dir, u.moved];
    let best: [number, number] | null = null;
    let top = -Infinity;
    for (const q of reach(b, u).values()) {
      if (!inRange(b, u, s, tx, ty, q.x, q.y)) continue;
      [u.x, u.y] = [q.x, q.y];
      u.moved = Math.round(q.cost);
      if (legal(b, u, s, tx, ty)) {
        let v = -q.cost * 0.3;
        for (const f of forecast(b, u, s, tx, ty)) v += (Math.abs(f.amount) + (f.flank?.reduce((a, c) => a + c.amount, 0) ?? 0)) * (f.chance / 100) * (friends(byId(b, f.id)!, u) === (f.amount < 0) ? 1 : -1) + (f.fell ? 8 : 0);
        if (b.field.fx[at(b.field, q.x, q.y)]?.id === 'fire') v -= 20;
        // not beside more foes than need be; shooters like their distance
        for (const o of b.units) if (alive(o) && !friends(o, u) && !o.thing && dist(o.x, o.y, q.x, q.y) === 1) v -= u.reach[1] > 1 ? 4 : 0.8;
        if (v > top) [top, best] = [v, [q.x, q.y]];
      }
    }
    [u.x, u.y] = [x0, y0];
    u.dir = d0;
    u.moved = m0;
    return best;
  }

  private commands() {
    const { b, u } = this;
    if (!u) return;
    const cs: Command[] = [];
    const list = ['attack', ...u.skills];
    list.forEach((id, i) => {
      const s = skillOf(id);
      cs.push({ key: String(i + 1), label: s.name, sub: s.mp ? `${mpOf(u, s)}\u00a0MP` : 'free', no: b.acted ? 'Already acted' : usable(b, u, s), on: this.skill === id, tip: skillTip(s, u), run: () => this.choose(id) });
    });
    const things = Object.values(b.bag).reduce((a, c) => a + c, 0);
    cs.push({ key: 'I', label: 'Items', sub: things ? `${things} in the bag` : 'none', no: b.acted ? 'Already acted' : things ? null : 'The bag is empty', on: this.mode === 'bag', tip: 'Items\nUse something from the bag instead of an attack.', run: () => this.bag() });
    if (canUndo(b)) cs.push({ key: '⌫', label: 'Walk back', sub: 'undo', tip: 'Walk back\nTakes the walk back, as long as nothing has come of it.', run: () => this.undoMove() });
    cs.push({ key: 'Space', label: 'End turn', sub: this.spend() === COST.both ? ' ' : 'next turn sooner', tip: 'End turn\nThe less one does in a turn, the sooner the next one comes. The bar along the top shows it.', run: () => this.face() });
    this.hud.commands(cs);
    const ends = this.hud.bar.lastElementChild!;
    ends.addEventListener('pointerenter', () => this.strip(this.spend(), true));
    ends.addEventListener('pointerleave', () => this.strip());
  }
  private bag() {
    const { b, u } = this;
    if (!u || b.acted || !Object.values(b.bag).some((n) => n > 0)) return sfx('no');
    sfx('tick');
    this.lock = null;
    this.mode = 'bag';
    const cs: Command[] = Object.entries(b.bag).filter(([id, n]) => n > 0 && THINGS[id]?.skill).map(([id, n], i) => {
      const t = THINGS[id];
      return { key: String(i + 1), label: t.name, sub: `×${n}`, no: usable(b, u, skillOf(t.skill!)), tip: `${t.name}\n${t.desc}`, run: () => this.choose(t.skill!) };
    });
    cs.push({ key: 'Esc', label: 'Back', run: () => this.idle() });
    this.hud.commands(cs);
    this.hud.say(said('Which one do you want to use? Esc: something else.', 'Which one do you want to use?'));
  }
  private choose(id: string) {
    const { b, u } = this;
    if (!u || this.busy) return;
    const s = skillOf(id);
    if (this.skill === id && this.lock) return void this.go();
    const no = b.acted ? 'They have already acted this turn.' : usable(b, u, s);
    if (no) {
      sfx('no');
      return this.hud.say(no, 'warn');
    }
    sfx('tick');
    this.mode = 'aim';
    this.skill = id;
    this.lock = null;
    this.step = null;
    if (touch()) this.over = null;
    const { over } = this.s;
    over.clear();
    over.path([]);
    const f = b.field;
    const tiles: [number, number][] = [];
    for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (f.t[at(f, x, y)] !== 'void' && inRange(b, u, s, x, y) && (!s.leap || legal(b, u, s, x, y))) tiles.push([x, y]);
    over.show(s.kind === 'heal' || s.kind === 'aid' ? 'move' : 'reach', tiles);
    this.commands();
    if (s.on === 'self' || s.shape.kind === 'round' || (s.range[1] === 0 && !s.weapon)) {
      this.lock = { skill: id, x: u.x, y: u.y, stand: [u.x, u.y] };
      this.preview(this.lock);
      this.hud.say(said(`${s.name}: press Enter, or click ${u.name}, to go ahead. Esc: something else.`, `${s.name}: tap ${u.name} to go ahead.`));
    } else {
      this.hud.say(`${s.name}: pick ${s.leap ? 'a tile to land on' : s.on === 'tile' ? 'a tile' : s.on === 'fallen' ? 'someone who has fallen' : s.on === 'ally' ? 'an ally' : s.shape.kind === 'line' ? 'a direction' : 'a target'}.${said(' Esc: something else.', '')}`);
      this.hover(this.over);
    }
  }
  /** Shows what an order would do: the area, the walk, the damage and the new turn order. */
  private preview(a: Aim | null) {
    const { b, u, hud } = this;
    const { over } = this.s;
    over.clear('aim', 'help', 'goal');
    if (!a || !u) {
      over.path([]);
      this.strip();
      if (u && touch() && this.mode === 'aim' && this.skill) hud.about(skillOf(this.skill), u);
      else hud.card(hud.other, null);
      return;
    }
    const s = skillOf(a.skill);
    const [x0, y0, m0] = [u.x, u.y, u.moved];
    const walks = a.stand[0] !== u.x || a.stand[1] !== u.y;
    const path = walks ? (pathTo(b, u, ...a.stand) ?? []) : [];
    over.path(path);
    if (walks) [u.x, u.y, u.moved] = [...a.stand, path.length];
    const tiles = s.leap ? [[a.x, a.y] as [number, number]] : covers(b, s.shape, a.x, a.y, u.x, u.y);
    [u.x, u.y] = [x0, y0];
    u.moved = m0;
    // played on a copy, so what is shown is what will happen
    const { hits, back, after } = rehearse(b, u.id, a.skill, a.x, a.y, a.stand);
    const push = hits.map((q) => q.pushTo).filter((q): q is [number, number] => !!q);
    over.show(s.kind === 'heal' || s.kind === 'aid' ? 'help' : 'aim', tiles);
    if (push.length) over.show('goal', push);
    const locked = this.lock === a;
    const first = hits[0] ? byId(b, hits[0].id)! : null;
    const extra = [...hud.forecast(b, hits, u, !!s.pull), ...hud.answers(b, back, u)];
    const o = b.field.o[at(b.field, a.x, a.y)];
    if (!hits.length) extra.push(h('p', 'about', s.wait ? 'Nobody is there now.' : o && OBJ[o] ? OBJ[o]! : s.leap ? 'Lands without hitting anyone.' : ''));
    if (s.wait) extra.push(h('p', 'slow', 'Slow: it lands where it is aimed when its turn comes along the top.'));
    extra.push(h('div', 'exec', locked ? button('btn main', () => void this.go(), `${s.id === 'attack' ? 'Attack' : s.name}`, h('kbd', '', 'Enter')) : h('small', '', settings.confirm ? 'Click to choose' : 'Click to go ahead')));
    const next = hits[0] && (hits[0].amount || hits[0].also) ? hits[0] : null;
    hud.card(hud.other, first ?? u, { b, hit: hits[0], next: next && first ? leftOf(first, next) : undefined, extra });
    // the turn order as it would be
    hud.turns(after, order(after, 14, this.spend(b.moved || walks, true)), true);
  }
  /** Carries out the order that is locked in. */
  private async go() {
    const { b, u, lock: a } = this;
    if (!a || !u || this.busy) return;
    this.lock = null;
    this.skill = null;
    const evs: Ev[] = [];
    if (a.stand[0] !== u.x || a.stand[1] !== u.y) evs.push(...move(b, ...a.stand));
    // a trap on the way may have changed things
    if (!b.over && b.active === u.id && alive(u)) evs.push(...act(b, a.skill, a.x, a.y));
    await this.after(u, evs);
  }
  private async after(u: Unit, evs: Ev[]) {
    const { b } = this;
    const more = beats(b, this.def, this.o.party);
    evs.push(...more);
    // a walk that something has come of can't be taken back
    if (more.length) b.from = null;
    if (!b.over && b.active === u.id && !alive(u)) evs.push(...end(b));
    this.write(evs);
    this.mode = 'watch';
    this.glow(null);
    await this.play(evs);
    if (this.dead || this.b !== b) return;
    if (b.over || b.active !== u.id) return this.over_();
    if (this.auto) return this.over_();
    if (b.moved && b.acted) this.face();
    else this.idle();
  }
  private over_() {
    this.leaveModes();
    const r = this.doneTurn;
    this.doneTurn = null;
    r?.();
  }
  private async walk(x: number, y: number) {
    const { b, u } = this;
    if (!u) return;
    this.step = null;
    sfx('ok');
    await this.after(u, move(b, x, y));
  }
  private undoMove() {
    const { u } = this;
    if (!u || !undo(this.b)) return sfx('no');
    sfx('back');
    this.pb.settle(this.b);
    this.s.lookAt(u.id);
    this.idle();
  }

  // ------------------------------------------------------------------ facing, and the end of the turn

  private face() {
    const { b, u } = this;
    if (!u || this.busy) return;
    const d = facing(b, u, [u.x, u.y]);
    if (settings.autoFace) return void this.endTurn(d);
    this.mode = 'face';
    this.threats = null;
    this.lock = null;
    this.skill = null;
    const { over } = this.s;
    over.clear();
    over.path([]);
    over.show('place', STEP.map(([dx, dy]) => [u.x + dx, u.y + dy] as [number, number]).filter(([x, y]) => x >= 0 && y >= 0 && x < b.field.w && y < b.field.h));
    this.turnTo(d);
    this.strip(this.spend());
    this.hud.card(this.hud.other, null);
    this.hud.commands([
      { key: 'Enter', label: 'Face this way', sub: 'end the turn', run: () => void this.endTurn(this.s.actors.get(u.id)!.dir) },
      ...(!b.acted || !b.moved ? [{ key: 'Esc', label: 'Back', run: () => void this.back() }] : canUndo(b) ? [{ key: 'Z', label: 'Walk back', sub: 'undo', run: () => void this.back() }] : []),
    ]);
    this.hud.say(`Which way should ${u.name} face? A blow from behind hurts a third more and can’t be dodged.${said('', ' Tap that side of them.')}`);
  }
  private turnTo(d: Dir) {
    const a = this.u && this.s.actors.get(this.u.id);
    if (a && a.dir !== d) (a.dir = d), sfx('tick');
  }
  /** The tiles around whoever is choosing which way to face: their own, and the one they face now, end the turn. */
  private facesOn(t: [number, number], u: Unit) {
    const [dx, dy] = STEP[this.s.actors.get(u.id)!.dir];
    return (t[0] === u.x && t[1] === u.y) || (t[0] === u.x + dx && t[1] === u.y + dy);
  }
  private faceNow() {
    if (this.u) void this.endTurn(this.s.actors.get(this.u.id)!.dir);
  }
  private async endTurn(d: Dir) {
    const { b, u } = this;
    if (!u || this.busy) return;
    sfx('ok');
    const evs = [...end(b, d), ...beats(b, this.def, this.o.party)];
    this.write(evs);
    this.mode = 'watch';
    this.glow(null);
    await this.play(evs);
    if (this.b === b) this.over_();
  }

  // ------------------------------------------------------------------ what is shown

  private strip(spend = COST.both, preview = false) {
    this.hud.turns(this.b, order(this.b, 14, spend), preview);
  }
  private cards() {
    const u = this.u ?? null;
    this.hud.card(this.hud.mine, u, { b: this.b });
  }
  private showOther(u: Unit) {
    this.hud.card(this.hud.other, u.id === this.b.active ? null : u, { b: this.b });
    if (this.mode !== 'aim' && u.side === 'foe' && !u.thing) this.marks(this.mode === 'deploy' ? 'place' : 'move', threat(this.b, u));
  }
  private dangerShow() {
    const { over } = this.s;
    if (this.busy) {
      this.threats = null;
      this.glow(null);
      return over.clear('danger', 'risk');
    }
    this.marks(this.mode === 'deploy' ? 'place' : 'move', this.danger ? this.allThreats() : null);
  }
  /** The tiles one may go to, and those foes can hit; where both are true, a mark of its own, so that the safe ones can be told at a glance. */
  private marks(kind: 'move' | 'place', hit: [number, number][] | null = this.danger ? this.allThreats() : null) {
    const { over } = this.s;
    const w = this.b.field.w;
    const bad = new Set(hit?.map(([x, y]) => y * w + x));
    const shown = this.mode === 'idle' || this.mode === 'deploy' ? this.open : [];
    const own = new Set(shown.map(([x, y]) => y * w + x));
    if (this.mode === 'idle' || this.mode === 'deploy') over.show(kind, shown.filter(([x, y]) => !bad.has(y * w + x)));
    over.show('risk', shown.filter(([x, y]) => bad.has(y * w + x)));
    over.show('danger', (hit ?? []).filter(([x, y]) => !own.has(y * w + x)));
  }
  private allThreats() {
    this.threats ??= reached(this.b);
    return this.threats.all;
  }
  private reachers(x: number, y: number) {
    return (this.threats ??= reached(this.b)).by(x, y);
  }
  /** Points at a tile: who could hit somebody there on their next turn glows. Returns what to say about it. */
  private glow(t: [number, number] | null): string | null {
    const there = t && unitAt(this.b, ...t);
    const who = t && !(there && there.side === 'foe') && !this.busy && this.mode !== 'watch' ? this.reachers(...t) : [];
    for (const [id, a] of this.s.actors) a.threatens(who.some((u) => u.id === id));
    if (!who.length) return null;
    // those of a kind are counted: which of them it is can be seen from the glow
    const kinds = new Map<string, number>();
    for (const u of who) kinds.set(u.name, (kinds.get(u.name) ?? 0) + 1);
    const names = [...kinds].map(([k, n]) => (n > 1 ? `${k} ×${n}` : k));
    return `In reach of ${[names.slice(0, -1).join(', '), names.at(-1)].filter(Boolean).join(' and ')}`;
  }
  private ground(t: [number, number] | null) {
    const near = this.glow(t);
    if (!t) return this.hud.tile('', [], null);
    const f = this.b.field;
    const i = at(f, ...t);
    const o = f.o[i];
    const fx = f.fx[i];
    const g = f.t[i];
    const notes = this.places.filter((p) => p.tiles.some(([x, y]) => x === t[0] && y === t[1])).map((p) => p.note);
    if (o && OBJ[o]) notes.push(OBJ[o]!);
    if (fx?.id === 'ice') notes.push('Frozen over: safe to cross, for now');
    else if (GROUND_NOTE[g]) notes.push(GROUND_NOTE[g]!);
    if (fx?.id === 'fire') notes.push('On fire: hurts whoever stands here');
    if (fx?.id === 'wall') notes.push('Thorns in the way');
    if (fx?.id === 'trap' && fx.side !== 'foe') notes.push('One of our traps');
    if (near) notes.push(near);
    const from = this.mode === 'deploy' ? null : this.u;
    this.hud.tile(GROUND[g], notes, f.z[i], from ? f.z[i] - f.z[at(f, from.x, from.y)] : 0);
  }

  private hover(t: [number, number] | null) {
    this.over = t;
    const { over } = this.s;
    if (this.busy) return;
    if (this.mode === 'watch') return;
    over.point(t?.[0] ?? null, t?.[1]);
    this.ground(t);
    const who = t ? (unitAt(this.b, ...t) ?? null) : null;
    this.hud.light(who?.id ?? null);
    this.dangerShow();
    const { u, b } = this;
    if (this.mode === 'deploy') {
      if (who) this.showOther(who);
      else this.hud.card(this.hud.other, null);
      return;
    }
    if (!u) return;
    if (this.mode === 'face') {
      if (t && (t[0] !== u.x || t[1] !== u.y)) this.turnTo(dirTo(u.x, u.y, t[0], t[1], u.dir));
      return;
    }
    if (this.lock) return;
    if (this.mode === 'aim') {
      const s = skillOf(this.skill!);
      const st = t && this.standFor(u, s, ...t);
      this.preview(t && st ? { skill: s.id, x: t[0], y: t[1], stand: st } : null);
      if (!st && who && who !== u) this.showOther(who);
      return;
    }
    // idle or in the bag
    over.clear('aim', 'help', 'goal');
    over.path([]);
    if (who && who !== u) {
      const st = !friends(who, u) && this.mode === 'idle' ? this.standFor(u, skillOf('attack'), who.x, who.y) : null;
      if (st) return this.preview({ skill: 'attack', x: who.x, y: who.y, stand: st });
      this.strip();
      return this.showOther(who);
    }
    this.strip();
    this.hud.card(this.hud.other, null);
    if (t && this.mode === 'idle' && !b.moved && !who && reach(b, u).has(at(b.field, ...t))) over.path(pathTo(b, u, ...t) ?? []);
  }
  click(t: [number, number] | null) {
    if (this.busy) return;
    if (this.mode === 'watch') return;
    if (this.mode === 'deploy') return t ? this.deployClick(...t) : undefined;
    const { b, u } = this;
    if (!u) return;
    if (this.mode === 'face') {
      // a finger turns them first; a tap the way they already face ends the turn
      if (this.turned) return void (this.turned = false);
      if (t && this.facesOn(t, u)) return void this.endTurn(this.s.actors.get(u.id)!.dir);
      return this.hud.say(said('Click the bright tile they face, or press Enter, to end the turn.', 'Tap the tile they face, or “Face this way”, to end the turn.'));
    }
    if (!t) return;
    if (this.lock) {
      const a = this.lock;
      if ((t[0] === a.x && t[1] === a.y) || (skillOf(a.skill).shape.kind !== 'one' && covers(b, skillOf(a.skill).shape, a.x, a.y, ...a.stand).some(([x, y]) => x === t[0] && y === t[1]))) return void this.go();
      this.lock = null;
      // nothing went before a finger to show what is there now
      if (touch()) this.look(t);
    }
    if (this.step && (this.step[0] !== t[0] || this.step[1] !== t[1])) this.look(t);
    const who = unitAt(b, ...t);
    const skill = this.mode === 'aim' ? this.skill! : who && who !== u && !friends(who, u) ? 'attack' : null;
    if (skill) {
      const stand = this.standFor(u, skillOf(skill), ...t);
      if (stand) {
        this.lock = { skill, x: t[0], y: t[1], stand };
        sfx('tick');
        if (!settings.confirm) return void this.go();
        this.preview(this.lock);
        this.hud.say(`${stand[0] !== u.x || stand[1] !== u.y ? 'Walks up and uses' : 'Ready:'} ${skillOf(skill).name}. ${said('Click again, or press Enter. Esc: something else.', 'Tap again to go ahead.')}`);
        return;
      }
      sfx('no');
      this.hud.say(skill === 'attack' && this.mode !== 'aim' ? (b.acted ? 'They have already acted this turn.' : 'Too far away to attack this turn.') : 'That is out of reach, or there is nobody to use it on.', 'warn');
      if (this.mode === 'aim') this.preview(null);
      return;
    }
    if (who === u) {
      if (this.mode === 'idle' && (b.moved || b.acted)) this.face();
      return;
    }
    if (!b.moved && !who && reach(b, u).has(at(b.field, ...t))) {
      if (!touch() || !settings.confirm || this.step) return void this.walk(...t);
      this.step = t;
      sfx('tick');
      this.hud.say('Tap there again to walk.');
      return;
    }
    // with a finger, asking what is there is no mistake
    if (!touch()) sfx('no');
  }
  /** Points at a tile again after a choice was dropped. */
  private look(t: [number, number]) {
    if (this.mode === 'idle') this.idle();
    this.over = t;
    this.hover(t);
  }
  private goStep() {
    if (this.step && !this.busy) void this.walk(...this.step);
  }
  /** What a finger can press over the orders, as things stand. */
  private offers() {
    const on = touch() && !this.busy;
    const a = on ? this.lock : null;
    const st = on && this.mode === 'idle' ? this.step : null;
    const aim = on && this.mode === 'aim';
    const key = `${a?.skill} ${st} ${aim}`;
    if (key === this.offered) return;
    this.offered = key;
    const go = a ? { label: skillOf(a.skill).name, run: () => void this.go() } : st ? { label: 'Walk here', run: () => this.goStep() } : null;
    this.hud.offers(go, a || st || aim ? () => void this.back() : null);
  }
  /** One step back: out of a choice, out of a skill, out of a walk. True if there was one. */
  back(): boolean {
    if (this.busy) return false;
    if (this.mode === 'deploy') {
      if (!this.picked) return false;
      this.picked = null;
      this.deployShow();
      return true;
    }
    if (this.mode === 'watch') return false;
    if (this.lock || this.step || this.mode === 'aim' || this.mode === 'bag') {
      sfx('back');
      this.idle();
      return true;
    }
    if (this.mode === 'face' && !(this.b.moved && this.b.acted)) {
      sfx('back');
      this.pb.settle(this.b);
      this.idle();
      return true;
    }
    if ((this.mode === 'idle' || this.mode === 'face') && canUndo(this.b)) {
      this.undoMove();
      return true;
    }
    return false;
  }

  // ------------------------------------------------------------------ mouse and keys (handed on by the app)

  move(px: number, py: number) {
    const t = this.s.pick(px, py);
    if (t?.[0] === this.over?.[0] && t?.[1] === this.over?.[1]) return;
    this.cursor = t;
    this.hover(t);
  }
  tap(px: number, py: number) {
    const t = this.meant(px, py);
    const was = this.u && this.s.actors.get(this.u.id)?.dir;
    if (t?.[0] !== this.over?.[0] || t?.[1] !== this.over?.[1]) this.hover(t);
    this.turned = touch() && this.mode === 'face' && !!this.u && this.s.actors.get(this.u.id)?.dir !== was;
    this.click(t);
  }
  /** The tile a finger was after: tiles are small on a phone, so a tap on nothing useful counts for the nearest one it could have been. */
  private meant(px: number, py: number): [number, number] | null {
    const t = this.s.pick(px, py);
    const { b, u } = this;
    if (!touch() || this.busy || this.mode === 'watch') return t;
    const fits = (x: number, y: number) => {
      const who = unitAt(b, x, y);
      if (this.mode === 'deploy') return !!who || this.open.some(([a, c]) => a === x && c === y);
      if (!u) return false;
      if (this.mode === 'face') return dist(x, y, u.x, u.y) <= 1;
      if (this.mode === 'aim') return (this.lock && this.lock.x === x && this.lock.y === y) || !!this.standFor(u, skillOf(this.skill!), x, y);
      return !!who || this.open.some(([a, c]) => a === x && c === y);
    };
    if (t && fits(...t)) return t;
    let near = 20;
    let best = t;
    const f = b.field;
    for (let y = 0; y < f.h; y++)
      for (let x = 0; x < f.w; x++) {
        const q = this.s.spotOf(x, y);
        const d = q ? Math.hypot(q.x - px, q.y - py) : 99;
        if (d < near && fits(x, y)) [near, best] = [d, [x, y]];
      }
    return best;
  }
  /** this tap has turned them, so it doesn't end the turn as well */
  private turned = false;
  /** A finger held down: all there is to know about whoever is there, and nothing is ordered. */
  hold(px: number, py: number) {
    const t = this.s.pick(px, py);
    if (!t || this.busy || this.mode === 'watch') return;
    sfx('tick');
    if (this.lock || this.step) this.mode === 'aim' ? this.choose(this.skill!) : this.idle();
    const who = unitAt(this.b, ...t) ?? null;
    this.s.over.point(...t);
    this.ground(t);
    this.hud.light(who?.id ?? null);
    if (!who) return;
    this.showOther(who);
    (who.id === this.b.active ? this.hud.mine : this.hud.other).classList.add('open');
  }
  key(e: KeyboardEvent): boolean {
    const k = e.key.toLowerCase();
    if (k === 'f') return this.faster(), true;
    if (k === 't') return this.toggleAuto(), true;
    if (this.busy) return false;
    if (k === 'l') return void this.openLedger(), true;
    if (k === 'g') return this.toggleDanger(), true;
    if (k.startsWith('arrow')) return this.arrow(k), true;
    if (this.mode === 'deploy') {
      if (k === 'enter') return this.cursor && this.picked ? this.click(this.cursor) : this.beginNow(), true;
      return false;
    }
    if (this.mode === 'watch') return false;
    if (k === 'enter') {
      if (this.lock) void this.go();
      else if (this.mode === 'face') this.faceNow();
      else if (this.cursor) this.click(this.cursor);
      return true;
    }
    if (k === ' ') return this.mode === 'face' ? this.faceNow() : this.face(), true;
    if (k === 'backspace' || k === 'z') return this.back() || sfx('no'), true;
    if (k === 'i') return this.mode === 'bag' ? this.idle() : this.bag(), true;
    if (k === 'tab') return this.cycle(e.shiftKey ? -1 : 1), true;
    if (k === 'c') return this.u && this.s.lookAt(this.u.id), true;
    if (/^[1-9]$/.test(k)) {
      const c = [...this.hud.bar.querySelectorAll('button')].find((x) => x.querySelector('kbd')?.textContent === k);
      c?.click();
      return true;
    }
    return false;
  }
  private cycle(d: number) {
    const us = this.b.units.filter((q) => alive(q) && q.side === 'foe' && !q.thing);
    if (!us.length) return;
    const i = us.findIndex((q) => q.x === this.cursor?.[0] && q.y === this.cursor?.[1]);
    const q = us[(i + d + us.length) % us.length];
    this.cursor = [q.x, q.y];
    this.s.lookAt(q.id);
    this.hover(this.cursor);
  }
  private arrow(k: string) {
    const f = this.b.field;
    const c = this.cursor ?? (this.u ? [this.u.x, this.u.y] : [f.w >> 1, f.h >> 1]);
    // up on the screen goes up and to the right on the ground; turn it with the camera
    const base = { arrowup: 0, arrowright: 1, arrowdown: 2, arrowleft: 3 }[k] ?? 0;
    const d = STEP[(((base - this.s.turn) % 4) + 4) % 4];
    if (this.mode === 'face' && this.u) return this.turnTo((((base - this.s.turn) % 4) + 4) % 4 as Dir);
    const [x, y] = [Math.min(f.w - 1, Math.max(0, c[0] + d[0])), Math.min(f.h - 1, Math.max(0, c[1] + d[1]))];
    this.cursor = [x, y];
    this.s.look(x + 0.5, y + 0.5);
    this.hover(this.cursor);
  }

  // ------------------------------------------------------------------ the buttons in the corner

  private toolbar() {
    const pace: Command[] = [1, 2, 4].map((n) => ({ key: '', label: `×${n}`, on: settings.speed === n, run: () => this.faster(n) }));
    this.hud.toolbar(phone() ? [
      // Auto is kept apart, behind a second tap: next to the others a finger hits it by mistake
      this.auto
        ? { key: 'T', label: 'Stop Auto', on: true, tip: 'Auto\nThe company plays by itself until you turn this off.', run: () => this.toggleAuto() }
        : { key: 'F', label: `Speed ×${settings.speed}`, on: settings.speed > 1, tip: 'Speed and Auto\nHow fast walking and fighting are shown, and Auto, where the company plays by itself.', run: () => this.hud.choices([...pace, { key: '', label: 'Auto', tip: 'Auto\nThe company plays by itself until you turn this off.', run: () => this.toggleAuto() }]) },
      ...this.tools(),
    ] : [
      { key: 'T', label: this.auto && !phone() ? 'Auto: on' : 'Auto', on: this.auto, tip: 'Auto\nThe company plays by itself until you turn this off.', run: () => this.toggleAuto() },
      { key: 'F', label: `Speed ×${settings.speed}`, on: settings.speed > 1, tip: 'Speed\nHow fast walking and fighting are shown.', run: () => this.faster() },
      ...this.tools(),
    ]);
  }
  private tools(): Command[] {
    return [
      { key: 'G', label: 'Danger', on: this.danger, tip: 'Danger\nMarks every tile some foe could hit on its next turn. Tiles you could go to and be hit on are pink and striped.', run: () => this.toggleDanger() },
      { key: 'L', label: 'Ledger', tip: 'The Ledger\nEverything that has happened, and three chances a battle to strike some of it out.', run: () => void this.openLedger() },
      { key: 'Esc', label: 'Menu', run: () => void this.menu() },
    ];
  }
  private faster(to = settings.speed === 1 ? 2 : settings.speed === 2 ? 4 : 1) {
    settings.speed = to;
    saveSettings();
    this.toolbar();
  }
  private toggleAuto() {
    if (this.mode === 'deploy') return sfx('no');
    this.auto = !this.auto;
    sfx(this.auto ? 'ok' : 'back');
    this.toolbar();
    if (this.auto && !this.busy && this.doneTurn) {
      // a slip of the finger shouldn't play somebody's turn: there is a moment to take it back
      const turn = this.doneTurn;
      this.hud.say(said('Auto starts in a moment. Press T again to stop it.', 'Auto starts in a moment. Tap it again to stop it.'), 'warn');
      void this.s.anim.wait(1100 * settings.speed).then(() => {
        if (!this.auto || this.dead || this.busy || this.doneTurn !== turn || Win.any) return Win.any && this.auto ? this.toggleAuto() : undefined;
        // the turn already written down goes on by itself
        const e = this.book.at(-1);
        if (e && !e.lines.length) this.book.pop();
        this.over_();
      });
    } else if (!this.auto && !this.busy && this.mode === 'idle') this.idle();
  }
  private toggleDanger() {
    this.danger = settings.danger = !this.danger;
    saveSettings();
    this.hud.show(null);
    sfx('tick');
    this.toolbar();
    this.dangerShow();
  }
  private async openLedger() {
    // only on a turn of ours: the battle goes on in between
    if (!this.doneTurn) {
      sfx('no');
      if (!this.busy && this.mode !== 'deploy') this.hud.say('The Ledger opens on a turn of yours.', 'warn');
      return;
    }
    if (this.busy) return sfx('no');
    sfx('page');
    await this.ledger();
  }
  async menu() {
    const w = new Win('Menu', 'menu');
    const go = (f: () => void) => () => {
      w.close();
      f();
    };
    set(
      w.body,
      button('btn main', go(() => {}), 'Back to the battle'),
      button('btn', () => openSettings(), 'Settings'),
      button('btn', () => openHelp(), 'How to play'),
      this.o.said && button('btn', this.o.said, 'What was said'),
      this.mode === 'deploy'
        // nothing has happened yet, so nothing can be lost
        ? button('btn', go(() => this.end('leave')), this.o.exit)
        : [
            this.o.kept && button('btn', go(() => void this.stop()), 'Save and go to the title'),
            button('btn', go(() => void this.sure('again')), 'Start the battle again'),
            button('btn', go(() => void this.sure('leave')), 'Give up the battle'),
          ],
    );
    await w.closed;
    this.toolbar();
  }
  /** The battle was written down as this turn began, or the last one of ours. */
  private async stop() {
    const n = await ask('Stop here for now?', 'The battle is kept. “Continue” on the title goes on from the start of your last turn.', ['Go to the title', 'Stay']);
    if (n === 0) this.end('title');
  }
  private async sure(how: 'again' | 'leave') {
    const n = await ask(how === 'again' ? 'Start again?' : 'Give up the battle?', how === 'again' ? 'The battle goes back to the very beginning.' : 'What has happened in this battle is lost. Nothing else is.', [how === 'again' ? 'Start again' : this.o.exit, 'Stay']);
    if (n === 0) this.end(how);
  }

  private told = 0;
  private lesson() {
    this.lessonEl.classList.remove('on');
    this.hud.show(null);
    const { b, u, o } = this;
    if (!u) return;
    // one a turn at most, and not many in one battle
    const l = o.lessons?.find((q) => (q.at !== undefined ? q.at === this.heroTurns : this.told < 2 && !o.taught?.(q.id) && !(q.points === 'G' && this.danger) && !(q.id === 'facing' && settings.autoFace) && q.when(b, u, () => this.allThreats(), this.places)));
    if (!l) return;
    if (l.at === undefined) this.told++;
    o.learn?.(l.id);
    if (l.points) this.hud.show(l.points);
    set(this.lessonEl, h('b', '', l.title), h('p', '', said(l.text, l.finger ?? l.text)), h('div', 'row', button('btn small', () => this.lessonEl.classList.remove('on'), 'Got it'), button('btn small', () => openHelp(l.page), 'More')));
    this.lessonEl.classList.add('on');
    // under the goal, however long that is
    this.lessonEl.style.top = phone() ? '' : `${this.hud.goal.offsetTop + this.hud.goal.offsetHeight + 8}px`;
  }

  /** Every frame. */
  frame(now: number) {
    this.hud.heads(this.b, this.b.active, now);
    this.offers();
    if (this.toCome.length && !this.busy && now - this.painted > 90) (this.painted = now), this.toCome.shift()!();
  }
  readonly timed = true;
  get moving() {
    return this.busy || this.hud.floating;
  }
  /** for the checks: where whoever has the turn can walk */
  walks(): [number, number][] {
    const { b, u } = this;
    return u ? [...reach(b, u).values()].filter((q) => q.x !== u.x || q.y !== u.y).map((q) => [q.x, q.y]) : [];
  }
  /** for the checks */
  get state() {
    return { mode: this.mode, busy: this.busy, lock: this.lock, dir: DIRS };
  }
}

/** Paints everyone who may still turn up in a battle, and the faces of those who speak in it, piece by piece: each takes long enough to stop the picture if it is left until they arrive. */
function looksToCome(d: BattleDef, party: Hero[], as: (who: string) => string): (() => void)[] {
  const looks = new Set<string>();
  for (const q of d.beats ?? []) {
    for (const p of q.come ?? []) looks.add(FOES[p.foe].look);
    for (const j of q.join ?? []) {
      const h = party.find((p) => p.id === j.who);
      looks.add(h ? lookOf(h) : j.who);
    }
  }
  for (const p of d.foes)
    for (const ph of FOES[p.foe].phases ?? []) {
      if (ph.look) looks.add(ph.look);
      if (ph.calls) looks.add(FOES[ph.calls.foe].look);
    }
  const out = [...looks].filter((l) => !l.startsWith('thing:')).map((l) => () => void faceUrl(l));
  for (const l of (d.beats ?? []).flatMap((q) => q.say ?? [])) if (l.who) out.push(() => void portrait(as(l.who), l.mood));
  return out;
}
