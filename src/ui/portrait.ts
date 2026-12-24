/** The face beside what someone says. */
import { CAST } from '../data/cast';
import { VOICES } from '../data/voices';
import { faceUrl } from '../view/figures';
import { img } from './dom';
import type { Line } from '../rules/setup';

export type Mood = NonNullable<Line['mood']>;
export const lookOfVoice = (who: string) => (CAST[who] ? who : (VOICES[who]?.look ?? who));
export function portrait(who: string, _mood: Mood = 'plain', cls = 'portrait') {
  return img(faceUrl(lookOfVoice(who)), cls);
}
