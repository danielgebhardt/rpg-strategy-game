/** Contact sheets of the portraits (SPOILERS): `npx tsx tools/faces.ts out.png "who=tamsin&moods=1&k=2" [width]` (needs `npm run dev`) */
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
const [out, q = '', w = '1280'] = process.argv.slice(2), exe = '/opt/pw-browsers/chromium';
const b = await chromium.launch({ executablePath: existsSync(exe) ? exe : undefined }), p = await b.newPage({ viewport: { width: Number(w), height: 400 } });
p.on('console', (m) => console.log(m.text().slice(0, 400))); p.on('pageerror', (e) => console.log('PAGE', e.stack?.slice(0, 600)));
await p.goto(`http://localhost:5210/faces.html?${q}`); await p.waitForFunction('window.ready', null, { timeout: 25000 }).catch(() => console.log('not ready'));
await p.screenshot({ path: out!, fullPage: true }); await b.close();
