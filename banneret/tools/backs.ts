/** Pictures of the backs of fights: `npx tsx tools/backs.ts <dir> [--size=412x892] p0:. c5:^ c3:i ...` = map and letter of the ground (needs `npm run dev`) */
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
const [dir, ...rest] = process.argv.slice(2), size = rest.find((a) => a.startsWith('--size='))?.slice(7) ?? '412x892', ids = rest.filter((a) => !a.startsWith('--')), [w, h] = size.split('x').map(Number) as [number, number];
const b = await chromium.launch({ executablePath: existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const jobs = [...ids.entries()];
await Promise.all([0, 1, 2, 3].map(async () => { for (let j = jobs.shift(); j; j = jobs.shift()) {
  const [i, id] = j, [map, c] = id.split(':') as [string, string], p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); p.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && console.log(id, m.text().slice(0, 400))); p.on('pageerror', (e) => console.log(id, e.stack?.slice(0, 400)));
  await p.addInitScript(() => { (window as never as { __manual: boolean }).__manual = true; }); await p.goto(`http://localhost:5210/?map=${map}&mid&duel`); await p.waitForFunction('window.__bn?.ready');
  await p.evaluate(async (g) => { const n = (window as never as { __bn: { bout: (...a: string[]) => Promise<void>; app: { frame: (d: number, x: boolean) => void } } }).__bn; await n.bout('tamsin', 'x', g); for (let k = 0; k < 14; k++) { n.app.frame(0.05, k > 12); await new Promise((r) => setTimeout(r, 0)); } }, c);
  await p.waitForTimeout(700); await p.evaluate('__bn.app.frame(0.01, true)'); await p.screenshot({ path: `${dir}/b${String(i).padStart(2, '0')}.png` }); await p.close();
} }));
await b.close();
