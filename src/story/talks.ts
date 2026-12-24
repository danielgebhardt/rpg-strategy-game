/** SPOILERS. Talks in camp: two or three people, when they have something to say. */
export interface TalkDef {
  id: string;
  who: string[];
  /** there once this battle is won, and gone when `until` is */
  after: string;
  until?: string;
  /** another talk that has to come first */
  need?: string;
  title: string;
  /** lines as in a scene (game/stage.ts), only talking */
  text: string;
  gives?: string;
}
export const TALKS: TalkDef[] = [];
