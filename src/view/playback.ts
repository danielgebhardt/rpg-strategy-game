/** Plays what the rules say has happened, one thing after another, on the battlefield. The rules are already done by then. */
import { inOut, linear, outQuad } from '../gfx/anim';
import { skillOf } from '../rules/battle';
import { byId } from '../rules/grid';
import type { Battle, Ev, StatusId } from '../rules/types';
import { isBad } from '../rules/battle';
import { STATUS } from '../data/words';
import { nameOf } from '../data/items';
import { SKILLS } from '../data/skills';
import type { Actor } from './actor';
import type { Scene } from './scene';
import { CASTS, GLOOM, playSpell, SHOTS } from './spells';
import { topOf } from './space';
import { sfx } from '../audio';

export interface Hooks {
  /** a number or a word over someone's head */
  float(id: string, text: string, cls: string): void;
  /** a line across the top of the field */
  banner(text: string, cls?: string, ms?: number): Promise<void> | void;
  /** bars and cards may have changed */
  refresh(): void;
  /** the story has something to say */
  beat(id: string): Promise<void>;
  statuses(id: string): StatusId[];
}

const SOFT = new Set<Ev['t']>(['dmg', 'heal', 'miss', 'st', 'mp', 'stolen', 'xp']);
const AURA: Partial<Record<StatusId, number>> = { poison: 0x60c040, stun: 0xe0d060, slow: 0x4080c0, blind: 0x202030, hidden: 0x304060 };

export class Playback {
  /** how the leap that has just begun lands */
  private leapt = 'vault';
  /** where the last blow came from */
  private from: { x: number; z: number } | null = null;
  constructor(private s: Scene, private hooks: Hooks) {}

  async play(b: Battle, evs: Ev[]) {
    for (let i = 0; i < evs.length; ) {
      if (SOFT.has(evs[i].t)) {
        // what one blow does to everyone it touches shows at once
        const lot: Ev[] = [];
        const seen = new Set<string>();
        while (i < evs.length && SOFT.has(evs[i].t)) {
          const e = evs[i] as Ev & { id: string };
          if ((e.t === 'dmg' || e.t === 'miss') && seen.has(e.id)) break;
          if (e.t === 'dmg' || e.t === 'miss') seen.add(e.id);
          lot.push(e);
          i++;
        }
        await Promise.all(lot.map((e) => this.soft(e)));
        this.hooks.refresh();
        continue;
      }
      if (evs[i].t === 'tile') {
        // the field already is as it will be: one drawing does for all the tiles that changed together
        const lot: (Ev & { t: 'tile' })[] = [];
        for (let e = evs[i]; e?.t === 'tile'; e = evs[++i]) lot.push(e);
        await this.tiles(lot);
        continue;
      }
      if (evs[i].t === 'crumble' || (evs[i].t === 'shove' && (evs[i] as Ev & { t: 'shove' }).wash)) {
        // the ground goes, and everyone who stood on it goes with it: all at once, and what the river costs them after that
        const first = evs[i].t === 'crumble' ? [evs[i++]] : [];
        const lot: Ev[] = [];
        const cost: Ev[] = [];
        for (let e = evs[i]; e && ((e.t === 'shove' && e.wash) || (e.t === 'dmg' && e.how === 'river')); e = evs[++i]) (e.t === 'dmg' ? cost : lot).push(e);
        await Promise.all([...first, ...lot].map((e) => this.one(b, e)));
        await Promise.all(cost.map((e) => this.soft(e)));
        this.hooks.refresh();
        continue;
      }
      await this.one(b, evs[i++]);
    }
    this.settle(b);
  }
  /** Puts everybody where the rules have them. */
  settle(b: Battle) {
    for (const u of b.units) {
      const a = this.s.actors.get(u.id);
      if (!a) continue;
      a.hp = u.hp;
      if (u.hp > 0 && a.down) a.rise();
      if (u.hp <= 0 && !a.down) a.fall();
      if (u.hp > 0) a.strike(null);
      a.walk(false);
      a.jump(0);
      a.dir = u.dir;
      a.setLook(u.look);
      if (u.hp > 0 && (a.x !== u.x || a.y !== u.y)) (a.x = u.x), (a.y = u.y);
      a.settle();
      const st = u.st.find((q) => AURA[q.id] !== undefined);
      a.aura = st ? AURA[st.id]! : null;
      if (!st) a.flash(0xffffff, 0);
      a.alpha(u.hp > 0 && u.st.some((q) => q.id === 'hidden') ? 0.45 : 1);
    }
    this.hooks.refresh();
  }

