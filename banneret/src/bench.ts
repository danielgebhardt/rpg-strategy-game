/** A bench for looking at people: `/figures.html?set=battle` or `map`. Not part of the game. */
import { Stage } from './gfx/stage.ts';
import { Field } from './world/field.ts';
import { Figure } from './figure/figure.ts';
import { pose, type Pose } from './figure/rig.ts';
import type { Look } from './figure/body.ts';
import type { Tool, ToolLook } from './figure/parts.ts';
const q = new URLSearchParams(location.search), small = q.get('set') === 'map';
const s = new Stage(document.querySelector('canvas')!);
s.zoom = Number(q.get('zoom') ?? Math.round(devicePixelRatio));
s.resize(Math.round(innerWidth * devicePixelRatio), Math.round(innerHeight * devicePixelRatio));
new Field(s, { rows: Array(14).fill('..............') });
type P = { L: Look; t: Tool; tl?: ToolLook; p: Partial<Pose>; tall?: number };
const base = { skin: 'skin', hair: 'hairbrown', style: 'short' } as const;
export const people: P[] = [
  { L: { ...base, hair: 'hairblue', style: 'swept', main: 'navy', second: 'white', trim: 'gold', metal: 'steel', armor: 1, cape: 'red', skirt: 'coat', boots: 'leather', gloves: 'leather' }, t: 'sword', p: { rh: [-0.55, -0.72, 0.35], dir: [-0.15, -0.55, 0.9], lf: [0.02, 0, 0.09, 0, 0.3], rf: [-0.03, 0, -0.07, 0, -0.5], hip: [0, -0.012, 0] } },
  { L: { ...base, female: true, hair: 'hairred', style: 'long', main: 'white', second: 'crimson', trim: 'gold', skirt: 'robe', cape: 'crimson', capeLen: 0.5 }, t: 'staff', tl: { glow: 'light' }, p: { rh: [-0.6, -0.55, 0.5], dir: [0, 1, 0.05], lh: [0.35, -0.75, 0.4] } },
  { L: { ...base, hair: 'hairblack', style: 'crop', beard: 'full', main: 'blue', second: 'navy', trim: 'gold', metal: 'steel', armor: 3, broad: 1.25, skirt: 'tassets', hat: 'full', hatTrim: 'red', shield: 'tower', shieldRamp: 'blue' }, t: 'lance', tl: {}, p: { rh: [-0.75, -0.55, 0.35], dir: [0, 1, 0.12], lh: [0.55, -0.6, 0.55], lf: [0.04, 0, 0.06, 0, 0.3], rf: [-0.04, 0, -0.04, 0, -0.4] } },
  { L: { ...base, skin: 'skintan', hair: 'hairred', style: 'messy', beard: 'full', main: 'green', second: 'leather', trim: 'leather', bare: true, broad: 1.3, tall: 1.06, gloves: 'leather', skirt: 'tunic', fur: 'hide' }, t: 'axe', p: { rh: [-0.5, -0.35, 0.6], dir: [0.25, 1, -0.15], lh: [0.5, -0.75, 0.2], lf: [0.05, 0, 0.08, 0, 0.3], rf: [-0.05, 0, -0.06, 0, -0.4] } },
  { L: { ...base, female: true, hair: 'hairblond', style: 'pony', main: 'green', second: 'linen', trim: 'gold', armor: 1, metal: 'leather', skirt: 'tunic', legs: 'linen', quiver: true, gloves: 'leather' }, t: 'bow', tl: { grip: 'wood' }, p: { rh: [-0.35, -0.6, 0.35], dir: [0, 0.9, 0.5], lf: [0.03, 0, 0.07, 0, 0.3] } },
  { L: { ...base, hair: 'hairsilver', style: 'long', beard: 'long', main: 'mage', second: 'violet', trim: 'gold', skirt: 'robe', cape: 'violet', hat: 'hood', hatRamp: 'mage' }, t: 'tome', p: { rh: [-0.2, -0.35, 0.75], dir: [0, 1, 0], edge: [0, 0, 1], lh: [0.45, -0.3, 0.7] } },
  { L: { ...base, skin: 'skindark', hair: 'hairblack', style: 'topknot', main: 'violet', second: 'cloth', trim: 'yellow', skirt: 'coat', sash: 'yellow', scarf: 'red' }, t: 'rapier', p: { rh: [-0.45, -0.7, 0.4], dir: [0.1, -0.5, 1], lf: [0.03, 0, 0.1, 0, 0.3], rf: [-0.03, 0, -0.06, 0, -0.5] } },
];
const H = (kind: 'horse' | 'gryphon' | 'wyvern', coat: string, cloth: string, mane?: string, barding?: string) => ({ kind, coat, cloth, trim: 'gold', mane, barding }) as never;
if (q.has('mounts')) people.splice(0, 9,
  { L: { ...base, hair: 'hairred', style: 'messy', main: 'red', second: 'linen', trim: 'gold', metal: 'steel', armor: 2, skirt: 'tabard', mount: H('horse', 'horsebay', 'red') }, t: 'lance', p: { rh: [-0.55, -0.6, 0.35], dir: [0, 1, 0.3], lh: [0.2, -0.6, 0.7] } },
  { L: { ...base, hair: 'hairsilver', style: 'crop', beard: 'full', main: 'navy', second: 'black', trim: 'gold', metal: 'iron', armor: 3, skirt: 'tabard', cape: 'navy', mount: H('horse', 'horsewhite', 'navy', 'hairsilver', 'iron') }, t: 'lance', p: { rh: [-0.55, -0.6, 0.35], dir: [0, 1, 0.3], lh: [0.2, -0.6, 0.7] } },
  { L: { ...base, female: true, hair: 'hairsilver', style: 'short', main: 'ice', second: 'navy', trim: 'gold', metal: 'steel', armor: 1, skirt: 'tunic', scarf: 'blue', mount: H('gryphon', 'horsebay', 'blue', 'white') }, t: 'lance', p: { rh: [-0.55, -0.6, 0.35], dir: [0, 1, 0.3], lh: [0.2, -0.6, 0.7] } },
  { L: { ...base, hair: 'hairblack', style: 'short', main: 'black', second: 'crimson', trim: 'gold', metal: 'iron', armor: 3, hat: 'full', skirt: 'tassets', mount: H('wyvern', 'scalegreen', 'crimson') }, t: 'lance', p: { rh: [-0.55, -0.6, 0.35], dir: [0, 1, 0.3], lh: [0.2, -0.6, 0.7] } });
