/** Portraits (SPOILERS: who is who). A head on shoulders, dressed as on the map, with a face of its own, painted once and kept. */
import type { Look } from '../../figure/body.ts';
import type { Ramp } from '../../gfx/palette.ts';
import { dress } from './dress.ts';
import { back, beard, front, hat, hatBack } from './hair.ts';
import { ear, face as paint, type Face, type Life, type Mood } from './head.ts';
import { N, Pen } from './pen.ts';
export type { Mood } from './head.ts';
export type Sitter = Partial<Omit<Face, 'skin' | 'hair' | 'female'>> & { size?: number; dy?: number; look?: Partial<Look> };

export function portrait(L0: Look, s: Sitter, mood: Mood, life: Life = {}): HTMLCanvasElement {
  const L = { ...L0, ...s.look }, p = new Pen(), g = p.g, female = !!L.female, h = L.hat ?? 'none', hr = L.beardRamp ?? L.hair, k = s.size ?? 1, cover = h === 'hood' || h === 'veil', iris = s.iris ?? (['blue', 'green', 'bark', 'teal'] as Ramp[])[(L.main.length + L.hair.length) % 4]!;
  const f: Face = { ...s, skin: L.skin, hair: L.hair, female, iris, patch: s.patch ?? L.patch, stubble: s.stubble ?? L.beard === 'stubble' };
  const head = (fn: () => void) => { g.save(); g.translate(80, 104 + 5 + (s.dy ?? 0)); g.scale(k, k); g.translate(-80, -104); fn(); g.restore(); };
  head(() => { hatBack(p, h, L.hatRamp ?? L.main); if (!cover) back(p, L.style, L.hair); });
  dress(p, L, female);
  head(() => {
    if (L.style === 'braids' && !cover) back(p, 'braids', L.hair);
    if (!cover && !['full'].includes(h)) ear(p, f);
    paint(p, f, mood, life);
    if (L.beard && L.beard !== 'none' && L.beard !== 'stubble') beard(p, L.beard, hr, life.talk ?? 0);
    if (['none', 'circlet', 'crown', 'band', 'veil'].includes(h)) front(p, L.style === 'bald' && h !== 'none' ? 'crop' : L.style, L.hair, female);
    else if (L.style !== 'bald') front(p, 'short', L.hair, female);
    hat(p, h, L.hatRamp ?? L.main, L.hatTrim ?? L.trim, L.metal ?? 'steel');
  });
  return p.done();
}
export { N };
