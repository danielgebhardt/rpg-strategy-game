/** Things that take part in a battle without being people: the wagon, the ram, kegs, winches and the braces of a bridge. */
import * as THREE from 'three';
import { Geo } from '../gfx/geo';
import { flat, limb, W, type Ctx3 } from '../gfx/props';
import { cart } from './things';

export function buildProp(look: string): { group: THREE.Group; tall: number } {
  const group = new THREE.Group();
  const g = new Geo();
  const c: Ctx3 = { g, h: () => 0, emit: (e) => e, glow: () => new THREE.Object3D(), night: false, indoors: false };
  let tall = 1.2;
  switch (look) {
    case 'thing:wagon':
      cart(c, -0.1, 0, 0, 0.0);
      g.quad(W('linen', { double: true }), [-0.6, 0.95, 0.3], [0.4, 0.95, 0.3], [0.4, 0.5, 0.34], [-0.6, 0.5, 0.34]);
      g.quad(W('linen', { double: true }), [0.4, 0.95, -0.3], [-0.6, 0.95, -0.3], [-0.6, 0.5, -0.34], [0.4, 0.5, -0.34]);
      g.quad(W('linen', { double: true }), [-0.6, 1.08, 0], [0.4, 1.08, 0], [0.4, 0.95, 0.3], [-0.6, 0.95, 0.3]);
      g.quad(W('linen', { double: true }), [-0.6, 0.95, -0.3], [0.4, 0.95, -0.3], [0.4, 1.08, 0], [-0.6, 1.08, 0]);
      tall = 1.35;
      break;
    case 'thing:ram':
      for (const k of [-1, 1]) for (const q of [-0.35, 0.35]) g.box(W('timber'), q, 0, k * 0.34, 0.1, 0.95, 0.1);
      for (const k of [-1, 1]) {
        g.quad(W('leather', { double: true }), [-0.62, 1.25, 0], [0.62, 1.25, 0], [0.62, 0.8, k * 0.5], [-0.62, 0.8, k * 0.5]);
        for (const q of [-0.4, 0.4]) g.push(q, 0.2, k * 0.42, 0, 1, Math.PI / 2), g.lathe(W('timber'), 0, -0.04, 0, [[0.2, 0], [0.2, 0.08], [0.01, 0.09]], 10), g.pop();
      }
      limb(g, W('bark'), [-0.7, 0.5, 0], [0.75, 0.5, 0], 0.13, 0.13, 8);
      limb(g, W('metal'), [0.72, 0.5, 0], [0.95, 0.5, 0], 0.17, 0.08, 8);
      tall = 1.5;
      break;
    case 'thing:keg':
      for (const [x, z, s] of [[-0.15, 0.1, 1], [0.2, -0.08, 0.9], [0.04, 0.02, 0.85]] as const) {
        const y = s === 0.85 ? 0.52 : 0;
        g.lathe(W('lumber'), x, y, z, [[0.17 * s, 0], [0.22 * s, 0.14], [0.22 * s, 0.34], [0.17 * s, 0.5], [0.01, 0.51]], 10, { uvW: 2 });
        for (const q of [0.08, 0.38]) g.lathe(flat(0x7a2018), x, y + q, z, [[0.215 * s, 0], [0.215 * s, 0.05]], 10);
      }
      limb(g, W('linen'), [0.04, 1.02, 0.02], [0.2, 1.2, 0.05], 0.015, 0.015, 3);
      g.box(flat(0x401000, 0xffa040), 0.2, 1.2, 0.05, 0.06, 0.06, 0.06);
      break;
    case 'thing:powder': {
      // a hand cart: kegs standing under a cloth that is too short for them, and a lantern somebody forgot to put out
      cart(c, 0, 0, 0, 0, false);
      const keg = (x: number, z: number, s: number) => {
        g.lathe(W('lumber'), x, 0.38, z, [[0.13 * s, 0], [0.17 * s, 0.1], [0.17 * s, 0.28], [0.13 * s, 0.4], [0.01, 0.41]], 10, { uvW: 2 });
        for (const q of [0.06, 0.3]) g.lathe(flat(0x7a2018), x, 0.38 + q, z, [[0.166 * s, 0], [0.166 * s, 0.045]], 10);
      };
      for (const x of [-0.32, 0, 0.32]) for (const z of [-0.14, 0.14]) keg(x, z, x > 0.2 ? 1.05 : 1);
      const m = W('canvas', { double: true });
      const top = 0.85;
      g.quad(m, [-0.52, top - 0.02, 0], [0.16, top + 0.04, 0], [0.14, top - 0.08, 0.32], [-0.5, top - 0.1, 0.32]);
      g.quad(m, [0.16, top + 0.04, 0], [-0.52, top - 0.02, 0], [-0.5, top - 0.1, -0.32], [0.14, top - 0.08, -0.32]);
      for (const k of [-1, 1]) g.quad(m, [-0.5, top - 0.1, k * 0.32], [0.14, top - 0.08, k * 0.32], [0.18, 0.56, k * 0.36], [-0.52, 0.5, k * 0.36]);
      g.quad(m, [-0.5, top - 0.1, -0.32], [-0.5, top - 0.1, 0.32], [-0.56, 0.5, 0.3], [-0.56, 0.5, -0.3]);
      for (const z of [-0.2, 0.2]) limb(g, W('linen'), [-0.12, 0.92, 0], [-0.1, 0.5, z * 1.86], 0.014, 0.014, 3);
      // the lantern hangs from a stick at the front, over the bare kegs
      limb(g, W('timber'), [0.47, 0.4, 0.2], [0.5, 1.28, 0.2], 0.028, 0.022, 4);
      limb(g, W('timber'), [0.5, 1.26, 0.2], [0.3, 1.3, 0.1], 0.02, 0.016, 4);
      g.box(W('metal'), 0.3, 0.98, 0.1, 0.16, 0.03, 0.16);
      g.box(flat(0x603008, 0xffb048), 0.3, 1.01, 0.1, 0.11, 0.16, 0.11);
      for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(W('metal'), 0.3 + a * 0.06, 1.0, 0.1 + b * 0.06, 0.022, 0.18, 0.022);
      g.lathe(W('metal'), 0.3, 1.17, 0.1, [[0.1, 0], [0.03, 0.07], [0.01, 0.12]], 6);
      tall = 1.45;
      break;
    }
    case 'thing:winch':
      for (const k of [-1, 1]) g.box(W('timber'), k * 0.34, 0, 0, 0.13, 0.9, 0.3);
      g.push(0, 0.62, 0, 0, 1, 0, Math.PI / 2);
      g.lathe(W('lumber'), 0, -0.3, 0, [[0.16, 0], [0.16, 0.6]], 10);
      g.lathe(W('metal'), 0, -0.14, 0, [[0.2, 0], [0.2, 0.28]], 10, { uvW: 5 });
      g.pop();
      for (let k = 0; k < 4; k++) limb(g, W('timber'), [0.46, 0.62, 0], [0.46, 0.62 + Math.cos(k * 1.57 + 0.5) * 0.36, Math.sin(k * 1.57 + 0.5) * 0.36], 0.035, 0.03);
      break;
    default:
      // a brace: two great beams crossed and pinned
      limb(g, W('timber'), [-0.4, 0, -0.1], [0.36, 1.15, 0.1], 0.13, 0.12, 6);
      limb(g, W('timber'), [0.4, 0, 0.1], [-0.36, 1.15, -0.1], 0.13, 0.12, 6);
      g.box(W('timberH'), 0, 1.05, 0, 1, 0.16, 0.24);
      g.lathe(W('metal'), 0, 0.5, 0.1, [[0.14, 0], [0.14, 0.12], [0.01, 0.13]], 8);
  }
  g.build(group);
  return { group, tall };
}
