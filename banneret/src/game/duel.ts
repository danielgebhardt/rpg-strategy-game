/** A fight shown from the side. What happens has already been decided by the rules; this only plays it. */
import * as THREE from 'three';
import type { App, Scene } from './app.ts';
import { Stage, DZ, type Scenery } from '../gfx/stage.ts';
import { arena, LINE, MIDDLE } from '../world/arena.ts';
import type { Field } from '../world/field.ts';
import { Figure } from '../figure/figure.ts';
import { at as moment, attack, block, dodge, fall, hurt, idle, STAND, styleOf, type Motion } from '../figure/motion.ts';
import { toolMesh } from '../figure/body.ts';
import type { Tool, ToolLook } from '../figure/parts.ts';
import { Prop } from '../figure/prop.ts';
import { Streak } from '../figure/streak.ts';
import type { Ramp } from '../gfx/palette.ts';
import { lookOf, toolOf } from '../story/looks.ts';
import { MOODS } from './moods.ts';
import { Fx, type V } from './fx.ts';
import { settings } from './settings.ts';
import { el } from '../ui/dom.ts';
import { faceOf, hpBar } from '../ui/cards.ts';
import { itemIcon } from '../art/icons.ts';
import { sfx } from '../audio/sfx.ts';
import { item, type Fight as Told, type Forecast } from '../rules/battle.ts';
import type { Unit } from '../rules/types.ts';

export type Bout = { a: Unit; d: Unit; f: Told; odds: Forecast; ground: [string, string] };
type Host = { def: { ground?: string; mood: string; friendly?: boolean; id: string } };
const TALL = 1.62, YAW = Math.PI / 2 - 0.15;
/** arenas already built for this battle */
const kept = new Map<string, { s: Scenery; field: Field }>();
export function clearArenas(stage: Stage) { void stage; for (const k of kept.values()) Stage.discard(k.s); kept.clear(); }

/** a rider's or a flier's blow, made from the one on foot: back a little, a rush, the strike, and home again */
function charge(style: string, crit: boolean, fly: boolean): Motion & { rear: [number, number][] } {
  const m = attack(style, false, crit), S = STAND[style]!, hitAt = m.cues.find((c) => c.do === 'hit')!.t, wind = m.keys[1]!.p, hit = moment(m, hitAt).p, thru = moment(m, hitAt + 0.07).p, x = crit ? 0.42 : 0, up = fly ? 0.95 : 0;
  return { keys: [{ t: 0, p: S }, { t: 0.3, p: wind, go: -0.14, rise: up, ease: 'out' }, { t: 0.42 + x, p: wind, go: -0.16, rise: up * 1.05 }, { t: 0.72 + x, p: wind, go: 0.72, rise: fly ? 0.22 : 0, ease: 'in' }, { t: 0.79 + x, p: hit, go: 0.98, rise: fly ? 0.12 : 0, ease: 'line' }, { t: 0.86 + x, p: thru, go: 1.02, rise: fly ? 0.12 : 0, ease: 'out' }, { t: 1.16 + x, p: thru, go: 1.02, rise: fly ? 0.18 : 0 }, { t: 1.42 + x, p: S, go: 0.4, rise: fly ? 0.75 : 0.26, ease: 'out' }, { t: 1.66 + x, p: S, go: 0, rise: 0, ease: 'in' }, { t: 1.8 + x, p: S }],
    cues: [{ t: 0.05, do: 'charge' }, ...(crit ? [{ t: 0.4, do: 'flash' } as const] : []), { t: 0.44 + x, do: 'step' }, { t: 0.74 + x, do: 'swing' }, { t: 0.79 + x, do: 'hit' }, { t: 1.66 + x, do: 'land' }], streaks: [[0.73 + x, 0.88 + x]], long: 1.8 + x, rear: [[0.02, 0], [0.24, crit ? 1 : 0.7], [0.4 + x, crit ? 1 : 0.7], [0.5 + x, 0]] };
}
const along = (k: [number, number][], t: number) => { for (let i = 1; i < k.length; i++) if (t < k[i]![0]) { const [a, b] = [k[i - 1]!, k[i]!], f = Math.max(0, (t - a[0]) / (b[0] - a[0])); return a[1] + (b[1] - a[1]) * f * f * (3 - 2 * f); } return k[k.length - 1]![1]; };

