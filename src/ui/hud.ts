/** Everything around the battlefield: whose turn comes when, who is who, what can be ordered and what would come of it. Draws only what it is told. */
import { CLASSES } from '../data/classes';
import { FOES } from '../data/foes';
import { VOICES } from '../data/voices';
import { PERKS } from '../data/perks';
import { STATUS, WEAPON, ELEM } from '../data/words';
import { skillOf, type Back, type Slot } from '../rules/battle';
import { alive, at, byId, friends, moveOf } from '../rules/grid';
import { letterOf, named } from '../rules/shown';
import { facts, skillTip } from '../data/facts';
import type { Battle, Elem, Hit, Skill, StatusId, Unit } from '../rules/types';
import type { BattleDef } from '../rules/setup';
import type { Scene } from '../view/scene';
import { faceUrl } from '../view/figures';
import { bar, button, h, img, set } from './dom';
import { tip } from './tips';
import { phone, touch } from './touch';

export interface Command {
  key: string;
  label: string;
  sub?: string;
  /** why not */
  no?: string | null;
  on?: boolean;
  tip?: string;
  icon?: string;
  run: () => void;
}
const face = (u: Unit) => (u.look.startsWith('thing:') ? h('span', 'thing', '⚙') : img(faceUrl(u.look)));
/** One word for the strip: Harl Two-Coats is Harl, a Toll Dodger is a Dodger, the Toll Wagon is a Wagon. */
export const shortName = (u: Unit) => {
  const f = FOES[u.kind];
  if (f?.short && f.name === u.name) return f.short;
  const w = u.name.split(' ');
  if (w[0] === 'The') return w[1];
  if (/^(Ser|Dame|Prior|Brother|Captain|Lieutenant|Miller)$/.test(w[0])) return w[1];
  if (/’s?$/.test(w[0])) return w.at(-1)!;
  return CLASSES[u.kind] || u.portrait || VOICES[u.id] ? w[0] : w.at(-1)!;
};
const label = (t: string) => h('span', t.length > 9 ? 'lbl long' : 'lbl', t);
export const kindOf = (u: Unit) => CLASSES[u.kind]?.name ?? (FOES[u.kind]?.name === u.name ? '' : FOES[u.kind]?.name) ?? '';

/** how far a word rises over someone's head, in pixels */
const RISE = 34;

export class Hud {
  el = h('div', 'hud');
  strip = h('div', 'strip');
  goal = h('div', 'goalbox');
  tools = h('div', 'tools');
  mine = h('div', 'card mine');
  other = h('div', 'card other');
  ground = h('div', 'ground');
  bar = h('div', 'cmds');
  hint = h('div', 'hintline');
  tagsEl = h('div', 'tags');
  /** hint line and orders, one above the other */
  foot = h('div', 'foot');
  bannerEl = h('div', 'banner');
  /** for fingers: turning the view, and going ahead with what is chosen or not */
  turns2 = h('div', 'spins');
  offer = h('div', 'offer');
  private tags = new Map<string, { el: HTMLElement; hp: HTMLElement; st: HTMLElement; key: string }>();
  /** words over people; `up`: how much higher than usual one stands, so that it covers no other; `rise`: how far it comes up from below; `w` and `h`: its size */
  private floats: { el: HTMLElement; id: string; t: number; x: number; y: number; life: number; up: number; rise: number; w: number; h: number; at?: { x: number; y: number; z: number } }[] = [];
  onSlot: (id: string | null) => void = () => {};
  onPick: (id: string) => void = () => {};

  constructor(root: HTMLElement, private s: Scene) {
    this.el.append(this.tagsEl, this.strip, this.goal, this.tools, this.mine, this.other, this.ground, this.turns2, this.foot, this.bannerEl);
    this.foot.append(h('div', 'above', this.offer, this.hint), this.bar);
    set(this.turns2, button('spin', () => s.spin(-1), '⟲'), button('spin', () => s.spin(1), '⟳'));
    // on a phone the cards and the goal are short until they are tapped
    for (const e of [this.goal, this.mine, this.other]) e.addEventListener('click', () => phone() && e.classList.toggle('open'));
    root.append(this.el);
  }
  dispose() {
    this.el.remove();
  }

