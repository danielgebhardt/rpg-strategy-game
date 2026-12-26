/** Everything a battle is made of. Plain data only: a battle must survive JSON, for saves and for striking out lines of the ledger. */

export type Side = 'hero' | 'foe' | 'guest';
/** 0 north (up the map, -y), 1 east (+x), 2 south (+y), 3 west (-x) */
export type Dir = 0 | 1 | 2 | 3;
export const STEP: readonly (readonly [number, number])[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];

export type Elem = 'fire' | 'ice' | 'bolt' | 'light' | 'dark';

export type StatusId =
  | 'poison' | 'slow' | 'haste' | 'stun' | 'pinned' | 'blind' | 'hush'
  | 'guard' | 'ward' | 'brave' | 'weak' | 'open' | 'regen' | 'taunt' | 'hidden' | 'doom';
export interface Status {
  id: StatusId;
  /** the unit's own turns left */
  turns: number;
  /** who put it there (taunt) */
  by?: string;
}

export interface Stats {
  mhp: number;
  mmp: number;
  atk: number;
  mag: number;
  def: number;
  res: number;
  spd: number;
  move: number;
  jump: number;
  /** percent, from the front */
  eva: number;
}

export type WeaponKind = 'sword' | 'axe' | 'spear' | 'bow' | 'dagger' | 'staff' | 'rod' | 'hammer' | 'claw';

export interface Unit extends Stats {
  id: string;
  name: string;
  side: Side;
  level: number;
  /** a class id for people, a foe id for everyone else */
  kind: string;
  /** how they are drawn */
  look: string;
  portrait?: string;
  x: number;
  y: number;
  dir: Dir;
  hp: number;
  mp: number;
  /** 0..; a turn comes at 100 */
  ct: number;
  weapon: WeaponKind;
  /** the plain attack's reach, from the weapon */
  reach: [number, number];
  /** skills they can use, besides the plain attack */
  skills: string[];
  reaction?: string;
  /** passives, gear rules and traits */
  perks: string[];
  st: Status[];
  /** how the computer plays them */
  ai?: AiKind;
  boss?: boolean;
  /** cannot be pushed */
  heavy?: boolean;
  /** not a fighter: the foes' prey, or a thing to be broken */
  thing?: boolean;
  /** takes this much of an element, 1 = all of it; negative heals */
  aff?: Partial<Record<Elem, number>>;
  /** XP and gold for beating them */
  worth?: { xp: number; gold: number; drop?: string };
  /** once a battle: reactions and rules that wear out */
  used?: string[];
  /** where a foe has got to with its own rules (boss phases and the like) */
  phase?: number;
  moved?: number;
  /** stays put until someone comes this near or it is hurt */
  asleep?: number;
  /** the share of their full health that foes' blows have taken since their last turn: foes look for somebody else then */
  piled?: number;
  /** the round they fell in */
  down?: number;
  /** how much an extra turn of theirs is worth to the computer, 1 = as anyone's */
  acts?: number;
  /** a boss: the skills it has used in this battle, which is all that its card tells of them */
  shown?: string[];
}

export type AiKind =
  /** goes for whoever is best to hit */
  | 'bold'
  /** keeps its distance, shoots */
  | 'archer'
  /** looks after its own side first */
  | 'healer'
  /** fights from where it stands and never walks */
  | 'post'
  /** holds its ground until someone is in reach */
  | 'guard'
  /** goes for the objective (a person, a thing or a tile) before anything else */
  | 'goal'
  /** makes for `Battle.flee` and leaves */
  | 'runner'
  /** never moves and never acts */
  | 'still';

export type Shape =
  | { kind: 'one' }
  /** a diamond of this radius */
  | { kind: 'area'; r: number }
  /** a straight line away from the caster */
  | { kind: 'line'; n: number }
  /** the target and the tiles left and right of it, seen from the caster */
  | { kind: 'wide' }
  /** everything beside the caster */
  | { kind: 'round'; r: number };

