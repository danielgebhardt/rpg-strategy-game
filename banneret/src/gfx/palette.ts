/**
 * Every colour in the game is a tone on a ramp. A ramp has six tones: 0 outline, 1 deep shade, 2 shade, 3 lit, 4 bright, 5 glint.
 * Models only say which ramp they are made of; light moves a pixel up and down its ramp, so nothing can ever come out muddy.
 */
import * as THREE from 'three';

const R = {
  grass: '#17363a #22564b #36794c #62a24e #92c25a #cbe078',
  grassdry: '#2f3a34 #4a5a3e #6d7a45 #9aa352 #c0bf66 #e2db8c',
  leaf: '#10292f #17433f #246147 #3f8549 #6cab4c #aed05c',
  leafblue: '#0f2433 #163c48 #205a55 #38795c #62a064 #a0c878',
  pine: '#0d212c #13363d #1c4f4a #2d6c50 #4d8f57 #86b866',
  autumn: '#3a1c2a #6b2b2f #a04532 #cf6c35 #eb9d45 #f9d070',
  blossom: '#4a2747 #7d3f62 #b2617f #dc8fa1 #f3bcc0 #fde4dc',
  bark: '#20161f #3a2630 #573a38 #7a5445 #a07756 #c8a374',
  dirt: '#3a2a35 #5e4444 #866451 #b38f69 #cfb084 #e8d2a6',
  sand: '#4d3a44 #7a5f5a #a98a70 #d6b98d #ebd6a8 #f8edcb',
  mud: '#221d28 #3a3036 #54463f #735f4d #927c60 #b39f7c',
  rock: '#23222f #3c3b4c #5a586a #827f8a #aaa7a8 #d6d3ca',
  rockwarm: '#2b2433 #4a3f52 #6f6070 #a08b86 #cbb6a0 #eddfc4',
  stone: '#262534 #434458 #66687c #9193a0 #bbbdc0 #e6e5dc',
  stonewarm: '#2c2430 #4c3f4a #73615f #a18d7c #c9b699 #ebdcbc',
  brick: '#2c1a26 #4f2a33 #7b4040 #a75f51 #c98468 #e6b08c',
  plaster: '#463a48 #75636a #a9958d #dccdb4 #f1e6cd #fffaea',
  timber: '#1f151d #38242a #543632 #74503f #966e50 #bb9468',
  wood: '#2a1b22 #4a2f30 #6e483a #96684a #bb8b5e #ddb47f',
  thatch: '#33252c #5c4236 #8a673f #b98f4c #dab765 #f3dd92',
  roofred: '#331726 #5e2435 #913a3e #c05a49 #dd8359 #f3b57e',
  roofblue: '#171c36 #26345c #3a5485 #5a7daa #86a8c6 #bdd4de',
  roofgreen: '#14282e #1f4745 #31695a #529070 #82b48a #bdd8ae',
  slate: '#1d1f31 #32364f #4d5470 #717b93 #9ca6b4 #cbd2d4',
  snow: '#3c4668 #6277a4 #8ba5cb #b9cfe4 #d9e7ee #f4fafa',
  iron: '#1a1a2a #33364c #565c76 #868fa4 #b9c2cc #eff3f2',
  steel: '#1d2038 #3b4466 #64749a #97abc6 #cbdce6 #ffffff',
  gold: '#3a1f26 #6e3f2c #a8702f #dca43c #f5d164 #fff5b8',
  bronze: '#2b1a24 #54342f #855637 #b57f47 #dbac68 #f6dba0',
  skin: '#4a2430 #8f4f4a #c98067 #eeb48e #fbd5b0 #ffeed6',
  skintan: '#3c1e28 #74403c #a96a4f #d29a70 #e9bf93 #f9dfbd',
  skindark: '#22131d #46282c #6d4139 #966150 #b98469 #dcae8e',
  cloth: '#2a2438 #4d4560 #7d7690 #b3aebc #d9d6d9 #f7f5ee',
  linen: '#3b2f38 #6a5852 #9c8772 #cbb898 #e5d8b9 #f8f1da',
  leather: '#241820 #432b2c #684436 #916546 #b78a5f #d9b486',
  black: '#0d0c16 #1a1a2a #2b2c41 #42455e #62687f #8f96a4',
  white: '#5a5a78 #9090aa #c4c6d4 #eeeef0 #ffffff #ffffff',
  hairblond: '#4b2a2a #8a5530 #c08a3c #e6bd59 #f7de88 #fff6c8',
  hairbrown: '#22141c #40262a #643d35 #8c5c44 #b28059 #d7ab7c',
  hairred: '#331220 #64202b #9c3630 #cf5b3a #ec8a4e #fbc07c',
  hairblack: '#11101d #1f1f33 #323550 #4d5575 #7681a0 #a9b6c9',
  hairblue: '#151a40 #23346e #35569e #5084c8 #7fb2e2 #bbe0f6',
  hairgreen: '#12282f #1c4b48 #2b7360 #4a9c75 #7dc18d #bfe0ad',
  hairsilver: '#2c2c46 #54587a #858bab #b7bfd2 #dde3ea #ffffff',
  hairpink: '#45203f #7f3a60 #b85f82 #e08fa4 #f5bdc4 #ffe4e2',
  hairviolet: '#231538 #40276a #623f96 #8963bb #b190d8 #dac3f0',
  red: '#2f0f22 #5e182e #952a35 #c9443d #e8735a #f8b08a',
  crimson: '#270c20 #4c1330 #7a1f3a #a93345 #cf5a5c #ee9a88',
  blue: '#12163a #1d2c66 #2c4b98 #4474c6 #6fa3e2 #aed3f5',
  navy: '#0e1028 #181f48 #26346c #3c5290 #5f79b3 #93aed3',
  teal: '#0f2434 #154454 #1f6a72 #37948f #66bba9 #a8dfc6',
  green: '#10262a #18463e #26694c #429059 #74b567 #b6d986',
  olive: '#1f2228 #383d34 #565d3e #7b824b #a3a863 #cdcf8e',
  violet: '#1d1236 #362163 #55388f #7a5ab6 #a486d5 #d3bdf0',
  yellow: '#40242a #7a4a2e #b98234 #e8b844 #fadb70 #fff5b5',
  orange: '#361824 #6c2c2c #a94d2e #dd7c35 #f5ab54 #fdd993',
  mage: '#1b1430 #33245a #523d86 #7760ae #a08ccc #cfc2ea',
  fire: '#5a1420 #a62a20 #e25a26 #fb9a38 #ffd366 #fffbd0',
  ice: '#1d3a6b #2f6aa6 #4fa3d0 #8fd3ea #c9f1f6 #ffffff',
  magic: '#2a1b6b #4b39b0 #7c6be0 #aaa2f6 #d6d3ff #ffffff',
  light: '#7a5a30 #b98f45 #e8c766 #fbe797 #fffacb #ffffff',
  dark: '#0a0614 #1c0f33 #361b57 #5a2f82 #8a55b0 #c496dd',
  glow: '#7a3a20 #c4622c #f09a3e #ffcc66 #ffeaa6 #ffffff',
  blood: '#1f0710 #3d0d1c #6b1525 #96222c #bf4040 #dd7a6c',
  hide: '#201822 #3a2c33 #594548 #7e665f #a58b7b #cbb49c',
  horsebay: '#1c1119 #361f24 #57332f #7c4d3d #a26f51 #c99a72',
  horsewhite: '#383650 #696a88 #9ea1b6 #d2d4d9 #f0f0ec #ffffff',
  horseblack: '#0e0d18 #1c1c2c #2e3044 #484c62 #6d7387 #9ca3b0',
  scale: '#1a1430 #302550 #4c3b76 #70599c #9b80bd #cbb1de',
  scalered: '#2a0e1e #541a2d #86303a #b54e45 #da7c5c #f5b487',
  scalegreen: '#10232a #1b4340 #2d6852 #4b9063 #7eb577 #bcd896',
  marble: '#3a3a52 #686a84 #9b9db0 #cdccd0 #ecebe6 #ffffff',
  carpet: '#2a0c22 #52132f #85203b #b33844 #d4605a #ef9b80',
  floor: '#24222f #3e3b48 #5b5661 #7d7678 #a09890 #c5bcac',
  floorwarm: '#2a2028 #483840 #6b5554 #927868 #b69b82 #d8c1a0',
  hedge: '#0f2429 #173d38 #235841 #397748 #5f9a4f #98c063',
} as const;

export type Ramp = keyof typeof R;
export const RAMPS = Object.keys(R) as Ramp[];
export const TONES = 6;
const index = new Map(RAMPS.map((n, i) => [n, i]));
export const row = (n: Ramp) => index.get(n)!;
export const tones = (n: Ramp) => R[n].split(' ');
/** one tone as a CSS colour */
export const tone = (n: Ramp, t: number) => tones(n)[t]!;

/** all ramps as one little picture, six wide, for the shaders */
export function rampTexture(): THREE.DataTexture {
  const data = new Uint8Array(TONES * RAMPS.length * 4);
  RAMPS.forEach((n, y) =>
    tones(n).forEach((hex, x) => {
      const v = parseInt(hex.slice(1), 16);
      data.set([v >> 16, (v >> 8) & 255, v & 255, 255], (y * TONES + x) * 4);
    }),
  );
  const t = new THREE.DataTexture(data, TONES, RAMPS.length, THREE.RGBAFormat);
  t.needsUpdate = true;
  return t;
}
