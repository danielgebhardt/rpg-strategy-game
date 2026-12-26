/** SPOILERS. The battles of chapter 3. */
import type { BattleDef } from '../rules/setup';

export const BATTLES3: BattleDef[] = [
  {
    id: 'pass', name: 'The Prisoners’ Wagon', chapter: 3, level: 12, ease: 0.88, mood: 'day', music: 'skirmish', max: 6, must: ['joss'], dir: 3,
    map: {
      t: [
        'PPPRRPP...RRPPPPRRPP',
        'PP..R......R...PP.RP',
        'P......B.......B...P',
        'RR..%%..RR..%%...RRR',
        '..,,,,,,,,,,,,,,,...',
        '====================',
        '====================',
        '..,,,,,,,,,,,,,,,...',
        'R.%%..RRR...%%..RR.R',
        '......B.......S.....',
        'PP.....R....B.....PP',
        'PPP..PPP...PPP..PPPP',
      ],
      z: [
        '88888888888888888888', '87777777777777777778', '76666666666666666667', '66554466665544666666', '33333333333333333333', '....................', '....................', '33333333333333333333', '66554466665544666666', '66666666666666666666', '77777777777777777777', '88888888888888888888',
      ],
      m: [
        '....................', '....................', '.....b........b.....', '....................', '..r.......e.........', 'qq.r....ddwdd.....pp', 'qq.r....ddddd.....pp', '..r.....e...........', '....................', '....b..........b....', '....................', '....................',
      ],
    },
    foes: [
      { foe: 'wagon', at: 'w', id: 'wagon', dir: 1, side: 'guest', ai: 'still', lv: 9, name: 'Prisoners’ Wagon' }, { foe: 'eastsword', at: 'e', id: 'escort1', dir: 3, side: 'guest', lv: 5, name: 'Escort' }, { foe: 'eastlance', at: 'e', id: 'escort2', dir: 3, side: 'guest', lv: 5, name: 'Escort' },
      { foe: 'westrider', at: 'r', dir: 1 }, { foe: 'westrider', at: 'r', dir: 1 }, { foe: 'westrider', at: 'r', dir: 1 }, { foe: 'westspear', at: 'r', dir: 1 }, { foe: 'westbow', at: 'b', dir: 1 }, { foe: 'westbow', at: 'b', dir: 3 },
    ],
    goals: [{ kind: 'rout' }], goalText: 'Defeat every rider.', losses: [{ kind: 'dead', id: 'wagon' }], lossText: 'The wagon must not be destroyed. The ledger is locked in it.',
    deeds: [
      { id: 'escort', text: 'Both of the escorts are still standing', ok: (b) => ['escort1', 'escort2'].every((i) => b.units.some((u) => u.id === i && u.hp > 0)), item: 'cordial' },
      { id: 'quick', text: 'Win by round 8', ok: (b) => b.round <= 8, gold: 350 },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'draught' },
    ],
    beats: [
      { id: 'east', when: { round: 2 }, come: [{ foe: 'westrider', at: 'p', dir: 3 }, { foe: 'westrider', at: 'p', dir: 3 }], say: [{ who: 'coyle', mood: 'shock', text: 'More of them, from the other end! They have us on both sides!' }] },
      { id: 'west', when: { felled: 5 }, come: [{ foe: 'westrider', at: 'q', dir: 1, id: 'leader', name: 'Outrider Captain', lv: 1 }, { foe: 'hound', at: 'q', dir: 1 }] },
    ],
    gold: 450,
  },
  {
    id: 'tourney', name: 'The White Stag Tourney', chapter: 3, level: 13, ease: 0.88, mood: 'day', music: 'tourney', max: 6, must: ['joss'], dir: 0,
    map: {
      t: [
        'WWWWWWWWWWWWWWWWWWWW',
        'W##a####kkkk####a##W',
        'W##U####kkkk####U##W',
        'WFFFFFFF,kk,FFFFFFFW',
        'W,,,,,,,,,,,,,,,,,,W',
        'W,,ssssssssssssss,,W',
        '=,,ssssssssssssss,,=',
        '=,,ssFFFFssFFFFss,,=',
        '=,,ssssssssssssss,,=',
        'W,,ssssssssssssss,,W',
        'W,,,,,,,,,,,,,,,,,,W',
        'WFFFFFF,,,,,,FFFFFFW',
        'Wa#L##,,,,,,##L##a#W',
        'WWWWWWWWWWWWWWWWWWWW',
      ],
      z: [
        '66666666666666666666', '64444444666644444446', '64444444666644444446', '64444444444444444446', '42222222222222222224', '42222222222222222224', '22222222222222222222', '22222222222222222222', '22222222222222222222', '42222222222222222224', '42222222222222222224', '43333333333333333334', '43333333333333333334', '55555555555555555555',
      ],
      m: [
        '....................', '........iiii........', '....................', '....................', '....................', '....c.............c.', '..r......cc......r..', 'r.................r.', 'r.................r.', '....................', '.......dddddd.......', '.......dddddd.......', '....................', '....................',
      ],
    },
    foes: [
      { foe: 'eastknight', at: 'c', id: 'k1', name: 'Ser Aldous Finch' }, { foe: 'lister', at: 'c', id: 'k2', name: 'Ser Hugo Bell' }, { foe: 'eastknight', at: 'c', id: 'k3', name: 'Dame Isolde Marsh' }, { foe: 'lister', at: 'c', id: 'k4', name: 'Ser Perrin Lowe' }, { foe: 'eastrider', at: 'r', id: 'k5', name: 'Ser Benedict Oxley' },
    ],
    goals: [{ kind: 'rout' }], goalText: 'Make three knights yield. The swords are blunt today.',
    deeds: [
      { id: 'fair', text: 'Two of the knights are still standing at the end', ok: (b) => ['k1', 'k2', 'k3', 'k4', 'k5'].filter((i) => b.units.some((u) => u.id === i && u.hp > 0)).length >= 2, gold: 400 },
      { id: 'ilse', text: 'The Princess ends with more than half her health', ok: (b) => { const u = b.units.find((q) => q.id === 'ilse'); return !!u && u.hp * 2 > u.mhp; }, item: 'cordial' },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'salts' },
    ],
    beats: [
      { id: 'first', when: { felled: 1 }, say: [{ who: 'herald', mood: 'happy', text: 'One knight yields! Well fought! Would somebody please help him find his helmet?' }] },
      {
        id: 'real', when: { felled: 3 }, music: 'boss', turn: ['k1', 'k2', 'k3', 'k4', 'k5'],
        come: [{ foe: 'plainknight', at: 'r', id: 'plainknight', dir: 1 }, { foe: 'quiet', at: 'r', dir: 1 }, { foe: 'quiet', at: 'r', dir: 3 }, { foe: 'quiet', at: 'r', dir: 3 }], join: [{ who: 'ilse', at: 'i', dir: 2, side: 'guest' }],
        goals: [{ kind: 'kill', id: 'plainknight' }], goalText: 'Defeat the Knight of the Plain Shield.', losses: [{ kind: 'dead', id: 'ilse' }], lossText: 'Princess Ilse must not fall.', prey: 'ilse',
        say: [{ who: 'herald', text: 'Three yield! And here is our last challenger, the Knight of the... Ser, you still haven’t given me a name.' }, { who: 'plainknight', text: 'No.' }, { who: 'petra', mood: 'shock', text: 'That sword isn’t blunt! Joss, he’s looking at the box! He’s not even looking at us!', or: 'That sword isn’t blunt! He’s looking at the box! He’s not even looking at us!' }, { who: 'herald', mood: 'shock', text: 'Knights of the lists! Real steel! To the Princess!' }],
      },
    ],
    gold: 500,
  },
  {
    id: 'rivergate', name: 'The River Gate', chapter: 3, level: 13, ease: 0.85, mood: 'night', music: 'pony', max: 6, must: ['joss'], dir: 2,
    map: {
      t: [
        'WWWWWIWWWWWWIWWWWW',
        'W######kkkk######W',
        'W#U####kkkk####U#W',
        'W######kkkk######W',
        'WWWWW##kkkk##WWWWW',
        '~~~WW########WW~~~',
        'ww~g##########g~ww',
        'ww~############~ww',
        'ww~##~~####~~##~ww',
        'ww~~~~~####~~~~~ww',
        'wwwww~~####~~wwwww',
        'wwwwww~~##~~wwwwww',
        'wwwwwww~##~wwwwwww',
        'wwwwwwww~~wwwwwwww',
        'wwwwwwwwwwwwwwwwww',
      ],
      z: [
        '888888888888888888', '866666666666666668', '866666666666666668', '866666666666666668', '888885555555588888', '...884444444488...', '...33333333333....', '...22222222222....', '...22..1111..22...', '.......1111.......', '.......1111.......', '........11........', '........11........', '..................', '..................',
      ],
      m: [
        '..................', '..................', '........i.........', '..................', '......dddddd......', '......dddddd......', '....e........e....', '..................', '..~..~~....~~..~..', 's.~~~~~....~~~~~.s', 's....~~....~~....s', '.r....~~..~~....r.', 'r..s...~..~..s...r', '....s........s....', '........g.........',
      ],
    },
    guests: [{ who: 'ilse', at: 'i', dir: 2, ai: 'guard', level: 17 }],
    foes: [
      { foe: 'pony', at: 'g', id: 'pony', dir: 0, hp: 0.75 }, { foe: 'eastknight', at: 'e', side: 'guest', lv: 3, name: 'Palace Guard' }, { foe: 'eastknight', at: 'e', side: 'guest', lv: 3, name: 'Palace Guard' },
      { foe: 'sallowling', at: 's', dir: 0 }, { foe: 'sallowling', at: 's', dir: 0 }, { foe: 'sallowtall', at: 's', dir: 0 }, { foe: 'sallowtall', at: 's', dir: 0 }, { foe: 'sallowchild', at: 's', dir: 0 }, { foe: 'sallowling', at: 's', dir: 0 },
    ],
    prey: 'ilse', tide: { every: 3 },
    goals: [{ kind: 'kill', id: 'pony' }], goalText: 'Send the girl on the pony back to the river.', losses: [{ kind: 'dead', id: 'ilse' }], lossText: 'Princess Ilse must not fall.',
    deeds: [
      { id: 'hale', text: 'The Princess ends with more than half her health', ok: (b) => { const u = b.units.find((q) => q.id === 'ilse'); return !!u && u.hp * 2 > u.mhp; }, item: 'cordial' },
      { id: 'dry', text: 'Nobody in the company is swept away', ok: (b) => !b.tally.swept, gold: 400 },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'draught' },
    ],
    beats: [
      { id: 'tune', when: { round: 2 }, say: [{ who: 'pony', text: 'La, la la, la. ...Is she here? Is she still here?' }, { who: 'ilse', mood: 'shock', text: 'I know that tune. How does she know that tune?' }] },
      { id: 'more', when: { round: 3 }, come: [{ foe: 'sallowling', at: 'r', dir: 0 }, { foe: 'sallowling', at: 'r', dir: 0 }, { foe: 'sallowtall', at: 'r', dir: 0 }] },
      { id: 'near', when: { hp: 'pony', below: 0.33 }, say: [{ who: 'pony', mood: 'sad', text: 'You got big. You weren’t supposed to get big without me.' }] },
    ],
    gold: 520,
  },
  {
    id: 'firstbridge', name: 'Nine Open Days', chapter: 3, level: 14, ease: 0.86, mood: 'snow', music: 'order', max: 6, must: ['joss'], dir: 3,
    map: {
      base: 4,
      t: [
        'PP**R*wwwwwwwwww*R**PP',
        'P*****wwwwwwwwww*****P',
        '***HH*ww%%ww%%ww*HH***',
        '***HH*ww%%ww%%ww*HH***',
        '****gW__________Wg****',
        '=====############=====',
        '=====###j####j###=====',
        '=====############=====',
        '****gW__________Wg****',
        '***HH*ww%%ww%%ww*HH***',
        '******ww%%ww%%ww******',
        'P*****wwwwwwwwww*****P',
        'PP*R**wwwwwwwwww**R*PP',
      ],
      z: [
        '554444..........444455', '544444..........444445', '444444..11..11..444444', '444444..11..11..444444', '4444473333333333744444', '4444455555555555544444', '4444455555555555544444', '4444455555555555544444', '4444473333333333744444', '444444..11..11..444444', '444444..11..11..444444', '544444..........444445', '554444..........444455',
      ],
      m: [
        '......................', '......................', '......................', '......................', '......c...............', 'r......h...g.....ddd..', 'rr.m.....k.......ddd..', 'r......h...g.....ddd..', '......c...............', '......................', '......................', '......................', '......................',
      ],
    },
    foes: [
      { foe: 'crane', at: 'k', id: 'crane', dir: 1 }, { foe: 'orderguard', at: 'g', dir: 1 }, { foe: 'orderguard', at: 'g', dir: 1 }, { foe: 'orderchoir', at: 'h', dir: 1 }, { foe: 'orderchoir', at: 'h', dir: 1 }, { foe: 'orderchain', at: 'c', dir: 1 }, { foe: 'orderchain', at: 'c', dir: 1 }, { foe: 'ordermend', at: 'm', dir: 1 },
    ],
    goals: [{ kind: 'kill', id: 'crane' }], goalText: 'Defeat Master Crane.',
    deeds: [
      { id: 'river', text: 'Put two of the Order in the river', ok: (b) => (b.tally.washed ?? 0) >= 2, gold: 450 },
      { id: 'quick', text: 'Win by round 10', ok: (b) => b.round <= 10, item: 'cordial' },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'salts' },
    ],
    beats: [
      { id: 'mend', when: { round: 2 }, say: [{ who: 'crane', text: 'Look at this joint. You can’t get a knife into it. Nine days, start to finish, in the snow, and nobody ever thanked me.' }, { who: 'tibb', text: 'What did you do with the people? The ones who were tied to it?' }, { who: 'crane', text: 'I do stone. I don’t do people.' }] },
      { id: 'more', when: { round: 4 }, come: [{ foe: 'orderguard', at: 'r', dir: 1 }, { foe: 'sapper', at: 'r', dir: 1, ai: 'bold' }, { foe: 'orderchain', at: 'r', dir: 1 }] },
    ],
    gold: 560,
  },
  {
    id: 'duel', name: 'The Oath Ring', chapter: 3, level: 15, ease: 0.85, mood: 'dusk', music: 'tension', max: 6, must: ['averil', 'joss'], alone: 'averil', dir: 0,
    map: {
      t: [
        'PPP....PPP...PPPP',
        'PP...........B.PP',
        'P....R..R..R....P',
        '...R,,,,,,,,,R...',
        '..R,,,,,,,,,,,R..',
        '...,,,,,,,,,,,...',
        '.R,,,,,###,,,,,R.',
        '..,,,,,###,,,,,..',
        '.R,,,,,###,,,,,R.',
        '...,,,,,,,,,,,...',
        '..R,,,,,,,,,,,R..',
        '...R,,,,,,,,,R...',
        'P....R.,,,.R....P',
        'PP.....,,,.....PP',
        'PPP....,,,....PPP',
      ],
      z: [
        '66666666666666666', '55555555555555555', '44444444444444444', '44443333333334444', '44433333333333444', '44433333333333444', '44333334443333344', '44333334543333344', '44333334443333344', '44433333333333444', '44433333333333444', '44443333333334444', '44444433333444444', '44444433333444444', '44444433333444444',
      ],
      m: [
        '....q.......q....', '..h...........h..', '..q...........q..', '.................', '........t........', '.................', '.................', 'q...............q', '.................', '.................', '........a........', '.................', '.......ddd.......', '.......ddd.......', '.................',
      ],
    },
    foes: [{ foe: 'thorne', at: 't', id: 'thorne', dir: 2 }],
    goals: [{ kind: 'rout' }], goalText: 'Bring Lord Marshal Thorne down to half his health. Averil fights alone.', lossText: 'Averil must win this one herself.',
    deeds: [
      { id: 'clean', text: 'Averil has half her health left when the duel is over', ok: (b) => b.flags.includes('clean'), gold: 450 },
      { id: 'both', text: 'Averil and the Lord Marshal are both standing at the end', ok: (b) => ['averil', 'thorne'].every((i) => b.units.some((u) => u.id === i && u.hp > 0)), item: 'cordial' },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'draught' },
    ],
    beats: [
      { id: 'dance', when: { round: 2 }, say: [{ who: 'thorne', needs: ['averil'], text: 'You’re leading with your right foot. I taught you that. I taught you not to do it, too.' }, { who: 'averil', needs: ['averil', 'thorne'], text: 'Yes, my lord. I remember all of it. That is what I was hoping to talk about.' }] },
      {
        id: 'real', when: { hp: 'thorne', below: 0.5 }, music: 'boss', turn: ['thorne'], wings: true,
        come: [{ foe: 'quiet', at: 'q', dir: 2 }, { foe: 'quiet', at: 'q', dir: 2 }, { foe: 'quiet', at: 'q', dir: 1 }, { foe: 'orderchoir', at: 'h', dir: 2 }, { foe: 'orderchoir', at: 'h', dir: 2 }],
        goals: [{ kind: 'rout' }], goalText: 'Defeat everyone the Order sent.', losses: [{ kind: 'dead', id: 'thorne' }], lossText: 'Lord Marshal Thorne must not fall.',
        say: [{ who: 'thorne', needs: ['averil'], text: 'Enough. That was... You have improved.' }, { who: 'thorne', needs: ['!averil'], text: 'Enough. You fight well.' }, { who: 'averil', mood: 'shock', text: 'My lord, behind you!' }, { who: 'thorne', mood: 'angry', text: 'The Oath Ring is neutral ground! Who are these people?' }, { who: 'joss', text: 'They’re the ones who write letters in your name! Everybody, get in there!' }],
      },
      { id: 'more', when: { felled: 3 }, come: [{ foe: 'quiet', at: 'q', dir: 2 }, { foe: 'quiet', at: 'q', dir: 2 }, { foe: 'quiet', at: 'q', dir: 2 }, { foe: 'orderchain', at: 'h', dir: 2 }, { foe: 'orderguard', at: 'h', dir: 2 }] },
    ],
    gold: 580,
  },
  {
    id: 'stagfield', name: 'The King’s Stone', chapter: 3, level: 16, ease: 0.85, mood: 'dawn', music: 'siege', max: 6, must: ['joss'], dir: 3,
    map: {
      t: [
        'PP....::~~~~::......PPWW',
        'P...B.:~~ww~~:..R....,WW',
        '......:~wwww~:..,,,,,,,W',
        '..##...:~~~~:..,,"",,,,#',
        '.####.,,:::,,,,,"""",,,#',
        '.##########=============',
        '.##########=============',
        '.####.,,:::,,,,,"""",,,#',
        '..##...:~~~~:..,,"",,,,#',
        '......:~wwww~:..,,,,,,,W',
        'P..B..:~~ww~~:...R...,WW',
        'PP....::~~~~::......PPWW',
      ],
      z: [
        '444...............444466', '43..................4466', '3....................336', '.34......................', '.4553...................', '.4553333333.............', '.4553333333.............', '.4553...................', '.34.....................', '3....................336', '43..................4466', '444...............444466',
      ].map((r) => r.slice(0, 24)),
      m: [
        '........................', '...............f........', '.....................d..', 'q....................d..', '......p..........ff.dd..', '.xx...ck..s.........id..', '.xx.....m.s.........dd..', '......p..........f..dd..', 'q....................d..', '.....................d..', '...............f........', '........................',
      ],
    },
    guests: [{ who: 'ilse', at: 'i', dir: 3, lead: true }],
    foes: [
      { foe: 'corvinhorse', at: 'k', id: 'corvinhorse', dir: 1 }, { foe: 'westshield', at: 's', dir: 1 }, { foe: 'westshield', at: 's', dir: 1 }, { foe: 'westspear', at: 'f', dir: 1 }, { foe: 'westrider', at: 'f', dir: 1 }, { foe: 'westsword', at: 'f', dir: 1 }, { foe: 'westbow', at: 'p', dir: 1 }, { foe: 'westbow', at: 'p', dir: 1 }, { foe: 'westpriest', at: 'm', dir: 1 }, { foe: 'westhalberd', at: 'c', dir: 1 },
    ],
    goals: [{ kind: 'reach', mark: 'x', who: 'ilse' }], goalText: 'Get Princess Ilse to the king’s stone at the far end of the causeway, where both armies can see her.', losses: [{ kind: 'dead', id: 'ilse' }], lossText: 'Princess Ilse must not fall.',
    deeds: [
      { id: 'corvin', text: 'Defeat Ser Corvin', ok: (b) => !!b.tally['dead:corvinhorse'], item: 'cordial' },
      { id: 'quick', text: 'Reach the stone by round 11', ok: (b) => b.round <= 11, gold: 500 },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'salts' },
    ],
    beats: [
      { id: 'seen', when: { round: 2 }, say: [{ who: 'ilse', text: 'They have to see my face. I’m not wearing a helmet, and nobody is going to argue with me about it.' }] },
      { id: 'more', when: { round: 3 }, come: [{ foe: 'westrider', at: 'q', dir: 1 }, { foe: 'westrider', at: 'q', dir: 1 }] },
      { id: 'who', when: { near: 'corvinhorse', tiles: 3, who: 'ilse' }, say: [{ who: 'corvin', text: 'Turn back, my lady. I don’t know who you are, but you’re brave, and I’d hate to be the one who hurt you.' }, { who: 'ilse', text: 'You taught me to skip stones, Ser Corvin. You let me win.' }, { who: 'corvin', mood: 'sad', text: '...I do always let them win.' }] },
      { id: 'late', when: { round: 6 }, come: [{ foe: 'westrider', at: 'q', dir: 1 }, { foe: 'hound', at: 'q', dir: 1 }] },
    ],
    gold: 700,
  },
  // ------------------------------------------------------------------ off the road
  {
    id: 'stag', name: 'The White Stag', chapter: 3, level: 13, mood: 'forest', music: 'order', max: 6, must: ['petra'], dir: 0,
    map: {
      t: [
        'PPPPTPP.PPTPPPPPPP',
        'PP..T....,..T..PPP',
        'P...B....,....B..P',
        'T..,,,,..,,,,,...P',
        '..,,..S..,..,,,..T',
        '.,,.T...,,....,,..',
        ',,....~~,~~..T.,,,',
        '...R.~~ww~~....,..',
        '.T...~wwww~..B....',
        '....,,~ww~,,....T.',
        'P.B.,,,~~,,,...S.P',
        'P....,,,,,,,..B..P',
        'PPT...,,,,,...PTPP',
        'PPPP..,,,,,.PPPPPP',
      ],
      z: [
        '666666666666666666', '665555555555555666', '655555555555555556', '544444444444444445', '444444444444444444', '433333333333333334', '333333..3..3333333', '33333......3333333', '33333......3333333', '333333....33333333', '3333333..333333333', '333333333333333333', '333333333333333333', '333333333333333333',
      ],
      m: [
        '..................', '.........s........', '..................', '...w.........w....', '..................', '..................', 'r................r', 'r................r', '..................', '..................', '..................', '......ddddd.......', '......ddddd.......', '..................',
      ],
    },
    foes: [{ foe: 'stag', at: 's', id: 'stag' }, { foe: 'wolf', at: 'w' }, { foe: 'wolf', at: 'w' }, { foe: 'alpha', at: [9, 4], lv: -1 }],
    goals: [{ kind: 'kill', id: 'stag' }], goalText: 'Wear the stag down to a quarter of its health. Nobody wants to kill it.',
    deeds: [
      { id: 'first', text: 'Petra gets right beside the stag', ok: (b) => b.flags.includes('touch'), item: 'cordial' },
      { id: 'quick', text: 'Win by round 9', ok: (b) => b.round <= 9, gold: 350 },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'draught' },
    ],
    beats: [
      { id: 'miss', when: { round: 2 }, say: [{ who: 'petra', needs: ['petra'], text: 'I had it. I had it dead to rights, and the arrow went through the place where it was standing. I don’t miss. I’ve never been so annoyed in my life.' }] },
      { id: 'touch', when: { near: 'stag', tiles: 1, who: 'petra' }, say: [{ who: 'petra', text: 'Easy. Easy, your majesty. ...It’s warm. I didn’t think it’d be warm.' }] },
      { id: 'more', when: { round: 5 }, come: [{ foe: 'wolf', at: 'r', dir: 1 }, { foe: 'wolf', at: 'r', dir: 3 }] },
      { id: 'kneel', when: { hp: 'stag', below: 0.25 }, win: true },
    ],
    gold: 300, items: ['antler'],
  },
  {
    id: 'roofs', name: 'The Rooftops of Stagmere', chapter: 3, level: 14, mood: 'night', music: 'tension', max: 6, must: ['tibb'], dir: 1,
    map: {
      t: [
        'rrrrr=rrrrr==rrrrrrr',
        'rrrrr=rrrrr==rrrrrrr',
        'rrrrr_rrrrr__rrrrrrr',
        'rrrrr=rrrrr==rrrrrrr',
        'rrrrr=rrrrr==rrrrrrr',
        '=_===L=======_=_=L==',
        '=_====L======_=_====',
        'rrrr==rrrrrrr=rrrrrr',
        'rrrr__rrrrrrr=rrrrrr',
        'rrrr==rrrrrrr_rrrrrr',
        'rrrr==rrrrrrr=rrrrrr',
        'rrrr__rrrrrrr_rrrrrr',
        '====_========_==c=b=',
        '====_===L===========',
      ],
      z: [
        '77777188888119999999', '77777188888119999999', '77777788888999999999', '77777188888119999999', '77777188888119999999', '17111111111111181111', '16111111111111181111', '66661177777771777777', '66666677777771777777', '66661177777777777777', '66661177777771777777', '66665377777775777777', '11113111111113111111', '11111111111111111111',
      ],
      m: [
        '..................xx', '..................xx', '.................x..', '.......o........o...', '....................', '....................', '....................', '....................', 'ddd.................', 'dddd.....jo.........', 'ddd............o....', '....................', '....................', '......r.........r...',
      ],
    },
    foes: [
      { foe: 'jackdaw', at: 'j', id: 'jackdaw', dir: 1 }, { foe: 'roofer', at: [6, 8], dir: 3 }, { foe: 'roofer', at: [6, 10], dir: 3 }, { foe: 'rooferbow', at: 'o', dir: 3 }, { foe: 'rooferbow', at: 'o', dir: 3 }, { foe: 'roofer', at: 'o', dir: 3 }, { foe: 'rooferbow', at: 'o', dir: 3 }, { foe: 'roofer', at: [8, 8], dir: 3 },
    ],
    prey: '@x',
    goals: [{ kind: 'kill', id: 'jackdaw' }], goalText: 'Catch Jackdaw before she gets over the last roof.', losses: [{ kind: 'reach', mark: 'x' }], lossText: 'If Jackdaw ends a turn on the far corner of the last roof, she is gone.',
    deeds: [
      { id: 'tibb', text: 'Tibb is the one who catches her', ok: (b) => !!b.tally['dead:jackdaw:tibb'], item: 'cordial' },
      { id: 'quick', text: 'Win by round 6', ok: (b) => b.round <= 6, gold: 400 },
      { id: 'whole', text: 'Nobody in the company falls', ok: (b) => !b.tally.lost, item: 'draught' },
    ],
    beats: [
      { id: 'run', when: { round: 2 }, say: [{ who: 'jackdaw', mood: 'happy', text: 'Is that all of you? I had more people than this chasing me at my own birthday!' }] },
      { id: 'close', when: { near: 'jackdaw', tiles: 2, who: 'tibb' }, say: [{ who: 'tibb', mood: 'angry', text: 'Give it back! It isn’t even worth anything!' }, { who: 'jackdaw', text: 'Then why are you on a roof, little magpie?' }] },
    ],
    gold: 380,
  },
];