class Actor {
  fig: Figure; style: string; dir: number; x0: number; base: number; t = Math.random() * 2; run: { m: Motion; t: number; reach: number; far: boolean; done: () => void; cue: (c: string) => void; lie?: boolean } | null = null; streak: Streak; trail: { s: number; a: THREE.Vector3; b: THREE.Vector3 }[] = []; tool: Tool; tl: ToolLook; rides: boolean; flies: boolean; gone = false; ramp: Ramp = 'steel'; still = 0; hidden = 0;
  constructor(stage: Stage, public u: Unit, weapon: string | undefined, dir: number, x: number, public y: number, tourney: boolean) {
    const L = lookOf(u, { tourney }), [t, l] = toolOf(weapon, u.cls); this.tool = t; this.tl = l; this.dir = dir; this.x0 = x; this.rides = !!L.mount; this.flies = !!L.mount && L.mount.kind !== 'horse'; this.base = y + (this.flies ? 0.42 : 0);
    this.fig = new Figure(stage, L, false, TALL); this.fig.hold(t, l); this.style = styleOf(t, !!L.shield); this.fig.flip = dir < 0; this.fig.rig.open = -0.55; this.fig.yaw = YAW; this.streak = new Streak(stage);
    if (weapon) { const i = item(weapon); this.ramp = i.eff ? 'gold' : i.id.startsWith('silver') ? 'white' : 'steel'; }
    this.set(); for (let i = 0; i < 30; i++) this.fig.update(1 / 60);
  }
  /** a point on the body, for sparks */
  spot(): V { return [this.fig.at.x, this.fig.at.y + (this.rides ? 0.42 : 0), this.fig.at.z / DZ]; }
  play(m: Motion, o: { reach?: number; far?: boolean; cue?: (c: string) => void; lie?: boolean } = {}): Promise<void> { this.run?.done(); return new Promise((done) => { this.run = { m, t: 0, reach: o.reach ?? 1, far: !!o.far, done, cue: o.cue ?? (() => {}), lie: o.lie }; this.trail = []; }); }
  private set(at?: number) {
    const r = this.run, f = this.fig, g = f.gait;
    if (!r) { f.pose = idle(this.style, this.t); f.at.set(this.x0, this.base, LINE * DZ); f.yaw = YAW; }
    else { const n = moment(r.m, at ?? r.t); f.pose = n.p; f.at.set(this.x0 + this.dir * n.go * r.reach, this.base + n.rise * 1.1, LINE * DZ); f.yaw = YAW + n.spin; }
    g.breath = Math.sin(this.t * 2.2) * 0.5 + 0.5; if (this.flies) g.wings = 1;
  }
  step(dt: number) {
    if (this.still > 0) { this.still -= dt; return; }
    this.t += dt; const r = this.run, g = this.fig.gait;
    if (this.flies) g.flap += dt * (r ? 2.3 : 1.35);
    if (r) {
      const was = r.t; r.t = Math.min(r.m.long, r.t + dt);
      const s = r.m.streaks.find(([a, b]) => r.t > a && was < b + 0.09);
      if (s && !r.far) for (let i = 1; i <= 4; i++) { const q = was + ((r.t - was) * i) / 4; if (q < s[0] || q > s[1]) continue; this.set(q); const L = this.tool === 'lance' || this.tool === 'spear' || this.tool === 'javelin' ? 0.86 : this.tool === 'axe' || this.tool === 'greataxe' ? 0.5 : this.tool === 'greatsword' ? 0.8 : 0.6; this.fig.peek(() => this.trail.push({ s: q, a: this.fig.tip3(0.12), b: this.fig.tip3(L) })); }
      const rear = (r.m as { rear?: [number, number][] }).rear; if (rear && !this.flies) { g.rear = along(rear, r.t); const n = moment(r.m, r.t), fast = r.t > 0.4 && (n.go > 0.05 && r.t < 1.0); g.run += ((fast ? 1 : 0) - g.run) * Math.min(1, dt * 14); g.phase += dt * (g.run > 0.1 ? 2.6 : 0); }
      this.set(); for (const c of r.m.cues) if (c.t > was && c.t <= r.t || (was === 0 && c.t === 0)) r.cue(c.do);
      const T = this.trail.filter((q) => q.s > r.t - 0.085); if (T.length > 2 && s) this.streak.draw((q) => near(T, q), T[0]!.s, T[T.length - 1]!.s, this.ramp); else this.streak.mesh.visible = false;
      if (r.t >= r.m.long) { this.streak.mesh.visible = false; if (!r.lie) this.run = null; const d = r.done; r.done = () => {}; d(); }
    } else { this.streak.mesh.visible = false; g.run *= Math.max(0, 1 - dt * 8); g.rear *= Math.max(0, 1 - dt * 8); this.set(); }
    this.fig.wind.set(1.8 * this.dir, 0, 0); this.fig.update(dt);
    if (this.gone) { this.hidden += dt; this.fig.visible = Math.floor(this.hidden * 24) % 2 === 0 && this.hidden < 0.7; }
  }
  remove() { this.fig.remove(); this.streak.mesh.removeFromParent(); }
}
const near = (T: Actor['trail'], s: number): [THREE.Vector3, THREE.Vector3] => {
  let i = 0; while (i < T.length - 2 && T[i + 1]!.s < s) i++; const p = T[Math.max(0, i - 1)]!, a = T[i]!, b = T[i + 1]!, n = T[Math.min(T.length - 1, i + 2)]!, k = Math.max(0, Math.min(1, (s - a.s) / Math.max(1e-5, b.s - a.s)));
  const c = (q: 'a' | 'b') => { const P = p[q], A = a[q], B = b[q], N = n[q], k2 = k * k, k3 = k2 * k; return new THREE.Vector3(...(['x', 'y', 'z'] as const).map((e) => 0.5 * (2 * A[e] + (B[e] - P[e]) * k + (2 * P[e] - 5 * A[e] + 4 * B[e] - N[e]) * k2 + (3 * A[e] - P[e] - 3 * B[e] + N[e]) * k3)) as [number, number, number]); }; return [c('a'), c('b')];
};

