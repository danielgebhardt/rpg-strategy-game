/**
 * People talking: over the map, or in a place of their own. A scene is a small play in lines:
 * `bg H green morning` (a place: letter of the ground, kind of country, light), `left edda` / `right garrick sad` (somebody comes in), `out edda` / `out all`,
 * `> text` (told, not said), `edda(angry): text`, `song night`, `sfx door`, `wait 1`, `shake`, `black`.
 */
import type { App, Scene } from './app.ts';
import { button, el, hide, quotes, show } from '../ui/dom.ts';
import { picture, type Mood } from '../art/faces.ts';
import { nameOf } from '../story/people.ts';
import { SCENES } from '../story/scenes.ts';
import { arena, LINE, MIDDLE } from '../world/arena.ts';
import type { Field } from '../world/field.ts';
import { frame } from './duel.ts';
import { MOODS } from './moods.ts';
import { play } from '../audio/music.ts';
import { sfx, type Sound } from '../audio/sfx.ts';
import { settings } from './settings.ts';
import { DZ, Stage } from '../gfx/stage.ts';
/** who is with the company and who is gone for good: lines of the gone are left out, `if hob` looks here */
export const company = { here: new Set<string>(), gone: new Set<string>() };
export type Line = [who: string, text: string, mood?: Mood];
type Side = 'left' | 'right';
const MOOD_WORDS = new Set<Mood>(['plain', 'glad', 'sad', 'angry', 'shock', 'shut']);

/** the country behind a talk; it only drifts */
class Backdrop implements Scene {
  busy = false; t = 0; constructor(private app: App, private field: Field) { this.resize(); }
  resize() { const s = this.app.stage; frame(s, 4.78); s.height += innerWidth > innerHeight ? 0.2 : 0.62; }
  step(dt: number) { this.t += dt; const s = this.app.stage; s.cx = MIDDLE + Math.sin(this.t * 0.09) * 0.5; this.field.step(s.time); }
}
class Speaker {
  box: HTMLDivElement; c: HTMLCanvasElement; mood: Mood = 'plain'; talk = 0; blink = 0; next = 1 + Math.random() * 3; key = '';
  constructor(public id: string, public side: Side) { this.c = el('canvas', { width: 160, height: 160 }); this.box = el('div', `who ${side}`, this.c); this.size(); this.draw(); }
  size() { const d = devicePixelRatio, wide = innerWidth > innerHeight, k = Math.max(1, Math.round((wide ? innerHeight * 0.62 : Math.min(innerWidth * 0.55, 300)) * d / 160)); this.c.style.width = this.c.style.height = `${(160 * k) / d}px`; }
  draw() { const key = `${this.mood}${this.talk}${this.blink}`; if (key === this.key) return; this.key = key; const g = this.c.getContext('2d')!; g.clearRect(0, 0, 160, 160); g.drawImage(picture(this.id, this.mood, { talk: this.talk, blink: this.blink }), 0, 0); }
  step(dt: number, talking: boolean) {
    this.next -= dt; if (this.next < 0) { this.blink = this.blink ? 0 : 1; this.next = this.blink ? 0.12 : 1.6 + Math.random() * 3.4; }
    this.talk = talking ? [0.25, 0.75, 0, 0.5][Math.floor(performance.now() / 85) % 4]! : 0; this.draw();
  }
}

