/** The bright trail of a blade: where its edge has just been, widest at the blade and thinning out behind it. */
import * as THREE from 'three';
import type { Stage } from '../gfx/stage.ts';
import { row, type Ramp } from '../gfx/palette.ts';
import { PAT } from '../gfx/mesh.ts';

const N = 24;
export class Streak {
  mesh: THREE.Mesh; private g = new THREE.BufferGeometry();
  // two bands, each with corners of its own, so that each keeps one flat tone
  private pos = new Float32Array((N + 1) * 4 * 3); private mat = new Float32Array((N + 1) * 4 * 4);
  constructor(stage: Stage) {
    const v = (N + 1) * 4, idx: number[] = [];
    for (let i = 0; i < N; i++) for (const j of [0, 2]) { const a = i * 4 + j; idx.push(a, a + 1, a + 5, a, a + 5, a + 4); }
    this.g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.g.setAttribute('mat', new THREE.BufferAttribute(this.mat, 4));
    this.g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(v * 3).fill(0.577), 3)); this.g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(v * 2), 2)); this.g.setAttribute('ext', new THREE.BufferAttribute(new Float32Array(v * 4), 4));
    this.g.setIndex(idx);
    this.mesh = new THREE.Mesh(this.g, stage.paint({ kind: 0 }).main); this.mesh.frustumCulled = false; this.mesh.visible = false;
    stage.folk.add(this.mesh);
  }
  /** `where(s)` gives the inner and the outer end of the blade at moment s; the trail reaches from `from` (old) to `to` (now) */
  draw(where: (s: number) => [THREE.Vector3, THREE.Vector3], from: number, to: number, ramp: Ramp) {
    this.mesh.visible = to - from > 1e-3;
    if (!this.mesh.visible) return;
    const r = row(ramp);
    for (let i = 0; i <= N; i++) {
      const u = i / N, [a, b] = where(from + (to - from) * u), k = u ** 0.8 * (u > 0.94 ? 1 - (u - 0.94) * 6 : 1); // k: how much of the blade is still drawn, a crescent
      const mid = b.clone().lerp(a, 0.34 * k), inner = b.clone().lerp(a, 0.82 * k);
      [b, mid, mid, inner].forEach((p, j) => { this.pos.set([p.x, p.y, p.z], (i * 4 + j) * 3); this.mat.set([r, j < 2 ? 1.4 : 0.3, PAT.glow, 0], (i * 4 + j) * 4); });
    }
    this.g.attributes.position!.needsUpdate = true; this.g.attributes.mat!.needsUpdate = true;
  }
}
