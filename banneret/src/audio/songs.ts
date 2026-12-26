/**
 * The tunes, as notes: see engine.ts. All of them are ours.
 * The banner's tune (BANNER: up a fourth, a step, a step) opens the game in D major, marches with the company, turns to minor before a siege and slows down when somebody is lost.
 */
export type Inst = 'lute' | 'harp' | 'strings' | 'viol' | 'choir' | 'flute' | 'horn' | 'bass' | 'bell' | 'drum' | 'trumpet' | 'reed';
export interface Song {
  /** quarter notes a minute; a step is an eighth */
  bpm: number;
  vol?: number;
  once?: boolean;
  /** goes on where it was left */
  keep?: boolean;
  parts: { inst: Inst; notes: string; vol?: number }[];
}

// ------------------------------------------------------------------ writing with chords

const NAMES = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'];
const KINDS: Record<string, number[]> = { '': [0, 4, 7], m: [0, 3, 7], sus: [0, 5, 7] };
/** Half steps above C, of a chord's root or bass: "Bb" = 10. */
const pitch = (n: string) => (NAMES.indexOf(n[0].toLowerCase()) + (n[1] === '#' ? 1 : n[1] === 'b' ? 11 : 0)) % 12;
/** The first place at or above `low` (counted in half steps) where a pitch sounds. */
const above = (p: number, low: number) => low + ((((p - low) % 12) + 12) % 12);
const spell = (k: number) => NAMES[k % 12] + Math.floor(k / 12);
/**
 * Plays a shape once for every chord. In a shape, 0, 1, 2 are the chord's three notes counted up from `low`, 3, 4, 5 the same an octave higher, and so on;
 * `b` is the bass, in the octave under `low`, `B` the bass an octave up and `f` the fifth between them. "Dm/F" has F in the bass.
 */
