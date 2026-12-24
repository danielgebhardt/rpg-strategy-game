/** What the people in the portraits wear, from the shoulders to the foot of the picture. */
import { ramp, type Ramp } from './charfig';
import type { Build } from './figure';
import type { Look } from './look';
import { mix, type RGB } from './pixel';
import type { Line, Pen, Shape } from './portraitkit';

const LEATHER = 0x6a4830;
const LINEN = 0xe6dcc8;

export class Dress {
  private body: Shape;
  private c: Ramp;
  private trim: Ramp;
  private w: number;
  private p: Pen;
  private look: Look;
  private b: Build;
  constructor(p: Pen, look: Look, b: Build) {
    this.p = p;
    this.look = look;
    this.b = b;
    // the figures on the map differ more than a bust can
    this.w = (b.fem ? 0.87 : 1) * (0.5 + 0.5 * (b.bulk ?? 1)) * (b.tall && b.tall < 0.8 ? 0.86 : 1);
    this.c = ramp(look.clothes);
    this.trim = ramp(look.accent ?? mix(look.clothes, 0xf0e0b0, 0.5), 'metal');
    this.body = p.blob(this.at([2, 104, 4.5, 88, 11, 79.5, 24, 74.5, 36, 70, 42, 65.5, 58, 65.5, 65, 69.6, 77, 74, 87.5, 79.5, 93, 88, 95, 104]));
  }
  /** Broad people are broad on both sides of the neck. */
  private at(l: Line): Line {
    return l.map((v, i) => (i % 2 ? v : 50 + (v - 50) * (Math.abs(v - 50) < 12 ? 1 + (this.w - 1) * (Math.abs(v - 50) / 12) : this.w)));
  }
  private blob = (l: Line, sharp = false) => this.p.blob(this.at(l), sharp);
  private line = (l: Line, w: number | ((t: number) => number)) => this.p.stroke(this.at(l), w);
  private fold(l: Line, r: Ramp, t: number, w = 2, clip = this.body, a = 0.85) {
    this.p.flat(this.line(l, (u) => w * (1 - Math.abs(u - 0.4))), r[t], a, clip);
  }

  /** Whatever hangs behind the shoulders. */
  behind() {
    const { p, b } = this;
    if (b.quiver) {
      const q = ramp(LEATHER);
      for (const [x, y, c] of [[9, 57, 0xe8e0d0], [14, 54, this.look.accent ?? 0xb04a3a], [19, 56.6, 0xe8e0d0]] as const) {
        p.flat(p.stroke([x, y + 4, x + 8, 82], 1.5), 0x9a7448);
        p.fill(p.blob([x - 2.6, y - 3, x + 1.4, y - 5, x + 4.4, y + 7, x + 1.4, y + 8.4], true), ramp(c), { round: 1, edge: 0.7 });
        p.flat(p.stroke([x - 0.4, y - 3, x + 2.8, y + 7.6], 0.8), ramp(c)[1]);
      }
      p.fill(p.blob([8, 69, 22, 64, 30, 92, 16, 96], true), q, { round: 4 });
      p.fill(p.stroke([8.6, 70, 22, 65.4], 3.4), ramp(mix(LEATHER, 0xc89858, 0.4)), { round: 1 });
    }
    if (b.cape !== undefined) {
      const r = ramp(b.cape);
      const m = p.fill(this.blob([-6, 104, -2, 84, 8, 74.5, 26, 68.5, 40, 64, 60, 64, 76, 68.6, 92, 75, 101, 86, 104, 104]), r, { round: 6, t: 2.7 });
      for (const l of [[4, 80, 1, 92, 2, 100], [10, 78, 7, 90], [93, 80, 97, 92, 96, 100]]) this.fold(l, r, 1, 2, m);
    }
  }
  neck(skin: RGB, x0: number, x1: number) {
    const s = ramp(skin, 'skin');
    // a mail or steel collar holds it in
    const [top, foot] = this.b.torso === 'mail' || this.b.torso === 'plate' ? [Math.max(x0 + 1, 74), Math.max(x0 + 1, 74)] : [x0 + 1, x0 - 12];
    const m = this.p.fill(this.p.blob([x0, 92, top, 130, foot, 158, 84, 182, 108, 182, x1 + 16, 158, x1 + 1, 136, x1, 104]), s, { round: 0 });
    // the shadow of the chin, and the collarbones
    this.p.flat(this.p.blob([x0 - 4, 100, x0 + 1, 124, 82, 139, 104, 150, 124, 140, 122, 108]), s[2], 1, m);
    this.p.ink([x0 - 2, 160, 84, 164, 94, 161], 1.5, s[1], undefined, 0.8, m);
    this.p.ink([103, 161, 111, 163, 120, 159], 1.5, s[1], undefined, 0.8, m);
  }

