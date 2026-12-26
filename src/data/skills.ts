/**
 * Every skill in the game: heroes', foes' and items'. What one does is told by its fields; the few that need code of their own name a
 * `rule` (rules/battle.ts). `look` picks how it is played on screen (view/spells.ts). Power 1 is a plain attack.
 */
import type { Skill } from '../rules/types';

type Part = Partial<Skill> & Pick<Skill, 'name' | 'desc'>;
const one = { kind: 'one' } as const;
const area = (r: number) => ({ kind: 'area', r }) as const;
const line = (n: number) => ({ kind: 'line', n }) as const;
const wide = { kind: 'wide' } as const;
const round = (r: number) => ({ kind: 'round', r }) as const;

/** With the weapon in hand, on one foe. */
const blow = (p: Part): Omit<Skill, 'id'> => ({ mp: 3, range: [1, 1], weapon: true, shape: one, on: 'foe', kind: 'phys', power: 1, look: 'slash', ...p });
const spell = (p: Part): Omit<Skill, 'id'> => ({ mp: 4, range: [1, 4], shape: one, on: 'foe', kind: 'mag', power: 1, ...p });
const aid = (p: Part): Omit<Skill, 'id'> => ({ mp: 4, range: [0, 3], shape: one, on: 'ally', kind: 'aid', look: 'aid', ...p });

