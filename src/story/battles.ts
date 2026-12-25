import type { BattleDef } from '../rules/setup';
import { BATTLES1 } from './battles1';
import { BATTLES2 } from './battles2';
import { BATTLES3 } from './battles3';
import { BATTLES4 } from './battles4';
import { LIVE } from './live';

export const BATTLES: BattleDef[] = [...BATTLES1, ...BATTLES2, ...BATTLES3, ...BATTLES4].filter((b) => b.chapter <= LIVE);
export const battleOf = (id: string) => {
  const d = BATTLES.find((x) => x.id === id);
  if (!d) throw new Error(`no battle called ${id}`);
  return d;
};
