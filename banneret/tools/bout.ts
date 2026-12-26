/**
 * Films one fight, blow by blow, small: `npx tsx tools/bout.ts <dir> <name> <map>:<ground> <who> <foe> [weapon|-] [hit|crit|miss] [from] [count] [step]` (needs `npm run dev`).
 * Every picture is what the game shows, one screen pixel for each of its own, with the middle of the stage cut out.
 */
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const [dir, ...rest] = process.argv.slice(2) as string[], jobs = rest.join(' ').split(',').map((j) => j.trim().split(/\s+/)).filter((j) => j.length > 3);
await Promise.all([0, 1, 2, 3].map(async () => { for (let j = jobs.shift(); j; j = jobs.shift()) {
  const [name, where, who, foe, weapon = '-', force = 'hit', from = '0.4', count = '24', step = '0.05'] = j as string[], [map, ground] = where!.split(':');
  const p = await b.newPage({ viewport: { width: 412, height: 892 }, deviceScaleFactor: 1 }); p.on('pageerror', (e) => console.log(name, e.stack?.slice(0, 500))); p.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && console.log(name, m.text().slice(0, 500)));
  await p.addInitScript(() => { (window as never as { __manual: boolean }).__manual = true; }); await p.goto(`http://localhost:5210/?map=${map}&mid&duel`); await p.waitForFunction('window.__bn?.ready');
  await p.evaluate(async (a) => { const n = (window as never as { __bn: { bout: (...q: unknown[]) => Promise<void>; app: { frame: (d: number, x: boolean) => void } } }).__bn; await n.bout(a[0], a[1], a[2], a[3] === '-' ? undefined : a[3], 5, a[4]);
    for (let k = 0; k < Number(a[5]) * 60; k++) { n.app.frame(1 / 60, false); for (let i = 0; i < 12; i++) await null; await new Promise((r) => setTimeout(r, 0)); } }, [who, foe, ground, weapon, force, from]);
  for (let i = 0; i < Number(count); i++) {
    await p.evaluate(async (s) => { const n = (window as never as { __bn: { app: { frame: (d: number, x: boolean) => void } } }).__bn, k = Math.round(Number(s) * 60); for (let q = 0; q < k; q++) { n.app.frame(1 / 60, q === k - 1); for (let i2 = 0; i2 < 12; i2++) await null; await new Promise((r) => setTimeout(r, 0)); } }, step);
    await p.screenshot({ path: `${dir}/${name}${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 95, clip: { x: 0, y: 250, width: 412, height: 400 } });
  }
  await p.close();
} }));
await b.close();
