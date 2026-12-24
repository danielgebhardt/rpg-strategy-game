/** The battlefield as a model on a table: tiles at their heights, cliffs between them, water, and a cut edge all round. */
import * as THREE from 'three';
import { Geo, mat, type V3 } from '../gfx/geo';
import { hash2, vnoise } from '../gfx/noise';
import { U } from '../gfx/patch';
import { definePix, paint, tufts } from '../gfx/tex';
import { tuft, type Ctx3 } from '../gfx/props';
import type { Field, Terrain } from '../rules/types';
import { bedOf, FLOOR, HS, isWater, surfaceOf } from './space';

/** grass that hangs over an edge */
definePix('fringe', () =>
  paint(64, 16, 0.8, (px, py) => {
    const c = Math.floor(px / 3);
    const len = 4 + 9 * hash2(c, 3, 71) + (px % 3 === 1 ? 2 : 0);
    if (py > len) return [0x3a5e28, 0.3, 0];
    const t = py / len;
    return [t < 0.25 ? 0x86ac4a : t < 0.6 ? (hash2(c, 1, 72) > 0.5 ? 0x5c8838 : 0x6c983e) : 0x3e6a2c, 0.6, 255];
  }),
);
definePix('fringeSnow', () =>
  paint(64, 16, 0.8, (px, py) => {
    const len = 3 + 6 * vnoise(px / 7, 1, 73) + 2 * hash2(Math.floor(px / 2), 3, 74);
    return py > len ? [0xc8d8ec, 0.3, 0] : [py < len - 2 ? 0xf4f8fd : 0xc0d2e8, 0.6, 255];
  }),
);
definePix('tuftWheat', () => tufts(24, 8, [0x7a5a20, 0x9c7628, 0xbe9434, 0xd8b048, 0xecca66, 0xfae69a], 29));

/** what the top of a tile is made of */
export const TOP: Record<Terrain, string> = {
  grass: 'grass', wheat: 'path', dirt: 'path', road: 'cobble', stone: 'stone', sand: 'sand', mud: 'bog', planks: 'wood', floor: 'lumberFloor', roof: 'roofRed', snow: 'snow', rubble: 'base', carpet: 'carpet', shallow: 'bed', deep: 'bed', void: 'cave',
};
/** ... and its sides */
const SIDE: Record<Terrain, string> = {
  grass: 'mountain', wheat: 'mountain', dirt: 'mountain', road: 'base', stone: 'base', sand: 'caveFace', mud: 'caveFace', planks: 'timberH', floor: 'brick', roof: 'brick', snow: 'mountain', rubble: 'base', carpet: 'brick', shallow: 'caveFace', deep: 'caveFace', void: 'cave',
};
const GROWS: Partial<Record<Terrain, [string, number, number]>> = { grass: ['tuftA', 3.2, 0.3], snow: ['tuftSnow', 0.6, 0.3], mud: ['tuftReed', 0.8, 0.5], sand: ['tuftDry', 0.25, 0.3] };

const N4: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/** The river below a bridge: the height of the water nearest to a deck of planks, or null over dry land. */
export function under(f: Field, x: number, y: number): number | null {
  for (let r = 1; r < 9; r++)
    for (const [dx, dy] of N4) {
      const [a, c] = [x + dx * r, y + dy * r];
      if (a < 0 || c < 0 || a >= f.w || c >= f.h) continue;
      const i = c * f.w + a;
      if (isWater(f, i)) return f.z[i];
      if (f.t[i] !== 'planks') continue;
    }
  return null;
}

