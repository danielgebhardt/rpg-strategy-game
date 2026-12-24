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
  heron: V('The Heron', 'heron'),
  d1: V('Deserter', 'deserter'),
  d2: V('Deserter', 'bruiser'),
  d3: V('Deserter', 'torcher'),
  w1: V('Western Regular', 'westsword'),
  man: V('Farmer', 'man'),
  woman: V('Woman', 'woman'),
  child: V('Child', 'child'),
};
