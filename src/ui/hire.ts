/** People for hire, once the company has lost some for good. Only in games with lasting losses. */
import { CAST } from '../data/cast';
import { CLASSES } from '../data/classes';
import { GEARS } from '../data/items';
import { PERKS } from '../data/perks';
import { lookOf, type Hero } from '../rules/party';
import { goHome, hire, NUMBER, offers, room } from '../game/hire';
import { type Game } from '../game/save';
import { bodyUrl, faceUrl } from '../view/figures';
import { sfx } from '../audio';
import { button, h, img, set } from './dom';
import { statTiles } from './company';
import { Win } from './window';

export function openHire(g: Game, tier: number, changed: () => void = () => {}): Win {
  goHome(g);
  const w = new Win('People for Hire', 'shop hire');
  let pick: string | null = null;
  const draw = (told?: Hero) => {
    const all = offers(g, tier);
    const left = room(g);
    const on = all.find((q) => q.hero.id === pick) ?? all[0];
    const how = left ? `The company has room for ${left === 1 ? 'one more person' : `${NUMBER[left]} more people`}.` : 'The company is big enough again. If you lose somebody else, you can come back here.';
    const p = on && CAST[on.hero.id];
    set(
      w.body,
      h('div', 'tabs', h('p', 'lead', told ? `${CAST[told.id].name} has joined the company. ${how}` : how), h('span', 'purse', `${g.gold} gold`)),
      left > 0 && on && h('div', 'shopc',
        h('div', 'slist', all.map(({ hero, price }) => button(`sit hi${hero === on.hero ? ' on' : ''}${price > g.gold ? ' off' : ''}`, () => {
          pick = hero.id;
          sfx('tick');
          draw();
        }, img(faceUrl(lookOf(hero))), h('b', '', CAST[hero.id].name), h('small', '', `${CLASSES[hero.klass].name} ${hero.level}`), h('span', '', `${price}`)))),
        h('div', 'sinfo',
          h('div', 'chead', h('div', 'cbody', img(bodyUrl(lookOf(on.hero)))), h('div', '', h('h3', '', p.full), h('div', 'cclass', `${CLASSES[on.hero.klass].name} · Level ${on.hero.level}`), h('p', 'about', p.about))),
          h('p', '', CLASSES[on.hero.klass].desc),
          h('p', '', h('b', '', `${PERKS[p.own].name}: `), PERKS[p.own].desc),
          h('p', 'dimp', `Brings: ${[on.hero.gear.weapon, on.hero.gear.armor].map((id) => GEARS[id!].name).join(' and ')}.`),
          statTiles(on.hero),
          h('div', 'row', g.gold < on.price && h('span', 'short', `${on.price - g.gold} gold short`), button(`btn main${g.gold < on.price ? ' off' : ''}`, () => {
            if (!hire(g, on.hero.id, tier)) return sfx('no');
            sfx('good');
            pick = null;
            changed();
            draw(g.party.at(-1));
          }, `Hire ${p.name} for ${on.price}`)),
        ),
      ),
    );
  };
  draw();
  return w;
}
