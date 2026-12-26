/** A whole map as one picture in depth: the ground and everything that stands on it. */
import * as THREE from 'three';
import { DZ, type Ground, type Lamp, type Stage } from '../gfx/stage.ts';
import { Mesh } from '../gfx/mesh.ts';
import type { Ramp } from '../gfx/palette.ts';
import { hash2, noise2, rng } from '../gfx/noise.ts';
import { grid, Land, type Grid } from './land.ts';
import { bush, flower, pine, reeds, tree, tuft } from './plants.ts';
import * as B from './houses.ts';
import * as P from './places.ts';

export type MapPicture = { rows: string[]; levels?: string[]; seed?: number; ground?: string; /** how many tiles of country around the map, across and down */ margin?: [number, number]; /** the back of a fight, not a map: how small what stands on a row looks from afar, and what else is put there */ far?: (y: number) => number; decor?: (m: Mesh, at: { land: Land; lamps: Lamp[]; style: P.Style; leaf: Ramp[]; pine: Ramp; snow: boolean; roof: Ramp }) => void };
/** what a kind of country is made of */
export const GROUNDS: Record<string, { g: Ground; leaf: Ramp[]; pine: Ramp; rock: Ramp; snow?: boolean; style: P.Style; bare?: boolean; roof: Ramp }> = {
  green: { g: { ground: 'grass', road: 'dirt', sand: 'sand', bank: 'mud', cliff: 'rockwarm', floor: 'mud' }, leaf: ['leaf', 'leaf', 'leafblue'], pine: 'pine', rock: 'rockwarm', roof: 'roofred', style: { wall: 'stonewarm', top: 'stonewarm', floor: 'stone', inside: false, cave: false, banner: 'slate' } },
  snow: { g: { ground: 'snow', road: 'rockwarm', sand: 'snow', bank: 'rock', cliff: 'rock', floor: 'ice' }, leaf: ['leafblue'], pine: 'pine', rock: 'rock', snow: true, roof: 'slate', style: { wall: 'stone', top: 'stone', floor: 'stone', inside: false, cave: false, banner: 'slate' } },
  keep: { g: { ground: 'floor', road: 'floor', sand: 'sand', bank: 'stone', cliff: 'stone', floor: 'floor' }, leaf: ['leaf'], pine: 'pine', rock: 'rock', bare: true, roof: 'slate', style: { wall: 'stonewarm', top: 'black', floor: 'floorwarm', inside: true, cave: false, banner: 'violet' } },
  cave: { g: { ground: 'mud', road: 'rockwarm', sand: 'sand', bank: 'rock', cliff: 'rock', floor: 'mud' }, leaf: ['leaf'], pine: 'pine', rock: 'rock', bare: true, roof: 'slate', style: { wall: 'rockwarm', top: 'black', floor: 'mud', inside: true, cave: true, banner: 'teal' } },
  tourney: { g: { ground: 'grass', road: 'dirt', sand: 'sand', bank: 'mud', cliff: 'rockwarm', floor: 'mud' }, leaf: ['autumn', 'leaf', 'leaf', 'leafblue', 'leaf'], pine: 'pine', rock: 'rockwarm', roof: 'roofred', style: { wall: 'stonewarm', top: 'stonewarm', floor: 'stone', inside: false, cave: false, banner: 'orange' } },
  dusk: { g: { ground: 'grassdry', road: 'dirt', sand: 'sand', bank: 'mud', cliff: 'rockwarm', floor: 'mud' }, leaf: ['autumn', 'autumn', 'leaf'], pine: 'pine', rock: 'rockwarm', roof: 'roofblue', style: { wall: 'stonewarm', top: 'stonewarm', floor: 'stone', inside: false, cave: false, banner: 'slate' } },
};

