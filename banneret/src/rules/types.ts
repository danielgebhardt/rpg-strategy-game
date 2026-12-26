/** What a battle remembers: plain data, so that it can be written down and picked up again. */
import type { Kind, Stats } from './data.ts';
export type Side = 'player' | 'enemy' | 'ally';
export type Carried = { id: string; uses: number; drop?: boolean };
export type Status = { kind: 'poison' | 'sleep' | 'silence' | 'ward'; turns: number };
export type Ai = 'charge' | 'wait' | 'hold' | 'loot' | 'raze' | 'heal' | 'none' | 'escape';
export type Unit = {
  id: string; name: string; cls: string; level: number; exp: number; stats: Stats; hp: number; grow?: Stats; items: Carried[]; wexp: Partial<Record<Kind, number>>;
  side: Side; x: number; y: number; done: boolean; /** steps already used this turn, for riders who go on after acting */ spent: number;
  carries?: string; carriedBy?: string; status?: Status[]; ai?: Ai; /** wakes up when somebody comes this near */ sight?: number; boss?: boolean; lead?: boolean; look?: string; face?: string; sworn?: boolean;
  wins?: number; fights?: number; mov?: number; bonus?: { stat: string; n: number }[]; group?: number;
};
export type Goal = { kind: 'rout' } | { kind: 'seize'; x: number; y: number } | { kind: 'boss' } | { kind: 'hold'; turns: number } | { kind: 'escape'; x: number; y: number };
export type Battle = {
  id: string; rows: string[]; levels?: string[]; turn: number; phase: Side; units: Unit[]; gone: string[]; gold: number; seed: number; goal: Goal; /** what has happened: villages seen, chests opened, talks had */ flags: Record<string, boolean>;
  over?: 'won' | 'lost'; bonds: Record<string, number>; ranks: Record<string, number>; convoy: Carried[]; casual: boolean; turnsTotal?: number; found: string[];
};