class Duel implements Scene {
  busy = true; actors: Actor[] = []; props: { p: Prop; f: (dt: number) => boolean }[] = []; fast = false; aimX = MIDDLE; shakes = 0; private s: Stage;
  constructor(public app: App, public fx: Fx, public field: Field) { this.s = app.stage; }
  step(dt: number) {
    const k = settings.speed * (this.fast ? 4 : 1), t = dt * k; this.app.haste = k;
    for (const a of this.actors) a.step(t); this.props = this.props.filter((p) => { const on = p.f(t); if (!on) p.p.remove(); else p.p.update(); return on; }); this.fx.step(t); this.field.step(this.s.time);
    this.s.cx += (this.aimX - this.s.cx) * Math.min(1, t * 6);
    this.shakes = Math.max(0, this.shakes - t); const q = this.shakes * 14; this.s.shake = this.shakes > 0 ? [Math.round(Math.sin(this.s.time * 71) * q), Math.round(Math.cos(this.s.time * 57) * q * 0.7)] : [0, 0];
  }
  tap() { this.fast = true; }
  back() { this.fast = true; return true; }
  mounts = 0; resize() { frame(this.s, this.mounts); }
  over(c: CanvasRenderingContext2D, k: number) { this.fx.over(c, k, 1.95); }
}
/** how near the eye is, so that both fit on any screen */
export function frame(s: Stage, mounts = 0) { const w = s.w, h = s.h, wide = w > h; s.ppt = Math.round(Math.max(56, Math.min(wide ? h / 4.6 : 104, w / (wide ? 6.5 : 4.35 + mounts * 0.72)))); s.pitch = 0.17; s.height = wide ? 0.78 : 0.75; s.cy = LINE * DZ * Math.sin(s.pitch); }

