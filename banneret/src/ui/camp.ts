/** The pages between battles: who comes along, what they carry, who has become friends. */
import type { App } from '../game/app.ts';
import type { Game } from '../game/save.ts';
import { keep } from '../game/save.ts';
import type { Battle, Unit } from '../rules/types.ts';
import type { Def } from '../story/battles.ts';
import { BATTLES } from '../story/battles.ts';
import { BONDS, CAST } from '../story/cast.ts';
import { SCENES } from '../story/scenes.ts';
import { joins } from '../rules/setup.ts';
import { button, el, hide, quotes, show } from './dom.ts';
import { itemRow, unitCard, unitPage } from './cards.ts';
import { itemsPage, sheet, tradePage } from './pages.ts';
import { settingsList } from './settings.ts';
import { notice } from './notes.ts';
import { sign } from '../art/icons.ts';
import { face } from '../art/faces.ts';
import { sfx } from '../audio/sfx.ts';
import { talk } from '../game/talk.ts';

const RANK = ['–', 'C', 'B', 'A'];
/** the company as if it stood in a battle, for the rules that need one */
const asBattle = (g: Game): Battle => ({ id: 'p0', rows: ['.'], turn: 1, phase: 'player', units: g.co.units, gone: [], gold: g.co.gold, seed: 1, goal: { kind: 'rout' }, flags: {}, bonds: g.co.bonds, ranks: g.co.ranks, convoy: g.co.convoy, casual: g.co.casual, found: [] });
export type Talk = { key: string; rank: number; a: string; b: string };
/** pairs who have something to say to each other now */
export function talksOpen(g: Game): Talk[] {
  const here = new Set(g.co.units.map((u) => u.id)), out: Talk[] = [];
  for (const [key, at] of Object.entries(BONDS)) { const [a, b] = key.split('+') as [string, string], r = g.co.ranks[key] ?? 0; if (r < 3 && here.has(a) && here.has(b) && (g.co.bonds[key] ?? 0) >= at[r]! && SCENES[`${key}:${r + 1}`]) out.push({ key, rank: r + 1, a, b }); }
  return out;
}
export function friendsPage(app: App, g: Game, back: () => void) {
  const body = el('div', 'friends'), here = new Map(g.co.units.map((u) => [u.id, u]));
  const paint = () => {
    const open = new Set(talksOpen(g).map((t) => t.key)), rows = Object.entries(BONDS).filter(([k]) => k.split('+').every((id) => here.has(id))).map(([k, at]) => ({ k, at, r: g.co.ranks[k] ?? 0, n: g.co.bonds[k] ?? 0 })).sort((x, y) => Number(open.has(y.k)) - Number(open.has(x.k)) || y.r - x.r || y.n / y.at[Math.min(2, y.r)]! - x.n / x.at[Math.min(2, x.r)]!);
    body.replaceChildren(el('p', 'dim', 'People who fight side by side grow close. Friends within three tiles of each other hit and dodge better.'), el('div', 'list pals', ...rows.map(({ k, at, r, n }) => {
      const [a, b] = k.split('+') as [string, string], ready = open.has(k), goal = at[Math.min(2, r)]!, was = r ? at[r - 1]! : 0, part = r >= 3 ? 1 : Math.max(0, Math.min(1, (n - was) / (goal - was)));
      const e = el('button', { class: `row pair${ready ? ' ready' : ''}`, type: 'button' }, el('div', 'mug', face(a)), el('div', 'mug flip', face(b)), el('span', 'label', el('b', {}, `${here.get(a)!.name} and ${here.get(b)!.name}`), el('div', 'heart', el('i', { style: `width:${part * 100}%` }))), ready ? el('span', 'talkit', sign('talk'), 'Talk') : el('b', 'rk', RANK[r]!));
      e.addEventListener('click', () => { if (!ready) { sfx('warn'); return; } sfx('open'); const t = talksOpen(g).find((q) => q.key === k)!; page.veil.style.display = 'none'; void (async () => { await app.fade(1, 0.25); await talk(app, `${k}:${t.rank}`); g.co.ranks[k] = t.rank; keep(g); void app.fade(0, 0.3); page.veil.style.display = ''; sfx('join'); await notice(app, `${here.get(a)!.name} and ${here.get(b)!.name} are closer now: rank ${RANK[t.rank]}.`); paint(); })(); });
      return e;
    })), rows.length ? '' : el('p', 'dim', 'Nobody here knows anybody else well yet.'));
  };
  const page = sheet(app, 'Friends', body, back); paint();
}
/** what stays in the wagon, and what one person carries */
function wagonPage(app: App, g: Game, u: Unit, back: () => void) {
  const body = el('div', {}), paint = () => {
    const w = [...g.co.convoy].sort((a, b) => a.id.localeCompare(b.id) || b.uses - a.uses);
    body.replaceChildren(el('h3', {}, `${u.name} carries`), el('div', 'list', ...(u.items.length ? u.items.map((c) => itemRow(c, { u, on: () => { u.items.splice(u.items.indexOf(c), 1); g.co.convoy.push(c); sfx('pick'); paint(); } })) : [el('p', 'dim', 'Nothing')])),
      el('h3', {}, 'In the wagon'), el('div', 'list tall', ...(w.length ? w.map((c) => itemRow(c, { u, off: u.items.length >= 5, on: () => { if (u.items.length >= 5) { sfx('warn'); return; } g.co.convoy.splice(g.co.convoy.indexOf(c), 1); u.items.push(c); sfx('pick'); paint(); } })) : [el('p', 'dim', 'The wagon is empty.')])), el('p', 'dim', 'Tap an item to move it to the other side.'));
  };
  sheet(app, 'Wagon', body, back); paint();
}
export function companyPage(app: App, g: Game, back: () => void) {
  const body = el('div', {}), paint = () => { body.replaceChildren(el('div', 'list cards', ...g.co.units.map((u) => { const c = unitCard(u); c.addEventListener('click', () => { sfx('open'); one(u); }); return c; }))); };
  const page = sheet(app, 'Company', body, () => { keep(g); back(); }); paint(); void page;
  const one = (u: Unit) => {
    const v = show(app.ui, el('div', 'veil')), end = () => { hide(v); keep(g); paint(); }, again = () => { hide(v, true); one(u); }, e = unitPage(asBattle(g), u, el('div', 'keys', button('Items', () => itemsPage(app, asBattle(g), u, { used: (s) => { keep(g); void (s.text ? notice(app, s.text) : Promise.resolve()).then(again); }, back: again }), { id: 'things' }), button('Trade', () => { const m = g.co.units.filter((q) => q !== u); if (m.length) tradePage(app, u, m, again); }, { id: 'trade' }), button('Wagon', () => wagonPage(app, g, u, again), { id: 'wagon' })));
    v.append(e); e.append(button(sign('close'), end, { class: 'x', sound: 'back', id: 'close' })); v.addEventListener('click', (q) => { if (q.target === v) end(); });
  };
}
/** who goes into a battle */
export function prepare(app: App, g: Game, d: Def, go: (picked: string[] | null) => void, back: () => void) {
  const later = joins(d), all = g.co.units.filter((u) => !later.has(u.id)), fixed = Object.values(d.start), mine = new Set(all.map((u) => u.id)), must = new Set(fixed.filter((id) => mine.has(id))), slots = (d.slots ?? 99) - (fixed.length - must.size), few = all.length > slots;
  const free = slots - [...must].length, on = new Set(all.filter((u) => must.has(u.id)).map((u) => u.id)); for (const u of all) if (!on.has(u.id) && on.size < slots && [...on].filter((x) => !must.has(x)).length < free) on.add(u.id);
  const body = el('div', 'prep'), paint = () => {
    body.replaceChildren(el('div', 'goalbox', el('b', {}, d.goalText), el('span', {}, quotes(d.how ?? 'Lost if Tamsin falls.'))),
      el('h3', {}, few ? `Who comes along? ${on.size} of ${slots}` : 'Everybody comes along'),
      el('div', 'crowd', ...all.map((u) => { const e = el('button', { type: 'button', class: `head${on.has(u.id) ? ' on' : ''}${must.has(u.id) ? ' must' : ''}` }, el('div', 'mug', face(u.id)), el('b', {}, u.name), el('small', {}, `Lv ${u.level}`)); e.addEventListener('click', () => { if (!few || must.has(u.id)) { sfx('warn'); return; } if (on.has(u.id)) on.delete(u.id); else if (on.size < slots) on.add(u.id); else { sfx('warn'); return; } sfx('tap'); paint(); }); return e; })));
  };
  const page = sheet(app, d.name, body, back, { foot: [button('Company', () => companyPage(app, g, paint), { id: 'pcompany' }), button([sign('attack'), 'To battle'], () => { page.close(); go(few ? [...on] : null); }, { class: 'red go', id: 'battle' })] }); paint();
}
export function campMenu(app: App, g: Game, leave: () => void) {
  const h = Math.floor(g.seconds / 3600), m = Math.floor(g.seconds / 60) % 60;
  const page = sheet(app, 'Menu', el('div', 'bmenu', el('div', 'tally', el('span', {}, el('b', {}, g.done.length), 'battles won'), el('span', {}, el('b', {}, g.turns), 'turns'), el('span', {}, el('b', {}, `${h}:${String(m).padStart(2, '0')}`), 'played')), el('p', 'dim', g.co.casual ? 'Casual: whoever falls is back after the battle.' : 'Classic: whoever falls is gone for good.'), el('h3', {}, 'Settings'), settingsList(), el('p', 'dim', 'Everything is saved by itself, also in the middle of a battle.'), el('div', 'keys', button('Back to the title', () => { page.close(); keep(g); leave(); }, { id: 'totitle' }))), () => {});
}
export { BATTLES, CAST };