  private act(id: string) {
    return this.s.actors.get(id);
  }
  private head(a: Actor) {
    const p = a.group.position;
    return { x: p.x, y: p.y + a.tall * 0.5, z: p.z };
  }

  private async soft(e: Ev) {
    const { s, hooks } = this;
    switch (e.t) {
      case 'dmg': {
        const a = this.act(e.id);
        if (!a) return;
        a.hp = e.hp;
        const how = e.how ? ({ poison: 'poison', fire: 'fire', river: 'the river', fall: 'the fall', trap: 'trap', thorns: 'thorns', bump: 'collision', blast: 'blast', doom: 'doom' } as Record<string, string>)[e.how] : e.side === 'back' ? 'from behind' : '';
        hooks.float(e.id, String(e.n), `dmg${e.side === 'back' ? ' crit' : ''}`);
        if (how) hooks.float(e.id, how, 'small');
        sfx(e.how === 'river' ? 'splash' : e.how === 'fire' || e.how === 'blast' ? 'fire' : e.how === 'poison' ? 'poison' : 'hit');
        a.strike('hurt');
        const [x, z] = [a.group.position.x, a.group.position.z];
        hooks.refresh();
        // a blow stops the picture for an instant and rocks whoever it lands on, harder the more it takes
        const weight = Math.min(1, e.n / Math.max(1, a.mhp * 0.45));
        const [bx, bz] = this.from && !e.how ? [x - this.from.x, z - this.from.z] : [0, 0];
        const bl = Math.hypot(bx, bz);
        const back = bl > 0.1 ? 0.1 + 0.18 * weight : 0;
        if (back) {
          s.punch = Math.max(s.punch, 0.03 + 0.06 * weight);
          if (weight > 0.35) s.stage.shake(0.05 + 0.12 * weight, 180);
          a.flash(0xffffff, 0.95);
          await s.anim.wait(35 + 45 * weight);
        }
        await s.anim.run(240, (k) => {
          a.flash(k < 0.25 ? 0xffffff : 0xff4030, (1 - k) * 0.8);
          const w = Math.sin(k * 26) * 0.05 * (1 - k);
          const r = back * (k < 0.2 ? k / 0.2 : 1 - ((k - 0.2) / 0.8) ** 0.7);
          a.group.position.x = x + w + (bl ? (bx / bl) * r : 0);
          a.group.position.z = z - w + (bl ? (bz / bl) * r : 0);
        });
        a.group.position.x = x;
        a.group.position.z = z;
        a.flash(0xffffff, 0);
        if (e.hp > 0) a.strike(null);
        return;
      }
      case 'heal': {
        const a = this.act(e.id);
        if (a) a.hp = e.hp;
        hooks.float(e.id, `+${e.n}`, 'heal');
        sfx('heal');
        return s.anim.wait(220);
      }
      case 'mp':
        hooks.float(e.id, `+${e.n} MP`, 'mp');
        return s.anim.wait(200);
      case 'miss': {
        hooks.float(e.id, 'Miss', 'miss');
        sfx('miss');
        const a = this.act(e.id);
        if (!a) return;
        const p = a.group.position;
        const [x, z] = [p.x, p.z];
        const [q, r] = [Math.cos(s.stage.yaw) * 0.3, -Math.sin(s.stage.yaw) * 0.3];
        await s.anim.run(260, (k) => {
          const w = Math.sin(k * Math.PI);
          p.x = x + q * w;
          p.z = z + r * w;
        });
        return;
      }
      case 'st':
        if (e.on) hooks.float(e.id, STATUS[e.st].name, isBad(e.st) ? 'bad' : 'good'), sfx(isBad(e.st) ? 'bad' : 'good');
        return s.anim.wait(e.on ? 160 : 1);
      case 'stolen':
        hooks.float(e.id, e.item ? nameOf(e.item) : `${e.gold} gold`, 'good');
        sfx('coin');
        return s.anim.wait(420);
      default:
        return;
    }
  }

