/**
 * How people fight. A motion is a handful of drawn poses with the time each is reached; everything between is worked out.
 * Written for somebody facing +z with the foe ahead: x is to their left, `go` is how far they have run (1 = right up to the foe), `rise` how high they leapt.
 */
import type { V3 } from '../gfx/mesh.ts';
import { blend, pose, REST, type Pose } from './rig.ts';
import type { Tool } from './parts.ts';

export type Ease = 'in' | 'out' | 'io' | 'line' | 'snap' | 'back';
const E: Record<Ease, (t: number) => number> = {
  line: (t) => t, in: (t) => t * t * t, out: (t) => 1 - (1 - t) ** 3, io: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), snap: (t) => 1 - (1 - t) ** 5,
  back: (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2,
};
export type Key = { t: number; p: Pose; go?: number; rise?: number; spin?: number; ease?: Ease };
export type Cue = { t: number; do: 'hit' | 'swing' | 'step' | 'land' | 'loose' | 'cast' | 'charge' | 'flash' | 'draw' | 'leap' | 'graze' };
export type Motion = { keys: Key[]; cues: Cue[]; /** when the weapon leaves a streak behind it */ streaks: [number, number][]; long: number; /** an arrow lies on the string from here to here */ hold?: [number, number] };
export type Now = { p: Pose; go: number; rise: number; spin: number };

export function at(m: Motion, t: number): Now {
  const k = m.keys;
  let i = 0;
  while (i < k.length - 1 && k[i + 1]!.t <= t) i++;
  const a = k[i]!, b = k[Math.min(i + 1, k.length - 1)]!;
  const f = b === a ? 0 : E[b.ease ?? 'io'](Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)))), n = (x?: number, y?: number) => (x ?? 0) + ((y ?? 0) - (x ?? 0)) * f;
  return { p: blend(a.p, b.p, f), go: n(a.go, b.go), rise: n(a.rise, b.rise) + (b.rise === undefined && a.rise === undefined ? 0 : 0), spin: n(a.spin, b.spin) };
}

// ---- how each kind of fighter stands and waits
const guard: Partial<Pose> = { hip: [0, -0.03, 0], turn: -0.5, lean: 0.06, lf: [0.0, 0, 0.12, 0, 0.1], rf: [-0.03, 0, -0.1, 0, -0.9] };
export const STAND: Record<string, Pose> = {
  sword: pose({ ...guard, twist: 0.1, head: [0.35, 0, 0], rh: [-0.35, -0.62, 0.62], dir: [0.25, 0.75, 0.75], edge: [0, -0.6, 0.8], lh: [0.42, -0.72, 0.22], le: [0.9, -0.2, -0.7] }),
  rapier: pose({ ...guard, turn: -0.8, twist: 0.05, head: [0.6, 0, 0], rh: [-0.2, -0.45, 0.72], dir: [0.55, 0.45, 1], edge: [0, -1, 0.4], lh: [0.6, -0.55, -0.3], le: [0.8, -0.4, -0.8] }),
  great: pose({ ...guard, hip: [0, -0.045, 0], twist: -0.1, head: [0.4, 0, 0], rh: [-0.32, -0.55, 0.55], dir: [0.1, 1, 0.35], edge: [0, -0.4, 1], grip: -0.07 }),
  lance: pose({ ...guard, turn: -0.75, head: [0.6, 0, 0], rh: [-0.42, -0.72, -0.05], dir: [0.55, 0.1, 1], edge: [0, -1, 0], grip: 0.17 }),
  lanceShield: pose({ ...guard, turn: -0.2, twist: -0.35, head: [0.35, 0.05, 0], rh: [-0.55, -0.55, 0.1], dir: [0.3, 0.38, 1], edge: [0, -1, 0], lh: [0.35, -0.35, 0.72], le: [0.8, -0.6, -0.2], re: [-0.8, -0.4, -0.8] }),
  // in the saddle: the lance rests with its point up, the other hand has the reins
  couch: pose({ hip: [0, 0, 0], turn: 0, twist: -0.1, lean: 0.02, head: [0.15, 0, 0], rh: [-0.82, -0.6, 0.3], dir: [-0.06, 0.62, 0.8], edge: [0, -1, 0], lh: [0.22, -0.62, 0.62], le: [0.9, -0.4, -0.4], re: [-0.8, -0.5, -0.8] }),
  axe: pose({ ...guard, hip: [0, -0.05, 0], lean: 0.12, twist: 0.05, head: [0.4, -0.08, 0], rh: [-0.42, -0.6, 0.45], dir: [0.3, 1, 0.1], edge: [0, -0.1, 1], grip: -0.1 }),
  axeOne: pose({ ...guard, hip: [0, -0.05, 0], lean: 0.12, twist: -0.25, head: [0.5, -0.08, 0], rh: [-0.5, -0.35, 0.35], dir: [0.1, 1, -0.35], edge: [0, 0.3, 1], lh: [0.5, -0.6, 0.35] }),
  bow: pose({ ...guard, turn: -0.95, head: [0.85, 0, 0], rh: [-0.15, -0.75, 0.35], dir: [0.3, 0.8, 0.55], edge: [0.6, -0.3, 0.8], lh: [0.55, -0.7, 0.5] }),
  tome: pose({ ...guard, turn: -0.35, lean: 0, hip: [0, -0.01, 0], lf: [0, 0, 0.06, 0, 0.3], rf: [-0.02, 0, -0.05, 0, -0.6], head: [0.25, 0.18, 0], rh: [-0.45, -0.62, 0.3], dir: [0, 1, 0], lh: [0.18, -0.42, 0.72], le: [0.9, -0.5, 0] }),
  staff: pose({ ...guard, turn: -0.35, lean: 0, hip: [0, -0.01, 0], lf: [0, 0, 0.06, 0, 0.3], rf: [-0.02, 0, -0.05, 0, -0.6], head: [0.25, 0, 0], rh: [-0.4, -0.5, 0.6], dir: [0.02, 1, 0.08], lh: [0.25, -0.7, 0.45] }),
  none: pose({ ...guard, rh: [-0.35, -0.5, 0.55], lh: [0.3, -0.45, 0.65], head: [0.3, 0, 0] }),
};
export const styleOf = (t: Tool, shield = false): keyof typeof STAND =>
  t === 'sword' || t === 'dagger' ? 'sword' : t === 'rapier' ? 'rapier' : t === 'greatsword' ? 'great' : t === 'lance' || t === 'spear' || t === 'javelin' || t === 'banner' ? (shield ? 'lanceShield' : 'lance')
    : t === 'axe' || t === 'greataxe' || t === 'club' ? (shield ? 'axeOne' : 'axe') : t === 'handaxe' ? 'axeOne' : t === 'bow' ? 'bow' : t === 'tome' ? 'tome' : t === 'staff' ? 'staff' : 'none';

