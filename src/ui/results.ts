/** The page after a battle that was won: deeds, gold, finds, and who has grown. */
import { CAST } from '../data/cast';
import { CLASSES } from '../data/classes';
import { nameOf } from '../data/items';
import { skillOf } from '../rules/battle';
import { BEHIND, canPromote, catchUp, gain, lookOf, meanLevel, sheet, XP_LEVEL, type Hero } from '../rules/party';
import type { Battle } from '../rules/types';
import type { BattleDef } from '../rules/setup';
import { faceUrl } from '../view/figures';
import { give, type Game } from '../game/save';
import { bar, button, h, img, set } from './dom';
import { openCompany, waiting } from './company';
import { ask, Win } from './window';

export interface Outcome {
  gold: number;
  finds: string[];
  deeds: { text: string; ok: boolean; fresh: boolean; gold?: number; item?: string }[];
  heroes: { hero: Hero; from: { level: number; xp: number }; xp: number; levels: number; learned: string[]; up: string[]; fell: boolean; lost: boolean }[];
}
/** Writes what a won battle brings into the campaign, and says what it was. */
export function settle(g: Game, d: BattleDef, b: Battle): Outcome {
  const was = g.done[d.id];
  const out: Outcome = { gold: b.gold + (was ? Math.round((d.gold ?? 0) * 0.4) : (d.gold ?? 0)), finds: [...b.drops, ...(was ? [] : (d.items ?? []))], deeds: [], heroes: [] };
  for (const q of d.deeds) {
    const ok = q.ok(b);
    const fresh = ok && !was?.deeds.includes(q.id);
    out.deeds.push({ text: q.text, ok, fresh, gold: q.gold, item: q.item });
    if (!fresh) continue;
    out.gold += q.gold ?? 0;
    if (q.item) out.finds.push(q.item);
  }
  // what was used up in the battle is gone
  for (const [id, n] of Object.entries(g.bag)) if (id in b.bag || n > 0) if (b.bag[id] !== undefined) g.bag[id] = b.bag[id];
  for (const id of Object.keys(g.bag)) if (g.bag[id] <= 0) delete g.bag[id];
  g.gold += out.gold;
  for (const f of out.finds) give(g, f, 1);
  const went = g.party.filter((p) => b.units.some((u) => u.id === p.id && u.side === 'hero'));
  const mean = went.reduce((a, p) => a + (b.xp[p.id] ?? 0), 0) / Math.max(1, went.length);
  // those who fought come first: the others are measured by them
  const row = (p: Hero) => (went.includes(p) ? 0 : 1);
  for (const p of [...g.party].sort((p, q) => row(p) - row(q))) {
    if (p.lost) continue;
    const u = b.units.find((q) => q.id === p.id && q.side === 'hero');
    const fell = !!u && u.hp <= 0;
    const lost = fell && g.lasting;
    // those who stayed behind keep up, more or less
    const xp = Math.round(u ? Math.max(b.xp[p.id] ?? 0, mean * 0.5) + 15 : mean * 0.6 + 10);
    const from = { level: p.level, xp: p.xp };
    const old = sheet(p);
    const levels = lost ? 0 : gain(p, xp) + (u ? 0 : catchUp(p, meanLevel(went) - BEHIND));
    const now = sheet(p);
    if (u) p.battles++;
    p.felled += b.tally[`by:${p.id}`] ?? 0;
    if (lost) {
      p.lost = true;
      for (const s of ['weapon', 'armor', 'charm'] as const) if (p.gear[s]) give(g, p.gear[s]!, 1), delete p.gear[s];
    }
    out.heroes.push({
      hero: p, from, xp: lost ? 0 : xp, levels, fell, lost, learned: levels ? CLASSES[p.klass].skills.filter(([at]) => at > from.level && at <= p.level).map(([, id]) => skillOf(id).name) : [],
      up: levels ? (['mhp', 'atk', 'mag', 'def', 'res'] as const).filter((k) => now[k] > old[k]).map((k) => `${k === 'mhp' ? 'HP' : k.toUpperCase()} +${now[k] - old[k]}`) : [],
    });
  }
  const deeds = [...new Set([...(was?.deeds ?? []), ...d.deeds.filter((q) => q.ok(b)).map((q) => q.id)])];
  g.done[d.id] = { deeds, rounds: Math.min(was?.rounds ?? 99, b.round) };
  return out;
}

/** Whoever can be promoted from now on should not go into the next battle without knowing it. */
export async function askPromotion(g: Game) {
  const up = g.party.filter((p) => !p.lost && canPromote(p));
  if (!up.length) return;
  const names = up.map((p) => CAST[p.id].name);
  const who = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
  const n = await ask('Ready for a promotion', `${who} can be promoted now. A promotion is free, and it makes a big difference in the battles to come.`, ['Choose now', 'Later']);
  if (n === 0) await openCompany(g, up[0].id).closed;
}

export function showResults(d: BattleDef, b: Battle, o: Outcome): Promise<void> {
  const w = new Win(d.name, 'results', true);
  set(
    w.body,
    h('div', 'rl',
      h('h3', '', 'Written in the ledger'),
      h('p', 'about', `Won in ${b.round} round${b.round === 1 ? '' : 's'}${b.strikes < 3 ? `, with ${3 - b.strikes} line${b.strikes === 2 ? '' : 's'} struck out` : ''}.`),
      o.deeds.map((q) => h('div', `rdeed ${q.ok ? 'ok' : ''}`, h('i', '', q.ok ? '●' : '○'), h('span', '', q.text), h('small', '', q.fresh ? [q.gold ? `${q.gold} gold` : '', q.item ? nameOf(q.item) : ''].filter(Boolean).join(', ') : q.ok ? 'done before' : ''))),
      h('h3', '', 'Brought home'),
      h('p', 'rgold', `${o.gold} gold`),
      o.finds.length ? h('p', '', tally(o.finds)) : null,
    ),
    h('div', 'rr', o.heroes.map((q) =>
      h('div', `rh${q.lost ? ' lost' : ''}`, img(faceUrl(lookOf(q.hero))),
        h('div', '', h('div', 'rn', h('b', '', CAST[q.hero.id].name), h('small', '', `${CLASSES[q.hero.klass].name} ${q.hero.level}`), q.levels > 0 && h('em', '', q.levels > 1 ? `${q.levels} levels up` : 'Level up'), h('span', '', q.lost ? '' : `+${q.xp} XP`)),
          !q.lost && bar('xp', q.hero.xp, XP_LEVEL),
          h('small', q.lost ? 'bad' : '', q.lost ? 'Too badly wounded ever to fight again.' : [q.up.join('  '), q.learned.length ? `Learned ${q.learned.join(' and ')}` : '', waiting(q.hero) ? 'Has a choice to make in camp' : '', q.fell && !q.up.length ? 'Hurt, but will be ready for the next one' : ''].filter(Boolean).join('  ·  ') || ' '),
        )))),
    h('div', 'row full', button('btn main', () => w.close(), 'Continue', h('kbd', '', 'Enter'))),
  );
  (w.body.querySelector('.btn.main') as HTMLElement).focus();
  return w.closed;
}
const tally = (ids: string[]) => {
  const n = new Map<string, number>();
  for (const i of ids) n.set(i, (n.get(i) ?? 0) + 1);
  return [...n].map(([i, k]) => (k > 1 ? `${k} × ${nameOf(i)}` : nameOf(i))).join(', ');
};