s.ppt = Number(q.get('ppt') ?? (small ? 32 : 64)); s.pitch = small ? Math.PI / 4 : 0.32;
const yaw = Number(q.get('yaw') ?? (small ? 0 : -0.85));
const figs = people.map((x, i) => { const f = new Figure(s, x.L, small, small ? 1.28 : 1.62); f.hold(x.t, x.tl); f.pose = pose(x.p); const cols = small ? 7 : q.has('mounts') ? 2 : 4, w = small ? 1.4 : q.has('mounts') ? 2.4 : 1.35; if (x.L.mount && x.L.mount.kind !== 'horse') f.gait.wings = 1; f.at.set(3.2 + (i % cols) * w, 0, (3.4 + Math.floor(i / cols) * (small ? 1.7 : 2.1)) * 1.4142); f.yaw = yaw; f.tip = small ? 0.42 : 0; return f; });
if (small) { s.cx = 7.4; s.cy = 4; } else { s.cx = 5.3; s.cy = 0; }
const mid = () => { if (!small) { s.cy = figs[3]!.at.z * Math.sin(s.pitch) + 0.1; s.height = 0; } };
mid();
(window as any).__s = s; (window as any).__f = figs; (window as any).__pose = pose;
let t = performance.now();
const loop = (n: number) => { if (q.has("strip")) return; const dt = Math.min(0.1, (n - t) / 1000); t = n; s.time += dt; for (const f of figs) { f.gait.flap += dt * 1.6; f.gait.phase += dt * 1.6; f.gait.run = q.has('run') ? 1 : 0; f.wind.set(2.5, 0, 0); f.update(dt); } s.render(); requestAnimationFrame(loop); };
requestAnimationFrame(loop);