export class Field {
  g: Grid; land: Land; mesh: THREE.Mesh; smoke: [number, number, number][] = []; lamps: Lamp[] = [];
  /** where the sails of a mill turn */
  hubs: THREE.Object3D[] = [];
  private paint: ReturnType<Stage['paint']>;
  constructor(public stage: Stage, public map: MapPicture) {
    const land = (this.land = new Land(grid(map.rows, map.levels), map.margin ?? [6, 6]));
    this.g = land.g;
    const k = GROUNDS[map.ground ?? 'green']!;
    stage.mapSize.set(this.g.w, this.g.h); stage.bounds = [-2, -2, this.g.w + 2, this.g.h + 2];
    stage.setGround(k.g);
    stage.u.splat.value = land.splat(); stage.u.flow.value = land.flow(() => [0.15, 1]); stage.water.on = land.hasWater;
    this.paint = stage.paint();
    this.mesh = new THREE.Mesh(this.shape(), this.paint.main); this.mesh.frustumCulled = false; this.mesh.userData.shadow = this.paint.shadow; stage.world.add(this.mesh);
    stage.lamps = this.lamps; stage.dirty();
  }
  /** a door has opened, a chest is empty: the things are put up again (the ground keeps its shape) */
  change(rows: string[]) { this.map.rows = rows; this.g = grid(rows, this.map.levels); this.mesh.geometry.dispose(); this.smoke = []; this.lamps.length = 0; for (const h of this.hubs) h.removeFromParent(); this.hubs = []; this.mesh.geometry = this.shape(); this.stage.dirty(); }
  private shape(): THREE.BufferGeometry {
    const g = this.g, land = this.land, map = this.map, m = new Mesh(), rnd = rng(map.seed ?? 7), k = GROUNDS[map.ground ?? 'green']!, S = k.style, [M, L] = (map.margin ?? [6, 6]).map((n) => n - 1) as [number, number], inside = S.inside;
    land.ground(m);
    const up = (x: number, y: number) => land.height(x, y);
    const wood = (x: number, y: number, z: number, s0: number, pines: boolean, s = s0 * (map.far?.(z / DZ) ?? 1)) => (pines || k.snow ? pine(m, rnd, x, y, z, s, k.pine, k.snow) : tree(m, rnd, x, y, z, s, k.leaf[Math.floor(rnd() * k.leaf.length)]!));
    for (let y = -L; y < g.h + L; y++)
      for (let x = -M; x < g.w + M; x++) {
        const c = g.at(x, y), on = x >= 0 && y >= 0 && x < g.w && y < g.h;
        const put = (dx: number, dy: number) => [x + dx, up(x + dx, y + dy), (y + dy) * DZ] as const;
        const near = (s: string) => [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([i, j]) => s.includes(g.at(x + i!, y + j!)));
        if (map.far && !on) continue;
        if (inside && !on) { P.wall(m, g, x, y, 0, S, rnd); continue; }
        // around the lists: tents, pennants and open grass, and the wood only behind them
        const far = Math.max(-x, x - g.w + 1, -y, y - g.h + 1);
        if (!on && map.ground === 'tourney' && far <= 3) {
          const r = rnd(); if (far === 2 && (x + y * 2) % 3 === 0 && r > 0.25) P.tent(m, ...put(0.5, 0.45), (['crimson', 'blue', 'green', 'violet'] as const)[Math.floor(r * 40) % 4]!, 0.95); else if (far === 1 && (x + y) % 4 === 0) P.pennant(m, ...put(0.5, 0.5), (['crimson', 'yellow', 'blue'] as const)[Math.floor(r * 30) % 3]!); else if (far === 3 && r > 0.55) wood(...put(0.4 + rnd() * 0.2, 0.4 + rnd() * 0.3), 0.85, false);
          if (far < 3 || r < 0.55) for (let q = 0; q < 4; q++) { const px = x + rnd(), py = y + rnd(); if (noise2(px * 1.1, py * 1.1, 77) > 0.5) tuft(m, px, up(px, py), py * DZ, k.g.ground, 0.85 + rnd() * 0.5); }
          continue;
        }
        if (c === 'f' || (!on && ((c === '.' && noise2(x * 0.5, y * 0.5, 3) > 0.62) || 'ek'.includes(c)))) {
          const pines = noise2(x * 0.23 + 9, y * 0.23, 21) + (rnd() - 0.5) * 0.22 > 0.56;
          for (const [dx, dy, s] of [[0.3, 0.34, 0.86], [0.76, 0.54, 0.76], [0.38, 0.86, 0.68]] as const) if (on || rnd() > 0.12) wood(...put(dx + (rnd() - 0.5) * (on ? 0.12 : 0.36), dy + (rnd() - 0.5) * (on ? 0.1 : 0.3)), s * (on ? 0.92 + rnd() * 0.18 : 0.78 + rnd() * 0.5), pines);
        } else if (c === 'F') {
          for (const [dx, dy, s] of [[0.18, 0.22, 0.85], [0.7, 0.3, 0.95], [0.3, 0.66, 0.9], [0.84, 0.76, 0.85]] as const) wood(...put(dx + rnd() * 0.06, dy + rnd() * 0.06), s * (0.92 + rnd() * 0.16), rnd() > 0.5);
        } else if (c === '=' || c === '|') B.bridge(m, x, y, c === '=', g);
        if (!on && 'cC'.includes(c)) P.castle(m, g, x, y, up(x + 0.5, y + 0.5), S, false);
        if (on) {
          if (c === 'H') B.house(m, rnd, ...put(0.5, 0.56), this.smoke, k.snow ? 'slate' : undefined, k.snow);
          else if (c === 'T') B.fort(m, rnd, ...put(0.5, 0.5));
          else if (c === 'V') P.village(m, rnd, x - 1, up(x, y), (y - 1) * DZ, this.smoke, false);
          else if (c === 'r') P.village(m, rnd, x - 1, up(x, y), (y - 1) * DZ, this.smoke, true);
          else if (c === 'a' || c === 'o') P.shop(m, ...put(0.5, 0.5), c, this.smoke);
          else if (c === '#') P.wall(m, g, x, y, up(x + 0.5, y + 0.5), S, rnd);
          else if (c === 'c') P.castle(m, g, x, y, up(x + 0.5, y + 0.5), S, false);
          else if (c === 'C') { if ('cC'.includes(g.at(x - 1, y))) P.castle(m, g, x, y, up(x + 0.5, y + 0.5), S, true); else P.gatehouse(m, ...put(0.5, 0.4), S.wall, k.roof, S.banner); }
          else if (c === 'D') P.door(m, ...put(0.5, 0.5), '#D'.includes(g.at(x, y - 1)) && '#D'.includes(g.at(x, y + 1)) && !'#D'.includes(g.at(x - 1, y)), S);
          else if (c === 'X' || c === 'x') P.chest(m, ...put(0.5, 0.5), c === 'x');
          else if (c === 'S') P.throne(m, ...put(0.5, 0.42), S);
          else if (c === 'p') P.pillar(m, ...put(0.5, 0.45), S);
          else if (c === 'u') P.stairs(m, ...put(0.5, 0.5), S);
          else if (c === 'e') P.fence(m, g, x, y, up(x + 0.5, y + 0.5));
          else if (c === 'k') P.crops(m, rnd, up, x, y, g);
          else if (c === 'g') P.graves(m, rnd, ...put(0.5, 0.5));
          else if (c === 'L') P.tent(m, ...put(0.5, 0.45), 'crimson');
          else if (c === 'M') { const [a, b, z] = put(0.5, 0.45); P.mill(m, a, b, z, this.smoke); const q = new Mesh(); P.sails(q); const s = new Spinner(this.stage, q.build()); s.at.set(a, b + 1.14, z + 0.54); this.hubs.push(s.root); }
          // paved ground, and a carpet that runs from the throne to the door
          if ('iXxDpuSL'.includes(c) && !S.cave) { P.floor(m, x, y, up(x + 0.5, y + 0.5) + 0.012, S); if (inside && 'iu'.includes(c)) { let q = y - 1; while (q >= 0 && 'iD'.includes(g.at(x, q))) q--; if (g.at(x, q) === 'S') P.carpet(m, x, y, up(x + 0.5, y + 0.5) + 0.03); } }
          if (inside && !S.cave && !map.far && 'iX'.includes(c) && g.at(x, y - 1) === '#' && ((x * 5 + (y - 1) * 3) % 4 + 4) % 4 !== 1) { const q = Math.floor(hash2(x, y, 23) * 6.5); if (q < 4 && !(c === 'X' && q !== 2)) P.dressing(m, x, y, up(x + 0.5, y + 0.5), q, S, rnd); }
          if (inside && !map.far && c === '#' && 'iXxS'.includes(g.at(x, y + 1)) && y + 1 < g.h && (x * 5 + y * 3) % 4 === 1) P.torch(m, x + 0.5, up(x + 0.5, y + 0.5) + 0.42, (y + 1) * DZ + 0.02, this.lamps, S.cave ? '#ffa25a' : '#ff9a4a');
        }
        if ('.:fhkg'.includes(c) && !k.bare) {
          for (let q = 0; q < (c === ':' ? 1 : k.snow ? 1 : 5); q++) {
            const dx = rnd(), dy = rnd(), px = x + dx, py = y + dy;
            if (land.path(px, py) > 0.36 || land.wet(px, py) > 0.33 || (map.far && py > 6 && py < 6.55)) continue; // (nothing in front of the feet of those who fight)
            if (noise2(px * 1.1, py * 1.1, 77) > (k.snow ? (map.far ? 9 : 0.8) : 0.5)) tuft(m, px, up(px, py), py * DZ, k.snow ? 'bark' : k.g.ground, (k.snow ? 0.6 : 0.85) + rnd() * 0.5);
          }
          if (c === '.' && !k.snow && noise2(x * 0.7, y * 0.7, 55) > 0.66) for (let q = 0; q < 4; q++) { const px = x + rnd(), py = y + rnd(); if (land.path(px, py) < 0.3 && land.wet(px, py) < 0.3) flower(m, px, up(px, py), py * DZ, rnd() > 0.5 ? 'white' : 'yellow'); }
          if (c === '.' && rnd() > 0.93 && !map.far) bush(m, rnd, ...put(0.2 + rnd() * 0.6, 0.15), 0.6, k.snow ? 'snow' : k.leaf[0]);
        }
        if (c === '~' && !k.bare && !k.snow && near('.fs')) for (let q = 0; q < 10; q++) { const px = x + rnd(), py = y + rnd(), w = land.wet(px, py); if (w > 0.4 && w < 0.56 && noise2(px * 1.3, py * 1.3, 31) > 0.5) reeds(m, px, up(px, py), py * DZ, 0.8 + rnd() * 0.4); }
        if (c === 'w') for (let q = 0; q < 4; q++) { const px = x + 0.3 + (q % 2) * 0.32 + (rnd() - 0.5) * 0.14, py = y + (q + 0.5) / 4; m.ball(px, -0.17, py * DZ, 0.19 + rnd() * 0.06, 0.09, 0.17 + rnd() * 0.04, { ramp: k.rock, pat: 'rock', id: 229 }, 7, 4); }
      }
    map.decor?.(m, { land, lamps: this.lamps, style: S, leaf: k.leaf, pine: k.pine, snow: !!k.snow, roof: k.roof });
    if (!inside && !map.far) B.mountains(m, g, land, [M, L], k.rock, k.snow, (x, y, s) => pine(m, rnd, x, up(x, y) + 0.05, y * DZ, s, k.pine, k.snow));
    return m.build();
  }
  /** sails turn with the wind */
  step(time: number) { this.hubs.forEach((h, i) => (h.userData.spin as Spinner).turn(time * 0.7 + i)); }
}
/** one stiff thing that turns: painted with the people, so that the still picture stays still */
class Spinner {
  root: THREE.Mesh; at = new THREE.Vector3(); private u: Record<string, THREE.IUniform>;
  constructor(stage: Stage, geo: THREE.BufferGeometry) {
    const p = stage.paint({ bones: true, kind: 2 }); this.u = p.main.uniforms; this.u.idBase!.value = 232;
    const b = this.u.bones!.value as THREE.Vector4[]; b[0]!.set(1, 0, 0, 0); b[1]!.set(0, 1, 0, 0); b[2]!.set(0, 0, 1, 0);
    this.root = new THREE.Mesh(geo, p.main); this.root.frustumCulled = false; this.root.userData.shadow = p.shadow; this.root.userData.spin = this; stage.folk.add(this.root); this.turn(0);
  }
  turn(a: number) { const m = new THREE.Matrix4().makeRotationZ(a).setPosition(this.at); (this.u.model!.value as THREE.Matrix4).copy(m); (this.u.modelN!.value as THREE.Matrix3).setFromMatrix4(new THREE.Matrix4().makeRotationZ(a)); }
}