const m = (keys: Key[], cues: Cue[], streaks: [number, number][] = []): Motion => ({ keys, cues, streaks, long: keys[keys.length - 1]!.t });
const crouch: Partial<Pose> = { hip: [0, -0.1, -0.05], lf: [0, 0, 0.1, 0, 0.1], rf: [-0.04, 0, -0.16, 0, -0.9] };
const lunge: Partial<Pose> = { hip: [0, -0.13, 0.1], lf: [0.0, 0, 0.3, 0, 0], rf: [-0.03, 0.03, -0.24, 0.9, -0.5] };
const run: Partial<Pose> = { hip: [0, -0.06, 0.04], lf: [0, 0.1, 0.16, 0.2, 0], rf: [0, 0.05, -0.24, 0.9, -0.1] };

/** the blow of each style; `far` is thrown or shot, `crit` is the one that hurts */
export function attack(style: string, far: boolean, crit: boolean): Motion {
  const S = STAND[style]!, P = (p: Partial<Pose>, from = S) => pose(p, from);
  switch (style) {
    case 'sword': {
      const wind = P({ ...crouch, turn: -0.7, twist: -0.45, lean: 0.1, head: [0.95, 0, 0], rh: [-0.55, 0.35, -0.35], dir: [-0.35, 0.5, -1], edge: [0, 1, 0.4], lh: [0.45, -0.35, 0.75], re: [-1, 0.2, -0.4] });
      const dash = P({ ...run, turn: -0.35, twist: -0.4, lean: 0.4, head: [0.6, -0.25, 0], rh: [-0.6, 0.25, -0.3], dir: [-0.4, 0.6, -0.9], edge: [0, 1, 0.4], lh: [0.55, -0.45, -0.2], re: [-1, 0.2, -0.4] });
      const cut = P({ ...lunge, turn: 0.15, twist: 0.35, lean: 0.3, head: [-0.2, -0.15, 0], rh: [-0.05, -0.35, 0.95], dir: [-0.12, 0.1, 1], edge: [0, -1, 0.1], lh: [0.55, -0.5, -0.45], re: [-0.8, -0.2, 0] });
      const thru = P({ ...lunge, turn: 0.3, twist: 0.55, lean: 0.34, head: [-0.45, -0.15, 0], rh: [0.05, -0.85, 0.72], dir: [-0.1, -0.85, 0.6], edge: [0, -0.6, -0.8], lh: [0.5, -0.5, -0.55], re: [-0.8, -0.2, 0.2] });
      if (crit) {
        const kneel = P({ hip: [0, -0.2, -0.02], turn: -0.6, twist: -0.5, lean: 0.3, head: [0.9, -0.1, 0], lf: [0, 0, 0.14, 0, 0.1], rf: [-0.04, 0.03, -0.24, 0.9, -0.4], rh: [0.35, -0.75, 0.1], dir: [0.3, -0.25, -1], edge: [0, -1, 0], lh: [0.42, -0.8, 0.12] });
        const fly = P({ hip: [0, 0.0, 0], turn: 0.1, lean: 0.25, twist: -0.3, head: [0.1, -0.3, 0], rh: [-0.35, 0.7, -0.35], dir: [0, 0.4, -1], edge: [0, 1, 0.4], grip: -0.05, lf: [0, 0.16, 0.1, 0.4, 0], rf: [0, 0.1, -0.2, 0.9, 0], re: [-1, 0.6, 0] });
        const down = P({ hip: [0, -0.22, 0.08], turn: 0.05, lean: 0.62, twist: 0.1, head: [0, -0.5, 0], rh: [0.02, -0.75, 0.75], dir: [0.1, -0.5, 0.9], edge: [0, -1, -0.3], grip: -0.05, lf: [0, 0, 0.26, 0, 0], rf: [-0.05, 0.03, -0.24, 0.9, -0.5] });
        return m([{ t: 0, p: S }, { t: 0.22, p: kneel, ease: 'out' }, { t: 0.62, p: kneel }, { t: 0.7, p: dash, go: 0.35, ease: 'in' }, { t: 0.78, p: cut, go: 0.92, ease: 'snap' }, { t: 0.88, p: thru, go: 1.0, ease: 'out' }, { t: 1.04, p: fly, go: 0.72, rise: 0.75, ease: 'out' }, { t: 1.16, p: fly, go: 0.78, rise: 0.85, ease: 'line' }, { t: 1.24, p: down, go: 0.98, rise: 0, ease: 'in' }, { t: 1.62, p: down, go: 0.98, rise: 0 }, { t: 1.8, p: P(run), go: 0.45, rise: 0.12, ease: 'out' }, { t: 1.94, p: P(crouch), go: 0.02, rise: 0, ease: 'in' }, { t: 2.2, p: S, go: 0, ease: 'io' }],
          [{ t: 0.3, do: 'flash' }, { t: 0.66, do: 'step' }, { t: 0.72, do: 'swing' }, { t: 0.92, do: 'leap' }, { t: 1.18, do: 'swing' }, { t: 1.235, do: 'hit' }, { t: 1.26, do: 'land' }], [[0.7, 0.86], [1.16, 1.27]]);
      }
      return m([{ t: 0, p: S }, { t: 0.18, p: wind, go: -0.08, ease: 'out' }, { t: 0.3, p: wind, go: -0.1 }, { t: 0.42, p: dash, go: 0.6, ease: 'in' }, { t: 0.48, p: cut, go: 0.8, ease: 'line' }, { t: 0.54, p: thru, go: 0.84, ease: 'out' }, { t: 0.84, p: thru, go: 0.84 }, { t: 1.02, p: P({ ...run, rf: [0, 0.08, 0.1, 0.2, 0], lf: [0, 0.03, 0.05, 0.4, 0], hip: [0, -0.02, 0] }), go: 0.4, rise: 0.14, ease: 'out' }, { t: 1.16, p: P(crouch), go: 0.02, rise: 0, ease: 'in' }, { t: 1.42, p: S, go: 0, ease: 'io' }],
        [{ t: 0.33, do: 'step' }, { t: 0.42, do: 'swing' }, { t: 0.47, do: 'hit' }, { t: 1.15, do: 'land' }], [[0.42, 0.58]]);
    }
    case 'rapier': {
      const wind = P({ ...crouch, turn: -1.0, twist: -0.1, lean: -0.08, head: [0.95, 0, 0], rh: [-0.35, -0.1, 0.12], dir: [0.8, 0.12, 0.8], edge: [0, -1, 0], lh: [0.5, 0.15, -0.65], le: [0.6, -1, 0], re: [-1, 0.2, -0.6] });
      const stab = P({ hip: [0, -0.17, 0.12], lf: [0, 0, 0.36, 0, 0], rf: [-0.05, 0.02, -0.26, 0.6, -0.9], turn: -1.05, twist: 0.0, lean: 0.12, head: [1.0, -0.1, 0], rh: [0.62, 0.0, 0.85], dir: [0.95, -0.03, 0.62], edge: [0, -1, 0], lh: [0.35, -0.2, -0.95], le: [0.5, -0.6, 0], re: [0, -1, 0] });
      const pull = P({ ...crouch, turn: -0.95, head: [0.9, 0, 0], rh: [-0.05, -0.2, 0.5], dir: [0.8, 0.1, 0.8] });
      if (crit) return m([{ t: 0, p: S }, { t: 0.25, p: P({ turn: -0.95, head: [0.9, 0.05, 0], rh: [0.12, 0.05, 0.42], dir: [0, 1, 0.1], edge: [0.6, 0, 0.8], hip: [0, 0, 0], lf: [0, 0, 0.04, 0, 0.2], rf: [0, 0, -0.02, 0, -0.9], lh: [0.5, -0.6, -0.35] }), ease: 'out' }, { t: 0.6, p: P({ turn: -0.95, head: [0.9, 0.05, 0], rh: [0.12, 0.05, 0.42], dir: [0, 1, 0.1], edge: [0.6, 0, 0.8], hip: [0, 0, 0], lf: [0, 0, 0.04, 0, 0.2], rf: [0, 0, -0.02, 0, -0.9], lh: [0.5, -0.6, -0.35] }) }, { t: 0.72, p: wind, go: -0.1, ease: 'out' }, { t: 0.8, p: stab, go: 0.92, ease: 'in' }, { t: 0.86, p: pull, go: 0.74, ease: 'out' }, { t: 0.92, p: stab, go: 0.94, ease: 'in' }, { t: 0.98, p: pull, go: 0.74, ease: 'out' }, { t: 1.04, p: stab, go: 0.96, ease: 'in' }, { t: 1.16, p: wind, go: 0.4, ease: 'out' }, { t: 1.28, p: wind, go: 0.36 }, { t: 1.36, p: stab, go: 1.12, ease: 'in' }, { t: 1.66, p: stab, go: 1.14, ease: 'out' }, { t: 1.84, p: pull, go: 0.4, rise: 0.1, ease: 'out' }, { t: 2.0, p: P(crouch), go: 0, rise: 0, ease: 'in' }, { t: 2.28, p: S, go: 0, ease: 'io' }],
        [{ t: 0.32, do: 'flash' }, { t: 0.77, do: 'swing' }, { t: 0.8, do: 'graze' }, { t: 0.89, do: 'swing' }, { t: 0.92, do: 'graze' }, { t: 1.01, do: 'swing' }, { t: 1.04, do: 'graze' }, { t: 1.31, do: 'swing' }, { t: 1.355, do: 'hit' }], [[0.76, 0.82], [0.88, 0.94], [1.0, 1.06], [1.3, 1.4]]);
      return m([{ t: 0, p: S }, { t: 0.16, p: wind, go: -0.1, ease: 'out' }, { t: 0.3, p: wind, go: -0.12 }, { t: 0.39, p: stab, go: 0.98, ease: 'in' }, { t: 0.62, p: stab, go: 1.0, ease: 'out' }, { t: 0.78, p: pull, go: 0.3, rise: 0.08, ease: 'out' }, { t: 0.92, p: P(crouch), go: 0, rise: 0, ease: 'in' }, { t: 1.18, p: S, ease: 'io' }],
        [{ t: 0.3, do: 'step' }, { t: 0.33, do: 'swing' }, { t: 0.385, do: 'hit' }, { t: 0.92, do: 'land' }], [[0.32, 0.41]]);
    }
    case 'lance': case 'lanceShield': case 'couch': {
      const two = style === 'lance', up2 = style === 'couch', g = two ? S.grip : NaN;
      if (far) { // thrown
        const back = P({ ...crouch, turn: -0.9, twist: -0.4, lean: -0.15, head: [1.1, 0.05, 0], rh: [-0.6, 0.35, -0.5], dir: [0.6, 0.2, 1], grip: NaN, lh: [0.4, -0.1, 0.9], re: [-1, 0, -0.5] });
        const off = P({ ...lunge, turn: 0.1, twist: 0.4, lean: 0.35, head: [-0.2, -0.1, 0], rh: [0.15, 0.0, 0.95], dir: [0.4, -0.1, 1], grip: NaN, lh: [0.5, -0.6, -0.3], re: [-1, 0.2, 0] });
        return m([{ t: 0, p: S }, { t: 0.24, p: back, go: -0.06, ease: 'out' }, { t: 0.42, p: back, go: -0.08 }, { t: 0.5, p: off, go: 0.1, ease: 'in' }, { t: 0.86, p: off, go: 0.1 }, { t: 1.1, p: S, go: 0, ease: 'io' }], [{ t: 0.44, do: 'swing' }, { t: 0.48, do: 'loose' }], []);
      }
      const wind = up2 ? P({ lean: 0.16, twist: -0.3, head: [0.2, -0.05, 0], rh: [-0.85, -0.42, -0.12], dir: [0.12, 0.02, 1], re: [-1, 0, -0.8], lh: [0.2, -0.5, 0.75] }) : P({ ...crouch, hip: [0, -0.1, -0.08], turn: -1.0, twist: -0.15, lean: 0.05, head: [0.95, 0, 0], rh: [-0.75, -0.5, -0.55], dir: [0.88, 0.06, 0.75], grip: g, lh: S.lh, re: [-1, 0, -0.8] });
      const thrust = up2 ? P({ hip: [0, 0.02, 0.05], lean: 0.42, twist: 0.12, head: [0.05, -0.3, 0], rh: [-0.62, -0.32, 0.72], dir: [-0.02, 0.12, 1], re: [-1, 0, 0], lh: [0.25, -0.6, 0.6] }) : P({ ...lunge, turn: -0.6, twist: 0.25, lean: 0.28, head: [0.35, -0.15, 0], rh: [0.2, -0.22, 0.74], dir: [0.38, 0.27, 1], grip: two ? 0.1 : NaN, lh: two ? S.lh : [0.6, -0.5, -0.1], re: [-1, 0, 0] });
      if (crit && !up2) {
        const whirlA = P({ hip: [0, -0.02, 0], turn: -0.6, head: [0.6, 0, 0], rh: [-0.05, 0.2, 0.62], dir: [1, 0.3, 0.1], edge: [0, 0, 1], grip: 0.06, lf: [0, 0, 0.08, 0, 0.1], rf: [-0.02, 0, -0.06, 0, -0.8] }), whirlB = pose({ dir: [-0.3, -1, 0.1] }, whirlA), whirlC = pose({ dir: [-1, 0.3, 0.1] }, whirlA), whirlD = pose({ dir: [0.3, 1, 0.1] }, whirlA);
        const up = P({ hip: [0, 0, 0], turn: -0.5, twist: -0.4, lean: -0.1, head: [0.5, -0.4, 0], rh: [-0.5, 0.55, -0.45], dir: [0.45, -0.45, 1], grip: 0.2, lf: [0, 0.14, 0.06, 0.4, 0], rf: [0, 0.08, -0.2, 0.9, 0] });
        const dive = P({ ...lunge, turn: -0.4, twist: 0.3, lean: 0.55, head: [0.2, -0.4, 0], rh: [0.15, -0.4, 0.75], dir: [0.3, -0.42, 1], grip: 0.1 });
        return m([{ t: 0, p: S }, { t: 0.18, p: whirlA, ease: 'out' }, { t: 0.26, p: whirlB, ease: 'line' }, { t: 0.34, p: whirlC, ease: 'line' }, { t: 0.42, p: whirlD, ease: 'line' }, { t: 0.5, p: whirlA, ease: 'line' }, { t: 0.58, p: whirlB, ease: 'line' }, { t: 0.72, p: wind, go: -0.1, ease: 'out' }, { t: 0.9, p: up, go: 0.35, rise: 0.95, ease: 'out' }, { t: 1.04, p: up, go: 0.42, rise: 1.02, ease: 'line' }, { t: 1.13, p: dive, go: 0.8, rise: 0, ease: 'in' }, { t: 1.5, p: dive, go: 0.82, rise: 0 }, { t: 1.7, p: P(run), go: 0.35, rise: 0.14, ease: 'out' }, { t: 1.86, p: P(crouch), go: 0.02, rise: 0, ease: 'in' }, { t: 2.12, p: S, go: 0, ease: 'io' }],
          [{ t: 0.2, do: 'swing' }, { t: 0.4, do: 'swing' }, { t: 0.6, do: 'flash' }, { t: 0.76, do: 'leap' }, { t: 1.08, do: 'swing' }, { t: 1.12, do: 'hit' }, { t: 1.14, do: 'land' }], [[0.2, 0.6], [1.05, 1.17]]);
      }
      return m([{ t: 0, p: S }, { t: 0.2, p: wind, go: -0.1, ease: 'out' }, { t: 0.34, p: wind, go: -0.12 }, { t: 0.45, p: thrust, go: 0.72, ease: 'in' }, { t: 0.74, p: thrust, go: 0.76, ease: 'out' }, { t: 0.84, p: P({ ...lunge, turn: -0.8, rh: [-0.4, -0.5, -0.1], dir: [0.6, 0.05, 1], head: [0.7, 0, 0] }), go: 0.6, ease: 'out' }, { t: 1.06, p: P({ ...run, hip: [0, -0.02, 0] }), go: 0.22, rise: 0.08, ease: 'out' }, { t: 1.2, p: P(crouch), go: 0, rise: 0, ease: 'in' }, { t: 1.46, p: S, ease: 'io' }],
        [{ t: 0.36, do: 'step' }, { t: 0.4, do: 'swing' }, { t: 0.44, do: 'hit' }, { t: 1.19, do: 'land' }], [[0.37, 0.48]]);
    }
    case 'axe': case 'axeOne': case 'great': {
      const g = style === 'axeOne' ? NaN : S.grip, l1: V3 = style === 'axeOne' ? [0.55, -0.2, 0.6] : S.lh;
      const wind = P({ hip: [0, -0.08, -0.08], lf: [0, 0, 0.12, 0, 0], rf: [-0.05, 0, -0.17, 0, -0.9], turn: -0.7, twist: -0.6, lean: -0.12, head: [1.1, 0, 0], rh: [-0.6, 0.45, -0.45], dir: [-0.35, 0.6, -0.9], edge: [0, 1, 0.5], grip: g, lh: l1, re: [-1, 0.3, -0.3] });
      const over = P({ hip: [0, 0, 0], lf: [0, 0.14, 0.14, 0.2, 0], rf: [0, 0.09, -0.16, 0.8, 0], turn: -0.2, twist: -0.25, lean: 0.05, head: [0.4, -0.3, 0], rh: [-0.2, 0.8, 0.1], dir: [0, 0.8, -0.7], edge: [0, 0.7, 0.8], grip: g, lh: l1, re: [-1, 0.6, 0] });
      const chop = P({ hip: [0, -0.2, 0.08], lf: [0, 0, 0.26, 0, 0], rf: [-0.06, 0.02, -0.24, 0.8, -0.5], turn: 0.05, twist: 0.1, lean: 0.68, head: [0, -0.55, 0], rh: [0.02, -0.7, 0.72], dir: [0.08, -0.65, 0.85], edge: [0, -0.9, -0.5], grip: g, lh: [0.5, -0.3, -0.4] });
      // where the blade meets the foe: arms out, the head of the axe coming down on a shoulder
      const bite = P({ hip: [0, -0.06, 0.06], lf: [0, 0.04, 0.22, -0.1, 0], rf: [-0.05, 0.05, -0.2, 0.8, -0.2], turn: 0, twist: 0.0, lean: 0.36, head: [0.1, -0.35, 0], rh: [-0.05, 0.12, 0.85], dir: [0.05, 0.42, 0.95], edge: [0, -0.95, 0.42], grip: g, lh: style === 'axeOne' ? [0.55, -0.2, 0.1] : [0.5, -0.3, -0.4], re: [-1, 0.2, 0] });
      if (far) {
        const off = P({ ...lunge, turn: 0.1, twist: 0.35, lean: 0.42, head: [-0.1, -0.2, 0], rh: [0.15, -0.15, 0.95], dir: [0.2, -0.2, 1], edge: [0, -1, 0], grip: NaN, lh: [0.5, -0.6, -0.4], re: [-1, 0, 0] });
        return m([{ t: 0, p: S }, { t: 0.26, p: pose({ grip: NaN, lh: [0.5, -0.1, 0.8] }, wind), ease: 'out' }, { t: 0.42, p: pose({ grip: NaN, lh: [0.5, -0.1, 0.8] }, wind) }, { t: 0.52, p: off, go: 0.08, ease: 'in' }, { t: 0.86, p: off, go: 0.08 }, { t: 1.12, p: S, go: 0 }], [{ t: 0.44, do: 'swing' }, { t: 0.5, do: 'loose' }], [[0.44, 0.54]]);
      }
      if (crit) {
        const spinPose = P({ hip: [0, -0.06, 0], turn: 0, twist: -0.15, lean: 0.16, head: [0.2, 0, 0], rh: [-0.5, -0.12, 0.75], dir: [-0.7, 0.02, 0.8], edge: [1, 0, 0.4], grip: g, lh: l1, lf: [0.03, 0, 0.1, 0, 0.3], rf: [-0.03, 0.03, -0.1, 0.5, -0.4] });
        return m([{ t: 0, p: S }, { t: 0.22, p: wind, ease: 'out' }, { t: 0.5, p: wind }, { t: 0.62, p: spinPose, go: 0.15, spin: -0.6, ease: 'in' }, { t: 0.86, p: spinPose, go: 0.45, spin: -7.1, ease: 'line' }, { t: 1.06, p: over, go: 0.7, rise: 1.0, spin: -6.283, ease: 'out' }, { t: 1.13, p: over, go: 0.76, rise: 1.04, spin: -6.283, ease: 'line' }, { t: 1.25, p: bite, go: 0.94, rise: 0.12, spin: -6.283, ease: 'in' }, { t: 1.31, p: chop, go: 0.98, rise: 0, spin: -6.283, ease: 'out' }, { t: 1.62, p: chop, go: 0.98, rise: 0, spin: -6.283 }, { t: 1.84, p: P({ ...run }), go: 0.42, rise: 0.12, spin: -6.283, ease: 'out' }, { t: 2.0, p: P(crouch), go: 0.02, rise: 0, spin: -6.283, ease: 'in' }, { t: 2.3, p: S, go: 0, rise: 0, spin: -6.283, ease: 'io' }],
          [{ t: 0.28, do: 'flash' }, { t: 0.6, do: 'swing' }, { t: 0.76, do: 'swing' }, { t: 0.9, do: 'leap' }, { t: 1.14, do: 'swing' }, { t: 1.25, do: 'hit' }, { t: 1.3, do: 'land' }], [[0.58, 0.88], [1.14, 1.32]]);
      }
      return m([{ t: 0, p: S }, { t: 0.24, p: wind, go: -0.08, ease: 'out' }, { t: 0.38, p: wind, go: -0.1 }, { t: 0.53, p: over, go: 0.5, rise: 0.36, ease: 'out' }, { t: 0.56, p: over, go: 0.58, rise: 0.36, ease: 'line' }, { t: 0.67, p: bite, go: 0.88, rise: 0.08, ease: 'in' }, { t: 0.74, p: chop, go: 0.95, rise: 0, ease: 'out' }, { t: 0.98, p: chop, go: 0.95, rise: 0 }, { t: 1.18, p: P({ ...run, hip: [0, -0.02, 0] }), go: 0.36, rise: 0.1, ease: 'out' }, { t: 1.34, p: P(crouch), go: 0, rise: 0, ease: 'in' }, { t: 1.62, p: S, ease: 'io' }],
        [{ t: 0.42, do: 'leap' }, { t: 0.57, do: 'swing' }, { t: 0.67, do: 'hit' }, { t: 0.73, do: 'land' }, { t: 1.34, do: 'step' }], [[0.57, 0.76]]);
    }
    case 'bow': {
      // the bow is in the left hand: `dir` is up its limbs, `edge` where the arrow goes
      const nock = P({ hip: [0, -0.03, 0], turn: -1.25, head: [1.1, 0, 0], lh: [0.85, -0.25, 0.55], dir: [0.1, 1, 0.1], edge: [0.95, 0, 0.35], rh: [0.55, -0.3, 0.5], re: [-0.8, 0.1, -0.6] });
      const draw = P({ hip: [0, -0.05, -0.02], turn: -1.3, lean: -0.05, head: [1.22, 0, 0.05], lh: [1.22, -0.02, 0.35], dir: [0.02, 1, 0.12], edge: [0.96, 0.02, 0.28], rh: [-0.32, 0.02, 0.28], re: [-1, 0.25, -0.5], lf: [0, 0, 0.15, 0, 0], rf: [-0.05, 0, -0.14, 0, -1] });
      const loosed = pose({ rh: [-0.62, 0.02, 0.1], lh: [1.24, -0.04, 0.35], dir: [0.18, 1, 0.12] }, draw), low = pose({ rh: [-0.35, -0.55, 0.25], lh: [0.95, -0.45, 0.45], dir: [0.3, 0.95, 0.3] }, nock);
      const T = crit ? 0.32 : 0;
      return { ...m([{ t: 0, p: S }, { t: 0.2, p: nock, ease: 'out' }, { t: 0.26, p: nock }, { t: 0.5, p: draw, ease: 'io' }, { t: 0.68 + T, p: pose({ rh: [-0.36, 0.02, 0.27] }, draw) }, { t: 0.72 + T, p: loosed, ease: 'snap' }, { t: 0.88 + T, p: loosed }, { t: 1.04 + T, p: low, ease: 'io' }, { t: 1.3 + T, p: S, ease: 'io' }], [{ t: 0.22, do: 'draw' }, ...(crit ? [{ t: 0.5, do: 'flash' } as Cue] : []), { t: 0.69 + T, do: 'loose' }]), hold: [0.18, 0.69 + T] };
    }
    case 'staff': {
      const lift = P({ hip: [0, 0.0, 0], turn: -0.25, lean: -0.1, head: [0.15, 0.25, 0], rh: [-0.25, 0.55, 0.62], dir: [0.02, 1, 0.12], lh: [0.55, 0.15, 0.6], le: [0.8, -0.5, 0], re: [-0.8, -0.5, 0] });
      return m([{ t: 0, p: S }, { t: 0.2, p: P({ hip: [0, -0.04, 0], lean: 0.12, head: [0.2, -0.3, 0], rh: [-0.25, -0.5, 0.65], lh: [0.0, -0.4, 0.75], grip: 0.04 }), ease: 'out' }, { t: 0.42, p: P({ hip: [0, -0.04, 0], lean: 0.12, head: [0.2, -0.3, 0], rh: [-0.25, -0.5, 0.65], lh: [0.0, -0.4, 0.75], grip: 0.04 }) }, { t: 0.62, p: lift, ease: 'back' }, { t: 1.2, p: lift }, { t: 1.5, p: S }], [{ t: 0.22, do: 'charge' }, { t: 0.64, do: 'cast' }]);
    }
    default: { // a tome, and bare hands
      const read = P({ hip: [0, -0.02, 0], lean: 0.05, head: [0.1, -0.28, 0], lh: [0.12, -0.38, 0.72], rh: [-0.12, -0.05, 0.72], dir: [0, 1, 0], re: [-1, -0.2, 0] });
      const gather = P({ hip: [0, -0.05, -0.05], turn: -0.6, twist: -0.3, lean: -0.1, head: [0.8, 0, 0], lh: [0.2, -0.35, 0.68], rh: [-0.55, 0.35, -0.1], dir: [0, 1, 0], re: [-1, 0.1, -0.4], rf: [-0.04, 0, -0.14, 0, -0.9], lf: [0, 0, 0.1, 0, 0.1] });
      const send = P({ hip: [0, -0.08, 0.08], turn: -0.1, twist: 0.35, lean: 0.2, head: [-0.1, 0, 0], lh: [0.45, -0.5, 0.2], rh: [0.0, 0.02, 1.02], dir: [0, 0.4, 1], re: [-1, -0.3, 0], lf: [0, 0, 0.22, 0, 0], rf: [-0.04, 0.02, -0.18, 0.7, -0.6] });
      const T = crit ? 0.3 : 0;
      return m([{ t: 0, p: S }, { t: 0.16, p: read, ease: 'out' }, { t: 0.44, p: read }, { t: 0.62, p: gather, ease: 'io' }, { t: 0.8 + T, p: gather }, { t: 0.88 + T, p: send, go: 0.05, ease: 'snap' }, { t: 1.3 + T, p: send, go: 0.05 }, { t: 1.55 + T, p: S }], [{ t: 0.2, do: 'charge' }, ...(crit ? [{ t: 0.68, do: 'flash' } as Cue] : []), { t: 0.86 + T, do: 'cast' }]);
    }
  }
}

