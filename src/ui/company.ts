/** The company's page: who they are, what they wear, what they know, and what they could become. */
import { CAST } from '../data/cast';
import { CLASSES, PROMOTE_AT } from '../data/classes';
import { GEARS, nameOf, type Gear } from '../data/items';
import { PERKS } from '../data/perks';
import { skillTip, facts } from '../data/facts';
import { WEAPON } from '../data/words';
import { skillOf } from '../rules/battle';
import { canPromote, lookOf, openTalent, sheet, XP_LEVEL, type Hero } from '../rules/party';
import { bodyUrl, faceUrl } from '../view/figures';
import { sfx } from '../audio';
import { best, better, changes, options, STATS, swap, wear, worn, type SlotName } from '../game/gear';
import type { Game } from '../game/save';
import { bar, button, h, img, set } from './dom';
import { openHelp } from './pages';
import { tip } from './tips';
import { touch } from './touch';
import { ask, Win } from './window';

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
/** The rule that comes with a weapon, if it has one. */
export const ruleOf = (g: Gear) => (g.slot === 'weapon' ? (g.perks ?? []).map((p) => PERKS[p]).filter(Boolean) : []);
export const ruleLine = (g: Gear) => ruleOf(g).map((p) => h('p', 'rule', h('b', '', `${p.name}: `), p.desc));
/** What changes, in green and red. */
export const changeLine = (c: { name: string; n: number }[]) => (c.length ? c.map((q) => h('span', q.n > 0 ? 'up' : 'down', `${q.name} ${signed(q.n)}`)) : [h('span', 'same', 'No change to any number')]);
/** Something waits for a choice here. */
export const waiting = (x: Hero) => !x.lost && (canPromote(x) || !!openTalent(x));

/** The numbers of somebody, in little boxes. */
export const statTiles = (x: Hero) => {
  const s = sheet(x);
  return h('div', 'cstats', STATS.map(([k, n, t]) => tip(h('div', '', h('i', '', n), h('b', '', String(s[k]))), `${n}\n${t}`)));
};

