/** A battlefield (or a stage for a scene) in 3D: ground, things, weather, people, and a camera that goes round it. */
import * as THREE from 'three';
import { Anim, inOut } from '../gfx/anim';
import { Glows, PX, sky, weather } from '../gfx/air';
import { Fx } from '../gfx/fx';
import { Geo } from '../gfx/geo';
import { clamp, lerp } from '../gfx/noise';
import { U, WATCH } from '../gfx/patch';
import type { Ctx3 } from '../gfx/props';
import { Stage, type Emitter } from '../gfx/stage';
import { BREAKS } from '../rules/grid';
import type { Field, Unit } from '../rules/types';
import { Actor } from './actor';
import { buildGround, buildWater } from './ground';
import { LIGHTS } from './moods';
import { Overlay, TIME } from './overlay';
import { bedOf, FLOOR, topOf } from './space';
import { buildThings } from './things';

const Q = Math.PI / 2;
/** half of what the camera sees from top to bottom, for each unit of distance */
const TAN = Math.tan((20 * Math.PI) / 180);
/** how far away the camera stands: usually, and at most for a field that doesn't fit */
const NEAR = 17.5;
const FAR = 22.5;
/** and while the company is being placed */
const FARTHEST = 34;
const CORNERS = [[0, 0], [1, 0], [0, 1], [1, 1]] as const;

export class Scene {
  stage: Stage;
  anim = new Anim();
  fx: Fx;
  field!: Field;
  over: Overlay;
  actors = new Map<string, Actor>();
  /** quarter turns of the camera */
  turn = 0;
  zoom = 1;
  /** how far a heavy blow pulls the view in; it springs back by itself */
  punch = 0;
  private yawTo = Math.PI / 4;
  private to = new THREE.Vector3();
  /** where the action is, which the camera may not be standing over: whatever hides it is faded away */
  private eye = new THREE.Vector3();
  /** a battle: the camera keeps the field on the screen instead of standing over each person, and people behind things show through as outlines */
  battle = false;
  /** the player has moved the view by hand, and it stays there until something happens elsewhere */
  private dragged = false;
  /** Another angle or distance shows more of the field or less: the camera finds its place again. */
  private again() {
    if (this.battle && !this.dragged) this.look(this.eye.x, this.eye.z);
  }
  private size = 0;
  private fixed = new THREE.Group();
  private ground = new THREE.Group();
  private drawn = '';
  private loose = new THREE.Group();
  private air = new THREE.Group();
  private fires = new Map<number, Emitter>();
  private lampsFixed: Emitter[] = [];
  private lampsLoose: Emitter[] = [];
  private sky?: THREE.Mesh;
  light = 'day';
  private t = 0;
  /** the camera keeps still for the player's own dragging */
  held = false;
  shakes = true;
  /** the view swings gently by itself: the title */
  sway = false;
  /** px the panels take from the foot of the window: the middle of the view moves up by half of it */
  foot = 0;

  constructor(parent: HTMLElement) {
    this.stage = new Stage(parent);
    this.stage.pitch = 0.62;
    this.stage.sharp = 9;
    this.stage.soft = 22;
    this.fx = new Fx(this.stage, this.anim);
    this.over = new Overlay(() => this.field);
    this.stage.scene.add(this.fixed, this.ground, this.loose, this.air, this.over.group);
    U.uFadeR.value = 1.1;
  }

