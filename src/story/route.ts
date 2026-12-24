import { LIVE } from './live';

/** SPOILERS. The order of things, and where they are on the map. A step is a scene, a stay in camp, a battle, someone joining, or the start or end of a chapter. */
export type Step =
  | { k: 'chapter'; n: number; title: string }
  | { k: 'scene'; id: string }
  /** the company rests; `to` is the battle that comes next */
  | { k: 'camp'; at: string; to: string }
  | { k: 'battle'; id: string }
  | { k: 'join'; who: string; items?: string[] }
  | { k: 'end'; n: number };

export const CH1: Step[] = [
  { k: 'chapter', n: 1, title: 'The Toll' },
  { k: 'scene', id: 'c1_morning' },
  { k: 'battle', id: 'bridge' },
  { k: 'scene', id: 'c1_smoke' },
  { k: 'camp', at: 'yard', to: 'mill' },
  { k: 'scene', id: 'c1_wheat' },
  { k: 'battle', id: 'mill' },
  { k: 'join', who: 'sorrel' },
  { k: 'scene', id: 'c1_sorrel' },
  { k: 'camp', at: 'yard', to: 'marsh' },
  { k: 'scene', id: 'c1_wagon' },
  { k: 'battle', id: 'marsh' },
  { k: 'join', who: 'oswin' },
  { k: 'scene', id: 'c1_oswin' },
  { k: 'camp', at: 'yard', to: 'banners' },
  { k: 'scene', id: 'c1_envoys' },
  { k: 'battle', id: 'banners' },
  { k: 'scene', id: 'c1_after' },
  { k: 'camp', at: 'yard', to: 'signal' },
  { k: 'scene', id: 'c1_hill' },
  { k: 'battle', id: 'signal' },
  { k: 'join', who: 'averil' },
  { k: 'scene', id: 'c1_averil' },
  { k: 'camp', at: 'yard', to: 'bells' },
  { k: 'scene', id: 'c1_bells' },
  { k: 'battle', id: 'bells' },
  { k: 'scene', id: 'c1_fall' },
  { k: 'end', n: 1 },
];
export const CH2: Step[] = [
  { k: 'chapter', n: 2, title: 'The Far Bank' },
  { k: 'scene', id: 'c2_shore' },
  { k: 'battle', id: 'wash' },
  { k: 'scene', id: 'c2_morning' },
  { k: 'camp', at: 'wood', to: 'hollin' },
  { k: 'scene', id: 'c2_town' },
  { k: 'join', who: 'tibb' },
  { k: 'battle', id: 'hollin' },
  { k: 'scene', id: 'c2_tibb' },
  { k: 'camp', at: 'wood', to: 'house' },
  { k: 'scene', id: 'c2_wall' },
  { k: 'battle', id: 'house' },
  { k: 'scene', id: 'c2_shelves' },
  { k: 'camp', at: 'wood', to: 'weir' },
  { k: 'scene', id: 'c2_weir' },
  { k: 'battle', id: 'weir' },
  { k: 'scene', id: 'c2_letter' },
  { k: 'camp', at: 'wood', to: 'heron' },
  { k: 'scene', id: 'c2_taken' },
  { k: 'battle', id: 'heron' },
  { k: 'scene', id: 'c2_jossie' },
  { k: 'camp', at: 'wood', to: 'osk' },
  { k: 'scene', id: 'c2_osk' },
  { k: 'battle', id: 'osk' },
  { k: 'scene', id: 'c2_mask' },
  { k: 'end', n: 2 },
];
export const CH3: Step[] = [
  { k: 'chapter', n: 3, title: 'The Princess Nobody Remembers' },
  { k: 'scene', id: 'c3_wagon' },
  { k: 'battle', id: 'pass' },
  { k: 'scene', id: 'c3_court' },
  { k: 'camp', at: 'court', to: 'tourney' },
  { k: 'scene', id: 'c3_lists' },
  { k: 'battle', id: 'tourney' },
  { k: 'scene', id: 'c3_plain' },
  { k: 'camp', at: 'court', to: 'rivergate' },
  { k: 'scene', id: 'c3_stairs' },
  { k: 'battle', id: 'rivergate' },
  { k: 'scene', id: 'c3_painting' },
  { k: 'camp', at: 'court', to: 'firstbridge' },
  { k: 'scene', id: 'c3_snow' },
  { k: 'battle', id: 'firstbridge' },
  { k: 'scene', id: 'c3_ninedays' },
  { k: 'camp', at: 'court', to: 'duel' },
  { k: 'scene', id: 'c3_ring' },
  { k: 'battle', id: 'duel' },
  { k: 'scene', id: 'c3_sorry' },
  { k: 'camp', at: 'court', to: 'stagfield' },
  { k: 'scene', id: 'c3_dawn' },
  { k: 'battle', id: 'stagfield' },
  { k: 'scene', id: 'c3_leave' },
  { k: 'end', n: 3 },
];
export const ROUTE: Step[] = [
  ...CH1, ...CH2, ...(LIVE > 2 ? CH3 : []),
  // as far as the story goes for now: a camp to stay in, with the side battles still there. The next chapter's steps take its place.
  { k: 'camp', at: LIVE > 2 ? 'court' : 'wood', to: 'next' },
];