export function buildGround(f: Field, c: Ctx3): void {
  const { g } = c;
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < f.w && y < f.h;
  const deck = (x: number, y: number) => (inside(x, y) && f.t[y * f.w + x] === 'planks' ? under(f, x, y) : null);
  /** the solid ground at a tile: what cliffs go down to */
  const solidTop = (x: number, y: number) => {
    if (!inside(x, y)) return FLOOR;
    const u = deck(x, y);
    return u !== null ? u * HS - 0.75 : bedOf(f, x, y);
  };
  for (let y = 0; y < f.h; y++)
    for (let x = 0; x < f.w; x++) {
      const i = y * f.w + x;
      const t = f.t[i];
      if (t === 'void') continue;
      const top = bedOf(f, x, y);
      const u = deck(x, y);
      // how much a corner is shaded by higher ground beside it
      const shade = (px: number, _py: number, pz: number) => {
        let s = 1;
        for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
          const up = (inside(x + dx, y + dy) ? bedOf(f, x + dx, y + dy) : top) - top;
          if (up < 0.1) continue;
          const d = Math.hypot(dx ? Math.max(0, dx > 0 ? x + 1 - px : px - x) : 0, dy ? Math.max(0, dy > 0 ? y + 1 - pz : pz - y) : 0);
          s -= Math.max(0, 0.45 - d) * Math.min(1, up / 0.8) * 0.75;
        }
        return Math.max(0.5, s) * (0.94 + 0.1 * hash2(x, y, 5));
      };
      const topMat = mat(TOP[t]);
      const n = 3;
      const quad = (yy: number, m: THREE.Material, sh: typeof shade) => {
        for (let b = 0; b < n; b++)
          for (let a = 0; a < n; a++) {
            const [x0, x1, z0, z1] = [x + a / n, x + (a + 1) / n, y + b / n, y + (b + 1) / n];
            g.quad(m, [x0, yy, z0], [x1, yy, z0], [x1, yy, z1], [x0, yy, z1], { uv: [x0, z0, 1 / n, 1 / n], shade: sh });
          }
      };
      if (u !== null) {
        // a deck on beams, with the river going by underneath
        g.quad(topMat, [x, top, y], [x + 1, top, y], [x + 1, top, y + 1], [x, top, y + 1], { uv: [y, x, 1, 1], shade: 0.95 + 0.1 * hash2(x, y, 5) });
        quad(u * HS - 0.75, mat('bed'), () => 0.6);
        for (const [dx, dy] of N4) {
          const o = deck(x + dx, y + dy) !== null || (inside(x + dx, y + dy) && bedOf(f, x + dx, y + dy) >= top - 0.05);
          if (!o) {
            side(g, mat('timberH'), x, y, dx, dy, top, top - 0.24, 1);
            // a kerb of beams with short posts
            g.box(mat('timber'), x + 0.5 + dx * 0.46, top, y + 0.5 + dy * 0.46, dx ? 0.1 : 1, 0.09, dy ? 0.1 : 1);
            if ((x + y) % 2 === 0) {
              g.box(mat('timber'), x + 0.5 + dx * 0.42, u * HS - 0.8, y + 0.5 + dy * 0.42, 0.16, top - u * HS + 0.75, 0.16);
              g.box(mat('timber'), x + 0.5 + dx * 0.46, top, y + 0.5 + dy * 0.46, 0.13, 0.3, 0.13);
            }
          }
        }
        g.quad(mat('timberH', {}), [x, top - 0.24, y + 1], [x + 1, top - 0.24, y + 1], [x + 1, top - 0.24, y], [x, top - 0.24, y], { shade: 0.45 });
      } else {
        if (t === 'roof') g.quad(topMat, [x, top, y], [x + 1, top, y], [x + 1, top, y + 1], [x, top, y + 1], { uv: [x, y, 1, 1], shade: 1 });
        else quad(top, topMat, shade);
      }
      const base = u !== null ? u * HS - 0.75 : top;
      const low = (a: number, b: number) => inside(x + a, y + b) && solidTop(x + a, y + b) < base - 0.3;
      for (const [dx, dy] of N4) {
        const to = solidTop(x + dx, y + dy);
        if (to >= base - 0.01) continue;
        // light catches the rim of a drop, so that it shows from above, too
        if (u === null && t !== 'roof' && !isWater(f, i) && low(dx, dy)) rim(g, topMat, x, y, dx, dy, base, low(dy, dx), low(-dy, -dx));
        // a beach runs out under the water
        if ((t === 'sand' || t === 'mud') && inside(x + dx, y + dy) && isWater(f, (y + dy) * f.w + x + dx)) {
          const beach = (a: number, b: number) => inside(x + a, y + b) && (f.t[(y + b) * f.w + x + a] === 'sand' || f.t[(y + b) * f.w + x + a] === 'mud') && inside(x + a + dx, y + b + dy) && isWater(f, (y + b + dy) * f.w + x + a + dx);
          slope(g, topMat, x, y, dx, dy, base, to, beach);
        }
        const edge = !inside(x + dx, y + dy);
        const m = SIDE[t];
        // earth below the first step of anything built
        const split = edge && base - to > 0.9 && m !== 'mountain' ? base - 0.8 : to;
        side(g, mat(m), x, y, dx, dy, base, Math.max(to, split), 1);
        if (split > to) side(g, mat('mountain'), x, y, dx, dy, split, to, 0.85);
        if (u === null && (t === 'grass' || t === 'snow') && base - to > 0.2) fringe(g, t === 'grass' ? 'fringe' : 'fringeSnow', x, y, dx, dy, base);
      }
      if (u !== null || f.fx[i]?.id === 'fire') continue;
      if (t === 'wheat') {
        for (let k = 0; k < 15; k++) tuft(c, 'tuftWheat', x + 0.1 + ((k % 4) + hash2(x * 7 + k, y, 6) * 0.8) / 4.4, y + 0.1 + (Math.floor(k / 4) + hash2(x, y * 7 + k, 7) * 0.8) / 4.4, 0.52 + 0.2 * hash2(k, x + y, 8), k + x);
        continue;
      }
      const gr = GROWS[t];
      if (gr && (!f.o[i] || f.o[i] === 'reeds')) {
        const many = Math.floor(gr[1] + hash2(x, y, 31) * 1.4);
        for (let k = 0; k < many; k++) tuft(c, gr[0], x + 0.08 + hash2(x * 9 + k, y, 32) * 0.84, y + 0.08 + hash2(x, y * 9 + k, 33) * 0.84, gr[2] * (0.7 + 0.6 * hash2(k, x + y * 3, 34)), Math.floor(hash2(k + x * 3, y, 35) * 8), shade(x + 0.5, 0, y + 0.5));
        if (t === 'grass' && hash2(x, y, 36) < 0.1) for (let k = 0; k < 3; k++) tuft(c, 'tuftF', x + hash2(x + k, y, 37), y + hash2(x, y + k, 38), 0.34, Math.floor(hash2(x, y, 39) * 8));
      }
      // grass creeps over the edge of roads and yards
      if (t === 'dirt' || t === 'road' || t === 'sand' || t === 'stone')
        for (const [dx, dy] of N4) {
          if (!inside(x + dx, y + dy) || f.t[(y + dy) * f.w + x + dx] !== 'grass' || Math.abs(f.z[(y + dy) * f.w + x + dx] - f.z[i]) > 0) continue;
          for (let k = 0; k < 3; k++) {
            const a = hash2(x * 3 + k, y * 5 + dx, 40);
            tuft(c, 'tuftA', x + 0.5 + dx * 0.47 + (dy ? a - 0.5 : 0), y + 0.5 + dy * 0.47 + (dx ? a - 0.5 : 0), 0.2 + 0.1 * a, k + x);
          }
        }
    }
}

