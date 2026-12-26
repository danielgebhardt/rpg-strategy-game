/** The phone around the game: its Back button, the whole screen, and a context that the graphics card has taken away. */
import type { App } from '../game/app.ts';
type Turnable = ScreenOrientation & { lock?: (o: string) => Promise<void> };

export const isFull = () => !!document.fullscreenElement;
const own = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches && !isFull();
/** in a browser on a phone the game can ask for the whole screen; installed, it has it already */
export const canFull = () => !!document.documentElement.requestFullscreen && !own();
export async function full(on: boolean) {
  try { if (on && !isFull()) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); else if (!on && isFull()) await document.exitFullscreen(); } catch { /* it plays without it */ }
  free();
}
/** opened inside another app of this address, which may hold the screen sideways: this game goes by how the phone is held */
const free = () => { void (screen.orientation as Turnable | undefined)?.lock?.('any').catch(() => {}); };

/** what Back does: close what lies on top, else a step back in the battle or the menu; never leave a game by accident. False = nothing to go back from */
function press(app: App): boolean {
  const veil = [...document.querySelectorAll<HTMLElement>('#ui .veil:not(.out)')].filter((v) => v.style.display !== 'none').pop();
  if (veil) { veil.querySelector<HTMLElement>('#close, #no, #got, #back')?.click(); return true; }
  if (document.querySelector('.title')) return false;
  if (app.scene?.back?.()) return true;
  document.querySelector<HTMLElement>('.dock:not(.empty) #back, #menu')?.click(); return true;
}
export function phone(app: App) {
  if (own()) free();
  let armed = false; const inside = () => !document.querySelector('.title') || !!document.querySelector('#ui .veil:not(.out)');
  // the browser only tells a page about Back when there is an entry of its own to go back from, made after a touch
  window.addEventListener('click', () => setTimeout(() => { if (armed || !matchMedia('(pointer: coarse)').matches || !inside()) return; armed = true; history.pushState({ back: 1 }, ''); }), true);
  window.addEventListener('popstate', () => { if (!armed) return; armed = false; if (!inside()) { history.back(); return; } press(app); setTimeout(() => { if (inside()) { armed = true; history.pushState({ back: 1 }, ''); } }, 300); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.repeat) press(app); });
  // three.js brings back what it knows of; the kept picture of the land has to be painted again
  app.canvas.addEventListener('webglcontextrestored', () => { app.stage.lost(); app.fit(); app.wake(1); });
}
