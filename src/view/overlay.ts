/** Marks on the tiles: where one may go, whom one can reach, the way there, and the cursor. */
import * as THREE from 'three';
import type { Field } from '../rules/types';
import { topOf } from './space';

export type Mark = 'move' | 'reach' | 'aim' | 'help' | 'danger' | 'risk' | 'place' | 'cast' | 'goal' | 'go' | 'keep' | 'deed';
/** Part of the ground for the whole battle: `clear()` leaves these alone unless they are named. */
const LASTING: readonly Mark[] = ['go', 'keep', 'deed'];
const STYLE: Record<Mark, [color: number, fill: number, edge: number]> = {
  // one may go there, and would stand where a foe can hit
  risk: [0xff4f9a, 0.5, 0.95],
  move: [0x4aa8ff, 0.3, 0.8], reach: [0xff6a50, 0.16, 0.5], aim: [0xff5038, 0.5, 1], help: [0x58e08a, 0.42, 1], danger: [0xb060e0, 0.1, 0.5], place: [0x4aa8ff, 0.34, 0.9], cast: [0xffb030, 0.32, 0.9], goal: [0xffe070, 0.2, 0.8], go: [0xffd860, 0.1, 0.7], keep: [0xff8a30, 0.16, 0.8], deed: [0xfff0c0, 0.08, 0.6],
};
const quad = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
/** One material for each kind of mark, kept for good: made anew at every turn, the graphics card would have to build its program again each time, which shows as a hitch. */
const mats = new Map<Mark, THREE.ShaderMaterial>();
function material(color: number, fill: number, edge: number, o: { ring?: boolean; stripes?: boolean } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    uniforms: { uC: { value: new THREE.Color(color) }, uF: { value: fill }, uE: { value: edge }, uT: TIME },
    vertexShader: 'varying vec2 vUv; varying float vS; void main(){ vUv = uv; vS = 0.0; vec4 p = vec4(position,1.0);\n#ifdef USE_INSTANCING\nvS = instanceMatrix[1][1]-1.0; p = instanceMatrix*p;\n#endif\ngl_Position = projectionMatrix*modelViewMatrix*p; }',
    fragmentShader: `varying vec2 vUv; varying float vS; uniform vec3 uC; uniform float uF,uE,uT; void main(){ vec2 p = abs(vUv-0.5)*2.0; float m = max(p.x,p.y); ${
      o.ring
        ? 'float c = step(0.55, min(p.x,p.y)+0.001); float b = step(0.8+0.05*sin(uT*5.0), m)*step(m,0.96)*c; float a = b*uE + step(m,0.96)*uF;'
        : 'if (m > 0.95) discard; float b = step(0.87, m); float g = 0.85+0.15*sin(uT*2.6); float a = mix(uF*g*(0.7+0.5*m), uE*g, b);' + (o.stripes ? ' a = max(b*uE*g, step(0.5, fract((vUv.x+vUv.y)*2.5))*uF*g + 0.12);' : '')
    } if (a < 0.01) discard; gl_FragColor = vec4(uC*mix(1.15, 0.5, vS), mix(a, min(1.0, a*1.35+0.12), vS)); }`,
  });
}
export const TIME = { value: 0 };

export class Overlay {
  group = new THREE.Group();
  private sets = new Map<Mark, THREE.InstancedMesh>();
  private cursor: THREE.Mesh;
  /** where the cursor is, if it is on the field */
  get at() {
    return this.cursor.visible ? this.cursor.position : null;
  }
  private dots: THREE.Mesh[] = [];
  private dotMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 });
  private dotGeo = new THREE.CircleGeometry(0.11, 10).rotateX(-Math.PI / 2);

  constructor(private f: () => Field) {
    this.cursor = new THREE.Mesh(quad, material(0xffffff, 0.12, 1, { ring: true }));
    this.cursor.renderOrder = 4;
    this.cursor.visible = false;
    this.group.add(this.cursor);
  }
  show(k: Mark, tiles: readonly (readonly [number, number])[]) {
    this.clear(k);
    if (!tiles.length) return;
    let mat = mats.get(k);
    if (!mat) mats.set(k, (mat = material(...STYLE[k], { stripes: k === 'risk' })));
    const m = new THREE.InstancedMesh(quad, mat, tiles.length);
    const mx = new THREE.Matrix4();
    const f = this.f();
    const white = (i: number) => f.t[i] === 'snow' || f.fx[i]?.id === 'ice';
    tiles.forEach(([x, y], i) => {
      // on white ground a mark has to be darker to be seen; a flat tile has no use for its height, so that says it
      mx.makeScale(1, white(y * f.w + x) ? 2 : 1, 1).setPosition(x + 0.5, topOf(f, x, y) + 0.035, y + 0.5);
      m.setMatrixAt(i, mx);
    });
    m.renderOrder = LASTING.includes(k) ? 2 : 3;
    m.frustumCulled = false;
    this.sets.set(k, m);
    this.group.add(m);
  }
  clear(...ks: Mark[]) {
    for (const k of ks.length ? ks : [...this.sets.keys()].filter((k) => !LASTING.includes(k))) {
      const m = this.sets.get(k);
      if (!m) continue;
      m.dispose();
      m.removeFromParent();
      this.sets.delete(k);
    }
  }
  point(x: number | null, y = 0) {
    this.cursor.visible = x !== null;
    if (x !== null) this.cursor.position.set(x + 0.5, topOf(this.f(), x, y) + 0.05, y + 0.5);
  }
  path(tiles: readonly (readonly [number, number])[]) {
    for (const d of this.dots) d.removeFromParent();
    this.dots = tiles.map(([x, y], i) => {
      const d = new THREE.Mesh(this.dotGeo, this.dotMat);
      d.position.set(x + 0.5, topOf(this.f(), x, y) + 0.06, y + 0.5);
      if (i === tiles.length - 1) d.scale.setScalar(1.7);
      d.renderOrder = 4;
      this.group.add(d);
      return d;
    });
  }
}
