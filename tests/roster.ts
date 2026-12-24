import type { BattleDef } from '../src/rules/setup';
/** Who would be along by then, the ones who have to go first. */
const ORDER = ['joss', 'dunstan', 'petra', 'sorrel', 'oswin', 'averil', 'tibb'];
const SINCE: Record<string, number> = { bridge: 3, mill: 3 };
export const ROSTER = (d: BattleDef): string[] => {
  const n = SINCE[d.id] ?? (d.chapter === 1 ? 5 : 7);
  const all = ORDER.slice(0, n).filter((x) => !d.without?.includes(x));
  return [...new Set([...(d.must ?? []), ...all])].slice(0, d.max);
};
