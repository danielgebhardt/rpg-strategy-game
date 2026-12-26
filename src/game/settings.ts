/** What the player likes, kept apart from the saves. */
import { volumes } from '../audio';

export interface Settings {
  music: number;
  sound: number;
  /** how fast battles play: 1, 2 or 4 */
  speed: number;
  /** a second click before an order is carried out */
  confirm: boolean;
  /** choose the way to face by itself at the end of a turn */
  autoFace: boolean;
  shake: boolean;
  /** letters a second in talks, 0 = at once */
  text: number;
  /** lower picture quality, for a cooler laptop */
  saver: boolean;
  /** the tiles foes can hit are marked: stays as it was from one battle to the next */
  danger: boolean;
}
export const DEFAULTS: Settings = { music: 0.6, sound: 0.7, speed: 1, confirm: true, autoFace: false, shake: true, text: 60, saver: false, danger: false };
const KEY = 'ninthbridge.settings.v1';
export const settings: Settings = { ...DEFAULTS };
export function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, unknown>;
    for (const k of Object.keys(DEFAULTS) as (keyof Settings)[]) if (typeof s[k] === typeof DEFAULTS[k]) (settings as unknown as Record<string, unknown>)[k] = s[k];
  } catch {
    /* the defaults will do */
  }
  if (![1, 2, 4].includes(settings.speed)) settings.speed = 1;
  volumes(settings.music, settings.sound);
}
export function saveSettings() {
  volumes(settings.music, settings.sound);
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* private window */
  }
}