  load(f: Field, light: string, units: Unit[], view = 0) {
    this.clear();
    this.field = f;
    this.fit.key = '';
    this.light = light;
    this.stage.skyBlur = 0;
    this.stage.shadowSpan = Math.max(f.w, f.h) * 0.75 + 3;
    this.relight(light);
    for (const u of units) this.add(u);
    this.turn = view;
    this.yawTo = this.stage.yaw = Math.PI / 4 + view * Q;
    this.look(f.w / 2, f.h / 2, true);
    this.stage.settle();
  }
  /** Another light and other weather over the same place. */
  relight(light: string) {
    this.light = light;
    const L = LIGHTS[light] ?? LIGHTS.day;
    this.stage.setMood(L.mood);
    this.sky?.removeFromParent();
    this.sky = sky(L.low, L.high, !!L.night);
    this.stage.scene.add(this.sky);
    this.air.clear();
    if (L.weather) this.air.add(weather(L.weather, (L.amount ?? 1) * 1.4));
    if (this.field) this.rebuild(true);
  }
  /** Someone walks along these tiles, at a stroll or faster. */
  async walk(id: string, path: readonly (readonly [number, number])[], pace = 1, step?: () => void) {
    const a = this.actors.get(id);
    if (!a) return;
    a.walk(true);
    for (const [x, y] of path) {
      const [x0, y0] = [a.x, a.y];
      const [h0, h1] = [topOf(this.field, x0, y0), topOf(this.field, x, y)];
      a.dir = x > x0 ? 1 : x < x0 ? 3 : y > y0 ? 2 : 0;
      step?.();
      await this.anim.run(210 / pace, (k) => a.at(x0 + 0.5 + (x - x0) * k, h0 + (h1 - h0) * k, y0 + 0.5 + (y - y0) * k));
      [a.x, a.y] = [x, y];
      a.settle();
    }
    a.walk(false);
  }
  /** The same place at another moment: after a line is struck out, or while placing people. `ground`: it may look different too. */
  swap(f: Field, units: Unit[], ground = true) {
    for (const a of this.actors.values()) a.dispose();
    this.actors.clear();
    this.anim.clear();
    this.fx.sweep();
    this.field = f;
    if (ground) this.rebuild();
    for (const u of units) this.add(u);
  }
  clear() {
    for (const a of this.actors.values()) a.dispose();
    this.actors.clear();
    this.fires.clear();
    this.anim.clear();
    this.fx.sweep();
    for (const g of [this.fixed, this.ground, this.loose]) drop(g);
    this.drawn = '';
  }

  private ctx(g: Geo, lamps: Emitter[], glows: Glows): Ctx3 {
    return {
      g,
      h: (x, z) => bedOf(this.field, Math.floor(x), Math.floor(z)),
      emit: (e) => (lamps.push(e), e),
      glow: (x, y, z, s, c, a) => (glows.add(x, y, z, s, c, a), new THREE.Object3D()),
      night: !!LIGHTS[this.light]?.night,
      indoors: false,
    };
  }
  /** Draws the ground again after it has changed; `all` also what can't be broken. */
  rebuild(all = false) {
    const make = (into: THREE.Group, lamps: Emitter[], f: (c: Ctx3) => void) => {
      drop(into);
      lamps.length = 0;
      const g = new Geo();
      const gl = new Glows();
      f(this.ctx(g, lamps, gl));
      g.build(into);
      const p = gl.build();
      if (p) into.add(p);
    };
    if (all) make(this.fixed, this.lampsFixed, (c) => buildThings(this.field, c, (o) => !BREAKS.has(o) && o !== 'bush' && o !== 'reeds'));
    // the ground takes the longest by far, and hardly ever changes
    const f = this.field;
    const looks = `${f.w} ${f.t.join()} ${f.z.join()} ${Object.keys(f.fx).filter((k) => f.fx[Number(k)]?.id === 'fire').join()}`;
    if (all || looks !== this.drawn) make(this.ground, [], (c) => buildGround(f, c));
    this.drawn = looks;
    make(this.loose, this.lampsLoose, (c) => buildThings(f, c, (o) => BREAKS.has(o) || o === 'bush' || o === 'reeds'));
    const w = buildWater(this.field, LIGHTS[this.light].mood.sky);
    if (w) this.loose.add(w);
    this.stage.emitters = [...this.lampsFixed, ...this.lampsLoose, ...this.fires.values()];
    this.effects();
    this.stage.settle();
  }
  /** Fires, ice, thorns and traps that lie on the tiles now. */
  private spots = new THREE.Group();
  effects() {
    drop(this.spots);
    this.stage.scene.add(this.spots);
    const f = this.field;
    for (const [i, e] of this.fires) if (f.fx[i]?.id !== 'fire') this.fires.delete(i), this.stage.emitters.splice(this.stage.emitters.indexOf(e), 1);
    const g = new Geo();
    const gl = new Glows();
    const c = this.ctx(g, [], gl);
    for (const [k, v] of Object.entries(f.fx)) {
      const i = Number(k);
      const [x, y] = [i % f.w, Math.floor(i / f.w)];
      const top = topOf(f, x, y);
      if (v.id === 'fire' && !this.fires.has(i)) {
        const e: Emitter = { x: x + 0.5, y: top + 0.6, z: y + 0.5, color: 0xff8030, power: 6, range: 5, flicker: 0.6 };
        this.fires.set(i, e);
        this.stage.emitters.push(e);
      }
      relic(c, v.id, x, top, y, v.side === 'foe', v.stone);
    }
    g.build(this.spots);
    const p = gl.build();
    if (p) this.spots.add(p);
  }

