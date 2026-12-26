/** Plays a test battle: a company made up for it, no story around it, and nothing written to any save. */
import type { Trial } from '../data/trials';
import { outfit } from '../rules/outfit';
import { lookOf } from '../rules/party';
import { trialOver } from '../ui/trials';
import { Win } from '../ui/window';
import { phone } from '../ui/touch';
import { playMusic } from '../audio';
import type { App } from './app';
import { Fight } from './fight';
import { fade } from './stage';

export async function playTrial(app: App, t: Trial) {
  for (;;) {
    const party = t.who.map((id) => outfit(id, t.def.level, t.tier));
    app.talk.look = (who) => {
      const p = party.find((q) => q.id === who);
      return p ? lookOf(p) : who;
    };
    const f = new Fight(app.scene, app.ui, app.talk, { def: t.def, party, bag: { ...t.bag }, seed: (Math.random() * 1e9) | 0, exit: 'Go to the title' });
    app.fight = f;
    app.scene.zoom = phone() ? 1.4 : 1;
    await fade(false, 350);
    const e = await f.run();
    let next: 'again' | 'leave' = e.how === 'again' ? 'again' : 'leave';
    if (e.how === 'won') {
      playMusic('victory');
      next = await trialOver(t, e.b);
    }
    await fade(true);
    app.fight = null;
    f.dispose();
    Win.closeAll();
    if (next === 'leave') return;
  }
}
