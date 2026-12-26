/**
 * The camera and everything between a scene and the screen. The world is drawn small, one texel for every few pixels of the phone,
 * and enlarged at the end. The camera only ever stands on whole texels, so nothing shimmers when the map is moved;
 * what is left over is shifted while enlarging.
 */
import * as THREE from 'three';
import { cloudTexture } from './clouds.ts';
import { RAMPS, rampTexture, row, type Ramp } from './palette.ts';
import { BLUR_FRAG, BRIGHT_FRAG, FINAL_FRAG, FULL_VERT, G_FRAG, G_VERT, LIGHT_FRAG, MERGE_FRAG, SHADOW_FRAG, WATER_FRAG } from './shaders.ts';

/** how steeply the map is looked down on; tiles are made deeper by as much as that flattens them, so they are square on the screen */
export const PITCH = Math.PI / 4;
export const DZ = 1 / Math.sin(PITCH);
export const PX = 32;
export const MAXBONES = 52;

export type Ground = { ground: Ramp; road: Ramp; sand: Ramp; bank: Ramp; cliff: Ramp; floor: Ramp };
export type Mood = {
  sun: [number, number, number]; sunTint: string; shadeTint: string; haze: string; clouds: number; bloom: number; vignette: number;
  water: { deep: string; mid: string; shallow: string; foam: string; glint: string }; lift: string; gain: string; sat: number; wind: number;
};
export const DAY: Mood = {
  sun: [-0.62, 0.74, 0.3], sunTint: '#fffdf2', shadeTint: '#dfe4ff', haze: '#1a2233', clouds: 0.9, bloom: 0.5, vignette: 0.16,
  water: { deep: '#1f5f9e', mid: '#2f86bd', shallow: '#5fb9c9', foam: '#f2fbf6', glint: '#c5f0ef' }, lift: '#020208', gain: '#ffffff', sat: 1.04, wind: 1,
};
/** what is behind everything where nothing stands: from the top down, and how much cloud */
export type Sky = { top: string; mid: string; low: string; cloud: string; clouds: number; stars?: number; /** hills far away, the nearer and the farther ones */ hills?: [string, string]; rise?: number };
/** everything that belongs to one place, so that a fight can be shown elsewhere and the map comes back as it was */
export type Scenery = { world: THREE.Scene; folk: THREE.Scene; over: THREE.Scene; cx: number; cy: number; height: number; ppt: number; pitch: number; mood: Mood; lamps: Lamp[]; size: [number, number]; bounds: [number, number, number, number]; water: { on: boolean; y: number }; marks: THREE.DataTexture | null; grid: number; splat: THREE.Texture | null; flow: THREE.Texture | null; sky: Sky | null; slot: number };
export type Lamp = { x: number; y: number; z: number; r: number; color: string; flicker?: number };

