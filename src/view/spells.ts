/** What blows and spells look like: one function per `look` of a skill, each done when the blow lands. */
import * as THREE from 'three';
import { inQuad, linear } from '../gfx/anim';
import { W } from '../gfx/props';
import type { V } from '../gfx/fx';
import type { Scene } from './scene';
import { topOf } from './space';

export interface Cast {
  s: Scene;
  /** who does it, where their hands are */
  from: V;
  /** the middle of what it is aimed at */
  to: V;
  tiles: [number, number][];
  /** melee: next to each other */
  close: boolean;
}
const mid = (c: Cast, [x, y]: [number, number], up = 0.6): V => ({ x: x + 0.5, y: topOf(c.s.field, x, y) + up, z: y + 0.5 });

async function shot(c: Cast, o: { color?: number; arc?: number; ms?: number; trail?: number; model: THREE.Object3D; spin?: number }) {
  const { s, from, to } = c;
  const d = Math.hypot(to.x - from.x, to.z - from.z);
  const m = o.model;
  s.stage.scene.add(m);
  const arc = o.arc ?? d * 0.12;
  let last = new THREE.Vector3(from.x, from.y, from.z);
  await s.anim.run(o.ms ?? 90 + d * 45, (k) => {
    const p = new THREE.Vector3(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k + Math.sin(k * Math.PI) * arc, from.z + (to.z - from.z) * k);
    m.position.copy(p);
    if (o.spin) m.rotation.z += o.spin;
    else if (p.distanceToSquared(last) > 1e-5) m.lookAt(p.clone().add(p.clone().sub(last)));
    if (o.trail) s.fx.emit(2, p, o.trail, { v: 0.15, life: 260, size: 0.1, glow: 2.2, spread: { x: 0.05, y: 0.05, z: 0.05 } });
    last = p;
  }, linear);
  m.traverse((q) => (q as THREE.Mesh).geometry?.dispose());
  m.removeFromParent();
}
function arrow(fire = false) {
  const g = new THREE.Group();
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.62), W('flat', { color: 0xb08a5a }));
  const t = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 4).rotateX(Math.PI / 2), W('flat', { color: fire ? 0xffa040 : 0xc8d4e0, emissive: fire ? 0xff7020 : 0 }));
  t.position.z = 0.36;
  const f = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.02, 0.14), W('flat', { color: 0xe8e4dc }));
  f.position.z = -0.28;
  g.add(a, t, f);
  // vertex colours are on for every shared material: these have none
  for (const m of [a, t, f]) m.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(m.geometry.getAttribute('position').count * 3).fill(1), 3));
  return g;
}
const sparks = (c: Cast, at: V, color = 0xffe0a0, n = 12) => c.s.fx.emit(n, at, color, { v: 2.6, up: 1, g: 5, life: 360, size: 0.08, glow: 2.4 });
const slash = (c: Cast, color: number, w = 1.9, rot = -0.5) => {
  void c.s.fx.quad('slash', c.to, w, w, color, 260, { rot, flip: c.s.stage.project(c.to.x, c.to.y, c.to.z).x < c.s.stage.project(c.from.x, c.from.y, c.from.z).x });
  sparks(c, c.to);
};
const each = (c: Cast, f: (p: V, i: number) => void, gap = 45) => Promise.all(c.tiles.map((t, i) => c.s.anim.wait(1 + i * gap).then(() => f(mid(c, t), i))));

