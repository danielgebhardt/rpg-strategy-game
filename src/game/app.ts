/** The game from the outside in: the clock, the mouse and the keys, and which screen is up. */
import { Scene } from '../view/scene';
import { Talk } from '../ui/talk';
import { HOLD, startTips } from '../ui/tips';
import { startTouch } from '../ui/touch';
import { onSettings } from '../ui/pages';
import { Win } from '../ui/window';
import { loadSettings, settings } from './settings';
import { battleOf } from '../story/battles';
import { Story } from './story';

/** Whatever is on the field: a battle, or the camp. It gets the mouse and the keys. */
export interface Board {
  move(px: number, py: number): void;
  tap(px: number, py: number): void;
  /** a finger held down: what is there? */
  hold?(px: number, py: number): void;
  /** a right click or Escape: true if there was something to step back from */
  back(): boolean;
  key(e: KeyboardEvent): boolean;
  frame(now: number): void;
  menu(): unknown;
  readonly moving: boolean;
  /** played at the speed the player chose */
  readonly timed: boolean;
  /** something went wrong, again and again */
  fail?(e: unknown): void;
}

/** how far two fingers have to turn before the view does (radians) */
const TWIST = 0.6;

declare global {
  interface Window {
    __nb?: unknown;
  }
}

export class App {
  scene: Scene;
  talk: Talk;
  ui = document.getElementById('ui')!;
  view = document.getElementById('view')!;
  fight: Board | null = null;
  /** called every frame with the ms that went by */
  onFrame: ((ms: number) => void) | null = null;
  /** the checks step the clock themselves */
  manual = false;
  private last = 0;
  private held = new Set<string>();

  constructor() {
    loadSettings();
    this.scene = new Scene(this.view);
    this.talk = new Talk(this.ui);
    startTips(this.ui);
    startTouch(this.ui);
    const apply = () => {
      this.scene.stage.saver = settings.saver;
      this.scene.shakes = settings.shake;
    };
    apply();
    onSettings(apply);
    this.mouse();
    this.keys();
    // an order that broke off in the middle would leave the battle standing still (what the browser refuses, such as full screen, is no such thing)
    window.addEventListener('unhandledrejection', (e) => e.reason instanceof DOMException || this.fight?.fail?.(e.reason));
    window.addEventListener('resize', () => this.scene.stage.resize());
  }

