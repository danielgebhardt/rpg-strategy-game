/** Pages over the map: what somebody carries, trading, shops. */
import type { App } from '../game/app.ts';
import { button, el, hide, show, type Kid } from './dom.ts';
import { itemRow, unitCard, weaponFacts } from './cards.ts';
import { itemIcon, sign } from '../art/icons.ts';
import { sfx } from '../audio/sfx.ts';
import { canDrink, canUse, cls, drink, isWeapon, item, promote } from '../rules/battle.ts';
import { CLASSES } from '../rules/data.ts';
import type { Battle, Carried, Unit } from '../rules/types.ts';
import { ask } from './ask.ts';

export function sheet(app: App, title: Kid, body: HTMLElement, back: () => void, o: { class?: string; foot?: Kid[] } = {}) {
  const veil = show(app.ui, el('div', 'veil')), end = () => { hide(veil); back(); };
  veil.append(el('div', `page ${o.class ?? ''}`, el('header', {}, el('h2', {}, title), button(sign('close'), end, { class: 'x', sound: 'back', id: 'close' })), body, o.foot && el('div', 'keys', ...o.foot)));
  veil.addEventListener('click', (e) => { if (e.target === veil) end(); });
  return { veil, end, close: () => hide(veil) };
}
const BOOST: Record<string, string> = { hp: 'health', pow: 'strength', skl: 'skill', spd: 'speed', lck: 'luck', def: 'defense', res: 'resistance', mov: 'movement', con: 'build' };
export function itemsPage(app: App, b: Battle, u: Unit, on: { used: (say: { hp?: number; text?: string }) => void; back: () => void }) {
  const list = el('div', 'list'), info = el('div', 'info'); let picked: Carried | null = null;
  const paint = () => {
    list.replaceChildren(...u.items.map((c) => itemRow(c, { u, picked: c === picked, first: isWeapon(item(c)) && canUse(u, item(c)) && u.items.find((q) => isWeapon(item(q)) && canUse(u, item(q))) === c, on: () => { sfx('tap'); picked = c === picked ? null : c; paint(); } })));
    if (!picked) { info.replaceChildren(el('p', 'dim', 'Tap a thing to see what it does.')); return; }
    const c = picked, i = item(c), keys: HTMLElement[] = [];
    if (isWeapon(i) || i.kind === 'staff') keys.push(button('Take in hand', () => { u.items.splice(u.items.indexOf(c), 1); u.items.unshift(c); picked = null; paint(); }, { off: !canUse(u, i), class: 'main' }));
    else if (i.kind === 'use' && i.use !== 'sell' && i.use !== 'key' && i.use !== 'chest' && i.use !== 'door') keys.push(button('Use', () => {
      if (!canDrink(u, i)) { info.querySelector('.why')?.remove(); info.append(el('p', 'why', why(u, c))); return; }
      if (i.use === 'promote') { choosePath(app, u, (to) => { drink(b, u, c); promote(u, to); page.close(); on.used({ text: `${u.name} is a ${cls(u).name} now.` }); }); return; }
      const r = drink(b, u, c); page.close(); on.used(r.hp ? { hp: r.hp } : r.stat ? { text: `${u.name}'s ${BOOST[r.stat]} went up by ${r.n}.` } : { text: `${u.name} feels better.` });
    }, { off: !canDrink(u, i), class: 'main', id: 'use' }));
    keys.push(button('Throw away', () => void ask(app, `Throw the ${i.name} away for good?`, 'Throw away', 'Keep it').then((ok) => { if (ok) { u.items.splice(u.items.indexOf(c), 1); picked = null; paint(); } }), {}));
    info.replaceChildren(el('p', {}, isWeapon(i) ? [el('b', {}, weaponFacts(u, c)), el('br'), i.text] : i.text), el('div', 'keys', ...keys));
  };
  const page = sheet(app, `${u.name}'s things`, el('div', {}, list, info), on.back); paint();
}
const why = (u: Unit, c: Carried) => { const i = item(c); return !canUse(u, i) ? `${u.name} can't use this.` : i.use === 'heal' ? `${u.name} is in full health.` : i.use === 'cure' ? `${u.name} isn't poisoned.` : i.use === 'promote' ? (u.lead ? 'Tamsin\'s time will come in another way.' : cls(u).tier === 2 ? `${u.name} has been promoted already.` : `${u.name} has to reach level 10 first.`) : 'Not now.'; };
/** which way to go at a promotion */
export function choosePath(app: App, u: Unit, pick: (to: string) => void) {
  const to = cls(u).to ?? [], body = el('div', 'paths'); const s = sheet(app, `A new path for ${u.name}`, body, () => {});
  body.append(...to.map((id) => { const c = CLASSES[id]!, g = c.gain!; const e = el('button', { class: 'path', type: 'button' }, el('h3', {}, c.name), el('p', {}, c.text), el('div', 'gains', ...Object.entries(g).filter(([, n]) => n).map(([k, n]) => el('span', {}, BOOST[k] === 'strength' && c.magic ? 'magic' : BOOST[k], el('b', {}, `+${n}`)))), el('p', 'dim', `Moves ${c.move} · ${Object.keys(c.kinds).map((k) => ({ sword: 'swords', lance: 'lances', axe: 'axes', bow: 'bows', anima: 'elements', light: 'light', dark: 'dark', staff: 'staves' }[k])).join(', ')}`)); e.addEventListener('click', () => { sfx('pick'); void ask(app, `${u.name} becomes a ${c.name}?`, 'Yes', 'Not yet').then((ok) => { if (ok) { s.close(); pick(id); } }); }); return e; }));
}
export function tradePage(app: App, u: Unit, mates: Unit[], back: (did: boolean) => void) {
  let v = mates[0]!, did = false, held: [Unit, Carried | null] | null = null; const body = el('div', {});
  const paint = () => {
    const col = (w: Unit) => el('div', 'side', unitCard(w), el('div', 'list', ...w.items.map((c) => itemRow(c, { u: w, picked: held?.[1] === c, on: () => tap(w, c) })), w.items.length < 5 ? el('button', { class: `row empty${held && held[0] !== w ? ' open' : ''}`, type: 'button', on: () => tap(w, null) }, 'Empty') : null));
    body.replaceChildren(mates.length > 1 ? el('div', 'chips', ...mates.map((m) => el('button', { class: `chip${m === v ? ' on' : ''}`, type: 'button', on: () => { v = m; held = null; paint(); } }, m.name))) : '', el('div', 'trade', col(u), col(v)), el('p', 'dim', held ? 'Now tap what to swap it for, or an empty place.' : 'Tap a thing, then tap a place on the other side.'));
  };
  const tap = (w: Unit, c: Carried | null) => {
    sfx('tap'); if (!held) { if (c) held = [w, c]; paint(); return; }
    const [h, k] = held; if (h === w) { held = c && c !== k ? [w, c] : null; paint(); return; }
    if (k) { const i = h.items.indexOf(k); if (c) { const j = w.items.indexOf(c); h.items[i] = c; w.items[j] = k; } else { h.items.splice(i, 1); w.items.push(k); } did = true; sfx('gold'); }
    held = null; paint();
  };
  sheet(app, 'Trade', body, () => back(did), { class: 'wide' }); paint();
}
/** a counter: buying for one person, selling what they carry. `purse` has the gold and the wagon */
export function shopPage(app: App, purse: { gold: number; convoy: Carried[] }, u: Unit | null, goods: string[], back: (did: boolean) => void) {
  let tab: 'buy' | 'sell' = 'buy', did = false, at: string | null = null, sold: Carried | null = null; const body = el('div', {});
  const stuff = () => (u ? u.items : purse.convoy);
  const paint = () => {
    const rows = tab === 'buy' ? goods.map((id) => { const c = { id, uses: item(id).uses }, dear = item(id).price > purse.gold; return itemRow(c, { u: u ?? undefined, picked: at === id, off: dear, right: el('span', `price${dear ? ' low' : ''}`, `${item(id).price.toLocaleString('en-US')}`, el('small', {}, ' g')), on: () => { sfx('tap'); at = at === id ? null : id; paint(); } }); })
      : stuff().length ? stuff().map((c) => itemRow(c, { u: u ?? undefined, picked: sold === c, right: el('span', 'price', `${worth(c).toLocaleString('en-US')}`, el('small', {}, ' g')), on: () => { sfx('tap'); sold = sold === c ? null : c; paint(); } })) : [el('p', 'dim', 'Nothing to sell.')];
    const info = el('div', 'info');
    if (tab === 'buy' && at) { const id = at, i = item(id), dear = i.price > purse.gold; info.append(el('p', {}, isWeapon(i) ? [el('b', {}, weaponFacts(u, { id, uses: i.uses })), el('br'), i.text] : i.text), el('div', 'keys', button(`Buy for ${i.price.toLocaleString('en-US')} gold`, () => { if (dear) return; purse.gold -= i.price; did = true; sfx('gold'); if (u && u.items.length < 5) u.items.push({ id, uses: i.uses }); else purse.convoy.push({ id, uses: i.uses }); paint(); }, { class: 'main', off: dear, id: 'buy' })), u && u.items.length >= 5 ? el('p', 'dim', `${u.name}'s hands are full, so it goes to the wagon.`) : ''); }
    if (tab === 'sell' && sold) { const c = sold; info.append(el('p', {}, item(c).text), el('div', 'keys', button(`Sell for ${worth(c).toLocaleString('en-US')} gold`, () => { const L = stuff(); L.splice(L.indexOf(c), 1); purse.gold += worth(c); did = true; sold = null; sfx('gold'); paint(); }, { class: 'main', off: !worth(c) }))); }
    body.replaceChildren(el('div', 'tabs', ...(['buy', 'sell'] as const).map((t) => el('button', { class: t === tab ? 'on' : '', type: 'button', on: () => { sfx('tap'); tab = t; at = null; sold = null; paint(); } }, t === 'buy' ? 'Buy' : 'Sell')), el('span', 'gold', `${purse.gold.toLocaleString('en-US')} gold`)), el('div', 'list tall', ...rows), info);
  };
  sheet(app, goods.some((g) => isWeapon(item(g))) ? 'Armory' : 'Shop', body, () => back(did), { class: 'shop' }); paint();
}
export const worth = (c: Carried) => { const i = item(c); return i.price ? Math.floor((i.price * (c.uses / i.uses)) / 2) : 0; };
export { itemIcon };
