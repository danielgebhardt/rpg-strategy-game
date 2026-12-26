/**
 * Plays through the game in a browser by tapping: `npx tsx tools/through.ts "/?done=p0&next=c1" [--to=c2] [--scenes] [--shots=<dir>]` (needs `npm run dev`).
 * Stops at the map once the battle `--to` (or the first one) is won, or when something hangs.
 */
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
const url = process.argv[2] ?? '/', arg = (k: string) => { const a = process.argv.find((q) => q.startsWith(`--${k}`)); return a ? (a.split('=')[1] ?? '1') : ''; }, [w, h] = (arg('size') || '412x892').split('x').map(Number) as [number, number];
const b = await chromium.launch({ executablePath: existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true }); let bad = 0;
p.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && (bad++, console.log('ERROR', m.text().slice(0, 600)))); p.on('pageerror', (e) => { bad++; console.log('PAGE', e.stack?.slice(0, 900)); });
await p.addInitScript(() => { (window as never as { __manual: boolean }).__manual = true; });
await p.goto('http://localhost:5210' + url); await p.waitForFunction('window.__bn?.ready');
if (!arg('scenes')) await p.evaluate(async () => { const s = await import('/src/game/settings.ts' as string) as { settings: { scenes: boolean } }; s.settings.scenes = false; });
if (url === '/') { for (const k of ['#new', '#classic']) { await p.evaluate('__bn.app.frame(0.5, false)'); await p.locator(k).click({ force: true }); } }
const t0 = Date.now(), log: string[] = [], to = arg('to'); let end = '', frames = 0; const seen = new Set<string>();
for (let i = 0; i < 4000 && !end && Date.now() - t0 < Number(arg('limit') || 540) * 1000; i++) {
  const r = await p.evaluate(async (look) => { const n = window as never as { __bn: { app: { frame: (dt: number, d: boolean) => void } } }, { step } = (await import('/tests/robot.ts' as string)) as { step: (q: unknown) => string }, out: string[] = []; for (let k = 0; k < 40; k++) { for (let j = 0; j < 4; j++) { n.__bn.app.frame(0.05, false); for (let q = 0; q < 14; q++) await null; } if (k % 5 === 0) await new Promise((z) => setTimeout(z, 0)); if (look) { const w = window as never as { __seen: Set<string>; __new?: string }; w.__seen ??= new Set(); const sig = [...document.querySelectorAll('.veil, .banner, .toast, .notice, .duelhud, .dock .card, .stage.over')].filter((e) => !e.closest('.out')).map((e) => { const q = e.firstElementChild ?? e; return `${e.className}/${q.className}/${e.querySelector('h2, h3, .cap')?.textContent ?? ''}`; }).join(' '); if (sig && !w.__seen.has(sig)) { w.__seen.add(sig); w.__new = sig; break; } } const s = step(n.__bn); if (s !== '-') out.push(s); if (/^(STUCK|MAP|LOST)/.test(s)) break; } return out; }, !!arg('panels')).catch((e: Error) => [`CRASH ${e.message.slice(0, 500)}`]);
  frames++; log.push(...r); const s = r.at(-1) ?? ''; if (/^(STUCK|MAP|LOST|CRASH)/.test(s)) end = s;
  if (arg('shots') && i % 6 === 0) { await p.evaluate('__bn.app.frame(0.01, true)'); await p.screenshot({ path: `${arg('shots')}/t${String(i).padStart(4, '0')}.png` }); }
  // a picture of every new kind of panel, sheet or notice that comes up
  if (arg('panels')) {
    const sig = await p.evaluate('(() => { const s = window.__new; window.__new = undefined; return s ?? ""; })()') as string;
    if (sig && !seen.has(sig) && seen.size < 60) { seen.add(sig); for (let k = 0; k < 6; k++) { await p.evaluate('__bn.app.frame(0.06, true)'); await p.waitForTimeout(40); } const n = String(seen.size).padStart(2, '0'); await p.screenshot({ path: `${arg('panels')}/${n}.png` }); console.log(n, sig.slice(0, 160)); }
  }
  const done = await p.evaluate('window.__bn.game?.g?.done.join() ?? ""') as string; if (to && done.split(',').includes(to) && r.includes('march')) end = `reached ${to}`;
}
const g = await p.evaluate('(() => { const g = __bn.game.g, f = __bn.game.fight; return JSON.stringify({ done: g?.done, gold: g?.co.gold, next: g?.next, turn: f?.b.turn, state: f?.state, people: g?.co.units.map((u) => `${u.id} ${u.level}`) }); })()');
if (arg('log') || /STUCK|CRASH/.test(end)) console.log(log.slice(-Number(arg('log') || 30)).join(' | ')); if (/STUCK|CRASH/.test(end) || !end) { await p.evaluate('__bn.app.frame(0.01, true)').catch(() => 0); await p.screenshot({ path: '/tmp/stuck.png' }); }
console.log(end || 'OUT OF TIME', g, `errors ${bad}`, `${((Date.now() - t0) / 1000).toFixed(0)}s`); await b.close(); process.exit(bad || /STUCK|CRASH/.test(end) || !end ? 1 : 0);
