/** The page with the saved games. */
import { ROUTE } from '../story/route';
import { battleOf } from '../story/battles';
import { clock, read, SLOTS, write, type Game, type Slot } from '../game/save';
import { CAST } from '../data/cast';
import { lookOf } from '../rules/party';
import { faceUrl } from '../view/figures';
import { sfx } from '../audio';
import { button, h, img, set } from './dom';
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
    const draw = () =>
      set(
        w.body,
        SLOTS.map((s: Slot) => {
          const q = read(s);
          const l = q && saveLine(q);
          return h('div', 'slotrow',
            h('div', 'sname', s === 'auto' ? 'By itself' : `Save ${s}`),
            q && l ? h('div', 'sbody', h('div', '', h('b', '', l.title), h('small', '', l.sub)), h('div', 'sfaces', q.party.map((p) => img(faceUrl(CAST[p.id] ? lookOf(p) : 'man'))))) : h('div', 'sbody', h('small', '', 'Empty')),
            g && s !== 'auto' && button('btn small', async () => {
              if (q && q.born !== g.born && (await ask('Save over it?', 'Another game is saved here. It will be gone for good.', ['Save over it', 'Keep it'])) !== 0) return;
              sfx(write(s, g) ? 'ok' : 'no');
              draw();
            }, 'Save here'),
            q && button('btn small', async () => {
              if (g && (await ask('Load this one?', 'What has happened since the last save is lost.', ['Load', 'Stay'])) !== 0) return;
              pending.load = q;
              out = 'load';
              w.close();
            }, 'Load'),
          );
        }),
      );
    draw();
    void w.closed.then(() => r(out));
  });
}
