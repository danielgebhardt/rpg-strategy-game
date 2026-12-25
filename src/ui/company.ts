/** The company's page: who they are, what they wear, what they know, and what they could become. */
import { CAST } from '../data/cast';
import { CLASSES, PROMOTE_AT } from '../data/classes';
import { GEARS, nameOf, type Gear } from '../data/items';
import { PERKS } from '../data/perks';
import { skillTip, facts } from '../data/facts';
import { WEAPON } from '../data/words';
import { skillOf } from '../rules/battle';
import { canPromote, canWear, lookOf, openTalent, sheet, XP_LEVEL, type Hero, type Sheet } from '../rules/party';
import { bodyUrl, faceUrl } from '../view/figures';
import { sfx } from '../audio';
import { give, type Game } from '../game/save';
import { bar, button, h, img, set } from './dom';
import { tip } from './tips';
import { touch } from './touch';
import { ask, Win } from './window';

const STATS: [keyof Sheet & string, string, string][] = [
  ['mhp', 'HP', 'Health'], ['mmp', 'MP', 'For skills. Two come back each turn.'], ['atk', 'ATK', 'How hard blows and arrows land.'], ['mag', 'MAG', 'How hard spells land, and how well healing works.'],
  ['def', 'DEF', 'Taken off every blow.'], ['res', 'RES', 'Taken off every spell.'], ['spd', 'SPD', 'How soon the next turn comes.'], ['move', 'MOVE', 'Tiles in a turn.'], ['jump', 'JUMP', 'Height steps climbed at a time.'], ['eva', 'DODGE', 'Chance to dodge a blow from the front, in percent. Half as much from the side.'],
];
export type SlotName = 'weapon' | 'armor' | 'charm';
const SLOT_NAMES: Record<SlotName, string> = { weapon: 'Weapon', armor: 'Armor', charm: 'Charm' };

const an = (name: string) => `${/^[AEIOU]/.test(name) ? 'an' : 'a'} ${name}`;
const signed = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);

/** What a piece of gear says about itself, in a line. */
export function gearLine(g: Gear): string {
  const out: string[] = [];
  const add = (k: string, v?: number) => v && out.push(`${k} ${v > 0 ? '+' : ''}${v}`);
  add('ATK', g.atk);
  add('MAG', g.mag);
  add('DEF', g.def);
  add('RES', g.res);
  add('HP', g.hp);
  add('SPD', g.spd);
  add('MOVE', g.move);
  add('JUMP', g.jump);
  add('DODGE', g.eva);
  return out.join('  ');
}
/** Free pieces that would go in a slot, best first. */
export const options = (g: Game, x: Hero, slot: SlotName): Gear[] =>
  Object.keys(g.bag).map((id) => GEARS[id]).filter((q): q is Gear => !!q && q.slot === slot && canWear(x, q)).sort((a, b) => worth(b) - worth(a));
const worth = (q: Gear) => (q.atk ?? 0) + (q.mag ?? 0) + (q.def ?? 0) + (q.res ?? 0) * 0.7 + (q.spd ?? 0);
export function wear(g: Game, x: Hero, slot: SlotName, id: string | undefined) {
  if (x.gear[slot]) give(g, x.gear[slot]!, 1);
  delete x.gear[slot];
  if (id) {
    x.gear[slot] = id;
    give(g, id, -1);
  }
}
/** Puts the best free weapon and armor on everyone. Returns how many pieces changed hands. */
export function best(g: Game, only?: Hero): number {
  let n = 0;
  for (const x of only ? [only] : g.party) {
    if (x.lost) continue;
    for (const s of ['weapon', 'armor'] as const) {
      const [o] = options(g, x, s);
      const mage = CLASSES[x.klass].mag[1] > CLASSES[x.klass].atk[1];
      const v = (q?: Gear) => (q ? (s === 'weapon' ? (mage ? (q.mag ?? 0) * 3 + (q.atk ?? 0) : (q.atk ?? 0) * 3 + (q.mag ?? 0)) : worth(q)) : -1);
      if (o && v(o) > v(GEARS[x.gear[s] ?? ''])) wear(g, x, s, o.id), n++;
    }
  }
  return n;
}
/** Something waits for a choice here. */
export const waiting = (x: Hero) => !x.lost && (canPromote(x) || !!openTalent(x));

