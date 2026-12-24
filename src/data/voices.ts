/** SPOILERS. Everyone who speaks and isn't in the company: the name over their lines and what they look like (art/people.ts, or a foe's look). */
export interface Voice {
  name: string;
  look: string;
}
export const VOICES: Record<string, Voice> = {
  harl: { name: 'Harl', look: 'harl' },
};
