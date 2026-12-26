/**
 * Plays by script and takes pictures, with the game's clock stepped by hand, so that it is quick and always the same:
 * `npx tsx tools/walk.ts <dir> "/?map=p0" "adv 3; tap 5,10; adv .5; shot a; click #end; film f 12 .05"` (needs `npm run dev`)
 */
import { existsSync } from 'node:fs';
import { chromium, type Page } from 'playwright';
const [dir, url, script] = process.argv.slice(2) as [string, string, string], arg = (k: string, d: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const [w, h] = arg('size', '412x892').split('x').map(Number) as [number, number], dpr = Number(arg('dpr', '2'));
const b = await chromium.launch({ executablePath: existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p: Page = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true });
p.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && console.log(m.type(), m.text().slice(0, 1500))); p.on('response', (r) => { if (r.status() >= 500) { console.log('server', r.status(), r.url()); process.exit(1); } }); p.on('pageerror', (e) => console.log('PAGE', e.stack?.slice(0, 900)));
await p.addInitScript(() => { (window as never as { __manual: boolean }).__manual = true; });
await p.goto('http://localhost:5210' + url); await p.waitForFunction('window.__bn?.ready', null, { timeout: 15000 }).catch(async (e) => { console.log('not ready:', (e as Error).message.slice(0, 200)); await b.close(); process.exit(1); });
const adv = (s: number, draw = true) => p.evaluate(async ([t, d]) => { const a = (window as never as { __bn: { app: { frame: (dt: number, d: boolean) => void } } }).__bn.app, n = Math.max(1, Math.round((t as number) * 30)); for (let i = 0; i < n; i++) { a.frame((t as number) / n, !!d && i === n - 1); for (let k = 0; k < 12; k++) await null; if (i % 10 === 9) await new Promise((r) => setTimeout(r, 0)); } }, [s, draw] as const);
const t0 = Date.now();
for (const c of script.split(';').map((q) => q.trim()).filter(Boolean)) {
  const [k, ...r] = c.split(' '), a = r.join(' ');
  try {
    if (k === 'adv') await adv(Number(a));
    else if (k === 'tap') { const [x, y] = a.split(',').map(Number); const [sx, sy] = await p.evaluate(([x2, y2]) => { const n = (window as never as { __bn: { app: { stage: { screenAt: (a: number, b: number, c: number) => [number, number] } }; fight?: V; game?: { fight?: V; atlas?: V } } }).__bn, v = (n.game?.fight ?? n.game?.atlas ?? n.fight)!; type V = { view: { field: { land: { height: (a: number, b: number) => number } } } }; return n.app.stage.screenAt(x2! + 0.5, y2! + 0.6, v.view.field.land.height(x2! + 0.5, y2! + 0.6)); }, [x, y]); await p.mouse.click(sx, sy); await adv(0.05); }
    else if (k === 'click') { await p.locator(a).first().click({ timeout: 3000, force: true }); await adv(0.05); }
    else if (k === 'shot') { await p.waitForTimeout(260); await p.screenshot({ path: `${dir}/${a}.png` }); }
    else if (k === 'film') { const [n, count, step] = r; for (let i = 0; i < Number(count); i++) { await adv(Number(step)); await p.screenshot({ path: `${dir}/${n}${String(i).padStart(2, '0')}.png`, clip: { x: 0, y: h * 0.18, width: w, height: h * 0.52 } }); } }
    else if (k === 'put') { const [who, x, y] = r; await p.evaluate(([n, x2, y2]) => { const f = (window as never as { __bn: { fight: { view: { sync(u: unknown): void; look(x: number, y: number, f: boolean): void }; b: { units: { name: string; x: number; y: number }[] } } } }).__bn.fight, u = f.b.units.find((q) => q.name === n)!; u.x = Number(x2); u.y = Number(y2); f.view.sync(f.b.units); f.view.look(u.x, u.y, true); }, [who, x, y] as string[]); }
    else if (k === 'js') console.log(JSON.stringify(await p.evaluate(a)));
    else if (k === 'until') { for (let i = 0; i < 400 && !(await p.evaluate(a)); i++) await adv(0.25, false); }
  } catch (e) { console.log(`"${c}":`, (e as Error).message.slice(0, 200)); await p.screenshot({ path: `${dir}/oops.png` }); break; }
}
console.log(`${((Date.now() - t0) / 1000).toFixed(1)}s`); await b.close();