  private async one(b: Battle, e: Ev): Promise<void> {
    const { s, hooks } = this;
    const { anim } = s;
    switch (e.t) {
      case 'turn': {
        const u = byId(b, e.id);
        // the camera has no business with someone who only stands there
        if (u?.asleep !== undefined || u?.ai === 'still') return;
        s.lookAt(e.id);
        hooks.refresh();
        return anim.wait(120);
      }
      case 'walk': {
        const a = this.act(e.id);
        if (!a) return;
        // one glide over the whole way, tile by tile inside it
        const way: [number, number][] = [[a.x, a.y], ...e.path];
        const pace = Math.max(112, 168 - e.path.length * 6);
        const legs = e.path.map(([x, y], i) => {
          const [x0, y0] = way[i];
          const [h0, h1] = [topOf(s.field, x0, y0), topOf(s.field, x, y)];
          const hop = Math.abs(h1 - h0) > 0.15;
          return { x0, y0, x, y, h0, h1, hop, ms: hop ? 190 + Math.min(120, Math.abs(h1 - h0) * 45) : pace };
        });
        const all = legs.reduce((q, l) => q + l.ms, 0);
        let on = -1;
        const arrive = (i: number) => {
          const l = legs[i];
          [a.x, a.y] = [l.x, l.y];
          a.settle();
          if (l.hop) s.fx.emit(5, { x: l.x + 0.5, y: l.h1 + 0.05, z: l.y + 0.5 }, 0xc8bca0, { v: 0.9, up: 0.5, g: 3, life: 300, size: 0.08, glow: 0.9 });
          if (s.field.t[l.y * s.field.w + l.x] === 'shallow') s.fx.emit(6, { x: l.x + 0.5, y: l.h1 + 0.1, z: l.y + 0.5 }, 0xc0e8f0, { v: 0.8, up: 1.6, g: 6, life: 360, size: 0.07, glow: 1.2 });
        };
        const begin = (i: number) => {
          const l = legs[i];
          a.dir = l.x > l.x0 ? 1 : l.x < l.x0 ? 3 : l.y > l.y0 ? 2 : 0;
          sfx('step');
          s.look(l.x + 0.5, l.y + 0.5);
        };
        a.walk(true);
        await anim.run(all, (k) => {
          let t = k * all;
          let i = 0;
          while (i < legs.length - 1 && t > legs[i].ms) t -= legs[i++].ms;
          while (on < i) {
            if (on >= 0) arrive(on);
            begin(++on);
          }
          const l = legs[i];
          const q = Math.min(1, t / l.ms);
          const up = l.h1 > l.h0;
          a.at(l.x0 + 0.5 + (l.x - l.x0) * q, l.h0 + (l.h1 - l.h0) * (l.hop ? (up ? Math.min(1, q * 1.6) : Math.max(0, (q - 0.4) / 0.6) ** 2) : q), l.y0 + 0.5 + (l.y - l.y0) * q);
          a.jump(l.hop ? Math.sin(q * Math.PI) * 0.3 : 0);
        }, linear);
        a.jump(0);
        if (legs.length) arrive(legs.length - 1);
        a.walk(false);
        a.dir = e.dir;
        return;
      }
      case 'wind': {
        const a = this.act(e.id);
        const k = skillOf(e.skill);
        if (a) a.strike('cast0'), (a.dir = byId(b, e.id)?.dir ?? a.dir);
        hooks.float(e.id, k.name, 'name');
        sfx('charge');
        if (a) s.fx.emit(18, this.head(a), 0xffe0a0, { v: 0.2, inward: 1.6, spread: { x: 0.9, y: 0.9, z: 0.4 }, life: 520, size: 0.1, glow: 2 });
        s.over.show('cast', e.tiles);
        await anim.wait(520);
        hooks.refresh();
        return;
      }
      case 'use':
        return this.use(b, e);
      case 'follow': {
        const a = this.act(e.id);
        const t = this.act(e.on);
        if (!a || !t) return;
        hooks.float(e.id, 'Flank!', 'good');
        a.dir = byId(b, e.id)?.dir ?? a.dir;
        await this.melee(a, t, 'slash');
        return;
      }
      case 'counter': {
        const a = this.act(e.id);
        const t = this.act(e.on);
        if (!a) return;
        hooks.float(e.id, e.name, 'good');
        await anim.wait(160);
        if (t && t !== a) {
          a.dir = t.x > a.x ? 1 : t.x < a.x ? 3 : t.y > a.y ? 2 : 0;
          if (e.name === 'Return Shot') await this.ranged(a, t, 'arrow');
          else await this.melee(a, t, 'slash');
        }
        return;
      }
      case 'face': {
        const a = this.act(e.id);
        if (a) a.dir = e.dir;
        hooks.float(e.id, 'Turned around', 'good');
        return anim.wait(160);
      }
      case 'cover': {
        hooks.float(e.id, 'Cover!', 'good');
        const a = this.act(e.id);
        a?.strike('guard');
        return anim.wait(260);
      }
      case 'fall': {
        const a = this.act(e.id);
        if (!a) return;
        sfx('fall');
        const u = byId(b, e.id);
        a.strike('hurt');
        await anim.run(300, (k) => a.flash(0xffffff, k * 0.7));
        a.flash(0xffffff, 0);
        a.fall();
        if (u?.side === 'foe' || u?.thing || !u) {
          await anim.run(420, (k) => a.alpha(1 - k));
          s.fx.emit(16, { ...this.head(a), y: a.group.position.y + 0.2 }, 0xd8d0c8, { v: 0.8, up: 0.9, life: 620, size: 0.14, glow: 0.9 });
          a.group.visible = false;
        } else await anim.wait(260);
        hooks.refresh();
        return;
      }
      case 'rise': {
        const a = this.act(e.id);
        const u = byId(b, e.id);
        if (a && u) a.rise(), (a.hp = u.hp), (a.group.visible = true);
        hooks.refresh();
        return anim.wait(260);
      }
      case 'gone': {
        const a = this.act(e.id);
        if (a) await anim.run(420, (k) => a.alpha(1 - k));
        s.remove(e.id);
        hooks.refresh();
        return;
      }
      case 'come': {
        const first = byId(b, e.ids[0]);
        if (first) s.look(first.x + 0.5, first.y + 0.5);
        await anim.wait(320);
        sfx('come');
        const as = e.ids.map((id) => byId(b, id)).filter((u) => !!u).map((u) => s.add(u!));
        hooks.refresh();
        await anim.run(460, (k) => as.forEach((a) => a.alpha(k)));
        return anim.wait(200);
      }
      case 'side': {
        const u = byId(b, e.id);
        const a = this.act(e.id);
        if (!u || !a) return;
        a.setSide(u.side);
        s.look(a.x + 0.5, a.y + 0.5);
        a.strike('cheer');
        sfx('good');
        s.fx.emit(20, this.head(a), 0x90d0ff, { v: 0.6, up: 1.4, life: 620, size: 0.11, glow: 2 });
        hooks.refresh();
        return anim.wait(380);
      }
      case 'crumble': {
        const [cx, cy] = [e.tiles.reduce((q, t) => q + t[0], 0) / e.tiles.length, e.tiles.reduce((q, t) => q + t[1], 0) / e.tiles.length];
        s.look(cx + 0.5, cy + 0.5);
        sfx('break');
        s.stage.shake(0.3, 620);
        for (const [x, y] of e.tiles) s.fx.emit(9, { x: x + 0.5, y: 1, z: y + 0.5 }, 0xb09068, { v: 1.8, up: 2.4, g: 7, life: 760, size: 0.17, glow: 1 });
        s.rebuild(true);
        await anim.wait(340);
        sfx('splash');
        return anim.wait(260);
      }
      case 'shove': {
        const a = this.act(e.id);
        if (!a) return;
        const p = a.group.position.clone();
        const [x, y] = e.to;
        if (e.bump) {
          const u = byId(b, e.id);
          sfx('bump');
          if (u) await anim.run(120, (k) => a.group.position.setX(p.x + Math.sin(k * Math.PI) * 0.12));
          a.group.position.copy(p);
          return;
        }
        a.strike('hurt');
        const h = topOf(s.field, x, y);
        if (e.wash) {
          // under, and out again on the bank
          sfx('splash');
          s.fx.emit(26, { x: p.x, y: p.y + 0.2, z: p.z }, 0xc0e8f4, { v: 1.8, up: 3, g: 7, life: 640, size: 0.13, glow: 1.3 });
          await anim.run(260, (k) => (a.group.position.setY(p.y - k * 0.9), a.alpha(1 - k)));
          [a.x, a.y] = [x, y];
          a.settle();
          await anim.run(300, (k) => a.alpha(k));
          return;
        }
        await anim.run(130 + e.drop * 26, (k) => {
          const f = Math.min(1, k * (1 + e.drop * 0.25));
          a.at(p.x + (x + 0.5 - p.x) * f, p.y + (h - p.y) * (e.drop ? Math.max(0, k * k) : f), p.z + (y + 0.5 - p.z) * f);
        }, linear);
        [a.x, a.y] = [x, y];
        a.settle();
        if (e.drop > 1) {
          sfx('thud');
          s.stage.shake(0.08 + e.drop * 0.02, 200);
          s.fx.emit(12, { x: x + 0.5, y: h + 0.1, z: y + 0.5 }, 0xc0b090, { v: 1.4, up: 1, g: 4, life: 420, size: 0.12, glow: 1 });
        }
        return;
      }
      case 'leap': {
        const a = this.act(e.id);
        if (!a) return;
        const p = a.group.position.clone();
        const [x, y] = e.to;
        const h = topOf(s.field, x, y);
        a.strike('cheer');
        sfx('jump');
        s.look(x + 0.5, y + 0.5);
        await anim.run(430, (k) => (a.at(p.x + (x + 0.5 - p.x) * k, p.y + (h - p.y) * k, p.z + (y + 0.5 - p.z) * k), a.jump(Math.sin(k * Math.PI) * 2)), linear);
        a.jump(0);
        [a.x, a.y] = [x, y];
        a.settle();
        a.strike('strike');
        await playSpell(this.leapt, { s, from: this.head(a), to: this.head(a), tiles: [[x, y]], close: true });
        sfx('thud');
        return anim.wait(120);
      }
      case 'swap': {
        const [p, q] = [this.act(e.a), this.act(e.b)];
        if (!p || !q) return;
        for (const a of [p, q]) s.fx.emit(22, this.head(a), 0xb8b0c0, { v: 1.2, life: 520, size: 0.22, glow: 0.8 });
        await anim.wait(160);
        [p.x, p.y, q.x, q.y] = [q.x, q.y, p.x, p.y];
        p.settle();
        q.settle();
        return anim.wait(200);
      }
      case 'ruin':
        sfx('break');
        s.fx.emit(18, { x: e.x + 0.5, y: topOf(s.field, e.x, e.y) + 0.2, z: e.y + 0.5 }, 0x8a7a60, { v: 2, up: 2, g: 8, life: 560, size: 0.12, glow: 1 });
        return anim.wait(160);
      case 'obj':
        s.rebuild();
        if (e.bang) {
          sfx('boom');
          s.stage.shake(0.34, 460);
          const at = { x: e.x + 0.5, y: topOf(s.field, e.x, e.y) + 0.6, z: e.y + 0.5 };
          s.fx.glow(at, 0xff6a20, 5.4, 620);
          s.fx.emit(60, at, 0xff9a40, { v: 4, up: 2.4, life: 760, size: 0.24, glow: 3, drag: 2.4 });
          s.fx.emit(26, at, 0x40343a, { v: 2, up: 2, life: 1200, size: 0.4, glow: 0.7, drag: 2 });
          return anim.wait(260);
        }
        sfx('break');
        s.fx.emit(18, { x: e.x + 0.5, y: topOf(s.field, e.x, e.y) + 0.3, z: e.y + 0.5 }, 0xb08a58, { v: 2.4, up: 2, g: 8, life: 560, size: 0.13, glow: 1 });
        return anim.wait(140);
      case 'z':
        s.rebuild();
        for (const a of s.actors.values()) a.settle();
        return anim.wait(200);
      case 'tide':
        sfx('splash');
        await hooks.banner(e.up ? 'The water rises.' : 'The water falls.', 'tide');
        return;
      case 'phase': {
        const a = this.act(e.id);
        const u = byId(b, e.id);
        if (!a || !u) return;
        s.lookAt(e.id);
        await anim.wait(240);
        sfx('phase');
        a.strike('cheer');
        a.setLook(u.look);
        void s.fx.quad('ring', this.head(a), 4, 4, 0xffd080, 640);
        s.stage.shake(0.18, 400);
        return anim.wait(420);
      }
      case 'say':
        await hooks.banner(e.text, 'say', 1500 + e.text.length * 32);
        return;
      case 'beat':
        this.settle(b);
        await hooks.beat(e.id);
        return;
      case 'round':
        hooks.refresh();
        return;
      default:
        return;
    }
  }
  private tiles(lot: (Ev & { t: 'tile' })[]) {
    const { s } = this;
    if (lot.some((e) => e.id === 'fire')) sfx('fire');
    // ice covers the water and gives it back, and what has burnt down is bare ground
    if (lot.some((e) => e.id === 'ice' || e.id === null)) s.rebuild();
    else s.effects();
    return s.anim.wait(Math.min(160, 45 * lot.length));
  }