  private warmed = false;
  /** Makes ready what a battle may need all at once later: ice, thorns, traps and every effect. */
  warm() {
    if (this.warmed) return;
    this.warmed = true;
    const g = new Geo();
    const c = this.ctx(g, [], new Glows());
    for (const id of ['ice', 'wall', 'trap']) relic(c, id, 0, FLOOR - 9, 0, false);
    const all = new THREE.Group();
    g.build(all);
    this.stage.scene.add(all);
    this.fx.warm();
    all.removeFromParent();
    drop(all);
  }

  add(u: Unit): Actor {
    this.actors.get(u.id)?.dispose();
    const a = new Actor(u, () => this.field);
    this.actors.set(u.id, a);
    this.stage.scene.add(a.group);
    return a;
  }
  remove(id: string) {
    this.actors.get(id)?.dispose();
    this.actors.delete(id);
  }

  // ------------------------------------------------------------------ camera

  look(x: number, y: number, now = false) {
    const f = this.field;
    const cx = clamp(x, 1, f.w - 1);
    const cy = clamp(y, 1, f.h - 1);
    const top = topOf(f, Math.floor(clamp(cx, 0, f.w - 1)), Math.floor(clamp(cy, 0, f.h - 1))) * 0.7 + 0.5;
    this.eye.set(cx, top, cy);
    this.dragged = false;
    if (this.battle) this.to.copy(this.frame(cx, cy, top, [Math.floor(x), Math.floor(y)]));
    else this.to.set(cx, top, cy);
    if (now) this.stage.target.copy(this.to), (this.stage.dist = this.distTo()), U.uFocus.value.copy(this.eye);
  }
  /** tiles that have to be in the picture with whoever has the turn, as far as they fit: on a phone, where they can walk */
  reachable: [number, number][] = [];
  /** these all at once, from as far away as it takes, while the company is being placed */
  private all: [number, number][] | null = null;
  whole(tiles: [number, number][] | null) {
    this.all = tiles;
    this.fit.key = '';
    if (!tiles) this.again();
  }
  /** Where on the screen the middle of a tile is. */
  spotOf(x: number, y: number) {
    return this.stage.project(x + 0.5, topOf(this.field, x, y) + 0.05, y + 0.5);
  }
  /** How far the field, or only some of its tiles, reaches across the screen, seen over this spot from so far away: left, right, foot and top, from -1 to 1. */
  private spread(x: number, top: number, y: number, dist: number, only?: readonly (readonly [number, number])[]): [number, number, number, number] {
    const { stage: s, field: f } = this;
    const [c, q, cp, sp] = [Math.cos(this.yawTo), Math.sin(this.yawTo), Math.cos(s.pitch), Math.sin(s.pitch)];
    const out: [number, number, number, number] = [9, -9, 9, -9];
    const see = (px: number, py: number, pz: number) => {
      const [dx, dy, dz] = [px - x, py - top, pz - y];
      const near = (dist - (dx * q * cp + dy * sp + dz * c * cp)) * TAN;
      const [h, v] = [((dx * c - dz * q) / near) * (s.cssH / s.cssW), (dy * cp - (dx * q + dz * c) * sp) / near];
      out[0] = Math.min(out[0], h);
      out[1] = Math.max(out[1], h);
      out[2] = Math.min(out[2], v);
      out[3] = Math.max(out[3], v);
    };
    const tile = (i: number, j: number) => {
      if (f.t[j * f.w + i] === 'void') return;
      const t = topOf(f, i, j);
      // the corners of the tile, and the head and the health bar of whoever stands on it
      for (const [u, v] of CORNERS) see(i + u, t, j + v);
      see(i + 0.5, t + 1.9, j + 0.5);
    };
    if (only) for (const [i, j] of only) tile(i, j);
    else for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) tile(i, j);
    return out;
  }
  /** px the panels take at the sides, the foot and the top */
  panels = { side: 40, foot: 88, top: 100 };
  /** the same while the company is being placed, and for whoever has the turn, who shouldn't be under a card either */
  placing = { side: 40, foot: 150, top: 104 };
  clear2 = { side: 130, foot: 128, top: 66 };
  /** What the panels leave of the screen, in the same measure. */
  private room(p = this.all ? this.placing : this.panels): [number, number, number, number] {
    const { cssW: w, cssH: h } = this.stage;
    return [-1 + p.side / w, 1 - p.side / w, -1 + (2 * p.foot) / h, 1 - (2 * p.top) / h];
  }
  /** Where to stand so that nobody is under a panel: right in the middle if all of the field fits, else no further from the action than need be. */
  private frame(x: number, y: number, top: number, tile: [number, number]): THREE.Vector3 {
    const s = this.stage;
    const [c, q, dist] = [Math.cos(this.yawTo), Math.sin(this.yawTo), this.distTo()];
    const at = new THREE.Vector3(x, top, y);
    const move = (lo: number, hi: number, from: number, to: number) => {
      const [a, b] = [from - lo, to - hi];
      return hi - lo <= to - from ? (a + b) / 2 : clamp(0, Math.min(a, b), Math.max(a, b));
    };
    const fit = (room: [number, number, number, number], only?: [number, number][]) => {
      const [l, r, b, t] = this.spread(at.x, at.y, at.z, dist, only);
      const across = -move(l, r, room[0], room[1]) * dist * TAN * (s.cssW / s.cssH);
      const into = (move(b, t, room[2], room[3]) * dist * TAN) / Math.sin(s.pitch);
      at.x += across * c + into * q;
      at.z += into * c - across * q;
    };
    for (let n = 0; n < 6; n++) fit(this.room(), this.all ?? undefined);
    // then no more than it takes for the tiles that can be walked to, and above all for whoever is there
    if (!this.all && this.reachable.length && this.reachable.some(([a, b]) => tile[0] === a && tile[1] === b)) {
      const free = this.room(this.clear2);
      for (let n = 0; n < 4; n++) fit(free, this.reachable);
      for (let n = 0; n < 4; n++) fit(free, [tile]);
    }
    return at;
  }
  /** A battle is seen from as near as shows all of the field, within reason: figures must stay easy to make out. */
  private fit = { key: '', dist: NEAR };
  private battleDist(): number {
    const { stage: s, field: f } = this;
    const key = `${this.yawTo.toFixed(2)} ${s.cssW} ${s.cssH} ${f.w} ${f.h} ${this.light} ${!!this.all}`;
    if (this.fit.key !== key) {
      const room = this.room();
      let dist = NEAR;
      for (; dist < (this.all ? FARTHEST : FAR); dist += 0.25) {
        const [l, r, b, t] = this.spread(f.w / 2, 1, f.h / 2, dist, this.all ?? undefined);
        if (r - l <= room[1] - room[0] && t - b <= room[3] - room[2]) break;
      }
      this.fit = { key, dist };
    }
    return this.fit.dist;
  }
  lookAt(id: string) {
    const a = this.actors.get(id);
    if (a) this.look(a.group.position.x, a.group.position.z);
  }
  /** Drags the view by so many pixels. */
  pan(dx: number, dy: number, now = true) {
    this.dragged = true;
    const s = this.stage;
    const k = (2 * s.dist * Math.tan((20 * Math.PI) / 180)) / s.cssH;
    const [a, b] = [-dx * k, (-dy * k) / Math.sin(s.pitch)];
    const [c, q] = [Math.cos(s.yaw), Math.sin(s.yaw)];
    const f = this.field;
    this.to.x = clamp(this.to.x + a * c + b * q, 0, f.w);
    this.to.z = clamp(this.to.z - a * q + b * c, 0, f.h);
    if (now) this.stage.target.x = this.to.x, (this.stage.target.z = this.to.z);
  }
  spin(d: number) {
    this.turn += d;
    this.yawTo = Math.PI / 4 + this.turn * Q;
    this.again();
  }
  /** the closest the view goes: nearer on a small screen */
  closest = 1.75;
  zoomBy(k: number) {
    this.zoom = clamp(this.zoom * k, 0.5, this.closest);
    this.again();
  }
  /** Two fingers: closer or further by `k` around the spot between them, which has moved by so many pixels. The view follows at once. */
  pinch(k: number, x: number, y: number, dx: number, dy: number) {
    const s = this.stage;
    const was = this.zoom;
    this.zoom = clamp(this.zoom * k, 0.5, this.closest);
    const r = this.zoom / was;
    s.dist = this.distTo();
    this.pan(dx + (x - s.cssW / 2) * (1 - r), dy + (y - s.cssH / 2) * (1 - r));
  }
  private distTo() {
    return this.battle ? this.battleDist() / (this.all ? Math.min(1, this.zoom) : this.zoom) : NEAR / this.zoom;
  }
  get turning() {
    return Math.abs(this.yawTo - this.stage.yaw) > 0.01;
  }

  /** The tile under the mouse, or the one whose person it is on. */
  pick(px: number, py: number, people = true): [number, number] | null {
    const s = this.stage;
    const v = new THREE.Vector3((px / s.cssW) * 2 - 1, 1 - (py / s.cssH) * 2, 0.5).unproject(s.camera);
    const o = s.camera.position;
    const d = v.sub(o).normalize();
    const f = this.field;
    let best = Infinity;
    let hit: [number, number] | null = null;
    for (let y = 0; y < f.h; y++)
      for (let x = 0; x < f.w; x++) {
        if (f.t[y * f.w + x] === 'void') continue;
        const t = box(o, d, x, FLOOR, y, x + 1, topOf(f, x, y), y + 1);
        if (t < best) [best, hit] = [t, [x, y]];
      }
    if (people)
      for (const a of this.actors.values()) {
        if (a.down) continue;
        const p = a.group.position;
        // a card facing the camera
        const n = { x: Math.sin(s.yaw), z: Math.cos(s.yaw) };
        const den = d.x * n.x + d.z * n.z;
        const t = ((p.x - o.x) * n.x + (p.z - o.z) * n.z) / den;
        if (!(t > 0) || t > best + 0.4) continue;
        const [hx, hy, hz] = [o.x + d.x * t, o.y + d.y * t, o.z + d.z * t];
        const side = (hx - p.x) * n.z - (hz - p.z) * n.x;
        if (Math.abs(side) < 0.3 && hy > p.y && hy < p.y + a.tall * 0.95) [best, hit] = [t, [a.x, a.y]];
      }
    return hit;
  }

  // ------------------------------------------------------------------ the clock

  /** `speed`: how much faster than life battles are played; the camera keeps its own pace. */
  tick(ms: number, speed = 1) {
    const s = this.stage;
    this.t += ms;
    TIME.value = this.t / 1000;
    const size = s.cssW * 1e5 + s.cssH;
    if (size !== this.size) (this.size = size), this.again();
    const k = 1 - Math.exp(-ms / 130);
    s.target.lerp(this.to, k);
    s.dist = lerp(s.dist, this.distTo() * (1 - this.punch), this.punch > 0.005 ? 1 - Math.exp(-ms / 45) : k);
    this.punch *= Math.exp(-ms / 130);
    const yaw = this.yawTo + (this.sway ? Math.sin(this.t / 9000) * 0.2 : 0);
    s.yaw = lerp(s.yaw, yaw, 1 - Math.exp(-ms / 110));
    if (Math.abs(s.yaw - yaw) < 0.0005) s.yaw = yaw;
    PX.value = s.renderer.domElement.height / (2 * Math.tan((s.camera.fov * Math.PI) / 360));
    if (!this.shakes) s.shakeT = 0;
    this.anim.tick(ms * speed);
    for (const a of this.actors.values()) a.tick(ms * (this.anim.busy ? speed : 1), s.yaw, !a.down, this.battle);
    // flames
    for (const [i] of this.fires) {
      const [x, y] = [i % this.field.w, Math.floor(i / this.field.w)];
      const n = ms / 42;
      if (Math.random() < n) {
        const at = { x: x + 0.5, y: topOf(this.field, x, y) + 0.12, z: y + 0.5 };
        this.fx.emit(2, at, Math.random() < 0.5 ? 0xff7020 : 0xffb040, { up: 1.5, v: 0.15, spread: { x: 0.36, y: 0.05, z: 0.36 }, life: 620, size: 0.2, shape: 0, glow: 2.4, drag: 0.6 });
        if (Math.random() < 0.25) this.fx.emit(1, { ...at, y: at.y + 0.7 }, 0x3a3034, { up: 1, v: 0.1, life: 1100, size: 0.24, glow: 0.7, drag: 0.4, spread: { x: 0.3, y: 0.1, z: 0.3 } });
      }
    }
    this.fx.tick(ms * (this.anim.busy ? speed : 1));
    if (this.battle) U.uFocus.value.lerp(this.eye, k);
    else U.uFocus.value.copy(s.target);
    if (this.battle) U.uField.value.set(this.field.w, this.field.h, -Math.sin(s.yaw), -Math.cos(s.yaw));
    else U.uField.value.set(0, 0, 0, 0);
    let n = 0;
    // the tile being pointed at comes first
    if (this.battle && this.over.at) U.uWatch.value[n++].set(this.over.at.x, this.over.at.y + 0.2, this.over.at.z);
    for (const a of this.actors.values()) {
      if (a.down || n >= WATCH) continue;
      U.uWatch.value[n++].copy(a.group.position).y += a.tall * 0.45;
    }
    U.uWatchN.value = n;
    s.render(ms / 1000);
  }
  /** Is anything going on that wants a full frame rate? */
  get busy() {
    return this.sway || this.anim.busy || this.turning || this.stage.target.distanceToSquared(this.to) > 0.0004 || Math.abs(this.stage.dist - this.distTo()) > 0.01 || this.fires.size > 0;
  }
  project(id: string, up = 0): { x: number; y: number } | null {
    const a = this.actors.get(id);
    if (!a) return null;
    const p = a.group.position;
    return this.stage.project(p.x, p.y + up, p.z);
  }
}