export interface Skill {
  id: string;
  name: string;
  desc: string;
  mp: number;
  range: [number, number];
  /** how far up or down it reaches, in height steps */
  vert?: number;
  shape: Shape;
  /** whom it may touch */
  on: 'foe' | 'ally' | 'any' | 'self' | 'tile' | 'fallen';
  kind: 'phys' | 'mag' | 'heal' | 'aid';
  /** 1 = a plain attack */
  power?: number;
  /** a set amount instead (things from the bag) */
  flat?: number;
  /** uses the weapon's reach */
  weapon?: boolean;
  elem?: Elem;
  /** percent, before evasion; missing = 100 */
  hit?: number;
  /** the target can't dodge it */
  sure?: boolean;
  give?: { id: StatusId; turns: number; chance?: number }[];
  /** takes bad statuses away */
  cure?: boolean;
  /** tiles the target is shoved away */
  push?: number;
  /** ... or pulled in */
  pull?: number;
  /** clock ticks between the order and the blow */
  wait?: number;
  /** moves the target's next turn: -25 = later */
  ct?: number;
  /** a share of the damage comes back as health */
  drain?: number;
  /** the caster jumps to the tile */
  leap?: boolean;
  /** each hit does the full amount again */
  hits?: number;
  /** rules coded by name in battle.ts */
  rule?: 'swap' | 'raise' | 'wall' | 'stone' | 'trap' | 'mpheal' | 'break' | 'mug' | 'fell' | 'debts';
  /** only with one of these in hand */
  needs?: WeaponKind[];
  /** what it looks like (view/spells.ts) */
  look?: string;
  /** an item: uses one from the bag */
  item?: string;
}

export type Terrain =
  | 'grass' | 'wheat' | 'dirt' | 'road' | 'stone' | 'sand' | 'mud' | 'planks' | 'floor' | 'roof' | 'snow' | 'rubble' | 'carpet'
  | 'shallow' | 'deep' | 'void';

/** Things that stand on a tile. */
export type Obj =
  | 'tree' | 'pine' | 'dead' | 'bush' | 'rock' | 'wall' | 'fence' | 'crate' | 'barrel' | 'oil' | 'pillar' | 'well' | 'cart' | 'hay' | 'stump' | 'lamp' | 'grave' | 'statue' | 'table' | 'reeds' | 'tent' | 'bell' | 'shelf' | 'post' | 'boat' | 'stall' | 'brace' | 'winch' | 'beacon' | 'house' | 'mill' | 'blaze' | 'ruin' | 'tea' | 'picture';

/** What is true of a tile for a while. */
export interface Tile {
  /** clock time it ends */
  until: number;
  /** `wall` is thorns, or stone if `stone`; `crack` is about to fall away */
  id: 'fire' | 'ice' | 'trap' | 'wall' | 'crack';
  stone?: boolean;
  by?: string;
  side?: Side;
  power?: number;
}

export interface Field {
  w: number;
  h: number;
  /** height of each tile, in steps (y * w + x) */
  z: number[];
  t: Terrain[];
  o: (Obj | null)[];
  /** marked places by letter, for scripts, goals and placing people */
  marks: Record<string, [number, number][]>;
  fx: Record<number, Tile>;
}

/** Something on its way: a slow spell, or a blow a boss is winding up. */
export interface Pending {
  id: string;
  by: string;
  skill: string;
  x: number;
  y: number;
  /** clock time it lands */
  at: number;
  /** follows a person instead of a tile */
  on?: string;
}

export type Goal =
  | { kind: 'rout' }
  | { kind: 'kill'; id: string }
  | { kind: 'survive'; rounds: number }
  | { kind: 'reach'; mark: string; who?: string; all?: boolean }
  | { kind: 'break'; ids: string[] }
  /** so many guests have got away */
  | { kind: 'saved'; n: number };
/** `grace`: how many rounds somebody may lie there before the battle is lost, so that a friend can bring them back */
export type Loss = { kind: 'dead'; id: string; grace?: number } | { kind: 'reach'; mark: string } | { kind: 'late'; rounds: number };

export interface Deed {
  id: string;
  text: string;
  gold?: number;
  item?: string;
}

