/** Plays the scenes that story/script.ts reads. */
import { pathTo } from '../rules/grid';
import { STEP, type Battle, type Dir, type Unit } from '../rules/types';
import type { Line } from '../rules/setup';
import { readScript, type SceneDef } from '../story/script';
import { fieldOf } from '../data/fields';
import type { Scene } from '../view/scene';
import type { Talk } from '../ui/talk';
import { lookOfVoice } from '../ui/portrait';
import { playMusic, sfx } from '../audio';
import { h } from '../ui/dom';
import type { Frame } from '../art/figure';
import { FRAMES } from '../art/figure';
import { unarmed } from '../art/people';

const curtain = h('div', 'curtain');
export async function fade(on: boolean, ms = 420) {
  if (!curtain.parentElement) document.getElementById('ui')!.append(curtain);
  curtain.style.transitionDuration = `${ms}ms`;
  void curtain.offsetWidth;
  curtain.classList.toggle('on', on);
  await new Promise((r) => setTimeout(r, ms));
}
const card = h('div', 'placecard');

/** Someone in a scene: nobody's turn, nobody's side. */
export const extra = (id: string, look: string, x: number, y: number, dir: Dir): Unit => ({
  id, name: id, side: 'guest', level: 1, kind: '', look, x, y, dir, hp: 1, mhp: 1, mp: 0, mmp: 0, atk: 0, mag: 0, def: 0, res: 0, spd: 1, move: 99, jump: 30, eva: 0, ct: 0, weapon: 'sword', reach: [1, 1], skills: [], perks: ['surefoot', 'swim'], st: [],
});

export class Player {
  private us = new Map<string, Unit>();
  private calm: string[] | undefined;
  private quick = false;
  private walks: Promise<void>[] = [];
  constructor(private s: Scene, private talk: Talk, private o: { /** is this one in the company, and well enough to be here? */ with?: (who: string) => boolean; look?: (who: string) => string; flag?: (f: string) => void; give?: (id: string) => Promise<void> } = {}) {}

  async play(d: SceneDef) {
    const { s, talk } = this;
    let f = fieldOf(d.map);
    s.load(f, d.light, [], d.map.view ?? 0);
    s.zoom = d.zoom ?? 1.25;
    this.calm = d.calm;
    s.look(f.w / 2, f.h / 2, true);
    document.body.classList.add('scene');
    talk.onSpeak = (who) => who && this.us.has(who) && s.lookAt(who);
    const cues = readScript(d.script).filter((c) => !c.if || (this.o.with?.(c.if) ?? true));
    let open = false;
    this.quick = false;
    for (let i = 0; i < cues.length; ) {
      const c = cues[i];
      if ('say' in c) {
        const lines: Line[] = [];
        for (; i < cues.length && 'say' in cues[i]; i++) lines.push((cues[i] as { say: Line }).say);
        // skipped, but it can be read later
        if (this.quick) {
          talk.heard(lines);
          continue;
        }
        if (!open) (open = true), await fade(false);
        await talk.say(lines);
        if (talk.skipped) {
          await fade(true, 200);
          this.quick = true;
        }
        continue;
      }
      i++;
      if (!open && !['at', 'look', 'zoom', 'turn', 'music', 'light', 'black', 'title', 'fire', 'face', 'pose'].includes(c.do)) (open = true), await fade(false);
      if (c.do === 'clear') open = true;
      if (c.do === 'later') {
        f = fieldOf(d.later!);
        this.us.clear();
        s.load(f, s.light, [], d.map.view ?? 0);
        continue;
      }
      await this.cue(c.do, c.a, f);
    }
    await Promise.all(this.walks);
    await fade(true, this.quick ? 1 : 420);
    card.classList.remove('on');
    document.body.classList.remove('scene');
    talk.onSpeak = () => {};
    s.zoom = 1;
    this.us.clear();
  }

