/** Neck, shoulders and clothes, from the same words that dress the figures on the map. */
import type { Look } from '../../figure/body.ts';
import { brush, curve, oval, shape, type Pen, type Pt } from './pen.ts';

export function dress(p: Pen, L: Look, female: boolean, thick = 0) {
  const b = ((L.broad ?? 1) - 1) * 26 + (female ? -5 : 2) + (L.armor === 3 ? 4 : 0), A = L.armor ?? 0, met = L.metal ?? 'steel', sk = L.skin, l = -b, r = b * 0.7, robe = L.skirt === 'robe';
  const folds = (list: string[], ramp = L.main, t = 1) => list.forEach((q) => p.line(shape(q, true), ramp, t, 1));
  // a cape falls from the shoulders behind everything
  if (L.cape) p.form(shape(`${40 + l},112 ${20 + l},122 ${10 + l},142 ${4 + l},166 ${150 + r},166 ${142 + r},140 ${130 + r},120 110,110`), L.cape, { t: 2, sh: [4, 3], line: 1 });
  // neck
  const nk = (female ? 0 : 1) + thick; p.form(shape(`${64 - nk * 3},88 ${63 - nk * 3.5},104 ${58 - nk * 4},113 ${60},124 ${98},124 ${97 + nk * 3},112 ${91.5 + nk * 3},104 ${91 + nk * 2},92`), sk, { sh: [3, 0], line: 1 });
  p.inside(shape('56,86 102,86 102,126 56,126'), () => p.fill(shape(`${62 - nk * 4},92 74,102 88,108 ${96 + nk * 3},100 ${95 + nk * 4},113 86,117 74,114 66,108`), sk, 2));
  // trunk and near arm
  const trunk = shape(`${61 - nk * 3},112 ${46 + l * 0.5},117 ${30 + l},124 ${22 + l},138 ${17 + l},166 ${138 + r},166 ${134 + r},140 ${127 + r},125 ${112 + r * 0.5},117 ${96 + nk * 3},111.6 88,121 78,125 69,121`);
  if (L.bare) {
    p.form(trunk, sk, { sh: [4, 3], li: [6, 6], line: 1.1 });
    p.inside(trunk, () => { p.fill(brush([[52 + l * 0.4, 150], [66, 156.6], [82, 152.6], [86, 152.6], [102, 156], [117 + r * 0.4, 149]], (k) => 0.6 + 2 * Math.sin(k * 3.14)), sk, 2); folds([`84,126 85,140 84,156`, `62,121 74,126 82,125`, `108,119 98,125 90,125`, `${36 + l},140 ${39 + l},154 ${37 + l},164`], sk, 1); });
    if (L.fur) { const f: Pt[] = [[24 + l, 128], [44 + l * 0.5, 118], [66, 132], [92, 150], [118, 166]]; p.fill(brush(f, () => 8.6), L.fur, 0); p.fill(brush(f, () => 7.4), L.fur, 2); for (let i = 0; i < 22; i++) { const k = i / 21, x = 24 + l + k * (94 - l), y = 128 - Math.sin(k * 1.9) * 9 + k * k * 48; p.fill(brush([[x - 3, y - 4 + (i % 3) * 3], [x + 1, y + 3 + (i % 3) * 3]], (q) => 1.8 * (1 - q)), L.fur, 3 + (i % 2)); } }
    else { const s: Pt[] = [[44 + l * 0.4, 117], [66, 134], [92, 152], [112, 168]]; p.fill(brush(s, () => 4.4), 'leather', 0); p.fill(brush(s, () => 3.3), 'leather', 3); p.form(oval(76, 141, 4.4, 4.4), 'bronze', { sh: [1.2, 1.2] }); }
  } else {
    p.form(trunk, L.main, { sh: [5, 3], li: [8, 7], line: 1.1 });
    p.inside(trunk, () => folds([`${38 + l},130 ${40 + l},146 ${37 + l},162`, `${46 + l * 0.6},124 ${52 + l * 0.5},140 ${50 + l * 0.5},160`, `${118 + r * 0.6},124 ${115 + r * 0.6},140 ${119 + r * 0.6},162`]));
    if (robe || L.skirt === 'coat') { // open collar with a facing in the second colour
      p.form(shape(`${60 - nk * 3},111.6 68,121 79,133 86,150 90,166! 72,166 66,146 56,128 52,116`), L.second, { sh: [2.4, 2], line: 1 }); p.form(shape(`${97 + nk * 3},111 92,121 87,134 86,150! 88,166 100,166 100,146 105,128 104,115`), L.second, { sh: [3, 2], line: 1 });
      p.form(shape(`${64},113 72,120 81,127 88,121 95,112.6 91,132 86,148! 78,132 70,122`), robe ? 'linen' : 'cloth', { sh: [2, 2], line: 0.9 }); p.line(shape(`${57 - nk * 2},114 66,126 78,141 84,164`, true), L.trim, 3, 1.4); p.line(shape(`${101 + nk * 2},113 96,126 89,142 90,164`, true), L.trim, 3, 1.4);
    } else if (A < 2) { p.form(shape(`${60 - nk * 3},112 68,120 80,126 90,121 ${98 + nk * 3},111.4 100,117 91,128 80,133 66,127 56,117`), L.second, { sh: [2, 2], line: 1 }); p.line(shape('80,132 81,146 80,166', true), L.main, 0, 1); for (const y of [142, 153]) { p.form(oval(80.6, y, 2, 2), L.trim, { sh: [0.6, 0.6], line: 0.8 }); } }
  }
  if (A >= 1 && !L.bare) { // a breastplate, more of it the heavier the armor
    const leather = met === 'leather', bp = shape(A >= 2 ? `${50 + l * 0.3},124 62,120 79,131 97,120 ${113 + r * 0.3},123 ${117 + r * 0.3},142 113,166 53,166 ${47 + l * 0.3},142` : '58,129 68,126 80,134 94,126 107,128 111,146 107,166 58,166 54,146');
    p.form(bp, met, { sh: [6, 4], li: [9, 6], line: 1.1 }); p.inside(bp, () => { p.line(shape('82,132 85,148 84,166', true), met, 1, 1.1); if (!leather) { p.fill(brush([[60, 134], [58, 146], [61, 160]], (k) => 2.6 * Math.sin(k * 3.14) + 0.1), met, 5); p.fill(brush([[95, 134], [98, 146], [96, 158]], (k) => 1.6 * Math.sin(k * 3.14) + 0.1), met, 4); } else for (const x of [66, 74, 94, 102]) p.line(shape(`${x},132 ${x + 1},166`, true), met, 2, 0.9); });
    p.line(shape(A >= 2 ? `${52 + l * 0.3},126 63,122.6 79,133.4 96,122.6 ${111 + r * 0.3},125` : '59,131 69,128 80,136 93,128 106,130', true), L.trim, 0, 3); p.line(shape(A >= 2 ? `${52 + l * 0.3},126 63,122.6 79,133.4 96,122.6 ${111 + r * 0.3},125` : '59,131 69,128 80,136 93,128 106,130', true), L.trim, 3, 1.8);
    if (A >= 2) { const g = shape(`${61 - nk * 3},106 ${57 - nk * 3},116 70,126 82,129 95,123 ${102 + nk * 3},114 ${97 + nk * 3},105 92,114 82,118 70,114`); p.form(g, met, { sh: [3, 2.4], li: [2, 2], line: 1.1 }); }
    const pad = (x: number, y: number, w: number, h: number, near: boolean) => { for (const [dy, k] of A >= 3 ? [[h * 0.72, 0.9], [h * 0.36, 0.97], [0, 1]] as const : A === 2 ? [[h * 0.5, 0.92], [0, 1]] as const : [[0, 1]] as const) { const s = near ? curve([[x - w * k, y + dy + h * 0.5], [x - w * 0.72 * k, y + dy - h * 0.42], [x + w * 0.1, y + dy - h * 0.72], [x + w * 0.86 * k, y + dy - h * 0.2], [x + w * 0.7 * k, y + dy + h * 0.56], [x - w * 0.2, y + dy + h * 0.42]]) : curve([[x + w * k, y + dy + h * 0.5], [x + w * 0.72 * k, y + dy - h * 0.42], [x - w * 0.1, y + dy - h * 0.66], [x - w * 0.8 * k, y + dy - h * 0.1], [x - w * 0.6 * k, y + dy + h * 0.5], [x + w * 0.2, y + dy + h * 0.42]]); p.form(s, met, { sh: [3.4, 3], li: [3, 3], line: 1.1 }); p.inside(s, () => { if (near && !leather) p.fill(oval(x - w * 0.3, y + dy - h * 0.2, w * 0.26, h * 0.15, -0.5), met, 5); }); p.line(near ? curve([[x - w * 0.98 * k, y + dy + h * 0.42], [x - w * 0.2, y + dy + h * 0.32], [x + w * 0.68 * k, y + dy + h * 0.46]], [], true) : curve([[x + w * 0.98 * k, y + dy + h * 0.42], [x + w * 0.2, y + dy + h * 0.32], [x - w * 0.56 * k, y + dy + h * 0.4]], [], true), L.trim, 3, 1.5); } };
    if (A >= 2) pad(120 + r, 130, 14 + A * 1.6, 13 + A * 1.6, false);
    pad((A === 1 ? 38 : 34) + l, A === 1 ? 128 : 130, 13 + A * 2.6, 11 + A * 2.4, true);
  }
  if (L.quiver) { p.fill(brush([[42 + l * 0.4, 118], [66, 138], [96, 166]], () => 4), 'leather', 0); p.fill(brush([[42 + l * 0.4, 118], [66, 138], [96, 166]], () => 3), 'leather', 3); }
  if (L.cape) { // it comes over the shoulders and is held at the throat
    const c = L.cape; p.form(shape(`${59 - nk * 3},110 ${42 + l * 0.6},114 ${24 + l},124 ${15 + l},142 ${11 + l},166 ${27 + l},166 ${36 + l},142 ${50 + l * 0.4},128 70,125 78,127 70,119`), c, { sh: [4, 3], li: [5, 5], line: 1.1 }); p.form(shape(`${100 + nk * 3},109.6 ${114 + r * 0.6},114 ${130 + r},124 ${137 + r},142 ${141 + r},166 ${130 + r},166 ${124 + r},142 ${110 + r * 0.5},127 96,124 88,127 93,119`), c, { sh: [4, 3], line: 1.1 });
    folds([`${44 + l * 0.6},118 ${28 + l},132 ${20 + l},160`, `56,116 ${40 + l * 0.6},128 ${29 + l},148`, `${116 + r * 0.6},118 ${129 + r},132 ${134 + r},158`], c, 1); p.form(oval(82, 126, 4.2, 4), L.trim, { sh: [1.4, 1.4], li: [1, 1] });
  }
  const f = L.fur; if (f && !L.bare) for (const [x, y] of [[52, 114], [44 + l * 0.4, 118], [35 + l * 0.7, 124], [60, 119], [68, 124], [104, 113], [112 + r * 0.4, 117], [121 + r * 0.7, 124], [96, 120], [88, 125], [78, 127]] as Pt[]) p.form(oval(x, y, 7, 6), f, { sh: [2, 2], li: [2, 2], ink: 1 });
  if (L.scarf) { const c = L.scarf; p.form(shape('56,104 52,113 60,124 78,130 94,125 104,115 101,105 92,113 78,117 66,113'), c, { sh: [3, 3], li: [3, 2], line: 1.1 }); folds(['57,111 68,121 84,124 99,114', '62,119 76,126 90,124'], c, 1); p.form(shape('60,122 70,126 68,144 72,162 58,160 56,142'), c, { sh: [3, 2], line: 1.1 }); }
}
