/** SPOILERS (who is whom). Portraits: inked drawings, head and shoulders, turned a little to the right, in six moods. Colours and clothes come from people.ts. */
import { ramp } from './charfig';
import type { Build } from './figure';
import type { Hat, Look } from './look';
import { isPerson, lookFor } from './people';
import { Dress } from './portraitdress';
import { paintBrows, paintEar, paintEyes, paintFace, paintMouth, type Features, type Mood } from './portraitface';
import { beard, cutOf, hairBack, hairFall, hairFront, hat, hatBack, moustache, type Beard, type Cut } from './portraithair';
import { Pen } from './portraitkit';

export { MOODS, type Mood } from './portraitface';

interface Sitter extends Partial<Omit<Features, 'skin' | 'hair'>> {
  cut?: Cut;
  beard?: Beard;
  /** head size, and where it is held */
  size?: number;
  dx?: number;
  dy?: number;
  /** the head leans, in degrees */
  tilt?: number;
  /** looks like this one of people.ts, with changes */
  as?: string;
  look?: Partial<Look>;
  build?: Partial<Build>;
}

/** What people.ts can't say: the face itself. */
const SITTERS: Record<string, Sitter> = {
  joss: { cut: 'spiky', brow: 1.05, jaw: -0.4, smile: 0.2 },
  dunstan: { cut: 'tousled', beard: 'short', jaw: 3.4, chin: 1, brow: 1.25, nose: 0.6, eye: 0.92, slant: -0.6, stern: -0.6, smile: 0.7, size: 1.05 },
  petra: { cut: 'ponytail', slant: 1.1, lids: 0.2, stern: 0.7, jaw: -0.4, gaunt: 0.5, scar: 'brow', smile: -0.4, blush: 0.2, nose: 0.1, quiet: true },
  sorrel: { cut: 'bob', eye: 1.16, freckles: true, jaw: -1, chin: -1, smile: 0.8, blush: 0.55, brow: 1.15, nose: -0.3, tilt: -2, size: 0.95, dy: 5 },
  oswin: { cut: 'bald', beard: 'full', age: 2.2, lids: 0.24, slant: -0.9, stern: -1, nose: 0.6, jaw: 1.4, eye: 0.92, quiet: true, brow: 1.2 },
  averil: { cut: 'wing', slant: 0.7, stern: 0.6, jaw: -0.6, chin: 0.3, lips: 0.45, blush: 0.3, quiet: true, nose: -0.1 },
  bett: { cut: 'plaits', freckles: true, jaw: 1.6, chin: 0.4, scar: 'nose', smile: 0.9, brow: 1.4, slant: 0.5, lips: 0.6, nose: 0.2 },
  tibb: { cut: 'neat', age: 0.45, eye: 1.08, slant: 0.7, jaw: -0.8, chin: -0.8, smile: 0.9, brow: 0.8, blush: 0.2, nose: -0.2, size: 0.94, dy: 3 },
  osric: { cut: 'crop', beard: 'bush', age: 3, eyes: 0x5a7a8a, lids: 0.26, nose: 1, hook: 0.6, jaw: 2, brow: 1.7, stern: -0.4, smile: 0.4, quiet: true, dy: 2 },
  ingram: { cut: 'swept', beard: 'moustache', age: 2.4, jaw: 2, chin: 1.4, gaunt: 0.8, stern: 0.7, nose: 0.6, hook: 0.5, brow: 1.4, lids: 0.12, scar: 'cheek', quiet: true },

  greta: { cut: 'bun', age: 1.7, jaw: 2.4, chin: 0.6, brow: 1.3, nose: 0.4, smile: 0.7, blush: 0.5, lips: 0.4, stern: -0.2, size: 1.02, dy: 2 },
  lucan: { cut: 'neat', age: 1.1, gaunt: 0.7, jaw: -0.2, eye: 1.06, stern: -0.8, slant: -0.5, smile: 0.9, brow: 1.1, nose: 0.4, dy: 2 },
  fallow: { cut: 'tousled', beard: 'moustache', age: 1.6, gaunt: 0.8, jaw: 0.4, lids: 0.2, nose: 0.8, hook: 0.5, brow: 1.2, smile: 0.3, quiet: true },
  wilmot: { cut: 'swept', beard: 'goatee', age: 2.1, gaunt: 1, slant: -0.7, stern: -1, eye: 1.06, nose: 0.6, hook: 0.7, brow: 1.4, smile: 0.4 },
  hurley: { cut: 'swept', beard: 'moustache', age: 1.8, jaw: 2.4, chin: 2, brow: 1.3, stern: 0.2, nose: 0.4, smile: 0.9, lids: 0.12, scar: 'cheek' },
  edda: { cut: 'tail', age: 1.4, slant: 0.4, stern: -0.3, jaw: 0.2, lips: 0.8, brow: 1.1, smile: 0.5, blush: 0.1, nose: 0.2 },
  marlow: { cut: 'spiky', age: 0.8, eye: 1.1, freckles: true, jaw: -0.8, chin: 0.4, smile: 1, brow: 1.1, nose: -0.2, slant: 0.5, size: 0.96, dy: 3 },
  aldous: { cut: 'bald', beard: 'bush', age: 2, jaw: 3, nose: 1, brow: 1.6, lids: 0.2, stern: 0.3, eye: 0.9, smile: 0.1, quiet: true, size: 1.03 },
  clemence: { cut: 'bun', age: 2.7, jaw: 0.6, chin: 0.6, stern: 1, lids: 0.12, nose: 0.4, brow: 1.2, smile: 0.1, blush: 0.25, lips: 0.3, quiet: true },
  barrow: { cut: 'crop', beard: 'walrus', age: 2.6, jaw: 3.4, chin: 0.2, nose: 1.1, brow: 1.7, stern: -0.5, lids: 0.18, eye: 0.88, smile: 0.4, size: 1.02 },

  harl: { cut: 'swept', beard: 'full', age: 1.8, eyes: 0x4a3a2a, jaw: 2.6, stern: 1.2, brow: 1.6, nose: 0.8, scar: 'brow', smile: -0.4 },
  corvin: { cut: 'swept', jaw: 0.4, chin: 1.8, gaunt: 0.7, slant: 0.9, lids: 0.26, stern: 0.7, brow: 0.95, nose: 0.3, hook: 0.5, smile: 0.5, age: 1.4 },
  prior: { cut: 'mane', beard: 'long', age: 3, eyes: 0x6a6a8a, gaunt: 1.6, lids: 0.12, stern: 1, nose: 0.8, hook: 1, brow: 1.4, jaw: -0.4, quiet: true, eye: 1.04 },
  heron: { cut: 'neartail', eyes: 0x4a7a9a, jaw: -0.6, stern: 0.4, lips: 0.4, quiet: true },
  wren: { as: 'heron', look: { hat: 'none' }, cut: 'neartail', eyes: 0x4a7a9a, jaw: -0.6, stern: 0.2, lips: 0.4, smile: 0.2, brow: 1.2, quiet: true, lids: 0.08 },
  ottoline: { cut: 'bigbun', age: 2.9, eyes: 0x7a8a9a, jaw: 2, chin: 1.4, gaunt: 1.2, stern: 1.1, lids: 0.2, nose: 0.4, hook: 0.6, brow: 1.2, blush: 0.1, lips: 0.3, quiet: true, size: 1.02, dy: 3 },
  ottoline2: { cut: 'wavy', age: 2.9, eyes: 0x7a8a9a, jaw: 2, chin: 1.4, gaunt: 1.2, stern: -0.4, lids: 0.24, nose: 0.4, hook: 0.6, brow: 1.2, blush: 0.1, lips: 0.3, quiet: true, size: 1.02 },
  miller: { cut: 'bun', age: 2.7, eyes: 0x5a6a4a, jaw: 2.6, chin: -0.4, nose: 0.4, smile: 0.4, blush: 0.55, dy: 3 },
  millhand: { cut: 'tousled', age: 0.7, eyes: 0x5a7a9a, freckles: true, jaw: -0.4, eye: 1.05, stern: -0.6, size: 0.95, dy: 5 },
  keeper: { cut: 'bun', age: 1.7, eyes: 0x5a7a4a, jaw: 1.8, smile: 0.9, lips: 0.7, blush: 0.55, lids: 0.1, dy: 3 },
  envoywest: { cut: 'swept', beard: 'goatee', age: 1.9, eyes: 0x5a4a4a, gaunt: 1, slant: 0.6, lids: 0.34, chin: 1, nose: 0.6, hook: 0.8, brow: 0.9, smile: 0.3, quiet: true },
  envoyeast: { cut: 'long', age: 1.5, eyes: 0x4a7a5a, slant: 0.6, lids: 0.2, stern: 0.5, jaw: -0.6, chin: 0.6, lips: 0.6, gaunt: 0.4, quiet: true },
  ilse: { cut: 'crown', age: 0.75, eye: 1.04, slant: 0.4, stern: 0.7, jaw: -0.3, chin: 0.2, brow: 1.25, lips: 0.3, blush: 0.25, nose: 0, quiet: true, size: 0.97, dy: 4 },
  thorne: { cut: 'crop', beard: 'short', age: 2.5, eyes: 0x5a6a72, jaw: 1.8, chin: 2, gaunt: 1.3, stern: 1.5, brow: 1.7, lids: 0.16, nose: 0.7, hook: 0.8, smile: -0.7, scar: 'brow', quiet: true, dy: 2 },
  plainknight: { cut: 'crop', eyes: 0x6a7a80, stern: 1, slant: 0.4, lids: 0.14, quiet: true },
  eastknight: { cut: 'crop', eyes: 0x4a6a4a, stern: 0.6, quiet: true },
  herald: { cut: 'bob', age: 0.9, eyes: 0x4a6a9a, jaw: -0.6, chin: 0.4, nose: 0.3, smile: 0.7, brow: 0.8, blush: 0.45, dy: 4 },
  jackdaw: { cut: 'wing', age: 0.95, eyes: 0x3a4a6a, slant: 1, jaw: -0.9, chin: -0.4, smile: 0.8, lids: 0.14, brow: 1.1, lips: 0.3, nose: -0.1 },
  quiet: { cut: 'crop', eyes: 0x8a98a8, slant: 0.3, lids: 0.34, stern: 0.3, gaunt: 0.8, brow: 0.7, quiet: true },
  crane: { look: { hair: 0x74503c }, cut: 'bald', age: 2, eyes: 0x5a6a7a, jaw: 4.4, chin: 1.2, nose: 1.2, brow: 1.5, stern: -0.3, eye: 0.86, smile: 0.4, size: 1.05, dy: 1 },
  westhalberd: { cut: 'crop', age: 1.6, eyes: 0x5a4a3a, jaw: 2.4, stern: 0.8, nose: 0.7, brow: 1.4, scar: 'cheek', stubble: true, smile: -0.4, quiet: true },
  roderic: { cut: 'wing', beard: 'goatee', age: 2.1, eyes: 0x5a6a48, jaw: 2.2, chin: 1, lids: 0.24, stern: -0.4, slant: -0.3, brow: 1.4, nose: 0.4, smile: 0.1, quiet: true, size: 1.02 },
  nell: { cut: 'bun', age: 2.2, eyes: 0x5a7a4a, jaw: 3, chin: -0.8, nose: 0.2, smile: 0.9, blush: 0.6, brow: 1.1, stern: -0.6, size: 0.97, dy: 4 },
  hob: { cut: 'tousled', beard: 'bush', age: 2.2, eyes: 0x5a6a3a, jaw: 3.6, chin: 1, nose: 0.9, brow: 1.6, stern: -0.2, eye: 0.88, slant: -0.6, smile: 0.4, size: 1.04, quiet: true },
  wat: { cut: 'tousled', age: 0.85, eyes: 0x5a7a4a, freckles: true, jaw: 1, chin: 0.4, nose: 0.4, brow: 1.1, stern: -0.6, slant: -0.5, smile: 0.5, size: 0.98, dy: 4 },
  calla: { cut: 'crop', age: 1.4, eyes: 0x9a7a4a, scar: 'burn', lids: 0.26, stern: -0.5, gaunt: 0.9, jaw: -0.2, brow: 0.6, lips: 0.2, smile: 0.5, blush: 0.05, quiet: true },
  kell: { cut: 'crop', age: 1.8, eyes: 0x6a5a3a, gaunt: 1.2, jaw: -0.6, chin: 0.8, nose: 0.8, hook: 0.5, brow: 0.35, stubble: true, slant: 0.5, smile: 0.6, size: 0.96, dy: 3 },
  penn: { cut: 'bigbun', age: 2.8, eyes: 0x4a6a8a, jaw: 3.2, chin: 0.2, nose: 0.4, stern: 0.6, brow: 1.3, lids: 0.1, smile: -0.2, blush: 0.4, lips: 0.4, quiet: true, dy: 3 },
  ann: { cut: 'tail', age: 2.8, eyes: 0x6a94a8, jaw: 0.4, stern: -1.1, slant: -0.6, brow: 0.9, nose: 0.1, smile: 0.4, blush: 0.35, eye: 1.08, quiet: true, dy: 1 },
  mott: { cut: 'bald', age: 1.9, eyes: 0x5a4a3a, jaw: 4.6, chin: -0.2, nose: 1, brow: 1.6, stern: 1, eye: 0.84, lids: 0.3, stubble: true, smile: -0.8, size: 1.03, dy: 1 },
  constable: { cut: 'crop', beard: 'full', age: 1.9, eyes: 0x4a4a3a, jaw: 3.4, nose: 1.2, brow: 1.7, stern: 0.9, eye: 0.88, smile: -0.5, dy: 4 },
  marrow: { cut: 'wavy', age: 3, eyes: 0x5a9a7a, gaunt: 0.6, jaw: 0.4, nose: 0.9, hook: 1, smile: 0.7, slant: 0.2, eye: 1.08, blush: 0.3, brow: 1.1 },
  letter: { cut: 'neat', age: 1, eyes: 0x5a4a2a, gaunt: 0.6, stern: -0.8, nose: 0.5, chin: 0.4, smile: 0.4, brow: 0.9, dy: 5 },
  smith: { cut: 'crop', beard: 'bush', age: 1.7, jaw: 3.6, nose: 1, brow: 1.7, stern: 0.3, eye: 0.9, size: 1.03 },
  merchant: { cut: 'neat', beard: 'walrus', age: 1.9, eyes: 0x4a5a3a, jaw: 3.4, chin: -0.4, nose: 0.9, smile: 0.8, blush: 0.5, eye: 0.94, dy: 5 },
  diarist: { cut: 'bob', age: 1.5, eyes: 0x4a6a5a, gaunt: 0.7, lids: 0.18, slant: -0.4, stern: -0.4, brow: 1.1, lips: 0.4 },
  huntsman: { cut: 'crop', beard: 'walrus', age: 1.7, eyes: 0x5a6a3a, jaw: 2.4, nose: 0.9, brow: 1.4, blush: 0.4, smile: 0.2, size: 1.02 },
  man: { cut: 'neat', stubble: true, jaw: 1, nose: 0.4, brow: 1.1 },
  woman: { cut: 'tail', eyes: 0x5a4a30, smile: 0.3 },
  child: { cut: 'childbob', age: 0, eyes: 0x5a4a30, eye: 1.05, jaw: 0.6, chin: -1, brow: 0.7, nose: -0.3, smile: 0.5, size: 0.9, dy: 6 },
};

