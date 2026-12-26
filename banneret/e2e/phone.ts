/**
 * The built game as a phone has it: it can be installed, opens without a connection, the Back button steps back instead of leaving, and the picture
 * comes back after the graphics card was taken away. `npx vite build && npx tsx e2e/phone.ts`
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';
const must = (ok: unknown, what: string) => { if (!ok) throw new Error(`NOT: ${what}`); console.log(`ok  ${what}`); };
const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const HOME = '/rpg-strategy-game/banneret/', site = createServer((req, res) => {
  const path = normalize(decodeURIComponent((req.url ?? '/').split('?')[0]!)), f = path.startsWith(HOME) ? join('dist', path.slice(HOME.length) || 'index.html') : '';
  if (!f || !existsSync(f) || !statSync(f).isFile()) { res.writeHead(404).end(); return; } res.writeHead(200, { 'Content-Type': TYPES[extname(f)] ?? 'application/octet-stream' }).end(readFileSync(f));
});
await new Promise<void>((r) => site.listen(0, r)); const url = `http://localhost:${(site.address() as { port: number }).port}${HOME}`;
const exe = '/opt/pw-browsers/chromium', b = await chromium.launch({ executablePath: existsSync(exe) ? exe : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await (await b.newContext({ viewport: { width: 412, height: 892 }, hasTouch: true, isMobile: true })).newPage(), wrong: string[] = []; p.on('pageerror', (e) => wrong.push(e.message));
  await p.addInitScript(() => { (window as never as { __manual: boolean }).__manual = true; });
  const cdp = await p.context().newCDPSession(p), go = (s: number) => p.evaluate((t) => { const a = (window as never as { __bn: { app: { frame(d: number, on: boolean): void } } }).__bn.app; for (let i = 0; i < t * 20; i++) a.frame(0.05, false); a.frame(0.001, true); }, s), ready = () => p.waitForFunction('window.__bn?.ready');
  await p.goto(url); await ready(); await p.evaluate(() => navigator.serviceWorker.ready.then(() => new Promise((r) => setTimeout(r, 400))));
  const m = await cdp.send('Page.getAppManifest'); must(m.data && !m.errors.length, 'the manifest is read without errors');
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors'), bad = installabilityErrors.filter((e) => e.errorId !== 'in-incognito'); must(!bad.length, `it can be installed ${JSON.stringify(bad)}`);
  const kept = await p.evaluate(async () => (await caches.keys()).join()); must(/^banneret-\w+$/.test(kept), `one store of its own: ${kept}`);
  site.close(); site.closeAllConnections(); await p.context().setOffline(true); await p.reload(); await ready(); await p.waitForSelector('#new');
  must(await p.evaluate(() => document.fonts.check('600 20px "Grenze Gotisch"')), 'and opens without a connection, letters and all');
  const tap = async (s: string) => { await go(0.4); await p.locator(s).first().tap(); await p.waitForTimeout(80); await go(0.4); }, there = (s: string) => p.locator(s).count();
  // what may be gone by the time a finger gets there is pressed in the same moment it is found
  const maybe = async (s: string) => { const on = await p.evaluate((q) => { const e = document.querySelector<HTMLElement>(q); if (!e || e.closest('.out')) return false; e.click(); return true; }, s); await p.waitForTimeout(80); await go(0.4); return on; };
  await tap('#new'); must(await there('.page'), 'a page is open'); await p.goBack().catch(() => {}); await p.waitForTimeout(400); must(!(await there('.page')) && p.url().startsWith(url), 'Back closes it and stays in the game');
  await tap('#new'); await tap('#classic'); await go(3); for (let i = 0; i < 12 && !(await there('#menu')); i++) { await maybe('#skip'); await go(2); }
  must(await there('#menu'), 'a new game begins without a connection'); for (let i = 0; i < 20 && !(await there('#end')); i++) { for (const k of ['#got', '#skip', '#begin']) if (await maybe(k)) break; await go(1); } must(await there('#end'), 'the first turn comes');
  await p.goBack().catch(() => {}); await p.waitForTimeout(400); await go(0.4); must(await there('.page'), 'Back in a battle opens its menu'); await p.goBack().catch(() => {}); await p.waitForTimeout(400); await go(0.4); must(!(await there('.page')), 'and once more closes it');
  // the same picture before and after
  const look = () => p.evaluate(() => { const a = (window as never as { __bn: { app: { fit(): void; frame(d: number, on: boolean): void; canvas: HTMLCanvasElement } } }).__bn.app; a.fit(); a.frame(0, true); const c = document.createElement('canvas'); c.width = 206; c.height = 446; const g = c.getContext('2d')!; g.drawImage(a.canvas, 0, 0, 206, 446); return [...g.getImageData(0, 0, 206, 446).data]; });
  const before = await look(); must(new Set(before).size > 60, 'there is a picture');
  await p.evaluate(() => { const c = document.querySelector('canvas')!, x = (c.getContext('webgl2') as WebGL2RenderingContext).getExtension('WEBGL_lose_context')!; x.loseContext(); return new Promise<void>((r) => setTimeout(() => { c.addEventListener('webglcontextrestored', () => setTimeout(r, 200), { once: true }); x.restoreContext(); }, 300)); });
  const after = await look(); let off = 0; const where = new Set<string>(); for (let i = 0; i < before.length; i++) if (Math.abs(before[i]! - after[i]!) > 12) { off++; const q = i >> 2; where.add(`${Math.floor((q % 206) / 20)},${Math.floor(q / 206 / 20)}`); } must(off / before.length < 0.01, `the picture is back after the graphics card was taken away (${((off / before.length) * 100).toFixed(2)}% differs, ${[...where].slice(0, 12).join(' ')})`);
  must(!wrong.length, `no errors ${wrong.join(' | ')}`);
} finally { await b.close(); site.close(); }
