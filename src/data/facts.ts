/** What a skill does, in a line or two of numbers for the panels. */
import type { Skill, Unit } from '../rules/types';
import { mpOf } from '../rules/battle';
import { PERKS, WEAPON_RULES } from './perks';
import { rangeOf } from '../rules/grid';
import { ELEM, STATUS } from './words';

const SHAPE = (s: Skill) => {
  const k = s.shape;
  return k.kind === 'one' ? '' : k.kind === 'area' ? (k.r === 1 ? '5 tiles' : k.r === 2 ? '13 tiles' : `${2 * k.r * (k.r + 1) + 1} tiles`) : k.kind === 'line' ? `line of ${k.n}` : k.kind === 'wide' ? '3 side by side' : k.r === 1 ? 'everything beside you' : `within ${k.r} tiles`;
};
export function facts(s: Skill, u?: Unit): string[] {
  const out: string[] = [];
  const [lo, hi] = u ? rangeOf(u, s) : s.range;
  if (s.mp) out.push(`${u ? mpOf(u, s) : s.mp} MP`);
  if (s.on === 'self') out.push('On yourself');
  else if (hi > 0) out.push(hi === lo ? `Range ${hi}` : `Range ${lo === 0 ? 'up to' : `${lo} to`} ${hi}`);
  const a = SHAPE(s);
  if (a) out.push(a);
  if (s.power && s.kind !== 'heal' && s.kind !== 'aid') out.push(`Power ${Math.round(s.power * 100)}%${s.hits ? ` ×${s.hits}` : ''}`);
  if (s.elem) out.push(ELEM[s.elem]);
  if (s.push) out.push(`Pushes ${s.push}`);
  if (s.pull) out.push(`Pulls ${s.pull}`);
  for (const g of s.give ?? []) out.push(`${STATUS[g.id].name}${g.chance ? ` ${g.chance}%` : ''}`);
  if (s.wait) out.push('Slow: lands a little later');
  return out;
}
/** What the weapon in hand adds, said with every skill it could matter to. */
const weaponRules = (s: Skill, u?: Unit) => (u && (s.id === 'attack' || s.kind === 'phys' || s.kind === 'mag' || s.kind === 'heal') && !s.item ? u.perks.filter((p) => WEAPON_RULES.has(p)).map((p) => `\n${PERKS[p].name}: ${PERKS[p].desc}`).join('') : '');
export const skillTip = (s: Skill, u?: Unit) => `${s.name}\n${s.desc}${weaponRules(s, u)}\n· ${facts(s, u).join('  ·  ')}`;
