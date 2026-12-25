/** Everyone the company fights. Stats at level 1 and per level, like the classes; `level` is set by the battle. */
import type { AiKind, Elem, WeaponKind } from '../rules/types';
import type { Grown } from './classes';

export interface Phase {
  /** starts when health falls to this share */
  below: number;
  /** said on screen: what it does, never how to beat it */
  text: string;
  skills?: string[];
  perks?: string[];
  /** drops these perks */
  sheds?: string[];
  reaction?: string;
  atk?: number;
  spd?: number;
  move?: number;
  ai?: AiKind;
  /** changes how it is drawn */
  look?: string;
  /** brings these along, at the mark */
  calls?: { foe: string; n: number; mark: string; level?: number };
}
export interface Foe {
  id: string;
  name: string;
  look: string;
  portrait?: string;
  weapon: WeaponKind;
  reach?: [number, number];
  hp: Grown;
  mp?: number;
  atk: Grown;
  mag?: Grown;
  def: Grown;
  res: Grown;
  spd: number;
  move: number;
  jump: number;
  eva: number;
  skills: string[];
  perks?: string[];
  reaction?: string;
  ai: AiKind;
  boss?: boolean;
  heavy?: boolean;
  thing?: boolean;
  aff?: Partial<Record<Elem, number>>;
  gold?: number;
  drop?: string;
  phases?: Phase[];
  /** a line or two for the card */
  desc: string;
}

const f = (o: Partial<Foe> & Pick<Foe, 'id' | 'name' | 'look' | 'weapon' | 'desc'>): Foe => ({ hp: [28, 3.6], mp: 12, atk: [9, 1], mag: [4, 0.4], def: [6, 0.7], res: [4, 0.5], spd: 9.5, move: 4, jump: 2, eva: 6, skills: [], ai: 'bold', gold: 14, ...o });

