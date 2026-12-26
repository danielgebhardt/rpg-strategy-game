/**
 * Phones: what the game does differently under a finger. `touch` on the page = no mouse, `phone` = a small screen as well (its own layout,
 * at the foot of style.css). A laptop has neither and stays as it is.
 */
import { button, h } from './dom';
import { Win } from './window';

/** the smaller side of a phone's screen is under this many pixels; a tablet's isn't */
const SMALL = 560;
const coarse = matchMedia('(pointer: coarse)');
export const touch = () => coarse.matches;
export const phone = () => coarse.matches && Math.min(innerWidth, innerHeight) < SMALL;
/** The same instruction for a mouse or for a finger. */
export const said = (mouse: string, finger: string) => (touch() ? finger : mouse);

const doc = document as Document & { webkitFullscreenElement?: Element };
export const isFull = () => !!doc.fullscreenElement;
export const canFull = () => !!document.documentElement.requestFullscreen && (isFull() || !matchMedia('(display-mode: fullscreen)').matches);
/** All of the screen, held sideways. Has to be asked for from a tap; where a phone can't do it, nothing happens. */
export async function goFull() {
  try {
    // installed, it has the whole screen already
    if (!isFull() && !matchMedia('(display-mode: fullscreen)').matches) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape');
  } catch {
    /* the page works without it */
  }
}
export const leaveFull = () => void document.exitFullscreen().catch(() => {});

export function startTouch(root: HTMLElement) {
  const turn = h('div', 'turnme', h('div', 'turnpic'), h('h2', '', 'Turn your phone sideways'), h('p', '', 'The battles need the width.'), canFull() && button('btn main', () => void goFull(), 'Fill the screen, sideways'));
  root.append(turn);
  const mark = () => {
    document.body.classList.toggle('touch', touch());
    document.body.classList.toggle('phone', phone());
  };
  mark();
  coarse.addEventListener('change', mark);
  window.addEventListener('resize', mark);
  // a finger held down is for reading (tips.ts), never for the browser's own menu, except where text is copied or pasted
  document.addEventListener('contextmenu', (e) => touch() && !(e.target as Element | null)?.closest?.('textarea') && e.preventDefault());
  back();
}

/**
 * The phone's Back button does what Back does on the screen, and never throws a battle away. The browser only tells a page about it
 * when there is an entry of the page's own to go back from, and Chrome only counts entries made after a touch.
 */
function back() {
  let armed = false;
  // (the first page itself: a battle's banner has a title too)
  const inside = () => Win.any || !document.querySelector('#ui > .title');
  const arm = () => {
    armed = true;
    history.pushState({ back: 1 }, '');
  };
  window.addEventListener('click', () => {
    // after the tap has done what it does: it may have opened something
    setTimeout(() => {
      if (!armed && touch() && inside()) arm();
    });
  }, true);
  window.addEventListener('popstate', () => {
    if (!armed) return;
    armed = false;
    if (!inside()) return history.back();
    // Escape would skip a whole conversation
    if (!document.body.classList.contains('talking')) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    // and ready for the next one right away: two in a row are common
    if (inside()) arm();
  });
}