  // ------------------------------------------------------------------ the turn strip

  turns(b: Battle, slots: Slot[], preview = false) {
    const t0 = slots[0]?.at ?? 0;
    // as many as there is room for, none of them cut
    slots = slots.slice(0, phone() ? Math.max(3, Math.floor((innerWidth - 170 - 216 - 16) / 46)) : Math.max(6, Math.floor((innerWidth - 612 - 36) / (innerWidth <= 1290 ? 48 : 50))));
    this.strip.classList.toggle('preview', preview);
    set(
      this.strip,
      slots.map((q, i) => {
        const u = byId(b, q.id);
        if (!u) return null;
        const s = q.skill ? skillOf(q.skill) : null;
        const c = h('div', `slot ${u.side}${i === 0 && !s ? ' now' : ''}${s ? ' cast' : ''}${u.boss ? ' boss' : ''}`, h('div', 'pic', face(u), !s && letterOf(b, u) ? h('em', '', letterOf(b, u)) : null), label(s ? s.name : i === 0 ? 'Now' : shortName(u)));
        c.dataset.id = u.id;
        const n = Math.round(q.at - t0);
        tip(c, s ? `${s.name}\n${named(b, u)}’s spell lands now.` : `${named(b, u)}\n${i === 0 ? 'It is their turn.' : `Speed ${Math.round(u.spd * 10) / 10}. Comes ${n === 0 ? 'right away' : `in ${n} tick${n > 1 ? 's' : ''}`}.`}`);
        c.addEventListener('pointerenter', (e) => e.pointerType !== 'touch' && this.onSlot(u.id));
        c.addEventListener('pointerleave', (e) => e.pointerType !== 'touch' && this.onSlot(null));
        c.addEventListener('click', () => {
          if (touch()) this.onSlot(u.id);
          this.onPick(u.id);
        });
        return c;
      }),
    );
  }
  light(id: string | null) {
    for (const c of this.strip.children) c.classList.toggle('lit', !!id && (c as HTMLElement).dataset.id === id);
    for (const [k, t] of this.tags) t.el.classList.toggle('lit', k === id);
  }

