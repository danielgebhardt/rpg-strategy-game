/** The campaign: goes along the route step by step, and keeps the save up with it. */
import { battleOf, BATTLES } from '../story/battles';
import { FIRST, LATER } from '../story/lessons';
import { ROUTE, SIDES, SPOTS, FALLEN, sidesOwed, type Side, type Step } from '../story/route';
import { SCENES } from '../story/scenes';
import { LIVE } from '../story/live';
import { catchUp, lookOf, meanLevel, newHero } from '../rules/party';
import { levelFor, easeFor, type BattleDef } from '../rules/setup';
import { GEARS, nameOf } from '../data/items';
import { fieldOf } from '../data/fields';
import type { App } from './app';
import { Fight } from './fight';
import { playTrial } from './trials';
import { Camp } from './camp';
import { fade, Player } from './stage';
import { flag, give, has, hear, mendBattle, write, type Game } from './save';
import { askPromotion, settle, showResults } from '../ui/results';
import { openMap, type Node } from '../ui/worldmap';
import { pending } from '../ui/saves';
import { titlePage } from '../ui/title';
import { chapterEnd, chapterStart } from '../ui/cards';
import { Rest, type RestEnd } from '../ui/rest';
import { openSaid } from '../ui/said';
import { soFar } from '../story/recap';
import { playMusic, sfx } from '../audio';
import { lookOfVoice } from '../ui/portrait';
import { ask, Win } from '../ui/window';
import { phone } from '../ui/touch';
import { openCompany } from '../ui/company';

/** With lasting losses, Joss falling loses every battle. */
const withJoss = (text = '') => (text.includes('Joss must not fall') ? text : [text, 'Joss must not fall.'].filter(Boolean).join(' '));

/** after this long away, Continue tells what has happened so far */
const AWAY = 3 * 3600_000;

export class Story {
  g: Game | null = null;
  constructor(private app: App) {}

  async main() {
    this.app.onFrame = (ms) => {
      if (this.g && !document.hidden) this.g.played += ms;
    };
    let next: Game | null = null;
    for (;;) {
      if (!next) {
        this.g = null;
        await this.backdrop();
        const got = await titlePage(this.app.ui);
        await fade(true, 300);
        this.app.scene.sway = false;
        if ('def' in got) {
          await playTrial(this.app, got);
          continue;
        }
        next = got;
        if (Date.now() - got.saved > AWAY && soFar(got).length) await openSaid(got, true).closed;
      }
      this.g = next;
      this.app.talk.look = (who) => {
        const p = this.g?.party.find((q) => q.id === who);
        return p ? lookOf(p) : who;
      };
      this.app.talk.onSaid = (t) => this.g && hear(this.g, t);
      next = await this.play(next);
    }
  }
  private async backdrop() {
    const s = this.app.scene;
    const d = battleOf('bridge');
    s.load(fieldOf(d.map), 'dawn', [], 3);
    s.zoom = 1.05;
    s.sway = true;
    s.look(11, 7, true);
    playMusic('title');
    await fade(false, 600);
  }

