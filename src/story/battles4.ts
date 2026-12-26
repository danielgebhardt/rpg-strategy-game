/** SPOILERS. The battles of chapter 4. */
import type { Battle } from '../rules/types';
import type { BattleDef } from '../rules/setup';

const up = (b: Battle, id: string) => b.units.some((u) => u.id === id && u.hp > 0);
const hale = (b: Battle, id: string) => b.units.some((u) => u.id === id && u.hp * 2 > u.mhp);
const whole = { id: 'whole', text: 'Nobody in the company falls', ok: (b: Battle) => !b.tally.lost };
/** the mills that are on fire while the carts go by */
export const BURNING = [[8, 0], [16, 0], [2, 2]] as const;

export const BATTLES4: BattleDef[] = [
  {
    id: 'pilgrims', name: 'Pilgrims', chapter: 4, level: 17, ease: 0.92, mood: 'wetnight', music: 'tension', max: 6, must: ['joss', 'dunstan'], dir: 3,
    map: {
      base: 3,
      t: [
        'PP.T.s~wwwwwwwww~s.TPP',
        'P.a..s~wwwwwwwww~s...P',
        '..a,,s~wwwwwwwww~s,...',
        '..,,,Wg##__##__#gW,,..',
        '====L#####____#####===',
        '=====##j##____##j##===',
        '====L#####____#####===',
        '..,,,Wg##__##__#gW,,..',
        '..a,,s~wwwwwwwww~s,...',
        'P.a..s~wwwwwwwww~s...P',
        'PP.T.s~wwwwwwwww~s.TPP',
      ],
      z: [
        '55..................55', '4....................4', '......................', '.....5555555555555....', '.........44444........', '.........44444........', '.........44444........', '.....5555555555555....', '......................', '4....................4', '55..................55',
      ],
      m: [
        '......................', '......................', '...rr.................', 'xx......s.....b....dd.', 'xx...n............dddq', 'xx.......s....s...dddq', 'xx...n............dddq', 'xx.....b....s......dd.', '...rr.................', '......................', '......................',
      ],
    },
    foes: [
      { foe: 'westsword', at: 's', id: 's1', dir: 1, asleep: 1, name: 'Bridge Guard' }, { foe: 'westhalberd', at: 's', id: 's2', dir: 1, asleep: 1, name: 'Bridge Guard' }, { foe: 'westspear', at: 's', id: 's3', dir: 1, asleep: 1, name: 'Bridge Guard' }, { foe: 'westsword', at: 's', id: 's4', dir: 1, asleep: 1, name: 'Bridge Guard' },
      { foe: 'westbow', at: 'b', id: 's5', dir: 1, asleep: 2 }, { foe: 'westbow', at: 'b', id: 's6', dir: 1, asleep: 2 }, { foe: 'westshield', at: 'n', id: 'n1', dir: 1, ai: 'guard', name: 'Night Watchman' }, { foe: 'westhalberd', at: 'n', id: 'n2', dir: 1, ai: 'guard', name: 'Night Watchman' },
    ],
    goals: [{ kind: 'reach', mark: 'x', all: true }], goalText: 'Get everyone who is still standing to the west end of the bridge. The guards are asleep.',
    deeds: [
      { id: 'quiet', text: 'Three of the guards are still asleep at the end', ok: (b) => b.units.filter((u) => u.hp > 0 && u.asleep !== undefined).length >= 3, gold: 600 },
      { id: 'quick', text: 'Win by round 8', ok: (b) => b.round <= 8, item: 'cordial' },
      { ...whole, item: 'salts' },
    ],
    beats: [
      { id: 'snore', when: { round: 2 }, say: [{ who: 'dunstan', text: 'That one’s talking in his sleep. He’s asking somebody named Marjorie to come back.' }, { who: 'petra', text: 'Then walk around him, and don’t answer.' }] },
      { id: 'alarm', when: { felled: 1 }, wake: ['s1', 's2', 's3', 's4'], say: [{ who: 'w1', mood: 'shock', text: 'What was that? Get up! Everybody get up! Those aren’t pilgrims!' }] },
      { id: 'relief', when: { round: 7 }, come: [{ foe: 'westrider', at: 'q', dir: 3 }, { foe: 'westrider', at: 'q', dir: 3 }, { foe: 'hound', at: 'q', dir: 3 }], say: [{ who: 'w1', needs: ['averil'], text: 'You there, on the bridge! Pilgrims don’t carry lances!' }, { who: 'w1', needs: ['!averil'], text: 'You there, on the bridge! Pilgrims don’t carry swords!' }] },
    ],
    gold: 600,
  },
  {
    id: 'farm', name: 'Pike’s Farm', chapter: 4, level: 18, ease: 0.88, mood: 'dusk', music: 'skirmish', max: 6, must: ['joss', 'dunstan'], dir: 2,
    map: {
      t: [
        'PP..HHH.....FFFFFF',
        'P...HHH.,...F....F',
        '..,,,,,,,,..F.h..F',
        '..,c,,,,,b..F....F',
        'FF,,,,,,,,FFFF.FFF',
        '..,,,,O,,,,,,,,,..',
        '""",,,,,,,,,,"""""',
        '"""""",,,,""""""""',
        '"h"""",,,,""""h"""',
        '"""""",,,,""""""""',
        '""""h",,,,""h"""""',
        '..R..,,,,,,..R....',
        '==================',
        'P.B..,,,...B....PP',
      ],
      z: [
        '777777777777666666', '666666666666555555', '666666666666555555', '666666666666555555', '666666666666555555', '666666666666555555', '444455554444444444', '444444444444444444', '444444444444444444', '444444444444444444', '333333333333333333', '333333333333333333', '222222222222222222', '222222222222222222',
      ],
      m: [
        '..................', '...............u..', '.....n............', '....h...w.........', '.....dddd.........', '.......ddddd......', '..................', 'q................q', 'q................q', '......a..a........', '..f..........f....', '......f..f........', '..r....s......r...', '..................',
      ],
    },
    foes: [
      { foe: 'nell', at: 'n', id: 'nell', dir: 2, side: 'guest' }, { foe: 'hob', at: 'h', id: 'hob', dir: 2, side: 'guest' }, { foe: 'wat', at: 'w', id: 'wat', dir: 2, side: 'guest' },
      { foe: 'bull', at: 'u', id: 'bull', dir: 2, asleep: 1 },
      { foe: 'forager', at: 's', id: 'forager', dir: 0, ai: 'guard' },
      { foe: 'westsword', at: 'a', dir: 0, name: 'Forager' }, { foe: 'westspear', at: 'a', dir: 0, name: 'Forager' }, { foe: 'torcher', at: 'f', dir: 0, name: 'Forager with a Torch' }, { foe: 'torcher', at: 'f', dir: 0, name: 'Forager with a Torch' }, { foe: 'hound', at: 'r', dir: 0 }, { foe: 'westrider', at: 'r', dir: 0 },
    ],
    goals: [{ kind: 'kill', id: 'forager' }], goalText: 'Defeat the Forage Sergeant.', losses: [{ kind: 'dead', id: 'nell' }, { kind: 'dead', id: 'hob' }, { kind: 'dead', id: 'wat' }], lossText: 'None of the three Pikes may fall.',
    deeds: [
      { id: 'bull', text: 'The bull is still asleep at the end', ok: (b) => b.units.some((u) => u.id === 'bull' && u.asleep !== undefined), item: 'cordial' },
      { id: 'hale', text: 'All three Pikes end with more than half their health', ok: (b) => ['nell', 'hob', 'wat'].every((i) => hale(b, i)), gold: 500 },
      { ...whole, item: 'draught' },
    ],
    beats: [
      { id: 'soup', when: { round: 2 }, say: [{ who: 'nell', mood: 'angry', text: 'You can’t have the flour, and you can’t have the pig! You can have some soup if you put that torch down!' }] },
      { id: 'more', when: { round: 3 }, come: [{ foe: 'westrider', at: 'q', dir: 1 }, { foe: 'westrider', at: 'q', dir: 3 }, { foe: 'hound', at: 'q', dir: 3 }] },
      { id: 'late', when: { round: 5 }, come: [{ foe: 'westsword', at: 'r', dir: 0, name: 'Forager' }, { foe: 'torcher', at: 'r', dir: 0, name: 'Forager with a Torch' }] },
      { id: 'moo', when: { near: 'bull', tiles: 1 }, say: [{ who: 'hob', mood: 'shock', text: 'No, no, no! Don’t go in there! He was asleep!' }] },
    ],
    gold: 600,
  },
  {
    id: 'regent', name: 'The Regent’s Camp', chapter: 4, level: 18, mood: 'night', music: 'pony', max: 6, must: ['joss'], dir: 2,
    map: {
      t: [
        'PPP..a..a...a...PPPP',
        'P..,,,,,,,,,,,,,..PP',
        '..,,a,,,kkkk,,,a,,.P',
        '..,,,,,,kkkk,,,,,,..',
        'a.,,c,,,kkkk,,,b,,.a',
        '..,,,,L,,,,,,L,,,,..',
        '..,,,,,,,,,,,,,,,,..',
        's:::,,,,:::,,,,,:::s',
        's::::,,:::::,,,::::s',
        's:::::::::::::::::ss',
        '~~~~~~~~~~~~~~~~~~~~',
        'wwwwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwwwww',
      ],
      z: [
        '66666666666666666666', '55555555555555555555', '44444446666664444444', '44444446666664444444', '44444445555554444444', '44444444444444444444', '33333333333333333333', '....................', '....................', '....................', '....................', '....................', '....................',
      ],
      m: [
        '....................', '...t............t...', '.........i..........', '........e..e........', '.t................t.', '.......dddddd.......', 't......dddddd......t', '.~~~....~~~.....~~~.', '.~~~~..~~~~~...~~~~.', '.~~~~~~~~~~~~~~~~~..', 'r..s..r..s..r..s..r.', '...p......g.....p...', '....................',
      ],
    },
    foes: [
      { foe: 'roderic', at: 'i', id: 'roderic', dir: 2, side: 'guest', ai: 'post' }, { foe: 'westsword', at: 'e', dir: 2, side: 'guest', lv: -2, name: 'Regent’s Guard' }, { foe: 'westsword', at: 'e', dir: 2, side: 'guest', lv: -2, name: 'Regent’s Guard' },
      { foe: 'sallowling', at: 's', dir: 0 }, { foe: 'sallowling', at: 's', dir: 0 }, { foe: 'sallowling', at: 's', dir: 0 }, { foe: 'sallowtall', at: 'p', dir: 0, lv: 1 }, { foe: 'sallowtall', at: 'p', dir: 0, lv: 1 }, { foe: 'sallowling', at: 't', dir: 2, lv: 1 }, { foe: 'sallowling', at: 't', dir: 2, lv: 1 }, { foe: 'sallowchild', at: 'r', dir: 0 },
    ],
    prey: 'roderic', tide: { every: 3 },
    goals: [{ kind: 'survive', rounds: 7 }], goalText: 'Keep the Regent alive for seven rounds, until the river goes down.', losses: [{ kind: 'dead', id: 'roderic' }], lossText: 'Regent Roderic must not fall.',
    deeds: [
      { id: 'drowned', text: 'Defeat the Drowned Sergeant', ok: (b) => !!b.tally['dead:drowned'], item: 'cordial' },
      { id: 'hale', text: 'The Regent ends with more than half his health', ok: (b) => hale(b, 'roderic'), gold: 550 },
      { ...whole, item: 'salts' },
    ],
    beats: [
      { id: 'pony', when: { round: 3 }, come: [{ foe: 'pony', at: 'r', id: 'pony', dir: 0, side: 'guest', ai: 'bold', lv: -10 }], say: [{ who: 'pony', text: 'La, la la, la. ...You can’t have him. I found him first.' }, { who: 'roderic', mood: 'shock', text: 'Who is that child? Why does she know my...' }, { who: 'joss', text: 'I don’t know what she’s doing, but she’s not hitting us! Don’t hit her!' }] },
      { id: 'w2', when: { round: 2 }, come: [{ foe: 'sallowling', at: 'r', dir: 0 }, { foe: 'sallowtall', at: 'r', dir: 0 }, { foe: 'sallowchild', at: 'r', dir: 0 }] },
      { id: 'drowned', when: { round: 4 }, come: [{ foe: 'drowned', at: 'g', id: 'drowned', dir: 0 }, { foe: 'sallowtall', at: 'r', dir: 0 }, { foe: 'sallowtall', at: 'r', dir: 0 }, { foe: 'sallowling', at: 'r', dir: 0 }], say: [{ who: 'roderic', mood: 'sad', text: 'That’s one of our coats. That’s from the last war. We never found him.' }] },
      { id: 'w4', when: { round: 5 }, come: [{ foe: 'sallowtall', at: 't', dir: 2, lv: 1 }, { foe: 'sallowtall', at: 't', dir: 2, lv: 1 }, { foe: 'sallowling', at: 't', dir: 2, lv: 1 }] },
      { id: 'w3', when: { round: 6 }, come: [{ foe: 'sallowling', at: 'r', dir: 0 }, { foe: 'sallowtall', at: 'r', dir: 0 }, { foe: 'sallowchild', at: 'r', dir: 0 }] },
    ],
    gold: 620,
  },
  {
    id: 'mills', name: 'The Burning Mills', chapter: 4, level: 19, ease: 0.78, mood: 'smoke', music: 'fire', max: 6, must: ['joss'], dir: 3,
    map: {
      t: [
        'PP..""""d"""..""d"".PP',
        'P..""""""""..""""""..P',
        '..d"",,,"""..."",,"...',
        '..""",,,,"""..",,,,...',
        '..,,,,,,,,,,,,,,,,,...',
        '======================',
        '======================',
        '..,,,h,,,..,,,,h,,,...',
        '."""",,,""""",,,"""...',
        '.""m"",,"""m"",,"""...',
        '."""""",""""""","""...',
        'P..""""""..""""""..B.P',
      ],
      z: [
        '9999999888877777788888', '8888888888777777777777', '7777766677766666566666', '6666655556666655556666', '4444444444444444444444', '3333333333333333333333', '3333333333333333333333', '4444444444444444444444', '6666655566666555666655', '7777776677777766777766', '8888887888888887888877', '8888888888888888888888',
      ],
      m: [
        '......................', '......................', '......o...............', '....c.................', '......g...........dd..', 'r..v.....g.......ddd.k', 'r.v.....l........ddd.k', '......g...........d...', '.......o..............', '......................', '......................', '......................',
      ],
    },
    foes: [
      { foe: 'calla', at: 'c', id: 'calla', dir: 1 }, { foe: 'powdercart', at: 'v', dir: 1 }, { foe: 'powdercart', at: 'v', dir: 1 }, { foe: 'orderguard', at: 'g', dir: 1 }, { foe: 'orderguard', at: 'g', dir: 1 }, { foe: 'orderchain', at: 'g', dir: 1 }, { foe: 'lampbrother', at: 'l', dir: 1 }, { foe: 'orderchoir', at: 'o', dir: 1 },
    ],
    flee: 'k',
    goals: [{ kind: 'kill', id: 'calla' }], goalText: 'Defeat Sister Calla.', losses: [{ kind: 'reach', mark: 'k' }], lossText: 'If a powder cart reaches the end of the road, it is on the bridge, and the bridge is gone.',
    deeds: [
      { id: 'carts', text: 'Blow up three powder carts', ok: (b) => Object.keys(b.tally).filter((k) => /^dead:powdercart\d+$/.test(k)).length >= 3, gold: 600 },
      { id: 'quick', text: 'Win by round 9', ok: (b) => b.round <= 9, item: 'cordial' },
      { ...whole, item: 'draught' },
    ],
    beats: [
      { id: 'warm', when: { round: 2 }, say: [{ who: 'calla', text: 'I used to be afraid of it. Then I was in it, and it was over, and I’ve never been afraid of anything since. I’d like that for everyone.' }] },
      { id: 'c2', when: { round: 3 }, come: [{ foe: 'powdercart', at: 'r', dir: 1 }, { foe: 'orderguard', at: 'r', dir: 1 }] },
      { id: 'c3', when: { round: 5 }, come: [{ foe: 'powdercart', at: 'r', dir: 1 }, { foe: 'lampbrother', at: 'r', dir: 1 }] },
      { id: 'c4', when: { round: 7 }, come: [{ foe: 'powdercart', at: 'r', dir: 1 }] },
    ],
    gold: 650,
  },
  {
    id: 'arches', name: 'Under the Arches', chapter: 4, level: 20, ease: 0.84, mood: 'marsh', music: 'boss', max: 6, must: ['joss'], dir: 0,
    map: {
      t: [
        '####################',
        'WWWWWWWWWWWWWWWWWWWW',
        ':~~##I~~:##I:~~##I~:',
        ':::###:::###:::###::',
        ':::###:::###:::###::',
        '::::#:::::#:::::#:::',
        '::::::::::::::::::::',
        '::~~:::::~~::::~~:::',
        ':::ss:::::ss::::ss::',
        'ss,,,,,s,,,,,s,,,,ss',
        '..,,,c,,,,,,,,b,,,..',
        'PP..,,,,,..,,,,..PPP',
      ],
      z: [
        '99999999999999999999', '88888888888888888888', '...555...555...555..', '...444...444...444..', '...444...444...444..', '....3.....3.....3...', '....................', '....................', '....................', '....................', '33333333333333333333', '33333333333333333333',
      ],
      m: [
        '....................', '....................', '...k.....k.....k....', '~~~.g.~~~.n.~~~.g.~~', '~~~...~~~...~~~.k.~~', '~~~~.~~~~~.~~~~~.~~~', '.~~~.o.~~~.o.~~~..o.', '....................', 'r..................r', '.......dddddd.......', '.......dddddd.......', '....................',
      ],
    },
    foes: [
      { foe: 'kell', at: 'n', id: 'kell', dir: 2 }, { foe: 'bridgekeg', at: 'k', id: 'k1' }, { foe: 'bridgekeg', at: 'k', id: 'k2' }, { foe: 'bridgekeg', at: 'k', id: 'k3' }, { foe: 'bridgekeg', at: 'k', id: 'k4' },
      { foe: 'orderguard', at: 'g', dir: 2 }, { foe: 'orderchain', at: 'g', dir: 2 }, { foe: 'orderguard', at: 'o', dir: 2 }, { foe: 'lampbrother', at: 'o', dir: 2 }, { foe: 'orderchain', at: 'o', dir: 2 },
    ],
    tide: { every: 3 },
    goals: [{ kind: 'break', ids: ['k1', 'k2', 'k3', 'k4'] }], goalText: 'Break the four kegs under the arches before the fuses burn down.', losses: [{ kind: 'late', rounds: 12 }], lossText: 'The fuses burn down at the end of round 12.',
    deeds: [
      { id: 'kell', text: 'Defeat Master Sapper Kell', ok: (b) => !!b.tally['dead:kell'], item: 'cordial' },
      { id: 'dry', text: 'Nobody in the company is swept away', ok: (b) => !b.tally.swept, gold: 600 },
      { ...whole, item: 'salts' },
    ],
    beats: [
      { id: 'fuse', when: { round: 2 }, say: [{ who: 'kell', text: 'Watch your feet! I’ve put little ones all over the place. They’re on a delay. I’m very proud of the delay.' }] },
      { id: 'more', when: { round: 3 }, come: [{ foe: 'sapper', at: 'r', dir: 1, ai: 'bold' }, { foe: 'orderguard', at: 'r', dir: 3 }] },
    ],
    gold: 650,
  },
  {
    id: 'plank', name: 'Plank by Plank', chapter: 4, level: 21, ease: 0.85, mood: 'siege', music: 'planks', max: 6, must: ['joss', 'dunstan'], dir: 3,
    map: {
      base: 4,
      t: [
        's~wwwwwwwwwwwwwwwwwwwwww',
        's~www###wwww###wwww##www',
        '.=g____#____#____#____ww',
        '==_____________________w',
        '==______x______x______ww',
        '==_____________________w',
        '.=g____#____#____#____ww',
        's~www###wwww###wwww##www',
        's~wwwwwwwwwwwwwwwwwwwwww',
      ],
      z: [
        '........................', '.....666....666....66...', '.......6....6....6......', '........................', '........................', '........................', '.......6....6....6......', '.....666....666....66...', '........................',
      ],
      m: [
        '........................', '.....776....433....dd...', 'xx...77665544332211ddd..', 'xx...77665544332211dddd.', 'xx...77665544332211ddd..', 'xx...77665544332211dddd.', 'xx...77665544332211ddd..', '.....776....433....dd...', '........................',
      ],
    },
    crumble: { marks: 'd1234567', from: 2 },
    foes: [
      { foe: 'orderguard', at: [15, 3], dir: 1 }, { foe: 'orderguard', at: [15, 5], dir: 1 }, { foe: 'quiet', at: [12, 2], dir: 1 }, { foe: 'orderchain', at: [11, 5], dir: 1 }, { foe: 'orderchoir', at: [7, 2], dir: 1 },
      { foe: 'westshield', at: [4, 3], id: 'v1', dir: 1, ai: 'guard' }, { foe: 'westsword', at: [4, 5], id: 'v2', dir: 1, ai: 'guard' }, { foe: 'westhalberd', at: [4, 4], id: 'vanguard', dir: 1, lv: 2, ai: 'guard', name: 'Vanguard Sergeant' },
    ],
    goals: [{ kind: 'reach', mark: 'x', all: true }], goalText: 'Get everyone who is still standing off the west end of the bridge.',
    deeds: [
      { id: 'sergeant', text: 'Defeat the Vanguard Sergeant', ok: (b) => !up(b, 'vanguard'), item: 'cordial' },
      { id: 'river', text: 'Three foes go into the river', ok: (b) => (b.tally.washed ?? 0) >= 3, gold: 700 },
      { ...whole, item: 'salts' },
    ],
    beats: [
      { id: 'axes', when: { round: 2 }, say: [{ who: 'penn', text: 'Next one! Swing on three! And would somebody please tell those people to hurry up?' }, { who: 'dunstan', mood: 'shock', text: 'They’re not going to stop, are they?' }, { who: 'joss', text: 'No. Go!' }] },
      { id: 'behind', when: { round: 4 }, come: [{ foe: 'quiet', at: [6, 3], dir: 1 }, { foe: 'quiet', at: [6, 5], dir: 1 }] },
      { id: 'half', when: { round: 6 }, say: [{ who: 'penn', mood: 'sad', text: 'My grandfather laid that plank. ...Next one! On three!' }] },
    ],
    gold: 800,
  },
  // ------------------------------------------------------------------ off the road
  {
    id: 'lockup', name: 'The People Who Remember', chapter: 4, level: 18, ease: 0.9, mood: 'cellar', music: 'tension', max: 6, must: ['joss'], dir: 0,
    map: {
      t: [
        'WWWWWWWWWWWWWWWWWW',
        'WfffWfffWfffWfffWW',
        'WfffWfffWfffWfffWW',
        'WWfWWWfWWWfWWWfWWW',
        'WffffffffffffffffW',
        'WfKfffffttffffCffW',
        'WffffiffffffiffffW',
        'WffffffffffffffffW',
        'WzzfffiffffifffzzW',
        'WffffffffffffffffW',
        'WWWffffffffffffWWW',
        '   ffffffffffff   ',
      ],
      z: [
        '444444444444444444', '444444444444444444', '444444444444444444', '444444444444444444', '444444444444444444', '433222222222222334', '222222222222222222', '222222222222222222', '222222222222222222', '222222222222222222', '222222222222222222', '222222222222222222',
      ],
      m: [
        '..................', '..p...p...p...p...', '..................', '..k...k...k...k...', '.....g..m..g......', '..................', '..................', '...b..........b...', '.......s..s.......', '..................', '......dddddd......', '...xxxddddddxxx...',
      ],
    },
    foes: [
      { foe: 'mott', at: 'm', id: 'mott', dir: 2 }, { foe: 'celldoor', at: 'k', id: 'door1' }, { foe: 'celldoor', at: 'k', id: 'door2' }, { foe: 'celldoor', at: 'k', id: 'door3' }, { foe: 'celldoor', at: 'k', id: 'door4' },
      { foe: 'prisoner', at: 'p', side: 'guest', id: 'p1', dir: 2 }, { foe: 'prisoner', at: 'p', side: 'guest', id: 'p2', dir: 2 }, { foe: 'prisoner', at: 'p', side: 'guest', id: 'p3', dir: 2 }, { foe: 'prisoner', at: 'p', side: 'guest', id: 'p4', dir: 2 },
      { foe: 'westhalberd', at: 'g', dir: 2, name: 'Jailer' }, { foe: 'westshield', at: 'g', dir: 2, name: 'Jailer' }, { foe: 'westpriest', at: [8, 6], dir: 2, name: 'Jail Doctor' }, { foe: 'westsword', at: 's', dir: 2, name: 'Jailer' }, { foe: 'westspear', at: 's', dir: 2, name: 'Jailer' }, { foe: 'westbow', at: 'b', dir: 2, name: 'Jailer' }, { foe: 'westbow', at: 'b', dir: 2, name: 'Jailer' },
    ],
    flee: 'x',
    goals: [{ kind: 'kill', id: 'mott' }], goalText: 'Defeat Warden Mott. He has the keys.',
    deeds: [
      { id: 'out', text: 'Break two cell doors yourself, and let those prisoners walk out', ok: (b) => (b.tally.escaped ?? 0) >= 2, item: 'cordial' },
      { id: 'quick', text: 'Win by round 8', ok: (b) => b.round <= 8, gold: 450 },
      { ...whole, item: 'draught' },
    ],
    beats: [
      { id: 'keys', when: { round: 2 }, say: [{ who: 'mott', text: 'They all wrote things down! It’s against the Regent’s peace to go around remembering things that didn’t happen!' }, { who: 'joss', needs: ['mott', 'joss'], text: 'I keep a ledger, Warden.' }, { who: 'mott', mood: 'angry', needs: ['joss'], text: 'Then I’ve got a cell for you, too!' }] },
      { id: 'more', when: { round: 2 }, come: [{ foe: 'hound', at: 'x', dir: 0 }, { foe: 'westsword', at: 'x', dir: 0, name: 'Jailer' }, { foe: 'hound', at: 'x', dir: 0 }] },
    ],
    gold: 450,
  },
  {
    id: 'landing', name: 'Two Cups', chapter: 4, level: 19, ease: 0.84, mood: 'marsh', music: 'sallow', max: 6, must: ['osric'], dir: 2,
    map: {
      t: [
        'PPT..HH....T..PPPP',
        'P....HH.,,....B.PP',
        '..B.,,,,,,,.....TP',
        '...,,,,,,,,,,.R...',
        '..,,,,L,,,,,,,....',
        '.s,,,,,,,,,,,,ss..',
        'sss::,,__,,:::ssss',
        'E:::::,__,:::::E:E',
        'E~~::::__::::~~~~E',
        '~~w~~::__::~~~ww~~',
        'wwww~~~__~~~wwwwww',
        'wwwwwww__wwwwwwwww',
        'wwwwwwwwwwwwwwwwww',
      ],
      z: [
        '666666666666666666', '555555555555555555', '444444444444444444', '444444444444444444', '444444433444444444', '..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................',
      ],
      m: [
        '..................', '........n.........', '..................', '......dddddd......', '.......dddd.......', '..................', '...~~......~~~....', '.~~~~~....~~~~~...', '...~~~~..~~~~.....', '.....~~..~~.......', 's...r.......r....s', '..s....g....s.....', '....s.........s...',
      ],
    },
    foes: [
      { foe: 'ann', at: 'n', id: 'ann', dir: 2, side: 'guest' }, { foe: 'passenger', at: 'g', id: 'passenger', dir: 0 },
      { foe: 'sallowling', at: 's', dir: 0 }, { foe: 'sallowling', at: 's', dir: 0 }, { foe: 'sallowtall', at: 's', dir: 0 }, { foe: 'sallowtall', at: 's', dir: 0 }, { foe: 'sallowling', at: 's', dir: 0 }, { foe: 'sallowchild', at: 's', dir: 0 },
    ],
    prey: 'ann', tide: { every: 3 },
    goals: [{ kind: 'kill', id: 'passenger' }], goalText: 'Send the last passenger back to the river.', losses: [{ kind: 'dead', id: 'ann' }], lossText: 'The woman in the blue shawl must not fall.',
    deeds: [
      { id: 'osric', text: 'Osric is the one who defeats the last passenger', ok: (b) => !!b.tally['dead:passenger:osric'], item: 'cordial' },
      { id: 'hale', text: 'She isn’t touched', ok: (b) => b.units.some((u) => u.id === 'ann' && u.hp === u.mhp), gold: 500 },
      { ...whole, item: 'draught' },
    ],
    beats: [
      { id: 'fare', when: { round: 2 }, say: [{ who: 'osric', needs: ['osric'], text: 'I know that hat. He sat in my boat and never said a word. He never paid, either.' }] },
      { id: 'more', when: { round: 4 }, come: [{ foe: 'sallowling', at: 'r', dir: 0 }, { foe: 'sallowtall', at: 'r', dir: 0 }] },
    ],
    gold: 450,
  },
];