const lin = (hex: string) => {
  const v = parseInt(hex.slice(1), 16);
  return new THREE.Vector3((v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255);
};

export class Stage {
  gl: THREE.WebGLRenderer;
  /** what is painted: `world` stands still, `folk` moves */
  world = new THREE.Scene();
  folk = new THREE.Scene();
  /** drawn on top of the lit picture, with its depth: sparks, arrows, light */
  over = new THREE.Scene();
  cam = new THREE.OrthographicCamera();
  /** middle of the view in tiles, and texels per tile */
  cx = 8; cy = 8; height = 0;
  ppt = PX;
  pitch = PITCH;
  /** screen pixels per texel */
  zoom = 3;
  time = 0;
  mood: Mood = DAY;
  lamps: Lamp[] = [];
  mapSize = new THREE.Vector2(16, 16);
  water = { on: false, y: -0.16 };
  marks: THREE.DataTexture | null = null;
  grid = 0;
  sky: Sky | null = null;
  /** which of the two kept shadows belongs to this place */
  slot = 0;
  fade = 0;
  fadeTo = '#0b0a14';
  shake = [0, 0] as [number, number];
  w = 0; h = 0;
  private g!: THREE.WebGLRenderTarget; private lit!: THREE.WebGLRenderTarget; private wet!: THREE.WebGLRenderTarget;
  private b1!: THREE.WebGLRenderTarget; private b2!: THREE.WebGLRenderTarget;
  /** what stands still, kept from frame to frame */
  private still!: THREE.WebGLRenderTarget;
  /** the people, on their own: those behind a tree or a wall are drawn through it */
  private crowd!: THREE.WebGLRenderTarget;
  private shadows: THREE.WebGLRenderTarget[]; private shadow2: THREE.WebGLRenderTarget;
  private sunCam = new THREE.OrthographicCamera();
  private tri: THREE.Mesh; private flat = new THREE.Scene(); private dummy = new THREE.OrthographicCamera();
  private mLight: THREE.RawShaderMaterial; private mWater: THREE.RawShaderMaterial; private mBright: THREE.RawShaderMaterial; private mBlur: THREE.RawShaderMaterial; private mFinal: THREE.RawShaderMaterial; private mMerge: THREE.RawShaderMaterial;
  /** shared by everything that is painted */
  u = {
    viewProj: { value: new THREE.Matrix4() }, camRight: { value: new THREE.Vector3(1, 0, 0) }, camUp: { value: new THREE.Vector3(0, 1, 0) }, camFwd: { value: new THREE.Vector3() }, camPos: { value: new THREE.Vector3() },
    time: { value: 0 }, wind: { value: new THREE.Vector2(0.05, 0.01) }, splat: { value: null as THREE.Texture | null }, flow: { value: null as THREE.Texture | null }, mapSize: { value: this.mapSize }, DZ: { value: DZ },
    halfSize: { value: new THREE.Vector2() }, near: { value: 0 }, far: { value: 120 }, groundKind: { value: 0 }, ppt: { value: PX },
  };
  /** the picture of the people alone, and all colors, for what is drawn over the scene */
  people = { value: null as THREE.Texture | null }; ramps = { value: rampTexture() as THREE.Texture };
  /** 0 to 1: how far everything but the people is darkened, so that a spell or a great blow stands out */
  dusk = 0;
  private rows: Record<string, number> = {};
  /** set when something that stands still has changed, so that it and its shadow are drawn again */
  private stillDirty = true;
  private stillKey = '';
  /** the corners of what the standing shadows have to cover, in tiles */
  bounds: [number, number, number, number] = [0, 0, 16, 16];

  constructor(public canvas: HTMLCanvasElement) {
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power', stencil: false, depth: false });
    this.gl.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.gl.autoClear = false;
    this.gl.setPixelRatio(1);
    this.setGround({ ground: 'grass', road: 'dirt', sand: 'sand', bank: 'mud', cliff: 'rockwarm', floor: 'mud' });
    const dark = (n: number) => new THREE.WebGLRenderTarget(n, n, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(n, n, THREE.UnsignedIntType) });
    this.shadows = [dark(4096), dark(2048)]; this.shadow2 = dark(1024);
    const full = (frag: string, uniforms: Record<string, THREE.IUniform>) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULL_VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
    const c = () => ({ value: new THREE.Vector3() });
    this.mLight = full(LIGHT_FRAG, {
      ...this.u, g0: { value: null }, g1: { value: null }, gd: { value: null }, h0: { value: null }, hd: { value: null }, ghosts: { value: 0 }, ramps: this.ramps, dusk: { value: 0 }, rampRows: { value: RAMPS.length }, shadow: { value: this.shadows[0]!.depthTexture }, shadow2: { value: this.shadow2.depthTexture }, marks: { value: null }, res: { value: new THREE.Vector2() },
      heaps: { value: cloudTexture() }, skyOn: { value: 0 }, skyTop: c(), skyMid: c(), skyLow: c(), skyCloud: c(), skyClouds: { value: 0 }, stars: { value: 0 }, hillA: c(), hillB: c(), hillsOn: { value: 0 }, horizon: { value: 0 },
      sun: c(), sunTint: c(), shadeTint: c(), haze: c(), sunVP: { value: new THREE.Matrix4() }, sunVP2: { value: new THREE.Matrix4() }, shadowTexel: { value: 0 }, clouds: { value: 1 }, marksOn: { value: 0 }, gridOn: { value: 0 }, marksPulse: { value: 0 },
      lightPos: { value: Array.from({ length: 12 }, () => new THREE.Vector4()) }, lightCol: { value: Array.from({ length: 12 }, () => new THREE.Vector3()) }, lightN: { value: 0 },
    });
    this.mWater = full(WATER_FRAG, { ...this.u, dusk: { value: 0 }, lit: { value: null }, g0: { value: null }, gd: { value: null }, res: { value: new THREE.Vector2() }, waterY: { value: 0 }, waterOn: { value: 0 }, wDeep: c(), wMid: c(), wShallow: c(), wFoam: c(), wGlint: c(), sunTint: c() });
    this.mBright = full(BRIGHT_FRAG, { src: { value: null }, cut: { value: 0.86 } });
    this.mBlur = full(BLUR_FRAG, { src: { value: null }, dir: { value: new THREE.Vector2() } });
    this.mFinal = full(FINAL_FRAG, { src: { value: null }, bloom: { value: null }, res: { value: new THREE.Vector2() }, view: { value: new THREE.Vector2() }, shift: { value: new THREE.Vector2() }, zoom: { value: 3 }, bloomK: { value: 0.5 }, vignette: { value: 0.2 }, fade: { value: 0 }, fadeTo: c(), lift: c(), gain: c(), sat: { value: 1 } });
    this.mMerge = full(MERGE_FRAG, { w0: { value: null }, w1: { value: null }, wd: { value: null }, f0: { value: null }, f1: { value: null }, fd: { value: null } });
    this.mMerge.depthTest = true; this.mMerge.depthWrite = true; this.mMerge.depthFunc = THREE.AlwaysDepth;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.tri = new THREE.Mesh(g, this.mFinal);
    this.tri.frustumCulled = false;
    this.flat.add(this.tri);
  }

  /** what the ground of this map is made of */
  setGround(g: Ground) {
    this.rows = { GRASS: row(g.ground), ROAD: row(g.road), SAND: row(g.sand), BANK: row(g.bank), CLIFF: row(g.cliff), FLOORLEAF: row(g.floor), BARK: row('bark'), GOLDR: row('gold') };
  }

  /** the material for things of a map, or for people (`bones`) */
  paint(o: { bones?: boolean; kind?: number } = {}): { main: THREE.RawShaderMaterial; shadow: THREE.RawShaderMaterial } {
    const extra: Record<string, THREE.IUniform> = o.bones
      ? { bones: { value: Array.from({ length: MAXBONES * 3 }, () => new THREE.Vector4()) }, model: { value: new THREE.Matrix4() }, modelN: { value: new THREE.Matrix3() }, idBase: { value: 0 }, lift: { value: 0 } }
      : {};
    const defines = o.bones ? { BONES: MAXBONES * 3 } : {};
    const uniforms = { ...this.u, kindBase: { value: o.kind ?? 0 }, ...extra };
    const mk = (frag: string, u: Record<string, THREE.IUniform>) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, defines, vertexShader: G_VERT, fragmentShader: frag, uniforms: u, side: THREE.DoubleSide });
    return { main: mk(G_FRAG(this.rows), uniforms), shadow: mk(SHADOW_FRAG(this.rows), { ...uniforms, ...this.sunU }) };
  }
  private sunU = { viewProj: { value: new THREE.Matrix4() }, camRight: { value: new THREE.Vector3() }, camUp: { value: new THREE.Vector3() } };

  resize(pw: number, ph: number) {
    this.canvas.width = pw; this.canvas.height = ph;
    this.gl.setViewport(0, 0, pw, ph);
    const w = Math.ceil(pw / this.zoom) + 4, h = Math.ceil(ph / this.zoom) + 4;
    if (w === this.w && h === this.h) return;
    this.w = w + (w & 1); this.h = h + (h & 1);
    this.stillKey = '';
    for (const t of [this.g, this.still, this.crowd, this.lit, this.wet, this.b1, this.b2]) t?.dispose();
    const near = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false } as const;
    const lin = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: false } as const;
    const deep = () => new THREE.WebGLRenderTarget(this.w, this.h, { ...near, count: 2, depthTexture: new THREE.DepthTexture(this.w, this.h, THREE.UnsignedIntType) });
    this.g = deep(); this.still = deep(); this.crowd = deep(); this.people.value = this.crowd.textures[0]!;
    this.lit = new THREE.WebGLRenderTarget(this.w, this.h, { ...near, depthBuffer: false });
    this.wet = new THREE.WebGLRenderTarget(this.w, this.h, { ...lin, depthBuffer: false });
    this.b1 = new THREE.WebGLRenderTarget(this.w >> 1, this.h >> 1, lin);
    this.b2 = new THREE.WebGLRenderTarget(this.w >> 1, this.h >> 1, lin);
  }

  private sunVPs = [new THREE.Matrix4(), new THREE.Matrix4()];
  private shift = new THREE.Vector2();
  private look() {
    const s = Math.sin(this.pitch), c = Math.cos(this.pitch), ppt = this.ppt, u = this.u;
    const x = this.cx * ppt + this.shake[0], y = this.cy * ppt - this.height * c * ppt + this.shake[1];
    const ix = Math.floor(x), iy = Math.floor(y);
    this.shift.set(x - ix, -(y - iy));
    u.camRight.value.set(1, 0, 0); u.camUp.value.set(0, c, -s); u.camFwd.value.set(0, -s, -c);
    const at = new THREE.Vector3(ix / ppt, 0, iy / ppt / s);
    u.camPos.value.copy(at).addScaledVector(u.camFwd.value, -60);
    u.halfSize.value.set(this.w / 2 / ppt, this.h / 2 / ppt);
    u.ppt.value = ppt;
    const cam = this.cam;
    cam.left = -u.halfSize.value.x; cam.right = u.halfSize.value.x; cam.top = u.halfSize.value.y; cam.bottom = -u.halfSize.value.y; cam.near = 0; cam.far = 120;
    cam.position.copy(u.camPos.value); cam.up.copy(u.camUp.value); cam.lookAt(at);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    u.viewProj.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  }

  /** the sun's view of a square of the map; `n` = texels of its shadow map */
  private sunLook(x: number, z: number, r: number, n: number, vp: THREE.Matrix4) {
    const d = new THREE.Vector3(...this.mood.sun).normalize(), c = this.sunCam;
    c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.near = 0; c.far = 100;
    c.position.set(x, 0, z).addScaledVector(d, 50); c.up.set(0, 0, -1); c.lookAt(x, 0, z); c.updateProjectionMatrix(); c.updateMatrixWorld();
    // on whole texels of the shadow map, or its edges would crawl
    const t = (2 * r) / n, m = c.matrixWorldInverse, tx = m.elements[12]!, ty = m.elements[13]!;
    m.elements[12] = Math.round(tx / t) * t; m.elements[13] = Math.round(ty / t) * t;
    this.sunU.viewProj.value.multiplyMatrices(c.projectionMatrix, m);
    this.sunU.camRight.value.setFromMatrixColumn(c.matrixWorld, 0); this.sunU.camUp.value.setFromMatrixColumn(c.matrixWorld, 1);
    vp.copy(this.sunU.viewProj.value);
    (this.mLight.uniforms.sun!.value as THREE.Vector3).copy(d);
  }
  dirty() { this.stillDirty = true; }
  /** nothing painted before now is left on the graphics card */
  private stale = [false, false];
  lost() { this.stale = [true, true]; this.stale[this.slot] = false; this.stillDirty = true; this.stillKey = ''; }
  /** the place as it is now */
  leave(): Scenery { return { world: this.world, folk: this.folk, over: this.over, cx: this.cx, cy: this.cy, height: this.height, ppt: this.ppt, pitch: this.pitch, mood: this.mood, lamps: this.lamps, size: [this.mapSize.x, this.mapSize.y], bounds: this.bounds, water: { ...this.water }, marks: this.marks, grid: this.grid, splat: this.u.splat.value, flow: this.u.flow.value, sky: this.sky, slot: this.slot }; }
  /** and back to it; its standing shadows are still there unless another place of the same slot was shown */
  enter(s: Scenery) { const { size, splat, flow, ...rest } = s; this.dusk = 0; Object.assign(this, rest, { water: { ...s.water } }); this.mapSize.set(...size); this.u.splat.value = splat; this.u.flow.value = flow; this.stillKey = ''; if (this.stale[this.slot]) { this.stale[this.slot] = false; this.stillDirty = true; } }
  /** an empty place */
  fresh(slot: number) { this.world = new THREE.Scene(); this.folk = new THREE.Scene(); this.over = new THREE.Scene(); this.lamps = []; this.marks = null; this.grid = 0; this.sky = null; this.height = 0; this.water = { on: false, y: -0.16 }; this.slot = slot; this.stillDirty = true; this.stillKey = ''; }
  /** throws away what a place has put on the graphics card */
  static discard(s: { world: THREE.Scene; folk: THREE.Scene; over: THREE.Scene; splat?: THREE.Texture | null; flow?: THREE.Texture | null; marks?: THREE.Texture | null }) {
    for (const q of [s.world, s.folk, s.over]) q.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; if (!m.userData.shared) m.geometry.dispose(); (m.material as THREE.Material).dispose(); (m.userData.shadow as THREE.Material | undefined)?.dispose(); });
    s.splat?.dispose(); s.flow?.dispose(); s.marks?.dispose();
  }

  private pass(m: THREE.RawShaderMaterial, to: THREE.WebGLRenderTarget | null) {
    this.tri.material = m;
    this.gl.setRenderTarget(to);
    this.gl.render(this.flat, this.dummy);
  }
  /** swaps every painted thing to its shadow material and back */
  private withShadows(s: THREE.Scene, body: () => void) {
    const kept: [THREE.Mesh, THREE.Material][] = [];
    s.traverseVisible((o) => {
      const m = o as THREE.Mesh, sh = m.userData.shadow as THREE.Material | undefined;
      if (m.isMesh) { kept.push([m, m.material as THREE.Material]); if (sh) m.material = sh; else m.visible = false; }
    });
    body();
    for (const [m, k] of kept) { m.material = k; m.visible = true; }
  }

  render() {
    const u = this.u, m = this.mood, gl = this.gl;
    u.time.value = Math.floor(this.time * 10) / 10;
    u.wind.value.set(0.055 * m.wind, 0.012 * m.wind);
    this.look();
    const vp = (k: string) => this.mLight.uniforms[k]!.value as THREE.Matrix4;
    if (this.stillDirty) {
      const [x0, y0, x1, y1] = this.bounds, r = Math.hypot((x1 - x0) / 2 + 1, ((y1 - y0) / 2 + 1) * DZ);
      const to = this.shadows[this.slot]!;
      this.sunLook((x0 + x1) / 2, ((y0 + y1) / 2) * DZ, r, to.width, this.sunVPs[this.slot]!);
      gl.setRenderTarget(to); gl.setClearColor(0xffffff, 1); gl.clear(true, true, false);
      this.withShadows(this.world, () => gl.render(this.world, this.sunCam));
      this.stillDirty = false; this.stillKey = '';
    }
    vp('sunVP').copy(this.sunVPs[this.slot]!); this.mLight.uniforms.shadow!.value = this.shadows[this.slot]!.depthTexture;
    const vw = u.halfSize.value.x + 1.5, vh = (u.halfSize.value.y + 1.5) * DZ, q = 0.5;
    this.sunLook(Math.round(this.cx / q) * q, Math.round(this.cy / q) * q * DZ, Math.min(16, Math.hypot(vw, vh)), 1024, vp('sunVP2'));
    gl.setRenderTarget(this.shadow2); gl.setClearColor(0xffffff, 1); gl.clear(true, true, false);
    this.withShadows(this.folk, () => gl.render(this.folk, this.sunCam));
    // what stands still is painted again only when the camera or the wind has moved
    const key = `${u.camPos.value.toArray().map((v) => v.toFixed(4)).join()} ${this.w}x${this.h} ${this.ppt} ${this.pitch} ${m.wind ? u.time.value : 0}`;
    if (key !== this.stillKey) {
      this.stillKey = key;
      gl.setRenderTarget(this.still); gl.setClearColor(0x000000, 0); gl.clear(true, true, false);
      gl.render(this.world, this.cam);
    }
    gl.setRenderTarget(this.crowd); gl.setClearColor(0x000000, 0); gl.clear(true, true, false);
    gl.render(this.folk, this.cam);
    const M = this.mMerge.uniforms;
    M.w0!.value = this.still.textures[0]; M.w1!.value = this.still.textures[1]; M.wd!.value = this.still.depthTexture;
    M.f0!.value = this.crowd.textures[0]; M.f1!.value = this.crowd.textures[1]; M.fd!.value = this.crowd.depthTexture;
    this.pass(this.mMerge, this.g);

    const L = this.mLight.uniforms;
    L.g0!.value = this.g.textures[0]; L.g1!.value = this.g.textures[1]; L.gd!.value = this.g.depthTexture; L.h0!.value = this.crowd.textures[0]; L.hd!.value = this.crowd.depthTexture; L.ghosts!.value = this.pitch > 0.5 ? 1 : 0; (L.res!.value as THREE.Vector2).set(this.w, this.h);
    L.sunTint!.value = lin(m.sunTint); L.shadeTint!.value = lin(m.shadeTint); L.haze!.value = lin(m.haze); L.clouds!.value = m.clouds; L.marks!.value = this.marks; L.marksOn!.value = this.marks ? 1 : 0; L.gridOn!.value = this.grid;
    L.dusk!.value = this.dusk; L.lightN!.value = Math.min(12, this.lamps.length);
    this.lamps.slice(0, 12).forEach((l, i) => {
      const f = 1 + (l.flicker ?? 0) * (Math.sin(u.time.value * 11 + i * 9) * 0.5 + Math.sin(u.time.value * 17 + i * 5) * 0.5);
      (L.lightPos!.value as THREE.Vector4[])[i]!.set(l.x, l.y, l.z, l.r * f); (L.lightCol!.value as THREE.Vector3[])[i]!.copy(lin(l.color));
    });
    const K = this.sky; L.skyOn!.value = K ? 1 : 0;
    if (K) { L.skyTop!.value = lin(K.top); L.skyMid!.value = lin(K.mid); L.skyLow!.value = lin(K.low); L.skyCloud!.value = lin(K.cloud); L.skyClouds!.value = K.clouds; L.stars!.value = K.stars ?? 0; L.hillsOn!.value = K.hills ? 1 : 0; L.horizon!.value = K.rise ?? 0; if (K.hills) { L.hillA!.value = lin(K.hills[0]); L.hillB!.value = lin(K.hills[1]); } }
    this.pass(this.mLight, this.lit);
    const W = this.mWater.uniforms; W.dusk!.value = this.dusk;
    W.lit!.value = this.lit.texture; W.g0!.value = this.g.textures[0]; W.gd!.value = this.g.depthTexture; (W.res!.value as THREE.Vector2).set(this.w, this.h); W.waterY!.value = this.water.y; W.waterOn!.value = this.water.on ? 1 : 0;
    W.wDeep!.value = lin(m.water.deep); W.wMid!.value = lin(m.water.mid); W.wShallow!.value = lin(m.water.shallow); W.wFoam!.value = lin(m.water.foam); W.wGlint!.value = lin(m.water.glint); W.sunTint!.value = lin(m.sunTint);
    this.pass(this.mWater, this.wet);
    if (this.over.children.length) { gl.setRenderTarget(this.wet); gl.render(this.over, this.cam); }
    this.mBright.uniforms.src!.value = this.wet.texture; this.pass(this.mBright, this.b1);
    const B = this.mBlur.uniforms, dir = B.dir!.value as THREE.Vector2;
    for (let i = 0; i < 2; i++) {
      B.src!.value = this.b1.texture; dir.set((1 + i) / this.b1.width, 0); this.pass(this.mBlur, this.b2);
      B.src!.value = this.b2.texture; dir.set(0, (1 + i) / this.b1.height); this.pass(this.mBlur, this.b1);
    }
    const F = this.mFinal.uniforms;
    F.src!.value = this.wet.texture; F.bloom!.value = this.b1.texture; (F.res!.value as THREE.Vector2).set(this.w, this.h); (F.view!.value as THREE.Vector2).set(this.canvas.width, this.canvas.height); (F.shift!.value as THREE.Vector2).copy(this.shift);
    F.zoom!.value = this.zoom; F.bloomK!.value = m.bloom; F.vignette!.value = m.vignette; F.fade!.value = this.fade; F.fadeTo!.value = lin(this.fadeTo); F.lift!.value = lin(m.lift); F.gain!.value = lin(m.gain); F.sat!.value = m.sat;
    this.pass(this.mFinal, null);
  }

  /** a place on the screen (in CSS pixels of the canvas) as a tile, fractions and all, at ground height */
  tileAt(sx: number, sy: number, up = 0): [number, number] {
    const r = this.canvas.getBoundingClientRect(), k = this.canvas.width / r.width;
    const px = ((sx - r.left - r.width / 2) * k) / this.zoom, py = ((sy - r.top - r.height / 2) * k) / this.zoom;
    return [this.cx + px / this.ppt, (this.cy + py / this.ppt + up * Math.cos(this.pitch)) / (DZ * Math.sin(this.pitch))];
  }
  /** and back: a tile (with a height) as a place on the screen */
  screenAt(x: number, y: number, up = 0): [number, number] {
    const r = this.canvas.getBoundingClientRect(), k = this.canvas.width / r.width;
    return [r.left + r.width / 2 + ((x - this.cx) * this.ppt * this.zoom) / k, r.top + r.height / 2 + ((y * DZ * Math.sin(this.pitch) - this.cy - (up - this.height) * Math.cos(this.pitch)) * this.ppt * this.zoom) / k];
  }
}
