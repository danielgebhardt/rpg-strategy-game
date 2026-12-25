/** SPOILERS. Every scene, by name. */
import type { SceneDef } from './script';
import { SCENES1 } from './scenes1';
import { SCENES2 } from './scenes2';
import { SCENES3 } from './scenes3';
import { SCENES4 } from './scenes4';
import { LIVE } from './live';
export const SCENES: Record<string, SceneDef> = Object.fromEntries([...SCENES1, ...SCENES2, ...(LIVE > 2 ? SCENES3 : []), ...(LIVE > 3 ? SCENES4 : [])].map((s) => [s.id, s]));
