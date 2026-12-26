/** The company: who they are, what they start as, and what each brings that nobody else does. */
export interface Person {
  id: string;
  name: string;
  full: string;
  klass: string;
  about: string;
  /** a passive of their own, whatever their class */
  own: string;
  weapon: string;
  armor: string;
  /** little differences from others of the same class */
  tweak?: Partial<Record<'hp' | 'mp' | 'atk' | 'mag' | 'def' | 'res' | 'spd', number>>;
  /** not part of the story: somebody who can be hired in camp to take the place of the lost (game/hire.ts) */
  hire?: boolean;
}
const P = (p: Person) => p;
export const CAST: Record<string, Person> = Object.fromEntries(
  [
    P({ id: 'joss', name: 'Joss', full: 'Joss Tarrant', klass: 'tollwarden', own: 'comrade', about: 'Sergeant at the Ninth Bridge. Keeps the toll ledger, and keeps it neatly.', weapon: 'garrisonsword', armor: 'coat' }),
    P({ id: 'dunstan', name: 'Dunstan', full: 'Dunstan Pike', klass: 'shieldman', own: 'steady', about: 'A farmer’s son from the west bank. Writes home every week, and is hungry the rest of the time.', weapon: 'mallet', armor: 'mail' }),
    P({ id: 'petra', name: 'Petra', full: 'Petra Quill', klass: 'hunter', own: 'surefoot', about: 'A poacher, serving five years as a bridge guard. Eleven months to go.', weapon: 'huntingbow', armor: 'coat' }),
    P({ id: 'sorrel', name: 'Sorrel', full: 'Sorrel', klass: 'hedgewitch', own: 'finisher', about: 'A hedge witch who was hiding in a mill. Loud for someone in hiding.', weapon: 'hazelrod', armor: 'coat' }),
    P({ id: 'oswin', name: 'Oswin', full: 'Brother Oswin', klass: 'friar', own: 'clearspring', about: 'A begging friar of the Order of the Span. Kind, tired, and careful about what he says.', weapon: 'begstaff', armor: 'coat' }),
    P({ id: 'averil', name: 'Averil', full: 'Averil Rook', klass: 'lancer', own: 'firstblood', about: 'A knight of the east who was given an order and did not follow it. Takes everything literally.', weapon: 'squirelance', armor: 'mail' }),
    P({ id: 'bett', name: 'Bett', full: 'Bett Crake', klass: 'cutter', own: 'surefoot', about: 'Ran the poachers in the wood until the wood got too crowded. Likes Petra more than she lets on.', weapon: 'fellingaxe', armor: 'leathers' }),
    P({ id: 'tibb', name: 'Tibb', full: 'Tibb Magpie', klass: 'cutpurse', own: 'clearhead', about: 'A thief from Hollin Ford, fifteen or so. Nothing they own has their own name on it.', weapon: 'stiletto', armor: 'leathers' }),
    P({ id: 'osric', name: 'Osric', full: 'Osric Fenn', klass: 'riverman', own: 'rested', about: 'A ferryman, forty years on the same crossing. Can’t tell you where it goes.', weapon: 'squirelance', armor: 'leathers' }),
    P({ id: 'ilse', name: 'Ilse', full: 'Princess Ilse', klass: 'princess', own: 'clearhead', about: 'Seventeen. Holds the east, and would like to be believed.', weapon: 'knightsword', armor: 'courtcoat' }),
    P({ id: 'ingram', name: 'Ingram', full: 'Captain Ingram Vale', klass: 'captain', own: 'laststand', about: 'Has commanded the Ninth Bridge for twenty-two years, and has never let it be polished.', weapon: 'marchblade', armor: 'mail' }),
    // for hire; no scene or battle may count on any of them
    P({ hire: true, id: 'greta', name: 'Greta', full: 'Greta Holm', klass: 'shieldman', own: 'gather', about: 'Carried barrels at an inn for twenty years. Says that a shield is lighter than a barrel.', weapon: 'mallet', armor: 'mail' }),
    P({ hire: true, id: 'lucan', name: 'Lucan', full: 'Brother Lucan', klass: 'friar', own: 'thrift', about: 'Took a vow of silence, and has broken it every day since.', weapon: 'begstaff', armor: 'coat' }),
    P({ hire: true, id: 'fallow', name: 'Fallow', full: 'Ned Fallow', klass: 'hunter', own: 'charge', about: 'Hunted geese for a living, until the geese learned to recognize him.', weapon: 'huntingbow', armor: 'coat' }),
    P({ hire: true, id: 'wilmot', name: 'Wilmot', full: 'Wilmot Ash', klass: 'hedgewitch', own: 'evenkeel', about: 'Has been thrown out of three villages, and sent two of them an apology.', weapon: 'hazelrod', armor: 'coat' }),
    P({ hire: true, id: 'hurley', name: 'Hurley', full: 'Rolf Hurley', klass: 'lancer', own: 'rested', about: 'Won one tournament, eleven years ago, and brings it up at every meal.', weapon: 'trainingspear', armor: 'mail' }),
    P({ hire: true, id: 'edda', name: 'Edda', full: 'Edda Carr', klass: 'tollwarden', own: 'watchful', about: 'Collected taxes for a living, and lost the job for letting people off.', weapon: 'garrisonsword', armor: 'mail' }),
    P({ hire: true, id: 'marlow', name: 'Marlow', full: 'Pip Marlow', klass: 'cutpurse', own: 'surefoot', about: 'A rope dancer whose traveling fair packed up and left during the act.', weapon: 'kitchenknife', armor: 'leathers' }),
    P({ hire: true, id: 'aldous', name: 'Aldous', full: 'Aldous Stave', klass: 'cutter', own: 'steady', about: 'Built ships until the shipyard closed. Still measures everybody by eye.', weapon: 'hatchet', armor: 'leathers' }),
    P({ hire: true, id: 'clemence', name: 'Clemence', full: 'Sister Clemence', klass: 'friar', own: 'steady', about: 'Nursed a whole village through a fever. Does not accept excuses.', weapon: 'begstaff', armor: 'coat' }),
    P({ hire: true, id: 'barrow', name: 'Barrow', full: 'Gus Barrow', klass: 'shieldman', own: 'mend', about: 'A stonemason with two bad knees and one very good shield.', weapon: 'mallet', armor: 'mail' }),
  ].map((p) => [p.id, p]),
);
