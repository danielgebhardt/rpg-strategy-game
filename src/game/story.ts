/** What comes after what. For now: the first battle, over and over. */
import { battleOf } from '../story/battles';
import { LESSONS } from '../story/lessons';
import { newHero, type Hero } from '../rules/party';
import type { App } from './app';
import { Fight } from './fight';
import { ask } from '../ui/window';
import { playMusic } from '../audio';

export class Story {
  constructor(private app: App) {}
  async main() {
    for (let n = 0; ; n++) {
      const party: Hero[] = ['joss', 'dunstan', 'petra'].map((id) => newHero(id));
      const def = battleOf('bridge');
      const f = new Fight(this.app.scene, this.app.ui, this.app.talk, { def, party, bag: { salve: 3 }, lessons: LESSONS });
      this.app.fight = f;
      const e = await f.run();
      if (e.how === 'won') {
        playMusic('victory');
        const deeds = def.deeds.filter((d) => d.ok(e.b)).length;
        await ask('The bridge holds', `Won in ${e.b.round} rounds, with ${deeds} of 3 deeds and ${3 - e.b.strikes} strikes used. This is an early version with one battle in it. The story and the rest of the first two chapters are being built now.`, ['Play it again'], true);
      }
      this.app.fight = null;
      f.dispose();
    }
  }
}