function edgeOf(x: number, y: number, dx: number, dy: number, out = 0): [number, number, number, number] {
  // seen from outside, left to right
  if (dy === 1) return [x, y + 1 + out, x + 1, y + 1 + out];
  if (dy === -1) return [x + 1, y - out, x, y - out];
  if (dx === 1) return [x + 1 + out, y + 1, x + 1 + out, y];
  return [x - out, y, x - out, y + 1];
}
/** Sand going down into the water, drawn in at the ends where no other beach goes on beside it. */
function slope(g: Geo, m: THREE.Material, x: number, y: number, dx: number, dy: number, hi: number, to: number, on: (a: number, b: number) => boolean) {
  const [ax, az, bx, bz] = edgeOf(x, y, dx, dy);
  const [tx, tz] = [Math.sign(bx - ax), Math.sign(bz - az)];
  const out = 0.44;
  const [ca, cb] = [on(-tx, -tz) ? 0 : 0.26, on(tx, tz) ? 0 : 0.26];
  const lo = to + 0.01;
  const shade = (_x: number, py: number) => 0.66 + 0.3 * ((py - lo) / (hi - lo));
  const A: V3 = [ax + dx * out + tx * ca, lo, az + dy * out + tz * ca];
  const B: V3 = [bx + dx * out - tx * cb, lo, bz + dy * out - tz * cb];
  g.quad(m, [ax, hi, az], [bx, hi, bz], B, A, { uv: [dx ? az : ax, 0, 1, 0.6], shade });
  if (ca) g.quad(m, [ax, hi, az], [ax, hi, az], A, [ax, lo, az], { uv: [0, 0, 0.4, 0.5], shade: 0.7, n: [-tx, 0.5, -tz] });
  if (cb) g.quad(m, [bx, hi, bz], [bx, hi, bz], [bx, lo, bz], B, { uv: [0, 0, 0.4, 0.5], shade: 0.7, n: [tx, 0.5, tz] });
}
/** A lighter strip along the edge a tile drops off at; `l` and `r`: the drop goes on round that corner. */
function rim(g: Geo, m: THREE.Material, x: number, y: number, dx: number, dy: number, hi: number, l: boolean, r: boolean) {
  const w = 0.09;
  const [ax, az, bx, bz] = edgeOf(x, y, dx, dy);
  // towards the middle of the tile, a little short of a corner that has a strip of its own
  const [ix, iz] = [-dx * w, -dy * w];
  const [tx, tz] = [Math.sign(bx - ax), Math.sign(bz - az)];
  const [ca, cb] = tx + tz > 0 ? [r, l] : [l, r];
  const k = (on: boolean) => (on ? w : 0);
  const p: V3[] = [[ax + ix + tx * k(ca), hi + 0.004, az + iz + tz * k(ca)], [bx + ix - tx * k(cb), hi + 0.004, bz + iz - tz * k(cb)], [bx, hi + 0.004, bz], [ax, hi + 0.004, az]];
  g.quad(m, p[0], p[1], p[2], p[3], { uv: [dx ? az : ax, 0.3, 1, w], shade: 1.75, cast: false });
}
function side(g: Geo, m: THREE.Material, x: number, y: number, dx: number, dy: number, hi: number, lo: number, s: number) {
  const [ax, az, bx, bz] = edgeOf(x, y, dx, dy);
  const parts = Math.max(1, Math.ceil((hi - lo) / 0.5));
  for (let k = 0; k < parts; k++) {
    const [t, b] = [hi - ((hi - lo) * k) / parts, hi - ((hi - lo) * (k + 1)) / parts];
    const u = dx ? az : ax;
    g.quad(m, [ax, t, az], [bx, t, bz], [bx, b, bz], [ax, b, az], { uv: [u, -t, 1, t - b], shade: (_x, py) => s * (0.62 + 0.38 * Math.min(1, (py - lo) / 0.9 + (lo <= FLOOR + 0.01 ? 0.3 : 0))) });
  }
}
function fringe(g: Geo, name: string, x: number, y: number, dx: number, dy: number, hi: number) {
  const [ax, az, bx, bz] = edgeOf(x, y, dx, dy, 0.025);
  const h = 0.26;
  g.quad(mat(name, { cut: true }), [ax, hi + 0.015, az], [bx, hi + 0.015, bz], [bx, hi - h, bz], [ax, hi - h, az], { uv: [dx ? az : ax, 0, 1, 0.5], cast: false, shade: 0.95 });
}