export async function duel(app: App, host: Host & Scene, q: Bout): Promise<void> {
  const s = app.stage, { a, d, f, odds } = q, c = q.ground[1], ground = host.def.ground ?? 'green';
  const wipe = el('div', 'wipe', ...Array.from({ length: 7 }, () => el('i', {}))); app.ui.append(wipe); sfx('flash'); void wipe.offsetWidth; wipe.classList.add('shut'); await app.wait(0.26 / settings.speed);
  const map = s.leave(), key = `${host.def.id}:${c}`, had = kept.get(key); let field: Field;
  if (had) { s.enter(had.s); field = had.field; } else { s.fresh(1); field = arena(s, c, ground, host.def.mood, [...host.def.id].reduce((n, q) => n * 7 + q.charCodeAt(0), 3) % 991); kept.set(key, { s: null as never, field }); }
  s.mood = { ...(MOODS[host.def.mood] ?? MOODS.day!), vignette: 0.3 }; s.dirty();
  const fx = new Fx(s), scene = new Duel(app, fx, field), left = a.side === 'player' ? d : a; scene.mounts = [a, d].filter((u) => lookOf(u).mount).length; scene.resize(); app.scene = scene; app.haste = settings.speed;
  const far = f.far, mount = (u: Unit) => !!lookOf(u).mount, gap = (far ? 2.75 : 2.05) + (mount(a) ? 0.28 : 0) + (mount(d) ? 0.28 : 0), deck = '=|'.includes(c) ? 0.1 : field.land.height(MIDDLE, LINE) + (field.g.at(9, 6) === 'i' ? 0.015 : 0);
  const mk = (u: Unit, w?: string) => { const L = u === left; return new Actor(s, u, w, L ? 1 : -1, MIDDLE + (L ? -gap / 2 : gap / 2), deck, !!host.def.friendly); };
  const A = mk(a, f.wa), D = mk(d, f.wd); scene.actors = [A, D]; s.cx = scene.aimX = MIDDLE; for (const x of scene.actors) x.step(0.001);
  const hp = { a: f.hpA0, d: f.hpD0 }, hud = panel(q, left === a); app.ui.append(hud.box);
  await app.wait(0.03); wipe.classList.replace('shut', 'open'); hud.box.classList.add('in'); await app.wait(0.5 / 1);
  setTimeout(() => wipe.remove(), 500);

  for (const b of f.blows) {
    const [P, V2] = b.by === 'a' ? [A, D] : [D, A], id = (b.by === 'a' ? f.wa : f.wd)!, I = item(id), magic = !!I.magic, shot = far || magic, last = b.by === 'a' ? b.hpD <= 0 : b.hpA <= 0;
    let struck: () => void = () => {}; const landed = new Promise<void>((r) => (struck = r)); let away: Promise<void> | null = null, hurtDone: Promise<void> = Promise.resolve();
    const reach = gap - (I.kind === 'lance' ? 1.22 : 0.98) - (P.rides ? 0.32 : 0) - (V2.rides ? 0.42 : 0);
    const flinch = () => { if (!b.hit && !away) { away = V2.play(dodge(V2.style)); sfx('miss'); } };
    const meet = async () => {
      if (!b.hit) { flinch(); fx.number([V2.x0, V2.base, LINE], 'Miss', 'miss'); struck(); return; }
      const at = V2.spot(), big = b.crit; if (!magic) (b.dmg ? fx.hit(at, big, id, 1.35, P.dir) : fx.clang(at, 1.35)); fx.number([V2.x0, V2.base + (V2.rides ? 0.5 : 0), LINE], String(b.dmg), big ? 'crit' : 'hurt'); sfx(b.dmg ? (big ? 'crit' : 'hit') : 'block');
      scene.shakes = big ? 0.42 : b.dmg ? 0.14 : 0; if (big) { hud.box.classList.add('jolt'); void app.wait(0.3).then(() => hud.box.classList.remove('jolt')); }
      P.still = V2.still = b.dmg ? (big ? 0.17 : 0.07) : 0.04; if (b.dmg) V2.fig.flash = big ? 0.2 : 0.1;
      hurtDone = last ? V2.play(fall(V2.style), { lie: true, cue: (c2) => { if (c2 === 'land') { fx.dust(V2.spot(), -V2.dir, 1.2); fx.dust(V2.spot(), V2.dir, 1.2); sfx('fall'); V2.gone = true; } } }) : V2.play(b.dmg ? hurt(V2.style, big) : block(V2.style));
      const who = b.by === 'a' ? 'd' : 'a', from = hp[who], to = b.by === 'a' ? b.hpD : b.hpA; hp[who] = to; void app.tween(Math.min(0.55, 0.16 + Math.abs(from - to) * 0.02), (k) => hud.set(who, Math.round(from + (to - from) * k)));
      if (b.heal) { const me = b.by, x = hp[me], y = b.by === 'a' ? b.hpA : b.hpD; hp[me] = y; void app.wait(0.3).then(() => { fx.heal(P.spot(), 1.3); fx.number([P.x0, P.base, LINE], String(b.heal), 'heal'); return app.tween(0.4, (k) => hud.set(me, Math.round(x + (y - x) * k))); }); }
      struck();
    };
    const cue = (c2: string) => {
      if (c2 === 'step') { sfx(P.rides ? 'hoof' : 'step'); if (!P.flies) fx.dust([P.fig.at.x, P.y, LINE], -P.dir, 1.2); }
      if (c2 === 'land' && !P.flies) { sfx('land'); fx.dust([P.fig.at.x, P.y, LINE], P.dir, 1); }
      if (c2 === 'leap') sfx('leap'); if (c2 === 'charge' && !magic) sfx(P.flies ? 'wing' : 'charge');
      if (c2 === 'charge' && magic) { fx.cast([P.fig.at.x, P.base, LINE], 1.3, aura(I.look)); sfx('charge'); }
      if (c2 === 'swing') { sfx('swing'); if (!shot) flinchSoon(); }
      if (c2 === 'flash') { sfx('flash'); const t = P.fig.tip3(0.4); fx.add([t.x, t.y, t.z / DZ + 0.1], { shape: 'star', w: 0.2, w1: 1.5, life: 0.32, ramp: 'white', from: 5, to: 5, spin: 2 }); fx.flash([P.fig.at.x, P.base, LINE], 2.6, '#fff3c0', 0.4); }
      if (c2 === 'draw') sfx('arrow'); if (c2 === 'hit') void meet(); if (c2 === 'loose') void fly(); if (c2 === 'cast') void bolt();
    };
    const flinchSoon = () => { if (!b.hit) void app.wait(0.01).then(flinch); };
    const fly = async () => {
      sfx('loose'); const bow = I.kind === 'bow', T = bow ? 0.2 : 0.3, from = P.fig.tip3(bow ? 0 : 0.1), to = new THREE.Vector3(b.hit ? V2.fig.at.x - P.dir * 0.12 : V2.x0 + P.dir * 3.4, V2.base + (V2.rides ? 1.15 : 0.95), LINE * DZ), long = b.hit ? T : T * 1.9;
      const p = new Prop(s, bow ? arrowGeo() : toolMesh(P.tool, P.tl, false, P.fig.rig.b).build()); p.size = bow ? 1 : TALL * (P.fig.look.tall ?? 1); if (P.fig.tool && !bow) P.fig.tool.visible = false;
      let t = 0, done = false; if (!b.hit) void app.wait(T * 0.55).then(flinch);
      scene.props.push({ p, f: (dt) => { t += dt; const k = Math.min(1, t / long), arc = Math.sin(k * Math.PI) * (bow ? 0.08 : 0.38); p.at.lerpVectors(from, to, k); p.at.y += arc; const slope = Math.atan2(to.y - from.y + Math.cos(k * Math.PI) * (bow ? 0.2 : 1.0), Math.abs(to.x - from.x)); p.turn.setFromAxisAngle(new THREE.Vector3(0, 0, 1), I.kind === 'axe' ? -P.dir * t * 26 : P.dir > 0 ? slope - Math.PI / 2 : Math.PI / 2 - slope); if (k >= (b.hit ? 1 : 0.55) && !done) { done = true; void meet(); } return k < 1; } });
      await landed; if (P.fig.tool && !bow) void app.wait(0.45).then(() => { if (P.fig.tool) P.fig.tool.visible = true; });
    };
    const bolt = async () => { sfx(({ fire: 'fire', bolt: 'bolt', ice: 'ice', light: 'light', dark: 'dark' } as const)[I.look ?? ''] ?? 'light'); const x = b.hit ? V2.x0 : V2.x0; if (!b.hit) void app.wait(0.05).then(flinch); const w = fx.spell([x, V2.y, LINE], id, 1.4); await app.wait(w); if (b.crit) scene.shakes = 0.4; await meet(); };
    if (P !== A || f.blows.indexOf(b)) await app.wait(0.12);
    const m = shot || I.kind === 'bow' ? attack(P.style, true, b.crit) : P.rides ? charge(P.style, b.crit, P.flies) : attack(P.style, false, b.crit);
    scene.aimX = MIDDLE + (V2.x0 - MIDDLE) * (shot ? 0.12 : 0.3);
    const all = P.play(m, { reach, far: shot, cue }); await landed; await Promise.all([all, hurtDone]); if (away) await away; scene.aimX = MIDDLE;
    if (b.broke) { sfx('block'); fx.number([P.x0, P.base, LINE], '', 'miss'); }
  }
  await app.wait(f.dead.length ? 0.35 : 0.3);
  const w2 = el('div', 'wipe', ...Array.from({ length: 7 }, () => el('i', {}))); app.ui.append(w2); void w2.offsetWidth; w2.classList.add('shut'); hud.box.classList.remove('in'); await app.wait(0.26);
  for (const p of scene.props) p.p.remove(); A.remove(); D.remove(); fx.dispose(); s.shake = [0, 0];
  kept.set(key, { s: s.leave(), field }); s.enter(map); app.scene = host; app.haste = 1; hud.box.remove(); await app.wait(0.03); w2.classList.replace('shut', 'open'); setTimeout(() => w2.remove(), 500); void odds; await app.wait(0.2);
}
const aura = (l?: string): Ramp => (l === 'fire' ? 'fire' : l === 'ice' ? 'ice' : l === 'dark' ? 'dark' : l === 'bolt' ? 'yellow' : 'light');
let arrow: THREE.BufferGeometry | null = null;
import { Mesh } from '../gfx/mesh.ts';
const arrowGeo = () => { if (arrow) return arrow; const m = new Mesh(); m.box(0, -0.35, 0, 0.028, 0.62, 0.028, { ramp: 'wood', tone: 0.4, id: 1 }); m.box(0, 0.25, 0, 0.07, 0.1, 0.03, { ramp: 'steel', tone: 1, id: 2 }); m.box(0, -0.36, 0, 0.1, 0.14, 0.02, { ramp: 'crimson', tone: 0.6, id: 3 }); return (arrow = m.build()); };

