/**
 * The tunes, as notes: see audio.ts. All of them are ours.
 * The river's tune (RIVER, in "title") runs through the rest: whole, in major, in pieces, or only as its first turn (up two steps, back, down a fourth).
 */
export type Inst = 'lute' | 'harp' | 'strings' | 'viol' | 'choir' | 'flute' | 'horn' | 'bass' | 'bell' | 'drum';
export interface Song {
  /** quarter notes a minute; a step is an eighth */
  bpm: number;
  vol?: number;
  once?: boolean;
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
const ROLL = 'b:1 1:1 2:1 3:1 2:1 1:1';
const WHOLE = '0+1+2:8';
const DOTTED = '0+1+2:6';

// ------------------------------------------------------------------ the river's tune, D dorian

const RIVER = 'd5:3 e5:1 f5:2 e5:2 | d5:2 a4:4 .:2 | c5:3 d5:1 e5:2 c5:2 | a4:6 .:2 | d5:3 e5:1 f5:2 g5:2 | a5:4 g5:2 f5:2 | e5:3 f5:1 e5:2 c5:2 | d5:6 .:2';
const RIVER_CHORDS = 'Dm Dm/F C Am Bb F C Dm';
const FAR = 'f5:3 g5:1 a5:2 c6:2 | b5:3 a5:1 g5:2 d5:2 | a5:3 g5:1 f5:2 e5:2 | f5:2 d5:4 .:2 | bb4:3 c5:1 d5:2 f5:2 | e5:4 c5:2 a4:2 | a4:3 b4:1 c#5:2 e5:2 | d5:6 .:2';
const FAR_CHORDS = 'F G/B Dm Bb Gm Am A Dm';
/** The same tune a fourth up, in G, for the siege and the night. */
const RIVER_G = 'g4:3 a4:1 bb4:2 a4:2 | g4:2 d4:4 .:2 | f4:3 g4:1 a4:2 f4:2 | d4:6 .:2 | g4:3 a4:1 bb4:2 c5:2 | d5:4 c5:2 bb4:2 | a4:3 bb4:1 a4:2 f4:2 | g4:6 .:2';

const TITLE = all('Dm Bb C Dm', RIVER_CHORDS, FAR_CHORDS, RIVER_CHORDS, 'Bb C Dm Dm');

const SKIRMISH_A = 'Dm C Am Dm Bb C Am Dm';
const SKIRMISH_B = 'Dm F C G Bb C Am Dm';
const SKIRMISH = all('Dm Dm C Dm', SKIRMISH_A, SKIRMISH_B, RIVER_CHORDS, SKIRMISH_A, 'Bb C Dm Dm');

const CAMP_A = 'F F/A Bb C F Gm C F';
const CAMP_B = 'Dm C Bb Am Bb F Gm C';
const CAMP_C = 'F Gm F C Bb Am Gm C';
const CAMP = all('F Bb F C', CAMP_A, CAMP_B, CAMP_A, CAMP_C, CAMP_A);
const CAMP_TUNE = 'f5:2 g5:1 a5:2 g5:1 | f5:3 c5:3 | d5:2 e5:1 f5:2 d5:1 | c5:5 .:1 | f5:2 g5:1 a5:2 c6:1 | bb5:2 a5:1 g5:3 | a5:1 g5:1 f5:1 e5:2 g5:1 | f5:5 .:1';

const MAP_A = 'G C Em D G F G/D G';
const MAP_B = 'Em Em/G D Bm C G D Em';
const MAP_C = 'C D Bm Em C D Am D';
const MAP = all('G F C D', MAP_A, MAP_B, MAP_A, MAP_C);
const MAP_TUNE = 'g4:3 d5:1 d5:4 | e5:2 d5:2 c5:2 d5:2 | b4:4 g4:4 | a4:6 .:2 | g4:3 b4:1 d5:4 | f5:2 e5:2 d5:2 c5:2 | d5:3 c5:1 b4:2 a4:2 | g4:6 .:2';

const TALK_A = 'F C/E Dm Am Bb F/A Gm C';
const TALK_B = 'Dm G C Am Bb Am Gm C';
const TALK = all(TALK_A, TALK_B, TALK_A, 'Bb F/A Gm C');
const TALK_TUNE = 'a4:4 c5:4 | g4:6 .:2 | f4:3 g4:1 a4:4 | e4:6 .:2 | d4:3 e4:1 f4:4 | c5:4 a4:4 | bb4:2 a4:2 g4:4 | g4:6 .:2';

const SORROW_A = 'Dm Dm/F C Am Bb Gm A Dm';
const SORROW_B = 'Bb F Gm Dm Eb F A A';
const SORROW = all('Dm Bb Gm A', SORROW_A, SORROW_B, SORROW_A, 'Gm Dm/F A Dm');
const SORROW_TUNE = 'd5:3 e5:1 f5:1 e5:1 | d5:2 a4:4 | c5:3 d5:1 e5:1 c5:1 | a4:5 .:1 | bb4:3 c5:1 d5:1 f5:1 | d5:4 bb4:2 | a4:2 c#5:2 e5:2 | d5:5 .:1';

const TENSION = all('Dm Dm Dm Dm', 'Dm Dm Eb Dm Gm Dm/F Eb A', 'Dm Dm Eb Dm Gm Dm/F Eb A', 'Bb Bb Gm Gm Eb Eb A A', 'Dm Eb Dm A');

const BOSS_A = 'Dm Bb Gm A Dm Eb A Dm';
const BOSS_B = 'Bb C Am Dm Bb Gm A A';
const BOSS_C = 'Dm Eb Dm Eb Gm A Bb A';
const BOSS = all('Dm Dm Eb A', BOSS_A, BOSS_A, BOSS_B, BOSS_C, BOSS_A, 'Dm Eb Gm A');
const BOSS_TUNE = 'd4:3 e4:1 f4:2 e4:2 | d4:2 f4:2 bb4:4 | g4:3 a4:1 bb4:2 a4:2 | a4:4 e4:4 | a4:3 bb4:1 a4:2 f4:2 | g4:4 eb4:4 | e4:3 f4:1 g4:2 e4:2 | d4:6 .:2';

const SIEGE_A = 'Gm Gm/Bb Eb D Cm Gm D Gm';
const SIEGE_B = 'Gm Gm/Bb F Dm Eb Bb F Gm';
const SIEGE_C = 'Eb F Gm Bb Cm Gm/Bb D D';
const SIEGE = all('Gm Gm Eb D', SIEGE_A, SIEGE_B, SIEGE_C, SIEGE_A);
const SIEGE_TUNE = 'd4:2 g4:2 g4:3 a4:1 | bb4:3 a4:1 g4:4 | g4:2 bb4:2 eb5:4 | d5:6 .:2 | c5:3 bb4:1 c5:2 eb5:2 | d5:4 bb4:4 | a4:3 bb4:1 c5:2 a4:2 | g4:6 .:2';

const SALLOW = all('Dm Bbm Dm Bbm', 'Dm Dm Bbm Dm Dm Bbm Gm A', 'Eb Dm Eb Dm Gm Bbm Dm A', 'Dm Bbm Dm Dm');

const TOWN_A = 'D A G A D G A D';
const TOWN_B = 'Bm Bm/D A F#m G D A A';
const TOWN_C = 'G A D Bm G D Em A';
const TOWN = all('D G D A', TOWN_A, TOWN_B, TOWN_A, TOWN_C, TOWN_A);
const TOWN_TUNE = 'd5:1 f#5:1 a5:2 g5:1 f#5:1 e5:2 | c#5:2 d5:1 e5:1 e5:2 a4:2 | b4:1 d5:1 g5:2 f#5:1 e5:1 d5:2 | c#5:2 d5:1 e5:1 a4:4 | d5:1 f#5:1 a5:2 g5:1 f#5:1 e5:2 | d5:2 e5:1 f#5:1 g5:2 b5:2 | a5:2 g5:1 f#5:1 e5:2 c#5:2 | d5:6 .:2';

const ORDER_A = 'D Am/C G/B Gm/Bb D/A Em/G A D';
const ORDER_B = 'Dm Dm/F Bb Bb C C Am A';
const ORDER = all('D Am/C Gm/Bb D', ORDER_A, ORDER_B, 'D Am/C Gm/Bb D');

const HERON_1 = 'Dm Dm Bb A Dm Dm/F Gm A';
const HERON_2 = 'Dm Dm Gm A Bb C A Dm';
const HERON_B = 'F C Bb F Gm Dm A A';
const HERON_C = 'Dm Eb Dm A Gm Eb A A';
const HERON = all('Dm Dm Eb A', HERON_1, HERON_2, HERON_B, HERON_1, HERON_2, HERON_C);
/** Two players: one leads, the other answers. */
const LEAD = 'd5:2 e5:1 f5:2 e5:1 | d5:1 c#5:1 d5:1 a4:3 | bb4:2 c5:1 d5:2 f5:1 | e5:3 c#5:3';
const ANSWER = 'd5:2 e5:1 f5:2 g5:1 | a5:3 f5:3 | g5:1 a5:1 bb5:1 bb5:1 a5:1 g5:1 | a5:2 g5:1 e5:3';
const PRESS = 'd5:2 e5:1 f5:2 e5:1 | d5:1 c#5:1 d5:1 a5:3 | g5:2 f5:1 d5:2 bb4:1 | a4:3 c#5:2 e5:1 | f5:2 d5:1 bb4:3 | g5:2 e5:1 c5:3 | a5:1 g5:1 e5:1 c#5:2 e5:1 | d5:5 .:1';
const PARRY = 'a4:2 .:4 | .:3 f5:3 | bb4:6 | e4:3 a4:3 | d5:2 bb4:1 f4:3 | e5:2 c5:1 g4:3 | e5:3 a4:3 | f4:5 .:1';

const NIGHT_A = 'Gm Dm/F Eb Bb/D Cm Gm Eb D';
const NIGHT_B = 'Gm C F Dm Eb Bb F Gm';
const NIGHT = all(NIGHT_A, NIGHT_B, NIGHT_A);

// the flute has the dance, and the viol the river's tune, in A minor, while the others wait
const COURT_1 = 'C G/B Am Em F C/E Dm G';
const COURT_2 = 'C G/B Am Em F C/E G C';
const COURT_B = 'Am Am/C G Em F C G Am';
const COURT_C = 'F G Em Am Dm Am/C F G';
const COURT_TUNE_1 = 'g4:2 c5:1 d5:1 e5:2 | d5:4 b4:2 | c5:2 a4:1 b4:1 c5:2 | b4:4 g4:2 | a4:2 c5:1 d5:1 f5:2 | e5:3 d5:1 c5:2 | d5:2 f5:2 e5:1 d5:1 | d5:5 .:1';
const COURT_TUNE_2 = 'g4:2 c5:1 d5:1 e5:2 | d5:4 b4:2 | c5:2 a4:1 b4:1 c5:2 | b4:4 g4:2 | a4:2 c5:1 d5:1 f5:2 | e5:2 g5:2 e5:2 | d5:2 e5:1 d5:1 b4:2 | c5:5 .:1';

const LISTS_1 = 'D D G A D Bm C A';
const LISTS_2 = 'D D G A Bm G A D';
const LISTS_B = 'Bm A G D Em Bm G A';
const LISTS_C = 'D C G D D C G A';
const LISTS = all('D C G A', LISTS_1, LISTS_2, LISTS_B, LISTS_C, LISTS_1, LISTS_2);
const LISTS_TUNE_1 = 'a4:2 d5:1 e5:1 f#5:2 e5:1 d5:1 | a4:2 d5:2 f#5:4 | g5:2 f#5:1 e5:1 d5:2 b4:2 | c#5:3 d5:1 e5:4 | a4:2 d5:1 e5:1 f#5:2 e5:1 d5:1 | b4:2 d5:2 f#5:4 | e5:2 d5:1 c5:1 g4:2 c5:2 | c#5:2 b4:1 c#5:1 a4:4';
const LISTS_TUNE_2 = 'a4:2 d5:1 e5:1 f#5:2 e5:1 d5:1 | a4:2 d5:2 f#5:4 | g5:2 f#5:1 e5:1 d5:2 b4:2 | c#5:3 d5:1 e5:4 | f#5:2 e5:1 d5:1 b4:4 | g5:2 f#5:1 e5:1 d5:4 | c#5:2 d5:1 e5:1 a5:2 c#5:2 | d5:6 .:2';

// the river's first turn, rocked like a cradle; easy to hum
const PONY_1 = 'Am Am/C F C Dm Am/C E E';
const PONY_2 = 'Am Am/C F C Dm Am/C E Am';
const PONY_B = 'F C G Am F C Dm E';
const PONY_END = 'Am Am Am/C Am/C F F E E';
const PONY_TUNE_1 = 'a5:2 b5:1 c6:2 b5:1 | a5:3 e5:3 | f5:2 g5:1 a5:2 f5:1 | e5:5 .:1 | f5:2 e5:1 d5:2 f5:1 | e5:2 c5:1 a4:3 | b4:2 c5:1 d5:2 b4:1 | e5:5 .:1';
const PONY_TUNE_2 = 'a5:2 b5:1 c6:2 b5:1 | a5:3 e5:3 | f5:2 g5:1 a5:2 f5:1 | e5:5 .:1 | f5:2 e5:1 d5:2 f5:1 | e5:2 c5:1 a4:3 | b4:2 d5:1 c5:2 b4:1 | a4:5 .:1';
const PONY_TUNE_B = 'c6:3 a5:3 | g5:2 e5:1 c5:3 | d5:2 e5:1 g5:2 b5:1 | a5:5 .:1 | c6:3 a5:3 | g5:2 a5:1 g5:2 e5:1 | f5:2 e5:1 d5:3 | e5:5 .:1';
/** The box runs down, and stops before the tune is over. */
const PONY_SLOW = 'a5:4 b5:2 | c6:4 b5:2 | a5:6 | e5:6 | f5:4 g5:2 | a5:6 | .:12';

// every line of it stops short of home: on the fifth, or on nothing
const HOME_A = 'G D/F# Em C G/B C Am D';
const HOME_B = 'C G/B Am Em C G/B Am D';
const HOME = all('G C G D', HOME_A, HOME_B, HOME_A, 'G D/F# C D');
const HOME_TUNE = 'd5:3 b4:1 g4:2 b4:2 | a4:6 .:2 | b4:3 c5:1 d5:2 g5:2 | e5:6 .:2 | d5:3 b4:1 g4:2 b4:2 | c5:4 e5:4 | c5:3 b4:1 a4:2 c5:2 | a4:6 .:2';

const FIRE_1 = 'Em Em/G C B Em G Am B';
const FIRE_2 = 'Em Em/G C B C D Em Em';
const FIRE_B = 'Am Em F Em Am C F B';
const FIRE_C = 'C D Em Bm C D B B';
const FIRE = all('Em F Em B', FIRE_1, FIRE_2, FIRE_B, FIRE_C, FIRE_1, FIRE_2);
const FIRE_TUNE_1 = 'b4:3 e5:3 d5:2 | b4:3 g4:5 | c5:3 e5:3 g5:2 | f#5:3 d#5:5 | e5:3 g5:3 e5:2 | d5:3 b4:5 | a4:3 c5:3 e5:2 | d#5:3 f#5:3 b4:2';
const FIRE_TUNE_2 = 'b4:3 e5:3 d5:2 | b4:3 g4:5 | c5:3 e5:3 g5:2 | f#5:3 d#5:5 | e5:3 g5:3 e5:2 | f#5:3 a5:3 f#5:2 | e5:8 | e5:4 .:4';

// the siege's tune over a bass that keeps stepping down; each time round there is less of it left
const PLANKS_A = 'Gm Dm/F Eb D Cm Gm/Bb D Eb';
const PLANKS_B = 'Eb Bb/D Cm Gm Ab Gm/Bb Cm D';
const PLANKS_C = 'Gm Gm/Bb F Dm Eb Bb F Gm';
const PLANKS = all('Gm Gm/F Eb D', PLANKS_A, PLANKS_A, PLANKS_B, PLANKS_C, PLANKS_A, 'Eb D Eb D');
const PLANKS_TUNE = 'd4:2 g4:2 g4:3 a4:1 | a4:3 g4:1 f4:4 | g4:2 bb4:2 eb5:4 | d5:6 .:2 | c5:3 bb4:1 c5:2 eb5:2 | d5:4 bb4:4 | a4:3 bb4:1 c5:2 a4:2 | g4:6 .:2';

export const SONGS: Record<string, Song> = {
  title: {
    bpm: 76, vol: 1.35,
    parts: [
      { inst: 'flute', vol: 0.9, notes: all(rest(32), RIVER, FAR, RIVER, '*0.75 d5:3 e5:1 f5:2 e5:2 | e5:2 c5:4 .:2 | d5:2 a4:6 | .:8') },
      { inst: 'lute', notes: chords(TITLE, 'd3', WAVE) },
      { inst: 'harp', vol: 0.55, notes: all(rest(160), chords(RIVER_CHORDS, 'd5', '.:1 0:1 .:1 1:1 .:1 2:1 .:1 1:1'), chords('Bb C Dm Dm', 'd5', '0:2 1:2 2:4')) },
      { inst: 'strings', vol: 0.8, notes: all('*0.6', chords('Dm Bb C Dm', 'a3', WHOLE), '*0.7', chords(RIVER_CHORDS, 'a3', WHOLE), '*0.9', chords(FAR_CHORDS, 'a3', WHOLE), '*1', chords(RIVER_CHORDS, 'a3', WHOLE), '*0.7', chords('Bb C Dm Dm', 'a3', WHOLE)) },
      { inst: 'horn', vol: 0.6, notes: all(rest(160), 'd4:4 f4:4 | f4:8 | e4:4 g4:4 | e4:8 | f4:4 d4:4 | c4:4 f4:4 | g4:4 e4:4 | f4:8', rest(32)) },
      { inst: 'bass', vol: 0.7, notes: all(rest(96), chords(all(FAR_CHORDS, RIVER_CHORDS), 'd3', 'b:6 b:2'), chords('Bb C Dm Dm', 'd3', 'b:8')) },
    ],
  },
  skirmish: {
    bpm: 132,
    parts: [
      { inst: 'lute', notes: chords(SKIRMISH, 'c4', 'b:1 2:1 3:1 2:1 4:1 3:1 2:1 1:1') },
      { inst: 'horn', vol: 0.9, notes: all(rest(32), 'd4:3 f4:1 a4:4 | g4:3 f4:1 e4:4 | c4:3 e4:1 g4:4 | a4:2 g4:2 f4:2 e4:2 | f4:3 g4:1 bb4:4 | g4:3 a4:1 c5:4 | a4:4 g4:2 e4:2 | d4:8', 'a4:3 d5:1 d5:4 | c5:2 bb4:2 a4:4 | g4:3 c5:1 c5:4 | b4:2 a4:2 g4:2 a4:2 | bb4:3 a4:1 f4:4 | c5:3 b4:1 g4:4 | a4:2 c5:2 e5:2 c5:2 | d5:6 .:2', rest(64), 'd4:3 f4:1 a4:4 | g4:3 f4:1 e4:4 | c4:3 e4:1 g4:4 | a4:2 g4:2 f4:2 e4:2 | f4:3 g4:1 bb4:4 | g4:3 a4:1 c5:4 | a4:4 g4:2 e4:2 | d4:8', 'f4:3 g4:1 bb4:4 | g4:3 a4:1 c5:4 | d5:8 | .:8') },
      { inst: 'flute', vol: 0.85, notes: all(rest(160), RIVER, '*0.7', 'a5:3 g5:1 f5:4 | e5:8 | e5:3 d5:1 c5:4 | d5:8 | f5:4 d5:4 | e5:4 g5:4 | e5:3 d5:1 c5:4 | a4:8', rest(32)) },
      { inst: 'strings', vol: 0.6, notes: chords(SKIRMISH, 'a3', '0+1+2:3 0+1+2:1 0+1+2:2 0+1+2:2') },
      { inst: 'viol', vol: 0.55, notes: all(rest(96), 'f5:8 | f5:4 a5:4 | g5:8 | d5:8 | d5:4 f5:4 | e5:8 | e5:4 c5:4 | a4:8', rest(160)) },
      { inst: 'bass', notes: chords(SKIRMISH, 'c3', 'b:2 b:1 b:1 f:2 b:2') },
      { inst: 'drum', vol: 0.8, notes: all(times(3, 'k:2 h:1 t:1 s:2 t:1 h:1'), 'k:1 k:1 h:1 t:1 s:1 s:1 t:1 t:1') },
    ],
  },
  victory: {
    bpm: 120, once: true,
    parts: [
      { inst: 'horn', notes: 'a4:1 a4:1 a4:1 d5:5 | d5:3 e5:1 f5:2 g5:2 | a5:4 g5:2 e5:2 | d5+f#5:12 .:4' },
      { inst: 'viol', vol: 0.6, notes: 'f5:1 f5:1 f5:1 a5:5 | bb5:8 | c6:4 e6:4 | d6:12 .:4' },
      { inst: 'strings', notes: all(chords('Dm Bb C', 'a3', '0+1+2:3 0+1+2:5'), 'a3+d4+f#4:12 .:4') },
      { inst: 'harp', vol: 0.7, notes: all(rest(24), 'd4:1 f#4:1 a4:1 d5:1 f#5:1 a5:1 d6:10') },
      { inst: 'bass', notes: 'd2:3 d2:5 | bb1:3 bb1:5 | c2:4 c2:4 | d2:12 .:4' },
      { inst: 'drum', notes: 'k:1 k:1 k:1 k+c:5 | k:4 t:2 t:2 | k:2 t:2 s:1 s:1 s:1 s:1 | k+c:16' },
    ],
  },
  defeat: {
    bpm: 66, vol: 1.3, once: true,
    parts: [
      { inst: 'viol', vol: 0.9, notes: 'd4:3 e4:1 f4:2 e4:2 | d4:2 a3:6 | bb3:4 c#4:4 | d4:12 .:4' },
      { inst: 'strings', vol: 0.8, notes: 'd3+a3+f4:8 | f3+a3+d4:8 | g3+bb3+d4:4 a3+c#4+e4:4 | d3+a3+d4:12 .:4' },
      { inst: 'harp', vol: 0.7, notes: all(rest(24), 'd3:1 a3:1 d4:1 f4:1 a4:1 d5:11') },
      { inst: 'bass', vol: 0.8, notes: 'd2:8 | f2:8 | g2:4 a2:4 | d2:12 .:4' },
      { inst: 'bell', vol: 0.5, notes: 'd4:8 | .:8 | .:8 | d4:16' },
    ],
  },

  // ------------------------------------------------------------------ between battles

  // the river's tune in F major, by a fire
  camp: {
    bpm: 96, vol: 1.2,
    parts: [
      { inst: 'flute', vol: 0.85, notes: all(rest(24), CAMP_TUNE, 'a5:3 f5:2 a5:1 | g5:3 e5:3 | f5:3 d5:2 f5:1 | e5:2 d5:1 c5:3 | d5:2 e5:1 f5:2 g5:1 | a5:2 f5:1 c5:3 | g5:2 a5:1 bb5:1 a5:1 g5:1 | g5:3 e5:3', CAMP_TUNE, rest(48), '*0.85', CAMP_TUNE) },
      { inst: 'viol', vol: 0.65, notes: all(rest(168), 'c5:3 a4:3 | bb4:2 a4:1 g4:3 | a4:2 bb4:1 c5:2 d5:1 | c5:5 .:1 | d5:3 f5:3 | e5:2 d5:1 c5:3 | bb4:2 c5:1 d5:2 e5:1 | c5:5 .:1', '*0.65 c5:6 | a4:6 | bb4:6 | g4:6 | a4:6 | d5:6 | c5:3 bb4:3 | a4:5 .:1') },
      { inst: 'lute', notes: chords(CAMP, 'c4', 'b:1 0:1 1:1 f:1 2:1 1:1') },
      { inst: 'strings', vol: 0.45, notes: all(rest(72), chords(all(CAMP_B, CAMP_A, CAMP_C, CAMP_A), 'g3', DOTTED)) },
      { inst: 'bass', vol: 0.6, notes: all(rest(24), chords(all(CAMP_A, CAMP_B, CAMP_A, CAMP_C, CAMP_A), 'e3', 'b:3 f:2 b:1')) },
      { inst: 'drum', vol: 0.3, notes: all(rest(72), times(24, 'k:2 h:1 t:2 h:1'), rest(48)) },
    ],
  },
  map: {
    bpm: 104, vol: 1.05,
    parts: [
      { inst: 'horn', vol: 0.9, notes: all(rest(32), MAP_TUNE, rest(64), MAP_TUNE, '*0.8 g4:8 | a4:8 | f#4:8 | g4:8 | e4:4 g4:4 | f#4:4 a4:4 | c5:8 | a4:6 .:2') },
      { inst: 'flute', vol: 0.85, notes: all(rest(96), 'e5:3 f#5:1 g5:2 f#5:2 | e5:2 b4:4 .:2 | d5:3 e5:1 f#5:2 d5:2 | b4:6 .:2 | e5:3 f#5:1 g5:2 a5:2 | b5:4 a5:2 g5:2 | f#5:3 g5:1 f#5:2 d5:2 | e5:6 .:2', '*0.7 b5:8 | g5:4 e5:4 | g5:8 | f#5:6 .:2 | b5:4 g5:4 | a5:4 f5:4 | b5:4 g5:4 | d5:6 .:2', '*1 e5:4 g5:4 | f#5:4 d5:4 | b4:4 d5:4 | e5:6 .:2 | c5:3 d5:1 e5:2 g5:2 | f#5:4 a5:4 | g5:3 f#5:1 e5:2 c5:2 | d5:6 .:2') },
      { inst: 'lute', notes: chords(MAP, 'b3', 'b:1 1:1 2:1 f:1 3:1 2:1 1:1 2:1') },
      { inst: 'strings', vol: 0.65, notes: all('*0.7', chords(all('G F C D', MAP_A), 'a3', WHOLE), '*1', chords(all(MAP_B, MAP_A, MAP_C), 'a3', '0+1+2:6 0+1+2:2')) },
      { inst: 'bass', vol: 0.85, notes: chords(MAP, 'e3', 'b:3 b:1 f:2 b:2') },
      { inst: 'drum', vol: 0.5, notes: all(rest(32), times(8, 'k:3 k:1 t:2 h:1 h:1'), times(24, 'k:3 k:1 s:2 t:1 h:1')) },
    ],
  },
  // stays under the words
  talk: {
    bpm: 84, vol: 1.35,
    parts: [
      { inst: 'harp', notes: chords(TALK, 'c4', 'b:1 0:1 1:1 2:1 3:1 2:1 1:2') },
      { inst: 'viol', vol: 0.55, notes: all(rest(64), 'd5:3 e5:1 f5:2 e5:2 | d5:4 b4:4 | c5:3 b4:1 g4:4 | a4:6 .:2 | f5:3 e5:1 d5:4 | e5:2 c5:2 a4:4 | bb4:3 a4:1 g4:2 bb4:2 | g4:6 .:2', rest(96)) },
      { inst: 'flute', vol: 0.6, notes: all(TALK_TUNE, rest(64), TALK_TUNE, 'd5:3 c5:1 bb4:4 | a4:6 .:2 | bb4:3 a4:1 g4:4 | g4:6 .:2') },
      { inst: 'strings', vol: 0.45, notes: chords(TALK, 'g3', WHOLE) },
      { inst: 'bass', vol: 0.45, notes: chords(TALK, 'e3', 'b:8') },
    ],
  },
  sorrow: {
    bpm: 60, vol: 1.25,
    parts: [
      { inst: 'viol', notes: all(rest(24), SORROW_TUNE, 'f5:4 e5:1 d5:1 | c5:4 a4:2 | d5:3 c5:1 bb4:2 | a4:5 .:1 | g4:3 a4:1 bb4:2 | a4:4 f4:2 | a4:3 g4:1 e4:2 | a4:5 .:1', SORROW_TUNE, '*0.7 bb4:3 a4:1 g4:2 | a4:4 f4:2 | e4:3 g4:1 e4:2 | d4:5 .:1') },
      { inst: 'harp', vol: 0.9, notes: chords(SORROW, 'a3', ROLL) },
      { inst: 'strings', vol: 0.6, notes: all(rest(72), chords(all(SORROW_B, SORROW_A, 'Gm Dm/F A Dm'), 'e3', DOTTED)) },
      { inst: 'flute', vol: 0.5, notes: all(rest(120), 'f5:6 | f5:4 d5:2 | e5:6 | c5:4 e5:2 | f5:6 | g5:4 d5:2 | e5:6 | f5:5 .:1', rest(24)) },
      { inst: 'bass', vol: 0.55, notes: all(rest(72), chords(all(SORROW_B, SORROW_A, 'Gm Dm/F A Dm'), 'e3', 'b:6')) },
    ],
  },
  town: {
    bpm: 120, vol: 1.05,
    parts: [
      { inst: 'flute', vol: 0.9, notes: all(rest(32), TOWN_TUNE, rest(64), TOWN_TUNE, 'b5:2 a5:1 g5:1 d5:4 | c#5:2 e5:2 a5:4 | f#5:2 a5:1 f#5:1 d5:4 | b4:2 d5:2 f#5:4 | g5:2 f#5:1 g5:1 b5:4 | a5:2 f#5:2 d5:4 | e5:2 f#5:1 g5:1 b4:4 | c#5:2 e5:2 a4:4', TOWN_TUNE) },
      { inst: 'viol', vol: 0.75, notes: all(rest(96), 'b4:3 c#5:1 d5:2 c#5:2 | b4:2 f#4:4 .:2 | a4:3 b4:1 c#5:2 a4:2 | f#4:6 .:2 | b4:3 c#5:1 d5:2 e5:2 | f#5:4 e5:2 d5:2 | c#5:3 d5:1 e5:2 c#5:2 | a4:6 .:2', rest(128), '*0.7 f#4:4 a4:4 | a4:8 | g4:4 b4:4 | e4:8 | f#4:4 a4:4 | b4:4 d5:4 | c#5:4 a4:4 | f#4:6 .:2') },
      { inst: 'lute', notes: chords(TOWN, 'a3', 'b:1 1+2:1 3:1 1+2:1 f:1 1+2:1 3:1 2:1') },
      { inst: 'strings', vol: 0.4, notes: all(rest(96), chords(all(TOWN_B, TOWN_A, TOWN_C, TOWN_A), 'a3', '.:2 0+1+2:1 .:1 .:2 0+1+2:1 .:1')) },
      { inst: 'bass', vol: 0.85, notes: chords(TOWN, 'd3', 'b:2 .:2 f:2 b:1 b:1') },
      { inst: 'drum', vol: 0.55, notes: all(rest(32), times(39, 'k:2 h:1 h:1 t:2 h:1 t:1'), 'k:2 h:1 h:1 t:1 t:1 s:1 s:1') },
    ],
  },
  night: {
    bpm: 72, vol: 1.3,
    parts: [
      { inst: 'flute', vol: 0.7, notes: all('bb4:3 a4:1 g4:4 | a4:6 .:2 | g4:3 f4:1 eb4:4 | f4:6 .:2 | eb4:3 f4:1 g4:2 c5:2 | bb4:4 d5:4 | c5:3 bb4:1 g4:4 | a4:6 .:2', rest(64), 'bb4:3 a4:1 g4:4 | a4:6 .:2 | g4:3 f4:1 eb4:4 | f4:6 .:2 | eb4:3 f4:1 g4:2 c5:2 | bb4:4 d5:4 | c5:3 bb4:1 g4:4 | f#4:6 .:2') },
      { inst: 'viol', vol: 0.6, notes: all(rest(64), RIVER_G, rest(64)) },
      { inst: 'harp', notes: chords(NIGHT, 'bb3', 'b:2 1:1 2:1 3:2 2:1 1:1') },
      { inst: 'strings', vol: 0.5, notes: chords(NIGHT, 'f3', WHOLE) },
      { inst: 'choir', vol: 0.4, notes: all(rest(128), chords(NIGHT_A, 'f4', '0+2:8')) },
      { inst: 'bell', vol: 0.25, notes: all('.:4 d6:4 | .:24', '.:6 a5:2 | .:24') },
      { inst: 'bass', vol: 0.55, notes: chords(NIGHT, 'd3', 'b:8') },
    ],
  },

  // a minuet
  court: {
    bpm: 112, vol: 1.2,
    parts: [
      { inst: 'flute', vol: 0.85, notes: all(rest(24), COURT_TUNE_1, COURT_TUNE_2, rest(48), 'a5:3 g5:1 f5:2 | g5:3 d5:3 | g5:2 e5:2 b4:2 | c5:5 .:1 | f5:3 e5:1 d5:2 | e5:3 c5:3 | a4:2 c5:2 f5:2 | d5:5 .:1', COURT_TUNE_1, COURT_TUNE_2, '*0.7 e5:3 d5:1 c5:2 | a4:5 .:1 | g4:2 c5:2 e5:2 | d5:5 .:1') },
      { inst: 'viol', vol: 0.7, notes: all(rest(120), 'a4:3 b4:1 c5:1 b4:1 | a4:2 e4:4 | g4:3 a4:1 b4:1 g4:1 | e4:5 .:1 | a4:3 b4:1 c5:1 d5:1 | e5:3 d5:1 c5:2 | b4:3 c5:1 b4:1 g4:1 | a4:5 .:1', rest(48), '*0.7 e4:6 | g4:6 | a4:4 e4:2 | g4:6 | f4:4 a4:2 | g4:6 | a4:4 f4:2 | g4:5 .:1 | e4:6 | g4:6 | a4:4 e4:2 | g4:6 | f4:4 a4:2 | g4:4 c5:2 | b4:4 g4:2 | e4:5 .:1', rest(24)) },
      { inst: 'harp', vol: 1.25, notes: all('*1.2', chords('C F/C C G', 'c4', 'b:2 1+2:2 1+2:2'), '*1', chords(all(COURT_1, COURT_2), 'c4', 'b:2 1+2:2 1+2:2'), chords(all(COURT_B, COURT_C), 'c4', ROLL), chords(all(COURT_1, COURT_2), 'c4', 'b:2 1+2:1 3:1 1+2:2'), chords('Am F C/G G', 'c4', ROLL)) },
      { inst: 'lute', vol: 0.5, notes: all(rest(72), chords(COURT_2, 'c4', '.:2 3:1 2:1 1:2'), rest(48), chords(all(COURT_C, COURT_1, COURT_2), 'c4', '.:2 3:1 2:1 1:2'), rest(24)) },
      { inst: 'strings', vol: 0.45, notes: all(rest(72), chords(all(COURT_2, COURT_B, COURT_C, COURT_1, COURT_2, 'Am F C/G G'), 'g3', DOTTED)) },
      { inst: 'bell', vol: 0.25, notes: all('g5:6', rest(114), 'e5:6', rest(90), 'g5:6', rest(114)) },
      { inst: 'bass', vol: 0.55, notes: all(rest(24), chords(all(COURT_1, COURT_2), 'e3', 'b:4 .:2'), chords(all(COURT_B, COURT_C), 'e3', 'b:6'), chords(all(COURT_1, COURT_2), 'e3', 'b:4 f:2'), chords('Am F C/G G', 'e3', 'b:6')) },
    ],
  },
  home: {
    bpm: 80, vol: 1.2,
    parts: [
      { inst: 'viol', vol: 0.75, notes: all(rest(32), HOME_TUNE, '*0.6 g4:8 | g4:4 b4:4 | a4:8 | g4:8 | g4:4 c5:4 | b4:8 | c5:4 a4:4 | f#4:6 .:2', '*0.7 b4:8 | f#4:8 | g4:4 b4:4 | c5:6 .:2 | b4:8 | g4:4 c5:4 | e4:4 a4:4 | f#4:6 .:2', rest(32)) },
      { inst: 'flute', vol: 0.8, notes: all(rest(96), 'e5:3 d5:1 c5:2 e5:2 | d5:4 b4:4 | c5:3 b4:1 a4:2 c5:2 | b4:6 .:2 | e5:3 f#5:1 g5:2 e5:2 | d5:4 g5:4 | e5:3 d5:1 c5:2 e5:2 | d5:6 .:2', HOME_TUNE, '*0.8 d5:3 b4:1 g4:2 b4:2 | a4:6 .:2 | .:16') },
      { inst: 'lute', vol: 1.4, notes: all('*1.4', chords('G C G D', 'b3', 'b:1 0:1 1:1 2:1 f:1 2:1 1:1 0:1'), '*0.8', chords(all(HOME_A, HOME_B, HOME_A), 'b3', 'b:1 0:1 1:1 2:1 f:1 2:1 1:1 0:1'), '*1', chords('G D/F# C D', 'b3', 'b:1 0:1 1:1 2:1 f:1 2:1 1:1 0:1')) },
      { inst: 'harp', vol: 0.5, notes: all(rest(96), chords(HOME_B, 'b4', '.:4 0:1 1:1 2:2'), rest(64), chords('G D/F# C D', 'b4', '.:4 0:1 1:1 2:2')) },
      { inst: 'strings', vol: 0.45, notes: all('*0.6', chords('G C G D', 'g3', WHOLE), rest(32), '*1', chords(all('G/B C Am D', HOME_B, HOME_A), 'g3', WHOLE), rest(32)) },
      { inst: 'bass', vol: 0.55, notes: chords(HOME, 'e3', 'b:6 b:2') },
    ],
  },

  // ------------------------------------------------------------------ before a storm

  // the river's tune never gets past its third note
  tension: {
    bpm: 100, vol: 1.15,
    parts: [
      { inst: 'lute', vol: 0.8, notes: chords(TENSION, 'a3', 'b:1 .:1 b:1 0:1 .:1 b:1 1:1 0:1') },
      { inst: 'strings', vol: 0.7, notes: all(rest(32), '*0.5', chords('Dm Dm Eb Dm Gm Dm/F Eb A', 'e3', WHOLE), '*0.8', chords('Dm Dm Eb Dm Gm Dm/F Eb A', 'a3', WHOLE), '*1', chords('Bb Bb Gm Gm Eb Eb A A', 'a3', '0+1+2:1 0+1+2:1 0+1+2:1 0+1+2:1 0+1+2:2 .:2'), '*0.6', chords('Dm Eb Dm A', 'a3', WHOLE)) },
      { inst: 'flute', vol: 0.65, notes: all(rest(32), 'd4:3 e4:1 f4:4 | .:8 | g4:4 bb4:4 | a4:6 .:2 | .:8 | d4:3 e4:1 f4:4 | g4:6 .:2 | e4:6 .:2', rest(160)) },
      { inst: 'horn', vol: 0.7, notes: all(rest(96), 'd4:3 e4:1 f4:4 | .:8 | g4:4 eb4:4 | d4:6 .:2 | .:8 | d4:3 e4:1 f4:4 | g4:4 bb4:4 | a4:6 .:2', 'bb3:3 c4:1 d4:4 | f4:8 | d4:3 e4:1 g4:4 | bb4:8 | g4:3 f4:1 eb4:4 | bb4:8 | a4:8 | c#5:6 .:2', rest(32)) },
      { inst: 'bass', vol: 0.9, notes: chords(TENSION, 'd3', 'b:1 .:2 b:1 .:2 b:1 .:1') },
      { inst: 'drum', vol: 0.7, notes: all(times(4, 'k:3 t:5'), times(16, 'k:3 k:3 t:2'), times(8, 'k:1 t:1 t:1 k:1 t:2 h:1 h:1'), times(4, 'k:3 t:5')) },
    ],
  },
  sallow: {
    bpm: 60, vol: 1.2,
    parts: [
      { inst: 'choir', vol: 0.9, notes: all('*0.7', chords('Dm Bbm Dm Bbm', 'a3', WHOLE), '*0.9', chords('Dm Dm Bbm Dm Dm Bbm Gm A', 'a3', WHOLE), '*1', chords('Eb Dm Eb Dm Gm Bbm Dm A', 'a3', WHOLE), '*0.7', chords('Dm Bbm Dm Dm', 'a3', WHOLE)) },
      { inst: 'flute', vol: 0.6, notes: all(rest(32), 'd5:3 e5:1 f5:2 .:2 | .:8 | db5:4 bb4:4 | a4:6 .:2 | d5:3 e5:1 f5:2 a5:2 | f5:4 db5:4 | d5:4 bb4:4 | c#5:6 .:2', rest(64), 'e5:2 f5:2 e5:1 d5:3 | db5:4 bb4:4 | a4:6 .:2 | .:8') },
      { inst: 'viol', vol: 0.55, notes: all(rest(96), 'g4:8 | f4:6 .:2 | bb4:4 g4:4 | a4:6 .:2 | bb4:8 | db5:8 | d5:4 a4:4 | e4:6 .:2', rest(32)) },
      { inst: 'harp', vol: 0.75, notes: chords(SALLOW, 'a4', '3:1 .:2 1:1 .:1 4:1 .:1 0:1') },
      { inst: 'bell', vol: 0.45, notes: all('d4:16', rest(16), 'd4:16', rest(48), 'd4:16', rest(48), 'd4:32') },
      { inst: 'bass', vol: 0.8, notes: all(times(4, 'd2:8'), 'd2:8 | d2:8 | bb1:8 | d2:8 | d2:8 | bb1:8 | g2:8 | a1:8', 'eb2:8 | d2:8 | eb2:8 | d2:8 | g2:8 | bb1:8 | d2:8 | a1:8', times(4, 'd2:8')) },
    ],
  },
  order: {
    bpm: 66, vol: 1.25,
    parts: [
      { inst: 'bell', vol: 0.8, notes: all('d5:4 a4:4 | c5:4 a4:4 | bb4:4 g4:4 | d4:8', chords(ORDER_A, 'a4', '2:4 0:4'), 'd5:6 e5:2 | f5:4 e5:4 | d5:4 a4:4 | .:8 | c5:6 d5:2 | e5:4 c5:4 | a4:8 | a4:4 c#5:4', 'd5:4 a4:4 | c5:4 a4:4 | bb4:4 g4:4 | d4:8') },
      { inst: 'choir', notes: all(rest(32), 'a4:4 d5:4 | c5:6 a4:2 | b4:4 d5:4 | d5:2 bb4:6 | a4:4 f#4:4 | g4:3 f#4:1 e4:4 | e4:2 a4:2 c#5:4 | d5:8', '*0.6', chords(ORDER_B, 'a3', WHOLE), '*0.8 a4:4 f#4:4 | e4:8 | d4:8 | d4:8') },
      { inst: 'strings', vol: 0.7, notes: all('*0.6', chords('D Am/C Gm/Bb D', 'f#3', WHOLE), '*1', chords(ORDER_A, 'f#3', WHOLE), '*0.7', chords(ORDER_B, 'f3', WHOLE), chords('D Am/C Gm/Bb D', 'f#3', WHOLE)) },
      { inst: 'harp', vol: 0.55, notes: all(rest(32), chords(all(ORDER_A, ORDER_B), 'a3', 'b:1 0:1 1:1 2:1 3:1 2:1 1:1 0:1'), rest(32)) },
      { inst: 'bass', vol: 0.75, notes: chords(ORDER, 'e3', 'b:8') },
    ],
  },
  // a music box: the harp, high up, with a bell on the notes that count
  pony: {
    bpm: 88, vol: 1.15,
    parts: [
      { inst: 'harp', vol: 1.9, notes: all(PONY_TUNE_1, PONY_TUNE_2, PONY_TUNE_B, PONY_TUNE_1, PONY_TUNE_2, '*0.8', PONY_SLOW) },
      { inst: 'bell', vol: 0.3, notes: all(rest(48), PONY_TUNE_2, rest(48), PONY_TUNE_1, PONY_TUNE_2, rest(48)) },
      { inst: 'harp', vol: 0.9, notes: all(chords(all(PONY_1, PONY_2), 'a4', '0:1 .:1 2:1 1:1 .:1 2:1'), '*0.7', chords(all(PONY_B, PONY_1, PONY_2), 'a3', 'b:1 1:1 2:1 3:1 2:1 1:1'), '*1', chords('Am Am Am/C Am/C F F', 'a4', '0:2 2:4'), rest(12)) },
      { inst: 'viol', vol: 0.6, notes: all(rest(96), 'a4:6 | g4:4 e4:2 | g4:4 b4:2 | c5:5 .:1 | a4:6 | c5:4 g4:2 | a4:4 f4:2 | g#4:5 .:1', 'e4:6 | a4:4 g4:2 | f4:4 a4:2 | g4:6 | f4:4 a4:2 | a4:4 e4:2 | g#4:4 b4:2 | b4:5 .:1 | c5:6 | a4:4 e4:2 | a4:4 c5:2 | c5:4 g4:2 | a4:4 f4:2 | e4:6 | e4:4 g#4:2 | a4:5 .:1', rest(48)) },
      { inst: 'choir', vol: 0.45, notes: all(rest(144), chords(all(PONY_1, PONY_2), 'e4', '0+2:6'), '*0.6', chords(PONY_END, 'e4', '0+2:6')) },
      { inst: 'strings', vol: 0.4, notes: all(rest(48), '*0.7', chords(PONY_2, 'e3', DOTTED), '*1', chords(all(PONY_B, PONY_1, PONY_2), 'e3', DOTTED), rest(48)) },
      { inst: 'bass', vol: 0.55, notes: all(rest(96), chords(all(PONY_B, PONY_1, PONY_2), 'e3', 'b:3 b:3'), chords(PONY_END, 'e3', 'b:6')) },
      { inst: 'drum', vol: 0.4, notes: all(rest(144), times(16, 'k:1 .:2 k:1 .:2'), rest(48)) },
    ],
  },

  // ------------------------------------------------------------------ great battles

  tourney: {
    bpm: 152,
    parts: [
      { inst: 'horn', notes: all('d4:2 d4:1 d4:1 a4:4 | g4:2 g4:1 g4:1 c5:4 | b4:2 b4:1 c5:1 d5:4 | c#5:2 e5:2 a4:4', LISTS_TUNE_1, LISTS_TUNE_2, rest(64), 'd5:1 d5:1 d5:1 f#5:1 a5:4 | .:8 | b4:1 b4:1 b4:1 d5:1 g5:4 | .:8 | d5:1 d5:1 d5:1 f#5:1 a5:4 | .:8 | b4:2 d5:2 g5:4 | e5:3 c#5:1 a4:4', LISTS_TUNE_1, LISTS_TUNE_2) },
      { inst: 'horn', vol: 0.6, notes: all(rest(96), 'f#4:2 a4:1 a4:1 d5:2 a4:2 | f#4:2 a4:2 d5:4 | b4:2 a4:1 g4:1 g4:4 | a4:3 b4:1 c#5:4 | d5:2 c#5:1 b4:1 f#4:4 | b4:2 a4:1 g4:1 b4:4 | a4:2 b4:1 c#5:1 e5:2 a4:2 | f#4:6 .:2', rest(192), 'f#4:2 a4:1 a4:1 d5:2 a4:2 | f#4:2 a4:2 d5:4 | b4:2 a4:1 g4:1 g4:4 | a4:3 b4:1 c#5:4 | d5:2 c#5:1 b4:1 f#4:4 | b4:2 a4:1 g4:1 b4:4 | a4:2 b4:1 c#5:1 e5:2 a4:2 | f#4:6 .:2') },
      { inst: 'viol', vol: 0.75, notes: all(rest(160), 'f#5:3 e5:1 d5:4 | c#5:2 d5:2 e5:4 | d5:3 c#5:1 b4:2 g4:2 | a4:6 .:2 | g4:2 b4:2 e5:4 | d5:3 c#5:1 b4:4 | b4:2 d5:2 g5:4 | e5:2 c#5:2 a4:4', '.:8 | e5:1 e5:1 e5:1 g5:1 c6:4 | .:8 | a5:1 f#5:1 d5:1 f#5:1 a5:4 | .:8 | c6:1 g5:1 e5:1 g5:1 c6:4 | b5:4 g5:4 | a5:6 .:2', '*0.8 f#5:4 a5:4 | a5:4 f#5:4 | b5:4 g5:4 | a5:4 e5:4 | f#5:4 a5:4 | d5:4 f#5:4 | g5:4 e5:4 | e5:6 .:2 | f#5:4 a5:4 | a5:4 f#5:4 | b5:4 g5:4 | a5:4 e5:4 | f#5:4 d5:4 | b5:4 g5:4 | a5:4 e5:4 | f#5:6 .:2') },
      { inst: 'flute', vol: 0.7, notes: all(rest(192), 'e5:1 g5:1 b5:1 g5:1 e5:2 g5:2 | f#5:3 e5:1 d5:4 | d5:1 e5:1 g5:1 a5:1 b5:4 | a5:2 e5:2 c#5:4', rest(192)) },
      { inst: 'lute', notes: chords(LISTS, 'a3', 'b:1 1:1 2:1 3:1 f:1 2:1 3:1 2:1') },
      { inst: 'strings', vol: 0.6, notes: all(chords(all('D C G A', LISTS_1, LISTS_2), 'a3', '0+1+2:2 0+1+2:1 0+1+2:1 0+1+2:2 0+1+2:2'), chords(LISTS_B, 'a3', WHOLE), chords(all(LISTS_C, LISTS_1, LISTS_2), 'a3', '0+1+2:2 0+1+2:1 0+1+2:1 0+1+2:2 0+1+2:2')) },
      { inst: 'bass', vol: 0.95, notes: chords(LISTS, 'd3', 'b:2 b:1 b:1 f:2 b:2') },
      { inst: 'drum', vol: 0.75, notes: all('k+c:2 s:1 s:1 k:4', times(2, 'k:2 s:1 s:1 k:4'), 'k:1 s:1 s:1 s:1 s:1 s:1 s:1 s:1', 'k+c:2 h:1 k:1 s:2 k:1 s:1', times(14, 'k:2 h:1 k:1 s:2 k:1 s:1'), 'k:2 s:1 s:1 k+c:4', times(7, 'k:2 h:1 h:1 t:2 h:1 h:1'), 't:1 t:1 t:1 t:1 s:1 s:1 s:1 s:1', times(3, 'k:1 k:1 k:1 k:1 k+c:4 | t:1 t:1 t:1 t:1 t:4'), 'k:2 s:2 k:2 s:2 | s:1 s:1 s:1 s:1 s:1 s:1 s:1 s:1', 'k+c:2 h:1 k:1 s:2 k:1 s:1', times(14, 'k:2 h:1 k:1 s:2 k:1 s:1'), 'k:2 s:1 s:1 k+c:4') },
    ],
  },
  boss: {
    bpm: 144, vol: 0.95,
    parts: [
      { inst: 'horn', notes: all(rest(32), BOSS_TUNE, BOSS_TUNE, 'd5:4 f5:4 | e5:3 d5:1 c5:4 | c5:4 e5:4 | d5:6 .:2 | bb4:3 c5:1 d5:2 f5:2 | g5:4 d5:4 | e5:3 f5:1 e5:2 c#5:2 | e5:6 .:2', rest(64), BOSS_TUNE, 'd4:8 | eb4:8 | g4:8 | a4:4 c#5:4') },
      { inst: 'viol', vol: 0.65, notes: all(rest(96), 'a5:3 g5:1 f5:4 | f5:4 d5:4 | d5:4 g5:4 | e5:6 .:2 | f5:4 a5:4 | bb5:4 g5:4 | a5:3 g5:1 e5:4 | f5:6 .:2', rest(192), rest(32)) },
      { inst: 'choir', vol: 0.8, notes: all(rest(224), 'a4:8 | bb4:8 | a4:4 f4:4 | g4:8 | g4:4 bb4:4 | a4:8 | f4:4 d4:4 | e4:8', '*0.8', chords(all(BOSS_A, 'Dm Eb Gm A'), 'a3', WHOLE)) },
      { inst: 'strings', vol: 0.75, notes: chords(BOSS, 'a3', '0+1+2:1 0+1+2:1 .:1 0+1+2:1 .:1 0+1+2:1 0+1+2:1 .:1') },
      { inst: 'lute', vol: 0.85, notes: chords(BOSS, 'a3', 'b:1 0:1 1:1 b:1 2:1 1:1 b:1 1:1') },
      { inst: 'bass', notes: chords(BOSS, 'd3', 'b:1 b:1 .:1 b:1 .:1 b:1 b:1 f:1') },
      { inst: 'drum', vol: 0.9, notes: all('k+c:2 k:2 t:1 t:1 t:1 t:1', times(3, 'k:2 k:2 t:1 t:1 t:1 t:1'), 'k+c:2 h:1 k:1 s:2 k:1 h:1', times(22, 'k:2 h:1 k:1 s:2 k:1 h:1'), 'k:1 k:1 s:1 s:1 t:1 t:1 s:1 s:1', 'k+c:3 k:3 t:2', times(6, 'k:3 k:3 t:2'), 'k:1 t:1 t:1 t:1 s:1 s:1 s:1 s:1', 'k+c:2 h:1 k:1 s:2 k:1 h:1', times(11, 'k:2 h:1 k:1 s:2 k:1 h:1')) },
    ],
  },
  siege: {
    bpm: 112,
    parts: [
      { inst: 'horn', notes: all(rest(32), SIEGE_TUNE, '*0.6 bb3:8 | d4:8 | c4:8 | a3:8 | bb3:8 | d4:8 | c4:8 | d4:6 .:2', '*1 bb4:4 eb5:4 | c5:4 f5:4 | d5:3 c5:1 bb4:4 | d5:6 .:2 | eb5:3 d5:1 c5:4 | d5:4 g4:4 | a4:2 bb4:2 c5:2 d5:2 | a4:6 .:2', SIEGE_TUNE) },
      { inst: 'viol', vol: 0.75, notes: all(rest(96), RIVER_G.replace(/([a-g][#b]?)(\d)/g, (_, n: string, o: string) => n + (Number(o) + 1)), rest(64), '*0.7 bb5:8 | g5:4 d5:4 | eb5:4 g5:4 | f#5:6 .:2 | g5:4 eb5:4 | g5:4 d5:4 | f#5:4 a5:4 | g5:6 .:2') },
      { inst: 'strings', vol: 0.75, notes: chords(SIEGE, 'g3', '0+1+2:2 0+1+2:1 0+1+2:1 0+1+2:2 0+1+2:2') },
      { inst: 'choir', vol: 0.5, notes: all(rest(160), chords(all(SIEGE_C, SIEGE_A), 'g3', WHOLE)) },
      { inst: 'bass', notes: chords(SIEGE, 'd3', 'b:3 b:1 b:2 f:2') },
      { inst: 'drum', vol: 0.85, notes: all(times(3, 'k:2 s:1 s:1 k:2 s:2'), 'k:2 s:1 s:1 t:1 t:1 s:1 s:1') },
    ],
  },
  // two voices with one tune between them
  heron: {
    bpm: 126,
    parts: [
      { inst: 'viol', notes: all(rest(24), LEAD, '*0.6 f4:6 | a4:6 | bb4:6 | c#5:6', '*1', PRESS, 'a4:3 c5:2 bb4:1 | c5:3 g4:3 | bb4:2 c5:1 d5:2 bb4:1 | a4:5 .:1 | g4:2 a4:1 bb4:3 | d5:2 c5:1 a4:3 | c#5:2 d5:1 c#5:2 b4:1 | a4:5 .:1', LEAD, '*0.6 f4:6 | a4:6 | bb4:6 | c#5:6', '*1', PRESS, 'd5:1 .:2 d5:1 .:2 | eb5:1 .:2 g5:1 .:2 | f5:1 e5:1 d5:1 a4:3 | c#5:6 | d5:1 .:2 g5:1 .:2 | eb5:1 .:2 bb4:1 .:2 | a4:1 b4:1 c#5:1 d5:1 e5:1 f5:1 | e5:5 .:1') },
      { inst: 'flute', vol: 0.85, notes: all(rest(24), rest(24), ANSWER, '*0.7', PARRY, '*1 f5:3 a5:2 g5:1 | e5:3 c5:3 | d5:2 e5:1 f5:2 d5:1 | c5:5 .:1 | bb4:2 c5:1 d5:3 | f5:2 e5:1 d5:3 | e5:2 f5:1 e5:2 d5:1 | c#5:5 .:1', '*0.6 a5:6 | f5:6 | d5:6 | a5:3 e5:3', '*1', ANSWER, '*0.7', PARRY, '*1 .:1 a5:1 .:2 a5:1 .:1 | .:1 bb5:1 .:2 g5:1 .:1 | .:3 a5:1 g5:1 f5:1 | e5:6 | .:1 bb5:1 .:2 d5:1 .:1 | .:1 g5:1 .:2 eb5:1 .:1 | e5:3 a5:3 | c#6:5 .:1') },
      { inst: 'lute', notes: chords(HERON, 'a3', 'b:1 0:1 1:1 2:1 1:1 0:1') },
      { inst: 'strings', vol: 0.6, notes: all(chords('Dm Dm Eb A', 'a3', '0+1+2:1 .:2 0+1+2:1 .:2'), chords(all(HERON_1, HERON_2), 'a3', '0+1+2:1 .:2 0+1+2:1 .:1 0+1+2:1'), chords(HERON_B, 'a3', DOTTED), chords(all(HERON_1, HERON_2, HERON_C), 'a3', '0+1+2:1 .:2 0+1+2:1 .:1 0+1+2:1')) },
      { inst: 'bass', vol: 0.9, notes: chords(HERON, 'd3', 'b:2 b:1 f:2 b:1') },
      { inst: 'drum', vol: 0.6, notes: all(times(4, 'k:3 t:3'), times(16, 'k:2 h:1 t:2 h:1'), times(8, 'k:3 h:3'), times(16, 'k:2 h:1 t:2 h:1'), times(7, 'k:2 k:1 s:2 t:1'), 'k:1 t:1 t:1 s:1 s:1 s:1') },
    ],
  },
  // three, three and two, and never a breath
  fire: {
    bpm: 160, vol: 0.88,
    parts: [
      { inst: 'horn', notes: all(rest(32), FIRE_TUNE_1, FIRE_TUNE_2, '*0.7 e4:8 | b4:8 | c5:8 | b4:8 | a4:8 | g4:8 | a4:8 | b4:4 d#5:4', '*1 e5:3 f#5:1 g5:4 | a5:4 f#5:4 | g5:3 f#5:1 e5:4 | d5:4 f#5:4 | e5:3 f#5:1 g5:4 | a5:4 d5:4 | f#5:8 | d#5:6 .:2', FIRE_TUNE_1, FIRE_TUNE_2) },
      { inst: 'viol', vol: 0.7, notes: all('e5:1 b4:1 e5:1 g5:1 e5:1 b4:1 e5:1 b4:1 | f5:1 c5:1 f5:1 a5:1 f5:1 c5:1 f5:1 c5:1 | e5:1 b4:1 e5:1 g5:1 e5:1 b4:1 e5:1 b4:1 | d#5:1 b4:1 d#5:1 f#5:1 d#5:1 b4:1 d#5:1 f#5:1', rest(128), 'a5:1 e5:1 c5:1 a5:1 e5:1 c5:1 a5:1 e5:1 | b5:1 g5:1 e5:1 b5:1 g5:1 e5:1 b5:1 g5:1 | c6:1 a5:1 f5:1 c6:1 a5:1 f5:1 c6:1 a5:1 | b5:1 g5:1 e5:1 b5:1 g5:1 e5:1 b4:2 | a5:1 e5:1 c5:1 a5:1 e5:1 c5:1 a5:1 e5:1 | c6:1 g5:1 e5:1 c6:1 g5:1 e5:1 c6:1 g5:1 | c6:1 a5:1 f5:1 c6:1 a5:1 f5:1 c6:1 a5:1 | b5:1 f#5:1 d#5:1 b5:1 f#5:1 d#5:1 b4:2', rest(64), '*0.8 e5:1 g5:1 b5:1 e5:1 g5:1 b5:1 g5:2 | e5:1 g5:1 b5:1 e5:1 g5:1 b5:1 g5:2 | e5:1 g5:1 c6:1 e5:1 g5:1 c6:1 g5:2 | d#5:1 f#5:1 b5:1 d#5:1 f#5:1 b5:1 f#5:2 | e5:1 g5:1 b5:1 e5:1 g5:1 b5:1 g5:2 | d5:1 g5:1 b5:1 d5:1 g5:1 b5:1 g5:2 | e5:1 a5:1 c6:1 e5:1 a5:1 c6:1 a5:2 | d#5:1 f#5:1 b5:1 d#5:1 f#5:1 b5:1 f#5:2', 'e5:1 g5:1 b5:1 e5:1 g5:1 b5:1 g5:2 | e5:1 g5:1 b5:1 e5:1 g5:1 b5:1 g5:2 | e5:1 g5:1 c6:1 e5:1 g5:1 c6:1 g5:2 | d#5:1 f#5:1 b5:1 d#5:1 f#5:1 b5:1 f#5:2 | e5:1 g5:1 c6:1 e5:1 g5:1 c6:1 g5:2 | f#5:1 a5:1 d6:1 f#5:1 a5:1 d6:1 a5:2 | g5:3 b5:3 e6:2 | e6:4 .:4') },
      { inst: 'choir', vol: 0.65, notes: all(rest(224), chords(all(FIRE_C, FIRE_1, FIRE_2), 'a3', WHOLE)) },
      { inst: 'strings', vol: 0.7, notes: chords(FIRE, 'b3', '0+1+2:1 .:2 0+1+2:1 .:2 0+1+2:1 0+1+2:1') },
      { inst: 'lute', vol: 0.9, notes: chords(FIRE, 'b3', 'b:1 1:1 2:1 b:1 1:1 2:1 b:1 2:1') },
      { inst: 'bass', notes: chords(FIRE, 'e3', 'b:1 b:1 b:1 b:1 b:1 b:1 f:1 b:1') },
      { inst: 'drum', vol: 0.85, notes: all('k+c:3 k:3 t:2', times(2, 'k:3 k:3 t:2'), 'k:1 t:1 t:1 k:1 t:1 t:1 s:1 s:1', 'k+c:1 h:1 h:1 s:1 h:1 h:1 k:1 s:1', times(14, 'k:1 h:1 h:1 s:1 h:1 h:1 k:1 s:1'), 'k:1 s:1 s:1 k:1 s:1 s:1 t:1 t:1', times(7, 'k:3 t:3 t:2'), 'k:1 t:1 t:1 k:1 t:1 t:1 s:1 s:1', 'k+c:2 h:1 k:1 s:2 k:1 h:1', times(6, 'k:2 h:1 k:1 s:2 k:1 h:1'), times(8, 's:1'), 'k+c:1 h:1 h:1 s:1 h:1 h:1 k:1 s:1', times(14, 'k:1 h:1 h:1 s:1 h:1 h:1 k:1 s:1'), 'k:1 s:1 s:1 k:1 s:1 s:1 t:1 t:1') },
    ],
  },
  planks: {
    bpm: 126,
    parts: [
      { inst: 'horn', notes: all(rest(32), PLANKS_TUNE, 'd4:2 g4:2 g4:3 a4:1 | .:8 | g4:2 bb4:2 eb5:4 | .:8 | c5:3 bb4:1 c5:2 eb5:2 | .:8 | a4:3 bb4:1 c5:2 a4:2 | .:8', '*0.6 bb3:8 | bb3:8 | c4:8 | d4:8 | eb4:8 | d4:8 | eb4:8 | d4:6 .:2', '*0.8 bb3:4 d4:4 | d4:8 | c4:4 f4:4 | d4:8 | g4:8 | f4:4 d4:4 | f4:4 c4:4 | d4:6 .:2', '*1 d4:2 g4:2 g4:3 .:1 | .:8 | .:8 | .:8 | c5:3 bb4:1 c5:2 .:2 | .:8 | a4:3 bb4:1 .:4 | .:8', '*0.8 g4:8 | f#4:8', rest(16)) },
      { inst: 'viol', vol: 0.8, notes: all(rest(96), '.:8 | a5:3 g5:1 f5:4 | .:8 | f#5:4 a5:4 | .:8 | d5:4 g5:4 | .:8 | bb5:4 g5:4', 'g5:3 f5:1 eb5:4 | f5:3 eb5:1 d5:4 | eb5:3 d5:1 c5:4 | d5:3 c5:1 bb4:4 | eb5:3 c5:1 ab4:4 | d5:3 bb4:1 g4:4 | c5:3 bb4:1 g4:4 | a4:6 .:2', RIVER_G.replace(/([a-g][#b]?)(\d)/g, (_, n: string, o: string) => n + (Number(o) + 1)), '*0.8 g5:8 | f5:8 | eb5:8 | d5:8 | c5:8 | bb4:8 | a4:8 | g4:8', rest(32)) },
      { inst: 'choir', vol: 0.55, notes: all(rest(160), '*0.7', chords(PLANKS_B, 'g3', WHOLE), '*1', chords(all(PLANKS_C, PLANKS_A), 'g3', WHOLE), '*0.7', chords('Eb D Eb D', 'g3', WHOLE)) },
      { inst: 'strings', vol: 0.75, notes: all(chords(all('Gm Gm/F Eb D', PLANKS_A, PLANKS_A), 'g3', '0+1+2:2 0+1+2:1 0+1+2:1 0+1+2:2 0+1+2:2'), chords(PLANKS_B, 'g3', WHOLE), chords(PLANKS_C, 'g3', '0+1+2:2 0+1+2:1 0+1+2:1 0+1+2:2 0+1+2:2'), chords(PLANKS_A, 'g3', '0+1+2:3 0+1+2:3 .:2'), chords('Eb D Eb D', 'g3', '0+1+2:3 .:5')) },
      { inst: 'lute', vol: 0.7, notes: chords(PLANKS, 'g3', 'b:1 2:1 1:1 0:1 b:1 2:1 1:1 0:1') },
      { inst: 'bass', notes: chords(PLANKS, 'd3', 'b:3 b:1 b:2 b:2') },
      { inst: 'drum', vol: 0.85, notes: all(times(4, 'k:3 t:3 s:2'), times(7, 'k:2 s:1 s:1 k:2 s:2'), 'k:2 s:1 s:1 t:1 t:1 k+c:2', times(7, 'k:2 s:1 s:1 k:2 s:2'), 'k:2 t:1 t:1 k+c:4', times(7, 'k:4 k:3 t:1'), 'k:2 t:2 s:1 s:1 s:1 s:1', 'k+c:2 s:1 s:1 k:2 s:2', times(6, 'k:2 s:1 s:1 k:2 s:2'), 'k:2 t:1 t:1 k+c:4', times(4, 'k:3 k:3 t:2 | k:3 t:5'), 'k+c:3 t:5 | k:3 t:5 | k:8 | k:1 t:1 t:1 t:1 s:1 s:1 s:1 s:1') },
    ],
  },
};
