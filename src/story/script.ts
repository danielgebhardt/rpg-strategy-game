/**
 * Scenes: people walking about and talking on a map. A scene is written like a play, a line each:
 *   joss: What is said.            joss (angry): What is said, with a face.      ~ What the narrator says.
 *   > at petra 4,5 1               puts someone somewhere (0 north, 1 east, 2 south, 3 west)
 *   > walk petra 6,5               walks there; `walk&` doesn't wait for them
 *   > gone petra | face petra 2 | face petra joss | pose petra cheer | pose petra
 *   > look petra | look 5,5 | zoom 1.2 | turn 1 | wait 500 | shake | music tension | music - | sfx bell | black | clear | title The place | light night | flag name | fire 4,5 | give oldboots
 *   ?bett bett: What is said.      the same line or cue, only while bett is in the company: people who may never have joined, or can't fight any more
 *   > later                        the place as it is afterward (`later` of the scene), with nobody there yet
 */
import type { Line } from '../rules/setup';
import type { MapDef } from '../data/fields';

export interface SceneDef {
  id: string;
  map: MapDef;
  light: string;
  zoom?: number;
  /** the same place after something has happened to it: `later` */
  later?: MapDef;
  /** nobody has a weapon in their hands here, except these people */
  calm?: string[];
  /** starts in the dark, for a `title` first */
  script: string;
}
export type Cue = ({ say: Line } | { do: string; a: string[] }) & { if?: string };
const MOODS = new Set(['plain', 'happy', 'sad', 'angry', 'shock', 'shut']);

export function readScript(s: string): Cue[] {
  const out: Cue[] = [];
  for (const raw of s.split('\n')) {
    const t = raw.trim();
    if (!t || t.startsWith('//')) continue;
    const only = /^\?([a-z]+) (.+)$/.exec(t);
    const l = only ? only[2] : t;
    const on = only ? { if: only[1] } : {};
    if (l.startsWith('~')) out.push({ ...on, say: { who: '', text: l.slice(1).trim() } });
    else if (l.startsWith('>')) {
      const [d, ...a] = l.slice(1).trim().split(/\s+/);
      out.push({ ...on, do: d, a });
    } else {
      const m = /^([a-z0-9]+)(?: \(([a-z]+)\))?(?: as ([^:]+))?: (.+)$/.exec(l);
      if (!m) throw new Error(`can't read: ${l}`);
      if (m[2] && !MOODS.has(m[2])) throw new Error(`no such face: ${l}`);
      out.push({ ...on, say: { who: m[1], text: m[4], mood: (m[2] as Line['mood']) ?? 'plain', as: m[3] } });
    }
  }
  return out;
}
export const DOES = new Set(['at', 'walk', 'walk&', 'gone', 'face', 'pose', 'look', 'zoom', 'turn', 'wait', 'shake', 'music', 'sfx', 'black', 'clear', 'title', 'light', 'flag', 'fire', 'give', 'later']);
