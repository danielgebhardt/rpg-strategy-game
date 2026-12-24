/** The tunes, as notes: see audio.ts. All of them are ours. */
export type Inst = 'lute' | 'strings' | 'flute' | 'horn' | 'bass' | 'bell' | 'drum';
export interface Song {
  /** quarter notes a minute; a step is an eighth */
  bpm: number;
  vol?: number;
  once?: boolean;
  parts: { inst: Inst; notes: string; vol?: number }[];
}
export const SONGS: Record<string, Song> = {
  // the river's own tune in D dorian: everything else borrows from it
  title: {
    bpm: 76,
    parts: [
      { inst: 'flute', vol: 0.9, notes: 'd5:3 e5:1 f5:2 e5:2 | d5:2 a4:4 .:2 | c5:3 d5:1 e5:2 c5:2 | a4:6 .:2 | d5:3 e5:1 f5:2 g5:2 | a5:4 g5:2 f5:2 | e5:3 f5:1 e5:2 c5:2 | d5:6 .:2 | f5:3 g5:1 a5:2 c6:2 | b5:2 a5:4 g5:2 | a5:3 g5:1 f5:2 e5:2 | f5:2 d5:4 .:2 | bb4:3 c5:1 d5:2 f5:2 | e5:4 c5:2 a4:2 | b4:3 c#5:1 e5:2 c#5:2 | d5:6 .:2' },
      { inst: 'lute', notes: 'd3:1 a3:1 d4:1 f4:1 a4:1 f4:1 d4:1 a3:1 | d3:1 a3:1 d4:1 e4:1 a4:1 e4:1 d4:1 a3:1 | c3:1 g3:1 c4:1 e4:1 g4:1 e4:1 c4:1 g3:1 | a2:1 e3:1 a3:1 c4:1 e4:1 c4:1 a3:1 e3:1 | bb2:1 f3:1 bb3:1 d4:1 f4:1 d4:1 bb3:1 f3:1 | f3:1 c4:1 f4:1 a4:1 c5:1 a4:1 f4:1 c4:1 | c3:1 g3:1 c4:1 e4:1 g4:1 e4:1 c4:1 g3:1 | d3:1 a3:1 d4:1 f4:1 a4:1 f4:1 d4:1 a3:1' },
      { inst: 'strings', vol: 0.8, notes: 'd3+a3+f4:8 | d3+a3+e4:8 | c3+g3+e4:8 | a2+e3+c4:8 | bb2+f3+d4:8 | f3+c4+a4:8 | c3+g3+e4:8 | d3+a3+d4:8' },
    ],
  },
  skirmish: {
    bpm: 132,
    parts: [
      { inst: 'lute', notes: 'd4:1 a4:1 d5:1 a4:1 c5:1 a4:1 g4:1 a4:1 | d4:1 a4:1 d5:1 e5:1 f5:1 e5:1 d5:1 a4:1 | c4:1 g4:1 c5:1 g4:1 e5:1 d5:1 c5:1 g4:1 | d4:1 a4:1 d5:1 a4:1 c5:1 b4:1 a4:1 g4:1 | bb3:1 f4:1 bb4:1 d5:1 f5:1 d5:1 bb4:1 f4:1 | c4:1 g4:1 c5:1 e5:1 g5:1 e5:1 c5:1 g4:1 | a3:1 e4:1 a4:1 c5:1 e5:1 c5:1 a4:1 e4:1 | d4:1 a4:1 d5:1 a4:1 d5:2 .:2' },
      { inst: 'horn', vol: 0.85, notes: '.:32 | .:32 | d4:3 f4:1 a4:4 | g4:3 f4:1 e4:4 | c4:3 e4:1 g4:4 | a4:2 g4:2 f4:2 e4:2 | f4:3 g4:1 bb4:4 | g4:3 a4:1 c5:4 | a4:4 g4:2 e4:2 | d4:8 | a4:3 d5:1 d5:4 | c5:2 b4:2 a4:4 | g4:3 c5:1 c5:4 | b4:2 a4:2 g4:2 a4:2 | bb4:3 a4:1 f4:4 | c5:3 b4:1 g4:4 | a4:2 c5:2 e5:2 c5:2 | d5:6 .:2' },
      { inst: 'strings', vol: 0.55, notes: 'd4+f4:4 d4+f4:2 d4+f4:2 | d4+f4:4 d4+f4:4 | c4+e4:4 c4+e4:2 c4+e4:2 | d4+f4:4 d4+f4:4 | bb3+d4:4 bb3+d4:2 bb3+d4:2 | c4+e4:4 c4+e4:4 | a3+c4:4 a3+c4:2 a3+c4:2 | a3+d4:4 a3+d4:4' },
      { inst: 'bass', notes: 'd2:2 d2:1 d2:1 a2:2 d2:2 | d2:2 d2:1 d2:1 a2:2 d2:2 | c2:2 c2:1 c2:1 g2:2 c2:2 | d2:2 d2:1 d2:1 a2:2 d2:2 | bb1:2 bb1:1 bb1:1 f2:2 bb1:2 | c2:2 c2:1 c2:1 g2:2 c2:2 | a1:2 a1:1 a1:1 e2:2 a1:2 | d2:2 d2:1 d2:1 a2:2 d2:2' },
      { inst: 'drum', vol: 0.8, notes: 'k:2 h:1 t:1 s:2 t:1 h:1 | k:1 k:1 h:1 t:1 s:2 t:1 t:1' },
    ],
  },
  victory: {
    bpm: 120, once: true,
    parts: [
      { inst: 'horn', notes: 'a4:1 a4:1 a4:1 d5:3 c5:1 d5:1 | e5:3 f5:1 e5:2 c5:2 | d5:12 .:4' },
      { inst: 'strings', notes: 'f4+a4:3 f4+a4:5 | c4+g4:8 | d4+f#4+a4:12 .:4' },
      { inst: 'bass', notes: 'd2:3 d2:5 | c2:8 | d2:12 .:4' },
      { inst: 'drum', notes: 'k:1 k:1 k:1 k+c:5 | k:4 t:2 t:2 | k+c:16' },
    ],
  },
  defeat: {
    bpm: 66, once: true,
    parts: [
      { inst: 'strings', notes: 'd3+a3+f4:6 c3+g3+e4:2 | bb2+f3+d4:8 | a2+e3+c4:4 a2+e3+c#4:4 | d3+a3+d4:12 .:4' },
      { inst: 'flute', vol: 0.7, notes: 'a4:3 g4:1 f4:2 e4:2 | f4:4 d4:4 | e4:4 c#4:4 | d4:12 .:4' },
    ],
  },
};