  /** Plays on from wherever a game stands. Resolves to a game to go on with instead, or null for the title. */
  private async play(g: Game): Promise<Game | null> {
    for (;;) {
      if (g.broken !== undefined) {
        delete g.broken;
        await this.sorry(g);
        continue;
      }
      if (g.fight && !BATTLES.some((b) => b.id === g.fight!.id)) delete g.fight;
      if (g.fight) {
        const id = g.fight.id;
        const main = ROUTE[g.step];
        // once won, the route sees by itself that it can go on
        const how = await this.battle(g, battleOf(id), true);
        if (how === 'title') return null;
        if (how === 'left' && main?.k === 'battle' && main.id === id) {
          const r = await this.fallBack(g);
          if (r !== 'on') return r === 'load' ? pending.load : null;
        }
        continue;
      }
      g.step = Math.min(g.step, ROUTE.length - 1);
      const st: Step | undefined = ROUTE[g.step];
      this.keep(g);
      if (!st) return null;
      switch (st.k) {
        case 'chapter':
          // a chapter opens with a battle, so here is a chance to get ready for it
          if (st.n > 1) {
            const r = await this.rest(g);
            if (r !== 'on') return r === 'load' ? pending.load : null;
          }
          await chapterStart(this.app.ui, st.n, st.title);
          g.step++;
          break;
        case 'scene':
          await this.scene(g, st.id);
          g.step++;
          break;
        case 'join': {
          this.join(g, st.who);
          for (const i of st.items ?? []) give(g, i);
          g.step++;
          break;
        }
        case 'battle': {
          // won already: the page was closed over its results
          const how = g.done[st.id] ? 'won' : await this.battle(g, battleOf(st.id));
          if (how === 'title') return null;
          if (how === 'won') g.step++;
          else {
            const r = await this.fallBack(g);
            if (r !== 'on') return r === 'load' ? pending.load : null;
          }
          break;
        }
        case 'camp': {
          await this.owed(g);
          if (st.to !== 'next') this.fair(g, battleOf(st.to));
          const r = await this.camp(g, st);
          if (r === 'title') return null;
          if (r === 'load') return pending.load;
          if (r === 'on') g.step++;
          break;
        }
        case 'end':
          await chapterEnd(this.app.ui, g, st.n);
          g.step++;
          break;
      }
    }
  }
  /** The last camp of this chapter. There is none before a chapter's first battle. */
  private campBefore(g: Game) {
    for (let i = Math.min(g.step, ROUTE.length - 1); i >= 0 && ROUTE[i].k !== 'chapter'; i--) if (ROUTE[i].k === 'camp') return i;
    return null;
  }
  private toCamp(g: Game): boolean {
    const i = this.campBefore(g);
    if (i === null) return false;
    g.step = i;
    return true;
  }
  /** Out of a battle of the story without having won it: back to the camp, or to the stop before a chapter's first battle. The very first battle has neither, and leads to the title. */
  private async fallBack(g: Game): Promise<RestEnd> {
    if (this.toCamp(g)) return 'on';
    return this.chapter(g).n > 1 ? this.rest(g) : 'title';
  }
  private chapter(g: Game) {
    return ROUTE.slice(0, g.step + 1).filter((q): q is Step & { k: 'chapter' } => q.k === 'chapter').at(-1)!;
  }
  /** A stop before a chapter's first battle: gear, the merchant and the saves, without a camp of its own. */
  private async rest(g: Game): Promise<RestEnd> {
    const { n } = this.chapter(g);
    const next = ROUTE.slice(g.step).find((q): q is Step & { k: 'battle' } => q.k === 'battle')!;
    this.fair(g, battleOf(next.id));
    const r = await new Rest(this.app, g, { chapter: n, again: ROUTE[g.step].k === 'battle' ? battleOf(next.id).name : null, tier: this.tier(g) }).run();
    this.keep(g);
    return r;
  }
  /** how far the merchant's stock has come */
  private tier(g: Game) {
    return BATTLES.filter((b) => g.done[b.id] && !SIDES.some((q) => q.battle === b.id)).length;
  }
  /** A battle that can't go on is dropped; everything before it is still there. */
  private async sorry(g: Game) {
    delete g.fight;
    if (ROUTE[g.step]?.k === 'battle') this.toCamp(g);
    this.keep(g);
    await fade(false, 1);
    await ask('This battle can’t be opened', 'Something in the save of this battle can’t be read, so it has to be fought again from the start. Everything before it is safe.', ['All right'], true);
  }
  private join(g: Game, who: string) {
    if (g.party.some((p) => p.id === who)) return;
    const up = g.party.filter((p) => !p.lost);
    g.party.push(newHero(who, Math.max(1, Math.round(up.reduce((a, p) => a + p.level, 0) / Math.max(1, up.length)))));
  }
  /** What comes after a battle off the road, unless it has been already: its scene, and whoever joins. Asked at every camp, so that closing the page in between loses nothing. */
  private async owed(g: Game) {
    for (const q of sidesOwed(g)) {
      // too late for the scene once the company has moved on
      if (q.scene && !has(g, `scene:${q.scene}`) && !(q.until && g.done[q.until])) await this.scene(g, q.scene);
      if (q.join) this.join(g, q.join);
      this.keep(g);
    }
  }
  private full = false;
  private keep(g: Game) {
    if (write('auto', g)) this.full = false;
    else if (!this.full) {
      this.full = true;
      void ask('This game can’t be saved', 'The browser has no room left for the save, or doesn’t allow this page to keep one. Until that changes, closing the page loses everything since the last save.', ['All right']);
    }
  }
  private async scene(g: Game, id: string) {
    const d = SCENES[id];
    if (!d) throw new Error(`no scene ${id}`);
    await fade(true, 1);
    this.app.scene.sway = false;
    await new Player(this.app.scene, this.app.talk, { look: (w) => lookOfVoice(this.app.talk.look(w)), flag: (f) => flag(g, f), with: (w) => g.party.some((p) => p.id === w && !p.lost), give: async (id) => {
      give(g, id);
      sfx('good');
      await ask(nameOf(id), `${GEARS[id]?.desc ?? ''} It’s in the wagon now, for someone to wear.`, ['Good']);
    } }).play(d);
    flag(g, `scene:${id}`);
  }

