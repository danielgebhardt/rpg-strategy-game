/** Portraits (SPOILERS: who is who). A head on shoulders, dressed as on the map, with a face of its own, painted once and kept. */
import type { Look } from '../../figure/body.ts';
import type { Ramp } from '../../gfx/palette.ts';
import { dress } from './dress.ts';
import { back, beard, front, hat, hatBack } from './hair.ts';
import { ear, face as paint, type Face, type Life, type Mood } from './head.ts';
import { bend, N, Pen, type Pt } from './pen.ts';
export type { Mood } from './head.ts';
/** the build of a head, each about -1 to 1: how wide it is at the temples, the cheekbones and the jaw, how long from the eyes down, and how high above them */
export type Skull = { top?: number; cheek?: number; low?: number; long?: number; high?: number };
/** where a point of the plain head goes on a head of that build; all of it is smooth, so nothing tears */
function build(s: Skull): ((x: number, y: number) => Pt) | null {
  const knots: [number, number][] = [[0, (s.top ?? 0) * 0.08], [48, (s.top ?? 0) * 0.08], [76, (s.cheek ?? 0) * 0.08], [97, (s.low ?? 0) * 0.13], [160, (s.low ?? 0) * 0.1]];
  const wide = (y: number) => { let i = 0; while (i < knots.length - 2 && y > knots[i + 1]![0]) i++; const [a, u] = knots[i]!, [b, v] = knots[i + 1]!, t = Math.max(0, Math.min(1, (y - a) / (b - a))), q = t * t * (3 - 2 * t); return u + (v - u) * q; };
  return (x, y) => [78 + (x - 78) * (1 + wide(y)), y < 62 ? 62 - (62 - y) * (1 + (s.high ?? 0) * 0.1) : y > 72 ? 72 + (y - 72) * (1 + (s.long ?? 0) * 0.13) : y];
}
export type Sitter = Partial<Omit<Face, 'skin' | 'hair' | 'female'>> & { skull?: Skull; neck?: number; size?: number; dy?: number; look?: Partial<Look> };

export function portrait(L0: Look, s: Sitter, mood: Mood, life: Life = {}): HTMLCanvasElement {
  const L = { ...L0, ...s.look }, p = new Pen(), g = p.g, female = !!L.female, h = L.hat ?? 'none', hr = L.beardRamp ?? L.hair, k = s.size ?? 1, cover = h === 'hood' || h === 'veil', iris = s.iris ?? (['blue', 'green', 'bark', 'teal'] as Ramp[])[(L.main.length + L.hair.length) % 4]!;
  const f: Face = { ...s, skin: L.skin, hair: L.hair, female, iris, patch: s.patch ?? L.patch, stubble: s.stubble ?? L.beard === 'stubble' };
  /** how a mood carries the head: hung, thrown back, pushed forward */
  const sway = ({ plain: [0, 0, 0], glad: [-0.6, -0.6, -0.045], sad: [1, 2.6, 0.075], angry: [2.4, 1.4, 0.05], shock: [-2, -1.6, -0.05], shut: [0.4, 1.8, 0.055] } as Record<Mood, [number, number, number]>)[mood];
  const warp = s.skull ? build(s.skull) : null, head = (fn: () => void) => { bend(warp); g.save(); g.translate(80 + sway[0], 104 + 5 + (s.dy ?? 0) + sway[1]); g.rotate(sway[2]); g.scale(k, k); g.translate(-80, -104); fn(); g.restore(); bend(null); };
  head(() => { hatBack(p, h, L.hatRamp ?? L.main); if (!cover) back(p, L.style, L.hair); });
  dress(p, L, female, s.neck ?? 0);
  head(() => {
    if (L.style === 'braids' && !cover) back(p, 'braids', L.hair);
    if (!cover && !['full'].includes(h)) ear(p, f);
    paint(p, f, mood, life);
    if (L.beard && L.beard !== 'none' && L.beard !== 'stubble') beard(p, L.beard, hr, life.talk ?? 0);
    if (['none', 'circlet', 'crown', 'band', 'veil'].includes(h)) front(p, L.style === 'bald' && h !== 'none' ? 'crop' : L.style, L.hair, female, L.skin);
    else if (L.style !== 'bald') front(p, 'short', L.hair, female);
    hat(p, h, L.hatRamp ?? L.main, L.hatTrim ?? L.trim, L.metal ?? 'steel');
  });
  return p.done();
}
export { N };
