import type { BattleDef } from '../rules/setup';
import { BATTLES1 } from './battles1';
import { BATTLES2 } from './battles2';

export const BATTLES: BattleDef[] = [...BATTLES1, ...BATTLES2];
export const battleOf = (id: string) => {
  const d = BATTLES.find((x) => x.id === id);
  if (!d) throw new Error(`no battle called ${id}`);
  return d;
};
