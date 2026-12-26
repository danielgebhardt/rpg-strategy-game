/** The shaders. Every frame is first painted as materials (what is where), then lit, then water, then light effects, then enlarged. */
export const COMMON = /* glsl */ `
precision highp float;
precision highp int;
float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h22(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return vn(p) * .55 + vn(p * 2.03 + 7.) * .3 + vn(p * 4.1 + 13.) * .15; }
`;

export const G_VERT = /* glsl */ `
precision highp float;
in vec3 position; in vec3 normal; in vec2 uv; in vec4 mat; in vec4 ext;
#ifdef INSTANCED
in vec4 ia; in vec4 ib;
#endif
uniform mat4 viewProj; uniform vec3 camRight, camUp; uniform float time; uniform vec2 wind;
#ifdef BONES
uniform vec4 bones[BONES]; uniform mat4 model; uniform mat3 modelN; uniform float idBase, lift;
#endif
out vec3 vN, vP; out vec2 vUv; flat out vec4 vMat; flat out float vSeed;
void main(){
  vec3 p = position; vec3 n = normal; vec4 m = mat;
#ifdef BONES
  int bi = int(ext.w + .5) * 3; vec4 b0 = bones[bi], b1 = bones[bi + 1], b2 = bones[bi + 2]; vec4 hp = vec4(p, 1.);
  p = vec3(dot(b0, hp), dot(b1, hp), dot(b2, hp)); n = vec3(dot(b0.xyz, n), dot(b1.xyz, n), dot(b2.xyz, n));
  p = (model * vec4(p, 1.)).xyz; n = modelN * n;
  m.w = idBase;
#endif
  float seed = fract(dot(position, vec3(3.17, 7.31, 5.77)));
  // the wind moves things in small steps, so leaves flutter like drawn ones
  float gust = sin(time * 1.3 + position.x * .55 + position.z * .35) * .6 + sin(time * 2.9 + position.x * 1.7 - position.z * 1.1) * .4;
  p.xz += wind * ext.z * (gust * .5 + .35);
  p += (camRight * ext.x + camUp * ext.y);
  vN = n; vP = p; vUv = uv; vMat = m; vSeed = seed;
  gl_Position = viewProj * vec4(p, 1.);
#ifdef BONES
  gl_Position.z -= lift / 60.; // nearer to the eye than it stands, so that whoever is in a wood is not lost in it
#endif
}`;

