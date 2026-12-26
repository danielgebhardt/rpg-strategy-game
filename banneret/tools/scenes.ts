/** One picture out of every scene: `npx tsx tools/scenes.ts <dir> [--size=] [--tap=3] p0a c1a ...` (needs `npm run dev`; SPOILERS) */
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
const [dir, ...rest] = process.argv.slice(2), arg = (k: string, d: string) => rest.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d, ids = rest.filter((a) => !a.startsWith('--')), [w, h] = arg('size', '412x892').split('x').map(Number) as [number, number], taps = Number(arg('tap', '3'));
const b = await chromium.launch({ executablePath: existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const jobs = [...ids];
await Promise.all([0, 1, 2, 3].map(async () => { for (let id = jobs.shift(); id; id = jobs.shift()) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); p.on('pageerror', (e) => console.log(id, e.stack?.slice(0, 400)));
  await p.addInitScript(() => { (window as never as { __manual: boolean }).__manual = true; }); await p.goto(`http://localhost:5210/?map=p0&scene=${id}`); await p.waitForFunction('window.__bn?.ready');
  const go = (n: number) => p.evaluate(async (k) => { const a = (window as never as { __bn: { app: { frame: (d: number, x: boolean) => void } } }).__bn.app; for (let i = 0; i < k; i++) { a.frame(0.1, i === k - 1); await new Promise((r) => setTimeout(r, 0)); } }, n);
  await go(16); for (let i = 0; i < taps; i++) { await p.mouse.click(w / 2, h * 0.3); await go(4); await p.mouse.click(w / 2, h * 0.3); await go(8); }
  await go(25); await p.waitForTimeout(450); await p.screenshot({ path: `${dir}/s_${id}.png` }); await p.close();
} }));
await b.close();