function chords(list: string, low: string, shape: string): string {
  const from = pitch(low) + Number(low.at(-1)) * 12;
  return list
    .split(/[\s|]+/)
    .filter(Boolean)
    .map((name) => {
      const [, root, kind, , under] = /^([A-G][#b]?)(m|sus|)(\/([A-G][#b]?))?$/.exec(name) ?? [];
      if (!root) throw new Error(`bad chord ${name}`);
      const three = KINDS[kind].map((k) => above(pitch(root) + k, from)).sort((a, b) => a - b);
      const bass = above(pitch(under ?? root), from - 12);
      const note = (k: string) => (k === 'b' ? bass : k === 'B' ? bass + 12 : k === 'f' ? above(pitch(root) + 7, bass + 1) : three[Number(k) % 3] + 12 * Math.floor(Number(k) / 3));
      return shape
        .split(/\s+/)
        .map((w) => {
          if (w[0] === '.' || w[0] === '*') return w;
          const [n, l] = w.split(':');
          return `${n.split('+').map((k) => spell(note(k))).join('+')}:${l}`;
        })
        .join(' ');
    })
    .join(' | ');
}
/** Sections after one another. */
const all = (...s: string[]) => s.join(' | ');
/** So many eighths of silence. */
const rest = (n: number) => `.:${n}`;
const times = (n: number, s: string) => Array(n).fill(s).join(' | ');

const WAVE = 'b:1 0:1 1:1 2:1 3:1 2:1 1:1 0:1';
const WHOLE = '0+1+2:8';
const PUSH = '0+1+2:3 0+1+2:3 0+1+2:2';
const GALLOP = 'b:1 b:1 .:1 b:1 b:1 .:1 f:1 b:1';
const WALK = 'b:2 f:2 B:2 f:2';
const STAB = '.:2 0+1+2:1 .:3 0+1+2:1 .:1';
const RUN = '0:1 1:1 2:1 1:1 3:1 2:1 1:1 2:1';

// ------------------------------------------------------------------ the banner's tune, D major
const BANNER_1 = 'a4:1 d5:3 e5:1 f#5:3 | e5:3 c#5:1 a4:4 | b4:1 d5:3 f#5:1 d5:3 | g5:3 f#5:1 e5:2 d5:2 | f#5:3 a5:3 f#5:2 | g5:2 f#5:2 e5:2 d5:2 | e5:6 d5:1 e5:1 | c#5:4 a4:4';
const BANNER_2 = 'a4:1 d5:3 e5:1 f#5:3 | e5:3 c#5:1 a4:4 | b4:1 d5:3 f#5:1 d5:3 | c#5:3 f#5:1 a5:4 | b5:3 a5:1 g5:2 f#5:2 | e5:2 f#5:2 g5:2 e5:2 | d5:6 a4:1 d5:1 | d5:4 .:4';
const BANNER_B = 'f#5:3 b5:3 a5:2 | g5:3 f#5:1 d5:4 | a5:3 f#5:3 d5:2 | e5:6 .:2 | f#5:3 b5:3 c#6:2 | d6:3 b5:1 g5:4 | g5:2 f#5:2 e5:2 g5:2 | a5:4 c#5:2 e5:2';
const BC1 = 'D A/C# Bm G D/F# G A A', BC2 = 'D A/C# Bm F#m G A D D', BCB = 'Bm G D A Bm G Em A';
const FIELD = all('D G A D', BC1, BC2, BCB, BC2);

const HOME_1 = 'd5:2 b4:2 g4:2 a4:2 | a4:3 b4:1 f#4:4 | g4:2 b4:2 e5:3 d5:1 | c5:6 .:2 | d5:2 g5:2 b4:3 c5:1 | e5:2 d5:2 c5:2 b4:2 | a4:6 b4:1 c5:1 | a4:4 .:4';
const HOME_2 = 'd5:2 b4:2 g4:2 a4:2 | a4:3 b4:1 f#4:4 | g4:2 b4:2 e5:3 g5:1 | f#5:6 .:2 | e5:3 d5:1 c5:2 e5:2 | d5:3 c5:1 b4:4 | c5:2 b4:2 a4:2 f#4:2 | g4:6 .:2';
const HOME_B = 'b4:3 c5:1 b4:2 g4:2 | f#4:6 .:2 | e4:2 g4:2 c5:3 b4:1 | d5:6 .:2 | c5:3 b4:1 a4:2 c5:2 | b4:2 g4:2 e4:4 | f4:2 a4:2 c5:2 f5:2 | d5:3 c5:1 a4:4';
const HC1 = 'G D/F# Em C G/B C D D', HC2 = 'G D/F# Em Bm C G/B D G', HCB = 'Em Bm C G Am Em/G F D';
const HOME = all('G C G D', HC1, HC2, HCB, HC2);

const ROAD_1 = 'e4:2 b4:3 a4:1 b4:2 | g4:2 f#4:1 g4:1 e4:4 | c#5:2 a4:1 b4:1 c#5:2 e5:2 | a4:6 .:2 | g4:2 c5:1 d5:1 e5:2 c5:2 | d5:3 c5:1 a4:2 f#4:2 | g4:3 f#4:1 e4:2 f#4:1 g4:1 | e4:6 .:2';
const ROAD_2 = 'e4:2 b4:3 a4:1 b4:2 | g4:2 f#4:1 g4:1 e4:4 | c#5:2 a4:1 b4:1 c#5:2 e5:2 | a4:6 .:2 | e5:3 d5:1 c5:2 g4:2 | a4:2 d5:2 f#5:3 e5:1 | d5:4 b4:4 | b4:3 d#5:1 f#5:4';
const ROAD_B = 'd5:3 b4:1 g4:2 b4:2 | a4:3 f#4:1 d4:4 | e4:2 g4:2 b4:3 g4:1 | f#4:6 .:2 | g4:2 c5:2 e5:3 d5:1 | d5:2 b4:2 g4:4 | a4:2 c5:2 e5:2 c5:2 | d#5:4 b4:4';
const RC1 = 'Em Em/G A A C D Em Em', RC2 = 'Em Em/G A A C D G B', RCB = 'G D/F# Em Bm C G/B Am B';
const ROAD = all('Em D A Em', RC1, RC2, RCB, RC1);

const KEEP_1 = 'c5:1 .:1 eb5:1 .:1 d5:1 c5:1 b4:1 c5:1 | g4:4 .:4 | ab4:1 .:1 c5:1 .:1 eb5:2 c5:2 | b4:3 g4:5 | c5:1 .:1 eb5:1 .:1 g5:2 f5:1 eb5:1 | d5:1 eb5:1 c5:2 g4:4 | ab4:2 f4:2 c5:3 ab4:1 | g4:6 .:2';
const KEEP_B = 'eb5:3 d5:1 c5:2 g4:2 | f5:3 d5:1 bb4:4 | eb5:2 c5:2 ab4:3 g4:1 | bb4:4 g4:4 | ab4:2 c5:2 f5:3 eb5:1 | eb5:2 c5:2 g4:4 | f#4:2 a4:2 d5:3 c5:1 | b4:4 g4:4';
const KC1 = 'Cm Cm Ab G Cm Cm/Eb Fm G', KCB = 'Cm Bb Ab Eb/G Fm Cm/Eb D G';
const KEEP = all('Cm Cm Ab G', KC1, KC1, KCB, KC1);

const NIGHT_1 = 'a4:3 b4:1 c5:4 | e5:3 d5:1 c5:2 a4:2 | c5:3 b4:1 a4:4 | b4:2 g#4:2 e4:4 | a4:3 b4:1 c5:2 d5:2 | e5:3 g5:3 e5:2 | d5:3 b4:1 g4:4 | g#4:6 .:2';
const NIGHT_B = 'a4:2 c5:2 f5:3 e5:1 | d5:2 b4:2 g4:4 | c5:3 b4:1 a4:2 e5:2 | g5:4 e5:4 | f5:3 e5:1 c5:2 a4:2 | d5:2 f5:2 a5:4 | g#5:3 f#5:1 e5:4 | b4:4 .:4';
const NC1 = 'Am Am/C F E Am C G E', NCB = 'F G Am C/E F Dm E E';
const NIGHT = all('Am Am F E', NC1, NC1, NCB, NC1);

const PASS_1 = 'f#5:4 b4:4 | c#5:2 e5:2 a4:4 | b4:3 d5:1 g5:4 | f#5:6 .:2 | g5:3 f#5:1 e5:2 b4:2 | d5:2 b4:2 g4:4 | a4:2 c#5:2 e5:3 d5:1 | c#5:4 a#4:4';
const PASS_2 = 'f#5:4 b5:4 | a5:2 e5:2 c#5:4 | d5:3 b4:1 g5:4 | f#5:3 e5:1 d5:4 | e5:3 g5:1 b5:4 | a#5:3 f#5:1 c#5:4 | d5:3 c#5:1 b4:4 | b4:6 .:2';
const PC1 = 'Bm A G D/F# Em G A F#', PC2 = 'Bm A G D Em F# Bm Bm', PCB = 'G A Bm D/F# G Em F# F#';
const PASS_B = 'b4:2 d5:2 g5:4 | e5:3 c#5:1 a4:4 | d5:2 f#5:2 b5:4 | a5:6 .:2 | b5:3 a5:1 g5:2 d5:2 | e5:2 g5:2 b4:4 | c#5:2 e5:2 f#5:4 | a#4:4 c#5:4';
const PASS = all('Bm G Em F#', PC1, PC2, PCB, PC2);

/** the banner's tune in minor */
const SIEGE_1 = 'a4:1 d5:3 e5:1 f5:3 | e5:3 c5:1 g4:4 | bb4:1 d5:3 f5:1 d5:3 | g5:3 f5:1 d5:2 bb4:2 | f5:3 a5:3 f5:2 | g5:2 f5:2 d5:2 bb4:2 | e5:6 d5:1 e5:1 | c#5:4 a4:4';
const SIEGE_2 = 'a4:1 d5:3 e5:1 f5:3 | e5:3 c5:1 g4:4 | bb4:1 d5:3 f5:1 d5:3 | a4:3 c5:1 f5:4 | bb5:3 a5:1 g5:2 d5:2 | c#5:2 e5:2 a5:2 g5:2 | f5:3 e5:1 d5:4 | d5:6 .:2';
const SIEGE_B = 'd5:3 f5:1 bb5:4 | g5:2 e5:2 c5:4 | a5:3 f5:1 c5:4 | d5:3 e5:1 f5:4 | g5:3 bb5:1 a5:2 g5:2 | e5:4 c#5:4 | d5:2 f5:2 a5:4 | a5:3 g5:1 e5:4';
const SC1 = 'Dm C Bb Gm Dm/F Gm A A', SC2 = 'Dm C Bb F Gm A Dm Dm', SCB = 'Bb C F Dm Gm A Dm A';
const SIEGE = all('Dm Dm Bb A', SC1, SC2, SCB, SC2);

const TOURNEY_1 = 'e5:1 c#5:1 a4:2 e5:1 c#5:1 a4:2 | f#5:2 d5:1 e5:1 f#5:4 | e5:2 c#5:1 d5:1 e5:2 a5:2 | g#5:3 f#5:1 e5:4 | e5:1 c#5:1 a4:2 a5:2 g#5:1 f#5:1 | f#5:2 a5:2 d5:4 | b4:2 d5:1 c#5:1 b4:2 g#4:2 | a4:6 .:2';
const TOURNEY_B = 'a5:3 g#5:1 f#5:4 | g#5:3 e5:1 c#5:4 | f#5:3 e5:1 d5:2 f#5:2 | e5:6 .:2 | d5:2 f#5:2 b5:3 a5:1 | g#5:2 e5:2 b4:4 | c#5:2 e5:2 a5:2 c#5:2 | b4:4 e5:4';
const TC1 = 'A D A E A D E A', TCB = 'F#m C#m D A Bm E A E';
const TOURNEY = all('A D A E', TC1, TC1, TCB, TC1);

const FOE_1 = 'e4:1 .:1 e4:1 g4:1 f#4:2 e4:2 | b4:3 a#4:1 b4:4 | f4:1 .:1 f4:1 a4:1 g4:2 f4:2 | c5:3 b4:1 c5:4 | e4:1 .:1 e4:1 g4:1 b4:2 e5:2 | d5:3 b4:1 g4:4 | c5:2 g4:2 e4:4 | d#4:4 f#4:4';
const FOE_B = 'c5:3 b4:1 a4:4 | b4:3 g4:1 e4:4 | c5:2 d5:1 e5:1 g5:4 | d5:4 b4:4 | e5:3 c5:1 a4:4 | g4:3 f#4:1 e4:4 | f#4:2 b4:2 d#5:4 | f#5:4 d#5:4';
const FC1 = 'Em Em F F Em Em C B', FCB = 'Am Em C G Am Em B B';
const FOE = all(FC1, FC1, FCB, FC1);

const BOSS_1 = 'f5:3 e5:1 f5:2 c5:2 | ab5:3 f5:1 db5:4 | g5:3 f5:1 eb5:2 bb4:2 | e5:4 c5:4 | f5:3 g5:1 ab5:2 f5:2 | c6:3 ab5:1 eb5:4 | db5:2 f5:2 bb5:3 ab5:1 | g5:4 e5:4';
const BOSS_B = 'f5:2 ab5:2 db6:4 | bb5:2 g5:2 eb5:4 | ab5:3 g5:1 f5:4 | c5:6 .:2 | db5:3 f5:1 bb5:4 | bb5:3 g5:1 eb5:4 | e5:2 g5:2 c6:4 | bb5:2 g5:2 e5:4';
const BOC1 = 'Fm Db Eb C Fm Ab Bbm C', BOCB = 'Db Eb Fm Fm Bbm Eb C C';
const BOSS = all('Fm Fm Db C', BOC1, BOC1, BOCB, BOC1);

/** the banner's tune, slowly, for somebody who isn't there */
const GRIEF_1 = 'd4:1 g4:3 a4:1 bb4:3 | a4:3 f4:1 d4:4 | eb4:1 g4:3 bb4:1 g4:3 | f4:6 .:2 | eb4:2 g4:2 c5:3 bb4:1 | bb4:3 a4:1 g4:4 | f#4:4 a4:4 | d4:6 .:2';
const GRIEF_2 = 'd4:1 g4:3 a4:1 bb4:3 | c5:3 a4:1 f4:4 | g4:3 bb4:1 eb5:4 | d5:6 .:2 | c5:3 d5:1 eb5:2 c5:2 | a4:3 bb4:1 a4:2 f#4:2 | g4:6 .:2 | .:8';
const GC1 = 'Gm Dm/F Eb Bb/D Cm Gm/Bb D D', GC2 = 'Gm F Eb Bb/D Cm D Gm Gm';
const GRIEF = all('Gm Eb Cm D', GC1, GC2);

const MARCH = 'k:2 s:1 s:1 k:1 k:1 s:2 | k:2 s:1 s:1 k:1 s:1 s:1 s:1';
const BEAT = 'k+h:1 h:1 s+h:1 h:1 k+h:1 k+h:1 s+h:1 h:1';
const CREEP = 'k:3 h:1 t:2 h:1 h:1 | k:3 h:1 t:1 t:1 h:2';
const TROT = 'k:1 h:1 t:1 k:1 h:1 h:1 t:1 h:1';

export const SONGS: Record<string, Song> = {
  title: { bpm: 84, vol: 1.3, parts: [
    { inst: 'horn', vol: 0.9, notes: all(rest(32), BANNER_1, BANNER_2, rest(64), rest(64)) },
    { inst: 'flute', vol: 0.9, notes: all(rest(32), rest(64), rest(64), BANNER_B, BANNER_2) },
    { inst: 'trumpet', vol: 0.5, notes: all(rest(32), rest(64), rest(64), rest(64), BANNER_2) },
    { inst: 'harp', vol: 0.9, notes: chords(FIELD, 'd4', WAVE) },
    { inst: 'strings', vol: 0.9, notes: all('*0.6', chords('D G A D', 'a3', WHOLE), chords(BC1, 'a3', WHOLE), '*0.8', chords(BC2, 'a3', WHOLE), '*1', chords(BCB, 'a3', WHOLE), chords(BC2, 'a3', WHOLE)) },
    { inst: 'choir', vol: 0.5, notes: all(rest(32), rest(128), chords(BCB, 'a3', WHOLE), chords(BC2, 'a3', WHOLE)) },
    { inst: 'bass', vol: 0.7, notes: chords(FIELD, 'd3', 'b:6 b:2') },
    { inst: 'drum', vol: 0.6, notes: all(rest(160), times(16, 'k:4 k:3 k:1')) },
  ] },
  home: { bpm: 88, vol: 1.5, parts: [
    { inst: 'reed', vol: 0.75, notes: all(rest(32), HOME_1, HOME_2, rest(64), HOME_2) },
    { inst: 'viol', vol: 0.8, notes: all(rest(32), rest(128), HOME_B, rest(64)) },
    { inst: 'lute', vol: 1, notes: chords(HOME, 'd4', WAVE) },
    { inst: 'strings', vol: 0.6, notes: chords(HOME, 'b3', WHOLE) },
    { inst: 'bass', vol: 0.6, notes: chords(HOME, 'd3', 'b:4 b:4') },
  ] },
  road: { bpm: 108, vol: 1.1, parts: [
    { inst: 'flute', vol: 1, notes: all(rest(32), ROAD_1, ROAD_2, rest(64), ROAD_1) },
    { inst: 'horn', vol: 0.75, notes: all(rest(32), rest(128), ROAD_B, rest(64)) },
    { inst: 'lute', vol: 1, notes: chords(ROAD, 'e4', 'b:1 0:1 1:1 2:1 1:1 0:1 1:1 2:1') },
    { inst: 'strings', vol: 0.55, notes: chords(ROAD, 'b3', WHOLE) },
    { inst: 'bass', vol: 0.75, notes: chords(ROAD, 'e3', WALK) },
    { inst: 'drum', vol: 0.6, notes: times(18, TROT + ' | ' + TROT) },
  ] },
  field: { bpm: 138, keep: true, parts: [
    { inst: 'trumpet', vol: 0.95, notes: all(rest(32), BANNER_1, BANNER_2, rest(64), BANNER_2) },
    { inst: 'reed', vol: 0.45, notes: all(rest(32), rest(64), BANNER_2, rest(64), BANNER_2) },
    { inst: 'viol', vol: 0.9, notes: all(rest(32), rest(128), BANNER_B, rest(64)) },
    { inst: 'horn', vol: 0.5, notes: all(chords('D G A D', 'a3', PUSH), chords(BC1, 'a3', '.:4 0+1:2 0+1:2'), chords(BC2, 'a3', '.:4 0+1:2 0+1:2'), chords(BCB, 'a3', '0+1:8'), chords(BC2, 'a3', PUSH)) },
    { inst: 'strings', vol: 0.75, notes: chords(FIELD, 'a3', '0+1+2:2 0+1+2:1 0+1+2:1 0+1+2:2 0+1+2:2') },
    { inst: 'lute', vol: 0.6, notes: chords(FIELD, 'd4', RUN) },
    { inst: 'bass', vol: 0.95, notes: chords(FIELD, 'd3', GALLOP) },
    { inst: 'drum', vol: 0.8, notes: all('c+k:8', rest(24), times(16, MARCH)) },
  ] },
  foe: { bpm: 132, keep: true, vol: 0.86, parts: [
    { inst: 'horn', vol: 1, notes: all(FOE_1, FOE_1, FOE_B, FOE_1) },
    { inst: 'reed', vol: 0.5, notes: all(rest(64), FOE_1, FOE_B, rest(64)) },
    { inst: 'strings', vol: 0.75, notes: chords(FOE, 'b3', '0+1+2:1 .:1 0+1+2:1 0+1+2:1 .:1 0+1+2:1 0+1+2:2') },
    { inst: 'bass', vol: 1, notes: chords(FOE, 'e3', 'b:1 b:1 B:1 b:1 b:1 b:1 B:1 b:1') },
    { inst: 'drum', vol: 0.85, notes: times(16, 'k:1 k:1 t:1 k:1 .:1 k:1 t:1 t:1 | k:1 k:1 t:1 k:1 s:1 k:1 t:1 s:1') },
  ] },
  boss: { bpm: 150, parts: [
    { inst: 'trumpet', vol: 0.9, notes: all(rest(32), BOSS_1, BOSS_1, rest(64), BOSS_1) },
    { inst: 'viol', vol: 1, notes: all(rest(32), rest(64), BOSS_1, BOSS_B, rest(64)) },
    { inst: 'choir', vol: 0.6, notes: all(rest(32), rest(64), chords(BOC1, 'c4', WHOLE), chords(BOCB, 'c4', WHOLE), chords(BOC1, 'c4', WHOLE)) },
    { inst: 'strings', vol: 0.9, notes: chords(BOSS, 'c4', '0+1+2:1 0+1+2:1 .:1 0+1+2:1 0+1+2:1 .:1 0+1+2:1 0+1+2:1') },
    { inst: 'lute', vol: 0.5, notes: chords(BOSS, 'f4', RUN) },
    { inst: 'bass', vol: 1, notes: chords(BOSS, 'f3', 'b:1 b:1 b:1 b:1 b:1 b:1 f:1 b:1') },
    { inst: 'drum', vol: 0.9, notes: times(18, 'k:1 h:1 s:1 k:1 k:1 h:1 s:1 h:1 | k:1 k:1 s:1 k:1 t:1 t:1 s:1 s:1') },
  ] },
  keep: { bpm: 112, keep: true, vol: 1.2, parts: [
    { inst: 'reed', vol: 0.8, notes: all(rest(32), KEEP_1, rest(64), KEEP_B, KEEP_1) },
    { inst: 'flute', vol: 0.9, notes: all(rest(32), rest(64), KEEP_1, rest(64), KEEP_1) },
    { inst: 'harp', vol: 0.7, notes: chords(KEEP, 'c4', STAB) },
    { inst: 'strings', vol: 0.5, notes: all('*0.6', chords('Cm Cm Ab G', 'g3', WHOLE), chords(all(KC1, KC1), 'g3', WHOLE), '*1', chords(KCB, 'g3', WHOLE), '*0.7', chords(KC1, 'g3', WHOLE)) },
    { inst: 'bass', vol: 0.95, notes: chords(KEEP, 'c3', 'b:1 .:2 b:1 f:1 .:1 B:1 .:1') },
    { inst: 'drum', vol: 0.65, notes: times(18, CREEP) },
  ] },
  night: { bpm: 100, keep: true, vol: 1.1, parts: [
    { inst: 'viol', vol: 1, notes: all(rest(32), NIGHT_1, rest(64), NIGHT_B, NIGHT_1) },
    { inst: 'horn', vol: 0.7, notes: all(rest(32), rest(64), NIGHT_1, rest(64), rest(64)) },
    { inst: 'harp', vol: 0.8, notes: chords(NIGHT, 'a3', RUN) },
    { inst: 'strings', vol: 0.7, notes: chords(NIGHT, 'e3', WHOLE) },
    { inst: 'choir', vol: 0.45, notes: all(rest(32), rest(128), chords(NCB, 'a3', WHOLE), chords(NC1, 'a3', WHOLE)) },
    { inst: 'bass', vol: 0.85, notes: chords(NIGHT, 'a2', 'b:3 b:3 b:2') },
    { inst: 'drum', vol: 0.8, notes: times(18, 'k:3 k:3 t:2 | k:3 k:2 t:1 t:1 t:1') },
  ] },
  pass: { bpm: 122, keep: true, parts: [
    { inst: 'flute', vol: 1, notes: all(rest(32), PASS_1, PASS_2, rest(64), PASS_2) },
    { inst: 'trumpet', vol: 0.7, notes: all(rest(32), rest(128), PASS_B, PASS_2) },
    { inst: 'bell', vol: 0.35, notes: chords(PASS, 'f#5', '0:4 2:4') },
    { inst: 'strings', vol: 0.85, notes: chords(PASS, 'f#3', '0+1+2:3 0+1+2:3 0+1+2:2') },
    { inst: 'lute', vol: 0.6, notes: chords(PASS, 'b3', RUN) },
    { inst: 'bass', vol: 0.95, notes: chords(PASS, 'b2', GALLOP) },
    { inst: 'drum', vol: 0.75, notes: times(18, `${BEAT} | ${BEAT}`) },
  ] },
  siege: { bpm: 128, keep: true, parts: [
    { inst: 'trumpet', vol: 0.95, notes: all(rest(32), SIEGE_1, SIEGE_2, rest(64), SIEGE_2) },
    { inst: 'horn', vol: 0.7, notes: all(chords('Dm Dm Bb A', 'a3', PUSH), rest(64), SIEGE_2, rest(64), SIEGE_2) },
    { inst: 'viol', vol: 1, notes: all(rest(32), rest(128), SIEGE_B, rest(64)) },
    { inst: 'choir', vol: 0.6, notes: all(rest(32), rest(64), chords(SC2, 'a3', WHOLE), chords(SCB, 'a3', WHOLE), chords(SC2, 'a3', WHOLE)) },
    { inst: 'strings', vol: 0.85, notes: chords(SIEGE, 'a3', '0+1+2:2 0+1+2:1 0+1+2:1 0+1+2:2 0+1+2:1 0+1+2:1') },
    { inst: 'bass', vol: 1, notes: chords(SIEGE, 'd3', GALLOP) },
    { inst: 'drum', vol: 0.9, notes: all('c+k:8 k:8 k:4 k:4 k:2 k:2 k:1 k:1 k:1 k:1', times(16, MARCH)) },
  ] },
  tourney: { bpm: 146, keep: true, parts: [
    { inst: 'reed', vol: 0.8, notes: all(rest(32), TOURNEY_1, rest(64), TOURNEY_B, TOURNEY_1) },
    { inst: 'flute', vol: 0.9, notes: all(rest(32), rest(64), TOURNEY_1, rest(64), TOURNEY_1) },
    { inst: 'trumpet', vol: 0.5, notes: all('a4:1 a4:1 a4:2 e5:4 | d5:2 f#5:2 a5:4 | c#5:1 c#5:1 c#5:2 e5:4 | b4:2 d5:2 e5:4', rest(256)) },
    { inst: 'lute', vol: 1, notes: chords(TOURNEY, 'e4', 'b:1 0+1:1 2:1 0+1:1 b:1 0+1:1 2:1 0+1:1') },
    { inst: 'bass', vol: 0.8, notes: chords(TOURNEY, 'a2', 'b:2 .:2 f:2 .:2') },
    { inst: 'drum', vol: 0.75, notes: times(36, 'k:2 t:1 t:1 k:1 h:1 t:1 h:1') },
  ] },
  grief: { bpm: 66, vol: 1.35, parts: [
    { inst: 'viol', vol: 1, notes: all(rest(32), GRIEF_1, rest(64)) },
    { inst: 'flute', vol: 0.9, notes: all(rest(32), rest(64), GRIEF_2) },
    { inst: 'harp', vol: 0.9, notes: chords(GRIEF, 'g3', 'b:2 1:2 2:2 3:2') },
    { inst: 'strings', vol: 0.75, notes: chords(GRIEF, 'd3', WHOLE) },
    { inst: 'choir', vol: 0.4, notes: all(rest(96), chords(GC2, 'g3', WHOLE)) },
  ] },
  won: { bpm: 132, once: true, vol: 1.1, parts: [
    { inst: 'trumpet', notes: 'a4:1 a4:1 a4:1 d5:3 f#5:2 | g5:3 f#5:1 e5:2 g5:2 | f#5:3 e5:1 a5:8 | .:4' },
    { inst: 'horn', vol: 0.8, notes: 'f#4:1 f#4:1 f#4:1 a4:3 d5:2 | b4:3 b4:1 b4:2 d5:2 | c#5:3 c#5:1 d5:8 | .:4' },
    { inst: 'strings', vol: 0.8, notes: all(chords('D G', 'a3', PUSH), 'a3+c#4+e4:4 a3+d4+f#4:12') },
    { inst: 'bass', notes: 'd3:3 d3:3 d3:2 | g2:3 g2:3 g2:2 | a2:4 d3:12' },
    { inst: 'drum', notes: 's:1 s:1 s:1 k:3 k:2 | k:3 s:1 k:2 s:2 | k:2 s:1 s:1 k+c:12' },
  ] },
  lost: { bpm: 60, once: true, vol: 1.3, parts: [
    { inst: 'viol', notes: 'd4:1 g4:3 a4:1 bb4:3 | a4:3 f#4:1 d4:4 | g4:12 .:4' },
    { inst: 'strings', vol: 0.8, notes: 'g3+bb3+d4:8 | f#3+a3+d4:8 | g3+bb3+d4:12 .:4' },
    { inst: 'bell', vol: 0.6, notes: '.:16 g3:12 .:4' },
  ] },
};