  /** `missed`: deeds that can't be managed any more */
  goals(b: Battle, d: BattleDef, text: string, loss: string, missed: boolean[] = []) {
    set(
      this.goal,
      h('div', 'ttl', d.name),
      h('div', 'want', text),
      loss && h('div', 'loss', loss),
      h('div', 'round', `Round ${b.round}`),
      h('div', 'deeds', d.deeds.map((q, i) => {
        const ok = q.ok(b);
        const lost = !ok && missed[i];
        return h('div', `deed${ok ? ' ok' : lost ? ' lost' : ''}`, h('i', '', ok ? '●' : lost ? '✕' : '○'), h('span', '', q.text));
      })),
    );
    tip(this.goal.querySelector('.deeds')!, 'Deeds\nThree extra things to manage in this battle. Each one is written in the ledger and pays a little more.');
  }
  toolbar(cs: Command[]) {
    set(this.tools, this.pop, cs.map((c) => {
      const b = tip(button(`tool${c.on ? ' on' : ''}`, c.run, h('span', '', c.label), h('kbd', '', c.key)), c.tip);
      b.dataset.key = c.key;
      return b;
    }));
  }
  /** A few choices under the buttons at the top, on a phone; nothing: away with it. */
  private pop = h('div', 'pop');
  choices(cs: Command[] | null) {
    const on = !!cs && !this.pop.classList.contains('on');
    this.pop.classList.toggle('on', on);
    set(this.pop, on && cs!.map((c) => tip(button(`opt${c.on ? ' on' : ''}`, () => (this.choices(null), c.run()), c.label), c.tip)));
  }
  /** Points out one of the buttons at the top, by its key, for a while. */
  show(key: string | null) {
    for (const b of this.tools.children) b.classList.toggle('glow', !!key && (b as HTMLElement).dataset.key === key);
  }
  commands(cs: Command[] | null) {
    this.bar.classList.toggle('on', !!cs?.length);
    // more than fit beside each other: the keys move to the second line, and long names take two
    const many = (cs?.length ?? 0) > 7;
    this.bar.classList.toggle('many', many);
    if (!cs) return set(this.bar);
    const small = phone();
    set(
      this.bar,
      cs.map((c) => {
        const e = tip(button(`cmd${c.on ? ' on' : ''}${c.no ? ' off' : ''}`, c.run, h('b', small && c.label.split(' ').some((w) => w.length > 10) ? 'long' : '', many ? '' : h('kbd', '', c.key), c.label), small && !c.no && /^(free|undo| )?$/.test(c.sub ?? '') ? null : h('small', '', many ? h('kbd', '', c.key) : '', c.no ?? c.sub ?? ' ')), c.tip);
        return e;
      }),
    );
    // the cards stand over the orders, however high those have become
    if (small) this.el.style.setProperty('--foot', `${this.bar.offsetHeight + 10}px`);
  }
  /** What a finger can press while something is chosen: go ahead, or leave it. */
  offers(go: { label: string; run: () => void } | null, back: (() => void) | null) {
    set(this.offer, back && button('btn', back, '✕ Back'), go && button('btn main', go.run, go.label));
  }
  say(text: string, cls = '') {
    this.hint.className = `hintline ${text ? 'on' : ''} ${cls}`;
    this.hint.textContent = text;
  }

  // ------------------------------------------------------------------ cards

