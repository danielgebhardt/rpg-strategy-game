/** What everyone looks like. The garrison wears slate blue, the west red, the east green, the Order white and gold. */
import type { Build } from './figure';
import type { Look } from './look';

type One = [Look, Build];
const SLATE = 0x4a6484;
const WEST = 0x9c3038;
const EAST = 0x3a7a62;
const ORDER = 0xe4dcc8;
const BRASS = 0xd8a848;
const DARK = 0x3a2c30;

const PEOPLE: Record<string, One> = {
  // ------------------------------------------------------------------ the company
  joss: [{ hair: 0x5a3a24, clothes: SLATE, pants: 0x3a3a48, boots: 0x4a3020, accent: BRASS }, { hair: 'spiky', eyes: 0x4a7a9a, torso: 'coat', weapon: 'sword', scarf: 0xb84a3a, bag: 0x7a5030 }],
  dunstan: [{ hair: 0xb87a3a, clothes: 0x6a7a94, pants: 0x4a4238, skin: 0xeab890, accent: BRASS }, { hair: 'short', beard: 'short', eyes: 0x5a7a4a, torso: 'mail', tabard: SLATE, weapon: 'hammer', shield: SLATE, plates: 0x9aa4b0, bulk: 1.24, tall: 1.06 }],
  petra: [{ hair: 0x2c2430, clothes: 0x5a6a48, pants: 0x4a3a30, skin: 0xd8a478, accent: 0xb8c060, staff: 0x8a5a30 }, { hair: 'tied', fem: true, eyes: 0x6a5a30, torso: 'leathers', weapon: 'bow', quiver: true, scarf: SLATE }],
  sorrel: [{ hair: 0xc8502c, clothes: 0x6a4a78, pants: 0x3a3040, skin: 0xf6d4b4, accent: 0x60d0b0, hat: 'wizard', hatColor: 0x4a3458, staff: 0x8a6a40 }, { hair: 'bob', fem: true, eyes: 0x3a8a5a, torso: 'gown', weapon: 'rod', scarf: 0xd89030, bulk: 0.9, tall: 0.94 }],
  oswin: [{ hair: 0x8a7a68, clothes: 0x9a8260, pants: 0x5a4a38, skin: 0xe8bc94, accent: 0xf0c860, staff: 0x6a4a2a }, { hair: 'bald', beard: 'full', eyes: 0x5a4a3a, torso: 'robe', weapon: 'staff', tabard: ORDER, bag: 0x6a4a30, bulk: 1.1 }],
  averil: [{ hair: 0xe8d490, clothes: EAST, pants: 0x3c4850, skin: 0xf6d8bc, accent: 0xe8c860, staff: 0x5a4438 }, { hair: 'swept', fem: true, eyes: 0x3a6ab0, torso: 'plate', plates: 0xb4c0cc, tabard: EAST, cape: 0x2c5a4c, weapon: 'spear', tall: 1.05 }],
  bett: [{ hair: 0x9a3a28, clothes: 0x7a4a30, pants: 0x4a4038, skin: 0xe8b48c, accent: 0xd8a040, staff: 0x6a4428 }, { hair: 'pigtails', fem: true, eyes: 0x4a6a3a, torso: 'leathers', weapon: 'axe', bare: true, plates: 0x8a6a4a, bulk: 1.16, tall: 1.06 }],
  tibb: [{ hair: 0x1e1a28, clothes: 0x4a4a5a, pants: 0x3a3438, skin: 0xc88c60, accent: 0xe8e4f0, hat: 'bandana', hatColor: 0xb8a0d0 }, { hair: 'short', eyes: 0x7a5a30, torso: 'tunic', weapon: 'dagger', scarf: 0xd8d0e8, bag: 0x5a4a3a, bulk: 0.84, tall: 0.86, size: 0.96 }],
  osric: [{ hair: 0xd8d4cc, clothes: 0x4a7080, pants: 0x5a4c3c, skin: 0xc89468, accent: 0xe0c890, hat: 'cap', hatColor: 0x3a4a58, staff: 0x9a7a50 }, { hair: 'short', beard: 'full', old: true, torso: 'coat', weapon: 'spear', bulk: 1.05 }],
  ingram: [{ hair: 0xa8a4a0, clothes: 0x3c5270, pants: 0x3a3a44, skin: 0xe0b088, accent: BRASS }, { hair: 'swept', beard: 'moustache', eyes: 0x4a5a6a, torso: 'coat', weapon: 'sword', cape: 0x30405a, plates: BRASS, bulk: 1.1, tall: 1.04 }],

  // ------------------------------------------------------------------ for hire
  greta: [{ hair: 0xd8b060, clothes: 0x7a5a6a, pants: 0x4a4038, skin: 0xf0c4a0, accent: BRASS }, { hair: 'bun', fem: true, eyes: 0x5a7a9a, torso: 'mail', tabard: 0x8a4a5a, weapon: 'hammer', shield: 0x8a4a5a, plates: 0xa0a4a8, bulk: 1.26, tall: 1.05 }],
  lucan: [{ hair: 0x3a2c28, clothes: 0x7a6a8a, pants: 0x4a4048, skin: 0xb07c54, accent: 0xe8d090, staff: 0x8a6a40 }, { hair: 'short', eyes: 0x4a3426, torso: 'robe', weapon: 'staff', scarf: 0xe0d8c4, bag: 0x5a4430, bulk: 0.94, tall: 1.05 }],
  fallow: [{ hair: 0x9a7a50, clothes: 0x6a5a3c, pants: 0x4a4434, skin: 0xe8b890, accent: 0xe8e4dc, hat: 'feather', hatColor: 0x4a5a3a, staff: 0x7a5a3a }, { hair: 'short', beard: 'moustache', eyes: 0x5a6a4a, torso: 'leathers', weapon: 'bow', quiver: true, cape: 0x4a5a3a }],
  wilmot: [{ hair: 0xe0dcd0, clothes: 0x3a5468, pants: 0x2c3844, skin: 0xf0d0b4, accent: 0xf0b050, hat: 'wizard', hatColor: 0x2c4456, staff: 0x7a6248 }, { hair: 'swept', beard: 'short', eyes: 0x4a7a8a, torso: 'robe', weapon: 'rod', scarf: 0xa84a3a, bulk: 0.94, tall: 1.06 }],
  hurley: [{ hair: 0x7a4a2c, clothes: 0xa8843c, pants: 0x4a4438, skin: 0xe8b48c, accent: 0xe8d8a0, staff: 0x6a4a34 }, { hair: 'swept', beard: 'moustache', eyes: 0x5a7a4a, torso: 'plate', plates: 0xb0a890, tabard: 0xa8843c, cape: 0x6a4a2c, weapon: 'spear', bulk: 1.1, tall: 1.06 }],
  edda: [{ hair: 0x2c2428, clothes: 0x5a6a5a, pants: 0x3a3a40, skin: 0x9a6a48, accent: BRASS }, { hair: 'tied', fem: true, eyes: 0x4a3426, torso: 'coat', weapon: 'sword', plates: 0x8a949c, scarf: 0xd8c078, bag: 0x5a4030 }],
  marlow: [{ hair: 0xd86a3a, clothes: 0xb84a5a, pants: 0xe0d0a8, skin: 0xf4d0b0, accent: 0xf0d060 }, { hair: 'spiky', eyes: 0x4a8a7a, torso: 'tunic', weapon: 'dagger', scarf: 0xf0d060, bulk: 0.88, tall: 0.98 }],
  aldous: [{ hair: 0x4a4440, clothes: 0x5a7088, pants: 0x4a4440, skin: 0xc8906c, accent: 0xe8dcc0, staff: 0x8a6a44 }, { hair: 'bald', beard: 'full', eyes: 0x5a5a4a, torso: 'leathers', apron: 0x8a6a48, weapon: 'axe', bare: true, plates: 0x7a6450, bulk: 1.24, tall: 1.03 }],
  clemence: [{ hair: 0xa8a098, clothes: 0xc8c0b0, pants: 0x5a5460, skin: 0xe8c0a0, accent: 0x5a8ab0, hat: 'hood', hatColor: 0x4a6a88, staff: 0x7a5c3c }, { hair: 'bun', fem: true, old: true, eyes: 0x5a7a90, torso: 'robe', apron: 0xece8dc, weapon: 'staff', bag: 0x5a6a78, bulk: 1.04, tall: 0.94 }],
  barrow: [{ hair: 0xb8b0a4, clothes: 0x7a7468, pants: 0x4a4640, skin: 0xd8a07c, accent: 0xc87a4a }, { hair: 'short', beard: 'moustache', old: true, eyes: 0x5a6a7a, torso: 'mail', tabard: 0x6a665c, weapon: 'hammer', shield: 0xa8a294, plates: 0x8a8880, bulk: 1.3, tall: 0.96 }],

  // ------------------------------------------------------------------ the road
  dodger: [{ hair: 0x4a3828, clothes: 0x7a6a54, pants: 0x4a4440, hat: 'bandana', hatColor: 0x8a5a3a }, { hair: 'short', beard: 'short', torso: 'tunic', weapon: 'dagger', scarf: 0x5a4a40 }],
  dodgerbow: [{ hair: 0x6a4a30, clothes: 0x6a6048, pants: 0x4a4038, hat: 'hood', hatColor: 0x5a5a40, accent: 0x8a8a60 }, { hair: 'short', torso: 'leathers', weapon: 'bow', quiver: true, bulk: 0.95 }],
  harl: [{ hair: 0x3a2820, clothes: WEST, pants: 0x4a4038, accent: 0x50a080 }, { hair: 'swept', beard: 'full', torso: 'coat', weapon: 'axe', cape: EAST, bulk: 1.18, tall: 1.04 }],
  deserter: [{ hair: 0x5a4a3a, clothes: 0x84484a, pants: 0x4a4444, accent: 0x8a8478 }, { hair: 'short', beard: 'short', torso: 'tunic', weapon: 'sword', steel: 0x9a948c }],
  deserterbow: [{ hair: 0x8a6a40, clothes: 0x84484a, pants: 0x4a4444, hat: 'cap', hatColor: 0x6a3a3c }, { hair: 'short', torso: 'tunic', weapon: 'bow', quiver: true }],
  torcher: [{ hair: 0x2a2024, clothes: 0x8a4420, pants: 0x3a2c28, hat: 'hood', hatColor: 0x6a3018, accent: 0xff9030, staff: 0x3a2820 }, { hair: 'short', torso: 'robe', weapon: 'staff', bag: 0x4a3828 }],
  bruiser: [{ hair: 0x3a3030, clothes: 0x6a5a4a, pants: 0x4a3c34, skin: 0xd8a078 }, { hair: 'bald', beard: 'moustache', torso: 'leathers', weapon: 'hammer', bare: true, steel: 0x8a8480, bulk: 1.38, tall: 1.08 }],

  // ------------------------------------------------------------------ the west
  westsword: [{ hair: 0x4a3a2c, clothes: WEST, pants: 0x3c3a44, hat: 'kettle', hatColor: 0xa8b0bc, accent: 0xf0d890 }, { hair: 'short', torso: 'mail', tabard: WEST, weapon: 'sword' }],
  westspear: [{ hair: 0x4a3a2c, clothes: WEST, pants: 0x3c3a44, hat: 'kettle', hatColor: 0xa8b0bc, accent: 0xf0d890 }, { hair: 'short', beard: 'moustache', torso: 'mail', tabard: WEST, weapon: 'spear' }],
  westbow: [{ hair: 0x6a5038, clothes: WEST, pants: 0x3c3a44, hat: 'coif', hatColor: 0x7a2830, accent: 0xf0d890, staff: 0x5a3a24 }, { hair: 'short', torso: 'tunic', weapon: 'bow', quiver: true }],
  westshield: [{ hair: 0x4a3a2c, clothes: WEST, pants: 0x3c3a44, hat: 'helm', hatColor: 0xa8b0bc, accent: WEST }, { hair: 'short', torso: 'plate', plates: 0x98a2b0, weapon: 'sword', shield: WEST, bulk: 1.16 }],
  westpriest: [{ hair: 0x6a5a4a, clothes: 0xd8ccb8, pants: 0x5a4a44, accent: 0xd04848, staff: 0x6a4a30 }, { hair: 'bun', fem: true, torso: 'robe', apron: WEST, weapon: 'staff', bag: 0x7a5a3a }],
  westhalberd: [{ hair: 0x4a3a2c, clothes: WEST, pants: 0x3c3a44, hat: 'helm', hatColor: 0x98a2b0, accent: 0x5a2028, staff: 0x4a3426 }, { hair: 'short', torso: 'plate', plates: 0x98a2b0, tabard: WEST, weapon: 'spear', tool: 'halberd', steel: 0xb8c0cc, bulk: 1.16, tall: 1.05 }],
  roderic: [{ hair: 0x3a2a26, clothes: 0x8a2830, pants: 0x3a3038, skin: 0xe4b48c, accent: 0xecc060, boots: 0x3a2a26 }, { hair: 'swept', beard: 'short', beardColor: 0x6a5a54, eyes: 0x5a6a48, torso: 'coat', cape: 0x6a1a24, plates: 0xd8a848, weapon: 'sword', bulk: 1.2, tall: 1.07 }],
  mott: [{ hair: 0x3a3030, clothes: 0x8a343a, pants: 0x3a3438, skin: 0xdca884, accent: 0xb8a070 }, { hair: 'bald', torso: 'coat', weapon: 'hammer', keys: true, bulk: 1.4, tall: 1.02 }],
  corvin: [{ hair: 0x2a2430, clothes: WEST, pants: 0x3a3440, skin: 0xf0c8a4, accent: 0xf0d080 }, { hair: 'swept', eyes: 0x7a3030, torso: 'plate', plates: 0xc0c8d4, tabard: WEST, cape: 0x7a1c28, weapon: 'sword', shield: WEST, bulk: 1.12, tall: 1.1 }],
  corvin2: [{ hair: 0x2a2430, clothes: WEST, pants: 0x3a3440, skin: 0xf0c8a4, accent: 0xf0d080 }, { hair: 'swept', eyes: 0x7a3030, torso: 'plate', plates: 0xc0c8d4, tabard: WEST, cape: 0x7a1c28, weapon: 'sword', bulk: 1.12, tall: 1.1 }],

  // ------------------------------------------------------------------ the east
  eastscout: [{ hair: 0xa88a50, clothes: 0x4a7a5a, pants: 0x4a4434, hat: 'hood', hatColor: 0x2e5a48, accent: 0xb8c878 }, { hair: 'short', torso: 'leathers', weapon: 'dagger', scarf: 0x2e5a48, bulk: 0.94 }],
  eastbow: [{ hair: 0xc8a860, clothes: EAST, pants: 0x4a4838, accent: 0xe0d088, staff: 0x9a7040 }, { hair: 'long', fem: true, torso: 'leathers', weapon: 'bow', quiver: true }],
  eastsword: [{ hair: 0x7a5a3a, clothes: EAST, pants: 0x3c4440, hat: 'coif', hatColor: 0x8a98a0, accent: 0xe8d890 }, { hair: 'short', torso: 'mail', tabard: EAST, weapon: 'sword', cape: 0x2c5a4c }],
  eastlance: [{ hair: 0xd8b878, clothes: EAST, pants: 0x3c4440, hat: 'helm', hatColor: 0xb8c4c8, accent: EAST }, { hair: 'short', torso: 'plate', plates: 0xa8b8bc, tabard: EAST, weapon: 'spear' }],
  eastwitch: [{ hair: 0x5a7a6a, clothes: 0x3a5a5a, pants: 0x2c3a3a, accent: 0xa0e0d0, staff: 0x7a8a50 }, { hair: 'long', fem: true, eyes: 0x60c0a0, torso: 'gown', weapon: 'rod', scarf: 0x7a9a50 }],
  eastknight: [{ hair: 0xc8a868, clothes: 0xece8dc, pants: 0x3c4440, hat: 'greathelm', hatColor: 0xb8c4c8, accent: 0x3a8a68 }, { hair: 'short', torso: 'plate', plates: 0xa8b8bc, tabard: 0xf0ece0, weapon: 'sword', shield: EAST, bulk: 1.18, tall: 1.06 }],
  plainknight: [{ hair: 0x5a4a3a, clothes: 0x6a6c72, pants: 0x4a4a50, boots: 0x3a383c, hat: 'greathelm', hatColor: 0x8e949c, accent: 0xa8a8a8 }, { hair: 'short', eyes: 0x6a7a80, torso: 'plate', plates: 0x8e949c, weapon: 'sword', shield: 0xf4f2ec, plain: true, bulk: 1.14, tall: 1.05 }],
  thorne: [{ hair: 0x7a7c80, clothes: 0x2c5a4c, pants: 0x3a4440, skin: 0xd8a884, accent: 0xc8b070, staff: 0x4a3a30 }, { hair: 'short', beard: 'short', eyes: 0x5a6a72, torso: 'plate', plates: 0x98a8a8, tabard: 0x2a5a4a, cape: 0x1e4034, weapon: 'spear', bulk: 1.14, tall: 1.13 }],
  herald: [{ hair: 0xa87838, clothes: 0xd8b048, pants: 0x2e6a50, accent: 0xf0d070, hat: 'feather', hatColor: 0x2e7a5a }, { hair: 'bob', torso: 'tunic', tabard: EAST, bulk: 0.94 }],
  ilse: [{ hair: 0x6e2c22, clothes: EAST, pants: 0xe4e0d4, skin: 0xf4d2b4, boots: 0x5a3a28, accent: 0xecc860, hat: 'circlet' }, { hair: 'crown', fem: true, eyes: 0x4a7048, torso: 'coat', cape: 0xeeeae0, short: true, weapon: 'sword', steel: 0xd0dae6, bulk: 0.92, tall: 0.98 }],
  poacher: [{ hair: 0x5a4030, clothes: 0x5a5438, pants: 0x443a2c, hat: 'hood', hatColor: 0x4a4a30, accent: 0x7a7a4a }, { hair: 'short', beard: 'short', torso: 'leathers', weapon: 'bow', quiver: true, cape: 0x4a4a30 }],

  // ------------------------------------------------------------------ the Order of the Span
  orderguard: [{ hair: 0x4a4440, clothes: ORDER, pants: 0x4a4650, hat: 'helm', hatColor: 0xd8c898, accent: 0x3a3a4a }, { hair: 'short', torso: 'plate', plates: 0xc8b888, tabard: ORDER, weapon: 'hammer', bulk: 1.18, tall: 1.05 }],
  orderchain: [{ hair: 0x3a3438, clothes: 0x4a4a58, pants: 0x3a3840, hat: 'coif', hatColor: ORDER, accent: BRASS }, { hair: 'short', torso: 'robe', tabard: ORDER, weapon: 'hammer', steel: 0x8a8a90, bulk: 1.08, cape: 0x3c3a48 }],
  orderchoir: [{ hair: 0x8a6a50, clothes: ORDER, pants: 0x5a5460, accent: BRASS, hat: 'hood', hatColor: 0x3f66a8, staff: 0x8a7a5a }, { hair: 'short', fem: true, torso: 'robe', weapon: 'staff', scarf: 0x3f66a8 }],
  ordermend: [{ hair: 0x9a8a78, clothes: 0x9a8260, pants: 0x5a4a38, accent: 0xf0c860, staff: 0x6a4a2a }, { hair: 'bald', torso: 'robe', tabard: 0xb03a34, scarf: 0xb03a34, weapon: 'staff' }],
  sapper: [{ hair: 0x3a3030, clothes: 0x5a5048, pants: 0x3c3634, hat: 'bandana', hatColor: ORDER, accent: 0xff9040 }, { hair: 'short', beard: 'short', torso: 'leathers', apron: 0x4a3a30, weapon: 'dagger', bag: 0x8a3020 }],
  quiet: [{ hair: 0x2a262c, clothes: 0x3e3c46, pants: 0x2c2a34, boots: 0x28242c, skin: 0xe8c4a4, hat: 'hood', hatColor: 0x34323c, accent: 0x5a5864 }, { hair: 'short', eyes: 0x8a98a8, torso: 'robe', weapon: 'dagger', mouth: 0xe8e4dc, steel: 0xc8d0dc, bulk: 0.96 }],
  crane: [{ hair: 0xb48a6a, clothes: ORDER, pants: 0x5a5048, skin: 0xd8a482, accent: BRASS, staff: 0x6a4a30 }, { hair: 'bald', eyes: 0x5a6a7a, torso: 'tunic', apron: 0x6a4830, weapon: 'hammer', steel: 0xa09a90, dusty: true, bulk: 1.46, tall: 1.12 }],
  calla: [{ hair: 0xe0c88c, clothes: 0xece4d4, pants: 0x5a5460, skin: 0xf0ccb0, accent: 0xffa040, staff: 0x4a3830 }, { hair: 'short', fem: true, eyes: 0x9a7a4a, burn: true, torso: 'robe', tabard: 0xf4eee0, singed: true, weapon: 'staff', tool: 'lamp', steel: 0x5a5058, bulk: 0.96, tall: 1.03 }],
  kell: [{ hair: 0x5a3a28, clothes: 0x6a5c4c, pants: 0x3c3634, skin: 0xd8a47c, hat: 'bandana', hatColor: 0xe0d8c4, accent: 0xff9040 }, { hair: 'short', eyes: 0x6a5a3a, torso: 'tunic', apron: 0x4a3426, weapon: 'dagger', bag: 0xb02c28, bulk: 0.9, tall: 0.92 }],
  prior: [{ hair: 0xc8c4bc, clothes: 0x3c3a4c, pants: 0x3a3440, accent: BRASS, hat: 'circlet', staff: 0x4a3a30 }, { hair: 'long', beard: 'full', old: true, torso: 'robe', tabard: ORDER, cape: 0x2c2a3c, weapon: 'staff', tall: 1.1 }],
  heron: [{ hair: 0x5a3a24, clothes: 0xc8d4d8, pants: 0x3a444c, hat: 'mask', hatColor: 0xf0f4f4, accent: 0xd8a848 }, { hair: 'tied', fem: true, torso: 'coat', cape: 0x8aa4b0, weapon: 'sword', plates: 0x9ab0bc, tall: 1.06 }],
  wren: [{ hair: 0x5a3a24, clothes: 0xc8d4d8, pants: 0x3a444c, accent: 0xd8a848 }, { hair: 'tied', fem: true, torso: 'coat', cape: 0x8aa4b0, weapon: 'sword', plates: 0x9ab0bc, tall: 1.06 }],
  ottoline: [{ hair: 0xd8d0c8, clothes: 0x4a4458, pants: 0x3a3440, accent: BRASS, staff: 0x5a4438 }, { hair: 'bun', fem: true, old: true, torso: 'plate', plates: 0xc8b070, tabard: ORDER, cape: 0x3a3448, weapon: 'hammer', steel: 0xd8a848, bulk: 1.18, tall: 1.12 }],
  ottoline2: [{ hair: 0xd8d0c8, clothes: 0x4a4458, pants: 0x3a3440, accent: BRASS, staff: 0x5a4438 }, { hair: 'long', fem: true, old: true, torso: 'plate', plates: 0xc8b070, tabard: ORDER, weapon: 'hammer', steel: 0xd8a848, bulk: 1.18, tall: 1.12 }],

  // ------------------------------------------------------------------ townspeople
  miller: [{ hair: 0xa89888, clothes: 0x8a6a7a, pants: 0x4a4038, accent: 0xe8e0d0 }, { hair: 'bun', fem: true, old: true, torso: 'gown', apron: 0xece4d4, bulk: 1.12 }],
  millhand: [{ hair: 0xc89a50, clothes: 0xa89878, pants: 0x5a4c40, hat: 'cap', hatColor: 0x7a6a54 }, { hair: 'short', torso: 'tunic', apron: 0xe0d8c4, bulk: 0.88, tall: 0.92 }],
  smith: [{ hair: 0x3a2a24, clothes: 0x7a5a44, pants: 0x4a4038, skin: 0xb88058 }, { hair: 'short', beard: 'full', torso: 'leathers', apron: 0x4a3a30, bare: true, bulk: 1.3 }],
  merchant: [{ hair: 0x6a4a3a, clothes: 0x4a6a4a, pants: 0x4a4038, accent: BRASS, hat: 'cap', hatColor: 0x7a3a4a }, { hair: 'short', beard: 'moustache', torso: 'coat', bag: 0x8a6a40, bulk: 1.12 }],
  keeper: [{ hair: 0x8a4a34, clothes: 0x4a5a7a, pants: 0x4a4038, accent: 0xe8e0d0 }, { hair: 'bun', fem: true, torso: 'gown', apron: 0xe8dcc8, bulk: 1.1 }],
  envoywest: [{ hair: 0x5a5048, clothes: 0x7a2430, pants: 0x3a3440, accent: 0xf0d890 }, { hair: 'swept', beard: 'moustache', torso: 'coat', cape: 0x5a1c24 }],
  envoyeast: [{ hair: 0xb89868, clothes: 0x2e6a58, pants: 0x3a4440, accent: 0xe8d890 }, { hair: 'long', fem: true, torso: 'gown', cape: 0x24504a }],
  constable: [{ hair: 0x4a3a30, clothes: 0x3a6a5a, pants: 0x3c4440, hat: 'kettle', hatColor: 0x8a9490, accent: 0xe8d890 }, { hair: 'short', beard: 'full', torso: 'mail', tabard: EAST, weapon: 'spear', bulk: 1.2 }],
  marrow: [{ hair: 0xe0dcd4, clothes: 0x4a6a58, pants: 0x3a3a34, accent: 0xa8d8a0, staff: 0x7a5a38 }, { hair: 'long', fem: true, old: true, torso: 'gown', weapon: 'staff', scarf: 0x8a6a90, bulk: 0.95 }],
  nell: [{ hair: 0xb89a78, clothes: 0x7a6a8a, pants: 0x4a4038, skin: 0xf0c4a0, accent: 0xe8dcc8 }, { hair: 'bun', fem: true, eyes: 0x5a7a4a, torso: 'gown', apron: 0xece4d0, weapon: 'dagger', tool: 'ladle', steel: 0x9a948c, bulk: 1.16, tall: 0.88 }],
  hob: [{ hair: 0xb8844c, clothes: 0xd8bc78, pants: 0x5a4a3a, skin: 0xd89c70, staff: 0x8a6a40 }, { hair: 'short', beard: 'full', eyes: 0x5a6a3a, torso: 'tunic', weapon: 'spear', tool: 'fork', steel: 0x8a8a90, bulk: 1.3, tall: 1.07 }],
  wat: [{ hair: 0xb87a3a, clothes: 0x7a8a6a, pants: 0x5a4a3a, skin: 0xeab890 }, { hair: 'short', eyes: 0x5a7a4a, torso: 'tunic', bulk: 0.92, tall: 1 }],
  penn: [{ hair: 0xe8e4dc, clothes: 0x34507c, pants: 0x3a3a48, skin: 0xf0c4a4, accent: 0xe0c070 }, { hair: 'bun', fem: true, torso: 'coat', chain: 0xe8b848, bulk: 1.26, tall: 0.96 }],
  ann: [{ hair: 0xeceae4, clothes: 0x8a8478, pants: 0x4a4038, skin: 0xf0cab0, accent: 0x6a9ab8 }, { hair: 'tied', fem: true, eyes: 0x6a94a8, torso: 'gown', scarf: 0x5080a8, bulk: 0.96, tall: 0.95 }],
  jackdaw: [{ hair: 0x1e1c26, clothes: 0x2c3a5e, pants: 0x2c2a34, skin: 0xf0c8a8, accent: 0xa8b0c0 }, { hair: 'swept', fem: true, eyes: 0x3a4a6a, torso: 'coat', weapon: 'dagger', scarf: 0x8a8c94, steel: 0xd0d8e4, bulk: 0.9, tall: 0.97 }],
  letter: [{ hair: 0x6a5040, clothes: 0x5a6a8a, pants: 0x4a4038, hat: 'cap', hatColor: 0x3a4a6a }, { hair: 'short', torso: 'coat', bag: 0x9a7a50 }],
  man: [{ hair: 0x5a4434, clothes: 0x7a7a5a, pants: 0x4a4038 }, { hair: 'short', torso: 'tunic' }],
  woman: [{ hair: 0x7a4a30, clothes: 0x9a5a5a, pants: 0x4a4038 }, { hair: 'tied', fem: true, torso: 'gown' }],
  diarist: [{ hair: 0x3c2c30, clothes: 0x5c6c8c, pants: 0x3a3a48, skin: 0xf0ccb0, accent: 0xe8e0d0 }, { hair: 'bob', fem: true, eyes: 0x4a6a5a, torso: 'gown', scarf: 0xb8a884, bulk: 0.94, tall: 0.98 }],
  huntsman: [{ hair: 0x8a5a34, clothes: 0x5a6a3a, pants: 0x4a3c2c, skin: 0xe0a880, accent: 0xc8a860, hat: 'cap', hatColor: 0x4a3a28 }, { hair: 'short', beard: 'full', torso: 'leathers', weapon: 'bow', quiver: true, bulk: 1.16, tall: 1.02 }],
  child: [{ hair: 0x9a6a3a, clothes: 0x5a8a9a, pants: 0x5a4a3a }, { hair: 'bob', torso: 'tunic', bulk: 0.72, tall: 0.7, size: 0.92 }],
};