/** getting out of the way */
export const dodge = (style: string): Motion => {
  const S = STAND[style]!, away = pose({ hip: [0.03, -0.07, -0.08], lean: -0.32, turn: S.turn - 0.3, head: [0.7, 0.1, 0.1], lf: [0, 0.06, 0.06, 0.3, 0], rf: [-0.02, 0, -0.16, 0, -0.8], lh: [0.6, -0.1, 0.3] }, S);
  return m([{ t: 0, p: S }, { t: 0.09, p: away, go: -0.32, rise: 0.1, ease: 'out' }, { t: 0.18, p: away, go: -0.44, rise: 0, ease: 'in' }, { t: 0.46, p: away, go: -0.46 }, { t: 0.66, p: S, go: 0, ease: 'io' }], [{ t: 0.02, do: 'swing' }, { t: 0.18, do: 'step' }]);
};
/** being hit: `hard` for a crit */
export const hurt = (style: string, hard: boolean): Motion => {
  const S = STAND[style]!, hit = pose({ hip: [0, -0.06, -0.12], lean: -0.42, bend: -0.12, head: [0.2, 0.45, 0.12], turn: S.turn * 0.6, rh: [-0.75, -0.25, 0.25], lh: [0.75, -0.2, 0.3], grip: NaN, lf: [0, 0.03, 0.14, -0.3, 0], rf: [-0.05, 0, -0.2, 0, -0.7] }, S);
  const fold = pose({ hip: [0, -0.1, -0.06], lean: 0.32, head: [0.2, -0.35, 0], rh: [-0.35, -0.65, 0.45], lh: [0.1, -0.5, 0.5], grip: NaN, lf: [0, 0, 0.1, 0, 0], rf: [-0.05, 0, -0.18, 0, -0.7] }, S);
  const k = hard ? 1.9 : 1;
  return m([{ t: 0, p: S }, { t: 0.03, p: hit, go: -0.05 * k, ease: 'line' }, { t: 0.2, p: hit, go: -0.2 * k, ease: 'out' }, { t: 0.36, p: fold, go: -0.21 * k }, { t: 0.46, p: fold, go: -0.2 * k }, { t: 0.84, p: S, go: 0 }], []);
};
/** a shield or a weapon catches it: no harm done */
export const block = (style: string): Motion => {
  const S = STAND[style]!, up = pose({ hip: [0, -0.08, -0.04], lean: 0.1, turn: -0.1, head: [0.1, -0.1, 0], lh: [0.12, -0.1, 0.8], rh: [-0.3, -0.05, 0.6], dir: [0.8, 0.8, 0.2], grip: NaN }, S);
  return m([{ t: 0, p: S }, { t: 0.06, p: up, ease: 'snap' }, { t: 0.12, p: up, go: -0.1, ease: 'out' }, { t: 0.4, p: up, go: -0.1 }, { t: 0.6, p: S, go: 0 }], []);
};
export const fall = (style: string): Motion => {
  const S = STAND[style]!, hit = hurt(style, true).keys[1]!.p;
  const knee = pose({ hip: [0, -0.24, -0.04], lean: 0.3, head: [0.1, -0.55, 0.1], rh: [-0.45, -0.85, 0.25], lh: [0.3, -0.75, 0.35], dir: [0.3, -0.2, 1], grip: NaN, lf: [0, 0, 0.12, 0, 0], rf: [-0.03, 0.03, -0.22, 0.9, 0] }, S);
  const low = pose({ hip: [0, -0.4, 0.02], lean: 1.25, head: [0.4, -0.3, 0.3], rh: [-0.4, -0.3, 0.75], lh: [0.5, -0.2, 0.65], dir: [-0.2, 0, 1], grip: NaN, lf: [0.03, 0.02, -0.18, 1.2, 0], rf: [-0.03, 0.02, -0.26, 1.2, 0] }, S);
  return m([{ t: 0, p: S }, { t: 0.03, p: hit, go: -0.08, ease: 'line' }, { t: 0.3, p: hit, go: -0.36, ease: 'out' }, { t: 0.55, p: knee, go: -0.38, ease: 'in' }, { t: 0.85, p: knee, go: -0.38 }, { t: 1.15, p: low, go: -0.34, ease: 'in' }, { t: 1.6, p: low, go: -0.34 }], [{ t: 0.55, do: 'step' }, { t: 1.14, do: 'land' }]);
};
/** breathing, and waiting for what comes */
export const idle = (style: string, t: number): Pose => {
  const S = STAND[style]!, b = Math.sin(t * 2.4) * 0.5 + 0.5, k = b * b * (3 - 2 * b);
  return pose({ hip: [S.hip[0], S.hip[1] - 0.007 * k, S.hip[2]], bend: S.bend + 0.02 * k, rh: [S.rh[0], S.rh[1] - 0.035 * k, S.rh[2]], lh: [S.lh[0], S.lh[1] - 0.035 * k, S.lh[2]], head: [S.head[0], S.head[1] - 0.02 * k, S.head[2]] }, S);
};

