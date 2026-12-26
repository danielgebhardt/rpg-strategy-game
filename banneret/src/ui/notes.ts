/** Short news during a battle: what somebody got, what they learned, how they grew. */
import type { App } from '../game/app.ts';
import { el, hide, quotes, show, type Kid } from './dom.ts';
import { faceOf, powName, STAT_NAME } from './cards.ts';
import { sfx } from '../audio/sfx.ts';
import { cls } from '../rules/battle.ts';
import { STATS } from '../rules/data.ts';
import type { LevelUp } from '../rules/battle.ts';
import type { Unit } from '../rules/types.ts';

/** stays until it is tapped, or for as long as it takes to read */
const until = (app: App, e: HTMLElement, s: number) => new Promise<void>((r) => { let done = false; const end = () => { if (done) return; done = true; r(); }; e.addEventListener('click', end); void app.wait(s).then(end); });
export async function notice(app: App, what: Kid | Kid[]) {
  const kids = (Array.isArray(what) ? what : [what]).map((k) => (typeof k === 'string' ? quotes(k) : k)), veil = show(app.ui, el('div', 'veil clear')), box = show(veil, el('div', 'notice', el('span', {}, kids)));
  const n = kids.filter((k) => typeof k === 'string').join('').length; await until(app, veil, 1.1 + n * 0.035); hide(box); hide(veil); await app.wait(0.12);
}
export async function gained(app: App, u: Unit, n: number, up?: LevelUp) {
  if (n <= 0 || u.hp <= 0) return;
  const before = up ? (u.level >= 20 ? 100 - n : u.exp + 100 - n) : u.exp - n, bar = el('i', { style: `width:${before}%` }), num = el('b', {}, before), veil = show(app.ui, el('div', 'veil clear')), box = show(veil, el('div', 'expbox', el('span', {}, 'EXP'), el('div', 'xpbar', bar), num));
  await app.wait(0.18); let last = before; const T = Math.min(0.75, 0.2 + n * 0.012);
  await app.tween(T, (k) => { const v = Math.round(before + n * k); if (v !== last && v % 3 === 0) sfx('exp'); last = v; bar.style.width = `${v > 100 ? v - 100 : v}%`; num.textContent = String(v >= 100 && up ? v - 100 : v); });
  await until(app, veil, 0.4); hide(box); hide(veil); await app.wait(0.1);
}
export async function levelUp(app: App, u: Unit, up: LevelUp) {
  const rows = STATS.map((s) => { const g = up.gains[s] ?? 0; return el('div', 'grow', el('span', {}, s === 'pow' ? powName(u) : STAT_NAME[s]), el('b', {}, u.stats[s] - g), g ? el('em', {}, `+${g}`) : null); }).filter((_, i) => STATS[i] !== 'con' || up.gains.con);
  const veil = show(app.ui, el('div', 'veil dim')), lv = el('b', {}, up.level - 1), box = show(veil, el('div', 'levelup', el('div', 'top', el('div', 'mug big', faceOf(u)), el('div', {}, el('span', 'cap', 'Level up'), el('h2', {}, u.name), el('p', {}, cls(u).name, ' · Level ', lv))), el('div', 'grid', ...rows)));
  sfx('level'); await app.wait(0.45); lv.textContent = String(up.level); lv.classList.add('pop'); await app.wait(0.3);
  const gains = STATS.filter((s) => up.gains[s]); for (const s of gains) { const i = STATS.indexOf(s), r = rows[i]; if (!r) continue; r.classList.add('up'); r.querySelector('b')!.textContent = String(u.stats[s]); sfx('exp'); await app.wait(0.16); }
  await until(app, veil, 6); hide(box); hide(veil); await app.wait(0.15);
}
