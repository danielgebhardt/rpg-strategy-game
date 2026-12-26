/** One stiff thing that flies or lies about: an arrow, a thrown axe. */
import * as THREE from 'three';
import type { Stage } from '../gfx/stage.ts';
export class Prop {
  mesh: THREE.Mesh; at = new THREE.Vector3(); turn = new THREE.Quaternion(); size = 1; private u: Record<string, THREE.IUniform>; private p: ReturnType<Stage['paint']>;
  constructor(stage: Stage, geo: THREE.BufferGeometry) {
    this.p = stage.paint({ bones: true, kind: 3 }); this.u = this.p.main.uniforms; this.u.idBase!.value = 240;
    const b = this.u.bones!.value as THREE.Vector4[]; for (let i = 0; i < b.length; i += 3) { b[i]!.set(1, 0, 0, 0); b[i + 1]!.set(0, 1, 0, 0); b[i + 2]!.set(0, 0, 1, 0); }
    this.mesh = new THREE.Mesh(geo, this.p.main); this.mesh.frustumCulled = false; this.mesh.userData.shadow = this.p.shadow; this.mesh.userData.shared = true; stage.folk.add(this.mesh);
  }
  update() { const m = new THREE.Matrix4().compose(this.at, this.turn, new THREE.Vector3(this.size, this.size, this.size)); (this.u.model!.value as THREE.Matrix4).copy(m); (this.u.modelN!.value as THREE.Matrix3).setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(this.turn)); }
  remove() { this.mesh.removeFromParent(); this.p.main.dispose(); this.p.shadow.dispose(); }
}
