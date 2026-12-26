import './style.css';
import { App } from './game/app.ts';
import { Fight } from './game/fight.ts';
import { Campaign } from './game/campaign.ts';
import { hero, start } from './rules/setup.ts';
import { CAST } from './story/cast.ts';
import { ask } from './ui/ask.ts';
import { onTrouble } from './game/save.ts';
if (import.meta.env.PROD && 'serviceWorker' in navigator) window.addEventListener('load', () => void navigator.serviceWorker.register('sw.js').catch(() => {}));
const app = new App(), q = new URLSearchParams(location.search);
(window as unknown as { __bn: unknown }).__bn = { app };
// something nobody thought of: say so, and offer the way back to the last thing that was kept
let fell = false; const oops = (e: unknown) => { console.error(e); if (fell || app.manual) return; fell = true; void ask(app, 'Something went wrong. Your game is safe: it was saved a moment ago.', 'Load it again', 'Go on').then((ok) => { fell = false; if (ok) location.reload(); }); };
window.addEventListener('error', (e) => oops(e.error ?? e.message)); window.addEventListener('unhandledrejection', (e) => oops(e.reason));
// a full or forbidden storage is told once, not found out later
onTrouble(() => void ask(app, 'This browser won\'t let the game save. If you close it now, your progress since the last save is lost.', 'All right', 'Go on'));
await Promise.all([document.fonts.load('600 20px "Grenze Gotisch"'), document.fonts.load('700 15px "Alegreya Sans"')]);
if ((window as unknown as { __manual?: boolean }).__manual) app.manual = true;
if (q.has('map')) await bench();
else { const c = new Campaign(app); (window as unknown as { __bn: Record<string, unknown> }).__bn.game = c; const at = q.get('done'); if (at !== null) { const { trial } = await import('./game/trial.ts'); void c.from(trial(at.split(',').filter(Boolean), q.get('next') ?? undefined)); } else void c.run(); }
(window as unknown as { __bn: Record<string, unknown> }).__bn.ready = true;

/** one battle, fight or scene by itself, for looking at it: `?map=c3`, `&duel`, `&scene=p0a`, `&mid` */
async function bench() {
const co = { units: Object.keys(CAST).map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false };
const id = q.get('map') ?? 'p0', b = start(id, co, null, 5);
const f = new Fight(app, b, co, () => {}, () => {}); (window as unknown as { __bn: Record<string, unknown> }).__bn.fight = f;
if (q.has('duel')) { const { fight, forecast } = await import('./rules/battle.ts'); const { duel } = await import('./game/duel.ts'); (window as unknown as { __bn: Record<string, unknown> }).__bn.bout = async (x: string, y: string, g: string, w?: string, seed?: number) => { const who = (n: string) => b.units.find((u) => u.id === n || u.name === n) ?? (CAST[n] ? hero(n) : null) ?? b.units.find((u) => u.side !== 'player')!, A = who(x), D = who(y); if (seed) b.seed = seed; const W = w ? { id: w, uses: 9 } : A.items[0]!; if (w) A.items.unshift(W); D.x = 0; D.y = 0; A.x = 0; A.y = (await import('./rules/data.ts')).ITEMS[W.id]!.range![1]; const a = structuredClone(A), d = structuredClone(D), odds = forecast(b, A, W, D); void duel(app, f, { a, d, f: fight(b, A, W, D), odds, ground: [g, g] }); }; app.stage.fade = 0; }
else if (q.has('scene')) { const { talk } = await import('./game/talk.ts'); void talk(app, q.get('scene')!); }
else void f.run(!q.has('mid'));
}