/** Battles off the road: there from one battle on, and how far they are gone. */
export interface Side {
  battle: string;
  /** the main battle that has to be won first */
  after: string;
  /** gone once this one is won (the company can't go back) */
  until?: string;
  before?: string;
  scene?: string;
  /** only there while this one is in the company */
  needs?: string;
  /** joins the company afterwards */
  join?: string;
}
export const SIDES: Side[] = [
  { battle: 'cellar', after: 'marsh', until: 'bells', before: 'c1_cellar', scene: 'c1_coat' },
  { battle: 'wood', after: 'banners', until: 'bells', before: 'c1_wood', scene: 'c1_bett', join: 'bett' },
  { battle: 'orchard', after: 'hollin', until: 'stagfield', before: 'c2_orchard', scene: 'c2_porridge' },
  { battle: 'ferry', after: 'weir', until: 'stagfield', before: 'c2_ferry', scene: 'c2_osric', join: 'osric' },
  ...(LIVE > 2 ? [
    { battle: 'stag', after: 'tourney', until: 'stagfield', before: 'c3_wood', scene: 'c3_antler' },
    { battle: 'roofs', after: 'rivergate', until: 'stagfield', before: 'c3_roofs', scene: 'c3_jackdaw' },
  ] : []),
];

/** Battles off the road that are won, but whose scene hasn't been played or whose newcomer hasn't come yet. */
export const sidesOwed = (g: { done: Record<string, unknown>; flags: string[]; party: { id: string }[] }) =>
  SIDES.filter((q) => g.done[q.battle] && ((q.scene && !(q.until && g.done[q.until]) && !g.flags.includes(`scene:${q.scene}`)) || (q.join && !g.party.some((p) => p.id === q.join))));

/** Where things are on the map, in its own pixels (1200 × 700). */
export interface Spot {
  x: number;
  y: number;
  name: string;
  text: string;
}
export const SPOTS: Record<string, Spot> = {
  bridge: { x: 585, y: 560, name: 'The Ninth Bridge', text: 'Home. The last bridge on the Sallow, and the one with the smallest toll.' },
  mill: { x: 435, y: 590, name: 'Harrow Mill', text: 'There is smoke over the wheat. Harrow Mill grinds the flour for half the west bank, and all of the garrison’s bread.' },
  marsh: { x: 490, y: 655, name: 'The Marsh Road', text: 'The toll wagon is due from the south with a year of tolls, and eastern scouts have been seen in the reeds.' },
  banners: { x: 520, y: 535, name: 'The toll yard', text: 'Two envoys are coming tonight, one from each bank. The Captain has asked for clean shirts.' },
  signal: { x: 745, y: 520, name: 'Signal Hill', text: 'The east has soldiers at the old beacon. If it is lit, their army comes over our bridge.' },
  bells: { x: 585, y: 560, name: 'The Ninth Bridge', text: 'The bells are ringing on both banks. Everyone is coming here.' },
  cellar: { x: 705, y: 612, name: 'The Toll House Inn', text: 'Hanna says her cellar is flooding from below, and that something down there is moving the barrels.' },
  wood: { x: 330, y: 470, name: 'Poachers’ Wood', text: 'Petra has had a note. It is from Bett Crake, it is three words long, and one of them is “coward”.' },
  wash: { x: 655, y: 612, name: 'The east bank', text: 'Somewhere below the bridge, in the dark.' },
  hollin: { x: 735, y: 560, name: 'Hollin Ford', text: 'The nearest town, two miles from the bridge. It has an inn, a market and dry socks.' },
  house: { x: 850, y: 515, name: 'The chapter house', text: 'The Order of the Span keeps a house in the hills here. According to Tibb it has no door, and people still come out of it.' },
  weir: { x: 720, y: 455, name: 'The Weir', text: 'The Order is letting water down the river, a little at a time. It is on the way to the Eighth Bridge.' },
  heron: { x: 780, y: 395, name: 'The vanguard’s camp', text: 'The eastern army is between us and the bridge. We mean to go around it.' },
  osk: { x: 560, y: 492, name: 'Saint Osk’s Bridge', text: 'The Eighth Bridge. It is next on the list.' },
  pass: { x: 838, y: 318, name: 'The Cleft', text: 'The road north goes between two cliffs. It is a bad place to be tied up in a wagon.' },
  tourney: { x: 872, y: 192, name: 'The lists at Stagmere', text: 'Every knight in the east is here for the White Stag Tourney. The Princess would like us to enter it.' },
  rivergate: { x: 800, y: 140, name: 'The River Gate', text: 'The water stairs under the palace. The guards have heard somebody singing down there at night.' },
  firstbridge: { x: 640, y: 62, name: 'The First Bridge', text: 'The oldest bridge on the river, under the walls of the capital. The Order mended it last winter.' },
  duel: { x: 985, y: 172, name: 'The Oath Ring', text: 'The Lord Marshal has sent Averil a glove. It is an old custom, and she has no intention of explaining it.' },
  stagfield: { x: 742, y: 210, name: 'The causeway', text: 'Western banners at sunrise. The Princess has asked for her horse.' },
  stag: { x: 1010, y: 262, name: 'The Queen’s Wood', text: 'A huntsman swears he has seen the white stag from the flags. He shot at it three times. He would like somebody to believe him.' },
  roofs: { x: 925, y: 118, name: 'The rooftops of Stagmere', text: 'A thief called Jackdaw has been through our wagon. Tibb is missing something, and won’t say what.' },
  orchard: { x: 905, y: 610, name: 'Marrow’s orchard', text: 'Sorrel’s teacher lives in the hills to the south. Sorrel would like to go home for an hour.' },
  ferry: { x: 628, y: 432, name: 'The old landing', text: 'A ferryman is still rowing out every night. Nobody can say where he is rowing to.' },
};

/** Bridges that are down by now, 1 to 9. The first one stood broken for nine days last winter, and nobody has said so yet. */
export const FALLEN = (won: (id: string) => boolean): number[] => [...(won('bells') ? [9] : []), ...(won('osk') ? [8] : [])];
