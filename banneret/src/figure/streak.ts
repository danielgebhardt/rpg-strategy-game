/** The bright trail of a blade: where its edge has just been, widest at the blade and thinning out behind it. */
import * as THREE from 'three';
import type { Stage } from '../gfx/stage.ts';
import { row, type Ramp } from '../gfx/palette.ts';
import { PAT } from '../gfx/mesh.ts';

const N = 22;
export class Streak {
  mesh: THREE.Mesh; private g = new THREE.BufferGeometry();
  private pos = new Float32Array((N + 1) * 3 * 3); private mat = new Float32Array((N + 1) * 3 * 4);
  constructor(stage: Stage) {
    const v = (N + 1) * 3, idx: number[] = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j; idx.push(a, a + 1, a + 4, a, a + 4, a + 3); }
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
    for (let i = 0; i <= N; i++) {
      const u = i / N, [a, b] = where(from + (to - from) * u), k = u ** 0.7; // k: how much of the blade is still drawn
      const inner = b.clone().lerp(a, 0.75 * k), mid = b.clone().lerp(a, 0.3 * k);
      [b, mid, inner].forEach((p, j) => { this.pos.set([p.x, p.y, p.z], (i * 3 + j) * 3); this.mat.set([row(ramp), j === 0 ? 1.2 : j === 1 ? 0.6 : u > 0.6 ? 0.2 : -0.6, PAT.glow, 0], (i * 3 + j) * 4); });
    }
    this.g.attributes.position!.needsUpdate = true; this.g.attributes.mat!.needsUpdate = true;
  }
}