  private async use(b: Battle, e: Ev & { t: 'use' }) {
    const { s, hooks } = this;
    const a = this.act(e.id);
    if (!a) return;
    const k = skillOf(e.skill);
    s.over.clear('cast');
    a.dir = e.dir;
    const u = byId(b, e.id);
    if (e.skill !== 'attack') hooks.float(e.id, k.name, 'name');
    const look = k.look ?? (e.skill === 'attack' ? (u?.weapon === 'bow' ? 'arrow' : u?.weapon === 'claw' ? 'bite' : u?.weapon === 'spear' ? 'thrust' : u?.weapon === 'hammer' ? 'bash' : u?.weapon === 'axe' ? 'chop' : 'slash') : 'slash');
    s.look((a.x + e.x) / 2 + 0.5, (a.y + e.y) / 2 + 0.5);
    if (k.leap) {
      this.leapt = k.look === 'comet' ? 'comet' : 'vault';
      a.strike('guard');
      await s.anim.wait(180);
      return;
    }
    this.from = k.kind === 'phys' ? { x: a.group.position.x, z: a.group.position.z } : null;
    const to = { x: e.x + 0.5, y: topOf(s.field, e.x, e.y) + 0.65, z: e.y + 0.5 };
    const tiles = e.tiles.length ? e.tiles : ([[e.x, e.y]] as [number, number][]);
    if (CASTS.has(look)) {
      a.strike('cast0');
      sfx('cast');
      const hue = ({ fire: 0xff9040, ice: 0x90d8ff, bolt: 0xb0c8ff, dark: 0xa070f0, light: 0xffe8a0 } as Record<string, number>)[k.elem ?? ''] ?? (k.kind === 'heal' ? 0x90f0a0 : 0xffe8b0);
      s.fx.emit(18, this.head(a), hue, { v: 0.2, inward: 1.8, spread: { x: 0.9, y: 0.9, z: 0.4 }, life: 400, size: 0.1, glow: 2.2 });
      // a sign on the ground under whoever casts, and the light goes down around it
      const p = a.group.position;
      void s.fx.quad('mark', { x: p.x, y: p.y + 0.04, z: p.z }, 1.7, 1.7, hue, 620, { flat: true, each: (m, q) => m.scale.setScalar(1.75 * Math.min(1, q * 5) * (q > 0.85 ? (1 - q) / 0.15 : 1)) });
      const gloom = GLOOM[look];
      if (gloom) s.fx.dim(...gloom);
      await s.anim.wait(340);
      a.strike('cast1');
      sfx(({ fire: 'fire', ice: 'ice', bolt: 'bolt', light: 'light', dark: 'dark' } as Record<string, string>)[k.elem ?? ''] ?? (k.kind === 'heal' ? 'heal' : look === 'bell' ? 'bell' : 'good'));
      await playSpell(look, { s, from: this.head(a), to, tiles, close: false });
      await s.anim.wait(120);
      s.fx.dim(0, 0);
      return;
    }
    if (SHOTS.has(look)) {
      a.strike('wind');
      sfx('draw');
      await s.anim.wait(260);
      a.strike('strike');
      sfx('shoot');
      await playSpell(look, { s, from: this.head(a), to, tiles, close: false });
      void s.anim.wait(220).then(() => a.down || a.strike(null));
      return;
    }
    await this.swing(a, to, look, tiles);
  }
  private async swing(a: Actor, to: { x: number; y: number; z: number }, look: string, tiles: [number, number][]) {
    const { s } = this;
    const p = a.group.position.clone();
    const d = Math.hypot(to.x - p.x, to.z - p.z) || 1;
    const go = Math.min(0.34, d * 0.34);
    const [dx, dz] = [((to.x - p.x) / d) * go, ((to.z - p.z) / d) * go];
    a.strike('wind');
    await s.anim.run(170, (k) => a.group.position.set(p.x - dx * 0.35 * k, p.y, p.z - dz * 0.35 * k), outQuad);
    this.from = { x: p.x, z: p.z };
    a.strike('strike');
    sfx(look === 'bash' || look === 'quake' ? 'swingbig' : 'swing');
    await s.anim.run(75, (k) => a.group.position.set(p.x - dx * 0.35 + dx * 1.35 * k, p.y, p.z - dz * 0.35 + dz * 1.35 * k), linear);
    await playSpell(look, { s, from: this.head(a), to, tiles, close: true });
    void (async () => {
      await s.anim.wait(90);
      if (a.down) return;
      a.strike('follow');
      await s.anim.run(200, (k) => a.group.position.set(p.x + dx * (1 - k), p.y, p.z + dz * (1 - k)), inOut);
      if (!a.down) a.strike(null);
    })();
  }
  private melee(a: Actor, t: Actor, look: string) {
    const p = t.group.position;
    return this.swing(a, { x: p.x, y: p.y + 0.65, z: p.z }, look, [[t.x, t.y]]);
  }
  private async ranged(a: Actor, t: Actor, look: string) {
    a.strike('wind');
    await this.s.anim.wait(220);
    a.strike('strike');
    sfx('shoot');
    await playSpell(look, { s: this.s, from: this.head(a), to: this.head(t), tiles: [[t.x, t.y]], close: false });
    a.strike(null);
  }
}
export { SKILLS };