export interface Battle {
  id: string;
  field: Field;
  units: Unit[];
  /** clock */
  now: number;
  /** turns taken, all told */
  turn: number;
  /** whose turn it is */
  active: string | null;
  /** what the active one has done */
  moved: boolean;
  acted: boolean;
  /** where they stood when the turn began, to take a move back */
  from: { x: number; y: number; dir: Dir } | null;
  pending: Pending[];
  goals: Goal[];
  losses: Loss[];
  /** story flags of this battle: scripts set and read them */
  flags: string[];
  /** counted for the deeds */
  tally: Record<string, number>;
  bag: Record<string, number>;
  rng: number;
  /** only in a copy to try things out in: every blow lands */
  sure?: boolean;
  over: null | 'won' | 'lost';
  /** where runners run to */
  flee?: string;
  /** what AI 'goal' foes are after: a unit id or @mark */
  prey?: string;
  /** strikes left */
  strikes: number;
  gold: number;
  drops: string[];
  /** XP earned so far, by unit */
  xp: Record<string, number>;
  /** water that comes and goes on the tiles marked `tide`: every so many rounds */
  tide?: { every: number; up: boolean };
  /** heroes who are near, and come in when the story says so */
  wings?: { id: string; x: number; y: number }[];
  /** ground that falls away: the tiles marked with each letter in turn, one letter a round from round `from` on */
  crumble?: { marks: string; from: number };
  /** the last round that has begun */
  round: number;
  /** for naming things that arrive */
  n: number;
}

export interface Hit {
  id: string;
  /** damage (positive) or healing (negative) */
  amount: number;
  chance: number;
  fell: boolean;
  /** what it does besides, in words */
  notes: string[];
  give: StatusId[];
  pushTo?: [number, number];
  /** what a shove ends against: someone's id, or 'wall' */
  into?: string;
  /** what comes on top: the river, a fall, running into something */
  also?: { how: string; amount: number }[];
  flank?: { by: string; amount: number }[];
}

export type Ev =
  | { t: 'turn'; id: string }
  | { t: 'walk'; id: string; path: [number, number][]; dir: Dir }
  | { t: 'use'; id: string; skill: string; x: number; y: number; dir: Dir; tiles: [number, number][] }
  | { t: 'follow'; id: string; on: string }
  | { t: 'counter'; id: string; on: string; name: string }
  | { t: 'cover'; id: string; on: string }
  | { t: 'dmg'; id: string; n: number; by?: string; how?: string; hp: number; side?: 'back' | 'side' }
  | { t: 'heal'; id: string; n: number; hp: number }
  | { t: 'mp'; id: string; n: number }
  | { t: 'miss'; id: string }
  /** somebody is turned around */
  | { t: 'face'; id: string; dir: Dir }
  | { t: 'fall'; id: string }
  | { t: 'rise'; id: string }
  | { t: 'gone'; id: string }
  | { t: 'come'; ids: string[] }
  /** someone changes sides */
  | { t: 'side'; id: string }
  | { t: 'crumble'; tiles: [number, number][] }
  | { t: 'shove'; id: string; to: [number, number]; drop: number; bump?: boolean; wash?: boolean }
  | { t: 'leap'; id: string; to: [number, number] }
  | { t: 'swap'; a: string; b: string }
  | { t: 'st'; id: string; st: StatusId; on: boolean }
  | { t: 'tile'; x: number; y: number; id: Tile['id'] | null }
  /** a trap is burned up, or frozen over */
  | { t: 'ruin'; x: number; y: number }
  | { t: 'obj'; x: number; y: number; o: Obj | null; bang?: boolean }
  | { t: 'z'; tiles: [number, number][]; water?: boolean }
  | { t: 'wind'; id: string; skill: string; tiles: [number, number][] }
  | { t: 'stolen'; id: string; from: string; item?: string; gold?: number }
  | { t: 'xp'; id: string; n: number }
  | { t: 'say'; text: string; id?: string }
  | { t: 'beat'; id: string }
  | { t: 'round'; n: number }
  | { t: 'tide'; up: boolean }
  | { t: 'phase'; id: string; n: number }
  | { t: 'over'; how: 'won' | 'lost' };
