/** SPOILERS. The battles of chapter 2. */
import type { BattleDef } from '../rules/setup';

export const BATTLES2: BattleDef[] = [
  {
    id: 'wash', name: 'Washed Ashore', chapter: 2, level: 7, mood: 'night', music: 'sallow', max: 6, must: ['joss'], dir: 2,
    map: {
      t: [
        'PPP..T....PP...T.PPP',
        'PP......B.....R...PP',
        'P...S..,,,,,..D....P',
        '....,,,,,,,,,,..R...',
        '.R...,,,,,,,,,,.....',
        '...ss.ss,,,ss..ssR..',
        'sssssRsssssssssssss.',
        'sssssssss::ssssbssss',
        'ss:::ssss::::sssssss',
        '::::::sy::::::sss:::',
        '~~~~::::~~~:::::~~~~',
        'wwwww~~~~wwww~~~wwww',
        'wwwwwwwwwwwwwwwwwwww',
      ],
      z: [
        '55555555555555555555', '55555555555555555555', '44444444444444444444', '44444444444444444444', '33333333333333333333', '22222222222222222222', '22222222222222222222', '....................', '....................', '....................', '....................', '....................', '....................',
      ],
      m: [
        '....................', '....................', '......xxxxxxx.......', '......xxxxxxx.......', '....................', '....................', '..d......dd......d..', '.dd.......d.....dd..', '..~~~....~~~~.......', '~~~~~~k.~~~~~~...~~~', 's...~~..s..~~~~~s..s', '..r..s...r...s..r...', '....................',
      ],
    },
    foes: [
      { foe: 'sallowling', at: 's', dir: 0 }, { foe: 'sallowling', at: 's', dir: 0 }, { foe: 'sallowtall', at: 's', dir: 0 }, { foe: 'sallowling', at: 's', dir: 0 }, { foe: 'sallowchild', at: 's', dir: 0 }, { foe: 'sallowchild', at: 's', dir: 0 },
    ],
    goals: [{ kind: 'reach', mark: 'x', all: true }], goalText: 'Get everyone still standing up to the old mill road, away from the water.', tide: { every: 3 },
    deeds: [
      { id: 'chest', text: 'Reach the box that washed up beside the wreck', ok: (b) => b.flags.includes('chest'), item: 'mourningring' },
      { id: 'dry', text: 'Nobody in the company is swept away', ok: (b) => !b.tally.swept, gold: 200 },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'draught' },
    ],
    beats: [
      { id: 'chest', when: { enter: 'k' }, shown: 'The box from the wreck', say: [{ who: '', text: 'The box has a ring in it, and a lock of hair, and a card that says “so that you don’t forget”. The rest of the ink has run.' }] },
      { id: 'more', when: { round: 3 }, come: [{ foe: 'sallowtall', at: 'r', dir: 0 }, { foe: 'sallowling', at: 'r', dir: 0 }, { foe: 'sallowling', at: 'r', dir: 0 }], say: [{ who: 'sorrel', mood: 'shock', text: 'There are more of them in the water, and the water’s coming up!' }] },
      { id: 'more2', when: { round: 5 }, come: [{ foe: 'sallowtall', at: 'r', dir: 0 }, { foe: 'sallowling', at: 'r', dir: 0 }, { foe: 'sallowchild', at: 'r', dir: 0 }] },
      { id: 'more3', when: { round: 7 }, come: [{ foe: 'sallowtall', at: 'r', dir: 0 }, { foe: 'sallowling', at: 'r', dir: 0 }, { foe: 'sallowling', at: 'r', dir: 0 }] },
    ],
    gold: 200,
  },
  {
    id: 'hollin', name: 'Hollin Ford', chapter: 2, level: 8, mood: 'autumn', music: 'skirmish', max: 6, must: ['joss', 'tibb'], dir: 1,
    map: {
      t: [
        'WWWWWWWWWWWWWWW==WWW',
        'WHHH,,,,,HHHH,L==LHW',
        'WHHH,c,,,HHHH,,==,HW',
        'W,,,,,,,,,,,,,,==,,W',
        'W,M,,,###########,,W',
        'W,,,,,#,,,,O,,,#,,bW',
        'WHHH,,#,M,,,,M,#,HHW',
        'WHHH,,#,,,,,,,,#,HHW',
        'W,,,,,#,,M,,,,,#,HHW',
        'W,b,,,###########,,W',
        'WWWW,,,,,,,,#,,,,,,W',
        'WffW,,HHH,,,#,,HHH,W',
        ' fff,,HHH,,,#,,HHH, ',
      ],
      z: [
        '33333333333333333333', '34444444433333333333', '34444444433333333333', '33333333333333333333', '22222222222222222222', '22222221111111122222', '33332221111111122222', '33332221111111122222', '22222221111111122222', '22222222222222222222', '22222222222222222222', '22222222222222222222', '22222222222222222222',
      ],
      m: [
        '...............xx...', '.....p.........xx...', '...............kx...', '.r......p........gr.', '...........s........', '.......s............', '...............s....', '..........s.........', '....................', '................s...', '....................', '.dd.dd..............', '.dddd...............',
      ],
    },
    foes: [
      { foe: 'constable', at: 'k', id: 'constable', dir: 2 }, { foe: 'eastsword', at: 's', dir: 3 }, { foe: 'eastsword', at: 's', dir: 3 }, { foe: 'eastlance', at: 's', dir: 3 }, { foe: 'eastscout', at: 's', dir: 2 },
      { foe: 'eastbow', at: 'p', dir: 2 }, { foe: 'eastbow', at: 'p', dir: 2 }, { foe: 'ordermend', at: 'g', dir: 3 },
    ],
    goals: [{ kind: 'reach', mark: 'x', who: 'joss' }], goalText: 'Get Joss out through the north gate.', losses: [{ kind: 'dead', id: 'joss' }], lossText: 'Joss must not fall. The book goes where he goes.',
    deeds: [
      { id: 'gentle', text: 'Defeat no more than four townspeople in arms', ok: (b) => (b.tally.felled ?? 0) <= 4, item: 'tonic' },
      { id: 'quick', text: 'Get out by round 8', ok: (b) => b.round <= 8, gold: 200 },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'salts' },
    ],
    beats: [
      { id: 'alarm', when: { round: 4 }, come: [{ foe: 'eastsword', at: 'r', dir: 3 }, { foe: 'eastscout', at: 'r', dir: 1 }], say: [{ who: 'constable', text: 'Western spies, loose in the market! Ring the bell! Not that one, that’s lunch!' }] },
      { id: 'alarm2', when: { round: 7 }, come: [{ foe: 'eastsword', at: 'r', dir: 1 }] },
      { id: 'stand', when: { near: 'constable', tiles: 2 }, say: [{ who: 'constable', text: 'I’ve known this town for fifty years, and there has never been a bridge here. Why would you tell a lie that big?' }, { who: 'joss', text: 'I wouldn’t. That’s what worries me.' }] },
    ],
    gold: 240,
  },
  {
    id: 'house', name: 'The House Without a Door', chapter: 2, level: 9, mood: 'hall', music: 'order', max: 6, must: ['joss'], dir: 0,
    map: {
      t: [
        'WWWWWWWWWWWWWWWW',
        'WzzffkkkkkkffzzW',
        'WffffkkkkkkffffW',
        'WfzffffkkffffzfW',
        'WfzfiffkkffifzfW',
        'WffffffkkffffffW',
        'WzzffffkkffffzzW',
        'WffffffkkffffffW',
        'WfzfiffkkffifzfW',
        'WfzffffkkffffzfW',
        'WffffffkkffffffW',
        'WlfffffkkffffflW',
        '     ffkkff     ',
      ],
      z: [
        '................', '.44444444444444.', '.44444444444444.', '.33333333333333.', '................', '................', '................', '................', '................', '................', '................', '................', '................',
      ],
      m: [
        '................', '.......p........', '....c......c....', '................', '......g..g......', '.r............r.', '................', '...n........n...', '................', '......h.........', '................', '.....dddddd.....', '......dddd......',
      ],
    },
    foes: [
      { foe: 'prior', at: 'p', id: 'prior' }, { foe: 'orderchoir', at: 'c' }, { foe: 'orderchoir', at: 'c' }, { foe: 'orderguard', at: 'g' }, { foe: 'orderguard', at: 'g' }, { foe: 'orderchain', at: 'n' }, { foe: 'orderchain', at: 'n' }, { foe: 'ordermend', at: 'h', lv: -1 },
    ],
    goals: [{ kind: 'kill', id: 'prior' }], goalText: 'Defeat Prior Wendel.',
    deeds: [
      { id: 'hush', text: 'Defeat both cantors before the Prior falls', ok: (b) => Object.keys(b.tally).filter((k) => /^dead:orderchoir\d+$/.test(k)).length >= 2, item: 'tonic' },
      { id: 'quick', text: 'Win by round 9', ok: (b) => b.round <= 9, gold: 250 },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'draught' },
    ],
    beats: [
      { id: 'read', when: { round: 2 }, say: [{ who: 'prior', text: 'Please don’t read anything. I mean that kindly. People who read what is on these shelves don’t sleep afterward.' }] },
      { id: 'lent', when: { hp: 'prior', below: 0.3 }, say: [{ who: 'prior', mood: 'sad', text: 'Brother Oswin. You of all people. You sat in this room and wept over it.' }, { who: 'oswin', mood: 'sad', text: 'Yes. I did.' }] },
    ],
    gold: 300,
  },
  {
    id: 'weir', name: 'The Weir', chapter: 2, level: 9, mood: 'rain', music: 'order', max: 6, must: ['joss'], dir: 0,
    map: {
      base: 3,
      t: [
        'PPT....####....T.PPP',
        'PP..,,,#jj#,,,....PP',
        'P..,,,,,,,,,,,,,R..P',
        '...,,L,,,,,,,L,,....',
        '..ss,,ssssss,,sss...',
        'wwww::wwwwww::wwwwww',
        'wwww%%wwwwww%%wwwwww',
        'wwww::wwwwww::wwwwww',
        '..ss,,ssssss,,sss...',
        '...,,,,.,,,,,,,..R..',
        'P....,,,,,.,,,....B.',
        'PT..B..,,,,,,..T...P',
        'PPP....,,,,,,....PPP',
      ],
      z: [
        '66666667777666666666',
        '65555557777555555666',
        '65555555555555555556',
        '....44......44......',
        '....11......11......',
        '....................',
        '....11......11......',
        '....................',
        '....11......11......',
        '....................',
        '....................',
        '44................44',
        '444..............444',
      ],
      m: [
        '....................', '.....x......x.......', '....g..p...p.g......', '......c.....c.......', '....................', '....~~......~~......', '....................', '....~~......~~......', '....................', '....................', '.r................r.', '.......dddddd.......', '.......dddddd.......',
      ],
    },
    foes: [
      { foe: 'chapel', at: 'x', id: 'w1' }, { foe: 'chapel', at: 'x', id: 'w2' },
      { foe: 'orderguard', at: 'g' }, { foe: 'orderguard', at: 'g' }, { foe: 'orderchain', at: 'c' }, { foe: 'orderchain', at: 'c' }, { foe: 'orderchoir', at: 'p' }, { foe: 'orderchoir', at: 'p' }, { foe: 'ordermend', at: [9, 2] },
    ],
    goals: [{ kind: 'break', ids: ['w1', 'w2'] }], goalText: 'Break both winches on the far side of the weir.', tide: { every: 2, up: true },
    deeds: [
      { id: 'dry', text: 'Nobody in the company is swept away', ok: (b) => !b.tally.swept, gold: 200 },
      { id: 'quick', text: 'Win by round 10', ok: (b) => b.round <= 10, item: 'draught' },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'salts' },
    ],
    beats: [
      { id: 'gate', when: { round: 2 }, say: [{ who: 'averil', text: 'They are letting the water down. Both crossings are under it. I count two rounds of high water, and then two of low.' }] },
      { id: 'behind', when: { round: 4 }, come: [{ foe: 'sallowling', at: 'r', dir: 1 }, { foe: 'sallowling', at: 'r', dir: 3 }, { foe: 'sallowchild', at: 'r', dir: 1 }], say: [{ who: 'sorrel', text: 'Every time they let the water out, those things come down with it!' }] },
      { id: 'one', when: { fell: 'w1' }, say: [{ who: 'dunstan', text: 'That’s one winch!' }] },
      { id: 'two', when: { fell: 'w2' }, say: [{ who: 'dunstan', text: 'That one’s not going to turn again!' }] },
    ],
    gold: 300,
  },
  {
    id: 'heron', name: 'The Heron’s Camp', chapter: 2, level: 10, mood: 'dawn', music: 'heron', max: 6, must: ['joss'], dir: 2,
    map: {
      t: [
        'PPPT....==....PPPP',
        'PP..a.a.==.a.a..PP',
        'P...,,,,==,,,,...P',
        '..a.,,..==..,,.a..',
        '....,FFF==FFF,....',
        '.a..,F,,,,,,F,..a.',
        '...s,,,,,,,,,,s...',
        '...s,,,,cc,,,,s...',
        '.a..,F,,,,,,F,..a.',
        '....,FFF==FFF,....',
        '..a.,,..==..,,.a..',
        'P...,,,,==,,,,...P',
        'PP.h.a..==..a.h.PP',
        'PPP.....==....PPPP',
      ],
      z: [
        '444...........4444', '43.............334', '3................3', '..................', '..................', '..................', '444222222222222444', '444222222222222444', '..................', '..................', '..................', '3................3', '43..............34', '444...........4444',
      ],
      m: [
        '........rr........', '..................', '......s....l......', '..................', '....g.............', '..................', '.p.....d..d.....p.', '......d....d......', '.......d..d.......', '.............g....', '.....l......s.....', '..................', '..................', '........hr........',
      ],
    },
    foes: [
      { foe: 'heron', at: 'h', id: 'heron', dir: 0 }, { foe: 'eastlance', at: 'l' }, { foe: 'eastlance', at: 'l', dir: 0 }, { foe: 'eastsword', at: 's' }, { foe: 'eastsword', at: 's', dir: 0 }, { foe: 'eastbow', at: 'p', dir: 1 }, { foe: 'eastbow', at: 'p', dir: 3 }, { foe: 'eastwitch', at: 'g', dir: 1 },
    ],
    goals: [{ kind: 'survive', rounds: 8 }], goalText: 'Hold out until the end of round 8, or make the Heron stop.',
    deeds: [
      { id: 'stop', text: 'Bring the Heron down to half health', ok: (b) => b.flags.includes('stop'), item: 'heronfeather' },
      { id: 'six', text: 'Defeat five of her soldiers', ok: (b) => (b.tally.felled ?? 0) >= 5, gold: 250 },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'draught' },
    ],
    beats: [
      { id: 'more', when: { round: 4 }, come: [{ foe: 'eastsword', at: 'r', dir: 2 }, { foe: 'eastscout', at: 'r', dir: 2 }, { foe: 'eastlance', at: 'r', dir: 0 }], say: [{ who: 'heron', text: 'Leave the one with the book to me. Nobody else touches him.' }] },
      { id: 'near', when: { near: 'heron', tiles: 1 }, say: [{ who: 'heron', text: 'You still drop your left shoulder.' }, { who: 'joss', text: 'Have we met?' }, { who: 'heron', mood: 'angry', text: 'Don’t.' }] },
      { id: 'stop', when: { hp: 'heron', below: 0.5 }, win: true },
    ],
    gold: 320,
  },
  {
    id: 'osk', name: 'Saint Osk’s Bridge', chapter: 2, level: 11, mood: 'siege', music: 'boss', max: 6, must: ['joss'], dir: 3,
    map: {
      base: 3,
      t: [
        'PP.T.s~wwwwwwww~s.T.PP',
        'P..HHs~wwwwwwww~sHH..P',
        '...HHs~wwwwwwww~sHH...',
        '.,,,,Wgg######ggW,,,..',
        '=====####____######===',
        '=====####_x__######===',
        '=====####____######===',
        '=====####___x######===',
        '.,,,,Wgg######ggW,,,..',
        '..U..s~wwwwwwww~s..U..',
        'P....s~wwwwwwww~s...BP',
        'PP.T.s~wwwwwwww~s.T.PP',
      ],
      z: [
        '55..................55', '5....................5', '......................', '........444444........', '.........4444.........', '.........4444.........', '.........4444.........', '.........4444.........', '........444444........', '......................', '4....................4', '44..................44',
      ],
      m: [
        '......................', '......................', '......................', '......................', 'r......c..k.....ddd...', '.....o................', 'r....w....k......ddd..', 'q......c........ddd...', '......................', '......................', '......................', '......................',
      ],
    },
    foes: [
      { foe: 'ottoline', at: 'o', id: 'ottoline', dir: 1 }, { foe: 'orderguard', at: 'c', dir: 1 }, { foe: 'orderguard', at: 'c', dir: 1 }, { foe: 'orderchoir', at: 'w', dir: 1 }, { foe: 'orderchain', at: 'r', dir: 1 }, { foe: 'orderchoir', at: 'r', dir: 1 }, { foe: 'sapper', at: 'q', dir: 1 },
    ],
    prey: '@k',
    goals: [{ kind: 'kill', id: 'ottoline' }], goalText: 'Defeat Dame Ottoline.', losses: [{ kind: 'reach', mark: 'k' }], lossText: 'If a sapper ends a turn beside the powder in the middle of the bridge, it goes up.',
    deeds: [
      { id: 'saps', text: 'Defeat four sappers', ok: (b) => Object.keys(b.tally).filter((k) => /^dead:sapper\d+$/.test(k)).length >= 4, gold: 300 },
      { id: 'quick', text: 'Win by round 10', ok: (b) => b.round <= 10, item: 'draught' },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'salts' },
    ],
    beats: [
      { id: 's1', when: { round: 3 }, come: [{ foe: 'sapper', at: 'r', dir: 1 }, { foe: 'orderchain', at: 'r', dir: 1 }], say: [{ who: 'ottoline', text: 'Go around them. You don’t have to win, you only have to arrive.' }] },
      { id: 's2', when: { round: 5 }, come: [{ foe: 'sapper', at: 'r', dir: 1 }, { foe: 'ordermend', at: 'q', dir: 1 }] },
      { id: 's3', when: { round: 7 }, come: [{ foe: 'sapper', at: 'r', dir: 1 }, { foe: 'sapper', at: 'r', dir: 1 }] },
      { id: 's4', when: { round: 9 }, come: [{ foe: 'sapper', at: 'r', dir: 1 }, { foe: 'orderguard', at: 'r', dir: 1 }] },
      { id: 'rings', when: { hp: 'ottoline', below: 0.33 }, say: [{ who: 'ottoline', text: 'I wear four rings. I asked someone what they were for, once, and he cried. So I didn’t ask again.' }] },
    ],
    gold: 500,
  },
  // ------------------------------------------------------------------ off the road
  {
    id: 'orchard', name: 'The Witch’s Orchard', chapter: 2, level: 9, mood: 'autumn', music: 'tension', max: 6, must: ['joss', 'sorrel'], dir: 0,
    map: {
      t: [
        'PPP.......HH..PPPP',
        'PP..T..T..HH.T..PP',
        'P........,,,,....P',
        '..T..T..T,,T..T..R',
        '.........,,.......',
        '.T..T..T.,,.T..T..',
        '....h....,,....S..',
        '..T..T..T,,T..T...',
        'F........,,......F',
        'FF.T..T..,,.T..T.F',
        '.........,,.......',
        'P..B....,,,...B..P',
        'PP......,,,.....PP',
      ],
      z: [
        '555555555555555555', '555555555555555555', '555555555555555555', '444444444444444444', '444444444444444444', '333333333333333333', '333333333333333333', '333333333333333333', '..................', '..................', '..................', '..................', '..................',
      ],
      m: [
        '..................', '..................', '.....a...m...a....', '..................', '...b..........b...', '..................', 'r................r', '..................', '..................', '..................', '..................', '.......d..........', '......ddddddd.....',
      ],
    },
    foes: [
      { foe: 'marrow', at: 'm', id: 'marrow', lv: -1 }, { foe: 'boar', at: 'b' }, { foe: 'boar', at: 'b' }, { foe: 'alpha', at: [9, 6] }, { foe: 'eastwitch', at: 'a' }, { foe: 'eastwitch', at: 'a' },
    ],
    goals: [{ kind: 'kill', id: 'marrow' }], goalText: 'Get through to Old Marrow, whatever it takes.', losses: [{ kind: 'dead', id: 'sorrel' }], lossText: 'Sorrel must not fall.',
    deeds: [
      { id: 'home', text: 'Sorrel gets within two tiles of her teacher', ok: (b) => b.flags.includes('close'), item: 'witchapple' },
      { id: 'quick', text: 'Win by round 9', ok: (b) => b.round <= 9, gold: 200 },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'draught' },
    ],
    beats: [
      { id: 'who', when: { round: 2 }, say: [{ who: 'marrow', mood: 'angry', text: 'I live alone, I’ve always lived alone, and I didn’t invite you!' }, { who: 'sorrel', mood: 'sad', text: 'You taught me that one! The boars! You taught me that!' }] },
      { id: 'pigs', when: { round: 4 }, come: [{ foe: 'boar', at: 'r', dir: 1 }, { foe: 'boar', at: 'r', dir: 3 }] },
      { id: 'close', when: { near: 'marrow', tiles: 2, who: 'sorrel' }, say: [{ who: 'sorrel', text: 'You burn the porridge every single morning, and you blame the pot.' }, { who: 'marrow', mood: 'shock', text: 'How could you possibly know about the pot?' }] },
    ],
    gold: 260,
  },
  {
    id: 'ferry', name: 'The Ferryman’s Debt', chapter: 2, level: 10, mood: 'dusk', music: 'sallow', max: 6, must: ['joss'], dir: 0,
    map: {
      t: [
        'wwwwwwwwwwwwwwwwww',
        'wwwwwwwwwwwwwwwwww',
        'www~~wwww__www~~ww',
        'ww~~~www____ww~~~w',
        'w~~s~~ww____w~~s~w',
        '~~sss~~ww__ww~sss~',
        '~sssss~~~__~~ssss~',
        'sssR,ss~s__s~s,,ss',
        '.,,,,,,,,,,,,,,,..',
        'P..HH,,,b,,L,,..RP',
        'PP.HH,,,,,,,,..PPP',
        'PPP...T,,,,..TPPPP',
      ],
      z: [
        '..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................', '..................', '3...............33', '33..............33',
      ],
      m: [
        '..................', '.r..............r.', '...s.....q....s...', '......n......n....', '.s..............s.', '..................', '.........dd.......', '.........dd.......', '........dddd......', '..................', '..................', '..................',
      ],
    },
    guests: [{ who: 'osric', at: 'q', level: 13, dir: 0, ai: 'guard' }],
    foes: [
      { foe: 'sallowling', at: 's' }, { foe: 'sallowling', at: 's' }, { foe: 'sallowtall', at: 's' }, { foe: 'sallowling', at: 's' }, { foe: 'sallowling', at: 'n' }, { foe: 'sallowtall', at: 'n' }, { foe: 'sallowchild', at: 'n' },
    ],
    goals: [{ kind: 'survive', rounds: 7 }], goalText: 'Keep the ferryman standing until the end of round 7.', losses: [{ kind: 'dead', id: 'osric' }], lossText: 'Osric must not fall. He won’t leave his pier.',
    deeds: [
      { id: 'eight', text: 'Defeat nine sallowlings', ok: (b) => (b.tally.felled ?? 0) >= 9, gold: 250 },
      { id: 'hale', text: 'Osric ends with more than half his health', ok: (b) => { const u = b.units.find((x) => x.id === 'osric'); return !!u && u.hp * 2 > u.mhp; }, item: 'ferrytoken' },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'draught' },
    ],
    beats: [
      { id: 'a', when: { round: 2 }, come: [{ foe: 'sallowchild', at: 'r' }, { foe: 'sallowling', at: 'r' }, { foe: 'sallowtall', at: 'n' }], say: [{ who: 'osric', text: 'They only want to cross. I tell them there’s no far side. They don’t listen, and I’m not sure I’m right.' }] },
      { id: 'b', when: { round: 4 }, come: [{ foe: 'sallowtall', at: 'n' }, { foe: 'sallowling', at: 'n' }, { foe: 'sallowtall', at: 'r' }, { foe: 'sallowling', at: 'r' }, { foe: 'sallowling', at: 's' }] },
      { id: 'c', when: { round: 6 }, come: [{ foe: 'sallowling', at: 'r' }, { foe: 'sallowtall', at: 'r' }, { foe: 'sallowchild', at: 's' }] },
    ],
    gold: 260,
  },
];