  /** Whoever has to fight alone is as good as the others, even if they have stayed behind until now. */
  private fair(g: Game, d: BattleDef) {
    const p = g.party.find((q) => q.id === d.alone && !q.lost);
    if (p) catchUp(p, meanLevel(g.party));
  }
  private async battle(g: Game, def0: BattleDef, resume = false): Promise<'won' | 'left' | 'title'> {
    const { app } = this;
    // a battle fought again keeps up with the company
    const again = !!g.done[def0.id];
    const def: BattleDef = {
      ...def0, level: levelFor(def0, g.party, again), ease: easeFor(def0, g.party), beats: again ? def0.beats?.map((q) => ({ ...q, say: undefined })) : def0.beats,
      ...(g.lasting ? {
        beats: (again ? def0.beats?.map((q) => ({ ...q, say: undefined })) : def0.beats)?.map((q) => (q.losses ? { ...q, losses: [...q.losses, { kind: 'dead' as const, id: 'joss' }], lossText: q.lossText === undefined ? undefined : withJoss(q.lossText) } : q)),
        losses: [...(def0.losses ?? []), { kind: 'dead' as const, id: 'joss' }], lossText: withJoss(def0.lossText) } : {}),
      must: def0.must?.filter((m) => !g.party.find((p) => p.id === m)?.lost),
    };
    let from = resume ? g.fight : undefined;
    if (!from) this.fair(g, def0);
    for (;;) {
      await fade(true, 1);
      const bag = Object.fromEntries(Object.entries(g.bag).filter(([k]) => !GEARS[k]));
      let f: Fight;
      try {
        f = new Fight(app.scene, app.ui, app.talk, {
          def, party: g.party, bag, resume: from ? { b: from.b, book: from.book } : undefined, lessons: def.id === 'bridge' ? (again ? undefined : FIRST) : LATER,
          taught: (id) => has(g, `taught:${id}`),
          learn: (id) => flag(g, `taught:${id}`),
          exit: this.campBefore(g) !== null ? 'Back to camp' : this.chapter(g).n > 1 ? 'Leave the battle' : 'Go to the title',
          said: () => void openSaid(g),
          kept: true,
          company: async () => {
            await openCompany(g).closed;
            this.keep(g);
          },
          keep: (b, book) => {
            g.fight = { id: def.id, b, book };
            this.keep(g);
          },
          struck: () => void g.strikes++,
        });
      } catch (e) {
        // what is kept of it can't even be shown
        console.error(e);
        for (const q of app.ui.querySelectorAll('.hud, .lesson')) q.remove();
        app.scene.battle = false;
        await this.sorry(g);
        return 'left';
      }
      app.fight = f;
      app.scene.zoom = phone() ? 1.4 : 1;
      await fade(false, 350);
      const e = await f.run();
      from = undefined;
      delete g.fight;
      if (e.how === 'broken') {
        // back to the last turn that was written down, or out of it
        const i = f.book.map((q) => !!q.snap).lastIndexOf(true);
        const b = i >= 0 ? mendBattle(JSON.parse(f.book[i].snap!)) : null;
        const book = f.book.slice(0, i);
        const n = await ask('Something went wrong', 'The battle can’t go on from here. That is a mistake in the game, not one of yours.', b ? ['Go back to the last turn', 'Leave the battle'] : ['Leave the battle'], true);
        if (b && n === 0) g.fight = from = { id: def.id, b, book };
      }
      if (e.how === 'won') {
        playMusic('victory');
        const out = settle(g, def, e.b);
        this.keep(g);
        await showResults(def, e.b, out);
        await askPromotion(g);
        this.keep(g);
      }
      await fade(true);
      app.fight = null;
      f.dispose();
      Win.closeAll();
      if (e.how === 'again' || from) continue;
      // it was written down as the turn began, and stays that way
      if (e.how === 'title') return 'title';
      this.keep(g);
      return e.how === 'won' ? 'won' : 'left';
    }
  }

