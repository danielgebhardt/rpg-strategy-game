/** What a picture costs: triangles, and milliseconds per frame without a graphics card, standing still and while the map is dragged (`npx tsx tools/cost.ts [maps…]`, needs `npm run dev`). Only good for comparing before and after. */
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const maps = process.argv.slice(2);
for (const m of maps.length ? maps : ['p0', 'c2', 'c6']) {
  const p = await b.newPage({ viewport: { width: 412, height: 892 }, deviceScaleFactor: 2.625 });
  await p.addInitScript(() => { (window as never as { __manual: boolean }).__manual = true; });
  const t0 = Date.now(); await p.goto(`http://localhost:5210/?map=${m}&mid`); await p.waitForFunction('window.__bn?.ready'); const ready = Date.now() - t0;
  const r = await p.evaluate(`(() => {
    const a = __bn.app, s = a.stage, g = s.gl.getContext(), px = new Uint8Array(4), wait = () => g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px);
    const time = (n, f) => { wait(); const t = performance.now(); for (let i = 0; i < n; i++) { f(i); wait(); } return +((performance.now() - t) / n).toFixed(1); };
    const count = (o) => { let n = 0; o.traverse((q) => { if (q.isMesh && q.geometry.index) n += q.geometry.index.count / 3; }); return Math.round(n); };
    for (let i = 0; i < 30; i++) a.frame(1 / 30, false); a.frame(1 / 30, true);
    const t = performance.now(); for (let i = 0; i < 30; i++) a.frame(1 / 30, false); const js = +((performance.now() - t) / 30).toFixed(2);
    return { land: count(s.world), people: count(s.folk), thinking: js, still: time(20, () => a.frame(1 / 30, true)), dragged: time(20, (i) => { s.cy += i % 2 ? -0.3 : 0.3; a.frame(1 / 30, true); }), size: [s.w, s.h, s.zoom] };
  })()`);
  console.log(m, `ready after ${ready} ms`, JSON.stringify(r)); await p.close();
}
await b.close();