/** what a surface looks like close up: `tone` is moved up or down, or the pixel is left out */
export const PATTERNS = /* glsl */ `
uniform sampler2D splat; uniform vec2 mapSize; uniform float DZ; uniform float groundKind;
const float PX = 32.;
/** ground: grass, road, sand and forest floor meet along ragged edges */
void ground(vec3 p, vec3 n, inout float ramp, inout float tone){
  vec2 q = vec2(p.x, p.z / DZ);           // a tile is a square here
  vec2 px = floor(q * PX + .01);
  vec4 s = texture(splat, q / mapSize);
  float rag = (vn(px / 5.) - .5) * .30 + (h21(px) - .5) * .10;
  float road = s.r + rag * .8, bank = s.g, sand = s.b + rag * .8, dark = s.a;
  float steep = 1. - n.y;
  float big = fbm(px / 74.), mid = vn(px / 17. + 40.);
  // tufts: small marks strewn over cells, two shapes, never on a line
  vec2 cell = floor(px / vec2(9., 7.)); vec2 o = floor(h22(cell) * vec2(5., 4.)); vec2 c = px - cell * vec2(9., 7.) - o; float r = h21(cell + 3.);
  float tuft = 0.;
  if (r < .34) { if ((c.x == 0. && c.y == 0.) || (c.x == 1. && c.y == 1.) || (c.x == 3. && c.y == 0.) || (c.x == 2. && c.y == 1.)) tuft = 1.; }
  else if (r < .5) { if (c.y == 0. && c.x >= 0. && c.x < 3.) tuft = 1.; }
  if (steep > .34 && bank < .52) {         // a cliff
    ramp = CLIFF; float lay = floor((p.y * 26. + vn(px / 9.) * 5.) / 5.); tone += (h11(lay + 3.) - .5) * 1.1;
    float crack = vn(vec2(px.x / 3.2, p.y * 9. + 20.)); if (crack < .24) tone -= 1.; if (crack > .8) tone += .6;
    return;
  }
  if (road > .5) {
    ramp = ROAD;
    float e = road - .5;
    tone += e < .045 ? -1. : (fbm(px / 23. + 9.) > .56 ? .55 : 0.);
    vec2 pc = floor(px / 6.); vec2 po = floor(h22(pc + 11.) * 4.); vec2 pd = px - pc * 6. - po; float pr = h21(pc + 5.);
    if (pr < .16 && e > .08) { if (pd == vec2(0.) || pd == vec2(1., 0.)) tone += .75; else if (pd == vec2(0., 1.) || pd == vec2(1., 1.)) tone -= .8; }
    if (pr > .93 && pd.y == 0. && pd.x >= 0. && pd.x < 3.) tone -= .8;
  } else if (sand > .5) {
    ramp = SAND; float e = sand - .5;
    if (e < .04) tone -= .6; else { float w = sin((px.y + sin(px.x / 9.) * 2.5 + vn(px / 11.) * 9.) * .9); if (w > .86 && mid > .56 && vn(px / vec2(13., 5.) + 60.) > .42) tone -= .5; tone += fbm(px / 23. + 9.) > .58 ? .4 : 0.; vec2 pc = floor(px / 6.); vec2 pd = px - pc * 6. - floor(h22(pc + 11.) * 4.); float pr = h21(pc + 5.); if (pr < .1) { if (pd == vec2(0.) || pd == vec2(1., 0.)) tone += .6; else if (pd == vec2(0., 1.)) tone -= .8; } }
  } else {
    ramp = GRASS;
    float patchy = big + (h21(px + 9.) - .5) * .05 + (vn(px / 3.) - .5) * .05;
    tone += patchy > .60 ? .55 : patchy < .36 ? -.35 : 0.;
    if (tuft > 0.) tone += patchy > .60 ? -.8 : (mid > .55 ? .8 : -.8);
    if (road > .42) tone += .5;
    if (dark > .02) { float d = dark + rag * .5; if (d > .62) { tone -= 1.7; if (h21(px + 21.) > .93) { ramp = FLOORLEAF; tone += 1.6; } } else if (d > .34) tone -= .8; }
  }
  if (bank > .40 && road < .5) {            // the wet edge of the water
    float w = bank + rag * .35;
    if (w > .47) { ramp = BANK; tone += (w > .54 ? -.7 : .1) + (h21(px + 2.) > .85 ? .6 : 0.); }
  }
}
bool pattern(float kind, vec2 uv, vec3 p, vec3 n, float seed, inout float ramp, inout float tone, inout vec3 nn){
  if (kind < .5) return true;
  int k = int(kind + .5);
  if (k == 1) { ground(p, n, ramp, tone); return true; }
  if (k == 2 || k == 18) {                  // a tuft of leaves
    vec2 q = floor((uv * .5 + .5) * 10.); vec2 c = q - 4.5; float s = seed * 97.;
    float r = length(c) + (h21(q + s) - .5) * 3.1;
    if (r > 4.6) return false;
    float leaf = h21(floor((q + vec2(floor(q.y * .5), 0.)) / vec2(3., 2.)) + s);
    tone += leaf > .74 ? .4 : leaf < .16 ? -.4 : 0.;
    return true;
  }
  if (k == 10) {                            // pine twigs, hanging
    vec2 q = floor((uv * .5 + .5) * vec2(12., 8.)); float s = seed * 53.;
    float edge = 1.5 + abs(q.x - 5.5) * .42 + h11(q.x + s) * 2.4;
    if (q.y < edge - .8 || q.y > 7. - abs(q.x - 5.5) * .35) return false;
    tone += h11(q.x + s * 1.7) > .74 ? .3 : 0.; if (q.y < edge + .6) tone -= .45;
    return true;
  }
  if (k == 3) {                             // blades of grass
    vec2 q = floor((uv * .5 + .5) * vec2(9., 7.)); float s = floor(seed * 61.);
    float top = 0.; float a = h11(q.x + s);
    top = 2. + a * 5.; if (a < .35) return false; if (q.y > top) return false;
    tone += q.y > top - 1.6 ? .7 : (q.y < 1. ? -.5 : 0.);
    return true;
  }
  if (k == 26) {                            // reeds
    vec2 q = floor((uv * .5 + .5) * vec2(9., 14.)); float s = floor(seed * 61.); float a = h11(q.x + s);
    if (a < .5) return false; float top = 7. + a * 7.; if (q.y > top) return false;
    if (a > .8 && q.y > top - 4. && q.y < top - .5) { ramp = BARK; tone += .3; } else tone += q.y > top - 3. ? .6 : 0.;
    return true;
  }
  if (k == 11) {                            // a flower or a few
    vec2 q = floor((uv * .5 + .5) * 5.); float s = floor(seed * 61.);
    if (h21(q + s) < .72) return false; tone += .6; return true;
  }
  vec2 u = uv * PX;
  if (k == 4) {                             // living rock
    float c = vn(vec2(p.x * 7. + p.y * 3., p.z * 5. - p.y * 9.)); float d = vn(vec2(p.x * 3., p.y * 4. + p.z * 2.) + 30.);
    tone += c < .2 ? -.7 : 0.; tone += d > .68 ? .5 : d < .28 ? -.4 : 0.;
    return true;
  }
  if (k == 31) {                            // bare mountain: a few cracks that run down it and chips that catch the light
    float slope = (p.y * 24. - p.z * 16.), row = floor(slope / 4.), q = floor(p.x * 32. + slope * .45 * (h11(row * 1.7) > .5 ? 1. : -1.) + h11(row) * 7.), a = h21(vec2(q, row) + 3.), len = fract(slope / 4.);
    a = len > .2 + .7 * h21(vec2(q, row) + 8.) ? .5 : a;
    float d = vn(vec2(p.x * 2.2, p.y * 3. + p.z * 1.6) + 30.);
    tone += a > .955 ? -.9 : a < .03 ? .6 : 0.; tone += d > .72 ? .4 : d < .25 ? -.35 : 0.;
    return true;
  }
  if (k == 5 || k == 19) {                  // blocks
    vec2 sz = k == 5 ? vec2(11., 7.) : vec2(7., 4.);
    float rowN = floor(u.y / sz.y); float x = u.x + mod(rowN, 2.) * sz.x * .5 + h11(rowN) * 3.; vec2 c = vec2(floor(x / sz.x), rowN); vec2 f = floor(vec2(mod(x, sz.x), mod(u.y, sz.y)));
    if (f.y < 1. || f.x < 1.) tone -= .9; else { float r = h21(c + seed * 0.); tone += r > .8 ? .5 : r < .2 ? -.45 : 0.; if (f.y > sz.y - 1.5 && r > .3) tone += .45; }
    return true;
  }
  if (k == 6) {                             // planks across
    float b = floor(u.x / 6.); float f = floor(mod(u.x, 6.)); if (f < 1.) tone -= 1.; else { float r = h11(b * 3.1 + 2.); tone += r > .7 ? .4 : r < .3 ? -.4 : 0.; if (h21(vec2(floor(u.x), floor(u.y / 9. + r * 7.))) > .86) tone -= .5; }
    return true;
  }
  if (k == 7) {                             // roof tiles
    float rw = floor(u.y / 5.); float x = u.x + mod(rw, 2.) * 2.5; vec2 f = floor(vec2(mod(x, 5.), mod(u.y, 5.))); vec2 c = vec2(floor(x / 5.), rw);
    if (f.y < 1.) tone -= .85; else if (f.x < 1. && f.y < 3.) tone -= .5; else { float r = h21(c); tone += r > .84 ? .4 : r < .12 ? -.4 : 0.; if (f.y > 3.) tone += .3; }
    return true;
  }
  if (k == 8) {                             // thatch
    float r = h21(vec2(floor(u.x), floor(u.y / 5. + h11(floor(u.x)) * 5.))); tone += r > .74 ? .6 : r < .28 ? -.7 : 0.; if (mod(floor(u.y), 9.) < 1.) tone -= .7;
    return true;
  }
  if (k == 9) {                             // bark
    float r = h21(vec2(floor(u.x / 1.5), floor(u.y / 6. + h11(floor(u.x / 1.5)) * 6.))); tone += r > .72 ? .6 : r < .3 ? -.6 : 0.;
    return true;
  }
  if (k == 13 || k == 25) {                 // the grain of a beam
    float r = h21(vec2(floor(u.x / 2.), floor(u.y / 9.))); tone += r > .8 ? .5 : r < .2 ? -.5 : 0.;
    return true;
  }
  if (k == 12) {                            // cobbles
    vec2 c = floor(u / vec2(6., 5.) + vec2(mod(floor(u.y / 5.), 2.) * .5, 0.)); vec2 f = floor(mod(u + vec2(mod(floor(u.y / 5.), 2.) * 3., 0.), vec2(6., 5.)));
    float r = h21(c); if (f.y < 1. || f.x < 1.) tone -= .9; else { tone += r > .75 ? .5 : r < .25 ? -.4 : 0.; if (f.y > 3. ) tone += .3; }
    return true;
  }
  if (k == 16) {                            // flagstones, two by two on a tile
    vec2 t = vec2(p.x, p.z / DZ) * 2.; vec2 c = floor(t); vec2 f = floor(fract(t) * 16.); float r = h21(c + 7.);
    if (f.x < 1. || f.y > 14.5) tone -= 1.; else { tone += r > .84 ? .3 : r < .1 ? -.3 : 0.; if (f.y < 1. || f.x > 14.) tone += .4; if (h21(floor(t * 16.) + 5.) > .965) tone -= .7; }
    return true;
  }
  if (k == 27) {                            // carpet
    vec2 t = vec2(p.x, p.z / DZ); vec2 f = floor(uv * PX); if (abs(uv.x) > .36 && abs(uv.x) < .42) { ramp = GOLDR; } else tone += mod(f.x + f.y, 4.) < 1. ? -.3 : 0.;
    return true;
  }
  if (k == 20) { return true; }
  if (k == 21) { vec2 f = floor(u * 1.6); tone += mod(f.x + f.y, 2.) < 1. ? -.5 : .3; return true; }
  if (k == 29) { float r = floor(u.y / 4.); tone += mod(floor(u.y), 4.) < 1. ? -.8 : h21(vec2(r, floor(u.x / 3.))) > .6 ? .4 : 0.; return true; }
  return true;
}
`;