/** The river: one sheet, shallow and foamy at its edges, clear over the shallows. */
export function buildWater(f: Field, sky: number): THREE.Mesh | null {
  const pos: number[] = [];
  const dep: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  const n = 5;
  const level = (x: number, y: number): number | null => {
    if (x < 0 || y < 0 || x >= f.w || y >= f.h) return null;
    const i = y * f.w + x;
    if (isWater(f, i)) return f.fx[i]?.id === 'ice' ? null : f.z[i];
    return f.t[i] === 'planks' ? under(f, x, y) : null;
  };
  const deep = (x: number, y: number) => {
    const i = y * f.w + x;
    return f.t[i] === 'shallow' ? 0.16 : 0.5;
  };
  const wet = (x: number, y: number) => level(x, y) !== null;
  for (let y = 0; y < f.h; y++)
    for (let x = 0; x < f.w; x++) {
      const z = level(x, y);
      if (z === null) continue;
      const top = z * HS - 0.06;
      const at = pos.length / 3;
      const depth = (px: number, pz: number) => {
        // distance to the nearest bank, and a blend of the depths around
        let d = 1;
        let sum = 0;
        let w = 0;
        for (let b = -1; b <= 1; b++)
          for (let a = -1; a <= 1; a++) {
            const [tx, ty] = [x + a, y + b];
            const out = tx < 0 || ty < 0 || tx >= f.w || ty >= f.h;
            const ox = Math.max(tx - px, 0, px - tx - 1);
            const oz = Math.max(ty - pz, 0, pz - ty - 1);
            const q = Math.hypot(ox, oz);
            if (out) continue;
            if (!wet(tx, ty)) d = Math.min(d, q);
            else {
              const k = Math.max(0, 0.75 - Math.hypot(tx + 0.5 - px, ty + 0.5 - pz)) + 0.001;
              sum += deep(tx, ty) * k;
              w += k;
            }
          }
        return Math.min(sum / w, 0.02 + d * 0.9);
      };
      for (let b = 0; b <= n; b++)
        for (let a = 0; a <= n; a++) {
          const [px, pz] = [x + a / n, y + b / n];
          pos.push(px, top, pz);
          nor.push(0, 1, 0);
          dep.push(depth(px, pz));
        }
      for (let b = 0; b < n; b++)
        for (let a = 0; a < n; a++) {
          const k = at + b * (n + 1) + a;
          idx.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2);
        }
      // where it leaves the table, or falls to a lower level, it has a face
      for (const [dx, dy] of N4) {
        const [a, c] = [x + dx, y + dy];
        const edge = a < 0 || c < 0 || a >= f.w || c >= f.h;
        const lower = level(a, c);
        const lo = edge ? top - (deep(x, y) > 0.3 ? 0.68 : 0.14) : lower !== null && lower < z ? lower * HS - 0.06 : null;
        if (lo === null) continue;
        const [ax, az, bx, bz] = edgeOf(x, y, dx, dy, edge ? 0.002 : 0.04);
        const j = pos.length / 3;
        for (const [px, py, pz] of [[ax, top, az], [bx, top, bz], [bx, lo, bz], [ax, lo, az]] as V3[]) {
          pos.push(px, py, pz);
          nor.push(dx, 0.3, dy);
          dep.push(edge ? 0.5 : 0.06 + (py === top ? 0 : 0.03));
        }
        idx.push(j, j + 3, j + 1, j + 1, j + 3, j + 2);
      }
    }
  if (!idx.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aDepth', new THREE.Float32BufferAttribute(dep, 1));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  const mesh = new THREE.Mesh(g, waterMat(sky));
  mesh.receiveShadow = true;
  mesh.renderOrder = 2;
  return mesh;
}

