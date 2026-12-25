/** Opens the built game in a browser without a screen, with its clock in our hands. */
import { chromium, type Browser, type Page } from 'playwright';
import { createServer, type Server } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join } from 'node:path';

const TYPES: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
export async function serve(dir = 'dist'): Promise<{ url: string; stop: () => void }> {
  const s: Server = createServer((q, r) => {
    const p = decodeURIComponent((q.url ?? '/').split('?')[0]);
    readFile(join(dir, p.endsWith('/') ? `${p}index.html` : p)).then(
      (d) => r.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'text/html' }).end(d),
      () => r.writeHead(404).end(),
    );
  });
  await new Promise<void>((ok) => s.listen(0, '127.0.0.1', ok));
  const a = s.address();
  return { url: `http://127.0.0.1:${typeof a === 'object' && a ? a.port : 0}/`, stop: () => s.close() };
}
export interface Shell {
  page: Page;
  browser: Browser;
  errors: string[];
  /** lets the game's clock run by so many ms, drawing only the last picture, or none (drawing is what takes the time) */
  run: (ms: number, step?: number, draw?: boolean) => Promise<void>;
  shot: (file: string) => Promise<void>;
  stop: () => Promise<void>;
}
export async function open(o: { w?: number; h?: number; scale?: number; storage?: Record<string, string>; hash?: string; touch?: boolean } = {}): Promise<Shell> {
  const site = await serve();
  const exe = '/opt/pw-browsers/chromium';
  const browser = await chromium.launch({ executablePath: existsSync(exe) ? exe : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: o.w ?? 1440, height: o.h ?? 790 }, deviceScaleFactor: o.scale ?? 1, hasTouch: !!o.touch, isMobile: !!o.touch });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.stack ?? e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  // tsx names the functions inside `evaluate` with a helper the page doesn't have
  await page.addInitScript('globalThis.__name = (f) => f');
  if (o.storage) await page.addInitScript((s) => { for (const [k, v] of Object.entries(s)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); }, o.storage);
  await page.goto(site.url + (o.hash ?? ''));
  await page.waitForFunction(() => !!(window as never as { __nb?: unknown }).__nb, undefined, { timeout: 60000 });
  await page.evaluate(() => {
    const a = (window as never as { __nb: { app: { manual: boolean; scene: { stage: { autoQuality: boolean; render: (d: number) => void } } } } }).__nb.app;
    a.manual = true;
    a.scene.stage.autoQuality = false;
  });
  const run = (ms: number, step = 40, draw = true) =>
    page.evaluate(async ([ms, step, draw]) => {
      const a = (window as never as { __nb: { app: { step: (n: number) => void; scene: { field?: unknown; stage: { render: (d: number) => void } } } } }).__nb.app;
      const st = a.scene.stage;
      const real = st.render;
      if (!a.scene.field) return;
      for (let t = 0; t < ms; t += step) {
        const last = draw && t + step >= ms;
        st.render = last ? real : () => {};
        a.step(step);
        // promises between the steps
        await new Promise((r) => setTimeout(r, 0));
      }
      st.render = real;
    }, [ms, step, draw] as const);
  return { page, browser, errors, run, shot: async (file) => void (await page.screenshot({ path: file })), stop: async () => (await browser.close(), site.stop()) };
}
