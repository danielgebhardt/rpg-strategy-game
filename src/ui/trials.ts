/** The test battles on the first page, and what is said when one is over. */
import { TRIALS, type Trial } from '../data/trials';
import type { Battle } from '../rules/types';
import { sfx } from '../audio';
import { button, h, set } from './dom';
import { Win } from './window';
import { goFull, phone } from './touch';

export function openTrials(): Promise<Trial | null> {
  return new Promise((r) => {
    const w = new Win('Test battles', 'trials');
    let got: Trial | null = null;
    set(
      w.body,
      h('p', 'lead', 'Each one has its own map and a company made up for it. Your saved games aren’t touched.'),
      h('div', 'two', TRIALS.map((t) => button('lcard', () => {
        got = t;
        if (phone()) void goFull();
        sfx('ok');
        w.close();
      }, h('h3', '', t.def.name), h('p', '', t.about), h('small', '', `Level ${t.def.level}, ${t.def.max} of yours against ${t.def.foes.length + (t.def.beats ?? []).reduce((a, q) => a + (q.come?.length ?? 0), 0)}`)))),
    );
    void w.closed.then(() => r(got));
  });
}

/** After a win: how it went, and whether to go again. */
export function trialOver(t: Trial, b: Battle): Promise<'again' | 'leave'> {
  return new Promise((r) => {
    const w = new Win('Won', 'results trialend', true);
    let got: 'again' | 'leave' = 'leave';
    const pick = (v: typeof got, name: string, cls: string) => button(cls, () => {
      got = v;
      sfx('ok');
      w.close();
    }, name);
    set(
      w.body,
      h('p', 'lead', `${t.def.name}, in ${b.round} rounds.`),
      h('div', 'deeds', t.def.deeds.map((q) => h('div', 'cerow', h('span', '', q.text), h('b', '', q.ok(b) ? 'Done' : 'Not this time')))),
      h('div', 'row', pick('leave', 'Back to the title', 'btn main'), pick('again', 'Fight it again', 'btn')),
    );
    void w.closed.then(() => r(got));
  });
}
