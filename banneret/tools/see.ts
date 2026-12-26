/** Pictures of the game as it is: `npx tsx tools/see.ts <out.png> [--size=390x844] [--dpr=3] [--js="code run on the page"] [--clip=x,y,w,h] [--url=/path]` (needs `npm run dev`) */
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
const arg = (k: string, d: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const [w, h] = arg('size', '390x844').split('x').map(Number) as [number, number];
const b = await chromium.launch({ executablePath: existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: Number(arg('dpr', '3')) });
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text().slice(0, 1500)));
p.on('pageerror', (e) => console.log('PAGE', e.message));
await p.goto('http://localhost:5210' + arg('url', '/'));
await p.waitForTimeout(Number(arg('wait', '1500')));
const js = arg('js', '');
if (js) console.log(JSON.stringify(await p.evaluate(js)));
await p.waitForTimeout(Number(arg('after', '400')));
const clip = arg('clip', '').split(',').map(Number);
await p.screenshot({ path: process.argv[2]!, clip: clip.length === 4 ? { x: clip[0]!, y: clip[1]!, width: clip[2]!, height: clip[3]! } : undefined });
await b.close();