const PLAY: Record<string, (c: Cast) => Promise<unknown> | void> = {
  slash: (c) => slash(c, 0xfff0d8),
  chop: (c) => (slash(c, 0xffd0a0, 2.3, -1.2), c.s.stage.shake(0.1, 200)),
  bash: (c) => {
    void c.s.fx.quad('ring', c.to, 2, 2, 0xffe8c0, 300);
    c.s.fx.emit(16, c.to, 0xe8d8b8, { v: 3, life: 380, size: 0.12, g: 4 });
    c.s.stage.shake(0.14, 240);
  },
  thrust: (c) => {
    const rot = Math.atan2(c.s.stage.project(c.from.x, c.from.y, c.from.z).y - c.s.stage.project(c.to.x, c.to.y, c.to.z).y, c.s.stage.project(c.to.x, c.to.y, c.to.z).x - c.s.stage.project(c.from.x, c.from.y, c.from.z).x);
    void c.s.fx.quad('wind', c.to, 2.4, 0.9, 0xe0f0ff, 260, { rot });
    sparks(c, c.to, 0xe0f0ff);
  },
  sweep: (c) => each(c, (p, i) => (void c.s.fx.quad('slash', p, 1.7, 1.7, 0xfff0d8, 240, { rot: -0.2 + i * 0.3 }), sparks(c, p, 0xffe0a0, 7))),
  whirl: (c) => {
    void c.s.fx.quad('ring', { ...c.from, y: c.from.y - 0.2 }, 3.6, 3.6, 0xfff0d0, 380, { flat: true });
    return each(c, (p) => (void c.s.fx.quad('slash', p, 1.4, 1.4, 0xfff0d8, 220), sparks(c, p, 0xffe0a0, 5)), 35);
  },
  bite: (c) => (void c.s.fx.quad('bite', c.to, 1.5, 1.5, 0xff6050, 330), c.s.fx.emit(10, c.to, 0xc03030, { v: 2, g: 6, life: 420, size: 0.09, glow: 1.1 })),
  quake: (c) => {
    c.s.stage.shake(0.24, 420);
    return each(c, (p) => c.s.fx.emit(12, { ...p, y: p.y - 0.5 }, 0xb09878, { v: 1.6, up: 2.8, g: 7, life: 560, size: 0.13, glow: 1 }), 20);
  },
  arrow: async (c) => {
    await shot(c, { model: arrow() });
    sparks(c, c.to, 0xffffff, 7);
  },
  firearrow: async (c) => {
    await shot(c, { model: arrow(true), trail: 0xff8030 });
    c.s.fx.glow(c.to, 0xff7020, 2.6);
    c.s.fx.emit(18, c.to, 0xff8030, { v: 2, up: 1.2, life: 480, size: 0.12, glow: 2.6 });
  },
  axe: async (c) => {
    const g = new THREE.Group();
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.06), W('flat', { color: 0x7a5230 }));
    const q = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.05), W('flat', { color: 0xc0ccd8 }));
    q.position.set(0.14, 0.2, 0);
    for (const m of [p, q]) m.geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Array(m.geometry.getAttribute('position').count * 3).fill(1), 3));
    g.add(p, q);
    await shot(c, { model: g, spin: -0.6, arc: 0.7 });
    slash(c, 0xffe0c0);
  },
  volley: (c) =>
    Promise.all(
      c.tiles.flatMap((t, i) =>
        [0, 1, 2].map(async (k) => {
          await c.s.anim.wait(1 + i * 50 + k * 70);
          const p = mid(c, t, 0.05);
          const to = { x: p.x + Math.sin(k * 9 + i) * 0.28, y: p.y, z: p.z + Math.cos(k * 7 + i) * 0.28 };
          await shot({ ...c, from: { x: to.x + (c.from.x - to.x) * 0.25, y: to.y + 6, z: to.z + (c.from.z - to.z) * 0.25 }, to }, { model: arrow(), arc: 0, ms: 230 });
          c.s.fx.emit(4, to, 0xc8b898, { v: 1, up: 1, g: 5, life: 280, size: 0.07, glow: 1 });
        }),
      ),
    ),
  hook: async (c) => {
    await shot(c, { model: arrow(), arc: 0.2 });
    sparks(c, c.to, 0xe0e0f0, 8);
  },
  net: async (c) => {
    void c.s.fx.quad('ring', c.to, 2.6, 2.6, 0xe0d8b0, 380);
    await each(c, (p) => c.s.fx.emit(8, p, 0xd8cca0, { v: 1.2, life: 420, size: 0.08, glow: 1 }), 30);
  },
  trap: (c) => c.s.fx.emit(10, { ...c.to, y: c.to.y - 0.5 }, 0xb0a080, { v: 1, up: 1.4, g: 5, life: 360, size: 0.08, glow: 1 }),
  fire: async (c) => {
    await shot(c, { model: new THREE.Group(), trail: 0xff8030, arc: 0.5 });
    c.s.fx.glow(c.to, 0xff6a20, 3.4);
    c.s.fx.emit(34, c.to, 0xff8a30, { v: 2.4, up: 1.8, life: 620, size: 0.16, glow: 2.8, drag: 2 });
  },
  firebig: (c) => {
    c.s.stage.shake(0.18, 360);
    return each(c, (p) => {
      c.s.fx.glow(p, 0xff5a18, 3.6, 520);
      c.s.fx.emit(26, { ...p, y: p.y - 0.4 }, 0xff8a30, { v: 1.4, up: 3.4, life: 760, size: 0.2, glow: 2.8, drag: 1.6 });
    });
  },
  ice: (c) =>
    each(c, (p, i) => {
      for (let k = 0; k < 3; k++) void c.s.fx.shard({ x: p.x + Math.sin(k * 2.1 + i) * 0.28, y: p.y - 0.5, z: p.z + Math.cos(k * 2.1 + i) * 0.28 }, 0.42, 0x9ce0ff, 210 + k * 30, { x: p.x, y: p.y + 2.2, z: p.z }, 3);
      void c.s.anim.wait(230).then(() => (c.s.fx.emit(14, p, 0xc0f0ff, { v: 2, life: 460, size: 0.1, glow: 2, shape: 1 }), c.s.fx.glow(p, 0x60b8ff, 2.2)));
    }).then(() => c.s.anim.wait(240)),
  bolt: async (c) => {
    for (let k = 0; k < 2; k++) {
      void c.s.fx.quad('bolt', { ...c.to, y: c.to.y + 2.2 }, 1.6, 5.6, 0xc0d8ff, 200);
      c.s.fx.light(c.to, 0xa0c0ff, 40, 220);
      c.s.stage.setWash(0xc8d8ff, 0.16);
      await c.s.anim.wait(70);
      c.s.stage.setWash(0, 0);
      await c.s.anim.wait(40);
    }
    c.s.fx.emit(20, c.to, 0xd0e4ff, { v: 3.4, life: 340, size: 0.09, glow: 3, shape: 1 });
  },
  storm: async (c) => {
    c.s.fx.dim(0x101828, 0.35);
    await each(c, (p) => (void c.s.fx.quad('bolt', { ...p, y: p.y + 2.4 }, 1.3, 6, 0xc8dcff, 190), c.s.fx.light(p, 0xa0c0ff, 26, 180), c.s.fx.emit(8, p, 0xd0e4ff, { v: 3, life: 300, size: 0.08, glow: 3 })), 55);
    c.s.stage.shake(0.2, 300);
    c.s.fx.dim(0, 0);
  },
  wind: (c) => each(c, (p) => (void c.s.fx.quad('wind', p, 2, 1.5, 0xd0ffe8, 420), c.s.fx.emit(6, p, 0xe0fff0, { v: 2, life: 420, size: 0.07, glow: 1.4 }))),
  wave: (c) => each(c, (p) => (void c.s.fx.quad('wave', p, 1.9, 1.5, 0x60b8e8, 480), c.s.fx.emit(10, p, 0xb0e4ff, { v: 1.4, up: 2, g: 6, life: 520, size: 0.1, glow: 1.4 }))),
  thorns: (c) => each(c, (p) => c.s.fx.emit(16, { ...p, y: p.y - 0.5 }, 0x7ab050, { v: 1, up: 2.2, g: 5, life: 480, size: 0.12, glow: 1.2 })),
  dark: async (c) => {
    void c.s.fx.quad('eclipse', c.to, 2.2, 2.2, 0x8a50d8, 560);
    c.s.fx.emit(26, c.to, 0x7a48c0, { v: 0.4, inward: 1.6, spread: { x: 1, y: 1, z: 0.5 }, life: 520, size: 0.12, glow: 2 });
    await c.s.anim.wait(300);
  },
  wail: (c) => {
    void c.s.fx.quad('ring', c.from, 5.6, 5.6, 0x90e0e8, 620, { flat: true });
    return each(c, (p) => c.s.fx.emit(6, p, 0x90d8e0, { v: 0.8, up: 1, life: 520, size: 0.1, glow: 1.8 }), 20);
  },
  light: async (c) => {
    void c.s.fx.quad('beam', { ...c.to, y: c.to.y + 1.7 }, 1.1, 5, 0xffe8a0, 480);
    c.s.fx.light(c.to, 0xffe8a0, 26, 420);
    c.s.fx.emit(18, c.to, 0xfff0c0, { v: 1, up: 1.4, life: 620, size: 0.1, shape: 1, glow: 2.6 });
    await c.s.anim.wait(180);
  },
  lightbig: (c) => {
    void c.s.fx.quad('sun', c.from, 4.4, 4.4, 0xffd870, 700);
    c.s.fx.light(c.from, 0xffe8a0, 40, 600);
    return each(c, (p) => c.s.fx.emit(6, p, 0xfff0c0, { v: 1.4, up: 1, life: 520, size: 0.1, shape: 1, glow: 2.6 }), 14);
  },
  bell: async (c) => {
    c.s.fx.dim(0x201810, 0.3);
    void c.s.fx.quad('ring', c.to, 4.6, 4.6, 0xffd890, 700);
    await c.s.anim.wait(120);
    void c.s.fx.quad('ring', c.to, 3.2, 3.2, 0xffe8b0, 520);
    c.s.stage.shake(0.2, 420);
    await each(c, (p) => (void c.s.fx.quad('beam', { ...p, y: p.y + 1.7 }, 0.9, 5, 0xffe0a0, 420), c.s.fx.emit(8, p, 0xfff0c0, { v: 1.6, life: 460, size: 0.1, glow: 2.4 })), 30);
    c.s.fx.dim(0, 0);
  },
  heal: (c) => each(c, (p) => (c.s.fx.emit(18, { ...p, y: p.y - 0.4 }, 0x90f0a0, { v: 0.3, up: 1.7, life: 800, size: 0.11, shape: 1, glow: 2.2, drag: 0.6 }), c.s.fx.light(p, 0x90ffb0, 9, 500), void c.s.fx.quad('glow', p, 2, 2, 0x60d080, 520)), 25),
  raise: async (c) => {
    void c.s.fx.quad('beam', { ...c.to, y: c.to.y + 1.7 }, 1.4, 5, 0xfff0c0, 800);
    c.s.fx.emit(34, c.to, 0xfff0c0, { v: 0.4, up: 2, life: 900, size: 0.12, shape: 1, glow: 2.6 });
    await c.s.anim.wait(420);
  },
  aid: (c) => each(c, (p) => (void c.s.fx.quad('ring', { ...p, y: p.y - 0.45 }, 1.6, 1.6, 0x80c8ff, 460, { flat: true }), c.s.fx.emit(10, { ...p, y: p.y - 0.4 }, 0xa8d8ff, { v: 0.2, up: 1.8, life: 620, size: 0.09, glow: 2 })), 20),
  call: (c) => {
    void c.s.fx.quad('ring', { ...c.from, y: c.from.y + 0.4 }, 2.4, 2.4, 0xffe0a0, 460);
    return each(c, (p) => c.s.fx.emit(9, p, 0xffe0a0, { v: 0.4, up: 1.6, life: 560, size: 0.09, glow: 2 }), 20);
  },
  smoke: (c) => each(c, (p) => c.s.fx.emit(24, p, 0xb8b0c0, { v: 1.4, up: 0.6, life: 640, size: 0.24, glow: 0.8, drag: 3 }), 20),
  comet: (c) => {
    c.s.stage.shake(0.34, 500);
    void c.s.fx.quad('ring', { ...c.to, y: c.to.y - 0.4 }, 4.4, 4.4, 0xc0e0ff, 520, { flat: true });
    return each(c, (p) => c.s.fx.emit(12, p, 0xc0e0ff, { v: 2, up: 2.6, g: 5, life: 600, size: 0.13, glow: 1.8 }), 20);
  },
  vault: (c) => {
    c.s.stage.shake(0.16, 260);
    void c.s.fx.quad('ring', { ...c.to, y: c.to.y - 0.5 }, 3, 3, 0xe0f0ff, 380, { flat: true });
  },
};
/** Looks that fly or fall from a distance: the one doing it stands and casts rather than swings. */
export const CASTS = new Set(['fire', 'firebig', 'ice', 'bolt', 'storm', 'wind', 'wave', 'thorns', 'dark', 'wail', 'light', 'lightbig', 'bell', 'heal', 'raise', 'aid', 'call', 'smoke', 'net', 'trap']);
export const SHOTS = new Set(['arrow', 'firearrow', 'volley', 'axe', 'hook']);
export async function playSpell(look: string, c: Cast) {
  await (PLAY[look] ?? PLAY.slash)(c);
}
export { inQuad };
