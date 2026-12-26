/** The merchant: what the story has brought to the stall so far, and what can be sold back at half price. */
import { CAST } from '../data/cast';
import { GEARS, THINGS, type Gear, type Thing } from '../data/items';
import { WEAPON } from '../data/words';
import { canWear, lookOf } from '../rules/party';
import { faceUrl } from '../view/figures';
import { sfx } from '../audio';
import { changes, wear } from '../game/gear';
import { give, type Game } from '../game/save';
import { button, h, img, set } from './dom';
import { changeLine, gearLine, ruleLine, ruleOf } from './company';
import { Win } from './window';

const TABS = ['Supplies', 'Weapons', 'Armor', 'Sell'] as const;

export function openShop(g: Game, tier: number, changed: () => void = () => {}): Win {
  const w = new Win('The Merchant', 'shop');
  let tab: (typeof TABS)[number] = 'Supplies';
  let pick: Gear | Thing | null = null;
  const stock = (): (Gear | Thing)[] => {
    if (tab === 'Supplies') return Object.values(THINGS).filter((t) => (t.from ?? 0) <= tier);
    if (tab === 'Sell') return Object.keys(g.bag).map((id) => GEARS[id] ?? THINGS[id]).filter((x) => x && x.price > 0);
    // the newest two or three of a kind; what nobody here can use isn't shown
    return Object.values(GEARS).filter((q) => q.price > 0 && !q.old && q.slot === (tab === 'Weapons' ? 'weapon' : 'armor') && (q.from ?? 0) <= tier && (q.from ?? 0) >= tier - 6 && g.party.some((p) => !p.lost && canWear(p, q))).sort((a, b) => (a.kind ?? a.weight ?? '').localeCompare(b.kind ?? b.weight ?? '') || b.price - a.price);
  };
  const isGear = (x: Gear | Thing): x is Gear => 'slot' in x;
  /** sold since the page was opened: it can be had back for the same money */
  const sold: Record<string, number> = {};
  const half = (x: Gear | Thing) => Math.floor(x.price / 2);
  const buy = (x: Gear | Thing, n = 1) => {
    if (g.gold < x.price * n) return sfx('no');
    g.gold -= x.price * n;
    give(g, x.id, n);
    sfx('coin');
    changed();
    draw();
  };
  const draw = () => {
    const list = stock();
    const sell = tab === 'Sell';
    // never choose the next thing to sell: a second press would sell that too
    if (!pick || !list.includes(pick)) pick = sell ? null : (list[0] ?? null);
    const gone = sell ? Object.keys(sold).map((id) => GEARS[id] ?? THINGS[id]) : [];
    const short = (cost: number) => (g.gold < cost ? h('span', 'short', `${cost - g.gold} gold short`) : null);
    set(
      w.body,
      h('div', 'tabs', TABS.map((t) => button(`tab${t === tab ? ' on' : ''}`, () => {
        tab = t;
        pick = null;
        sfx('tick');
        draw();
      }, t)), h('span', 'purse', `${g.gold} gold`)),
      h('div', 'shopc',
        h('div', 'slist', list.length ? list.map((x) => button(`sit${x === pick ? ' on' : ''}${!sell && x.price > g.gold ? ' off' : ''}`, () => {
          pick = x;
          sfx('tick');
          draw();
        }, h('b', '', x.name), h('small', '', isGear(x) ? `${x.kind ? WEAPON[x.kind] : x.weight === 'heavy' ? 'Heavy' : 'Light'}  ${[gearLine(x), ...ruleOf(x).map((p) => p.name)].join('  ·  ')}` : x.desc), g.bag[x.id] > 0 && h('em', '', `have ${g.bag[x.id]}`), h('span', '', `${sell ? half(x) : x.price}`))) : h('p', 'dimp', sell ? 'Nothing to sell.' : 'Nothing today.'),
          gone.length > 0 && [h('h3', 'soldhead', 'Sold just now'), ...gone.map((x) => h('div', 'soldrow', h('b', '', x.name), sold[x.id] > 1 && h('em', '', `${sold[x.id]} of them`), button(`btn small${g.gold < half(x) ? ' off' : ''}`, () => {
            if (g.gold < half(x)) return sfx('no');
            g.gold -= half(x);
            give(g, x.id, 1);
            if (--sold[x.id] <= 0) delete sold[x.id];
            sfx('coin');
            changed();
            draw();
          }, `Take it back for ${half(x)}`)))]),
        !pick && sell && list.length > 0 && h('div', 'sinfo', h('p', 'dimp', 'Choose something to sell. Until you leave, you can have it back for the same money.')),
        pick && h('div', 'sinfo',
          h('h3', '', pick.name), h('p', 'about', pick.desc), isGear(pick) && ruleLine(pick),
          isGear(pick) && h('div', 'who', g.party.filter((p) => !p.lost && canWear(p, pick as Gear)).map((p) => {
            const q = pick as Gear;
            const on = p.gear[q.slot] === q.id;
            return h('div', 'wrow', img(faceUrl(lookOf(p))), h('b', '', CAST[p.id].name), h('span', 'chg', on ? h('span', 'same', 'Wears it') : changeLine(changes(p, q.slot, q.id))),
              !sell && !on && button(`btn small${g.gold < q.price ? ' off' : ''}`, () => {
                if (g.gold < q.price) return sfx('no');
                g.gold -= q.price;
                give(g, q.id, 1);
                wear(g, p, q.slot, q.id);
                sfx('coin');
                changed();
                draw();
              }, 'Buy and wear'));
          })),
          sell
            ? h('div', 'row', button('btn main', () => {
                g.gold += half(pick!);
                give(g, pick!.id, -1);
                sold[pick!.id] = (sold[pick!.id] ?? 0) + 1;
                sfx('coin');
                changed();
                draw();
              }, `Sell for ${half(pick)}`))
            : h('div', 'row', short(pick.price), !isGear(pick) && button(`btn${g.gold < pick.price * 5 ? ' off' : ''}`, () => buy(pick!, 5), `Five for ${pick.price * 5}`), button(`btn main${g.gold < pick.price ? ' off' : ''}`, () => buy(pick!), `Buy for ${pick.price}`)),
        ),
      ),
    );
  };
  draw();
  return w;
}
