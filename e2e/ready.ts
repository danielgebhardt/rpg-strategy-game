/**
 * The browser check of what lies between a chapter's end and its first battle, and of the page with what was said.
 * `npx tsx e2e/ready.ts [--phone] [--size=1440x790] [--shots=<dir>]`
 */
import { mkdirSync } from 'node:fs';
import { open } from '../tools/lib';
import { saveAt } from '../tools/saves';
import { ROUTE } from '../src/story/route';

const arg = (k: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const phone = process.argv.includes('--phone');
const [w, h] = (arg('size') ?? (phone ? '844x390' : '1440x790')).split('x').map(Number);
const dir = arg('shots');
if (dir) mkdirSync(dir, { recursive: true });
const must = (ok: unknown, what: string) => {
  if (!ok) throw new Error(what);
  console.log(`ok  ${what}`);
};
const g = saveAt(ROUTE.findIndex((q) => q.k === 'chapter' && q.n === 3));
// kept by an older version, half a day ago
delete (g as { said?: unknown }).said;
g.saved = Date.now() - 12 * 3600_000;
// with lasting losses, and three left
g.lasting = true;
g.gold = 5000;
g.party.forEach((x, i) => (x.lost = i > 2));
const s = await open({ w, h, touch: phone, storage: { 'ninthbridge.save.auto.v1': JSON.stringify(g), 'ninthbridge.settings.v1': JSON.stringify({ text: 0, speed: 4 }) } });
const p = s.page;
let k = 0;
const shot = async (name: string) => {
  await p.waitForTimeout(250);
  if (dir) await s.shot(`${dir}/${String(++k).padStart(2, '0')}-${name}.png`);
};
const press = (q: string) => (phone ? p.tap(q) : p.click(q));
const until = async (q: string) => {
  for (let i = 0; i < 400 && !(await p.isVisible(q)); i++) await s.run(200, 40, false), await p.waitForTimeout(15);
  must(await p.isVisible(q), `${q} is there`);
};
/** nothing sticks out of the window, and everything to press is big enough for a finger */
const fits = async (q: string) => {
  const bad = await p.evaluate(([q, least]) => [...document.querySelectorAll(`${q} button`)].map((e) => [e.textContent, e.getBoundingClientRect()] as const).filter(([, r]) => r.width && (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || r.height < (least as number))).map(([t, r]) => `${t} ${JSON.stringify(r)}`), [q, phone ? 32 : 20] as const);
  must(!bad.length, `${q} fits ${bad}`);
};
const step = () => p.evaluate(() => (window as any).__nb.story.g.step as number);
try {
  await s.run(400);
  await press('text=Continue');
  await until('.win.said');
  await shot('so-far');
  await fits('.win.said');
  must((await p.locator('.win.said h3').count()) === 2, 'after half a day, the chapters so far are told');
  await press('.win.said .btn.main');
  await until('.ready');
  await p.waitForTimeout(500);
  await shot('ready');
  await fits('.ready');
  const at = await step();
  must(ROUTE[at].k === 'chapter', 'the stop comes before the chapter begins');
  await press('.nav:has-text("Company")');
  await until('.win.company');
  await p.keyboard.press('Escape');
  await press('.nav:has-text("Merchant")');
  await until('.win.shop');
  await p.keyboard.press('Escape');
  await press('.nav:has-text("Hire")');
  await until('.win.hire');
  await press('.hire .btn.main');
  await press('.hire .btn.main');
  await p.keyboard.press('Escape');
  await s.run(300);
  must((await p.evaluate(() => (window as any).__nb.story.g.party.filter((x: { lost?: boolean }) => !x.lost).length)) === 5 && !(await p.isVisible('.nav:has-text("Hire")')), 'two people can be hired here, and then the company is full');
  await press('.nav:has-text("Save")');
  await until('.win.saves');
  await press('text=Save here >> nth=0');
  must(await p.evaluate(() => !!localStorage.getItem('ninthbridge.save.1.v1')), 'the game can be saved here');
  await p.keyboard.press('Escape');
  await press('.nav:has-text("Menu")');
  await until('.win.menu');
  await p.keyboard.press('Escape');
  await press('.ready .setout');
  await until('.chapter');
  await press('.chapter');
  // the scene: two lines, and the rest skipped
  for (let i = 0; i < 400 && !(await p.evaluate(() => document.body.classList.contains('talking'))); i++) await s.run(200, 40, false), await p.waitForTimeout(15);
  await press('.talk .sheet');
  await press('.talk .skip');
  for (let i = 0; i < 400 && !(await p.evaluate(() => (window as any).__nb.app.fight?.state?.mode === 'deploy')); i++) await s.run(200, 40, false), await p.waitForTimeout(15);
  await s.run(600);
  const lines = () => p.evaluate(() => (window as any).__nb.story.g.said.flat().length as number);
  must((await lines()) === 21, `what was skipped can be read later (${await lines()} lines)`);
  await p.keyboard.press('Escape');
  await until('.win.menu');
  await shot('menu');
  await press('text=What was said');
  await until('.win.said');
  await shot('said');
  await fits('.win.said');
  must(await p.evaluate(() => { const e = document.querySelector('.win.said .page')!; return e.scrollTop + e.clientHeight >= e.scrollHeight - 2; }), 'it opens at the newest line');
  await press('.win.said .tab:has-text("The story so far")');
  await p.keyboard.press('Escape');
  must(await p.isVisible('.win.menu >> text=Leave the battle'), 'the battle can be left');
  await press('text=Leave the battle');
  await until('.ready');
  await p.waitForTimeout(500);
  await shot('again');
  must((await p.textContent('.restbox small'))!.startsWith('Before “'), 'out of the battle, the same stop');
  await press('.ready .setout');
  for (let i = 0; i < 400 && !(await p.evaluate(() => (window as any).__nb.app.fight?.state?.mode === 'deploy')); i++) await s.run(200, 40, false), await p.waitForTimeout(15);
  must(ROUTE[await step()].k === 'battle', 'and on to the battle again');
  // into the first turn, and a look at who could hit a tile
  await p.keyboard.press('Enter');
  for (let i = 0; i < 600 && !(await p.evaluate(() => { const f = (window as any).__nb.app.fight; return f?.state?.mode === 'idle' && !f.state.busy; })); i++) {
    if (await p.evaluate(() => document.body.classList.contains('talking'))) await p.keyboard.press('Enter');
    await s.run(200, 40, false);
    await p.waitForTimeout(10);
  }
  await s.run(400);
  const spot = await p.evaluate(() => {
    const f = (window as any).__nb.app.fight;
    const t0 = performance.now();
    const t = f.allThreats().find(([x, y]: number[]) => f.reachers(x, y).length > 1 && !f.b.units.some((u: any) => u.x === x && u.y === y && u.hp > 0));
    const ms = performance.now() - t0;
    if (!t) return null;
    f.hover(t);
    return { t, ms, names: f.reachers(t[0], t[1]).length, note: document.querySelector('.ground')!.textContent };
  });
  must(spot && spot.note!.includes('In reach of'), `a tile says who could hit it: ${JSON.stringify(spot)}`);
  await s.run(200);
  await shot('reach');
  must(!s.errors.length, `no errors ${s.errors.join('\n')}`);
} finally {
  if (dir && s.errors.length) console.log(s.errors);
  await s.stop();
}
