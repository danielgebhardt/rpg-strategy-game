/** The face beside what someone says: painted for people (art/portrait.ts), the figure's own head for anything else. */
import { CAST } from '../data/cast';
import { VOICES } from '../data/voices';
import { hasPortrait, paintPortrait, type Mood } from '../art/portrait';
import { faceUrl } from '../view/figures';
import { img } from './dom';

export type { Mood };
export const lookOfVoice = (who: string) => (CAST[who] ? who : (VOICES[who]?.look ?? who));

const painted = new Map<string, string>();
function portraitUrl(look: string, mood: Mood): string {
  const key = `${look}/${mood}`;
  let u = painted.get(key);
  if (!u) {
    const p = paintPortrait(look, mood);
    const cv = document.createElement('canvas');
    cv.width = p.w;
    cv.height = p.h;
    const g = cv.getContext('2d')!;
    const d = g.createImageData(p.w, p.h);
    d.data.set(p.data);
    g.putImageData(d, 0, 0);
    u = cv.toDataURL();
    painted.set(key, u);
  }
  return u;
}
/** `who` is someone in the company (`joss`, or `joss:marshal` once promoted), a voice, or a look of people.ts. */
export function portrait(who: string, mood: Mood = 'plain', cls = 'portrait') {
  const look = lookOfVoice(who);
  return img(hasPortrait(look) ? portraitUrl(look, mood) : faceUrl(look), cls);
}