  /** What a skill does, on the free card: a finger has no way to point at its button and read. */
  about(s: Skill, u: Unit) {
    this.other.classList.add('on');
    this.other.classList.remove('open');
    this.other.dataset.of = '';
    set(this.other, h('div', 'names', h('b', '', s.name)), h('p', 'what', s.desc), h('p', 'nums', facts(s, u).join(' · ')));
  }
  card(into: HTMLElement, u: Unit | null, o: { b?: Battle; next?: number; hit?: Hit; extra?: Node[] } = {}) {
    into.classList.toggle('on', !!u);
    if (!u) return set(into);
    if (into.dataset.of !== u.id || (o.hit && !into.dataset.hit)) into.classList.remove('open');
    into.dataset.of = u.id;
    into.dataset.hit = o.hit ? '1' : '';
    into.dataset.side = u.side;
    const foe = FOES[u.kind];
    const aff = Object.entries(u.aff ?? {}).filter(([, v]) => v !== 1) as [Elem, number][];
    const can = u.boss ? (u.shown ?? []) : u.skills;
    const stat = (k: string, v: number, t: string) => tip(h('span', 'stat', h('i', '', k), String(Math.round(v))), t);
    set(
      into,
      h('div', 'head',
        h('div', `pic ${u.side}`, face(u)),
        h('div', 'names',
          h('b', '', o.b ? named(o.b, u) : u.name),
          h('small', '', u.thing ? 'Can be broken' : `Level ${u.level}${kindOf(u) ? ` · ${kindOf(u)}` : ''}`),
          u.thing || !u.atk ? null : h('small', 'dim', `${WEAPON[u.weapon]}${u.reach[1] > 1 ? `, range ${u.reach[0]} to ${u.reach[1]}` : ''}`),
        ),
      ),
      h('div', 'line', h('i', '', 'HP'), bar('hp', u.hp, u.mhp, o.next), h('span', 'num', o.next !== undefined && o.next !== u.hp ? `${u.hp} → ${Math.max(0, o.next)}` : `${u.hp}/${u.mhp}`)),
      u.mmp > 0 && u.side !== 'foe' && h('div', 'line', h('i', '', 'MP'), bar('mp', u.mp, u.mmp), h('span', 'num', `${u.mp}/${u.mmp}`)),
      !u.thing && h('div', 'stats', stat('ATK', u.atk, 'Attack\nHow hard blows and arrows land.'), stat('MAG', u.mag, 'Magic\nHow hard spells land, and how well healing works.'), stat('DEF', u.def, 'Defense\nTaken off every blow.'), stat('RES', u.res, 'Resistance\nTaken off every spell.'), stat('SPD', u.spd, 'Speed\nHow soon the next turn comes.'), stat('MOVE', moveOf(u), `Move\nTiles in a turn. Climbs ${u.jump} steps at a time.`)),
      u.st.length ? h('div', 'sts', u.st.map((q) => tip(h('span', `st ${STATUS[q.id].bad ? 'bad' : 'good'}`, STATUS[q.id].icon, ' ', STATUS[q.id].name, h('em', '', String(q.turns))), `${STATUS[q.id].name}\n${STATUS[q.id].desc}\n· ${q.turns} turn${q.turns === 1 ? '' : 's'} left`))) : null,
      aff.length || (u.side === 'foe' && (u.perks.length || u.reaction))
        ? h('div', 'perks',
            aff.map(([e, v]) => h('span', v > 1 ? 'weakto' : 'strongto', `${v > 1 ? 'Weak to' : v < 0 ? 'Heals from' : 'Resists'} ${ELEM[e].toLowerCase()}`)),
            [...u.perks, ...(u.reaction ? [u.reaction] : [])].filter((p) => PERKS[p]).slice(0, 4).map((p) => tip(h('span', 'perk', PERKS[p].name), `${PERKS[p].name}\n${PERKS[p].desc}`)),
          )
        : null,
      // what they can do. What a boss can do is for the player to find out: only what it has already done is told.
      !o.hit && can.length && o.b?.active !== u.id
        ? h('div', 'can', u.boss && h('i', '', 'Used so far'), can.map((id) => {
            const s = skillOf(id);
            return tip(h('span', u.mp < s.mp ? 'dry' : '', s.name, h('em', '', facts(s, u).filter((t) => /^(Range|\d+ MP)/.test(t)).join(', '))), skillTip(s, u));
          }))
        : null,
      foe && !o.hit && u.side === 'foe' && h('p', 'about', foe.desc),
      o.extra ?? null,
    );
  }

  // ------------------------------------------------------------------ over their heads