const waters = new Map<number, THREE.Material>();
function waterMat(sky: number) {
  const have = waters.get(sky);
  if (have) return have;
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, roughness: 0.22, metalness: 0 });
  const skyC = new THREE.Color(sky);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uSky: { value: skyC } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aDepth; varying float vD; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD = aDepth; vP = position;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying float vD; varying vec3 vP; uniform float uTime; uniform vec3 uSky;
        float wh(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
        float wn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y); }
        float wave(vec2 p){ return wn(p*1.1+vec2(uTime*0.05,uTime*0.34))*0.6 + wn(p*2.7+vec2(uTime*0.12,uTime*0.5))*0.4; }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec2 wp = floor(vec2(vP.x, vP.z + vP.y*1.5)*32.0)/32.0;
        float w0 = wave(wp);
        float deep = smoothstep(0.0, 0.42, vD);
        vec3 wc = mix(vec3(0.20,0.50,0.48), vec3(0.03,0.15,0.26), deep);
        wc = mix(wc, uSky*0.5, 0.18 + 0.25*smoothstep(0.45,0.7,w0));
        float foam = smoothstep(0.10 + 0.05*sin(uTime*1.3 + wp.x*1.5 + wp.y), 0.02, vD + (w0-0.5)*0.12);
        float line = smoothstep(0.02,0.0,abs(vD - 0.17 - 0.03*sin(uTime*1.1+wp.x*2.0) + (w0-0.5)*0.16));
        wc = mix(wc, vec3(0.92,0.98,1.0), max(foam*0.8, line*0.3));
        diffuseColor.rgb = wc;
        diffuseColor.a = mix(0.5, 0.94, deep) + foam*0.4;`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `float e = 0.06; float wx1 = wave(wp+vec2(e,0.0)); float wz1 = wave(wp+vec2(0.0,e));
        vec3 wN = normalize(vec3((w0-wx1)*2.4, 1.0, (w0-wz1)*2.4));
        normal = normalize((viewMatrix*vec4(wN,0.0)).xyz);`,
      )
      .replace(
        '#include <opaque_fragment>',
        `float gl = smoothstep(0.80,0.86, wn(wp*9.0+vec2(uTime*0.4,uTime*0.9))) * smoothstep(0.55,0.7,w0);
        outgoingLight += vec3(1.0,0.93,0.8)*gl*0.9*(0.3+0.7*dot(reflectedLight.directDiffuse, vec3(0.6)));
        #include <opaque_fragment>`,
      );
  };
  waters.set(sky, m);
  return m;
}
export { surfaceOf };
