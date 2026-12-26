/** One person in the picture: shapes, bones and the materials that carry them to the graphics card. */
import * as THREE from 'three';
import type { Stage } from '../gfx/stage.ts';
import { body, toolMesh, type Look } from './body.ts';
import type { Tool, ToolLook } from './parts.ts';
import { astride, BIG, joints, LITTLE, ride, type Gait } from './beast.ts';
import { BONES, REST, Rig, type Chain, type Pose } from './rig.ts';

type Shape = { geo: THREE.BufferGeometry; chains: Chain[]; build: Rig['b'] };
const shapes = new Map<string, Shape>();
const shape = (L: Look, small: boolean): Shape => {
  const key = JSON.stringify(L) + small;
  let s = shapes.get(key);
  if (!s) { const b = body(L, small); shapes.set(key, (s = { geo: b.mesh.build(), chains: b.chains, build: b.build })); }
  return s;
};
const tools = new Map<string, THREE.BufferGeometry>();
let ids = 1;

export class Figure {
  rig: Rig;
  root = new THREE.Group();
  body: THREE.Mesh; tool: THREE.Mesh | null = null;
  /** where it stands (world), which way it looks (0 = towards the viewer), how far it leans back so that it is seen from the front */
  at = new THREE.Vector3(); yaw = 0; tip = 0; size: number;
  /** seen in a mirror, so that both sides of a fight hold their weapons towards the viewer */
  flip = false;
  pose: Pose = REST;
  wind = new THREE.Vector3();
  private paint: ReturnType<Stage['paint']>;
  private was = new THREE.Vector3(NaN);
  constructor(public stage: Stage, public look: Look, public small: boolean, height: number) {
    const s = shape(look, small);
    this.rig = new Rig(s.build);
    this.rig.chains = s.chains.map((c) => ({ ...c, pts: [], was: [] }));
    this.size = height * (look.tall ?? 1);
    this.paint = stage.paint({ bones: true, kind: 3 });
    this.paint.main.uniforms.idBase!.value = ids = (ids % 200) + 20;
    this.body = this.mesh(s.geo);
    stage.folk.add(this.root);
  }
  private mesh(g: THREE.BufferGeometry) {
    const m = new THREE.Mesh(g, this.paint.main);
    m.frustumCulled = false; m.userData.shadow = this.paint.shadow; this.root.add(m);
    return m;
  }
  /** how the mount moves; `beat` counts strides and wing beats on */
  gait: Gait = { phase: 0, run: 0, rear: 0, flap: 0, wings: 0, breath: 0 };
  private joint: Record<number, [number, number, number]> | null = null;
  kind: Tool = 'none';
  hold(kind: Tool, L: ToolLook = {}) {
    if (this.tool) this.root.remove(this.tool);
    this.tool = null; this.kind = kind; this.rig.leftHanded = kind === 'bow';
    if (kind === 'none') return;
    const key = `${kind}${JSON.stringify(L)}${this.small}`;
    let g = tools.get(key);
    if (!g) tools.set(key, (g = toolMesh(kind, L, this.small, this.rig.b).build()));
    this.tool = this.mesh(g);
  }
  /** takes up its pose; `dt` lets cape and hair swing */
  update(dt: number) {
    const u = this.paint.main.uniforms, rig = this.rig;
    if (this.flash > 0 && dt > 0) { this.flash -= dt; u.kindBase!.value = this.flash > 0 ? 6 : 3; }
    const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -this.tip).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw));
    const M = this.look.mount;
    if (M) { this.joint ??= joints(M.kind, this.small ? LITTLE : BIG); ride(rig, M.kind, this.small ? LITTLE : BIG, this.joint, this.gait); }
    rig.solve(M ? astride(this.pose, this.small) : this.pose);
    const move = Number.isNaN(this.was.x) ? new THREE.Vector3() : this.at.clone().sub(this.was).divideScalar(Math.max(dt, 1e-3) * this.size);
    this.was.copy(this.at);
    if (this.flip) move.x *= -1;
    const pull = move.multiplyScalar(-14).clampLength(0, 26).add(this.wind).applyQuaternion(turn.clone().invert());
    if (dt > 0 || !rig.chains[0]?.pts.length) rig.swing(Math.max(dt, 0.016), pull, turn);
    rig.finish();
    const s = this.size, f = this.flip ? -1 : 1, m = new THREE.Matrix4().makeScale(f, 1, 1).premultiply(new THREE.Matrix4().makeTranslation(this.at.x, this.at.y, this.at.z)).multiply(new THREE.Matrix4().compose(new THREE.Vector3(), turn, new THREE.Vector3(s, s, s)));
    this.model.copy(m); (u.model!.value as THREE.Matrix4).copy(m); (u.modelN!.value as THREE.Matrix3).setFromMatrix4(new THREE.Matrix4().makeScale(f, 1, 1).multiply(new THREE.Matrix4().makeRotationFromQuaternion(turn)));
    const b = u.bones!.value as THREE.Vector4[];
    for (let i = 0; i < BONES; i++) { const e = rig.mats[i]!.elements; b[i * 3]!.set(e[0]!, e[4]!, e[8]!, e[12]!); b[i * 3 + 1]!.set(e[1]!, e[5]!, e[9]!, e[13]!); b[i * 3 + 2]!.set(e[2]!, e[6]!, e[10]!, e[14]!); }
  }
  /** drawn so much nearer to the eye than it stands */
  set lift(v: number) { this.paint.main.uniforms.lift!.value = v; }
  model = new THREE.Matrix4();
  /** where a point of the held weapon is in the world */
  tip3(y: number, z = 0) { const i = 26; return new THREE.Vector3(0, y, z).applyQuaternion(this.rig.rot[i]!).add(this.rig.pos[i]!).applyMatrix4(this.model); }
  /** where the right hand is in the world */
  hand() { return this.rig.pos[7]!.clone().applyMatrix4(this.model); }
  /** looks at a moment in between without letting time pass: `f` sees the figure posed as it is set now */
  peek<T>(f: () => T): T { const w = this.was.clone(); this.update(0); const r = f(); this.was.copy(w); return r; }
  /** goes white for so long: it has been hit */
  flash = 0;
  /** has done its deed this turn: grey until the next */
  set tired(v: boolean) { this.paint.main.uniforms.kindBase!.value = v ? 5 : 3; }
  set visible(v: boolean) { this.root.visible = v; }
  remove() { this.root.removeFromParent(); this.paint.main.dispose(); this.paint.shadow.dispose(); }
}