export const G_FRAG = (rows: Record<string, number>) => /* glsl */ `
${COMMON}
${Object.entries(rows).map(([k, v]) => `const float ${k} = ${v}.;`).join('\n')}
${PATTERNS}
in vec3 vN, vP; in vec2 vUv; flat in vec4 vMat; flat in float vSeed;
uniform float kindBase;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
void main(){
  float ramp = vMat.x, tone = vMat.y; vec3 n = normalize(vN);
  if (!pattern(vMat.z, vUv, vP, n, vSeed, ramp, tone, n)) discard;
  float kind = vMat.z == 1. || vMat.z == 16. || vMat.z == 27. ? 0. : vMat.z == 3. || vMat.z == 11. || vMat.z == 26. ? 1. : vMat.z == 17. ? 4. : 2.;
  if (kindBase > 0.) kind = vMat.z == 17. ? 4. : kindBase;
  o0 = vec4(ramp / 255., clamp((tone + 4.) / 8., 0., 1.), (kind + .5) / 16., 1.);
  o1 = vec4(n * .5 + .5, vMat.w / 255.);
}`;

export const SHADOW_FRAG = (rows: Record<string, number>) => /* glsl */ `
${COMMON}
${Object.entries(rows).map(([k, v]) => `const float ${k} = ${v}.;`).join('\n')}
${PATTERNS}
in vec3 vN, vP; in vec2 vUv; flat in vec4 vMat; flat in float vSeed;
out vec4 o;
void main(){
  float a = 0., b = 0.; vec3 n = vN;
  if (vMat.z == 3. || vMat.z == 11.) discard;
  if (vMat.z != 1.) if (!pattern(vMat.z, vUv, vP, n, vSeed, a, b, n)) discard;
  o = vec4(1.);
}`;

