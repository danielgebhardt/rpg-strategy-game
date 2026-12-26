/** The page with the saved games. */
import { ROUTE } from '../story/route';
import { battleOf } from '../story/battles';
import { apart, clock, damaged, keptByHand, read, SLOTS, write, type Game, type Slot } from '../game/save';
import { CAST } from '../data/cast';
import { lookOf } from '../rules/party';
import { faceUrl } from '../view/figures';
import { sfx } from '../audio';
import { button, h, img, set } from './dom';
import { bringIn, sendOut } from './transfer';
import { ask, Win } from './window';

/** What a save says about itself. */
export function saveLine(g: Game): { title: string; sub: string } {
  let ch = 1;
  let to = '';
  for (let i = 0; i < ROUTE.length; i++) {
    const s = ROUTE[i];
    if (i <= g.step && s.k === 'chapter') ch = s.n;
    if (i >= g.step && !to && s.k === 'battle') to = battleOf(s.id).name;
  }
  if (g.fight) to = battleOf(g.fight.id).name;
  const top = Math.max(...g.party.map((p) => p.level));
  return { title: `Chapter ${ch}${to ? `: ${g.fight ? 'in' : 'before'} ${to}` : ''}`, sub: `Level ${top}  ·  ${clock(g.played)}  ·  ${g.gold} gold${g.lasting ? '  ·  Lasting losses' : ''}  ·  ${new Date(g.saved).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}` };
}
export const pending: { load: Game | null } = { load: null };

/** `g`: the game that can be saved here; without one the page only loads. Resolves to 'load' when one has been picked (in `pending`). */
export function openSaves(g: Game | null): Promise<'load' | null> {
  return new Promise((r) => {
    const w = new Win(g ? 'Save or load' : 'Load a game', 'saves');
    let out: 'load' | null = null;
    /** `same`: it is the autosave itself */
    const load = async (q: Game, same = false) => {
      if (g && (await ask('Load this game?', 'You will lose anything you have done since you last saved.', ['Load', 'Cancel'])) !== 0) return;
      // from the title: the autosave makes way for the one that is loaded
      const auto = g || same ? null : read('auto');
      if (auto && !keptByHand(auto) && (await ask('Load this game?', 'Your latest progress is only in the autosave, and the game you load will replace it. To keep it, choose Continue instead and save in one of the three slots at a camp.', ['Load anyway', 'Cancel'])) !== 0) return;
      pending.load = q;
      out = 'load';
      w.close();
    };
    const draw = () =>
      set(
        w.body,
        SLOTS.map((s: Slot) => {
          const q = read(s);
          const l = q && saveLine(q);
          return h('div', 'slotrow',
            h('div', 'sname', s === 'auto' ? 'Autosave' : `Save ${s}`),
            q && l ? h('div', 'sbody', h('div', '', h('b', '', l.title), h('small', '', l.sub)), h('div', 'sfaces', q.party.map((p) => img(faceUrl(CAST[p.id] ? lookOf(p) : 'man'))))) : h('div', 'sbody', h('small', '', damaged(s) ? 'There is a save here, but it can’t be read' : 'Empty')),
            g && s !== 'auto' && button('btn small', async () => {
              if (damaged(s) && (await ask('Save over it?', 'There is a save here that can’t be read. A copy of it is put aside, but the game can’t open it.', ['Save over it', 'Keep it'])) !== 0) return;
              if (q && q.born !== g.born && (await ask('Save over it?', 'A different game is saved here, and it will be gone for good.', ['Save over it', 'Keep it'])) !== 0) return;
              const far = q && q.born === g.born && apart(q, g);
              if (far && (await ask('Save over it?', `${far} If you save over it, you can’t go back to it.`, ['Save over it', 'Keep it'])) !== 0) return;
              const ok = write(s, g);
              sfx(ok ? 'ok' : 'no');
              draw();
              if (!ok) await ask('Not saved', 'The browser has no room left for this save, or doesn’t allow this page to keep one.', ['All right']);
            }, 'Save here'),
            q && button('btn small', () => void load(q, s === 'auto'), 'Load'),
            q && button('btn small', () => void sendOut(q), 'Copy'),
          );
        }),
        h('div', 'carryrow', h('small', '', 'To play on another device, copy a game here and bring it in there.'), button('btn small', async () => {
          const q = await bringIn();
          if (!q) return;
          const l = saveLine(q);
          if ((await ask('Play this game?', h('div', '', h('p', '', h('b', '', l.title)), h('p', '', l.sub)), ['Play it', 'Cancel'])) === 0) await load(q);
        }, 'Bring in a game')),
      );
    draw();
    void w.closed.then(() => r(out));
  });
}
