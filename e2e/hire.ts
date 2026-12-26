/** The browser check of hiring in camp, after lasting losses: with the mouse, or with a finger. `npx tsx e2e/hire.ts [--size=1440x790] [--phone] [--shots=<dir>]` */
import { mkdirSync } from 'node:fs';
import { open } from '../tools/lib';
import { saveAt } from '../tools/saves';
import { ROUTE } from '../src/story/route';

const arg = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const phone = process.argv.includes('--phone');
const [w, h] = (arg('size') ?? (phone ? '740x330' : '1440x790')).split('x').map(Number);
const dir = arg('shots');
if (dir) mkdirSync(dir, { recursive: true });
const must = (ok: unknown, what: string) => {
  if (!ok) throw new Error(what);
  console.log(`ok  ${what}`);
};
const g = saveAt(ROUTE.findIndex((q) => q.k === 'camp' && q.to === 'stagfield'), 9, true);
g.lasting = true;
g.gold = 5000;
g.party.forEach((p, i) => (p.lost = i > 2));
const s = await open({ w, h, touch: phone, storage: { 'ninthbridge.save.auto.v1': JSON.stringify(g) } });
const p = s.page;
const press = (q: string) => (phone ? p.tap(q) : p.click(q));
let k = 0;
const shot = async (name: string) => {
  await p.waitForTimeout(250);
  if (dir) await s.shot(`${dir}/${String(++k).padStart(2, '0')}-${name}.png`);
};
const game = <T>(f: string): Promise<T> => p.evaluate(`(${f})(window.__nb.story.g)`) as Promise<T>;
try {
  await s.run(400);
  await press('text=Continue');
  for (let i = 0; i < 300 && !(await p.isVisible('.navs')); i++) await s.run(300, 40, false), await p.waitForTimeout(10);
  await s.run(900);
  await shot('camp');
  const wide = await p.evaluate(() => { const r = document.querySelector('.navs')!.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; });
  must(wide, 'the buttons of the camp fit');
  await press('.nav:has-text("Hire")');
  await shot('hire');
  must((await p.locator('.sit.hi').count()) === 10, 'ten people are for hire');
  await press('.sit.hi >> nth=2');
  await shot('another');
  const n = await game<number>('(g) => g.party.length');
  await press('.hire .btn.main');
  must((await game<number>('(g) => g.party.length')) === n + 1 && (await game<number>('(g) => g.gold')) < 5000, 'one joins, and is paid');
  await press('.hire .btn.main');
  must(!(await p.isVisible('.sit.hi')), 'with five the company is full');
  await shot('full');
  await p.keyboard.press('Escape');
  await s.run(400);
  must(!(await p.isVisible('.nav:has-text("Hire")')), 'and the button is gone');
  await shot('together');
  await press('.nav:has-text("Company")');
  await press('.cl >> nth=-1');
  await shot('company');
  must(await p.isVisible('.cmain'), 'the new one is on the Company page');
  await p.keyboard.press('Escape');
  await p.keyboard.press('Enter');
  for (let i = 0; i < 60 && !(await p.isVisible('.worldmap')); i++) await s.run(200, 40, false), await p.waitForTimeout(20);
  await press('.worldmap .btn.main');
  for (let i = 0; i < 400 && !(await p.isVisible('.roster')); i++) {
    if (await p.isVisible('.ask')) await press('.ask .btn >> text=/Set out/');
    if (await p.isVisible('.talk')) await p.keyboard.press('Escape');
    await s.run(300, 40, false);
    await p.waitForTimeout(10);
  }
  await s.run(600);
  await shot('placing');
  must((await p.locator('.rc:not(.off)').count()) === 5, 'five can be placed');
  must((await p.locator('.rc').count()) <= 9, 'and the row of faces is not too long');
} finally {
  await s.stop();
}
