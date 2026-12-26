/** The settings, the same page everywhere. */
import { el } from './dom.ts';
import { keepSettings, settings } from '../game/settings.ts';
import { again } from './teach.ts';
import { sfx } from '../audio/sfx.ts';
import { canFull, full, isFull } from './phone.ts';
import { volume } from '../audio/music.ts';
export function settingsList(): HTMLElement {
  const box = el('div', 'settings');
  const row = (name: string, note: string, opts: [string, unknown][], get: () => unknown, set: (v: never) => void) => el('div', 'set', el('div', {}, el('b', {}, name), el('span', {}, note)), el('div', 'seg', ...opts.map(([t, v]) => el('button', { type: 'button', class: get() === v ? 'on' : '', on: () => { set(v as never); keepSettings(); volume(); sfx('tap'); paint(); } }, t))));
  const paint = () => box.replaceChildren(
    row('Battle scenes', 'Off shows every fight on the map.', [['On', true], ['Off', false]], () => settings.scenes, (v) => { settings.scenes = v; }),
    row('Speed', 'How fast people move.', [['Normal', 1], ['Fast', 1.5], ['Faster', 2.2]], () => settings.speed, (v) => { settings.speed = v; }),
    row('End turn by itself', 'Once nobody has anything left to do.', [['On', true], ['Off', false]], () => settings.autoEnd, (v) => { settings.autoEnd = v; }),
    row('Lessons', 'Short tips the first time something matters.', [['On', true], ['Off', false]], () => settings.lessons, (v) => { settings.lessons = v; if (v) again(); }),
    row('Text', 'How fast people talk.', [['Slow', 0.6], ['Normal', 1], ['At once', 9]], () => settings.text, (v) => { settings.text = v; }),
    row('Music', '', [['Off', 0], ['Quiet', 0.3], ['Normal', 0.6], ['Loud', 1]], () => settings.music, (v) => { settings.music = v; }),
    row('Sounds', '', [['Off', 0], ['Quiet', 0.4], ['Normal', 0.8]], () => settings.sound, (v) => { settings.sound = v; }),
    canFull() ? row('Full screen', '', [['On', true], ['Off', false]], isFull, (v) => { void full(v).then(paint); }) : '');
  paint(); return box;
}