/** names, health and chances at the foot of the picture */
function panel(q: Bout, aLeft: boolean) {
  const { a, d, f, odds } = q, set: Record<string, (n: number) => void> = {};
  const half = (u: Unit, o: Forecast['a'], w: string | undefined, right: boolean, k: 'a' | 'd', from: number) => {
    const n = el('b', 'num', from); let bar = hpBar(from, u.stats.hp); const hold = el('div', 'hold', bar); set[k] = (v) => { n.textContent = String(v); const b = hpBar(v, u.stats.hp); hold.replaceChildren(b); bar = b; };
    return el('div', `half ${u.side}${right ? ' right' : ''}`, el('div', 'mug', faceOf(u)), el('div', 'txt', el('b', 'name', u.name), el('span', 'wp', w ? [itemIcon(w), item(w).name] : 'Unarmed')), el('div', 'odds', ...([['Hit', o.can ? o.hit : null], ['Dmg', o.can ? o.dmg : null], ['Crit', o.can ? o.crit : null]] as const).map(([t, v]) => el('span', {}, el('small', {}, t), el('b', {}, v ?? '–')))), el('div', 'life', n, hold));
  };
  const L = aLeft ? half(a, odds.a, f.wa, false, 'a', f.hpA0) : half(d, odds.d, f.wd, false, 'd', f.hpD0), R = aLeft ? half(d, odds.d, f.wd, true, 'd', f.hpD0) : half(a, odds.a, f.wa, true, 'a', f.hpA0);
  return { box: el('div', 'duelhud', L, R), set: (k: 'a' | 'd', n: number) => set[k]!(n) };
}
