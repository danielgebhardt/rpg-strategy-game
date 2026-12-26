/** What the player has set, for all games together. */
import { KEY } from '../name.ts';
export const settings = { scenes: true, speed: 1, autoEnd: true, lessons: true, music: 0.6, sound: 0.8, text: 1 };
const k = `${KEY}.settings.v1`;
try { Object.assign(settings, JSON.parse(localStorage.getItem(k) ?? '{}')); } catch { /* as it was */ }
export const keepSettings = () => { try { localStorage.setItem(k, JSON.stringify(settings)); } catch { /* full or forbidden */ } };