const DATA: Record<string, Omit<Skill, 'id'>> = {
  // ------------------------------------------------------------------ Joss: Tollwarden, then Marshal or Reckoner
  toll: blow({ name: 'Take the Toll', desc: 'A blow that opens the foe up: it takes 25% more damage until the end of its next turn.', mp: 3, power: 0.9, give: [{ id: 'open', turns: 1 }] }),
  stepup: aid({ name: 'Your Turn', desc: "Calls on an ally: their next turn comes much sooner.", mp: 5, range: [1, 4], ct: 45, look: 'call' }),
  holdline: aid({ name: 'Hold the Line', desc: 'Joss and everyone beside him take a third less from blows until their next turn.', mp: 4, range: [0, 0], shape: area(1), give: [{ id: 'guard', turns: 1 }] }),
  sweep: blow({ name: 'Sweep', desc: 'A wide cut at three foes side by side.', mp: 4, power: 0.9, weapon: false, shape: wide, look: 'sweep' }),
  allhands: aid({ name: 'All Hands', desc: 'Allies within two tiles hit 25% harder for two turns.', mp: 7, range: [0, 0], shape: area(2), give: [{ id: 'brave', turns: 3 }], look: 'call' }),
  onmymark: aid({ name: 'On My Mark', desc: 'Allies within two tiles get their next turns sooner.', mp: 8, range: [0, 0], shape: round(2), on: 'ally', ct: 40, look: 'call' }),
  settle: blow({ name: 'Settle Up', desc: 'Two quick cuts, each 15% stronger for every weakness the foe has on it.', mp: 6, power: 0.65, hits: 2, rule: 'debts' }),
  collect: blow({ name: 'Collect', desc: 'A blow that gives back half its damage as health.', mp: 6, power: 1.1, drain: 0.5 }),
  doubletime: aid({ name: 'Double Time', desc: 'An ally’s next turn comes almost at once.', mp: 10, range: [1, 5], ct: 85, look: 'call' }),
  finalnotice: blow({ name: 'Final Notice', desc: 'A blow with a date on it: unless it is a leader, the foe falls when two of its turns are over.', mp: 10, power: 1.1, give: [{ id: 'doom', turns: 2 }] }),
  paidinfull: blow({ name: 'Paid in Full', desc: 'Everything Joss has, in one blow.', mp: 14, power: 2.1 }),

  // ------------------------------------------------------------------ Dunstan: Shieldman, then Bulwark or Breaker
  bash: blow({ name: 'Shield Bash', desc: 'Shoves a foe back two tiles. Mind the ledge, or don’t.', mp: 3, power: 0.7, push: 2, look: 'bash' }),
  goad: spell({ name: 'Over Here!', desc: 'Foes within two tiles must go for Dunstan on their next turn.', mp: 3, kind: 'aid', range: [0, 0], shape: round(2), power: undefined, give: [{ id: 'taunt', turns: 1 }], look: 'call' }),
  rampart: aid({ name: 'Rampart', desc: 'Takes a third less from blows and spells for two turns.', mp: 4, range: [0, 0], on: 'self', give: [{ id: 'guard', turns: 2 }, { id: 'ward', turns: 2 }] }),
  quake: spell({ name: 'Stomp', desc: 'Shakes the ground: everyone hostile beside Dunstan is hit and shoved one tile.', mp: 5, kind: 'phys', range: [0, 0], shape: round(1), power: 0.7, push: 1, sure: true, look: 'quake' }),
  bastion: aid({ name: 'Bastion', desc: 'Allies within two tiles take a third less from everything until their next turn.', mp: 7, range: [0, 0], shape: area(2), give: [{ id: 'guard', turns: 1 }, { id: 'ward', turns: 1 }] }),
  anvil: blow({ name: 'Anvil', desc: 'A heavy blow that puts off the foe’s next turn.', mp: 5, power: 1.1, ct: -35, look: 'bash' }),
  sunder: blow({ name: 'Sunder', desc: 'Breaks through: the foe loses its protections and takes 25% more damage for two turns.', mp: 5, power: 1.1, rule: 'break', give: [{ id: 'open', turns: 2 }], look: 'bash' }),
  ram: blow({ name: 'Battering Ram', desc: 'Hits like a cart downhill and shoves the foe four tiles.', mp: 7, power: 1.35, push: 4, look: 'bash' }),
  barricade: spell({ name: 'Barricade', desc: 'Stacks up three tiles of wall that stand for three rounds, or until somebody breaks them.', mp: 6, kind: 'aid', on: 'tile', range: [1, 2], shape: wide, rule: 'stone', power: undefined, look: 'quake' }),
  landslide: blow({ name: 'Landslide', desc: 'Hits three tiles in a straight line and shoves everyone in it.', mp: 8, weapon: false, shape: line(3), power: 1.15, push: 1, look: 'quake' }),
  mountain: aid({ name: 'Like a Mountain', desc: 'For three turns Dunstan mends, and takes a third less from everything.', mp: 10, range: [0, 0], on: 'self', give: [{ id: 'guard', turns: 3 }, { id: 'ward', turns: 3 }, { id: 'regen', turns: 3 }] }),

  // ------------------------------------------------------------------ Petra: Hunter, then Deadeye or Trapper
  pin: blow({ name: 'Pinning Shot', desc: 'An arrow through the boot: the foe can’t move on its next turn.', mp: 3, power: 0.7, needs: ['bow'], give: [{ id: 'pinned', turns: 1 }], look: 'arrow' }),
  snare: spell({ name: 'Snare', desc: 'Hides a trap on a tile. The first foe to step there is hurt and held.', mp: 3, kind: 'phys', range: [1, 3], on: 'tile', rule: 'trap', power: undefined, look: 'trap' }),
  volley: spell({ name: 'Volley', desc: 'Arrows come down on five tiles.', mp: 6, kind: 'phys', needs: ['bow'], range: [2, 5], shape: area(1), power: 0.75, sure: true, look: 'volley' }),
  firearrow: blow({ name: 'Fire Arrow', desc: 'Hurts, and sets grass, wheat, hay and oil alight.', mp: 4, power: 0.9, elem: 'fire', needs: ['bow'], on: 'foe', look: 'firearrow' }),
  trueshot: spell({ name: 'True Shot', desc: 'One careful arrow from very far off. It can’t be dodged.', mp: 6, kind: 'phys', needs: ['bow'], range: [3, 8], power: 1.5, sure: true, look: 'arrow' }),
  pinhail: spell({ name: 'Black Hail', desc: 'Arrows on five tiles that blind for two turns.', mp: 9, kind: 'phys', needs: ['bow'], range: [2, 6], shape: area(1), power: 0.85, sure: true, give: [{ id: 'blind', turns: 2 }], look: 'volley' }),
  bramblesnare: spell({ name: 'Drag Line', desc: 'A hook on a rope: pulls a foe three tiles closer.', mp: 4, kind: 'phys', range: [2, 5], power: 0.6, pull: 3, sure: true, look: 'hook' }),
  venomshot: blow({ name: 'Nightshade', desc: 'An arrow that poisons for three turns and weakens for two.', mp: 5, power: 0.9, needs: ['bow'], give: [{ id: 'poison', turns: 3 }, { id: 'weak', turns: 2 }], look: 'arrow' }),
  twoarrows: blow({ name: 'Two Arrows', desc: 'Two shots, one breath.', mp: 7, power: 0.8, hits: 2, needs: ['bow'], look: 'arrow' }),
  weightednet: spell({ name: 'Weighted Net', desc: 'A net with stones in it, over five tiles: holds everyone for a turn, and slows them for two.', mp: 8, kind: 'aid', range: [1, 5], shape: area(1), power: undefined, hit: 95, give: [{ id: 'pinned', turns: 1 }, { id: 'slow', turns: 2 }], look: 'net' }),
  longgoodbye: spell({ name: 'The Long Goodbye', desc: 'A shot from the other end of the field. It takes a moment to get there, and it always does.', mp: 12, kind: 'phys', needs: ['bow'], range: [3, 11], power: 2.2, sure: true, wait: 3, look: 'arrow' }),

  // ------------------------------------------------------------------ Sorrel: Hedge Witch, then Stormcaller or Thornwitch
  ember: spell({ name: 'Ember', desc: 'Fire on one foe. Sets fire to grass, wheat, hay and oil.', mp: 3, elem: 'fire', power: 1, look: 'fire' }),
  frost: spell({ name: 'Frost', desc: 'Ice on five tiles that may slow whoever it hits. Freezes water hard enough to walk on, and can be aimed at open water.', mp: 5, elem: 'ice', power: 0.8, shape: area(1), give: [{ id: 'slow', turns: 1, chance: 70 }], look: 'ice' }),
  spark: spell({ name: 'Spark', desc: 'Lightning on one foe. It runs through water to everyone standing in it.', mp: 4, elem: 'bolt', power: 1.1, range: [1, 5], look: 'bolt' }),
  bonfire: spell({ name: 'Bonfire', desc: 'A slow spell: fire on five tiles, a moment later. The ground it is meant for shows.', mp: 7, elem: 'fire', power: 1.4, shape: area(1), wait: 4, look: 'firebig' }),
  thunderhead: spell({ name: 'Thunderhead', desc: 'A slow spell: lightning on thirteen tiles.', mp: 11, elem: 'bolt', power: 1.5, range: [1, 6], shape: area(2), wait: 5, look: 'storm' }),
  gale: spell({ name: 'Gale', desc: 'A wind in a straight line, five tiles long, that shoves everyone in it three tiles.', mp: 6, power: 0.7, range: [1, 5], shape: line(5), push: 3, look: 'wind' }),
  thornwall: spell({ name: 'Thorn Wall', desc: 'Three tiles of thorns that nobody can pass for three rounds.', mp: 5, kind: 'aid', on: 'tile', range: [1, 4], shape: wide, rule: 'wall', power: undefined, look: 'thorns' }),
  wither: spell({ name: 'Wither', desc: 'Drinks a foe’s strength: half the damage comes back as health, and it is weakened for two turns.', mp: 6, elem: 'dark', power: 1.1, drain: 0.5, give: [{ id: 'weak', turns: 2 }], look: 'dark' }),
  skybreak: spell({ name: 'Break the Sky', desc: 'One bolt, and a big one. It runs through water.', mp: 11, elem: 'bolt', power: 1.8, range: [1, 6], look: 'storm' }),
  brambles: spell({ name: 'Brambles', desc: 'Thorns on five tiles: hurts, holds for a turn and poisons.', mp: 9, power: 0.9, range: [1, 5], shape: area(1), give: [{ id: 'pinned', turns: 1 }, { id: 'poison', turns: 3 }], look: 'thorns' }),
  hedgefire: spell({ name: 'The Whole Hedge', desc: 'A slow spell: fire on thirteen tiles, and it stays.', mp: 15, elem: 'fire', power: 1.75, range: [1, 5], shape: area(2), wait: 4, look: 'firebig' }),

  // ------------------------------------------------------------------ Oswin: Friar, then Almoner or Lampbearer
  mend: spell({ name: 'Mend', desc: 'Heals one ally.', mp: 4, kind: 'heal', on: 'ally', range: [0, 4], power: 1, look: 'heal' }),
  censure: spell({ name: 'Candlelight', desc: 'A bright light on one foe. Things from the river can’t stand it.', mp: 3, elem: 'light', power: 1, look: 'light' }),
  bless: aid({ name: 'Blessing', desc: 'Two rounds of mending and a third less from spells, for one ally.', mp: 4, range: [0, 4], give: [{ id: 'regen', turns: 3 }, { id: 'ward', turns: 2 }], look: 'heal' }),
  raise: spell({ name: 'Get Up', desc: 'Brings a fallen ally back with a third of their health.', mp: 8, kind: 'heal', on: 'fallen', range: [1, 3], power: 0.35, rule: 'raise', look: 'raise' }),
  almsall: spell({ name: 'Alms for All', desc: 'Heals everyone on thirteen tiles.', mp: 9, kind: 'heal', on: 'ally', range: [0, 4], shape: area(2), power: 0.85, look: 'heal' }),
  absolve: spell({ name: 'Absolve', desc: 'Heals one ally and removes everything bad that lies on them.', mp: 6, kind: 'heal', on: 'ally', range: [0, 5], power: 1.2, cure: true, look: 'heal' }),
  lantern: spell({ name: 'Raise the Lamp', desc: 'Light bursts round Oswin: foes within two tiles are hurt and blinded for a turn.', mp: 7, elem: 'light', power: 1.1, range: [0, 0], shape: round(2), give: [{ id: 'blind', turns: 1 }], look: 'lightbig' }),
  vigil: aid({ name: 'Vigil', desc: 'One ally strikes harder and moves faster for two turns.', mp: 6, range: [0, 4], give: [{ id: 'brave', turns: 3 }, { id: 'haste', turns: 3 }], look: 'light' }),
  secondhelping: spell({ name: 'Second Helping', desc: 'Heals one ally well, and puts a spring in their step for two turns.', mp: 9, kind: 'heal', on: 'ally', range: [0, 4], power: 1.4, give: [{ id: 'haste', turns: 3 }], look: 'heal' }),
  longlight: spell({ name: 'The Long Light', desc: 'Light in a straight line, five tiles long, that blinds for a turn.', mp: 9, elem: 'light', power: 1.35, range: [1, 5], shape: line(5), give: [{ id: 'blind', turns: 1 }], look: 'lightbig' }),
  nottoday: spell({ name: 'Not Today', desc: 'Brings a fallen ally back with most of their health.', mp: 16, kind: 'heal', on: 'fallen', range: [1, 5], power: 0.8, rule: 'raise', look: 'raise' }),

  // ------------------------------------------------------------------ Averil: Lancer, then Skylance or Banneret
  thrust: blow({ name: 'Long Thrust', desc: 'Runs through two foes, one behind the other.', mp: 3, weapon: false, power: 1, range: [1, 2], shape: line(2), look: 'thrust' }),
  vault: spell({ name: 'Vault', desc: 'Leaps up to four tiles, over anyone and up any wall, and strikes everyone beside the landing.', mp: 5, kind: 'phys', on: 'tile', range: [2, 4], vert: 12, leap: true, power: 0.8, sure: true, look: 'vault' }),
  brace: aid({ name: 'Set Spears', desc: 'Strikes harder for two turns and takes a third less until the next one.', mp: 3, range: [0, 0], on: 'self', give: [{ id: 'brave', turns: 3 }, { id: 'guard', turns: 1 }] }),
  skewer: blow({ name: 'Skewer', desc: 'A blow that ignores footwork: it can’t be dodged and pins the foe.', mp: 5, power: 1.25, sure: true, give: [{ id: 'pinned', turns: 1 }], look: 'thrust' }),
  comet: spell({ name: 'Comet', desc: 'A leap so high that it takes a moment to come down, on everyone round the landing.', mp: 9, kind: 'phys', on: 'tile', range: [2, 7], vert: 20, leap: true, power: 1.5, sure: true, wait: 4, look: 'comet' }),
  hook: blow({ name: 'Hook and Drag', desc: 'Pulls a foe in and turns its guard aside.', mp: 4, weapon: false, power: 0.8, range: [2, 3], pull: 2, give: [{ id: 'open', turns: 1 }], look: 'thrust' }),
  banner: aid({ name: 'Plant the Banner', desc: 'Allies within three tiles hit harder and mend for two turns.', mp: 9, range: [0, 0], shape: area(3), give: [{ id: 'brave', turns: 3 }, { id: 'regen', turns: 3 }], look: 'call' }),
  charge: blow({ name: 'Ride Down', desc: 'A long blow that shoves the foe two tiles.', mp: 5, power: 1.2, push: 2, look: 'thrust' }),
  stoop: spell({ name: 'Stoop', desc: 'Drops on a tile up to five away like a hawk, and strikes everyone beside it hard.', mp: 9, kind: 'phys', on: 'tile', range: [2, 5], vert: 16, leap: true, power: 1.2, sure: true, look: 'vault' }),
  takeheart: spell({ name: 'Take Heart', desc: 'Allies within two tiles get back about 40 HP.', mp: 10, kind: 'heal', on: 'ally', range: [0, 0], shape: area(2), flat: 40, look: 'call' }),
  ninespears: blow({ name: 'Nine Spears', desc: 'Three thrusts, so fast that they look like nine.', mp: 13, power: 0.75, hits: 3, look: 'thrust' }),

  // ------------------------------------------------------------------ Tibb: Cutpurse, then Shade or Trickster
  lift: blow({ name: 'Lift', desc: 'A cut, and a hand in the pocket. Each foe can be robbed once.', mp: 3, power: 0.7, rule: 'mug' }),
  sidestep: aid({ name: 'Trade Places', desc: 'Swaps places with anyone within three tiles, friend or foe.', mp: 4, range: [1, 3], on: 'any', rule: 'swap', look: 'smoke' }),
  dust: spell({ name: 'Pocket Sand', desc: 'Blinds a foe for two turns.', mp: 3, kind: 'aid', range: [1, 2], power: undefined, hit: 95, give: [{ id: 'blind', turns: 2 }], look: 'smoke' }),
  gut: blow({ name: 'Low Blow', desc: 'A nasty cut that poisons for three turns.', mp: 4, power: 1, give: [{ id: 'poison', turns: 3 }] }),
  vanish: aid({ name: 'Vanish', desc: 'Foes can’t pick Tibb out until they next do something. The first blow from hiding is a strong one.', mp: 5, range: [0, 0], on: 'self', give: [{ id: 'hidden', turns: 2 }, { id: 'brave', turns: 2 }], look: 'smoke' }),
  throat: blow({ name: 'Between the Ribs', desc: 'A single deep strike.', mp: 7, power: 1.7 }),
  firecracker: spell({ name: 'Firecracker', desc: 'Bangs and sparks on five tiles: hurts, and may stun.', mp: 6, elem: 'fire', kind: 'phys', range: [1, 4], shape: area(1), power: 0.7, sure: true, give: [{ id: 'stun', turns: 1, chance: 40 }], look: 'firebig' }),
  shellgame: spell({ name: 'Shell Game', desc: 'Puts off one foe’s next turn by a lot.', mp: 6, kind: 'aid', range: [1, 4], power: undefined, hit: 95, ct: -60, look: 'smoke' }),
  stepbehind: spell({ name: 'Step Behind', desc: 'Is suddenly on a tile up to five away, and cuts everyone beside it.', mp: 8, kind: 'phys', on: 'tile', range: [1, 5], vert: 10, leap: true, power: 1.05, look: 'vault' }),
  smokepot: spell({ name: 'Smoke Pot', desc: 'Smoke on five tiles: blinds for two turns, and nobody in it can say a spell for one.', mp: 7, kind: 'aid', range: [1, 4], shape: area(1), power: undefined, hit: 95, give: [{ id: 'blind', turns: 2 }, { id: 'hush', turns: 1 }], look: 'smoke' }),
  mustgo: blow({ name: 'Everything Must Go', desc: 'A deep cut that puts off the foe’s next turn, and empties its pockets.', mp: 13, power: 1.6, ct: -40, rule: 'mug' }),

  // ------------------------------------------------------------------ Bett: Cutter, then Reaver or Woodward
  hew: blow({ name: 'Hew', desc: 'A great swing that hits hard and is easy to see coming.', mp: 3, power: 1.45, hit: 85, look: 'chop' }),
  whirl: spell({ name: 'Whirl', desc: 'Hits everyone hostile beside her.', mp: 5, kind: 'phys', range: [0, 0], shape: round(1), power: 0.95, look: 'whirl' }),
  roar: aid({ name: 'Bellow', desc: 'Hits harder for two turns, and moves faster too.', mp: 4, range: [0, 0], on: 'self', give: [{ id: 'brave', turns: 3 }, { id: 'haste', turns: 3 }], look: 'call' }),
  fell: blow({ name: 'Timber', desc: 'Cuts deeper the closer the foe is to falling.', mp: 6, power: 1.1, rule: 'fell', look: 'chop' }),
  leapchop: spell({ name: 'Leaping Cut', desc: 'Jumps up to three tiles and hits everyone beside the landing.', mp: 6, kind: 'phys', on: 'tile', range: [1, 3], vert: 6, leap: true, power: 1, look: 'vault' }),
  axethrow: spell({ name: 'Axe Throw', desc: 'A thrown axe, four tiles.', mp: 4, kind: 'phys', range: [2, 4], power: 1.1, look: 'axe' }),
  poultice: spell({ name: 'Moss Poultice', desc: 'Heals one ally a little, and cures poison and the like.', mp: 4, kind: 'heal', on: 'ally', range: [0, 2], power: 1.6, cure: true, look: 'heal' }),
  bigwhirl: spell({ name: 'Mind Your Heads', desc: 'Lets the axe out to its full length: hits everyone hostile within two tiles.', mp: 9, kind: 'phys', range: [0, 0], shape: round(2), power: 1, look: 'whirl' }),
  soup: spell({ name: 'Mushroom Soup', desc: 'Heals allies on five tiles, and goes on helping for two turns.', mp: 9, kind: 'heal', on: 'ally', range: [0, 3], shape: area(1), power: 1.1, give: [{ id: 'regen', turns: 3 }], look: 'heal' }),
  oldgrowth: blow({ name: 'Old Growth', desc: 'The kind of swing that takes down a hundred-year-old oak. Now and then it misses.', mp: 12, power: 2.35, hit: 85, look: 'chop' }),

  // ------------------------------------------------------------------ Osric: Riverman, then Tidewalker or Undertow
  polesweep: blow({ name: 'Pole Sweep', desc: 'Knocks three foes side by side back a tile.', mp: 4, weapon: false, power: 0.75, shape: wide, push: 1, look: 'sweep' }),
  gaff: blow({ name: 'Gaff', desc: 'Hooks a foe and hauls it two tiles closer.', mp: 3, weapon: false, power: 0.8, range: [2, 3], pull: 2, look: 'thrust' }),
  cast: spell({ name: 'Cast Net', desc: 'A net over five tiles: holds everyone in it in place for a turn, and slows them for two.', mp: 5, kind: 'aid', range: [1, 4], shape: area(1), power: undefined, hit: 90, give: [{ id: 'pinned', turns: 1 }, { id: 'slow', turns: 2 }], look: 'net' }),
  longpull: aid({ name: 'Throw a Line', desc: 'Pulls an ally to safety, up to four tiles, and mends them a little.', mp: 4, range: [2, 5], kind: 'heal', power: 0.8, pull: 4, look: 'hook' }),
  flood: spell({ name: 'High Water', desc: 'A wave five tiles long that shoves everyone in it two tiles.', mp: 7, power: 1.1, range: [1, 5], shape: line(5), push: 2, elem: 'ice', look: 'wave' }),
  drown: blow({ name: 'Under', desc: 'Holds a foe down: heavy damage, and no spells for two turns.', mp: 6, power: 1.4, give: [{ id: 'hush', turns: 2 }], look: 'bash' }),
  stillwater: spell({ name: 'Still Water', desc: 'Heals allies on five tiles and washes off whatever ails them.', mp: 9, kind: 'heal', on: 'ally', range: [0, 4], shape: area(1), power: 1.05, cure: true, look: 'wave' }),
  haulin: spell({ name: 'Haul In', desc: 'A net on a rope: hurts everyone on five tiles and pulls them two closer.', mp: 8, kind: 'phys', range: [2, 5], shape: area(1), power: 0.8, pull: 2, sure: true, look: 'net' }),
  wholeriver: spell({ name: 'The Whole River', desc: 'A slow spell: a wall of water on thirteen tiles that shoves everyone two tiles.', mp: 14, elem: 'ice', power: 1.6, range: [1, 5], shape: area(2), push: 2, wait: 4, look: 'wave' }),

  // ------------------------------------------------------------------ Captain Ingram
  drill: aid({ name: 'Drill', desc: 'An ally’s next turn comes at once.', mp: 6, range: [1, 5], ct: 90, look: 'call' }),
  oldcut: blow({ name: 'Old Soldier’s Cut', desc: 'One clean stroke. Forty years of practice.', mp: 4, power: 1.3 }),

  // ------------------------------------------------------------------ what's in the bag
  i_salve: spell({ name: 'Salve', desc: 'Heals about 25 HP.', mp: 0, kind: 'heal', on: 'ally', range: [0, 2], item: 'salve', flat: 25, look: 'heal' }),
  i_draught: spell({ name: 'Strong Salve', desc: 'Heals about 55 HP.', mp: 0, kind: 'heal', on: 'ally', range: [0, 2], item: 'draught', flat: 55, look: 'heal' }),
  i_cordial: spell({ name: 'Court Cordial', desc: 'Heals about 100 HP.', mp: 0, kind: 'heal', on: 'ally', range: [0, 2], item: 'cordial', flat: 100, look: 'heal' }),
  i_tonic: spell({ name: 'Tonic', desc: 'Gives back 12 MP.', mp: 0, kind: 'heal', on: 'ally', range: [0, 2], item: 'tonic', flat: 12, rule: 'mpheal', look: 'light' }),
  i_salts: spell({ name: 'Smelling Salts', desc: 'Brings a fallen ally back with a quarter of their health.', mp: 0, kind: 'heal', on: 'fallen', range: [1, 2], item: 'salts', power: 0.25, rule: 'raise', look: 'raise' }),
  i_cureall: aid({ name: 'Cure-All', desc: 'Cures poison, blindness and every other weakness.', mp: 0, range: [0, 2], item: 'cureall', cure: true, look: 'heal' }),
  i_firepot: spell({ name: 'Fire Pot', desc: 'Bursts on five tiles and sets fire to what burns.', mp: 0, kind: 'mag', elem: 'fire', range: [1, 4], shape: area(1), item: 'firepot', flat: 20, look: 'firebig' }),

  // ------------------------------------------------------------------ foes
  f_cleave: blow({ name: 'Cleave', desc: '', mp: 0, weapon: false, shape: wide, power: 0.95, look: 'sweep' }),
  f_shove: blow({ name: 'Shove', desc: '', mp: 4, power: 0.7, push: 2, look: 'bash' }),
  f_bolt: spell({ name: 'Crossbow', desc: '', mp: 0, kind: 'phys', range: [2, 4], power: 1, look: 'arrow' }),
  f_aimed: blow({ name: 'Aimed Shot', desc: '', mp: 5, power: 1.4, wait: 3, sure: true, look: 'arrow' }),
  f_firearrow: blow({ name: 'Fire Arrow', desc: '', mp: 4, power: 0.85, elem: 'fire', look: 'firearrow' }),
  f_mend: spell({ name: 'Field Dressing', desc: '', mp: 5, kind: 'heal', on: 'ally', range: [0, 3], power: 0.8, look: 'heal' }),
  f_rally: aid({ name: 'Rally', desc: '', mp: 6, range: [0, 0], shape: area(2), give: [{ id: 'brave', turns: 2 }], look: 'call' }),
  f_shieldup: aid({ name: 'Shields Up', desc: '', mp: 4, range: [0, 0], shape: area(1), give: [{ id: 'guard', turns: 1 }] }),
  f_poison: blow({ name: 'Dirty Knife', desc: '', mp: 4, power: 0.85, give: [{ id: 'poison', turns: 3 }] }),
  f_charge: blow({ name: 'Charge', desc: '', mp: 4, power: 1.25, push: 1, look: 'thrust' }),
  f_net: spell({ name: 'Net', desc: '', mp: 4, kind: 'aid', range: [1, 3], power: undefined, hit: 80, give: [{ id: 'pinned', turns: 1 }], look: 'net' }),
  f_oil: spell({ name: 'Fire Pot', desc: '', mp: 5, elem: 'fire', kind: 'mag', range: [2, 4], shape: area(1), power: 1, wait: 3, look: 'firebig' }),
  f_howl: aid({ name: 'Howl', desc: '', mp: 4, range: [0, 0], shape: area(3), give: [{ id: 'haste', turns: 2 }], look: 'call' }),
  f_bite: blow({ name: 'Tear', desc: '', mp: 3, power: 1.2, look: 'bite' }),
  f_grasp: spell({ name: 'Cold Hand', desc: '', mp: 3, elem: 'dark', range: [1, 2], power: 0.9, give: [{ id: 'slow', turns: 1 }], look: 'dark' }),
  f_drag: spell({ name: 'Come Down', desc: '', mp: 4, elem: 'dark', range: [2, 3], power: 0.7, pull: 2, look: 'dark' }),
  f_forget: spell({ name: 'Forget', desc: '', mp: 5, kind: 'aid', range: [1, 3], power: undefined, hit: 80, give: [{ id: 'hush', turns: 2 }], look: 'dark' }),
  f_wail: spell({ name: 'Wail', desc: '', mp: 6, elem: 'dark', range: [0, 0], shape: round(2), power: 0.9, wait: 3, look: 'wail' }),
  f_chain: spell({ name: 'Chain', desc: '', mp: 4, kind: 'phys', range: [2, 4], power: 0.8, pull: 3, look: 'hook' }),
  f_hymn: spell({ name: 'Hymn of Sleep', desc: '', mp: 6, kind: 'aid', range: [1, 4], shape: area(1), power: undefined, hit: 70, give: [{ id: 'stun', turns: 1 }], wait: 3, look: 'light' }),
  f_smite: spell({ name: 'Rebuke', desc: '', mp: 4, elem: 'light', range: [1, 4], power: 1.05, look: 'light' }),
  f_toll: spell({ name: 'Toll the Bell', desc: '', mp: 0, elem: 'light', range: [1, 6], shape: area(1), power: 1.35, wait: 4, look: 'bell' }),
  f_peal: aid({ name: 'Peal', desc: '', mp: 8, range: [0, 0], shape: area(6), give: [{ id: 'haste', turns: 2 }], look: 'bell' }),
  f_ridedown: blow({ name: 'Ride Through', desc: '', mp: 4, power: 1.15, push: 2, look: 'thrust' }),
  f_lancecharge: spell({ name: 'Couched Lance', desc: '', mp: 0, kind: 'phys', range: [1, 5], shape: line(5), power: 1.5, push: 2, sure: true, wait: 4, look: 'thrust' }),
  f_blunt: blow({ name: 'For the Crowd', desc: '', mp: 4, power: 1.1, ct: -20, look: 'bash' }),
  f_hushknife: blow({ name: 'Quiet Now', desc: '', mp: 4, power: 0.95, give: [{ id: 'hush', turns: 2 }] }),
  f_dropin: spell({ name: 'Drop In', desc: '', mp: 6, kind: 'phys', on: 'tile', range: [2, 5], vert: 12, leap: true, power: 0.85, look: 'vault' }),
  f_plaincut: blow({ name: 'No Name on It', desc: '', mp: 0, power: 1.35, give: [{ id: 'open', turns: 1 }] }),
  f_comealong: spell({ name: 'Come and Play', desc: '', mp: 0, elem: 'dark', range: [1, 3], power: 0.8, pull: 3, give: [{ id: 'slow', turns: 1 }], look: 'dark' }),
  f_lullaby: spell({ name: 'The Same Four Notes', desc: '', mp: 0, kind: 'aid', range: [1, 5], shape: area(1), power: undefined, hit: 85, give: [{ id: 'stun', turns: 1 }], wait: 4, look: 'wail' }),
  f_puddle: spell({ name: 'Puddle Jump', desc: '', mp: 0, elem: 'ice', range: [0, 0], shape: round(2), power: 0.8, push: 2, look: 'wave' }),
  f_masonry: spell({ name: 'Lay a Course', desc: '', mp: 0, kind: 'aid', on: 'tile', range: [1, 2], shape: wide, rule: 'stone', power: undefined, look: 'quake' }),
  f_keystone: spell({ name: 'Keystone', desc: '', mp: 0, kind: 'phys', range: [1, 5], shape: area(1), power: 1.45, sure: true, wait: 4, look: 'quake' }),
  f_marshal: blow({ name: 'Textbook Thrust', desc: '', mp: 0, weapon: false, power: 1.1, range: [1, 2], shape: line(2), look: 'thrust' }),
  f_lesson: blow({ name: 'The Lesson', desc: '', mp: 0, power: 1.5, sure: true, wait: 3, look: 'thrust' }),
  f_gore: blow({ name: 'Antlers', desc: '', mp: 0, power: 1.2, push: 3, look: 'bash' }),
  f_bound: spell({ name: 'Bound', desc: '', mp: 0, kind: 'phys', on: 'tile', range: [3, 7], vert: 20, leap: true, power: 0.8, look: 'vault' }),
  f_moss: aid({ name: 'Moss', desc: '', mp: 0, range: [0, 0], shape: area(4), give: [{ id: 'regen', turns: 2 }, { id: 'ward', turns: 2 }], look: 'heal' }),
  f_smokebomb: spell({ name: 'Smoke Bomb', desc: '', mp: 4, kind: 'aid', range: [1, 4], shape: area(1), power: undefined, hit: 85, give: [{ id: 'blind', turns: 2 }], look: 'smoke' }),
  f_spill: spell({ name: 'Spill the Lamp', desc: '', mp: 0, elem: 'fire', range: [1, 5], shape: area(1), power: 1.1, wait: 3, look: 'firebig' }),
  f_lightrow: spell({ name: 'Light the Row', desc: '', mp: 0, elem: 'fire', range: [1, 5], shape: line(5), power: 1, look: 'fire' }),
  f_backdraft: spell({ name: 'Backdraft', desc: '', mp: 0, elem: 'fire', range: [0, 0], shape: round(2), power: 0.95, push: 2, look: 'firebig' }),
  f_latecharge: spell({ name: 'Delayed Charge', desc: '', mp: 0, elem: 'fire', kind: 'phys', range: [2, 6], shape: area(1), power: 1.5, push: 1, sure: true, wait: 5, look: 'firebig' }),
  f_shortfuse: spell({ name: 'Short Fuse', desc: '', mp: 0, elem: 'fire', kind: 'phys', range: [1, 4], power: 1, push: 2, look: 'fire' }),
  f_lockup: spell({ name: 'Under Lock and Key', desc: '', mp: 0, kind: 'phys', range: [1, 3], power: 0.75, pull: 2, give: [{ id: 'pinned', turns: 1 }, { id: 'hush', turns: 1 }], look: 'hook' }),
  f_ladle: spell({ name: 'Soup', desc: '', mp: 3, kind: 'heal', on: 'ally', range: [0, 3], power: 1, look: 'heal' }),
  f_roadcut: blow({ name: 'King’s Road Cut', desc: '', mp: 0, power: 1.25, look: 'slash' }),
  f_bullrush: spell({ name: 'Bull Rush', desc: '', mp: 0, kind: 'phys', range: [1, 4], shape: line(4), power: 1.4, push: 3, wait: 2, look: 'bash' }),
  f_lastcall: spell({ name: 'Wait for Me', desc: '', mp: 0, elem: 'dark', range: [1, 5], shape: line(5), power: 0.85, pull: 3, look: 'dark' }),
  f_hush: spell({ name: 'Finger to the Lips', desc: '', mp: 4, kind: 'aid', range: [1, 4], power: undefined, hit: 85, give: [{ id: 'hush', turns: 2 }], look: 'dark' }),
};

export const SKILLS: Record<string, Skill> = Object.fromEntries(Object.entries(DATA).map(([id, s]) => [id, { id, ...s }]));
