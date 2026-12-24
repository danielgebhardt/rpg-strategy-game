/** The game from the outside in: the clock, the mouse and the keys, and which screen is up. */
import { Scene } from '../view/scene';
import { Talk } from '../ui/talk';
import { startTips } from '../ui/tips';
import { onSettings } from '../ui/pages';
import { Win } from '../ui/window';
import { loadSettings, settings } from './settings';
import { Story } from './story';

/** Whatever is on the field: a battle, or the camp. It gets the mouse and the keys. */
export interface Board {
  move(px: number, py: number): void;
  tap(px: number, py: number): void;
  /** a right click or Escape: true if there was something to step back from */
  back(): boolean;
  /** a right click with nothing to step back from */
  click?(t: null): void;
  key(e: KeyboardEvent): boolean;
  frame(now: number): void;
  menu(): unknown;
  readonly moving: boolean;
  /** played at the speed the player chose */
  readonly timed: boolean;
}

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
    const apply = () => {
      this.scene.stage.saver = settings.saver;
      this.scene.shakes = settings.shake;
    };
    apply();
    onSettings(apply);
    this.mouse();
    this.keys();
    window.addEventListener('resize', () => this.scene.stage.resize());
  }

  async start() {
    await Promise.race([Promise.all(['400 20px "IM Fell English SC"', '400 16px Alegreya', '400 16px "Alegreya Sans"', '700 16px "Alegreya Sans"'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]);
    const story = new Story(this);
    window.__nb = { app: this, story };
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
    this.fight?.frame(this.now);
    this.onFrame?.(ms);
  }
  now = 1;

  private mouse() {
    const v = this.view;
    let down: { x: number; y: number; b: number; moved: boolean } | null = null;
    v.addEventListener('contextmenu', (e) => e.preventDefault());
    v.addEventListener('pointerdown', (e) => {
      down = { x: e.clientX, y: e.clientY, b: e.button, moved: false };
      v.setPointerCapture(e.pointerId);
    });
    v.addEventListener('pointermove', (e) => {
      if (down) {
        const [dx, dy] = [e.clientX - down.x, e.clientY - down.y];
        if (!down.moved && Math.hypot(dx, dy) < 7) return;
        down.moved = true;
        if (this.fight) this.scene.pan(dx, dy);
        down.x = e.clientX;
        down.y = e.clientY;
        return;
      }
      this.fight?.move(e.clientX, e.clientY);
    });
    v.addEventListener('pointerup', (e) => {
      const d = down;
      down = null;
      if (!d || d.moved || this.talk.busy) return;
      if (d.b === 2) {
        if (this.fight && !this.fight.back()) this.fight.click?.(null);
      } else if (d.b === 0) this.fight?.tap(e.clientX, e.clientY);
    });
    v.addEventListener('pointercancel', () => (down = null));
    v.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (this.fight) this.scene.zoomBy(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.0035));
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
