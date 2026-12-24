/** The merchant: what the story has brought to the stall so far, and what can be sold back at half price. */
import { CAST } from '../data/cast';
import { GEARS, THINGS, type Gear, type Thing } from '../data/items';
import { WEAPON } from '../data/words';
import { canWear, lookOf, sheet, type Hero } from '../rules/party';
import { faceUrl } from '../view/figures';
import { sfx } from '../audio';
import { give, type Game } from '../game/save';
import { button, h, img, set } from './dom';
import { gearLine, wear } from './company';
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
    return Object.values(GEARS).filter((q) => q.price > 0 && q.slot === (tab === 'Weapons' ? 'weapon' : 'armor') && (q.from ?? 0) <= tier && (q.from ?? 0) >= tier - 6 && g.party.some((p) => !p.lost && canWear(p, q))).sort((a, b) => (a.kind ?? a.weight ?? '').localeCompare(b.kind ?? b.weight ?? '') || b.price - a.price);
  };
  const isGear = (x: Gear | Thing): x is Gear => 'slot' in x;
  /** how much better a hero would be off with it */
  const diff = (p: Hero, q: Gear) => {
    const a = sheet(p);
    const b = sheet(p, { gear: { ...p.gear, [q.slot]: q.id } });
    return (['atk', 'mag', 'def', 'res', 'spd'] as const).map((k) => [k.toUpperCase(), Math.round((b[k] - a[k]) * 10) / 10] as const).filter(([, n]) => n !== 0);
  };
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
    if (!pick || !list.includes(pick)) pick = list[0] ?? null;
    const sell = tab === 'Sell';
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
        }, h('b', '', x.name), h('small', '', isGear(x) ? `${x.kind ? WEAPON[x.kind] : x.weight === 'heavy' ? 'Heavy' : 'Light'}  ${gearLine(x)}` : x.desc), g.bag[x.id] > 0 && h('em', '', `have ${g.bag[x.id]}`), h('span', '', `${sell ? Math.floor(x.price / 2) : x.price}`))) : h('p', 'dimp', sell ? 'Nothing to sell.' : 'Nothing today.')),
        pick && h('div', 'sinfo',
          h('h3', '', pick.name), h('p', 'about', pick.desc),
          isGear(pick) && h('div', 'who', g.party.filter((p) => !p.lost && canWear(p, pick as Gear)).map((p) => {
            const q = pick as Gear;
            const on = p.gear[q.slot] === q.id;
            const d = diff(p, q);
            const good = d.reduce((a, [k, n]) => a + n * (k === 'SPD' ? 2 : 1), 0) > 0;
            return h('div', 'wrow', img(faceUrl(lookOf(p))), h('b', '', CAST[p.id].name), h('span', on ? 'same' : good ? 'up' : 'down', on ? 'wears it' : d.length ? d.map(([k, n]) => `${k} ${n > 0 ? '+' : ''}${n}`).join('  ') : 'no change'),
              !sell && !on && button('btn small', () => {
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
                g.gold += Math.floor(pick!.price / 2);
                give(g, pick!.id, -1);
                sfx('coin');
                changed();
                draw();
              }, `Sell for ${Math.floor(pick.price / 2)}`))
            : h('div', 'row', !isGear(pick) && button(`btn${g.gold < pick.price * 5 ? ' off' : ''}`, () => buy(pick!, 5), `Five for ${pick.price * 5}`), button(`btn main${g.gold < pick.price ? ' off' : ''}`, () => buy(pick!), `Buy for ${pick.price}`)),
        ),
      ),
    );
  };
  draw();
  return w;
}