function relic(c: Ctx3, id: string, x: number, top: number, y: number, foe: boolean, stone = false) {
  const { g } = c;
  if (id === 'ice') g.box(matOf('ice'), x + 0.5, top - 0.1, y + 0.5, 1, 0.1, 1, { shade: 1.05 });
  if (id === 'wall' && stone) {
    for (let k = 0; k < 6; k++) g.box({ side: matOf('brick'), top: matOf('stone') }, x + 0.5 + (k % 2 ? 0.03 : -0.03), top + k * 0.2, y + 0.5, 0.94 - (k % 2) * 0.1, 0.2, 0.94 - ((k + 1) % 2) * 0.1);
    return;
  }
  if (id === 'crack') for (let k = 0; k < 6; k++) g.box(matOf('bark', { color: 0x20140c }), x + 0.12 + k * 0.15, top + 0.012, y + 0.3 + ((k * 37) % 40) / 100, 0.16, 0.012, 0.05 + (k % 3) * 0.03);
  if (id === 'wall') for (let k = 0; k < 7; k++) thorn(c, x + 0.2 + ((k * 37) % 60) / 100, top, y + 0.2 + ((k * 53) % 60) / 100, k);
  if (id === 'trap' && !foe) {
    g.lathe(matOf('metal'), x + 0.5, top + 0.02, y + 0.5, [[0.26, 0], [0.26, 0.04], [0.2, 0.05]], 12);
    for (let k = 0; k < 8; k++) g.box(matOf('metal'), x + 0.5 + Math.cos(k * 0.785) * 0.24, top + 0.04, y + 0.5 + Math.sin(k * 0.785) * 0.24, 0.05, 0.12, 0.05);
  }
}
import { mat as matOf } from '../gfx/geo';
import { limb } from '../gfx/props';
function thorn(c: Ctx3, x: number, y: number, z: number, k: number) {
  const a = k * 1.3;
  const tip: [number, number, number] = [x + Math.cos(a) * 0.3, y + 0.9 + (k % 3) * 0.2, z + Math.sin(a) * 0.3];
  limb(c.g, matOf('bark', { color: 0x7a9a50 }), [x, y - 0.1, z], tip, 0.07, 0.02, 5);
  for (let q = 1; q < 5; q++) c.g.box(matOf('bark', { color: 0xc06a70 }), x + ((tip[0] - x) * q) / 5, y + ((tip[1] - y) * q) / 5, z + ((tip[2] - z) * q) / 5, 0.16, 0.035, 0.035);
}

function box(o: THREE.Vector3, d: THREE.Vector3, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): number {
  let lo = 0;
  let hi = Infinity;
  for (const [p, q, a, b] of [[o.x, d.x, x0, x1], [o.y, d.y, y0, y1], [o.z, d.z, z0, z1]]) {
    if (Math.abs(q) < 1e-9) {
      if (p < a || p > b) return Infinity;
      continue;
    }
    const t0 = (a - p) / q;
    const t1 = (b - p) / q;
    lo = Math.max(lo, Math.min(t0, t1));
    hi = Math.min(hi, Math.max(t0, t1));
  }
  return hi >= lo ? lo : Infinity;
}
/** Takes everything out of a group and off the graphics card (materials are shared and stay). */
export function drop(g: THREE.Object3D) {
  g.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
  g.clear();
}
export { inOut };