  private async camp(g: Game, st: Step & { k: 'camp' }): Promise<'on' | 'stay' | 'title' | 'load'> {
    const won = (id: string) => !!g.done[id];
    const chapter = [...ROUTE.slice(0, g.step)].reverse().find((q): q is Step & { k: 'chapter' } => q.k === 'chapter');
    const spot = SPOTS[st.to];
    let picked: string | null = null;
    const c = new Camp(this.app, g, {
      at: st.at, won, tier: this.tier(g),
      next: spot ? (spot.name === battleOf(st.to).name ? spot.name : `${battleOf(st.to).name} (${spot.name})`) : `The road goes on in chapter ${LIVE + 1}, which isn’t written yet.`, chapter: chapter ? `Chapter ${chapter.n}: ${chapter.title}` : '',
      out: async () => {
        const nodes: Node[] = [];
        const here = chapter?.n ?? 1;
        for (const b of BATTLES) {
          const p = SPOTS[b.id];
          const side = SIDES.find((q) => q.battle === b.id);
          // battles of earlier chapters are behind the company, but for side battles it can still get to
          const near = !!side && !won(b.id) && this.open(g, side);
          if (!p || (b.chapter !== here && !near)) continue;
          const kind = b.id === st.to ? 'main' : won(b.id) ? 'done' : near ? 'side' : null;
          if (kind) nodes.push({ id: b.id, x: p.x, y: p.y, text: p.text, name: b.name, place: p.name, kind, def: b, deeds: g.done[b.id]?.deeds, level: b.level, soon: near && side.until === st.to ? 'This won’t wait past the next battle on the road.' : undefined });
        }
        const last = nodes.filter((n) => n.soon).map((n) => n.name);
        const main = nodes.find((n) => n.kind === 'main');
        if (main && last.length) main.soon = `${[last.slice(0, -1).join(', '), last.at(-1)].filter(Boolean).join(' and ')} won’t wait past this battle.`;
        if (!nodes.length) return false;
        picked = await openMap(nodes, FALLEN(won));
        const missed = picked === st.to && !won(picked) ? c.talks().filter((t) => t.until === picked) : [];
        if (missed.length) {
          const text = missed.length > 1 ? `People in camp still have ${missed.length} things to talk about, and after this battle nobody will bring them up again.` : `There is still a talk to be had in camp, “${missed[0].title}”. After this battle nobody will bring it up again.`;
          if ((await ask('Set out now?', text, ['Stay a while', 'Set out'])) !== 1) picked = null;
        }
        return !!picked;
      },
    });
    const e = await c.run();
    if (e !== 'out') return e;
    if (picked === st.to) return 'on';
    const side = SIDES.find((q) => q.battle === picked);
    if (!g.done[picked!] && side?.before) await this.scene(g, side.before);
    return (await this.battle(g, battleOf(picked!))) === 'title' ? 'title' : 'stay';
  }
  private open(g: Game, q: Side) {
    return !!g.done[q.after] && (!q.needs || g.party.some((p) => p.id === q.needs && !p.lost)) && !(q.until && g.done[q.until]);
  }
}
