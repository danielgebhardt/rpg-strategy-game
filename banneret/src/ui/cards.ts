/** The panels that say something about a person, a weapon, a tile or a fight to come. */
import { el, type Kid } from './dom.ts';
import { itemIcon, kindIcon, sign } from '../art/icons.ts';
import { face } from '../art/faces.ts';
import { aid, armed, canUse, cls, isWeapon, item, movement, speed, stat, terrain, triangle, type Forecast } from '../rules/battle.ts';
import { CLASSES, rankOf, STATS, type Kind, type Stat } from '../rules/data.ts';
import type { Battle, Carried, Unit } from '../rules/types.ts';

export const STAT_NAME: Record<Stat, string> = { hp: 'Health', pow: 'Strength', skl: 'Skill', spd: 'Speed', lck: 'Luck', def: 'Defense', res: 'Resistance', con: 'Build' };
export const STAT_SHORT: Record<Stat, string> = { hp: 'HP', pow: 'Str', skl: 'Skl', spd: 'Spd', lck: 'Lck', def: 'Def', res: 'Res', con: 'Bld' };
export const powName = (u: Unit) => (cls(u).magic ? 'Magic' : 'Strength');
export const KIND_NAME: Record<Kind, string> = { sword: 'Sword', lance: 'Lance', axe: 'Axe', bow: 'Bow', anima: 'Elements', light: 'Light', dark: 'Dark', staff: 'Staff' };