export async function talk(app: App, what: string | Line[], over?: Scene): Promise<void> {
  const list = typeof what === 'string' ? (SCENES[what] ?? '').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('//')) : what.map(([w, t, m]) => `${w}${m ? `(${m})` : ''}: ${t}`);
  if (!list.length) return;
  const s = app.stage, box = show(app.ui, el('div', `stage${list.some((l) => l.startsWith('bg ')) ? '' : ' over'}`)), cast = el('div', 'cast'), here = new Map<string, Speaker>(); box.append(cast); app.ui.classList.add('telling');
  const map = list.some((l) => l.startsWith('bg ')) ? s.leave() : null, before = app.scene; let skip = false, saying: Speaker | null = null, tapped: (() => void) | null = null;
  let blind = 0; const absent = (id: string) => company.gone.has(id);
  const go = () => { const t = tapped; tapped = null; t?.(); }, tap = () => new Promise<void>((r) => { if (skip) r(); else tapped = r; });
  box.addEventListener('click', go);
  const long = list.filter((l) => /^(>|[\w:]+(\(\w+\))?:)/.test(l)).length > 3; if (long) box.append(button('Skip', () => { skip = true; go(); }, { class: 'skip', id: 'skip' }));
  let alive = true; const life = async () => { while (alive) { await new Promise((r) => setTimeout(r, 40)); for (const p of here.values()) p.step(0.04, p === saying); } }; void life();
  const seats = () => { for (const side of ['left', 'right'] as Side[]) { const l = [...here.values()].filter((p) => p.side === side); l.forEach((p, i) => p.box.classList.toggle('back', l.length > 1 && (saying && l.includes(saying) ? p !== saying : i < l.length - 1))); } };
  const enter = async (id: string, side?: Side, mood?: Mood) => {
    let p = here.get(id); if (p) { if (mood) p.mood = mood; return p; }
    const n = (q: Side) => [...here.values()].filter((x) => x.side === q).length; p = new Speaker(id, side ?? (n('left') <= n('right') ? 'left' : 'right')); if (mood) p.mood = mood; p.draw(); here.set(id, p); cast.append(p.box); void p.box.offsetWidth; p.box.classList.add('in'); seats(); if (!skip) await pause(0.16); return p;
  };
  const leave = (p: Speaker) => { here.delete(p.id); p.box.classList.remove('in'); setTimeout(() => p.box.remove(), 260); seats(); };
  const pause = (t: number) => (skip ? Promise.resolve() : app.wait(t));
  const say = async (p: Speaker | null, text: string) => {
    saying = p; seats(); for (const q of here.values()) q.box.classList.toggle('on', q === p); if (p) { p.box.classList.remove('hop'); void p.box.offsetWidth; p.box.classList.add('hop'); }
    const t = quotes(text), on = document.createTextNode(''), rest = el('span', 'rest', t), sp = el('div', `speech${p ? '' : ' note'}`, p && el('div', `tag ${p.side}`, nameOf(p.id)), el('p', {}, on, rest), el('i', 'more')); box.append(sp); void sp.offsetWidth; sp.classList.add('in');
    let n = 0, full = false; const all = tap().then(() => { full = true; });
    while (n < t.length && !full && !skip) { const c = t[n]!; n++; on.data = t.slice(0, n); rest.textContent = t.slice(n); if (n % 3 === 1 && /\w/.test(c)) sfx('talk'); await app.wait((/[.?!\u2026]/.test(c) && n < t.length && t[n] === ' ' ? 0.2 : c === ',' ? 0.09 : 0.019) / settings.text); }
    on.data = t; rest.textContent = ''; saying = null; sp.classList.add('done'); if (full) await tap(); else await all; if (!skip) sfx('tap'); sp.remove();
  };
  let field: Field | null = null;
  for (const l of list) {
    const [k, ...r] = l.split(' ') as [string, ...string[]]; if (skip && !/^(song|black|if|else|fi)$/.test(k)) continue;
    if (k === 'if') { if (blind || !company.here.has(r[0]!)) blind++; continue; } if (k === 'else') { if (blind < 2) blind = blind ? 0 : 1; continue; } if (k === 'fi') { if (blind) blind--; continue; }
    if (blind) continue;
    if ((k === 'left' || k === 'right') && absent(r[0]!)) continue; const said = /^([\w:]+)(?:\(\w+\))?:$/.exec(k)?.[1]; if (said && absent(said)) continue;
    if (k === 'bg') {
      if (field) { await app.fade(1, 0.25); for (const p of [...here.values()]) leave(p); } else if (s.fade < 1) await app.fade(1, 0.25);
      if (field) Stage.discard(s.leave()); s.fresh(1); field = arena(s, r[0]!, r[1] ?? 'green', r[2] ?? 'day', Number(r[3] ?? ([...(typeof what === 'string' ? what : 'talk')].reduce((n, q) => n * 5 + q.charCodeAt(0), 1) % 211))); s.mood = { ...(MOODS[r[2] ?? 'day'] ?? MOODS.day!), vignette: 0.35 }; s.dirty(); app.scene = new Backdrop(app, field); s.cx = MIDDLE; s.cy = LINE * DZ * Math.sin(s.pitch); await app.fade(0, 0.45);
    } else if (k === 'left' || k === 'right') await enter(r[0]!, k, r[1] as Mood);
    else if (k === 'out') { for (const p of [...here.values()]) if (r[0] === 'all' || r.includes(p.id)) leave(p); await pause(0.2); }
    else if (k === 'song') play(r[0] === 'none' ? null : r[0]!); else if (k === 'sfx') sfx(r[0] as Sound); else if (k === 'wait') await pause(Number(r[0]));
    else if (k === 'black') await app.fade(1, 0.4); else if (k === 'shake') { await app.tween(0.4, (q) => { s.shake = q >= 1 ? [0, 0] : [Math.round(Math.sin(q * 60) * 5 * (1 - q)), Math.round(Math.cos(q * 47) * 4 * (1 - q))]; }); }
    else if (k === '>') await say(null, r.join(' '));
    else { const m = /^([\w:]+)(?:\((\w+)\))?: (.*)$/.exec(l); if (!m) throw new Error(`scene ${typeof what === 'string' ? what : ''}: ${l}`); const p = await enter(m[1]!, undefined, m[2] as Mood); if (!m[2]) p.mood = 'plain'; else if (MOOD_WORDS.has(m[2] as Mood)) p.mood = m[2] as Mood; p.draw(); await say(p, m[3]!); }
  }
  if (map) { await app.fade(1, 0.3); const was = s.leave(); s.enter(map); Stage.discard(was); app.scene = over ?? before; app.scene?.resize?.(); if (over) await app.fade(0, 0.3); }
  alive = false; hide(box); app.ui.classList.remove('telling');
}
