/** SPOILERS. Everyone who speaks and isn't in the company: the name over their lines and what they look like (art/people.ts, or a foe's look). */
export interface Voice {
  name: string;
  look: string;
}
const V = (name: string, look: string): Voice => ({ name, look });
export const VOICES: Record<string, Voice> = {
  harl: V('Harl', 'harl'),
  deserter: V('Deserter', 'deserter'),
  miller: V('Miller Agnes', 'miller'),
  hand1: V('Mill Hand', 'millhand'),
  keeper: V('Hanna', 'keeper'),
  merchant: V('Merchant', 'merchant'),
  carrier: V('Letter Carrier', 'letter'),
  envoywest: V('Lord Pell', 'envoywest'),
  envoyeast: V('Lady Aumery', 'envoyeast'),
  guard1: V('Envoy’s Guard', 'eastsword'),
  corvin: V('Ser Corvin', 'corvin'),
  coyle: V('Lieutenant Coyle', 'eastsword'),
  bettfoe: V('Bett', 'bett'),
  constable: V('Constable Brill', 'constable'),
  marrow: V('Old Marrow', 'marrow'),
  prior: V('Prior Wendel', 'prior'),
  ottoline: V('Dame Ottoline', 'ottoline'),
  heron: V('The Heron', 'heron'),
  d1: V('Deserter', 'deserter'),
  d2: V('Deserter', 'bruiser'),
  d3: V('Deserter', 'torcher'),
  w1: V('Western Regular', 'westsword'),
  /** without the mask. The box keeps her old name until somebody in the story says the other one. */
  wren: V('The Heron', 'wren'),
  e1: V('Eastern Guard', 'eastsword'),
  e2: V('Eastern Guard', 'eastsword'),
  e3: V('Eastern Longbow', 'eastbow'),
  e4: V('Eastern Longbow', 'eastbow'),
  c1: V('Cantor', 'orderchoir'),
  c2: V('Cantor', 'orderchoir'),
  man: V('Farmer', 'man'),
  woman: V('Woman', 'woman'),
  child: V('Child', 'child'),
};
