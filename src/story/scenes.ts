/** SPOILERS. Every scene, by name. */
import type { SceneDef } from './script';
import { SCENES1 } from './scenes1';
import { SCENES2 } from './scenes2';
import { SCENES3 } from './scenes3';
export const SCENES: Record<string, SceneDef> = Object.fromEntries([...SCENES1, ...SCENES2, ...SCENES3].map((s) => [s.id, s]));