export function openCompany(g: Game, first?: string, changed: () => void = () => {}): Win {
  const w = new Win('The Company', 'company');
  let who = g.party.find((p) => p.id === first) ?? g.party[0];
  let slot: SlotName | null = null;
  let over: Gear | null | undefined;

  const statBox = h('div', 'cstats');
  const stats = () => {
    const now = sheet(who);
    const next = over === undefined || !slot ? now : sheet(who, { gear: { ...who.gear, [slot]: over?.id } });
    set(statBox, STATS.map(([k, n, t]) => {
      const [a, b] = [now[k] as number, next[k] as number];
      return tip(h('div', b > a ? 'up' : b < a ? 'down' : '', h('i', '', n), h('b', '', String(Math.round(b * 10) / 10)), b !== a && h('small', '', `${b > a ? '+' : ''}${Math.round((b - a) * 10) / 10}`)), `${n}\n${t}`);
    }));
  };
  const draw = () => {
    const p = CAST[who.id];
    const k = CLASSES[who.klass];
    const s = sheet(who);
    const roster = h('div', 'clist', g.party.map((x) =>
      button(`cl${x === who ? ' on' : ''}${x.lost ? ' off' : ''}`, () => {
        who = x;
        slot = null;
        over = undefined;
        sfx('tick');
        draw();
      }, img(faceUrl(lookOf(x))), h('div', '', h('b', '', CAST[x.id].name), h('small', '', x.lost ? 'Wounded for good' : `${CLASSES[x.klass].name} ${x.level}`)), waiting(x) && h('i', 'dot', '!'))),
      button('btn small', () => {
        const n = best(g);
        sfx(n ? 'ok' : 'no');
        changed();
        draw();
      }, 'Best gear for all'),
    );
    const talent = openTalent(who);
    const gear = (['weapon', 'armor', 'charm'] as const).map((q) => {
      const it = GEARS[who.gear[q] ?? ''];
      const n = options(g, who, q).length;
      return button(`gslot${slot === q ? ' on' : ''}`, () => {
        slot = slot === q ? null : q;
        over = undefined;
        sfx('tick');
        draw();
      }, h('i', '', SLOT_NAMES[q]), h('b', '', it?.name ?? 'Nothing'), h('small', '', it ? gearLine(it) || it.desc : '—'), n > 0 && h('em', '', `${n} more`));
    });
    const learned = k.skills.map(([lv, id]) => {
      const q = skillOf(id);
      const can = lv <= who.level;
      return tip(h('div', `sk${can ? '' : ' off'}`, h('b', '', q.name), h('small', '', can ? (q.mp ? `${q.mp} MP` : 'free') : `Level ${lv}`), h('p', '', q.desc)), skillTip(q));
    });
    const perks = [...new Set([...s.perks, ...(s.reaction ? [s.reaction] : [])])].filter((x) => PERKS[x]);
    const right = slot
      ? h('div', 'cpick', h('h3', '', `Choose: ${SLOT_NAMES[slot].toLowerCase()}`),
          [...options(g, who, slot), null].map((it) => {
            if (!it && !who.gear[slot!]) return null;
            const b = button('gopt', () => {
              // with a finger the first tap compares
              if (touch() && over !== it) {
                over = it;
                for (const e of b.parentElement!.children) e.classList.toggle('on', e === b);
                sfx('tick');
                return stats();
              }
              wear(g, who, slot!, it?.id);
              over = undefined;
              sfx('ok');
              changed();
              draw();
            }, h('b', '', it?.name ?? 'Take it off'), it && h('small', '', gearLine(it)), it && h('p', '', it.desc));
            b.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && ((over = it), stats()));
            b.addEventListener('pointerleave', (e) => e.pointerType !== 'touch' && ((over = undefined), stats()));
            if (touch()) b.append(h('span', 'again', it ? 'Tap again to wear it' : 'Tap again to take it off'));
            return b;
          }),
          !options(g, who, slot).length && h('p', 'dimp', slot === 'charm' ? 'No charms to spare. They come from people, deeds and hard battles, and are never for sale.' : 'Nothing better in the wagon. The merchant may have something.'),
        )
      : h('div', 'cknow', h('h3', '', 'Skills'), h('div', 'sks', learned), h('h3', '', 'Always'), h('div', 'pks', perks.map((x) => h('div', 'pk', h('b', '', PERKS[x].name), h('p', '', PERKS[x].desc)))));
    set(
      w.body,
      roster,
      h('div', 'cmain',
        h('div', 'chead',
          h('div', 'cbody', img(bodyUrl(lookOf(who)))),
          h('div', '',
            h('h3', '', p.full), h('div', 'cclass', `${k.name} · Level ${who.level}`), h('div', 'line', h('i', '', 'XP'), bar('xp', who.xp, XP_LEVEL), h('span', 'num', `${Math.floor(who.xp)}/${XP_LEVEL}`)),
            h('p', 'about', p.about),
            who.lost && h('p', 'lostp', 'Too badly wounded ever to fight again. They still travel with the company.'),
          ),
        ),
        canPromote(who) && !who.lost && button('btn main wide', () => void promote(), `Promote ${p.name}`),
        talent && !who.lost && h('div', 'ctalent', h('b', '', 'Choose one, for good'), h('div', '', talent.map((t) => button('gopt', () => {
          who.talents.push(t);
          sfx('level');
          changed();
          draw();
        }, h('b', '', PERKS[t].name), h('p', '', PERKS[t].desc))))),
        statBox,
        h('div', 'cgear', gear),
        !canPromote(who) && k.into && h('p', 'dimp', `Can be promoted at level ${PROMOTE_AT}: ${k.into.map((x) => CLASSES[x].name).join(' or ')}. Uses ${WEAPON[k.weapon].toLowerCase()}s.`),
      ),
      right,
    );
    stats();
  };
  const promote = async () => {
    if (await openPromotion(who)) {
      changed();
      draw();
    }
  };
  draw();
  return w;
}