// ---- a motion as a strip of frames: ?strip=0&crit=1&far=1&n=24&step=0.05
import { at, attack, dodge, fall, hurt, idle, STAND, styleOf } from './figure/motion.ts';
export { STAND };
if (q.has('strip')) {
  const who = people[Number(q.get('strip'))]!, tool = (q.get('tool') ?? who.t) as Tool, style = styleOf(tool, !!who.L.shield), kind = q.get('kind') ?? 'attack';
  const mo = kind === 'dodge' ? dodge(style) : kind === 'hurt' ? hurt(style, true) : kind === 'fall' ? fall(style) : attack(style, q.has('far'), q.has('crit'));
  const n = Number(q.get('n') ?? 20), step = Number(q.get('step') ?? (mo.long / n).toFixed(3)), cols = Number(q.get('cols') ?? 5), W = 210, H = 150;
  for (const f of figs) f.remove();
  s.zoom = 1; s.resize(W, H); s.ppt = 64; s.pitch = 0.3;
  const a = new Figure(s, who.L, false, 1.62), b = new Figure(s, people[3]!.L, false, 1.62);
  a.hold(tool, who.tl); b.hold('axe');
  a.yaw = b.yaw = Math.PI / 2 - 0.15; b.flip = true;
  const z = 5 * 1.4142; s.cx = 5; s.cy = z * Math.sin(s.pitch) - 0.75;
  const sheet = document.createElement('canvas'); sheet.width = cols * W; sheet.height = Math.ceil(n / cols) * H; const g = sheet.getContext('2d')!;
  a.rig.open = b.rig.open = -0.55;
  const { Streak } = await import('./figure/streak.ts'); const { Rig } = await import('./figure/rig.ts');
  const st = new Streak(s), ghost = new Rig(a.rig.b); ghost.leftHanded = a.rig.leftHanded; ghost.open = -0.55;
  const V = (await import('three')).Vector3, Q = (await import('three')).Quaternion;
  const reach = tool === 'lance' ? 0.68 : tool === 'axe' ? 0.36 : 0.52;
  const blade = (t: number) => { const now = at(mo, t); ghost.solve(now.p); const y = new Q().setFromAxisAngle(new V(0, 1, 0), Math.PI / 2 - 0.15 + now.spin), o = new V(4 + now.go * 1.22, now.rise * 1.1, z); return [0.1, reach].map((h) => new V(0, h, 0).applyQuaternion(ghost.rot[26]!).add(ghost.pos[26]!).multiplyScalar(1.62).applyQuaternion(y).add(o)) as [InstanceType<typeof V>, InstanceType<typeof V>]; };
  let last = 0;
  const run = (t: number) => { const now = at(mo, t); a.pose = t > 0 ? now.p : idle(style, 0); a.at.set(4 + now.go * 1.22, now.rise * 1.1, z); a.yaw = Math.PI / 2 - 0.15 + now.spin; b.pose = idle('axe', t); b.at.set(6, 0, z); };
  run(0); for (let i = 0; i < 40; i++) { a.update(1 / 60); b.update(1 / 60); }
  for (let i = 0; i < n; i++) {
    const t = i * step; while (last < t - 1e-6) { last = Math.min(t, last + 1 / 60); run(last); a.update(1 / 60); b.update(1 / 60); }
    st.mesh.visible = false; for (const [f0, f1] of mo.streaks) if (t > f0 && t < f1 + 0.07) st.draw(blade, Math.max(f0, t - 0.075), Math.min(t, f1), 'steel');
    s.time = t; s.render(); g.drawImage(s.canvas, (i % cols) * W, Math.floor(i / cols) * H); g.fillStyle = '#fff'; g.font = '9px monospace'; g.fillText(t.toFixed(2), (i % cols) * W + 3, Math.floor(i / cols) * H + 10);
  }
  document.body.innerHTML = ''; sheet.style.cssText = 'image-rendering:pixelated;width:' + sheet.width + 'px;height:auto'; document.body.append(sheet);
  (window as any).__done = true;
}
