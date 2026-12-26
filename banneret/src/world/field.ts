/** A whole map as one picture in depth: the ground and everything that stands on it. */
import * as THREE from 'three';
import { DZ, type Stage } from '../gfx/stage.ts';
import { Mesh } from '../gfx/mesh.ts';
import { noise2, rng } from '../gfx/noise.ts';
import { grid, Land, type Grid } from './land.ts';
import { bush, flower, pine, reeds, tree, tuft } from './plants.ts';
import * as B from './houses.ts';

export type MapPicture = { rows: string[]; levels?: string[]; seed?: number };

export class Field {
  g: Grid; land: Land; mesh: THREE.Mesh; smoke: [number, number, number][] = [];
  constructor(public stage: Stage, map: MapPicture) {
    const g = (this.g = grid(map.rows, map.levels)), land = (this.land = new Land(g)), m = new Mesh(), rnd = rng(map.seed ?? 7);
    stage.mapSize.set(g.w, g.h);
    land.ground(m);
    const up = (x: number, y: number) => land.height(x, y);
    const M = 5;
    for (let y = -M; y < g.h + M; y++)
      for (let x = -M; x < g.w + M; x++) {
        const c = g.at(x, y), inside = x >= 0 && y >= 0 && x < g.w && y < g.h;
        const put = (dx: number, dy: number) => [x + dx, up(x + dx, y + dy), (y + dy) * DZ] as const;
        const near = (s: string) => [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([i, j]) => s.includes(g.at(x + i!, y + j!)));
        if (c === 'f' || (!inside && c === '.' && noise2(x * 0.5, y * 0.5, 3) > 0.62)) {
          const pines = noise2(x * 0.23 + 9, y * 0.23, 21) > 0.56;
          for (const [dx, dy, s] of [[0.3 + rnd() * 0.08, 0.34, 0.86], [0.76, 0.52 + rnd() * 0.08, 0.76], [0.36 + rnd() * 0.1, 0.86, 0.68]] as const) (pines ? pine : tree)(m, rnd, ...put(dx, dy), s * (0.92 + rnd() * 0.16));
        } else if (c === 'F') {
          for (const [dx, dy, s] of [[0.18, 0.22, 0.85], [0.7, 0.3, 0.95], [0.3, 0.66, 0.9], [0.84, 0.76, 0.85]] as const) (rnd() > 0.5 ? pine : tree)(m, rnd, ...put(dx + rnd() * 0.06, dy + rnd() * 0.06), s * (0.92 + rnd() * 0.16));
        } else if (c === 'H') B.house(m, rnd, ...put(0.5, 0.56), this.smoke);
        else if (c === 'T') B.fort(m, rnd, ...put(0.5, 0.5));
                else if (c === '=' || c === '|') B.bridge(m, x, y, c === '=', g);
        if ('.:fh'.includes(c)) {
          for (let k = 0; k < (c === ':' ? 1 : 5); k++) {
            const dx = rnd(), dy = rnd(), px = x + dx, py = y + dy;
            if (land.path(px, py) > 0.36 || land.wet(px, py) > 0.33) continue;
            if (noise2(px * 1.1, py * 1.1, 77) > 0.5) tuft(m, px, up(px, py), py * DZ, 'grass', 0.85 + rnd() * 0.5);
          }
          if (c === '.' && noise2(x * 0.7, y * 0.7, 55) > 0.66) for (let k = 0; k < 4; k++) { const px = x + rnd(), py = y + rnd(); if (land.path(px, py) < 0.3 && land.wet(px, py) < 0.3) flower(m, px, up(px, py), py * DZ, rnd() > 0.5 ? 'white' : 'yellow'); }
          if (c === '.' && rnd() > 0.93) bush(m, rnd, ...put(0.2 + rnd() * 0.6, 0.15), 0.6);
        }
        if (c === '~' && near('.fs')) for (let k = 0; k < 10; k++) { const px = x + rnd(), py = y + rnd(), w = land.wet(px, py); if (w > 0.4 && w < 0.56 && noise2(px * 1.3, py * 1.3, 31) > 0.5) reeds(m, px, up(px, py), py * DZ, 0.8 + rnd() * 0.4); }
      }
    B.mountains(m, g, land, M);
    stage.u.splat.value = land.splat();
    stage.u.flow.value = land.flow(() => [0.15, 1]);
    stage.water.on = land.hasWater;
    const p = stage.paint();
    this.mesh = new THREE.Mesh(m.build(), p.main);
    this.mesh.frustumCulled = false;
    this.mesh.userData.shadow = p.shadow;
    stage.world.add(this.mesh);
  }
}
