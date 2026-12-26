/** Pictures of whole maps in one go: `npx tsx tools/maps.ts <dir> p0 c1 ...` (needs `npm run dev`) */
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
const [dir, ...ids] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await Promise.all(ids.map(async (id) => { const p = await b.newPage({ viewport: { width: 560, height: 700 }, deviceScaleFactor: 1 }); p.on('pageerror', (e) => console.log(id, e.message)); p.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && console.log(id, m.text().slice(0, 900))); await p.goto(`http://localhost:5210/view.html?map=${id}`); await p.waitForTimeout(5000); await p.screenshot({ path: `${dir}/m_${id}.png` }); await p.close(); }));
await b.close();