export const FULL_VERT = /* glsl */ `
precision highp float; in vec3 position; out vec2 vUv;
void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;

/** light: tones become colours */
export const LIGHT_FRAG = /* glsl */ `
${COMMON}
in vec2 vUv; out vec4 o;
uniform sampler2D g0, g1, gd, h0, hd, ramps, shadow, shadow2, marks, splat;
uniform vec2 res, mapSize; uniform float DZ, rampRows, near, far, time, ppt;
uniform vec3 camPos, camRight, camUp, camFwd, sun, sunTint, shadeTint, haze; uniform vec2 halfSize;
uniform mat4 sunVP, sunVP2; uniform float shadowTexel, clouds, marksOn, gridOn, marksPulse;
uniform float ghosts, dusk; uniform sampler2D heaps; uniform float skyOn, skyClouds, stars; uniform vec3 skyTop, skyMid, skyLow, skyCloud, hillA, hillB; uniform float hillsOn, horizon;
uniform vec4 lightPos[12]; uniform vec3 lightCol[12]; uniform int lightN;
vec3 where(vec2 uv, float d){ return camPos + camRight * (uv.x * 2. - 1.) * halfSize.x + camUp * (uv.y * 2. - 1.) * halfSize.y + camFwd * mix(near, far, d); }
/** what is not people steps back: darker, cooler and greyer */
vec3 dim(vec3 c){ return mix(c, vec3(dot(c, vec3(.3, .59, .11))) * vec3(.78, .88, 1.2), dusk * .6) * (1. - dusk * .85); }
vec3 pick(float r, float t){ return texelFetch(ramps, ivec2(int(clamp(floor(t + .5), 0., 5.)), int(r)), 0).rgb; }
/** the sky in many fine bands, with clouds drawn texel by texel */
vec3 heaven(vec3 p){
  float y0 = p.y - horizon; vec2 q = floor(vec2(p.x, y0) * ppt + .01); float h = clamp(y0 / 5.6, 0., 1.);
  float b = floor(h * 30.) / 30.;
  vec3 s = b < .42 ? mix(skyLow, skyMid, b / .42) : mix(skyMid, skyTop, (b - .42) / .58);
  if (stars > 0.) { vec2 g = floor(q / 13.); vec2 w = floor(h22(g + 4.) * 13.); if (h21(g) < .2 * stars * smoothstep(.15, .6, h) && q == g * 13. + w) s = mix(s, vec3(1.), .5 + .5 * sin(time * 2. + h21(g + 9.) * 40.)); }
  if (skyClouds > 0.) {
    // the clouds of the picture, small ones low and far off, bigger ones above
    for (int i = 0; i < 3; i++) {
      float fi = float(i), w = i == 0 ? 126. : i == 1 ? 290. : 410., x = q.x + floor(time * ppt * (.02 + fi * .012)) + fi * 137., cell = floor(x / w), r = h11(cell * 3.7 + fi * 19.); if (r > .3 + skyClouds * .5) continue;
      vec2 d = vec2(x - cell * w - floor(h11(cell * 2.3 + fi) * (w - (i == 0 ? 90. : 178.))), q.y - floor((i == 0 ? .95 : i == 1 ? 1.75 : 3.5) * ppt + (h11(cell + 40. + fi) - .5) * ppt * (i == 0 ? .5 : i == 1 ? .8 : 1.6))); if (i == 0) d *= 2.; else if (h11(cell * 5.3 + fi) > .5) d.x = 175. - d.x;
      if (d.x < 0. || d.y < 0. || d.x >= 176. || d.y >= 72.) continue; float k = texelFetch(heaps, ivec2(int(d.x), int(d.y) + 72 * int(h11(cell * 7.1 + fi * 3.) * 7.99)), 0).r * 6.375; if (k < .5) continue;
      s = mix(s, k > 5.5 ? mix(skyCloud, vec3(1.), .45) : mix(mix(skyMid, skyCloud, .42), skyCloud, (k - 1.) / 4.), i == 0 ? .72 : .94);
    }
  }
  if (hillsOn > 0.) {
    float x = floor(p.x * ppt) / ppt; float a = .62 + fbm(vec2(x * .33 + 3., 1.)) * 1.15 - abs(fract(x * .21 + .3) - .5) * .5, n = .16 + fbm(vec2(x * .62 + 11., 7.)) * .74;
    // two ranges of hills in haze, lighter towards their feet, and a line of far woods in front
    if (y0 < a) { float k = clamp((a - y0) / .9, 0., 1.); s = mix(hillB, skyLow, floor(k * 3.99 + (h21(q) - .5) * .3) * .09); }
    if (y0 < n) { float k = clamp((n - y0) / .6, 0., 1.); s = mix(hillA, hillB, .3 + floor(k * 2.99 + (h21(q + 5.) - .5) * .3) * .14); }
    float w = .2 + fbm(vec2(x * .8 + 31., 2.)) * .2 + (1. - abs(fract(x * 4.3 + vn(vec2(x * 2., 8.)) * .6) - .5) * 2.) * .11 * (.5 + h11(floor(x * 4.3)));
    if (y0 < w) s = mix(hillA, vec3(.02, .06, .1), .12);
  }
  return s;
}
void main(){
  ivec2 c = ivec2(gl_FragCoord.xy);
  vec4 a = texelFetch(g0, c, 0); float d = texelFetch(gd, c, 0).r;
  if (a.a < .5) { if (skyOn > .5) { vec3 e = where(vUv, .5); float k = (-1. * DZ - e.z) / camFwd.z; o = vec4(dim(heaven(e + camFwd * k)), 0.); return; } o = vec4(dim(haze), 0.); return; }
  vec4 b = texelFetch(g1, c, 0);
  float r = floor(a.r * 255. + .5), tone = a.g * 8. - 4., kind = floor(a.b * 16.); bool tired = kind == 5., white = kind == 6.; if (tired || white) kind = 3.; vec3 n = normalize(b.xyz * 2. - 1.); float id = floor(b.a * 255. + .5);
  tone = floor(tone * 32. + .5) / 32.;
  vec3 p = where(vUv, d);
  float span = (far - near);
  // edges: a person has a dark line around, things only darken where they stand before something farther away
  float mine = d; float dark = 0.; float crest = 0.;
  ivec2 off[4]; off[0] = ivec2(1, 0); off[1] = ivec2(-1, 0); off[2] = ivec2(0, 1); off[3] = ivec2(0, -1);
  for (int i = 0; i < 4; i++) {
    ivec2 q = clamp(c + off[i], ivec2(0), ivec2(res) - 1);
    vec4 qa = texelFetch(g0, q, 0); float qd = texelFetch(gd, q, 0).r; float qk = floor(qa.b * 16.); if (qk >= 5.) qk = 3.; float qid = floor(texelFetch(g1, q, 0).a * 255. + .5);
    float gap = (qd - mine) * span;
    if (qk == 3. && gap < -.02 && (kind != 3. || qid != id)) { vec3 k = pick(floor(qa.r * 255. + .5), 0.); o = vec4(k * mix(vec3(1.), sunTint, .5), 1.); return; }
    if (kind == 2. && gap > .22) dark = max(dark, i == 2 ? 0. : (i == 3 ? 1. : .7));
    if (kind == 2. && qid != id && gap > .05 && gap <= .22) dark = max(dark, .5);
    if (kind == 2. && i == 2 && gap > .3) crest = 1.;
    if (kind == 3. && qid == id && gap > .07) dark = max(dark, 1.);
  }
  // sun or shade
  float ndl = dot(n, sun);
  float lit = ndl > 0. ? 1. : 0.;
  if (lit > 0.) {
    vec4 at = vec4(p + n * .035 + sun * .03, 1.); vec3 u = (sunVP * at).xyz * .5 + .5, v = (sunVP2 * at).xyz * .5 + .5;
    if (all(greaterThan(u.xy, vec2(0.))) && all(lessThan(u.xy, vec2(1.)))) { float sd = textureLod(shadow, u.xy, 0.).r; if (sd < u.z - .0012) lit = 0.; }
    if (all(greaterThan(v.xy, vec2(0.))) && all(lessThan(v.xy, vec2(1.)))) { float sd = textureLod(shadow2, v.xy, 0.).r; if (sd < v.z - (kind == 3. ? .0022 : .0012)) lit = 0.; }
  }
  float t = lit > 0. ? 1.9 + 1.9 * ndl : 1.45 + .65 * (n.y * .5 + .5) + .25 * n.z;
  float occ = texture(splat, vec2(p.x, p.z / DZ) / mapSize).a;
  if (kind <= 1.) t -= (1. - lit) * occ * .55;
  if (kind == 3.) t = lit > 0. ? 1.7 + 2.3 * ndl : 1.6 + .8 * (n.y * .5 + .5) + .3 * n.z;
  t += tone - dark * (kind == 3. ? 1.2 : .95) + crest * .45 * lit;
  if (kind == 4.) t = 3.6 + tone;
  t = clamp(t, kind == 3. ? .6 : kind == 2. ? .55 : 1., 5.);
  // lamps and fires
  vec3 glow = vec3(0.);
  for (int i = 0; i < lightN; i++) { vec3 l = lightPos[i].xyz - p; float q = 1. - length(l) / lightPos[i].w; if (q > 0.) { vec2 lp = floor(vec2(p.x, p.z / DZ - p.y * .7) * 32. + .01); float w = floor(q * q * (.5 + .7 * max(dot(n, normalize(l)), 0.)) * 6. + (vn(lp / 4.) - .5) * .9 + (h21(lp) - .5) * .5 + .3) / 6.; glow += lightCol[i] * max(w, 0.); } }
  vec3 col = pick(r, t);
  { vec3 k = lit > 0. ? sunTint : shadeTint; col *= kind == 3. ? mix(vec3(1.), k, .5) : k; } // people keep their own colors at night, or nobody could be told apart
  if (kind == 4.) col = pick(r, t);
  if (tired) col = mix(vec3(dot(col, vec3(.3, .55, .15))), col, .28) * .78;
  if (white) col = mix(col, vec3(1., .96, .9), .82);
  if (clouds > 0. && kind != 4.) {
    vec2 w = floor(vec2(p.x, p.z / DZ - p.y) * 16.) / 16.; float k = fbm(w * .16 + vec2(time * .035, time * .012));
    float s = smoothstep(.52, .6, k); s = floor(s * 3. + .5) / 3.; col *= mix(vec3(1.), vec3(.84, .89, .97), s * clouds);
  }
  if (kind != 3. && dusk > 0.) { vec3 lit2 = col * min(glow, vec3(1.1)) * .85; col = dim(col) + lit2 * dusk; }
  if (kind != 4.) col += col * min(glow, vec3(1.1)) * .85 + glow * .035 * step(.12, max(col.r, max(col.g, col.b)));
  // where units can go, drawn into the ground itself
  if (marksOn > 0. && kind <= 1.) {
    vec2 q = vec2(p.x, p.z / DZ); vec2 tile = floor(q); vec4 m = texelFetch(marks, ivec2(tile), 0);
    if (m.a > 0. && tile.x >= 0. && tile.y >= 0. && tile.x < mapSize.x && tile.y < mapSize.y) {
      vec2 f = fract(q); vec2 e = min(f, 1. - f); float edge = min(e.x, e.y) * 32.;
      float sheen = smoothstep(.0, 1., 1. - abs(fract((q.x + q.y) * .16 - time * .32) - .5) * 5.);
      float al = edge < 1. ? .12 : edge < 2. ? .92 : edge < 3. ? .66 : .54 + .07 * sheen;
      float lum = dot(col, vec3(.3, .55, .15)); lum = lum < .42 ? lum : .42 + (lum - .42) * .45; col = mix(col, vec3(lum) * 1.12, (edge < 1. ? .25 : .72) * m.a); // the ground loses its own color first, or red on green turns to mud
      col = mix(col, m.rgb * (edge >= 1. && edge < 2. ? 1.25 : 1.) * (.72 + .85 * lum), al * m.a);
    }
  }
  if (gridOn > 0. && kind == 0.) { vec2 f = fract(vec2(p.x, p.z / DZ)) * 32.; if (f.x < 1. || f.y < 1.) col *= 1. - .13 * gridOn; }
  // whoever stands behind a tree or a wall shows through it
  if (ghosts > 0. && kind != 3.) {
    vec4 ha = texelFetch(h0, c, 0);
    if (ha.a > .5 && (texelFetch(hd, c, 0).r - d) * span > .5) {
      float hk = floor(ha.b * 16.), rim = 0.;
      for (int i = 0; i < 4; i++) { vec4 q = texelFetch(h0, clamp(c + off[i], ivec2(0), ivec2(res) - 1), 0); if (q.a < .5 || floor(q.b * 16.) < 2.5) rim = 1.; }
      vec3 gc = pick(floor(ha.r * 255. + .5), floor(ha.g * 8. - 4. + 3.5));
      col = hk < 2.5 ? mix(col, gc, .55) : rim > 0. ? mix(col, vec3(1., .97, .86), .8) : mix(col, gc, .62);
    }
  }
  o = vec4(col, 1.);
}`;

/** water: whatever lies under its surface is seen through it, and what stands behind it is mirrored */
export const WATER_FRAG = /* glsl */ `
${COMMON}
in vec2 vUv; out vec4 o;
uniform sampler2D lit, g0, gd, flow; uniform vec2 res, mapSize; uniform float DZ, near, far, time, waterY, ppt, waterOn, dusk;
uniform vec3 camPos, camRight, camUp, camFwd, wDeep, wMid, wShallow, wFoam, wGlint, sunTint; uniform vec2 halfSize;
vec3 where(vec2 uv, float d){ return camPos + camRight * (uv.x * 2. - 1.) * halfSize.x + camUp * (uv.y * 2. - 1.) * halfSize.y + camFwd * mix(near, far, d); }
void main(){
  ivec2 c = ivec2(gl_FragCoord.xy); vec4 col = texelFetch(lit, c, 0); float d = texelFetch(gd, c, 0).r;
  vec3 p = where(vUv, d);
  if (waterOn < .5 || p.y >= waterY || texelFetch(g0, c, 0).a < .5) { o = vec4(col.rgb, 1.); return; }
  float back = (waterY - p.y) / camFwd.y; vec3 s = p + camFwd * back;     // where the eye meets the surface
  float deep = waterY - p.y;
  vec2 q = vec2(s.x, s.z / DZ); vec2 px = floor(q * 32. + .01);
  vec4 fl = texture(flow, q / mapSize); vec2 dir = fl.rg * 2. - 1.; float shore = fl.b;   // shore: 0 at the bank, 1 in the middle
  float T = floor(time * 10.) / 10.;
  vec2 m = px - dir * T * 11.;
  // the bed, a little bent
  float bend = vn(m / vec2(6., 3.) + T * .8) - .5; ivec2 bc = clamp(c + ivec2(int(floor(bend * 4. + .5)), 0), ivec2(0), ivec2(res) - 1);
  vec3 bed = texelFetch(lit, bc, 0).rgb; if (where((vec2(bc) + .5) / res, texelFetch(gd, bc, 0).r).y > waterY) bed = col.rgb;
  float k = deep * 2.6 + (vn(px / 13.) - .5) * .16 + (h21(px) - .5) * .02;
  vec3 w = k < .30 ? wShallow : k < .62 ? mix(wShallow, wMid, .6) : k < .95 ? wMid : mix(wMid, wDeep, .7);
  vec3 r = mix(bed * wShallow * 1.5, w, k < .16 ? .45 : k < .34 ? .72 : .94);
  // mirror
  float hit = 0.; vec3 mir = vec3(0.); float sd = mix(near, far, d) + back; // depth of the surface point
  int wob = int(floor((vn(vec2(px.x / 9., px.y * .8 + T * 2.2)) - .5) * 5. + .5));
  for (int i = 1; i < 60; i++) {
    ivec2 e = c + ivec2(wob, i); if (e.y >= int(res.y) || e.x < 0 || e.x >= int(res.x)) break;
    float ed = mix(near, far, texelFetch(gd, e, 0).r); vec3 ep = where((vec2(e) + .5) / res, texelFetch(gd, e, 0).r);
    if (ep.y < waterY + .02) continue;
    float want = (ep.y - waterY) * ppt * camUp.y * 2.;
    if (abs(want - float(i)) < 2.6 && abs(ed - sd) < 1.1) { mir = texelFetch(lit, e, 0).rgb; hit = 1.; break; }
  }
  if (hit > 0.) r = mix(r, mir * mix(wMid, vec3(1.), .35) * 1.05, .5);
  // ripples: short level strokes that swell and fade, more of them where the noise lets the light through
  float calm = vn(px / vec2(34., 20.) + T * .06);
  for (int l = 0; l < 2; l++) {
    float fl2 = float(l); vec2 cs = l == 0 ? vec2(15., 5.) : vec2(11., 4.); vec2 g = floor(m) + vec2(fl2 * 7., fl2 * 3.); float rowN = floor(g.y / cs.y); g.x += h11(rowN + fl2 * 31.) * 40.;
    vec2 ce = floor(g / cs); vec2 f = g - ce * cs; float hsh = h21(ce + fl2 * 17.); float life = fract(hsh * 7. + time * (.16 + hsh * .1)); float len = floor(sin(life * 3.14159) * (3. + hsh * 8.)); float y0 = floor(hsh * 57.) - floor(floor(hsh * 57.) / cs.y) * cs.y;
    if (h21(ce + 5.) < (calm - .28) * 1.5 && f.y == y0 && abs(f.x - cs.x * .5) < len * .5 && k > .14) r = mix(r, wGlint, l == 0 ? .75 : .38);
    if (h21(ce + 9.) < .5 && f.y == mod(y0 + 2., cs.y) && abs(f.x - cs.x * .4) < len * .6 && k > .34) r = mix(r, wDeep, .30);
  }
  // foam that comes and goes along the bank, never one unbroken line
  float swell = sin(T * 1.5 + vn(px / 22.) * 7.) * .5 + .5, torn = vn(px / vec2(7., 5.) + vec2(T * .35, 0.));
  float edge = deep + (vn(px / vec2(5., 4.) + T * .25) - .5) * .05, wide = .012 + swell * .03 * smoothstep(.36, .7, torn);
  if (torn > .4 && edge < wide) r = mix(r, wFoam, torn > .52 ? .9 : .45); else if (edge > .075 + swell * .045 && edge < .09 + swell * .05 && vn(px / 6. + 3.) > .55) r = mix(r, wFoam, .4);
  // the near bank hides its own shallows, and stones have none: there the foam goes by what the water touches on the screen
  for (int i = 1; i < 3; i++) {
    float touch = 0.;
    for (int j = 0; j < 3; j++) { ivec2 e = c + (j == 0 ? ivec2(0, -i) : j == 1 ? ivec2(i, 0) : ivec2(-i, 0)); if (e.x < 0 || e.y < 0 || e.x >= int(res.x) || texelFetch(g0, e, 0).a < .5) continue; float ey = where((vec2(e) + .5) / res, texelFetch(gd, e, 0).r).y; if (ey >= waterY - .004 && ey < waterY + .16) touch = 1.; }
    if (touch > 0.) { if (i == 1 ? torn > .46 : torn > .6 && swell > .5) r = mix(r, wFoam, i == 1 ? .8 : .45); else if (i == 1) r = mix(r, wShallow, .5); break; }
  }
  o = vec4(r * mix(vec3(1.), sunTint, .6) * (1. - dusk * .7), 1.);
}`;

/** brightness that spills over, and the last touches */
export const BRIGHT_FRAG = /* glsl */ `
${COMMON}
in vec2 vUv; out vec4 o; uniform sampler2D src; uniform float cut;
void main(){ vec3 c = texture(src, vUv).rgb; float l = max(c.r, max(c.g, c.b)); o = vec4(c * smoothstep(cut, 1.05, l), 1.); }`;
export const BLUR_FRAG = /* glsl */ `
${COMMON}
in vec2 vUv; out vec4 o; uniform sampler2D src; uniform vec2 dir;
void main(){ vec3 c = texture(src, vUv).rgb * .227; c += (texture(src, vUv + dir * 1.38).rgb + texture(src, vUv - dir * 1.38).rgb) * .316; c += (texture(src, vUv + dir * 3.23).rgb + texture(src, vUv - dir * 3.23).rgb) * .0703; o = vec4(c, 1.); }`;
export const FINAL_FRAG = /* glsl */ `
${COMMON}
in vec2 vUv; out vec4 o; uniform sampler2D src, bloom; uniform vec2 res, view, shift; uniform float bloomK, vignette, fade, sat; uniform vec3 fadeTo, lift, gain; uniform float zoom;
void main(){
  // texels enlarged with edges one screen pixel wide, so any zoom stays crisp and even
  vec2 t = (vUv - .5) * view / zoom + res * .5 + shift; vec2 f = floor(t); vec2 r = t - f; vec2 k = clamp(r * zoom, 0., .5) + clamp((r - 1.) * zoom + .5, 0., .5);
  vec2 uv = (f + k) / res;
  vec3 c = texture(src, uv).rgb;
  c += texture(bloom, uv).rgb * bloomK;
  c = c * gain + lift * (1. - c); float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, sat);
  vec2 v = vUv - .5; c *= 1. - vignette * smoothstep(.28, .85, dot(v, v) * 2.);
  o = vec4(mix(c, fadeTo, fade), 1.);
}`;

/** what stands still and the people, each painted on their own, laid together by their depth */
export const MERGE_FRAG = /* glsl */ `
precision highp float; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; uniform sampler2D w0, w1, wd, f0, f1, fd;
void main(){
  ivec2 c = ivec2(gl_FragCoord.xy); float w = texelFetch(wd, c, 0).r, f = texelFetch(fd, c, 0).r; bool folk = f <= w && texelFetch(f0, c, 0).a > .5;
  if (folk) { o0 = texelFetch(f0, c, 0); o1 = texelFetch(f1, c, 0); } else { o0 = texelFetch(w0, c, 0); o1 = texelFetch(w1, c, 0); } gl_FragDepth = folk ? f : w;
}`;