export function openCompany(g: Game, first?: string, changed: () => void = () => {}): Win {
  const w = new Win('The Company', 'company');
  let who = g.party.find((p) => p.id === first) ?? g.party[0];
  let slot: SlotName | null = null;
  let over: Gear | null | undefined;
  /** the piece or talent tapped once */
  let marked: string | null = null;
  /** what the last "Best gear for all" did */
  let told = '';

  const statBox = h('div', 'cstats');
  const stats = () => {
    const now = sheet(who);
    const next = over === undefined || !slot ? now : sheet(who, { gear: { ...who.gear, [slot]: over?.id } });
    set(statBox, STATS.map(([k, n, t]) => {
      const [a, b] = [now[k] as number, next[k] as number];
      return tip(h('div', b > a ? 'up' : b < a ? 'down' : '', h('i', '', n), h('b', '', String(Math.round(b * 10) / 10)), b !== a && h('small', '', `${b > a ? '+' : ''}${Math.round((b - a) * 10) / 10}`)), `${n}\n${t}`);
    }));
  };
  /** With a finger the first tap only looks. True on the second one. */
  const mark = (b: HTMLElement, id: string) => {
    if (marked === id) return true;
    marked = id;
    for (const e of w.body.querySelectorAll('.gopt')) e.classList.toggle('on', e === b);
    sfx('tick');
    return false;
  };
  /** Something to wear: free, worn by somebody else (`from`), or nothing at all. */
  const piece = (slot: SlotName, it: Gear | null, from?: Hero) => {
    const b = button('gopt', () => {
      if (touch() && !mark(b, `${it?.id}:${from?.id}`)) {
        over = it;
        return stats();
      }
      if (from) swap(g, who, slot, from);
      else wear(g, who, slot, it?.id);
      over = undefined;
      marked = null;
      sfx('ok');
      changed();
      draw();
    },
    h('b', '', it?.name ?? 'Take it off'), it && h('small', '', gearLine(it)), it && ruleLine(it), it && h('p', '', it.desc),
    from && h('small', 'whose', `${CAST[from.id].name} ${from.lost ? 'has it, and can’t fight any more' : 'wears it'}`),
    h('div', 'chg', changeLine(changes(who, slot, it?.id))),
    touch() && h('span', 'again', from ? `Tap again to take it from ${CAST[from.id].name}` : it ? 'Tap again to wear it' : 'Tap again to take it off'));
    b.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && ((over = it), stats()));
    b.addEventListener('pointerleave', (e) => e.pointerType !== 'touch' && ((over = undefined), stats()));
    return b;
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
        marked = null;
        told = '';
        sfx('tick');
        draw();
      }, img(faceUrl(lookOf(x))), h('div', '', h('b', '', CAST[x.id].name), h('small', '', x.lost ? 'Wounded for good' : `${CLASSES[x.klass].name} ${x.level}`)), waiting(x) && h('i', 'dot', '!'))),
      button('btn small', () => {
        const got = best(g);
        sfx(got.length ? 'ok' : 'no');
        told = got.length ? got.map((q) => `${CAST[q.who.id].name}: ${q.it.name}.`).join(' ') : 'Everybody already wears the best there is.';
        over = undefined;
        marked = null;
        changed();
        draw();
      }, 'Best gear for all'),
      told && h('p', 'told', told),
    );
    const talent = openTalent(who);
    const gear = (['weapon', 'armor', 'charm'] as const).map((q) => {
      const it = GEARS[who.gear[q] ?? ''];
      const n = q === 'charm' ? options(g, who, q).length : better(g, who, q).length;
      return button(`gslot${slot === q ? ' on' : ''}`, () => {
        slot = slot === q ? null : q;
        over = undefined;
        marked = null;
        sfx('tick');
        draw();
      }, h('i', '', SLOT_NAMES[q]), h('b', '', it?.name ?? 'Nothing'), h('small', '', it ? [gearLine(it) || it.desc, ...ruleOf(it).map((p) => p.name)].join('  ·  ') : '—'), n > 0 && h('em', '', q === 'charm' ? `${n} to spare` : `${n} better`));
    });
    const learned = k.skills.map(([lv, id]) => {
      const q = skillOf(id);
      const can = lv <= who.level;
      return tip(h('div', `sk${can ? '' : ' off'}`, h('b', '', q.name), h('small', '', can ? (q.mp ? `${q.mp} MP` : 'free') : `Level ${lv}`), h('p', '', q.desc)), skillTip(q));
    });
    const perks = [...new Set([...s.perks, ...(s.reaction ? [s.reaction] : [])])].filter((x) => PERKS[x]);
    const right = slot
      ? h('div', 'cpick', h('h3', '', `Choose: ${SLOT_NAMES[slot].toLowerCase()}`),
          options(g, who, slot).map((it) => piece(slot!, it)),
          who.gear[slot] && piece(slot, null),
          !options(g, who, slot).length && h('p', 'dimp', slot === 'charm' ? 'No charms to spare. They come from people, deeds and hard battles, and are never for sale.' : 'Nothing better in the wagon. The merchant may have something.'),
          worn(g, who, slot).length > 0 && [h('h3', '', 'Worn by others'), ...worn(g, who, slot).map((q) => piece(slot!, q.it, q.who))],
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
        talent && !who.lost && h('div', 'ctalent', h('b', '', 'Choose one, for good'), h('div', '', talent.map((t) => {
          const b = button('gopt', async () => {
            const me = who;
            if (touch()) {
              if (!mark(b, `talent:${t}`)) return;
            } else if ((await ask(`${PERKS[t].name}?`, `${p.name} learns this for good, and not the other one. ${PERKS[t].desc}`, ['Yes', 'Not yet'])) !== 0 || !openTalent(me)?.includes(t)) return;
            me.talents.push(t);
            marked = null;
            sfx('level');
            changed();
            draw();
          }, h('b', '', PERKS[t].name), h('p', '', PERKS[t].desc), touch() && h('span', 'again', 'Tap again to choose it for good'));
          return b;
        }))),
        statBox,
        h('div', 'cgear', gear),
        button('btn small grow', () => openHelp('Growing stronger'), 'How people grow stronger'),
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
          h('div', 'phead', img(bodyUrl(`${x.id}:${id}`)), h('div', '', h('h3', '', n.name), h('p', 'about', n.desc))),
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