  /** Bars and marks over everyone; `shown` is the health on screen, which lags behind the rules while things play. */
  heads(b: Battle, active: string | null, now: number) {
    const k = this.s.zoom * (phone() ? 0.8 : 1);
    for (const u of b.units) {
      const a = this.s.actors.get(u.id);
      if (!a) continue;
      let t = this.tags.get(u.id);
      if (!t) {
        const hp = h('div', 'mini');
        const st = h('div', 'marks');
        const el = h('div', `tag ${u.side}${u.boss ? ' boss' : ''}`, h('b', 'letter', letterOf(b, u)), st, hp);
        this.tagsEl.append(el);
        t = { el, hp, st, key: '' };
        this.tags.set(u.id, t);
      }
      const show = !a.down && a.hp > 0 && a.group.visible;
      t.el.style.display = show ? '' : 'none';
      if (!show) continue;
      const cast = b.pending.some((p) => p.by === u.id);
      const key = `${a.hp}/${u.mhp}/${u.st.map((q) => q.id).join()}/${cast}/${active === u.id}/${u.side}/${u.asleep !== undefined}`;
      if (key !== t.key) {
        t.key = key;
        for (const q of ['hero', 'foe', 'guest']) t.el.classList.toggle(q, q === u.side);
        const f = h('i');
        f.style.width = `${Math.max(3, (a.hp / u.mhp) * 100)}%`;
        set(t.hp, f);
        t.hp.classList.toggle('low', a.hp <= u.mhp * 0.3);
        set(t.st, cast ? h('span', 'casting', '…') : null, u.asleep !== undefined ? h('span', 'good', 'z') : null, u.st.map((q) => h('span', STATUS[q.id].bad ? 'bad' : 'good', STATUS[q.id].icon)));
        t.el.classList.toggle('active', active === u.id);
      }
      const p = this.s.project(u.id, a.tall + 0.02);
      if (p) t.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%) scale(${Math.min(1.25, Math.max(phone() ? 0.6 : 0.7, k)).toFixed(2)})`;
    }
    for (const [id, t] of this.tags) if (!byId(b, id)) t.el.remove(), this.tags.delete(id);
    this.floats = this.floats.filter((f) => {
      const fresh = !f.t;
      f.t = f.t || now;
      const q = (now - f.t) / f.life;
      if (q >= 1) return f.el.remove(), false;
      // it stays where it was called out, also when the person is pushed away under it
      f.at ??= this.s.actors.get(f.id)?.group.position.clone();
      const p = f.at && this.s.stage.project(f.at.x, f.at.y + 1.2, f.at.z);
      if (p) [f.x, f.y] = [p.x, p.y];
      this.clearOf(f, fresh);
      f.el.style.transform = `translate(${f.x.toFixed(1)}px, ${(f.y - f.up - RISE + f.rise * (1 - q) ** 3).toFixed(1)}px) translate(-50%, -50%) scale(${(q < 0.12 ? 0.6 + q * 5 : 1.05 - Math.min(0.05, q * 0.1)).toFixed(2)})`;
      f.el.style.opacity = q > 0.72 ? String((1 - q) / 0.28) : '1';
      return true;
    });
  }
  /** Finds a new word its place: above whatever is already written there, over the same person or the one beside. */
  private clearOf(f: (typeof this.floats)[number], fresh: boolean) {
    if (fresh) [f.w, f.h] = [f.el.offsetWidth, f.el.offsetHeight];
    // the camera may be on its way elsewhere, so this is looked at again in every picture; the older word stays put
    const near = this.floats.slice(0, this.floats.indexOf(f)).filter((g) => g.w && Math.abs(g.x - f.x) < (g.w + f.w) / 2);
    for (let n = 0; n < 9; n++) {
      const g = near.find((g) => Math.abs(g.y - g.up - f.y + f.up) < (g.h + f.h) / 2 - 1);
      if (!g) break;
      f.up = f.y - (g.y - g.up - (g.h + f.h) / 2 - 1);
    }
    // with others about it stays where it is, or it would come up through them
    if (fresh && near.length) f.rise = 0;
  }
  float(id: string, text: string, cls: string, slow = 1) {
    const el = h('div', `float ${cls}`, text);
    this.tagsEl.append(el);
    this.floats.push({ el, id, t: 0, x: -999, y: -999, life: 1150 / slow, up: 0, rise: RISE, w: 0, h: 0 });
  }
  get floating() {
    return this.floats.length > 0;
  }
  clearTags() {
    for (const t of this.tags.values()) t.el.remove();
    this.tags.clear();
    for (const f of this.floats) f.el.remove();
    this.floats = [];
  }

  banner(text: string, cls = '', under = '') {
    set(this.bannerEl, h('div', cls, text), under && h('p', '', h('span', '', under)));
    this.bannerEl.className = 'banner on';
  }
  unbanner() {
    this.bannerEl.className = 'banner';
  }

  /** `up`: how much higher it is than whoever's turn it is */
  tile(title: string, notes: string[], height: number | null, up = 0) {
    this.ground.classList.toggle('on', !!title);
    set(this.ground, h('b', '', title), height !== null && h('span', '', `Height ${height}${up ? ` (${Math.abs(up)} ${up > 0 ? 'higher' : 'lower'})` : ''}`), notes.map((n) => h('small', '', n)));
  }

  /** What an order would do, on the right above the foe's card. */
  forecast(b: Battle, hits: Hit[], u: Unit, pulls = false): Node[] {
    const ours = (q: Hit) => friends(byId(b, q.id)!, u) && (q.amount > 0 || !!q.also);
    // friends who would be hurt are never left out
    const mind = hits.filter(ours);
    return [...hits.filter((q) => !ours(q)).slice(0, Math.max(1, 5 - mind.length)), ...mind].map((q) => {
      const t = byId(b, q.id)!;
      const heal = q.amount < 0;
      const more = q.also?.map((x) => h('span', ours(q) ? 'bad' : 'push', `${lands(b, q, x.how)} −${x.amount}`)) ?? [];
      if (!more.length && q.pushTo) more.push(h('span', 'push', b.field.fx[at(b.field, ...q.pushTo)]?.id === 'fire' ? 'into the fire' : pulls ? 'pulled' : 'pushed'));
      return h('div', `fc ${heal ? 'heal' : ''}${ours(q) ? ' ours' : ''}`,
        h('div', 'fcn', img(faceUrl(t.look.startsWith('thing:') ? 'mon:wolf' : t.look), t.look.startsWith('thing:') ? 'hide' : ''), h('b', '', named(b, t)), q.fell && h('em', 'fell', 'falls')),
        h('div', 'fcv',
          q.amount !== 0 && h('span', 'big', heal ? `+${-q.amount}` : String(q.amount)),
          q.flank?.map((f) => h('span', 'plus', `+${f.amount} ${byId(b, f.by)?.name.split(' ')[0] ?? ''}`)),
          !heal && q.chance < 100 || q.amount > 0 ? h('span', 'pc', `${q.chance}%`) : null,
          (q.amount !== 0 || q.also) && h('span', 'after', `${t.hp} → ${leftOf(t, q)}`),
        ),
        q.notes.length || q.give.length || more.length
          ? h('div', 'fcs', q.notes.map((n) => h('span', '', n)), q.give.map((g: StatusId) => h('span', STATUS[g].bad ? 'bad' : 'good', STATUS[g].name)), more)
          : null,
      );
    });
  }
  /** What those who are struck do in return. */
  answers(b: Battle, back: Back[], u: Unit): Node[] {
    return back.map((q) => {
      const t = byId(b, q.id);
      const who = t ? named(b, t) : '';
      const text = q.how === 'thorns' ? `Thorns: ${q.amount} back` : q.how === 'slow' ? `Slows ${u.name} in return` : q.how === 'away' ? 'Steps away after the hit' : q.how === 'guard' ? 'Raises a guard after the hit' : q.how === 'decoy' ? 'Changes places with a friend after the hit' : `Strikes back: ${q.amount}, ${q.chance}%`;
      const bad = q.amount > 0;
      return h('p', `back${bad ? ' bad' : ''}`, back.length > 1 && h('b', '', `${who}: `), text, bad && q.amount >= u.hp && h('em', 'fell', `${u.name} would fall`));
    });
  }
}
/** A share of health left after an order. */
export const leftOf = (t: Unit, q: Hit) => Math.max(0, Math.min(t.mhp, t.hp - q.amount - (q.flank?.reduce((a, f) => a + f.amount, 0) ?? 0) - (q.also?.reduce((a, f) => a + f.amount, 0) ?? 0)));
/** How a shove ends, in words. */
const lands = (b: Battle, q: Hit, how: string) => {
  if (how === 'bump') return q.into ? `into ${q.into === 'wall' ? 'the wall' : (byId(b, q.into)?.name ?? 'someone')}` : 'run into';
  return ({ river: 'into the river', fall: 'off the ledge', trap: 'into a trap', blast: 'in the blast', fire: 'fire' } as Record<string, string>)[how] ?? how;
};
export { alive };