export function hpBar(hp: number, max: number, o: { after?: number; wide?: boolean } = {}) {
  const p = (n: number) => `${Math.max(0, Math.min(100, (n / max) * 100))}%`, low = hp / max <= 0.34;
  return el('div', { class: `hpbar${low ? ' low' : ''}` }, el('i', { style: `width:${p(hp)}` }), o.after !== undefined && o.after < hp && el('b', { style: `left:${p(o.after)};width:${((hp - Math.max(0, o.after)) / max) * 100}%` }));
}
export const faceOf = (u: Unit) => face(u.face ?? u.look ?? `${u.sworn ? 'sworn' : u.side}:${u.cls}:${u.id}`);
/** the short card: who it is, how they are, what they hold */
export function unitCard(u: Unit, o: { note?: Kid } = {}) {
  const w = armed(u) ?? u.items[0];
  return el('div', `card unit ${u.side}`, el('div', 'mug', faceOf(u)), el('div', 'who',
    el('div', 'line', el('b', 'name', u.name), el('span', 'cls', `${cls(u).name} · Lv ${u.level}`)),
    el('div', 'line', el('span', 'hp', el('small', {}, 'HP'), el('b', {}, u.hp), el('small', {}, `/${u.stats.hp}`)), hpBar(u.hp, u.stats.hp)),
    o.note ? el('div', 'line note', o.note) : el('div', 'line gear', w ? [itemIcon(w.id), el('span', {}, item(w).name), u.side !== 'enemy' && el('small', {}, String(w.uses))] : el('span', {}, 'Unarmed'), ...(u.status ?? []).map((s) => el('em', `st ${s.kind}`, { poison: 'Poisoned', sleep: 'Asleep', silence: 'Silenced', ward: 'Warded' }[s.kind])), u.carries && el('em', 'st', 'Carrying'))));
}
export function groundCard(b: Battle, x: number, y: number) {
  const t = terrain(b, x, y), no = t.cost.foot >= 99;
  return el('div', 'card ground', el('b', 'name', t.name), el('span', 'facts', no ? (t.cost.fly < 99 ? 'Only fliers can cross' : 'Nobody can cross') : t.def || t.avo || t.heal ? [t.def ? el('span', {}, 'Defense ', el('b', {}, `+${t.def}`)) : null, t.avo ? el('span', {}, 'Avoid ', el('b', {}, `+${t.avo}`)) : null, t.heal ? el('span', {}, 'Heals ', el('b', {}, `${t.heal}%`)) : null] : t.cost.foot > 1 ? 'Slow to cross' : 'No cover'));
}
/** what a weapon does, in one line of numbers */
export function weaponFacts(u: Unit | null, c: Carried): string {
  const i = item(c); if (i.kind === 'staff' || !isWeapon(i)) return i.text;
  const r = i.range!; return `Might ${i.mt} · Hit ${i.hit}${i.crit ? ` · Crit ${i.crit}` : ''} · Weight ${i.wt} · Range ${r[0] === r[1] ? r[0] : `${r[0]}–${r[1]}`}${u && !canUse(u, i) ? ` · Needs rank ${i.rank}` : ''}`;
}
export function itemRow(c: Carried, o: { u?: Unit; on?: () => void; picked?: boolean; right?: Kid; off?: boolean; first?: boolean } = {}) {
  const i = item(c), low = i.uses > 1 && c.uses <= Math.max(1, i.uses * 0.15);
  const e = el('button', { class: `row item${o.picked ? ' picked' : ''}${o.off ? ' off' : ''}`, type: 'button' }, itemIcon(c.id), el('span', 'label', i.name, o.first && el('em', 'st', 'in hand')), o.right ?? el('span', `uses${low ? ' low' : ''}`, `${c.uses}`, el('small', {}, `/${i.uses}`)));
  if (o.on) e.addEventListener('click', (q) => { q.stopPropagation(); o.on!(); });
  return e;
}
const arrow = (t: number) => (t ? el('i', { class: `tri ${t > 0 ? 'good' : 'bad'}` }, t > 0 ? '▲' : '▼') : null);
/** the fight to come, side by side */
export function forecastCard(b: Battle, a: Unit, d: Unit, f: Forecast) {
  void b;
  const lossA = f.d.can ? f.d.dmg * f.d.times : 0, lossD = f.a.dmg * f.a.times;
  const side = (u: Unit, o: Forecast['a'], loss: number, right: boolean) => { const w = o.weapon ?? armed(u); return el('div', `fc ${u.side}${right ? ' right' : ''}`, el('div', 'mug', faceOf(u)), el('div', 'names', el('b', {}, u.name), el('span', 'wp', w ? [itemIcon(w.id), item(w).name, arrow(o.can ? o.tri : triangle(item(w), undefined))] : 'Unarmed')), el('div', 'health', el('b', {}, u.hp), loss > 0 ? [el('span', 'to', '→'), el('b', { class: u.hp - loss <= 0 ? 'zero' : '' }, Math.max(0, u.hp - loss))] : null), hpBar(u.hp, u.stats.hp, { after: u.hp - loss })); };
  const num = (o: Forecast['a'], k: 'dmg' | 'hit' | 'crit') => (!o.can ? '–' : k === 'dmg' ? [String(o.dmg), o.times > 1 ? el('em', {}, `×${o.times}`) : null, o.eff ? el('em', 'eff', '!') : null] : `${o[k]}`);
  const r = (label: string, k: 'dmg' | 'hit' | 'crit') => el('div', 'cmp', el('b', { class: k }, num(f.a, k)), el('span', {}, label), el('b', { class: k }, num(f.d, k)));
  return el('div', 'forecast', el('div', 'sides', side(a, f.a, lossA, false), side(d, f.d, lossD, true)), el('div', 'nums', r('Damage', 'dmg'), r('Hit %', 'hit'), r('Crit %', 'crit')));
}
/** the long page: everything about one person */
export function unitPage(b: Battle | null, u: Unit, extra?: Kid) {
  const c = cls(u), cap = c.cap, w = armed(u), wi = w && item(w), help = b ? aid(b, u) : null;
  const S = STATS.filter((s) => s !== 'hp').map((s) => { const v = stat(u, s), was = u.stats[s]; return el('div', 'stat', el('span', {}, s === 'pow' ? powName(u) : STAT_NAME[s]), el('b', { class: v >= cap[s] ? 'max' : v < was ? 'down' : v > was ? 'upp' : '' }, v), el('div', 'bar', el('i', { style: `width:${(v / 27) * 100}%` }), el('u', { style: `left:${(cap[s] / 27) * 100}%` }))); });
  const n = (k: string, v: Kid) => el('div', 'big', el('b', {}, v), el('span', {}, k));
  const atk = wi ? stat(u, 'pow') + wi.mt! : null, hit = wi ? wi.hit! + stat(u, 'skl') * 2 + Math.floor(stat(u, 'lck') / 2) + (help?.hit ?? 0) : null;
  return el('div', `page unitpage ${u.side}`,
    el('header', {}, el('div', 'mug big', faceOf(u)), el('div', {}, el('h2', {}, u.name), el('p', {}, `${c.name} · Level ${u.level}`), el('div', 'line', el('span', 'hp', el('small', {}, 'HP'), el('b', {}, u.hp), el('small', {}, `/${u.stats.hp}`)), hpBar(u.hp, u.stats.hp)), u.side === 'player' && el('div', 'line xp', el('small', {}, `Experience ${u.exp}`), el('div', 'xpbar', el('i', { style: `width:${u.exp}%` }))))),
    el('div', 'bigs', n('Attack', atk ?? '–'), n('Hit', hit ?? '–'), n('Avoid', speed(u, wi) * 2 + stat(u, 'lck') + (help?.avo ?? 0)), n('Crit', wi ? wi.crit! + Math.floor(stat(u, 'skl') / 2) + (c.crit ?? 0) + (help?.crit ?? 0) : '–'), n('Move', movement(u))),
    el('div', 'stats', ...S),
    el('div', 'ranks', ...(Object.entries(u.wexp) as [Kind, number][]).filter(([k]) => c.kinds[k] !== undefined).map(([k, v]) => el('span', { class: 'rank', title: KIND_NAME[k] }, kindIcon(k), KIND_NAME[k], ' ', el('b', {}, rankOf(v) ?? '–')))),
    el('h3', {}, 'Carries'), el('div', 'list', ...(u.items.length ? u.items.map((i) => itemRow(i, { u, first: i === w })) : [el('p', 'dim', 'Nothing')])),
    el('p', 'dim about', CLASSES[u.cls]!.text), extra);
}
export const act = (icon: string, label: string, on: () => void, o: { class?: string; off?: boolean } = {}) => el('button', { class: `act ${o.class ?? ''}${o.off ? ' off' : ''}`, type: 'button', on: (e) => { e.stopPropagation(); on(); } }, sign(icon), el('span', {}, label));