/** The choice between two promotions. True once one is made. */
export function openPromotion(x: Hero): Promise<boolean> {
  return new Promise((r) => {
    const k = CLASSES[x.klass];
    const w = new Win(`A promotion for ${CAST[x.id].name}`, 'promo');
    let took = false;
    const now = sheet(x);
    set(
      w.body,
      h('p', 'lead', 'One of these, for good. Everything they already know stays with them.'),
      h('div', 'two', k.into!.map((id) => {
        const n = CLASSES[id];
        const s = sheet(x, { klass: id });
        const fresh = n.skills.filter((q) => !k.skills.some((o) => o[1] === q[1]));
        const perks = [...n.perks.filter((q) => !k.perks.includes(q)), ...(n.reaction && n.reaction !== k.reaction ? [n.reaction] : [])];
        return h('div', 'pcard',
          img(bodyUrl(`${x.id}:${id}`)),
          h('h3', '', n.name), h('p', 'about', n.desc),
          h('div', 'gains', STATS.filter(([q]) => (s[q] as number) !== (now[q] as number)).map(([q, l]) => h('span', '', `${l} ${signed(Math.round(((s[q] as number) - (now[q] as number)) * 10) / 10)}`))),
          fresh.map(([lv, q]) => h('div', 'pnew', h('b', '', skillOf(q).name), h('small', '', lv > x.level ? `Level ${lv}` : 'At once'), h('p', '', skillOf(q).desc), h('small', 'f', facts(skillOf(q)).join(' · ')))),
          perks.map((q) => h('div', 'pnew', h('b', '', PERKS[q].name), h('small', '', 'Always'), h('p', '', PERKS[q].desc))),
          button('btn main', async () => {
            if ((await ask(`${n.name}?`, `${CAST[x.id].name} becomes ${an(n.name)}, for good.`, ['Yes', 'Not yet'])) !== 0) return;
            x.klass = id;
            took = true;
            sfx('level');
            w.close();
          }, `Become ${an(n.name)}`),
        );
      })),
    );
    void w.closed.then(() => r(took));
  });
}
export { nameOf, SLOT_NAMES };