  private async cue(k: string, a: string[], f: ReturnType<typeof fieldOf>) {
    const { s, quick } = this;
    const xy = (t: string): [number, number] => {
      const u = this.us.get(t);
      if (u) return [u.x, u.y];
      const [x, y] = t.split(',').map(Number);
      return [x, y];
    };
    switch (k) {
      case 'at': {
        const [who, p, d = '2'] = a;
        const [x, y] = xy(p);
        const look = this.o.look?.(who) ?? lookOfVoice(who);
        const u = extra(who, this.calm && !this.calm.includes(who) ? unarmed(look) : look, x, y, Number(d) as Dir);
        this.us.set(who, u);
        const ac = s.add(u);
        ac.ring.visible = false;
        return;
      }
      case 'walk':
      case 'walk&': {
        const u = this.us.get(a[0]);
        const ac = s.actors.get(a[0]);
        if (!u || !ac) return;
        const [x, y] = xy(a[1]);
        const others = [...this.us.values()].filter((o) => o !== u);
        const b = { field: f, units: [u, ...others.map((o) => ({ ...o, side: u.side }))] } as unknown as Battle;
        const path = pathTo(b, u, x, y) ?? [[x, y] as [number, number]];
        [u.x, u.y] = [x, y];
        if (path.length > 1) {
          const [p, q] = [path.at(-2)!, path.at(-1)!];
          u.dir = q[0] > p[0] ? 1 : q[0] < p[0] ? 3 : q[1] > p[1] ? 2 : 0;
        }
        if (quick) {
          [ac.x, ac.y] = [x, y];
          ac.settle();
          return;
        }
        const w = s.walk(a[0], path, 1);
        if (k === 'walk') await w;
        else this.walks.push(w);
        return;
      }
      case 'gone': {
        const ac = s.actors.get(a[0]);
        if (ac && !quick) await s.anim.run(300, (t) => ac.alpha(1 - t));
        s.remove(a[0]);
        this.us.delete(a[0]);
        return;
      }
      case 'face': {
        const u = this.us.get(a[0]);
        const ac = s.actors.get(a[0]);
        if (!u || !ac) return;
        if (this.us.has(a[1])) {
          const [x, y] = xy(a[1]);
          const [dx, dy] = [x - u.x, y - u.y];
          u.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0;
        } else u.dir = Number(a[1]) as Dir;
        ac.dir = u.dir;
        return;
      }
      case 'pose': {
        const ac = s.actors.get(a[0]);
        const p = a[1] as Frame | undefined;
        if (p && !FRAMES.includes(p)) throw new Error(`no such pose: ${p}`);
        if (p === 'ko') ac?.fall();
        else {
          ac?.rise();
          if (ac) ac.ring.visible = false;
          ac?.strike(p ?? null);
        }
        return;
      }
      case 'look':
        return s.look(xy(a[0])[0] + 0.5, xy(a[0])[1] + 0.5);
      case 'zoom':
        s.zoom = Number(a[0]);
        return;
      case 'turn':
        return s.spin(Number(a[0]));
      case 'wait':
        return quick ? undefined : s.anim.wait(Number(a[0]));
      case 'shake':
        return quick ? undefined : s.stage.shake(Number(a[0] ?? 0.2), 500);
      case 'music':
        return playMusic(a[0] === '-' ? null : a[0]);
      case 'sfx':
        return quick ? undefined : sfx(a[0]);
      case 'black':
        return quick ? undefined : fade(true);
      case 'clear':
        return quick ? undefined : fade(false);
      case 'title': {
        if (quick) return;
        card.textContent = a.join(' ');
        document.getElementById('ui')!.append(card);
        void card.offsetWidth;
        card.classList.add('on');
        await new Promise((r) => setTimeout(r, 700));
        await fade(false, 700);
        setTimeout(() => card.classList.remove('on'), 1500);
        return;
      }
      case 'light':
        return s.relight(a[0]);
      case 'flag':
        return this.o.flag?.(a[0]);
      case 'give':
        return this.o.give?.(a[0]);
      case 'fire': {
        const [x, y] = xy(a[0]);
        f.fx[y * f.w + x] = { id: 'fire', until: 1e9 };
        return s.effects();
      }
    }
  }
}
export { STEP };
