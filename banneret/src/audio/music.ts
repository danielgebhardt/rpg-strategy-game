/** Which song plays, and how loud everything is. */
import { playMusic, volumes } from './engine.ts';
import { settings } from '../game/settings.ts';
export const play = (song: string | null) => playMusic(song);
export function volume() { volumes(settings.music, settings.sound); }
volume();