const LIST: Foe[] = [
  // ------------------------------------------------------------------ the west road: dodgers, deserters, the Regent's men
  f({ id: 'dodger', name: 'Toll Dodger', look: 'dodger', weapon: 'dagger', hp: [24, 3.2], spd: 10, eva: 10, desc: 'Would rather fight than pay. That says something about the toll, or about them.' }),
  f({ id: 'dodgerbow', name: 'Dodger Archer', look: 'dodgerbow', weapon: 'bow', hp: [21, 2.8], atk: [9, 0.95], def: [4, 0.5], jump: 3, eva: 10, ai: 'archer', desc: 'Stands on things and shoots.' }),
  f({ id: 'dodgerboss', name: 'Harl Two-Coats', look: 'harl', weapon: 'axe', hp: [40, 4], atk: [11, 1.1], def: [7, 0.8], skills: ['f_cleave', 'f_rally'], gold: 60, desc: 'Wears a western coat over an eastern one, and hopes nobody asks.' }),
  f({ id: 'deserter', name: 'Deserter', look: 'deserter', weapon: 'sword', hp: [29, 3.8], atk: [9.5, 1.05], desc: 'Left the war, kept the sword.' }),
  f({ id: 'deserterbow', name: 'Deserter Bowman', look: 'deserterbow', weapon: 'bow', hp: [23, 3], atk: [9, 1], def: [4, 0.55], ai: 'archer', jump: 3, skills: ['f_firearrow'], desc: 'Carries a pot of coals, which is a worry in a wheat field.' }),
  f({ id: 'torcher', name: 'Torcher', look: 'torcher', weapon: 'staff', hp: [24, 3], atk: [7, 0.8], mag: [10, 1.05], def: [4, 0.5], res: [6, 0.7], spd: 9, skills: ['ember', 'f_oil'], ai: 'archer', aff: { fire: 0.5 }, gold: 20, desc: 'Burns things for money. Would do it for less.' }),
  f({ id: 'bruiser', name: 'Bruiser', look: 'bruiser', weapon: 'hammer', hp: [40, 4.8], atk: [11, 1.15], def: [8, 0.85], res: [3, 0.4], spd: 8, move: 3, skills: ['f_shove'], eva: 0, gold: 24, desc: 'Slow. It has never once been a problem for him.' }),
  f({ id: 'westsword', name: 'Western Regular', look: 'westsword', weapon: 'sword', hp: [32, 4], atk: [10, 1.05], def: [8, 0.85], skills: ['f_shieldup'], gold: 20, desc: 'Paid on the first of the month. Mostly.' }),
  f({ id: 'westspear', name: 'Western Pikeman', look: 'westspear', weapon: 'spear', reach: [1, 2], hp: [32, 4], atk: [10, 1.1], def: [8, 0.8], spd: 9, skills: ['f_charge'], gold: 20, desc: 'Reaches over his friends to get at yours.' }),
  f({ id: 'westbow', name: 'Western Crossbow', look: 'westbow', weapon: 'bow', reach: [2, 4], hp: [25, 3.1], atk: [10.5, 1.1], def: [6, 0.6], spd: 8.5, ai: 'archer', skills: ['f_aimed'], gold: 20, desc: 'Takes a while to load, and then you know about it.' }),
  f({ id: 'westshield', name: 'Western Shieldbearer', look: 'westshield', weapon: 'sword', hp: [34, 4.4], atk: [9, 0.95], def: [9, 0.95], res: [5, 0.5], spd: 8, move: 3, eva: 0, perks: ['shieldfront', 'cover'], skills: ['f_shove'], ai: 'bold', gold: 26, desc: 'A door with a man behind it.' }),
  f({ id: 'westpriest', name: 'Field Surgeon', look: 'westpriest', weapon: 'staff', hp: [24, 3], atk: [6, 0.7], mag: [9, 0.95], def: [5, 0.5], res: [8, 0.8], skills: ['f_mend'], ai: 'healer', gold: 24, drop: 'salve', desc: 'Not here to fight. Very much in the way.' }),
  f({ id: 'corvin', name: 'Ser Corvin Hale', look: 'corvin', portrait: 'corvin', weapon: 'sword', hp: [70, 7], mp: 40, atk: [12, 1.15], def: [11, 1], res: [7, 0.7], spd: 9.5, move: 4, eva: 0, perks: ['shieldfront', 'steady'], reaction: 'counter', skills: ['f_charge', 'f_cleave', 'f_shieldup'], ai: 'bold', boss: true, gold: 180, drop: 'waxseal',
    phases: [{ below: 0.45, text: 'Ser Corvin throws his shield aside and takes his sword in both hands.', sheds: ['shieldfront'], perks: ['bloodrush'], skills: ['whirl', 'f_charge', 'oldcut'], atk: 1.2, spd: 1.25, look: 'corvin2' }], desc: 'The Regent’s right hand. Behind that shield he has not been touched in eleven years.' }),

  // ------------------------------------------------------------------ the east
  f({ id: 'eastscout', name: 'Eastern Scout', look: 'eastscout', weapon: 'dagger', hp: [26, 3.4], atk: [9.5, 1.05], def: [5, 0.6], spd: 11, move: 5, jump: 3, eva: 14, perks: ['surefoot'], skills: ['f_poison'], gold: 18, desc: 'Knows the marsh better than you do.' }),
  f({ id: 'eastbow', name: 'Eastern Longbow', look: 'eastbow', weapon: 'bow', reach: [2, 6], hp: [24, 3], atk: [9.5, 1.05], def: [4, 0.5], res: [5, 0.6], jump: 3, ai: 'archer', skills: ['f_firearrow'], gold: 20, desc: 'Six feet of yew, and a very long memory.' }),
  f({ id: 'eastsword', name: 'Eastern Guard', look: 'eastsword', weapon: 'sword', hp: [31, 4], atk: [10, 1.1], def: [7, 0.8], res: [6, 0.6], spd: 10, reaction: 'counter', gold: 20, desc: 'Swears by a princess half the kingdom says isn’t there.' }),
  f({ id: 'eastlance', name: 'Eastern Lancer', look: 'eastlance', weapon: 'spear', reach: [1, 2], hp: [32, 4], atk: [11, 1.15], def: [7, 0.8], res: [5, 0.5], jump: 5, skills: ['f_charge', 'vault'], gold: 24, desc: 'Sees a wall and thinks of it as a step.' }),
  f({ id: 'eastwitch', name: 'Reed Witch', look: 'eastwitch', weapon: 'rod', hp: [22, 2.8], mp: 24, atk: [5, 0.5], mag: [10, 1.1], def: [4, 0.45], res: [8, 0.85], ai: 'archer', skills: ['spark', 'frost'], gold: 26, drop: 'tonic', desc: 'Prefers it when you stand in the water.' }),
  f({ id: 'averilfoe', name: 'Averil Rook', look: 'averil', portrait: 'averil', weapon: 'spear', reach: [1, 2], hp: [74, 6], mp: 40, atk: [12, 1.15], def: [9, 0.9], res: [6, 0.6], spd: 11, move: 5, jump: 6, eva: 10, skills: ['thrust', 'vault', 'brace'], reaction: 'counter', boss: true, gold: 0, desc: 'A knight of the east, with orders she keeps rereading.' }),

  f({ id: 'constable', name: 'Constable Brill', look: 'constable', portrait: 'constable', weapon: 'spear', reach: [1, 2], hp: [70, 6], mp: 40, atk: [11, 1.05], def: [10, 0.95], res: [5, 0.5], spd: 8.5, move: 3, eva: 0, ai: 'guard', boss: true, perks: ['steady', 'cover'], skills: ['f_net', 'f_shieldup', 'f_charge'], gold: 80, desc: 'Has kept the peace in Hollin Ford for thirty years, mostly by standing in doorways.' }),
  f({ id: 'marrow', name: 'Old Marrow', look: 'marrow', portrait: 'marrow', weapon: 'staff', reach: [1, 1], hp: [130, 10], mp: 99, atk: [7, 0.7], mag: [12, 1.15], def: [7, 0.7], res: [12, 1.1], spd: 10, move: 3, jump: 3, eva: 10, ai: 'archer', boss: true, perks: ['mend', 'fireproof'], skills: ['thornwall', 'bonfire', 'wither', 'frost'], reaction: 'thorns', gold: 0,
    phases: [{ below: 0.5, text: 'Old Marrow stamps her foot, and the trees lean in to listen.', skills: ['bonfire', 'wither', 'gale', 'thornwall'], perks: ['quickcast'] }], desc: 'A hedge witch of the old kind. Slaps bears.' }),

  // ------------------------------------------------------------------ the marsh and the wood
  f({ id: 'wolf', name: 'Marsh Wolf', look: 'mon:wolf', weapon: 'claw', hp: [24, 3.4], atk: [9.5, 1.1], def: [4, 0.6], spd: 11.5, move: 6, jump: 3, eva: 12, perks: ['packhunter', 'surefoot'], skills: ['f_bite'], gold: 8, desc: 'Comes at you from two sides, because that has always worked.' }),
  f({ id: 'alpha', name: 'Old Grey', look: 'mon:alpha', weapon: 'claw', hp: [46, 5], atk: [11, 1.15], def: [6, 0.8], spd: 11, move: 6, jump: 3, eva: 8, perks: ['packhunter', 'surefoot'], skills: ['f_howl', 'f_bite'], gold: 40, desc: 'The others look at him before they do anything.' }),
  f({ id: 'boar', name: 'Thornback Boar', look: 'mon:boar', weapon: 'claw', hp: [40, 5], atk: [11, 1.2], def: [7, 0.8], res: [3, 0.4], spd: 8.5, move: 5, perks: ['charge'], skills: ['f_charge'], eva: 0, gold: 12, desc: 'Runs in a straight line. The trick is not being on it.' }),
  f({ id: 'poacher', name: 'Poacher', look: 'poacher', weapon: 'bow', hp: [26, 3.2], atk: [10, 1.05], def: [5, 0.55], jump: 4, eva: 14, ai: 'archer', skills: ['pin', 'f_poison'], perks: ['surefoot'], gold: 18, desc: 'Used to work with Petra. Thinks she owes him.' }),
  f({ id: 'bettfoe', name: 'Bett Crake', look: 'bett', portrait: 'bett', weapon: 'axe', hp: [92, 7], mp: 30, atk: [13, 1.2], def: [7, 0.75], spd: 10, move: 5, jump: 4, skills: ['hew', 'whirl', 'roar'], reaction: 'counter', boss: true, gold: 0,
    phases: [{ below: 0.5, text: 'Bett spits on her hands and rolls up what is left of her sleeves.', skills: ['whirl', 'hew', 'leapchop', 'roar'], perks: ['bloodrush'], spd: 1.2 }], desc: 'Runs the wood, and everything that goes missing in it.' }),

  // ------------------------------------------------------------------ out of the river
  f({ id: 'sallowling', name: 'Sallowling', look: 'mon:sallow', weapon: 'claw', hp: [26, 3.4], atk: [8, 0.9], mag: [9, 1], def: [5, 0.6], res: [6, 0.6], spd: 8.5, move: 4, eva: 0, perks: ['swim', 'surefoot'], skills: ['f_grasp'], aff: { light: 1.5, dark: 0.5, ice: 0.7 }, gold: 0, desc: 'Pale, cold and wet. It seems to be looking for someone.' }),
  f({ id: 'sallowtall', name: 'Tall Sallowling', look: 'mon:sallowtall', weapon: 'claw', reach: [1, 2], hp: [38, 4.6], atk: [10, 1.05], mag: [10, 1.05], def: [6, 0.7], res: [7, 0.7], spd: 8, move: 3, eva: 0, perks: ['swim'], skills: ['f_drag', 'f_grasp'], aff: { light: 1.5, dark: 0.5, ice: 0.7 }, gold: 0, desc: 'Its arms are the wrong length. It holds them out anyway.' }),
  f({ id: 'sallowchild', name: 'Small Sallowling', look: 'mon:sallowsmall', weapon: 'claw', hp: [16, 2.2], atk: [7, 0.8], mag: [8, 0.9], def: [3, 0.4], res: [5, 0.5], spd: 11, move: 5, eva: 15, perks: ['swim'], skills: ['f_forget'], ai: 'archer', aff: { light: 1.5, dark: 0.5 }, gold: 0, desc: 'Hums something. You almost know the tune.' }),
  f({ id: 'coat', name: 'The Man in the Coat', look: 'mon:coat', weapon: 'claw', reach: [1, 2], hp: [78, 7], mp: 60, atk: [11, 1.1], mag: [11, 1.1], def: [7, 0.8], res: [8, 0.8], spd: 9, move: 3, eva: 0, boss: true, heavy: true, perks: ['swim', 'rooted'], skills: ['f_drag', 'f_grasp', 'f_wail'], aff: { light: 1.3, dark: 0.5, ice: 0.7 }, gold: 60, drop: 'cellarkey',
    phases: [{ below: 0.55, text: 'The water rises, and more of them stand up out of it.', calls: { foe: 'sallowchild', n: 2, mark: 'r' } }], desc: 'It has buttoned its coat wrong. It keeps trying to fix it.' }),

  // ------------------------------------------------------------------ the Order of the Span
  f({ id: 'orderguard', name: 'Spanwarden', look: 'orderguard', weapon: 'hammer', hp: [36, 4.4], atk: [10.5, 1.1], def: [9, 0.95], res: [8, 0.8], spd: 8.5, move: 3, skills: ['f_shove', 'f_shieldup'], gold: 26, desc: 'The Order builds the bridges. These are the people who stand on them.' }),
  f({ id: 'orderchain', name: 'Linkbearer', look: 'orderchain', weapon: 'hammer', hp: [31, 4], atk: [10, 1.1], def: [7, 0.8], res: [7, 0.7], skills: ['f_chain', 'f_net'], gold: 28, desc: 'Swings a length of bridge chain, and does not let go of the other end.' }),
  f({ id: 'orderchoir', name: 'Cantor', look: 'orderchoir', weapon: 'staff', hp: [25, 3.1], mp: 30, atk: [6, 0.6], mag: [10, 1.05], def: [5, 0.55], res: [10, 1], ai: 'archer', skills: ['f_smite', 'f_hymn', 'f_hush'], gold: 30, drop: 'tonic', desc: 'Sings the river to sleep every evening. It works on people too.' }),
  f({ id: 'ordermend', name: 'Almsbrother', look: 'ordermend', weapon: 'staff', hp: [27, 3.3], mp: 30, atk: [6, 0.6], mag: [9, 0.95], def: [6, 0.6], res: [10, 1], ai: 'healer', skills: ['f_mend', 'bless'], gold: 28, drop: 'salts', desc: 'Oswin used to be one. He doesn’t like fighting them.' }),
  f({ id: 'sapper', name: 'Order Sapper', look: 'sapper', weapon: 'dagger', hp: [27, 3.4], atk: [9, 1], def: [6, 0.65], res: [6, 0.6], spd: 9.5, move: 4, jump: 3, ai: 'goal', skills: [], perks: ['fireproof'], gold: 30, drop: 'firepot', desc: 'Knows exactly which stone to take out.' }),
  f({ id: 'prior', name: 'Prior Wendel', look: 'prior', portrait: 'prior', weapon: 'staff', hp: [170, 12], mp: 80, atk: [8, 0.8], mag: [12, 1.15], def: [8, 0.85], res: [12, 1.1], spd: 9.5, move: 3, eva: 5, boss: true, skills: ['f_smite', 'f_hush', 'f_hymn'], perks: ['clearhead'], reaction: 'chill', gold: 220, drop: 'orderkey',
    phases: [{ below: 0.6, text: 'The Prior closes his book, and the shelves start to move.', skills: ['f_smite', 'thornwall', 'f_wail'], calls: { foe: 'orderguard', n: 2, mark: 'r' } }], desc: 'Keeps the shelves in order. Will not say what is on them.' }),
  f({ id: 'heron', name: 'The Heron', look: 'heron', portrait: 'heron', weapon: 'sword', hp: [260, 15], mp: 80, atk: [14, 1.25], mag: [8, 0.8], def: [9, 0.9], res: [9, 0.9], spd: 13, move: 6, jump: 8, eva: 20, boss: true, skills: ['settle', 'vault', 'dust'], reaction: 'slip', perks: ['steady', 'clearhead'], gold: 0, desc: 'Captain of the eastern vanguard. Nobody has seen her face.' }),
  f({ id: 'ottoline', name: 'Dame Ottoline Vry', look: 'ottoline', portrait: 'ottoline', weapon: 'hammer', reach: [1, 2], hp: [230, 16], mp: 99, atk: [12, 1.15], mag: [11, 1.05], def: [10, 1], res: [10, 1], spd: 9, move: 4, jump: 3, eva: 0, boss: true, heavy: true, skills: ['f_cleave', 'f_smite', 'f_toll'], perks: ['rooted'], gold: 300, drop: 'bellclapper',
    phases: [
      { below: 0.66, text: 'She strikes the bell once. Everyone on her side is suddenly quicker on their feet.', skills: ['f_cleave', 'f_toll', 'f_peal'] },
      { below: 0.33, text: 'She strikes the bell twice, and hangs her cloak on the rail.', skills: ['whirl', 'f_toll', 'f_smite'], atk: 1.15, spd: 1.25, perks: ['bloodrush'], look: 'ottoline2' },
    ], desc: 'Rings the hours for the Order. Wears four rings on one hand, and doesn’t remember why.' }),

  // ------------------------------------------------------------------ Stagmere, and what comes for it
  f({ id: 'westrider', name: 'Western Outrider', look: 'mon:westrider', weapon: 'spear', hp: [36, 4.4], atk: [10.5, 1.1], def: [7, 0.8], res: [4, 0.5], spd: 11, move: 7, jump: 2, eva: 5, perks: ['charge'], skills: ['f_ridedown'], gold: 30, desc: 'Needs room to be dangerous. Always finds some.' }),
  f({ id: 'eastrider', name: 'Eastern Outrider', look: 'mon:eastrider', weapon: 'spear', hp: [36, 4.4], atk: [10.5, 1.1], def: [7, 0.8], res: [5, 0.6], spd: 11, move: 7, jump: 2, eva: 5, perks: ['charge'], skills: ['f_ridedown'], gold: 30, desc: 'The horse is called Button. She would like that to stay between you.' }),
  f({ id: 'westhalberd', name: 'Western Halberdier', look: 'westhalberd', weapon: 'spear', reach: [1, 2], hp: [40, 5], atk: [11, 1.15], def: [10, 1], res: [5, 0.6], spd: 8.5, move: 3, skills: ['f_cleave', 'f_charge'], gold: 34, desc: 'The halberd is regulation. The scowl is his own.' }),
  f({ id: 'hound', name: 'War Dog', look: 'mon:hound', weapon: 'claw', hp: [25, 3.4], atk: [9.5, 1.05], def: [4, 0.6], spd: 12.5, move: 7, jump: 3, eva: 15, perks: ['packhunter', 'surefoot'], skills: ['f_bite'], gold: 10, desc: 'Answers to Biscuit. Not to you.' }),
  f({ id: 'eastknight', name: 'Knight of the Stag', look: 'eastknight', weapon: 'sword', hp: [38, 4.8], atk: [10.5, 1.1], def: [10, 1], res: [6, 0.6], spd: 9, move: 4, eva: 5, perks: ['bulwark'], reaction: 'counter', skills: ['f_blunt', 'f_shieldup'], gold: 34, desc: 'Took an oath in front of the whole town, and remembers most of the words.' }),
  f({ id: 'lister', name: 'Knight of the Lists', look: 'eastlance', weapon: 'spear', reach: [1, 2], hp: [36, 4.4], atk: [10.5, 1.1], def: [8, 0.9], res: [5, 0.6], spd: 10, jump: 4, skills: ['f_blunt', 'f_charge'], gold: 34, desc: 'Here to win a ribbon for his sister.' }),
  f({ id: 'quiet', name: 'Quiet Brother', look: 'quiet', weapon: 'dagger', hp: [28, 3.6], atk: [10, 1.1], def: [5, 0.6], res: [8, 0.8], spd: 12, move: 5, jump: 6, eva: 20, perks: ['surefoot'], skills: ['f_hushknife', 'f_dropin'], gold: 40, desc: 'The Order says it has nobody like him. That is more or less his job.' }),
  f({ id: 'plainknight', name: 'Knight of the Plain Shield', look: 'plainknight', portrait: 'plainknight', weapon: 'sword', hp: [260, 17], mp: 99, atk: [12, 1.15], def: [10, 1], res: [8, 0.8], spd: 11, move: 5, jump: 3, eva: 5, boss: true, perks: ['steady', 'clearhead'], skills: ['f_plaincut', 'f_cleave', 'f_smokebomb'], reaction: 'decoy', gold: 260, drop: 'blankshield', ai: 'goal',
    phases: [{ below: 0.5, text: 'He turns the plain shield around. There is nothing on the back of it either.', skills: ['f_plaincut', 'f_dropin', 'whirl'], atk: 1.12, spd: 1.15, calls: { foe: 'quiet', n: 2, mark: 'r' } }], desc: 'No crest, no colors, no name. The herald asked him twice.' }),
  f({ id: 'pony', name: 'The Girl on the Pony', look: 'mon:pony', weapon: 'claw', reach: [1, 1], hp: [400, 26], mp: 99, atk: [9, 0.9], mag: [11, 1.1], def: [7, 0.8], res: [9, 0.9], spd: 12, move: 7, jump: 4, eva: 15, boss: true, perks: ['swim', 'surefoot', 'slipby'], skills: ['f_comealong', 'f_lullaby', 'f_puddle'], reaction: 'slip', aff: { light: 1.3, dark: 0.5, ice: 0.5 }, ai: 'goal', gold: 0, drop: 'ponybell',
    phases: [
      { below: 0.66, text: 'She hums louder, and somebody under the water hums with her.', calls: { foe: 'sallowchild', n: 2, mark: 'r' } },
      { below: 0.33, text: 'The pony stamps, and the river comes up another step to listen.', calls: { foe: 'sallowtall', n: 2, mark: 'r' }, spd: 1.15 },
    ], desc: 'About seven years old. She has learned one tune and wants to play it for somebody.' }),
  f({ id: 'crane', name: 'Master Tobit Crane', look: 'crane', portrait: 'crane', weapon: 'hammer', hp: [270, 17], mp: 99, atk: [12.5, 1.2], mag: [8, 0.8], def: [10, 1], res: [8, 0.8], spd: 9, move: 3, jump: 2, eva: 0, boss: true, heavy: true, perks: ['mason', 'rooted'], skills: ['f_masonry', 'f_keystone', 'f_cleave'], gold: 280, drop: 'plumbline',
    phases: [{ below: 0.5, text: 'Master Crane takes off his gloves. “Now I’m going to have to do it properly.”', skills: ['f_masonry', 'f_keystone', 'quake', 'anvil'], atk: 1.1, spd: 1.2, calls: { foe: 'orderguard', n: 2, mark: 'r' } }], desc: 'Has mended every bridge on the river. He knows how they go up, so he knows how they come down.' }),
  f({ id: 'thorne', name: 'Lord Marshal Thorne', look: 'thorne', portrait: 'thorne', weapon: 'spear', reach: [1, 2], hp: [240, 15], mp: 99, atk: [9.5, 0.85], def: [9, 0.9], res: [8, 0.8], spd: 9.5, move: 4, jump: 4, eva: 0, boss: true, perks: ['steady', 'clearhead'], skills: ['f_marshal', 'f_lesson', 'brace'], gold: 0, desc: 'Commands the armies of the east. Taught half of them himself, and one of them how to tie her shoes.' }),
  f({ id: 'corvinhorse', name: 'Ser Corvin Hale', look: 'mon:corvin', portrait: 'corvin', weapon: 'spear', reach: [1, 2], hp: [190, 13], mp: 99, atk: [12, 1.15], def: [10, 1], res: [7, 0.8], spd: 11, move: 7, jump: 2, eva: 5, boss: true, perks: ['steady'], skills: ['f_ridedown', 'f_lancecharge'], gold: 300, drop: 'stagribbon',
    phases: [{ below: 0.4, text: 'Ser Corvin gets down from his horse, sends it away with a pat, and draws his sword.', look: 'corvin2', skills: ['whirl', 'oldcut', 'f_cleave'], perks: ['bloodrush'], reaction: 'counter', atk: 1.15, move: -3 }], desc: 'The Regent’s right hand. He has bought a bigger shield, and a horse to carry it.' }),
  f({ id: 'stag', name: 'The White Stag', look: 'mon:stag', weapon: 'claw', hp: [380, 25], mp: 99, atk: [12, 1.15], mag: [8, 0.8], def: [8, 0.9], res: [8, 0.8], spd: 12, move: 7, jump: 8, eva: 5, boss: true, perks: ['farproof', 'surefoot'], skills: ['f_gore', 'f_bound'], gold: 0,
    phases: [{ below: 0.6, text: 'The stag calls once, and the wood answers from both sides.', skills: ['f_gore', 'f_bound', 'f_moss'], calls: { foe: 'boar', n: 2, mark: 'r' } }], desc: 'On every flag in the east. Nobody who sewed one ever saw it.' }),
  f({ id: 'jackdaw', name: 'Jackdaw', look: 'jackdaw', portrait: 'jackdaw', weapon: 'dagger', hp: [190, 13], mp: 99, atk: [11, 1.1], def: [6, 0.7], res: [7, 0.7], spd: 12.5, move: 4, jump: 6, eva: 25, boss: true, ai: 'goal', perks: ['slipby', 'surefoot'], skills: ['f_smokebomb', 'gut', 'sidestep'], reaction: 'slip', gold: 160, drop: 'jackdawglass', desc: 'Steals from thieves, on principle.' }),
  f({ id: 'roofer', name: 'Rooftop Runner', look: 'dodger', weapon: 'dagger', hp: [26, 3.4], atk: [10, 1.05], def: [5, 0.6], res: [5, 0.5], spd: 11.5, move: 5, jump: 5, eva: 18, perks: ['surefoot'], skills: ['f_poison', 'f_smokebomb'], gold: 26, desc: 'Paid by the chimney.' }),
  f({ id: 'rooferbow', name: 'Chimney Archer', look: 'dodgerbow', weapon: 'bow', hp: [24, 3], atk: [9.5, 1.05], def: [5, 0.5], res: [5, 0.5], spd: 10, jump: 5, eva: 14, ai: 'archer', perks: ['surefoot'], skills: ['pin'], gold: 26, desc: 'Has a favorite chimney. This is it.' }),

  // ------------------------------------------------------------------ home, and the Seventh Bridge
  f({ id: 'bull', name: 'The Pikes’ Bull', look: 'mon:bull', weapon: 'claw', hp: [120, 12], mp: 99, atk: [13, 1.25], def: [10, 1.1], res: [5, 0.6], spd: 9.5, move: 6, eva: 0, heavy: true, perks: ['charge', 'steady'], skills: ['f_bullrush'], gold: 0, desc: 'His name is Buttercup. He is asleep, and everybody would like him to stay that way.' }),
  f({ id: 'forager', name: 'Forage Sergeant', look: 'westhalberd', weapon: 'spear', reach: [1, 2], hp: [200, 15], mp: 99, atk: [12, 1.15], def: [10, 1], res: [6, 0.7], spd: 9, move: 4, eva: 0, boss: true, perks: ['steady'], skills: ['f_cleave', 'f_charge', 'f_rally'], gold: 200,
    phases: [{ below: 0.5, text: 'The Forage Sergeant crosses the farm off his list, and calls for the torches.', skills: ['f_cleave', 'f_charge', 'f_shove'], calls: { foe: 'torcher', n: 2, mark: 'r' }, spd: 1.15 }], desc: 'Has a list of farms. This one has already been ticked.' }),
  f({ id: 'drowned', name: 'The Drowned Sergeant', look: 'mon:coat', weapon: 'claw', reach: [1, 2], hp: [190, 14], mp: 99, atk: [11.5, 1.1], mag: [11, 1.1], def: [8, 0.9], res: [8, 0.8], spd: 9.5, move: 4, eva: 0, boss: true, heavy: true, perks: ['swim', 'steady'], skills: ['f_drag', 'f_wail', 'f_cleave'], aff: { light: 1.3, dark: 0.5, ice: 0.7 }, gold: 200,
    phases: [{ below: 0.5, text: 'The Drowned Sergeant salutes. It is waiting for somebody to salute back.', skills: ['f_cleave', 'f_rally', 'f_wail'], atk: 1.1, spd: 1.15 }], desc: 'Still in uniform. Still waiting for the order to fall back.' }),
  f({ id: 'lampbrother', name: 'Lamp Brother', look: 'sapper', weapon: 'staff', hp: [28, 3.5], mp: 30, atk: [7, 0.8], mag: [10, 1.05], def: [6, 0.6], res: [8, 0.8], spd: 9.5, move: 4, jump: 3, ai: 'archer', perks: ['fireproof'], skills: ['ember', 'f_oil'], aff: { fire: 0.3 }, gold: 34, drop: 'firepot', desc: 'Lit the lamps on the bridge for ten years. He has been told to light something bigger.' }),
  f({ id: 'calla', name: 'Sister Calla', look: 'calla', portrait: 'calla', weapon: 'staff', hp: [300, 20], mp: 99, atk: [8, 0.8], mag: [11, 1.02], def: [8, 0.8], res: [11, 1], spd: 10, move: 4, jump: 3, eva: 5, boss: true, ai: 'archer', perks: ['fireproof', 'kindled', 'clearhead'], skills: ['f_spill', 'f_lightrow', 'ember'], aff: { fire: 0 }, gold: 340, drop: 'callalamp',
    phases: [
      { below: 0.6, text: 'Sister Calla opens her lamp and lets it burn on her bare hand.', skills: ['f_backdraft', 'f_spill', 'f_lightrow'], spd: 1.1 },
      { below: 0.3, text: 'Sister Calla begins to hum. Every flame in the field leans toward her.', skills: ['f_backdraft', 'hedgefire', 'f_lightrow'], perks: ['mend'], atk: 1.1 },
    ], desc: 'Keeps the lamps of all nine bridges. She walked out of a burning chapel once, and part of her stayed in it.' }),
  f({ id: 'powdercart', name: 'Powder Cart', look: 'thing:powder', weapon: 'claw', hp: [40, 3.6], mp: 0, atk: [0, 0], def: [6, 0.6], res: [4, 0.4], spd: 6.5, move: 3, jump: 2, eva: 0, heavy: true, ai: 'runner', perks: ['powder'], aff: { fire: 2 }, gold: 20, desc: 'Four kegs, one cloth and a lantern. Somebody should have thought about the lantern.' }),
  f({ id: 'kell', name: 'Master Sapper Kell', look: 'kell', portrait: 'kell', weapon: 'dagger', hp: [230, 16], mp: 99, atk: [11.5, 1.1], mag: [8, 0.8], def: [7, 0.8], res: [8, 0.8], spd: 11.5, move: 5, jump: 5, eva: 15, boss: true, ai: 'archer', perks: ['fireproof', 'surefoot', 'clearhead'], reaction: 'slip', skills: ['f_latecharge', 'f_shortfuse'], aff: { fire: 0.5 }, gold: 340, drop: 'shortfuse',
    phases: [{ below: 0.5, text: 'Kell empties the whole satchel out onto the stones, and looks delighted.', skills: ['f_latecharge', 'f_shortfuse', 'firecracker'], spd: 1.25 }], desc: 'Has no eyebrows, by profession. Cheerful about it.' }),
  f({ id: 'bridgekeg', name: 'Chained Keg', look: 'thing:keg', weapon: 'claw', hp: [60, 7], mp: 0, atk: [0, 0], def: [8, 0.7], res: [8, 0.7], spd: 0, move: 0, jump: 0, eva: 0, thing: true, heavy: true, ai: 'still', gold: 0, desc: 'Chained to the pier with a long fuse. Break the chain, and it rolls into the river.' }),
  f({ id: 'mott', name: 'Warden Mott', look: 'mott', portrait: 'mott', weapon: 'hammer', hp: [390, 24], mp: 99, atk: [12.5, 1.2], def: [10, 1], res: [6, 0.7], spd: 8.5, move: 3, eva: 0, boss: true, heavy: true, perks: ['rooted', 'cover'], skills: ['f_lockup', 'f_cleave', 'f_shieldup'], gold: 260, drop: 'diary',
    phases: [{ below: 0.5, text: 'Warden Mott throws his ring of keys down the drain. “Now nobody gets out.”', skills: ['f_lockup', 'whirl', 'f_cleave'], perks: ['bloodrush'], atk: 1.12, spd: 1.2 }], desc: 'Forty-one people in his jail, and he couldn’t tell you what any of them did.' }),
  f({ id: 'celldoor', name: 'Cell Door', look: 'thing:brace', weapon: 'claw', hp: [30, 4], mp: 0, atk: [0, 0], def: [6, 0.5], res: [4, 0.4], spd: 0, move: 0, jump: 0, eva: 0, thing: true, heavy: true, ai: 'still', gold: 0, desc: 'A heavy frame, bolted from the outside.' }),
  f({ id: 'passenger', name: 'The Last Passenger', look: 'mon:coat', weapon: 'claw', reach: [1, 2], hp: [380, 22], mp: 99, atk: [11, 1.1], mag: [11.5, 1.1], def: [8, 0.8], res: [9, 0.9], spd: 10, move: 5, eva: 0, boss: true, ai: 'bold', perks: ['swim', 'surefoot', 'thinair'], skills: ['f_lastcall', 'f_grasp', 'f_wail'], reaction: 'chill', aff: { light: 1.3, dark: 0.5, ice: 0.7 }, gold: 0, drop: 'secondcup',
    phases: [{ below: 0.5, text: 'The passenger takes off its hat. The water behind it stands up, too.', skills: ['f_lastcall', 'f_wail', 'f_forget'], calls: { foe: 'sallowtall', n: 2, mark: 'r' }, spd: 1.15 }], desc: 'Got into the boat on the wrong night. It would like to go home, and it isn’t particular about whose.' }),

  // ------------------------------------------------------------------ things that stand there and can be broken
  f({ id: 'brace', name: 'Bridge Brace', look: 'thing:brace', weapon: 'claw', hp: [66, 5], mp: 0, atk: [0, 0], def: [6, 0.4], res: [4, 0.4], spd: 0, move: 0, jump: 0, eva: 0, thing: true, heavy: true, ai: 'still', gold: 0, desc: 'Three hundred years old. It holds up more than it looks.' }),
  f({ id: 'ram', name: 'Siege Ram', look: 'thing:ram', weapon: 'hammer', hp: [80, 8], atk: [14, 1.3], def: [12, 1], res: [3, 0.3], spd: 6, move: 2, jump: 1, eva: 0, heavy: true, ai: 'goal', skills: ['ram'], perks: ['rooted', 'steady'], aff: { fire: 1.7 }, gold: 60, desc: 'Oak, wet hides and forty angry men. The hides are drying out.' }),
  f({ id: 'charge', name: 'Powder Keg', look: 'thing:keg', weapon: 'claw', hp: [10, 0], mp: 0, atk: [0, 0], def: [0, 0], res: [0, 0], spd: 0, move: 0, jump: 0, eva: 0, thing: true, heavy: true, ai: 'still', gold: 0, desc: 'Wedged in under the arch. The fuse is short.' }),
  f({ id: 'chapel', name: 'Winch', look: 'thing:winch', weapon: 'claw', hp: [120, 11], mp: 0, atk: [0, 0], def: [8, 0.8], res: [12, 1.3], spd: 0, move: 0, jump: 0, eva: 0, thing: true, heavy: true, ai: 'still', gold: 0, desc: 'Works one of the gates. It is old oak and iron, and magic does little to it.' }),

  // ------------------------------------------------------------------ people to keep safe
  f({ id: 'miller', name: 'Miller Agnes', look: 'miller', portrait: 'miller', weapon: 'staff', hp: [36, 3], atk: [5, 0.5], def: [8, 0.5], res: [5, 0.5], spd: 8, move: 3, ai: 'runner', desc: 'Has told them twice already that the mill isn’t for sale.' }),
  f({ id: 'millhand', name: 'Mill Hand', look: 'millhand', weapon: 'staff', hp: [28, 2.6], atk: [5, 0.5], def: [6, 0.4], res: [4, 0.4], spd: 8.5, move: 3, ai: 'runner', desc: 'Is sixteen, and would like to be seventeen.' }),
  f({ id: 'nell', name: 'Nell Pike', look: 'nell', portrait: 'nell', weapon: 'staff', hp: [120, 10], mp: 60, atk: [7, 0.7], mag: [9, 0.9], def: [8, 0.8], res: [7, 0.7], spd: 9, ai: 'post', skills: ['f_ladle'], desc: 'Has fed three armies and never been thanked by one.' }),
  f({ id: 'hob', name: 'Hob Pike', look: 'hob', portrait: 'hob', weapon: 'spear', reach: [1, 2], hp: [140, 12], atk: [10, 1.05], def: [9, 0.9], res: [6, 0.6], spd: 8.5, ai: 'post', reaction: 'counter', desc: 'Is holding the good pitchfork.' }),
  f({ id: 'wat', name: 'Wat Pike', look: 'wat', portrait: 'wat', weapon: 'staff', hp: [130, 11], atk: [9, 0.9], def: [8, 0.8], res: [6, 0.6], spd: 10, ai: 'post', desc: 'Seventeen. Has always wanted a brother.' }),
  f({ id: 'roderic', name: 'Regent Roderic', look: 'roderic', portrait: 'roderic', weapon: 'sword', hp: [130, 10], mp: 99, atk: [12, 1.15], def: [10, 1], res: [8, 0.8], spd: 10, eva: 5, heavy: true, ai: 'post', reaction: 'counter', skills: ['f_roadcut', 'f_shieldup'], desc: 'Rules the west until somebody tells him who else is supposed to.' }),
  f({ id: 'ann', name: 'Ann Fenn', look: 'ann', portrait: 'ann', weapon: 'staff', hp: [140, 11], atk: [0, 0], def: [8, 0.8], res: [8, 0.8], spd: 8, ai: 'still', desc: 'Sets out two cups every evening. She couldn’t tell you why.' }),
  f({ id: 'prisoner', name: 'Diarist', look: 'woman', weapon: 'staff', hp: [60, 5], atk: [5, 0.5], def: [8, 0.8], res: [6, 0.6], spd: 9.5, move: 4, ai: 'runner', desc: 'Kept a diary, and wouldn’t say that it was wrong.' }),
  f({ id: 'wagon', name: 'Toll Wagon', look: 'thing:wagon', weapon: 'claw', hp: [88, 6], mp: 0, atk: [0, 0], def: [8, 0.6], res: [6, 0.5], spd: 8.5, move: 3, jump: 1, eva: 0, heavy: true, thing: false, ai: 'runner', desc: 'A year of tolls, two barrels of salt fish and one friar.' }),
];
export const FOES: Record<string, Foe> = Object.fromEntries(LIST.map((e) => [e.id, e]));