/** What a promotion adds to how someone looks. */
const GRAND: Record<string, [Partial<Look>, Partial<Build>]> = {
  marshal: [{ clothes: 0x34507a }, { cape: 0xa83c34, plates: 0xd0b068, scarf: undefined }],
  reckoner: [{ clothes: 0x2e3444, accent: 0xe8d8a0 }, { cape: 0x20242e, scarf: 0xd8c890, steel: 0xd8e4f0 }],
  bulwark: [{ clothes: 0x5a6a88 }, { torso: 'plate', plates: 0xc4ccd8, cape: 0x3a5478 }],
  breaker: [{ clothes: 0x7a4a34 }, { torso: 'leathers', shield: undefined, tabard: undefined, plates: 0x9a6a44, bare: true, steel: 0x7a8494 }],
  deadeye: [{ clothes: 0x3a4a5a, hat: 'hood', hatColor: 0x2c3a4a, accent: 0x90b8d8 }, { cape: 0x2c3a4a, scarf: undefined }],
  trapper: [{ clothes: 0x6a5434, accent: 0xa8d060 }, { cape: 0x5a6a34, plates: 0x7a5a38 }],
  stormcaller: [{ clothes: 0x3a4a80, hatColor: 0x2c3868, accent: 0xf8e870 }, { cape: 0x2c3868 }],
  thornwitch: [{ clothes: 0x4a5a3a, hatColor: 0x34442c, accent: 0xd85a78 }, { cape: 0x34442c }],
  almoner: [{ clothes: 0xb8a078 }, { cape: 0xe8e0cc, scarf: 0xd8a848 }],
  lampbearer: [{ clothes: 0x6a4a34, accent: 0xffe080 }, { cape: 0xa84a28, plates: 0xd8a848 }],
  skylance: [{ clothes: 0x4a78a8, hat: 'helm', hatColor: 0xc8d4e0, accent: 0x5a90c8 }, { cape: 0x3a6898, tabard: 0x4a78a8 }],
  banneret: [{ clothes: 0x2e6a50 }, { cape: 0xd8b048, plates: 0xd8c070 }],
  shade: [{ clothes: 0x2c2a3a, hatColor: 0x2c2a3a, accent: 0xb090e0 }, { cape: 0x24222e, scarf: 0x6a4a9a }],
  trickster: [{ clothes: 0xa84a6a, hatColor: 0xe0b040, accent: 0x60d8c8 }, { scarf: 0xe0b040 }],
  reaver: [{ clothes: 0x5a2c28 }, { cape: 0x4a2422, plates: 0x6a6a74 }],
  woodward: [{ clothes: 0x4a6a3a }, { cape: 0x3a5a2c, plates: 0x8a7044 }],
  tidewalker: [{ clothes: 0x3a6a9a, hatColor: 0x2c4a6a }, { cape: 0x5a9ab8 }],
  undertow: [{ clothes: 0x2c4a4a, hatColor: 0x24383a }, { cape: 0x1e3436, plates: 0x5a7a7a }],
};

/** The same person with empty hands, for supper and for camp. A staff to walk with and a tool for work may stay. */
export const unarmed = (id: string) => (isPerson(id) && !id.endsWith('~') ? `${id}~` : id);
export function lookFor(id: string): One {
  if (id.endsWith('~')) {
    const [l, b] = lookFor(id.slice(0, -1));
    const keeps = b.tool ? b.tool !== 'lance' && b.tool !== 'halberd' : b.weapon === 'staff';
    return [l, { ...b, shield: undefined, ...(keeps ? {} : { weapon: undefined, tool: undefined }) }];
  }
  const [who, klass] = id.split(':');
  const p = PEOPLE[who] ?? PEOPLE.man;
  const g = klass ? GRAND[klass] : undefined;
  return g ? [{ ...p[0], ...g[0] }, { ...p[1], ...g[1] }] : p;
}
export const isPerson = (id: string) => id.split(':')[0].replace('~', '') in PEOPLE;
export const allLooks = () => Object.keys(PEOPLE);
export { DARK };