  clothes(skin: RGB) {
    const { p, b, body, c } = this;
    const open = (l: Line, r: Ramp, edge = 0.7) => p.fill(this.blob(l), r, { round: 3, edge });
    if (b.torso === 'coat') {
      // a shirt, and a coat with turned-back collar buttoned to one side
      const shirt = ramp(LINEN);
      open([36, 71, 43, 67, 51, 74, 58.6, 67, 65, 71, 60, 104, 40, 104], shirt);
      p.flat(this.line([51.6, 74, 52.4, 90], 1.2), shirt[1], 0.7);
      const left = p.without(body, this.blob([37.6, 60, 37, 69, 45, 80, 52, 91, 60, 82, 64.6, 69, 61.6, 60, 50, 58]));
      p.fill(left, c, { round: 7 });
      this.sleeves(c, left);
      p.flat(this.line([52, 90, 51, 97], 1.4), c[0], 0.9, left);
      for (const y of [91.6]) p.fill(this.p.oval(47.4, y, 1.7, 1.7), this.trim, { round: 1 });
      open([39, 64, 35.4, 69, 31, 75.6, 38.6, 77.4, 37.4, 81.4, 52, 92.4, 45.4, 80, 40.4, 70.6], ramp(mix(this.look.clothes, 0xffffff, 0.1)), 0.9);
      open([60.6, 64, 65, 68.6, 70, 74.6, 63.8, 76.8, 65.4, 80.4, 52.4, 92.4, 59, 80, 62, 70], ramp(mix(this.look.clothes, 0x100820, 0.12)), 0.9);
      p.flat(this.line([32.6, 75.4, 39.6, 76.4, 38.8, 81, 50.6, 90.6], 0.9), this.trim[3], 0.85);
      p.flat(this.line([69, 74.4, 64.8, 75.8, 66, 80, 54.4, 90], 0.9), this.trim[2], 0.85);
    } else if (b.torso === 'tunic') {
      p.fill(p.without(body, this.blob([39.6, 60, 40, 69, 46, 75.6, 51.8, 84, 57.4, 75, 61.4, 69, 60, 60])), c, { round: 7 });
      this.sleeves(c);
      const hem = ramp(mix(this.look.clothes, 0x201020, 0.3));
      p.fill(this.line([38.6, 67, 41, 73, 47, 77.6, 51.8, 86], 3), hem, { round: 1 });
      p.fill(this.line([62.6, 67, 60.6, 73, 56.4, 77.6, 52.4, 86], 3), hem, { round: 1, t: 2 });
      for (const y of [77.6, 81.4]) p.flat(this.line([48 + (y - 77) * 0.4, y, 55.6 - (y - 77) * 0.4, y + 1.4], 1), 0xe0d0b0);
      p.flat(this.line([52, 85, 52.4, 96], 1), c[1], 0.8);
    } else if (b.torso === 'robe') {
      p.fill(p.without(body, this.blob([40, 60, 40, 68, 50.4, 78, 60.6, 68, 60, 60])), c, { round: 7 });
      this.sleeves(c);
      // a hood lying on the shoulders
      const hood = ramp(mix(this.look.clothes, 0x201020, 0.14));
      p.fill(this.blob([39.6, 63, 31, 67, 22, 74, 26, 81, 39, 85, 51.6, 91, 48.6, 81, 42.4, 73]), hood, { round: 4 });
      p.fill(this.blob([61, 63, 68.6, 67, 78, 73.6, 75, 80, 64, 84.6, 51.6, 91, 54.6, 80.6, 60, 73]), hood, { round: 4, t: 2.6 });
      this.fold([30, 71, 36, 77, 45, 82], hood, 1, 1.6);
      this.fold([71, 71, 66, 77, 58, 82], hood, 1, 1.6);
    } else if (b.torso === 'mail' || b.torso === 'plate') {
      const steel = ramp(b.plates ?? 0x98a2b0, 'metal');
      if (b.torso === 'mail') {
        const iron = ramp(mix(b.plates ?? 0x98a2b0, 0x505868, 0.4), 'metal');
        p.fill(body, iron, { round: 7 });
        this.rings(iron);
        this.collar(ramp(mix(this.look.clothes, 0x201828, 0.2)));
      } else {
        p.fill(body, steel, { round: 8 });
        const chest = p.fill(this.blob([24, 78, 38, 74, 52, 77, 66, 74, 77, 77.6, 79, 104, 22, 104]), steel, { round: 9 });
        p.flat(this.blob([53.6, 77, 60, 76, 60, 104, 54.4, 104]), steel[2], 0.8, chest);
        p.flat(this.line([53, 77.4, 53.8, 100], 1.1), steel[5], 0.8, chest);
        p.flat(this.line([30, 82, 28.6, 90, 29, 98], 2), steel[5], 0.75, chest);
        for (const [a, d] of [[4, 0], [0, 1]]) p.fill(this.blob([37.4 - a, 64 + a, 45, 70 + a * 1.4, 53, 71.6 + a * 1.5, 60, 69.4 + a * 1.4, 62.6 + a, 63 + a, 66 + a, 69 + a, 60, 76 + a, 52, 78 + a, 43, 76.6 + a, 34 - a, 70 + a]), steel, { round: 2, t: 3 - d * 0 });
        p.flat(this.line([36.4, 69.6, 44, 74.8, 53, 76.2, 61, 73.8, 64.6, 68.6], 0.9), this.trim[4], 0.9);
      }
    } else if (b.torso === 'leathers') {
      const bare = b.bare;
      const sk = ramp(skin, 'skin');
      p.fill(p.without(body, this.blob([39, 60, 39.6, 69, 46, 76, 51.8, 82, 57.4, 75.4, 61.6, 69, 60, 60])), bare ? sk : ramp(mix(this.look.clothes, LINEN, 0.45)), { round: 7,  });
      if (bare) {
        p.flat(this.line([14, 86, 17, 92, 17, 100], 1.4), sk[1], 0.7, body);
        p.flat(this.line([86, 86, 84, 92, 84, 100], 1.4), sk[1], 0.7, body);
      } else this.sleeves(ramp(mix(this.look.clothes, LINEN, 0.45)));
      const vest = this.blob([20, 104, 21, 90, 22, 77, 30, 72, 39, 69, 45, 77.6, 52, 85, 57.6, 77.6, 62.4, 69, 71, 72.4, 77.6, 77, 79, 90, 80, 104]);
      p.fill(vest, c, { round: 5 });
      p.flat(this.line([24.6, 100, 25, 88, 26.4, 78.6, 38, 73, 45, 81.4, 51, 88], 0.9), c[1], 0.7, vest);
      p.flat(this.line([76, 100, 75, 88, 74, 78.6, 63, 73, 58, 81, 53.6, 88], 0.9), c[1], 0.7, vest);
      p.flat(this.line([52.2, 85, 52.6, 100], 1.2), c[0], 0.9, vest);
      for (const y of [87.6, 92]) for (const s of [-1, 1]) p.flat(this.line([52.4 - 3.4 * s, y, 52.4 + 3.2 * s, y + 2.6], 1), 0xd8c49a, 0.95);
    } else if (b.torso === 'gown') {
      p.fill(p.without(body, this.blob([38, 58, 35.6, 69, 38, 76.6, 51, 80.6, 62.6, 76.6, 65, 69, 62, 58])), c, { round: 7 });
      this.sleeves(c);
      p.fill(this.line([35.6, 68, 37.6, 76.4, 51, 80.8, 63.2, 76.4, 65, 68], 2.6), ramp(this.look.accent ? mix(this.look.accent, this.look.clothes, 0.3) : mix(this.look.clothes, LINEN, 0.6)), { round: 1 });
      this.fold([32, 84, 34, 92, 33, 100], c, 1, 1.8);
      this.fold([68, 84, 66, 92, 67, 100], c, 1, 1.8);
      p.flat(this.line([51.4, 82, 51.8, 100], 1), c[1], 0.8);
    }
    this.over();
  }
  /** Mail: rows of little arcs. */
  private rings(r: Ramp) {
    const d: string[] = [];
    for (let j = 0; j < 9; j++) for (let i = 0; i < 27; i++) d.push(`M${i * 8 - 8 + (j % 2) * 4} ${148 + j * 6.4}q4 5.6 8 0l0 1.4q-4 5 -8 0Z`);
    this.p.flat({ d: d.join(''), thin: 1 }, r[1], 0.85, this.body);
  }
  private collar(r: Ramp) {
    const { p } = this;
    p.fill(this.blob([37.4, 61, 36, 70, 44, 76.4, 53, 77.6, 61.6, 74.6, 64.6, 68.6, 61.6, 60, 60, 66.6, 53, 70, 45, 69, 40, 66]), r, { round: 2 });
    p.flat(this.line([38.6, 65.6, 45, 70.6, 53, 71.8, 61, 68.4], 0.9), r[5], 0.6);
  }
  private sleeves(r: Ramp, clip = this.body) {
    this.fold([15, 85, 18.4, 92, 18, 101], r, 0, 1.8, clip);
    this.fold([85, 84.6, 82.4, 92, 83, 101], r, 0, 1.8, clip);
    this.fold([11, 84, 9, 91, 9.6, 98], r, 2, 2.4, clip, 0.7);
    this.fold([20, 80, 27, 84, 30, 90], r, 2, 2.2, clip, 0.7);
    this.fold([79, 79.4, 73, 84, 71, 91], r, 2, 2.2, clip, 0.8);
    this.fold([13, 82, 20, 78, 27, 76.6], r, 4, 1.8, clip, 0.6);
  }

