/** SPOILERS. Every scene, by name. */
import type { SceneDef } from '../game/stage';
import { SCENES1 } from './scenes1';
export const SCENES: Record<string, SceneDef> = Object.fromEntries([...SCENES1].map((s) => [s.id, s]));
