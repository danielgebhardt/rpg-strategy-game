/** The clock, the fingers and the one thing that is on the screen. Scenes come and go; everything else asks the app for time. */
import { Stage } from '../gfx/stage.ts';

export interface Scene {
  /** something moves that has to be smooth */
  busy: boolean;
  step(dt: number): void;
  tap?(x: number, y: number): void;
  hold?(x: number, y: number): void;
  drag?(dx: number, dy: number): void;
  dragged?(): void;
  pinch?(steps: number, x: number, y: number): void;
  resize?(): void;
  /** the Back button; says whether it was used */
  back?(): boolean;
  /** marks above the picture: health, icons */
  over?(c: CanvasRenderingContext2D, k: number): void;
}
type Wait = { left: number; done: () => void };
type Tween = { t: number; long: number; f: (k: number) => void; done: () => void };

export class App {
  stage: Stage; canvas = document.querySelector<HTMLCanvasElement>('#c')!; top = document.querySelector<HTMLCanvasElement>('#over')!; ui = document.querySelector<HTMLElement>('#ui')!;
  scene: Scene | null = null;
  /** faster while a finger rests on the screen during the other side's turn */
  haste = 1;
  /** checks step the clock themselves */
  manual = false;
  /** extra texels per tile asked for with two fingers: whole numbers, so that pixels stay square */
  extra = 0;
  private waits: Wait[] = []; private tweens: Tween[] = []; private g: CanvasRenderingContext2D; private last = 0; private due = 0; private stir = 0;
  constructor() {
    this.stage = new Stage(this.canvas); this.g = this.top.getContext('2d')!;
    this.fit(); addEventListener('resize', () => this.fit()); addEventListener('orientationchange', () => setTimeout(() => this.fit(), 200));
    this.fingers();
    requestAnimationFrame(this.loop);
  }
  get base() { return Math.max(1, Math.round(devicePixelRatio * (Math.min(innerWidth, innerHeight) >= 700 ? 1.5 : 1.12))); }
  fit() {
    const d = devicePixelRatio, w = Math.round(innerWidth * d), h = Math.round(innerHeight * d), s = this.stage;
    s.zoom = Math.max(1, this.base + this.extra); s.resize(w, h); this.top.width = w; this.top.height = h;
    document.documentElement.classList.toggle('wide', innerWidth > innerHeight * 1.05);
    this.scene?.resize?.(); this.stir = 0.5;
  }
  private loop = (t: number) => {
    requestAnimationFrame(this.loop);
    if (this.manual || document.hidden) { this.last = t; return; }
    const dt = Math.min(0.1, (t - this.last) / 1000);
    // sixty pictures a second while something moves, far fewer while everybody only breathes
    const busy = this.scene?.busy || this.tweens.length > 0 || this.stir > 0;
    if (!busy && t < this.due - 4) return;
    this.due = t + 1000 / 22; this.last = t; this.stir = Math.max(0, this.stir - dt);
    this.frame(dt);
  };
  /** one picture; `draw` = false only moves the clock on */
  frame(dt: number, draw = true) {
    for (const w of [...this.waits]) { w.left -= dt * this.haste; if (w.left <= 0) { this.waits.splice(this.waits.indexOf(w), 1); w.done(); } }
    for (const w of [...this.tweens]) { w.t += dt * this.haste; const k = Math.min(1, w.t / w.long); w.f(k); if (k >= 1) { this.tweens.splice(this.tweens.indexOf(w), 1); w.done(); } }
    this.stage.time += dt; this.scene?.step(dt);
    if (!draw) return;
    this.stage.render();
    this.g.clearRect(0, 0, this.top.width, this.top.height); this.scene?.over?.(this.g, devicePixelRatio);
  }
  wait(s: number): Promise<void> { return s <= 0 ? Promise.resolve() : new Promise((done) => this.waits.push({ left: s, done })); }
  /** calls `f` with 0 to 1 over so many seconds */
  tween(long: number, f: (k: number) => void): Promise<void> { f(0); return new Promise((done) => this.tweens.push({ t: 0, long, f, done })); }
  async fade(to: number, s = 0.3) { const a = this.stage.fade; if (a === to) return; await this.tween(s, (k) => { this.stage.fade = a + (to - a) * k; }); }

  // ---- fingers: a tap, a long press, a drag, two fingers apart
  private fingers() {
    const c = this.top, on = new Map<number, [number, number]>(); let start: [number, number, number] | null = null, moved = false, timer = 0, gap = 0, held = false;
    const clear = () => { clearTimeout(timer); timer = 0; };
    c.addEventListener('pointerdown', (e) => {
      try { c.setPointerCapture(e.pointerId); } catch { /* a check's made-up finger */ } on.set(e.pointerId, [e.clientX, e.clientY]);
      if (on.size === 1) { start = [e.clientX, e.clientY, performance.now()]; moved = held = false; clear(); timer = window.setTimeout(() => { if (!moved && on.size === 1) { held = true; this.scene?.hold?.(e.clientX, e.clientY); } }, 420); }
      else if (on.size === 2) { clear(); moved = true; const [a, b] = [...on.values()]; gap = Math.hypot(a![0] - b![0], a![1] - b![1]); }
    });
    c.addEventListener('pointermove', (e) => {
      const p = on.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p[0], dy = e.clientY - p[1];
      if (on.size === 1 && start) {
        if (!moved && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 9) { moved = true; clear(); }
        if (moved && !held) { this.scene?.drag?.(dx, dy); this.stir = 0.4; }
        if (!moved) return;
      }
      on.set(e.pointerId, [e.clientX, e.clientY]);
      if (on.size === 2) { const [a, b] = [...on.values()], g = Math.hypot(a![0] - b![0], a![1] - b![1]); if (g / gap > 1.28 || gap / g > 1.28) { this.zoomBy(g > gap ? 1 : -1, (a![0] + b![0]) / 2, (a![1] + b![1]) / 2); gap = g; } }
    });
    const up = (e: PointerEvent) => {
      if (!on.delete(e.pointerId)) return; clear();
      if (on.size) return;
      if (e.type === 'pointerup' && start && !moved && !held) this.scene?.tap?.(e.clientX, e.clientY);
      if (moved) this.scene?.dragged?.();
      start = null;
    };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', (e) => { e.preventDefault(); this.zoomBy(e.deltaY < 0 ? 1 : -1, e.clientX, e.clientY); }, { passive: false });
    c.addEventListener('contextmenu', (e) => { e.preventDefault(); });
  }
  zoomBy(n: number, x: number, y: number) { const was = this.extra; this.extra = Math.max(-Math.floor(this.base / 3), Math.min(Math.ceil(this.base * 0.7), this.extra + n)); if (this.extra !== was && this.scene?.pinch) { this.fit(); this.scene.pinch(this.extra, x, y); } else this.extra = was; }
  /** keeps drawing smoothly for a moment */
  wake(s = 0.4) { this.stir = Math.max(this.stir, s); }
}