  /** What goes over it: apron, tabard, straps, cape, shoulder plates, scarf. */
  private over() {
    const { p, b } = this;
    if (b.apron !== undefined) {
      const r = ramp(b.apron);
      for (const l of [[30, 74.6, 34, 86], [73, 74.6, 68, 86]]) p.fill(this.line(l, 4.2), r, { round: 2 });
      const m = p.fill(this.blob([32.4, 83.6, 52, 85.4, 70, 83.4, 72, 104, 30, 104], true), r, { round: 4 });
      p.flat(this.line([33, 86, 52, 87.8, 69.4, 85.8], 0.9), r[1], 0.7, m);
    }
    if (b.tabard !== undefined) {
      const r = ramp(b.tabard);
      const high = b.torso === 'plate' ? 5 : 0;
      const m = p.fill(this.blob([31, 71.6 + high * 0.6, 38, 71 + high, 45, 77.4 + high, 53, 79 + high, 61, 76 + high, 65.6, 70 + high, 72.4, 71.8 + high * 0.6, 73, 104, 30, 104]), r, { round: 5 });
      p.flat(this.line([33, 74 + high * 0.6, 32.6, 100], 1), this.trim[3], 0.9, m);
      p.flat(this.line([70.6, 74 + high * 0.6, 71, 100], 1), this.trim[2], 0.9, m);
      if (b.torso === 'robe') p.flat(this.line([52, 80, 52.4, 100], 1.1), r[1], 0.9, m);
      else if (!b.plain) {
        p.flat(this.line([52.6, 84.6, 52.8, 100], 2.6), this.trim[4], 1, m);
        p.flat(this.line([47, 90.6, 58.4, 90.6], 2.6), this.trim[3], 1, m);
      }
    }
    if (b.quiver || b.bag !== undefined) {
      const r = ramp(b.bag ?? LEATHER);
      p.fill(this.line(b.quiver ? [21, 75.4, 38, 84, 57, 97] : [75, 74.8, 60, 86, 42, 98], 4.2), r, { round: 2 });
      const [x, y] = b.quiver ? [40, 85.2] : [58, 87.4];
      p.fill(this.p.blob([x - 3, y - 2.6, x + 2.8, y - 2.6, x + 2.8, y + 3, x - 3, y + 3], true), this.trim, { round: 1 });
      p.flat(this.p.oval(x, y + 0.2, 1.1, 1.1), r[0]);
    }
    if (b.cape !== undefined) {
      const r = ramp(b.cape);
      const near = p.fill(this.blob([39.6, 65.6, 30, 69, 12, 75.6, 1, 84, -4, 104, 13, 104, 17, 90, 27, 80.6, 40.4, 73]), r, { round: 5 });
      const far = p.fill(this.blob([61, 65.6, 70, 69, 86, 75, 97, 83, 102, 104, 88, 104, 85.4, 90, 76, 80, 62.6, 72.6]), r, { round: 5, t: 2.7 });
      for (const l of [[31, 72, 17, 80, 8, 96], [36, 72.6, 24, 79.6, 14, 90, 11, 100], [20, 75.4, 6, 85, 2, 98]]) this.fold(l, r, 1, 2, near);
      for (const l of [[69, 71.6, 83, 79, 91, 92], [78, 74, 91, 83, 97, 97]]) this.fold(l, r, 1, 2, far);
      this.fold([28, 71.6, 13, 78, 4, 89], r, 4, 1.6, near, 0.6);
      if (b.scarf === undefined) {
        p.fill(this.line([39, 72.6, 51, 78.4, 63, 72], 1.8), this.trim, { round: 1 });
        for (const x of [38, 63.6]) p.fill(this.p.oval(50 + (x - 50) * this.w, 71.6, 3, 3), this.trim, { round: 2 });
      }
    }
    if (b.chain !== undefined) {
      const g = ramp(b.chain, 'metal');
      const at = (u: number): [number, number] => [50 + (u - 0.5) * 37 * this.w, 71 + (1 - (u * 2 - 1) ** 2) * 16];
      for (let i = 0; i <= 14; i++) p.fill(p.oval(...at(i / 14), i % 2 ? 2 : 2.9, i % 2 ? 1.6 : 2.3), g, { round: 1, t: i % 2 ? 2.4 : 3.2 });
      p.fill(p.oval(50, 90.4, 4.8, 4.8), g, { round: 2, t: 3.2 });
      p.flat(p.oval(50, 90.4, 2.2, 2.2), g[1], 0.8);
    }
    if (b.dusty) for (let i = 0; i < 26; i++) p.flat(p.oval(14 + ((i * 41) % 73), 77 + ((i * 29) % 18), 0.5 + (i % 3) * 0.25, 0.6), 0xe8e4d8, 0.65, this.body);
    if (b.plates !== undefined && b.torso !== 'mail') this.shoulders(ramp(b.plates, b.torso === 'leathers' ? 'cloth' : 'metal'));
    else if (b.torso === 'mail') this.shoulders(ramp(b.plates ?? 0x98a2b0, 'metal'), true);
    if (b.scarf !== undefined) {
      const r = ramp(b.scarf);
      p.fill(this.blob([34, 76, 41, 78, 43.6, 88, 41, 99, 33.4, 97.6, 35, 87]), r, { round: 3, t: 2.7 });
      this.fold([38, 79, 39.6, 88, 37.6, 96], r, 1, 1.4);
      const m = p.fill(this.blob([36.4, 59.6, 32.4, 66, 33, 74, 42, 79.6, 53, 80.6, 62.6, 76.6, 67, 69, 63.4, 60.6, 58, 66, 50, 67.6, 42, 65.4]), r, { round: 4 });
      this.fold([35.6, 65, 42, 71.4, 52, 72.8, 63.6, 67], r, 1, 1.8, m);
      this.fold([35.6, 71, 43, 76, 53, 76.6], r, 1, 1.4, m);
      this.fold([37, 63.6, 44, 69, 53, 70], r, 4, 1.3, m, 0.7);
    }
  }
  /** Three plates over each shoulder, the top one last. */
  private shoulders(r: Ramp, small = false) {
    const { p } = this;
    const k = small ? 0.82 : 1;
    for (const [side, t] of [[1, 2.7], [-1, 3]] as const) {
      const cx = 50 + side * Math.min(35.5, 35.5 * this.w);
      const put = (l: Line, dy: number) => l.map((v, i) => (i % 2 ? 73 + (v + dy) * k : cx - side * v * k * (side > 0 ? 0.86 : 1)));
      for (const dy of small ? [9] : [13, 6.6]) {
        const m = p.fill(p.blob(put([-13.6, 13, -13.4, 5, -4, 2, 8, 2.4, 12.6, 6, 11.4, 11, 2, 15, -7, 16], dy)), r, { round: 3, t });
        p.flat(p.stroke(put([-12, 13.6, -4, 14, 4, 12.6, 11, 9.4], dy), 1), r[5], 0.55, m);
      }
      const m = p.fill(p.blob(put([-14.6, 14.6, -14, 7, -9, 1.4, -1, -1.4, 8, -0.6, 13.6, 4, 14, 9, 8, 12.4, -1, 15, -9, 17], 0)), r, { round: 5, t });
      p.flat(p.stroke(put([-13.6, 14, -5, 14, 4, 11.6, 13, 7.6], 0), 1), r[5], 0.7, m);
      p.flat(p.stroke(put([-13.4, 12.4, -5, 12.6, 4, 10.2, 12.6, 6.2], 0), 0.9), r[1], 0.6, m);
      p.flat(p.stroke(put(side < 0 ? [-9, 5, -4, 2, 2, 1.4] : [8, 3, 4, 1.4, -1, 1.6], 0), 1.8), r[5], 0.9, m);
      p.fill(p.oval(...(put([8.6, 5], 0) as [number, number]), 1.3, 1.3), r, { round: 1, t: 4 });
    }
  }
}