/** Hats that need room above. */
const ROOM: Partial<Record<Hat, number>> = { greathelm: 8, feather: 8, cap: 8, kettle: 8, hood: 8, helm: 8, wizard: 16, crown: 12, bandana: 4, coif: 4 };

/** Everyone whose face was made by hand; anyone else in people.ts gets one that goes with their look. */
export const SAT = Object.keys(SITTERS);
export const hasPortrait = (id: string) => id.split(':')[0] in SITTERS || isPerson(id);

const HATTED = new Set(['feather', 'greathelm', 'wizard', 'cap', 'kettle', 'helm', 'coif', 'hood', 'bandana']);
const CLOSE = new Set(['greathelm', 'hood', 'coif', 'helm']);

/** The picture, as an SVG. */
export function paintPortrait(id: string, mood: Mood = 'plain'): string {
  const [who, klass] = id.split(':');
  const s = SITTERS[who] ?? {};
  const base = lookFor((s.as ?? who) + (klass ? `:${klass}` : ''));
  const look: Look = { ...base[0], ...s.look };
  const b: Build = { ...base[1], ...s.build };
  const f: Features = {
    ...s, skin: look.skin ?? 0xf3c99c, hair: look.hair, eyes: s.eyes ?? b.eyes ?? 0x4a3426, fem: b.fem, age: s.age ?? (b.old ? 2.8 : 1),
  };
  const skin = ramp(f.skin, 'skin');
  const cut = s.cut ?? cutOf(b);
  const bearded = s.beard ?? b.beard;
  const hatKind = look.hat ?? 'none';
  const p = new Pen();
  let d!: Dress;
  p.on('body', () => (d = new Dress(p, look, b)));
  const nod = mood === 'sad' ? 2.4 : mood === 'shut' ? 1.6 : mood === 'shock' ? -1.6 : 0;
  const room = Math.max((s.dy ?? 0) * 1.4, ROOM[hatKind] ?? 0);
  const head = (fn: () => void) => p.within(97, 136, s.size ?? 1, s.tilt ?? 0, (s.dx ?? 0) * 2, room + nod, fn);
  const close = CLOSE.has(hatKind);
  const [jaw, chin] = [(f.jaw ?? 0) * 1.6, (f.chin ?? 0) * 2.4];
  const thick = Math.max(0, (b.bulk ?? 1) - 1) * 30 + Math.max(0, jaw) * 0.6;

  p.on('body', () => d.behind());
  head(() => (close ? p.on('head', () => hatBack(p, look)) : hairBack(p, cut, look, HATTED.has(hatKind))));
  p.within(0, 0, 1, 0, 0, room * 0.4, () => d.neck(f.skin, (f.fem ? 75 : 72) - thick + (f.age! < 1 ? 3 : 0), (f.fem ? 105 : 107) + thick * 0.8));
  p.on('body', () => d.clothes(f.skin));
  head(() => {
    if (!close) hairFall(p, cut, look);
    paintEar(p, f);
    const face = paintFace(p, f, mood);
    paintEyes(p, f, mood);
    const beardLook = b.beardColor !== undefined ? { ...look, hair: b.beardColor } : look;
    if (bearded) beard(p, bearded, beardLook, jaw, chin);
    if (b.mouth === undefined) {
      paintMouth(p, f, mood, !!bearded && bearded !== 'moustache' && bearded !== 'walrus' && bearded !== 'goatee');
      if (bearded) moustache(p, bearded, beardLook, chin);
    }
    if (hatKind !== 'mask') paintBrows(p, f, mood);
    if (b.mouth !== undefined) {
      // tied over the nose, so that only the eyes are left
      const r = ramp(b.mouth);
      const m = p.fill(p.blob([58, 92, 78, 99, 100, 95, 115, 90, 127, 95, 128, 112, 119, 130, 104, 142, 84, 134, 65, 114]), r, { round: 6 });
      for (const l of [[62, 98, 86, 111, 118, 104], [66, 110, 90, 124, 120, 117], [76, 124, 96, 134, 114, 128]]) p.ink(l, 2.2, r[1], undefined, 1, m);
    }
    hairFront(p, hatKind === 'coif' ? 'crop' : cut, look, skin, face);
    p.on('head', () => hat(p, look, face, skin));
  });
  return p.svg();
}
