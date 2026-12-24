/** Shader extras shared by every lit material: drifting cloud shade, wind, and a dithered window so nothing hides the party. */
import * as THREE from 'three';

/** how many can be looked out for */
export const WATCH = 20;
export const U = {
  uTime: { value: 0 },
  /** the leader's position (chest height) */
  uFocus: { value: new THREE.Vector3() },
  /** 0 = off */
  uFadeR: { value: 1.5 },
  /** everyone on the field: what stands in front of them is cut away a little, too */
  uWatch: { value: Array.from({ length: WATCH }, () => new THREE.Vector3()) },
  uWatchN: { value: 0 },
  /** the field's width and depth (0 = none), and which way the camera looks along x and z: what stands at the near edges thins out */
  uField: { value: new THREE.Vector4() },
  uCloud: { value: 0 },
  uWind: { value: 1 },
  /** night lies east of this column (Mood.nightX); far away = nowhere */
  uNightX: { value: 1e6 },
};

/** how much of the night lies at world x: soft over about two tiles, with a wavering border */
export const NIGHT_AT = `float nightAt(vec3 w){ return smoothstep(-1.0, 1.0, w.x - uNightX + 0.35 * sin(w.z * 0.9) + 0.2 * sin(w.z * 2.3 + 1.0)); }`;
/** three's lights, noting how much came from lamps before the sun is added */
const SUN = '#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )';
const LIGHTS = THREE.ShaderChunk.lights_fragment_begin.replace(SUN, `vec3 lampLit = reflectedLight.directDiffuse;\n${SUN}`);
/** then: sun and sky fade past the border, and lamps stay as bright as they were */
export const NIGHTFALL = `if (uNightX < 1e5) {
          float nk = nightAt(vW);
          vec3 lampOnly = min(lampLit, reflectedLight.directDiffuse);
          reflectedLight.directDiffuse = lampOnly + (reflectedLight.directDiffuse - lampOnly) * mix(vec3(1.0), vec3(0.10, 0.16, 0.36), nk);
          reflectedLight.indirectDiffuse *= mix(vec3(1.0), vec3(0.30, 0.40, 0.72), nk);
        }`;

export interface PatchOpts {
  /** 'leaf': sways in a treetop; 'tuft': bends from its root (uses the vertex colour's alpha-free `aSway`) */
  wind?: 'leaf' | 'tuft';
  /** cut away in front of the party */
  fade?: boolean;
  /** normals point up instead of out of the card, so grass is lit like the ground under it */
  upNormal?: boolean;
}

export function patch<T extends THREE.Material>(m: T, o: PatchOpts = {}): T {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uTime; uniform float uWind;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        ${
          o.wind
            ? `{
          #ifdef USE_INSTANCING
          vec3 wp = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;
          #else
          vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;
          #endif
          float gust = sin(uTime * 0.7 + wp.x * 0.25 + wp.z * 0.18) * 0.5 + 0.5;
          ${
            o.wind === 'tuft'
              ? `float k = (1.0 - uv.y) * (0.05 + 0.12 * gust) * uWind;
                 transformed.x += sin(uTime * 2.1 + wp.x * 1.7 + wp.z * 1.3) * k;`
              : `float k = (0.018 + 0.03 * gust) * smoothstep(0.4, 2.0, wp.y) * uWind;
                 transformed.x += sin(uTime * 1.7 + wp.x * 2.1 + wp.y * 1.9) * k;
                 transformed.y += sin(uTime * 2.3 + wp.z * 2.4 + wp.x) * k * 0.6;`
          }
        }`
            : ''
        }`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        {
          vec4 wq = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
          wq = instanceMatrix * wq;
          #endif
          vW = (modelMatrix * wq).xyz;
        }`,
      );
    if (o.upNormal) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3(tangent.xyz);\n#endif');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vW; uniform float uTime; uniform vec3 uFocus; uniform float uFadeR; uniform vec3 uWatch[${WATCH}]; uniform int uWatchN; uniform vec4 uField; uniform float uCloud; uniform float uNightX;
        ${NIGHT_AT}
        float cHash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float cNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(cHash(i), cHash(i+vec2(1,0)), f.x), mix(cHash(i+vec2(0,1)), cHash(i+vec2(1,1)), f.x), f.y); }`,
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        ${
          o.fade
            ? `if (uFadeR > 0.0) {
          vec3 rel = vW - cameraPosition;
          float k = 0.0;
          {
            vec3 to = uFocus - cameraPosition;
            float far = length(to);
            vec3 dir = to / far;
            float along = dot(rel, dir);
            k = 0.93 * smoothstep(uFadeR, uFadeR * 0.55, length(rel - dir * along)) * smoothstep(0.55, 1.1, far - along);
          }
          for (int i = 0; i < ${WATCH}; i++) {
            if (i >= uWatchN) break;
            vec3 to = uWatch[i] - cameraPosition;
            float far = length(to);
            vec3 dir = to / far;
            float along = dot(rel, dir);
            if (far - along < 0.5) continue;
            k = max(k, 0.8 * smoothstep(0.95, 0.5, length(rel - dir * along)) * smoothstep(0.5, 0.9, far - along));
          }
          if (uField.x > 0.0) {
            // how far in from the two edges next to the camera, and how much of the field lies behind this point
            float edge = min(uField.z > 0.0 ? vW.x : uField.x - vW.x, uField.w > 0.0 ? vW.z : uField.y - vW.z);
            vec3 way = normalize(rel);
            vec2 hit = vW.xz + way.xz * max(0.0, (vW.y - uFocus.y + 0.6) / max(0.05, -way.y));
            vec2 room = min(hit, uField.xy - hit);
            float hides = smoothstep(0.0, 0.6, min(room.x, room.y)) * smoothstep(1.0, 1.8, distance(hit, vW.xz));
            k = max(k, 0.62 * hides * smoothstep(3.0, 1.6, edge));
          }
          float d = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))));
          if (k > d) discard;
        }`
            : ''
        }`,
      )
      .replace('#include <lights_fragment_begin>', LIGHTS)
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        #if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
        { // right beside a lamp, pale things (snow, plaster) keep their texture instead of burning out
          float hot = max(max(lampLit.r, lampLit.g), lampLit.b);
          if (hot > 0.9) reflectedLight.directDiffuse -= lampLit * (1.0 - (0.9 + (hot - 0.9) / (1.0 + (hot - 0.9) * 1.6)) / hot);
        }
        #endif
        ${NIGHTFALL}
        if (uCloud > 0.0) {
          vec2 cp = vW.xz * 0.075 + vec2(uTime * 0.035, uTime * 0.018);
          float c = cNoise(cp) * 0.65 + cNoise(cp * 2.3 + 7.0) * 0.35;
          reflectedLight.directDiffuse *= 1.0 - uCloud * smoothstep(0.48, 0.68, c);
        }`,
      );
  };
  m.customProgramCacheKey = () => JSON.stringify(o);
  return m;
}
