/** What the ledger writes down about a battle, line by line. */
import { skillOf } from '../rules/battle';
import { byId } from '../rules/grid';
import { named } from '../rules/shown';
import type { Battle, Ev } from '../rules/types';
import { STATUS } from '../data/words';
import { nameOf } from '../data/items';

export function writeDown(b: Battle, evs: Ev[], names: Map<string, string>): string[] {
  const out: string[] = [];
  const nm = (id: string) => {
    const u = byId(b, id);
    if (u) names.set(id, named(b, u));
    return names.get(id) ?? 'someone';
  };
  for (const e of evs) {
    switch (e.t) {
      case 'use': {
        const s = skillOf(e.skill);
        if (e.skill !== 'attack') out.push(`${nm(e.id)}: ${s.name}.`);
        break;
      }
      case 'wind':
        out.push(`${nm(e.id)} begins ${skillOf(e.skill).name}.`);
        break;
      case 'dmg':
        out.push(e.by ? `${nm(e.by)} hits ${nm(e.id)}${e.side === 'back' ? ' from behind' : ''} for ${e.n}.` : `${nm(e.id)} takes ${e.n}${e.how ? ` (${e.how === 'river' ? 'the river' : e.how === 'fall' ? 'a fall' : e.how})` : ''}.`);
        break;
      case 'heal':
        out.push(`${nm(e.id)} recovers ${e.n}.`);
        break;
      case 'miss':
        out.push(`${nm(e.id)} gets out of the way.`);
        break;
      case 'fall':
        out.push(`${nm(e.id)} falls.`);
        break;
      case 'rise':
        out.push(`${nm(e.id)} is back up.`);
        break;
      case 'st':
        if (e.on) out.push(`${nm(e.id)}: ${STATUS[e.st].name}.`);
        break;
      case 'cover':
        out.push(`${nm(e.id)} takes the blow for ${nm(e.on)}.`);
        break;
      case 'stolen':
        out.push(`${nm(e.id)} takes ${e.item ? nameOf(e.item) : `${e.gold} gold`}.`);
        break;
      case 'come':
        out.push(`${e.ids.map(nm).join(', ')} ${e.ids.length > 1 ? 'arrive' : 'arrives'}.`);
        break;
      case 'side':
        out.push(`${nm(e.id)} is on our side now.`);
        break;
      case 'crumble':
        out.push('A piece of the ground falls away.');
        break;
      case 'ruin':
        out.push('A trap on the ground is ruined.');
        break;
      case 'gone':
        out.push(`${nm(e.id)} leaves.`);
        break;
      default:
    }
  }
  return out;
}