  async start() {
    await Promise.race([Promise.all(['400 20px "IM Fell English SC"', '400 16px Alegreya', '400 16px "Alegreya Sans"', '700 16px "Alegreya Sans"'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]);
    const story = new Story(this);
    window.__nb = { app: this, story, battleOf };
    const loop = (t: number) => {
      requestAnimationFrame(loop);
      if (this.manual || !this.scene.field) return;
      if (!this.scene.stage.due(t, this.scene.busy || !!this.fight?.moving || this.held.size > 0)) return;
      this.step(Math.min(60, t - (this.last || t)));
      this.last = t;
    };
    requestAnimationFrame(loop);
    await story.main();
  }
  /** One picture, `ms` after the last one. */
  step(ms: number) {
    const s = this.scene;
    const k = this.held;
    if (k.size) {
      const v = ms * 0.75;
      s.pan((k.has('a') ? v : 0) - (k.has('d') ? v : 0), (k.has('w') ? v : 0) - (k.has('s') ? v : 0));
    }
    this.now += ms;
    s.tick(ms, this.fight?.timed ? settings.speed : 1);
    try {
      this.fight?.frame(this.now);
      this.wrong = 0;
    } catch (e) {
      // one bad picture is no harm, but a second of them is
      if (++this.wrong < 40 || !this.fight?.fail) throw e;
      this.fight.fail(e);
    }
    this.onFrame?.(ms);
  }
  now = 1;
  /** pictures in a row that couldn't be drawn */
  private wrong = 0;

  private mouse() {
    const v = this.view;
    let down: { x: number; y: number; b: number; moved: boolean } | null = null;
    /** fingers on the field */
    const fingers = new Map<number, { x: number; y: number }>();
    /** how two of them stand: the middle, how far apart, at what angle, and how far they have turned since the view last did, and whether it has already */
    let two: { x: number; y: number; far: number; at: number; turned: number; again: boolean } | null = null;
    let hold = 0;
    const span = () => {
      const [a, b] = [...fingers.values()];
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, far: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), at: Math.atan2(b.y - a.y, b.x - a.x) };
    };
    v.addEventListener('contextmenu', (e) => e.preventDefault());
    // the browser sends a click after a finger is lifted, to whatever has come up there in the meantime: a touch that began on the field presses no button
    let field = false;
    window.addEventListener('pointerdown', (e) => (field = e.pointerType === 'touch' && v.contains(e.target as Node)), true);
    window.addEventListener('click', (e) => field && !v.contains(e.target as Node) && (e.stopPropagation(), e.preventDefault()), true);
    v.addEventListener('pointerdown', (e) => {
      v.setPointerCapture(e.pointerId);
      clearTimeout(hold);
      if (e.pointerType === 'touch') {
        fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (fingers.size > 1) {
          down = null;
          two = fingers.size === 2 ? { ...span(), turned: 0, again: false } : null;
          return;
        }
        hold = window.setTimeout(() => {
          if (!down || down.moved || this.talk.busy || !this.fight?.hold) return;
          this.fight.hold(down.x, down.y);
          down = null;
        }, HOLD);
      }
      down = { x: e.clientX, y: e.clientY, b: e.button, moved: false };
    });
    v.addEventListener('pointermove', (e) => {
      const f = fingers.get(e.pointerId);
      if (f) [f.x, f.y] = [e.clientX, e.clientY];
      if (two) {
        if (fingers.size !== 2 || !this.fight) return;
        const n = span();
        let d = n.at - two.at;
        if (d > Math.PI) d -= 2 * Math.PI;
        if (d < -Math.PI) d += 2 * Math.PI;
        let turned = two.turned + d;
        let again = two.again;
        // a second quarter takes twice as much, so that one good twist doesn't turn it too far, or back
        if (Math.abs(turned) > (again ? 2 * TWIST : TWIST)) {
          this.scene.spin(turned > 0 ? -1 : 1);
          turned = 0;
          again = true;
        }
        this.scene.pinch(n.far / two.far, n.x, n.y, n.x - two.x, n.y - two.y);
        two = { ...n, turned, again };
        return;
      }
      if (down) {
        const [dx, dy] = [e.clientX - down.x, e.clientY - down.y];
        // a finger is never as still as a mouse
        if (!down.moved && Math.hypot(dx, dy) < (f ? 12 : 7)) return;
        down.moved = true;
        clearTimeout(hold);
        if (this.fight) this.scene.pan(dx, dy);
        down.x = e.clientX;
        down.y = e.clientY;
        return;
      }
      if (!f) this.fight?.move(e.clientX, e.clientY);
    });
    const lift = (e: PointerEvent) => {
      clearTimeout(hold);
      fingers.delete(e.pointerId);
      // the finger that is still down after a pinch neither drags nor taps
      if (fingers.size < 2) two = null;
      const d = down;
      down = null;
      return d;
    };
    v.addEventListener('pointerup', (e) => {
      const d = lift(e);
      if (!d || d.moved || this.talk.busy) return;
      if (d.b === 2) {
        this.fight?.back();
      } else if (d.b === 0) this.fight?.tap(e.clientX, e.clientY);
    });
    v.addEventListener('pointercancel', lift);
    v.addEventListener('wheel', (e) => {
      e.preventDefault();
      // two fingers pinched on a trackpad arrive as a wheel with Ctrl held, in much smaller steps
      if (this.fight) this.scene.zoomBy(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * (e.ctrlKey ? 0.012 : 0.0035)));
    }, { passive: false });
  }
  private keys() {
    window.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        if (Win.escape()) return;
        if (this.fight && !this.fight.back()) void this.fight.menu();
        return;
      }
      if (Win.any) return;
      if (!this.fight || this.talk.busy) return;
      if ('wasd'.includes(k) && k.length === 1) return void this.held.add(k);
      if (e.repeat && !k.startsWith('arrow')) return;
      if (k === 'q') return this.scene.spin(-1);
      if (k === 'e') return this.scene.spin(1);
      if (k === '+' || k === '=') return this.scene.zoomBy(1.15);
      if (k === '-') return this.scene.zoomBy(1 / 1.15);
      if (this.fight.key(e)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => this.held.clear());
  }
}
