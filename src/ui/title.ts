/** The first page: the name over a quiet river, and the choice that can only be made here. Resolves to a game to play, or a test battle. */
import { GAME_NAME } from '../name';
import { keptByHand, latest, newGame, read, type Game } from '../game/save';
import { sfx } from '../audio';
import { button, h, set } from './dom';
import { openHelp, openSettings } from './pages';
import { openSaves, pending, saveLine } from './saves';
import { ask, Win } from './window';
import { openTrials } from './trials';
import { goFull, phone } from './touch';
import type { Trial } from '../data/trials';

export function titlePage(root: HTMLElement): Promise<Game | Trial> {
  return new Promise((r) => {
    const el = h('div', 'title');
    const go = (g: Game | Trial) => {
      el.remove();
      if (phone()) void goFull();
      r(g);
    };
    const last = latest();
    set(
      el,
      h('div', 'tname', h('h1', '', GAME_NAME)),
      h('div', 'tmenu',
        last && button('tb', () => (sfx('ok'), go(last.g)), 'Continue', h('small', '', saveLine(last.g).title)),
        button('tb', async () => {
          sfx('ok');
          const l = await chooseLosses();
          if (l === null) return;
          const auto = read('auto');
          if (auto && !keptByHand(auto) && (await ask('Begin a new game?', 'Your latest progress is only in the autosave, and a new game will replace it. To keep it, choose Continue and save in one of the three slots at a camp.', ['Begin anyway', 'Not yet'])) !== 0) return;
          go(newGame(l));
        }, 'New Game'),
        last && button('tb', async () => {
          sfx('ok');
          if ((await openSaves(null)) === 'load') go(pending.load!);
        }, 'Load'),
        button('tb', async () => {
          sfx('ok');
          const t = await openTrials();
          if (t) go(t);
        }, 'Test battles', h('small', '', 'No story, and nothing is saved')),
        button('tb', () => openSettings(), 'Settings'),
        button('tb', () => openHelp(), 'How to play'),
      ),
      h('div', 'tver', __APP_VERSION__),
    );
    root.append(el);
  });
}

/** Do those who fall come back? Asked once, and locked in after that. Null if the player thinks better of it. */
function chooseLosses(): Promise<boolean | null> {
  return new Promise((r) => {
    const w = new Win('When someone falls', 'losses');
    let got: boolean | null = null;
    const card = (v: boolean, name: string, text: string, more: string) =>
      button('lcard', () => {
        got = v;
        sfx('ok');
        w.close();
      }, h('h3', '', name), h('p', '', text), h('small', '', more));
    set(
      w.body,
      h('p', 'lead', 'Choose now. It can’t be changed once the game has begun.'),
      h('div', 'two',
        card(false, 'They recover', 'Whoever falls in a battle is hurt, and back on their feet for the next one.', 'For playing boldly.'),
        card(true, 'They don’t', 'Whoever has fallen when a battle ends is wounded too badly ever to fight again. If Joss falls, the battle is lost.', 'For playing carefully. You can still bring someone back up before the battle is over, or strike out the line in the Ledger. Foes go easier on a company too small to fill its places.'),
      ),
    );
    void w.closed.then(() => r(got));
  });
}