// ---- on the map: small, seen from the front, everything held so that it can be recognized
const ease: Partial<Pose> = { lf: [0.03, 0, 0.03, 0, 0.35], rf: [-0.03, 0, 0.0, 0, -0.35], turn: 0, lean: 0.03 };
export const POST: Record<string, Pose> = {
  sword: pose({ ...ease, rh: [-0.85, -0.55, 0.3], dir: [-0.7, 0.75, 0.25], edge: [-0.7, -0.6, 0.2], lh: [0.6, -0.7, 0.15] }), rapier: pose({ ...ease, rh: [-0.8, -0.5, 0.35], dir: [-0.55, 0.9, 0.3], edge: [-0.8, -0.4, 0.2], lh: [0.6, -0.65, -0.1] }), great: pose({ ...ease, rh: [-0.5, -0.5, 0.5], dir: [-0.6, 0.9, -0.2], edge: [-0.8, -0.4, 0], lh: [0.5, -0.7, 0.2] }),
  lance: pose({ ...ease, rh: [-0.95, -0.45, 0.35], dir: [-0.16, 1, 0.05], lh: [0.55, -0.75, 0.15] }), lanceShield: pose({ ...ease, rh: [-0.95, -0.45, 0.35], dir: [-0.16, 1, 0.05], lh: [0.6, -0.6, 0.55] }),
  axe: pose({ ...ease, rh: [-0.85, -0.45, 0.35], dir: [-0.45, 1, -0.05], edge: [-1, -0.3, 0.2], lh: [0.6, -0.7, 0.15] }), axeOne: pose({ ...ease, rh: [-0.85, -0.45, 0.35], dir: [-0.45, 1, -0.05], edge: [-1, -0.3, 0.2], lh: [0.6, -0.6, 0.35] }),
  bow: pose({ ...ease, rh: [-0.6, -0.7, 0.15], dir: [0.3, 1, 0.1], edge: [0.95, -0.2, 0.3], lh: [0.85, -0.45, 0.35] }), tome: pose({ ...ease, rh: [-0.3, -0.35, 0.75], dir: [0, 1, 0.3], edge: [0, 0, 1], lh: [0.4, -0.35, 0.7], head: [0, -0.08, 0] }), staff: pose({ ...ease, rh: [-0.85, -0.45, 0.35], dir: [-0.14, 1, 0.05], lh: [0.35, -0.6, 0.45] }), none: pose({ ...ease, rh: [-0.6, -0.7, 0.15], lh: [0.6, -0.7, 0.15] }),
};
/** waiting on the map: a clear little bounce; `keen` when it has been picked */
export const wait = (style: string, t: number, keen: boolean): Pose => {
  const S = POST[style]!, a = (t * (keen ? 1.9 : 1.05)) % 1, k = Math.max(0, Math.sin(a * Math.PI * 2)), d = keen ? 1.7 : 1;
  return pose({ hip: [0, -0.022 * k * d, 0], bend: S.bend + 0.03 * k * d, rh: [S.rh[0], S.rh[1] - 0.07 * k + (keen ? 0.12 : 0), S.rh[2]], lh: [S.lh[0], S.lh[1] - 0.07 * k, S.lh[2]], head: [S.head[0], S.head[1] - 0.05 * k + (keen ? 0.04 : 0), S.head[2]] }, S);
};
/** walking on the map; `p` counts steps in pairs */
export const march = (style: string, p: number): Pose => {
  const S = POST[style]!, a = p * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), b = Math.abs(Math.sin(a));
  return pose({ hip: [0, -0.01 + b * 0.03, 0.01], lean: 0.17, twist: s * 0.22, lf: [0, Math.max(0, c) * 0.085, s * 0.13, -s * 0.5, 0.1], rf: [0, Math.max(0, -c) * 0.085, -s * 0.13, s * 0.5, -0.1], rh: [S.rh[0], S.rh[1] + 0.03 * b, S.rh[2] + s * 0.12], lh: [S.lh[0], S.lh[1], S.lh[2] - s * 0.35], head: [0, -0.06, 0] }, S);
};
void REST;
